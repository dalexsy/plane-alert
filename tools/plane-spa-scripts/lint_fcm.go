package main

import (
	"fmt"
	"os"
	"path/filepath"
	"regexp"
	"strings"
)

func lintNoFcmSw() error {
	root, err := repoRoot()
	if err != nil {
		return err
	}
	forbidden := []string{"firebase", "gstatic.com/firebasejs", "plane-alert-800ff", "firebase-messaging"}
	var parts []string
	for _, f := range forbidden {
		parts = append(parts, regexp.QuoteMeta(f))
	}
	re := regexp.MustCompile("(?i)" + strings.Join(parts, "|"))
	targets := []string{
		filepath.Join(root, "public", "sw.js"),
		filepath.Join(root, "dist", "plane-alert", "browser", "sw.js"),
		filepath.Join(root, "src", "main.ts"),
	}
	checked := 0
	var failures []string
	for _, file := range targets {
		raw, err := os.ReadFile(file)
		if err != nil {
			continue
		}
		checked++
		if re.Find(raw) != nil {
			failures = append(failures, filepath.ToSlash(strings.TrimPrefix(file, root+string(os.PathSeparator))))
		}
		if strings.HasSuffix(file, "main.ts") {
			if regexp.MustCompile(`\.register\s*\(\s*['"]/sw\.js['"]`).Match(raw) {
				failures = append(failures, "src/main.ts still registers /sw.js")
			}
		}
	}
	if checked == 0 {
		return fmt.Errorf("[fail] no sw.js or register() path to grep")
	}
	if len(failures) > 0 {
		fmt.Fprintln(os.Stderr, "[fail] shipped sw.js / register() path must not mention firebase:")
		for _, line := range failures {
			fmt.Fprintln(os.Stderr, " ", line)
		}
		return fmt.Errorf("lint-fcm-sw failed")
	}
	fmt.Println("[ok] sw.js and register() path have no firebase")
	return nil
}