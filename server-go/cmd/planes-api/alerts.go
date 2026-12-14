package main

import (
	"dryl-planes/internal/alertrun"
	"dryl-planes/internal/alertstore"
	"dryl-planes/internal/api"
	"dryl-planes/internal/pwaapi"
	"os"
	"path/filepath"
	"strings"
	"time"
)

// webPushEnabled arms PWA alerts on production; staging stays muted unless set to 1.
func webPushEnabled() bool {
	flag := strings.TrimSpace(os.Getenv("PLANES_API_WEB_PUSH_ENABLED"))
	if flag == "0" {
		return false
	}
	return os.Getenv("DRYL_ENV") != "staging" || flag == "1"
}

func startAlerts(app *api.App, root string) (r *alertrun.Runner, err error) {
	defer func() {
		if err != nil {
			app.AlertsOff = "startup failed"
		}
	}()
	keys, err := alertstore.LoadKeys(root)
	if err != nil {
		return nil, err
	}
	store, err := alertstore.Open(filepath.Join(root, "pwa-alerts.json"), filepath.Join(root, "planes-api-store.json"))
	if err != nil {
		return nil, err
	}
	runner := &alertrun.Runner{
		Store:    store,
		Fetch:    app.Aircraft.Fetch,
		Sender:   alertrun.WebPush{Keys: keys, Subject: alertstore.Subject()},
		Interval: 60 * time.Second,
	}
	app.Alerts = &pwaapi.Handler{Store: store, PublicKey: keys.PublicKey, Sender: runner.Sender}
	app.AlertStats = runner.Stats
	return runner, nil
}
