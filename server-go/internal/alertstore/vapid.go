package alertstore

import (
	"dryl-planes/internal/diskstore"
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"strings"

	webpush "github.com/SherClockHolmes/webpush-go"
)

// Keys are the VAPID key pair; the file format matches the previous service.
type Keys struct {
	PublicKey  string `json:"publicKey"`
	PrivateKey string `json:"privateKey"`
}

// LoadKeys reads env, then planes-vapid.json. It generates a pair only when
// PLANES_API_WEB_PUSH_AUTO_VAPID=1, because new keys invalidate old subscriptions.
func LoadKeys(root string) (Keys, error) {
	pub, priv := strings.TrimSpace(os.Getenv("PLANES_VAPID_PUBLIC_KEY")), strings.TrimSpace(os.Getenv("PLANES_VAPID_PRIVATE_KEY"))
	if pub != "" && priv != "" {
		return Keys{pub, priv}, nil
	}
	path := filepath.Join(root, "planes-vapid.json")
	if raw, err := diskstore.Bytes(path); err == nil {
		var k Keys
		if json.Unmarshal(raw, &k) == nil && k.PublicKey != "" && k.PrivateKey != "" {
			return k, nil
		}
		return Keys{}, errors.New("invalid planes-vapid.json")
	}
	if os.Getenv("PLANES_API_WEB_PUSH_AUTO_VAPID") != "1" {
		return Keys{}, errors.New("VAPID keys not configured")
	}
	priv, pub, err := webpush.GenerateVAPIDKeys()
	if err != nil {
		return Keys{}, err
	}
	raw, _ := json.Marshal(Keys{pub, priv})
	return Keys{pub, priv}, diskstore.Atomic(path, raw)
}

// Subject is the VAPID contact.
func Subject() string {
	if s := strings.TrimSpace(os.Getenv("PLANES_VAPID_SUBJECT")); s != "" {
		return s
	}
	return "mailto:admin@dryl.io"
}
