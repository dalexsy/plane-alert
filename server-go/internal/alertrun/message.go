// Package alertrun scans for military aircraft and sends Web Push alerts.
package alertrun

import (
	"dryl-planes/internal/milfilter"
	"fmt"
	"math"
	"strings"
)

const frontend = "https://planes.dryl.io"

func haversineKm(lat1, lon1, lat2, lon2 float64) float64 {
	rad := math.Pi / 180
	dLat, dLon := (lat2-lat1)*rad, (lon2-lon1)*rad
	a := math.Sin(dLat/2)*math.Sin(dLat/2) + math.Cos(lat1*rad)*math.Cos(lat2*rad)*math.Sin(dLon/2)*math.Sin(dLon/2)
	return 6371 * 2 * math.Atan2(math.Sqrt(a), math.Sqrt(1-a))
}

func bearing(lat1, lon1, lat2, lon2 float64) float64 {
	rad := math.Pi / 180
	dLon := (lon2 - lon1) * rad
	y := math.Sin(dLon) * math.Cos(lat2*rad)
	x := math.Cos(lat1*rad)*math.Sin(lat2*rad) - math.Sin(lat1*rad)*math.Cos(lat2*rad)*math.Cos(dLon)
	return math.Mod(math.Atan2(y, x)/rad+360, 360)
}

func cardinal(deg float64) string {
	names := []string{"N", "NE", "E", "SE", "S", "SW", "W", "NW"}
	return names[int(math.Round(deg/45))%8]
}

// Payload is what the service worker shows.
type Payload struct {
	Title string `json:"title"`
	Body  string `json:"body"`
	URL   string `json:"url"`
	Icon  string `json:"icon"`
	Tag   string `json:"tag"`
}

// Message builds the notification for one aircraft seen from a device.
func Message(p milfilter.Plane, lat, lon float64, unit string) Payload {
	km := haversineKm(lat, lon, p.Lat, p.Lon)
	dist := fmt.Sprintf("%.0f km", km)
	if unit == "miles" {
		dist = fmt.Sprintf("%.0f mi", km*0.621371)
	}
	model := p.Desc
	if model == "" {
		model = p.Type
	}
	name := strings.TrimSpace(strings.Join(nonEmpty(model, milfilter.NormalizeCallsign(p.Flight)), " "))
	if name == "" {
		name = p.Hex
	}
	parts := []string{fmt.Sprintf("%s %s of home", dist, cardinal(bearing(lat, lon, p.Lat, p.Lon)))}
	if p.HasAlt {
		parts = append(parts, fmt.Sprintf("%.0f ft", p.Alt))
	}
	if p.HasTrack {
		parts = append(parts, fmt.Sprintf("heading %.0f°", p.Track))
	}
	if p.Reg != "" {
		parts = append(parts, p.Reg)
	}
	return Payload{
		Title: "Military aircraft: " + name,
		Body:  strings.Join(parts, ", "),
		URL:   fmt.Sprintf("%s/?icao=%s&follow=1", frontend, p.Hex),
		Icon:  frontend + "/assets/favicon/military/android-chrome-192x192.png",
		Tag:   "plane-" + p.Hex,
	}
}

func nonEmpty(v ...string) []string {
	var out []string
	for _, s := range v {
		if s != "" {
			out = append(out, s)
		}
	}
	return out
}
