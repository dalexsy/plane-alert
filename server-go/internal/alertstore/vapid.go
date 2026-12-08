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

var ErrNoKeys = errors.New("VAPID keys not configured")

// Keys are the VAPID key pair; the file format matches the previous service.
type Keys struct {
	PublicKey  string `json:"publicKey"`
	PrivateKey string `json:"privateKey"`
}

// LoadKeys reads env, then planes-vapid.json. When neither exists it creates a pair once and keeps it;
// PLANES_API_WEB_PUSH_AUTO_VAPID=0 turns that off.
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
	if os.Getenv("PLANES_API_WEB_PUSH_AUTO_VAPID") == "0" {
		return Keys{}, ErrNoKeys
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
