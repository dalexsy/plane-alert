package main

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"
)

func lintNotificationDelivery() error {
	root, err := repoRoot()
	if err != nil {
		return err
	}
	appRoot := filepath.Join(root, "src", "app")
	allowed := map[string]bool{
		filepath.Join(appRoot, "app.component.ts"):                                     true,
		filepath.Join(appRoot, "services", "notification", "notification.service.ts"): true,
	}
	var offenders []string
	err = filepath.WalkDir(appRoot, func(path string, d os.DirEntry, walkErr error) error {
		if walkErr != nil || d.IsDir() || !strings.HasSuffix(d.Name(), ".ts") {
			return walkErr
		}
		if allowed[path] {
			return nil
		}
		raw, err := os.ReadFile(path)
		if err != nil {
			return err
		}
		if strings.Contains(string(raw), "showMilitaryPlaneNotification") {
			offenders = append(offenders, strings.TrimPrefix(path, root+string(os.PathSeparator)))
		}
		return nil
	})
	if err != nil {
		return err
	}
	if len(offenders) > 0 {
		fmt.Fprintln(os.Stderr, "[fail] browser notifications must remain test-only; Pushover owns automatic aircraft delivery:")
		for _, f := range offenders {
			fmt.Fprintln(os.Stderr, " ", f)
		}
		return fmt.Errorf("lint-notification-delivery failed")
	}
	fmt.Println("[ok] notification delivery: in-tab test only; server Pushover and/or Web Push")
	return nil
}