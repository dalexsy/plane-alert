package alertrun

import (
	"context"
	"crypto/ecdh"
	"crypto/rand"
	"dryl-planes/internal/aircraft"
	"dryl-planes/internal/alertstore"
	"encoding/base64"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"testing"
	"time"

	webpush "github.com/SherClockHolmes/webpush-go"
)

type fake struct {
	calls []string
	gone  bool
	err   error
}

func (f *fake) Send(_ context.Context, d alertstore.Device, p []byte) (bool, error) {
	if f.gone || f.err != nil {
		return f.gone, f.err
	}
	var m Payload
	_ = json.Unmarshal(p, &m)
	f.calls = append(f.calls, m.Title)
	return false, nil
}

func rows() []aircraft.Row {
	mk := func(js string) aircraft.Row {
		var r aircraft.Row
		_ = json.Unmarshal([]byte(js), &r)
		return r
	}
	return []aircraft.Row{
		mk(`{"hex":"AE1","flight":"RCH123","t":"C17","desc":"BOEING C-17A","dbFlags":1,"lat":52.6,"lon":13.4,"alt_baro":9000,"track":270}`),
		mk(`{"hex":"AE2","flight":"RCH999","t":"C17","desc":"BOEING C-17A","dbFlags":1,"lat":48.1,"lon":11.5}`),
		mk(`{"hex":"AE3","flight":"DLH1","t":"A320","lat":52.5,"lon":13.4}`),
	}
}

func setup(t *testing.T, s *fake) (*Runner, *alertstore.Store) {
	t.Helper()
	st, err := alertstore.Open(filepath.Join(t.TempDir(), "pwa.json"), "")
	if err != nil {
		t.Fatal(err)
	}
	if err = st.Upsert(alertstore.Device{ID: "install-0001", Endpoint: "https://fcm.googleapis.com/x", P256dh: "a", Auth: "b", Lat: 52.5, Lon: 13.4, RadiusKm: 100}); err != nil {
		t.Fatal(err)
	}
	fetch := func(context.Context, float64, float64, float64) ([]aircraft.Row, bool, error) {
		return rows(), false, nil
	}
	return &Runner{Store: st, Fetch: fetch, Sender: s, Interval: time.Minute}, st
}

func TestScanAlertsOncePerDay(t *testing.T) {
	s := &fake{}
	r, _ := setup(t, s)
	r.Scan(context.Background())
	r.Scan(context.Background())
	if len(s.calls) != 1 || s.calls[0] != "Military aircraft: BOEING C-17A RCH123" {
		t.Fatalf("calls: %v", s.calls)
	}
}

func TestFailedSendRetriesAndGoneRemoves(t *testing.T) {
	s := &fake{err: errors.New("down")}
	r, st := setup(t, s)
	r.Scan(context.Background())
	s.err = nil
	r.Scan(context.Background())
	if len(s.calls) != 1 {
		t.Fatalf("a failed send must be retried: %v", s.calls)
	}
	s2 := &fake{gone: true}
	r2, st2 := setup(t, s2)
	r2.Scan(context.Background())
	if st2.Count() != 0 || st.Count() != 1 {
		t.Fatal("expired subscription must be removed")
	}
}

func TestWebPushDelivers(t *testing.T) {
	var got *http.Request
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { got = r; w.WriteHeader(201) }))
	defer srv.Close()
	priv, pub, err := webpush.GenerateVAPIDKeys()
	if err != nil {
		t.Fatal(err)
	}
	key, _ := ecdh.P256().GenerateKey(rand.Reader)
	auth := make([]byte, 16)
	_, _ = rand.Read(auth)
	enc := base64.RawURLEncoding
	d := alertstore.Device{Endpoint: srv.URL + "/send", P256dh: enc.EncodeToString(key.PublicKey().Bytes()), Auth: enc.EncodeToString(auth)}
	gone, err := WebPush{Keys: alertstore.Keys{PublicKey: pub, PrivateKey: priv}, Subject: "mailto:a@dryl.io"}.Send(context.Background(), d, []byte(`{"title":"x"}`))
	if gone || err != nil || got == nil || got.Header.Get("Authorization") == "" || got.Header.Get("Content-Encoding") != "aes128gcm" {
		t.Fatalf("gone=%v err=%v req=%v", gone, err, got)
	}
}
