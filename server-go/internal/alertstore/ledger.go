package alertstore

import (
	"dryl-planes/internal/diskstore"
	"encoding/json"
	"strings"
	"time"
)

func dayOf(unix int64) string { return time.Unix(unix, 0).In(berlin).Format("2006-01-02") }

// Claim reserves one alert per installation and aircraft per Berlin calendar day.
func (st *Store) Claim(id, icao string, now time.Time) bool {
	st.mu.Lock()
	defer st.mu.Unlock()
	key := id + "__" + strings.ToUpper(icao)
	if last, ok := st.s.Sent[key]; ok && dayOf(last) == dayOf(now.Unix()) {
		return false
	}
	for k, at := range st.s.Sent {
		if now.Unix()-at > 3*86400 {
			delete(st.s.Sent, k)
		}
	}
	st.s.Sent[key] = now.Unix()
	return st.save() == nil
}

// Release undoes a claim when delivery failed, so the next scan retries.
func (st *Store) Release(id, icao string) {
	st.mu.Lock()
	defer st.mu.Unlock()
	delete(st.s.Sent, id+"__"+strings.ToUpper(icao))
	_ = st.save()
}

type legacyDoc struct {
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

// importLegacy reads PWA subscriptions from the previous service's store, read only.
func importLegacy(path string) []Device {
	main, err := diskstore.Read(path)
	if err != nil {
		return nil
	}
	var docs map[string]json.RawMessage
	if json.Unmarshal(main["deviceTokens"], &docs) != nil {
		return nil
	}
	var out []Device
	for _, raw := range docs {
		var d legacyDoc
		if json.Unmarshal(raw, &d) != nil || d.Sub == nil || d.Location == nil || len(d.InstallationID) < 8 {
			continue
		}
		if d.Enabled != nil && !*d.Enabled || d.Sub.Endpoint == "" || len(out) >= MaxDevices {
			continue
		}
		radius := d.RadiusKm
		if radius < 1 || radius > 500 {
			radius = 100
		}
		out = append(out, Device{ID: d.InstallationID, Endpoint: d.Sub.Endpoint, P256dh: d.Sub.Keys.P256dh, Auth: d.Sub.Keys.Auth,
			Lat: d.Location.Lat, Lon: d.Location.Lon, RadiusKm: radius, Unit: d.Unit, Ignored: d.Ignored})
	}
	return out
}
