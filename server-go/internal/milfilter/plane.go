// Package milfilter decides whether an ADS-B row is an interesting military
// aircraft. It ports shared/src/military-detection.ts and military-alert-gate.ts.
package milfilter

import (
	"encoding/json"
	"strings"
)

// Plane holds the ADS-B fields the alert gate reads.
type Plane struct {
	Hex, Flight, Type, Desc, Reg, Category string
	Mil                                    bool
	DBFlags                                int
	Lat, Lon, Alt, Track                   float64
	HasPos, HasAlt, HasTrack               bool
}

func str(row map[string]json.RawMessage, key string) string {
	var s string
	_ = json.Unmarshal(row[key], &s)
	return strings.TrimSpace(s)
}

func num(row map[string]json.RawMessage, key string) (float64, bool) {
	var n float64
	if json.Unmarshal(row[key], &n) != nil {
		return 0, false
	}
	return n, true
}

// FromRow reads one provider row.
func FromRow(row map[string]json.RawMessage) Plane {
	p := Plane{
		Hex:      strings.ToUpper(str(row, "hex")),
		Flight:   str(row, "flight"),
		Type:     str(row, "t"),
		Desc:     str(row, "desc"),
		Reg:      str(row, "r"),
		Category: str(row, "category"),
	}
	if p.Flight == "" {
		p.Flight = str(row, "callsign")
	}
	var mil bool
	_ = json.Unmarshal(row["mil"], &mil)
	flags, _ := num(row, "dbFlags")
	p.Mil, p.DBFlags = mil, int(flags)
	lat, ok1 := num(row, "lat")
	lon, ok2 := num(row, "lon")
	p.Lat, p.Lon, p.HasPos = lat, lon, ok1 && ok2
	p.Alt, p.HasAlt = num(row, "alt_baro")
	p.Track, p.HasTrack = num(row, "track")
	return p
}

// Flagged reports the database military markers.
func (p Plane) Flagged() bool { return p.Mil || p.DBFlags == 1 }

// NormalizeCallsign strips punctuation and upper-cases.
func NormalizeCallsign(v string) string {
	var b strings.Builder
	for _, r := range strings.ToUpper(v) {
		if (r >= 'A' && r <= 'Z') || (r >= '0' && r <= '9') {
			b.WriteRune(r)
		}
	}
	return b.String()
}
