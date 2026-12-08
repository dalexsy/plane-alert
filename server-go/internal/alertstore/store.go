// Package alertstore keeps PWA alert subscriptions and the once-a-day send ledger.
package alertstore

import (
	"dryl-planes/internal/diskstore"
	"encoding/json"
	"errors"
	"os"
	"sort"
	"sync"
	"time"
	_ "time/tzdata"
)

type Device struct {
	ID        string   `json:"id"`
	Endpoint  string   `json:"endpoint"`
	P256dh    string   `json:"p256dh"`
	Auth      string   `json:"auth"`
	Lat       float64  `json:"lat"`
	Lon       float64  `json:"lon"`
	RadiusKm  float64  `json:"radiusKm"`
	Unit      string   `json:"unit"`
	Ignored   []string `json:"ignoredTypes"`
	UpdatedAt int64    `json:"updatedAt"`
}

type state struct {
	Devices map[string]Device `json:"devices"`
	Sent    map[string]int64  `json:"sent"`
}

type Store struct {
	path string
	mu   sync.Mutex
	s    state
}

const MaxDevices = 50

var berlin = func() *time.Location {
	l, err := time.LoadLocation("Europe/Berlin")
	if err != nil {
		return time.UTC
	}
	return l
}()

// Open loads the store, importing PWA subscriptions saved by the old service once.
func Open(path, legacy string) (*Store, error) {
	st := &Store{path: path, s: state{Devices: map[string]Device{}, Sent: map[string]int64{}}}
	raw, err := diskstore.Bytes(path)
	switch {
	case err == nil:
		if json.Unmarshal(raw, &st.s) != nil || st.s.Devices == nil || st.s.Sent == nil {
			return nil, errors.New("invalid PWA alert store")
		}
	case errors.Is(err, os.ErrNotExist):
		for _, d := range importLegacy(legacy) {
			st.s.Devices[d.ID] = d
		}
		if err = st.save(); err != nil {
			return nil, err
		}
	default:
		return nil, err
	}
	return st, nil
}

func (st *Store) save() error {
	raw, err := json.Marshal(st.s)
	if err != nil {
		return err
	}
	return diskstore.Atomic(st.path, raw)
}

// Upsert stores or replaces one installation.
func (st *Store) Upsert(d Device) error {
	st.mu.Lock()
	defer st.mu.Unlock()
	if _, ok := st.s.Devices[d.ID]; !ok && len(st.s.Devices) >= MaxDevices {
		return errors.New("too many registered devices")
	}
	d.UpdatedAt = time.Now().Unix()
	st.s.Devices[d.ID] = d
	return st.save()
}

// Remove forgets an installation (opt-out or expired subscription).
func (st *Store) Remove(id string) error {
	st.mu.Lock()
	defer st.mu.Unlock()
	if _, ok := st.s.Devices[id]; !ok {
		return nil
	}
	delete(st.s.Devices, id)
	return st.save()
}

// List returns devices in a stable order.
func (st *Store) List() []Device {
	st.mu.Lock()
	defer st.mu.Unlock()
	out := make([]Device, 0, len(st.s.Devices))
	for _, d := range st.s.Devices {
		out = append(out, d)
	}
	sort.Slice(out, func(i, j int) bool { return out[i].ID < out[j].ID })
	return out
}

// Count reports registered installations.
func (st *Store) Count() int {
	st.mu.Lock()
	defer st.mu.Unlock()
	return len(st.s.Devices)
}
