package api

func (a *App) alertHealth() map[string]any {
	if a.Alerts == nil || a.AlertStats == nil {
		return map[string]any{"enabled": false, "reason": a.AlertsOff}
	}
	scan, sent := a.AlertStats()
	out := map[string]any{"enabled": true, "lastScanUnix": scan, "sent": sent}
	if n := a.Alerts.DeviceCount(); n >= 0 {
		out["devices"] = n
	}
	return out
}
