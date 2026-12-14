// Package pwaapi serves PWA alert registration and the VAPID public key.
package pwaapi

import (
	"context"
	"dryl-planes/internal/alertstore"
	"encoding/json"
	"log"
	"math"
	"net/http"
	"net/url"
	"regexp"
	"strings"
	"time"
)

type Store interface {
	Upsert(alertstore.Device) error
	Remove(id string) error
	Count() int
}

// Sender delivers a Web Push payload to one device (optional on Handler).
type Sender interface {
	Send(ctx context.Context, d alertstore.Device, payload []byte) (gone bool, err error)
}

type Handler struct {
	Store     Store
	PublicKey string
	Sender    Sender
}

var (
	idPattern  = regexp.MustCompile(`^[A-Za-z0-9_-]{8,128}$`)
	keyPattern = regexp.MustCompile(`^[A-Za-z0-9_=-]{8,200}$`)
	// Browser push services only: the server will POST to this host.
	pushHosts = []string{"fcm.googleapis.com", "updates.push.services.mozilla.com", "push.services.mozilla.com", "web.push.apple.com", "notify.windows.com"}
)

func reply(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

func allowedEndpoint(raw string) bool {
	u, err := url.Parse(raw)
	if err != nil || u.Scheme != "https" || u.User != nil || len(raw) > 1024 {
		return false
	}
	host := strings.ToLower(u.Hostname())
	for _, h := range pushHosts {
		if host == h || strings.HasSuffix(host, "."+h) {
			return true
		}
	}
	return false
}

// Mount registers the routes.
func (h *Handler) Mount(mux *http.ServeMux) {
	mux.HandleFunc("GET /push/vapidPublicKey", func(w http.ResponseWriter, _ *http.Request) {
		if h.PublicKey == "" {
			reply(w, 503, map[string]string{"error": "web_push_unavailable"})
			return
		}
		reply(w, 200, map[string]string{"publicKey": h.PublicKey})
	})
	mux.HandleFunc("POST /registerPwaAlerts", h.register)
}

type request struct {
	InstallationID string `json:"installationId"`
	Enabled        *bool  `json:"pwaNotificationsEnabled"`
	Sub            *struct {
		Endpoint string `json:"endpoint"`
		Keys     struct {
			P256dh string `json:"p256dh"`
			Auth   string `json:"auth"`
		} `json:"keys"`
	} `json:"webPushSubscription"`
	Location *struct {
		Lat float64 `json:"lat"`
		Lon float64 `json:"lon"`
	} `json:"location"`
	RadiusKm float64  `json:"radiusKm"`
	Unit     string   `json:"distanceUnit"`
	Ignored  []string `json:"ignoredTypes"`
}

func bad(w http.ResponseWriter, msg string) { reply(w, 400, map[string]string{"error": msg}) }

func (h *Handler) register(w http.ResponseWriter, r *http.Request) {
	var in request
	if json.NewDecoder(r.Body).Decode(&in) != nil || !idPattern.MatchString(in.InstallationID) {
		bad(w, "installationId is required")
		return
	}
	if in.Enabled != nil && !*in.Enabled {
		if h.Store.Remove(in.InstallationID) != nil {
			reply(w, 500, map[string]string{"error": "Internal error"})
			return
		}
		reply(w, 200, map[string]any{"success": true, "enabled": false})
		return
	}
	loc := in.Location
	if loc == nil || math.IsNaN(loc.Lat) || math.IsNaN(loc.Lon) || loc.Lat < -90 || loc.Lat > 90 || loc.Lon < -180 || loc.Lon > 180 {
		bad(w, "location with lat/lon is required")
		return
	}
	s := in.Sub
	if s == nil || !allowedEndpoint(s.Endpoint) || !keyPattern.MatchString(s.Keys.P256dh) || !keyPattern.MatchString(s.Keys.Auth) {
		bad(w, "webPushSubscription is required when enabled")
		return
	}
	radius := in.RadiusKm
	if math.IsNaN(radius) || radius < 1 {
		radius = 100
	}
	unit := "km"
	if in.Unit == "miles" {
		unit = "miles"
	}
	ignored := make([]string, 0, len(in.Ignored))
	for _, t := range in.Ignored {
		if t = strings.TrimSpace(t); t != "" && len(t) <= 32 && len(ignored) < 100 {
			ignored = append(ignored, t)
		}
	}
	device := alertstore.Device{ID: in.InstallationID, Endpoint: s.Endpoint, P256dh: s.Keys.P256dh, Auth: s.Keys.Auth,
		Lat: loc.Lat, Lon: loc.Lon, RadiusKm: math.Min(radius, 500), Unit: unit, Ignored: ignored}
	err := h.Store.Upsert(device)
	if err != nil {
		reply(w, 500, map[string]string{"error": "Internal error"})
		return
	}
	h.sendRegistrationTest(device)
	reply(w, 200, map[string]any{"success": true, "enabled": true})
}

func (h *Handler) DeviceCount() int {
	if h.Store == nil {
		return 0
	}
	return h.Store.Count()
}

func (h *Handler) sendRegistrationTest(d alertstore.Device) {
	if h.Sender == nil {
		return
	}
	payload, err := json.Marshal(map[string]string{
		"title": "Plane Alert connected",
		"body":  "You will get an alert when military aircraft enter your radius.",
		"url":   "https://planes.dryl.io/",
		"icon":  "https://planes.dryl.io/assets/favicon/military/android-chrome-192x192.png",
		"tag":   "plane-alert-registration",
	})
	if err != nil {
		return
	}
	go func(dev alertstore.Device, body []byte) {
		ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
		defer cancel()
		gone, err := h.Sender.Send(ctx, dev, body)
		if gone {
			_ = h.Store.Remove(dev.ID)
		} else if err != nil {
			log.Printf("registration test push: %v", err)
		}
	}(d, payload)
}
