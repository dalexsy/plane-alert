package alertrun

import (
	"context"
	"dryl-planes/internal/aircraft"
	"dryl-planes/internal/alertstore"
	"dryl-planes/internal/milfilter"
	"fmt"
	"log"
	"math"
	"strings"
	"sync/atomic"
	"time"
)

const maxPerDevice = 2

// Sender delivers one payload; gone reports a subscription that no longer exists.
type Sender interface {
	Send(ctx context.Context, d alertstore.Device, payload []byte) (gone bool, err error)
}

type Runner struct {
	Store    *alertstore.Store
	Fetch    func(ctx context.Context, lat, lon, radius float64) ([]aircraft.Row, bool, error)
	Sender   Sender
	Interval time.Duration
	Now      func() time.Time
	lastScan atomic.Int64
	sent     atomic.Int64
}

// Stats feeds /health.
func (r *Runner) Stats() (lastScanUnix, sent int64) { return r.lastScan.Load(), r.sent.Load() }

// Start scans until ctx ends.
func (r *Runner) Start(ctx context.Context) {
	go func() {
		t := time.NewTicker(r.Interval)
		defer t.Stop()
		for {
			r.Scan(ctx)
			select {
			case <-ctx.Done():
				return
			case <-t.C:
			}
		}
	}()
}

type spot struct{ lat, lon, radius float64 }

func spotKey(d alertstore.Device) string { return fmt.Sprintf("%.2f_%.2f", d.Lat, d.Lon) }

// Scan runs one pass: one aircraft query per home location, then per-device alerts.
func (r *Runner) Scan(ctx context.Context) {
	now := time.Now
	if r.Now != nil {
		now = r.Now
	}
	devices := r.Store.List()
	spots := map[string]spot{}
	for _, d := range devices {
		k := spotKey(d)
		s := spots[k]
		spots[k] = spot{d.Lat, d.Lon, math.Max(s.radius, d.RadiusKm)}
	}
	rows := map[string][]aircraft.Row{}
	for k, s := range spots {
		got, _, err := r.Fetch(ctx, s.lat, s.lon, s.radius)
		if err != nil {
			log.Printf("alert scan: aircraft unavailable: %v", err)
			continue
		}
		rows[k] = got
	}
	r.lastScan.Store(now().Unix())
	for _, d := range devices {
		r.alertDevice(ctx, d, rows[spotKey(d)], now())
	}
}

func ignored(d alertstore.Device, p milfilter.Plane) bool {
	text := strings.ToUpper(p.Type + " " + p.Desc)
	for _, t := range d.Ignored {
		t = strings.ToUpper(strings.TrimSpace(t))
		if t == "*" || (t != "" && strings.Contains(text, t)) {
			return true
		}
	}
	return false
}

func (r *Runner) alertDevice(ctx context.Context, d alertstore.Device, rows []aircraft.Row, now time.Time) {
	sent := 0
	for _, row := range rows {
		p := milfilter.FromRow(row)
		if p.Hex == "" || !p.HasPos || !milfilter.ShouldAlert(p, false) || ignored(d, p) {
			continue
		}
		if haversineKm(d.Lat, d.Lon, p.Lat, p.Lon) > d.RadiusKm || !r.Store.Claim(d.ID, p.Hex, now) {
			continue
		}
		payload, _ := jsonMarshal(Message(p, d.Lat, d.Lon, d.Unit))
		gone, err := r.Sender.Send(ctx, d, payload)
		if gone {
			_ = r.Store.Remove(d.ID)
			return
		}
		if err != nil {
			r.Store.Release(d.ID, p.Hex)
			log.Printf("alert send failed: %v", err)
			return
		}
		r.sent.Add(1)
		if sent++; sent >= maxPerDevice {
			return
		}
	}
}
