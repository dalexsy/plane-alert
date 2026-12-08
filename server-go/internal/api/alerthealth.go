package api

func (a *App) alertHealth() map[string]any {
	if a.Alerts == nil || a.AlertStats == nil {
		return map[string]any{"enabled": false, "reason": a.AlertsOff}
	}
	scan, sent := a.AlertStats()
	return map[string]any{"enabled": true, "lastScanUnix": scan, "sent": sent}
}
