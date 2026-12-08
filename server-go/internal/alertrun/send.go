package alertrun

import (
	"context"
	"dryl-planes/internal/alertstore"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"time"

	webpush "github.com/SherClockHolmes/webpush-go"
)

func jsonMarshal(v any) ([]byte, error) { return json.Marshal(v) }

// WebPush sends through the browser push services with VAPID.
type WebPush struct {
	Keys    alertstore.Keys
	Subject string
	HTTP    *http.Client
}

func (w WebPush) Send(ctx context.Context, d alertstore.Device, payload []byte) (bool, error) {
	client := w.HTTP
	if client == nil {
		client = &http.Client{Timeout: 10 * time.Second}
	}
	res, err := webpush.SendNotificationWithContext(ctx, payload, &webpush.Subscription{
		Endpoint: d.Endpoint,
		Keys:     webpush.Keys{P256dh: d.P256dh, Auth: d.Auth},
	}, &webpush.Options{
		HTTPClient: client, Subscriber: w.Subject, VAPIDPublicKey: w.Keys.PublicKey,
		VAPIDPrivateKey: w.Keys.PrivateKey, TTL: 3600, Urgency: webpush.UrgencyHigh,
	})
	if err != nil {
		return false, errors.New("web push request failed")
	}
	defer res.Body.Close()
	_, _ = io.Copy(io.Discard, io.LimitReader(res.Body, 4<<10))
	switch {
	case res.StatusCode == 404 || res.StatusCode == 410:
		return true, nil
	case res.StatusCode >= 200 && res.StatusCode < 300:
		return false, nil
	}
	return false, fmt.Errorf("push service status %d", res.StatusCode)
}
