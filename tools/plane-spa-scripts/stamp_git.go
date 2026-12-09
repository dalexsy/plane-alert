package main

import (
	"encoding/json"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"time"
)

func stampDistGitSource(dist, repo string) error {
	sha, err := gitHead(repo)
	if err != nil {
		fmt.Println("[warn] skip build stamp:", err)
		return nil
	}
	payload := map[string]string{
		"gitSha":    sha,
		"builtAt":   time.Now().UTC().Format(time.RFC3339),
		"repo":      "plane-alert",
	}
	raw, err := json.Marshal(payload)
	if err != nil {
		return err
	}
	stampPath := filepath.Join(dist, "dryl-build-version.json")
	if err := os.WriteFile(stampPath, raw, 0o644); err != nil {
		return err
	}
	snippet := fmt.Sprintf(`<script>window.__DRYL_BUILD_VERSION__=%s;</script>`, string(raw))
	indexPath := filepath.Join(dist, "index.html")
	html, err := os.ReadFile(indexPath)
	if err != nil {
		return err
	}
	body := string(html)
	marker := "window.__DRYL_BUILD_VERSION__"
	if strings.Contains(body, marker) {
		return nil
	}
	insert := strings.Replace(body, "</head>", snippet+"\n</head>", 1)
	if insert == body {
		insert = snippet + "\n" + body
	}
	return os.WriteFile(indexPath, []byte(insert), 0o644)
}

func gitHead(repo string) (string, error) {
	cmd := exec.Command("git", "rev-parse", "HEAD")
	cmd.Dir = repo
	out, err := cmd.Output()
	if err != nil {
		return "", err
	}
	sha := strings.TrimSpace(string(out))
	if sha == "" {
		return "", fmt.Errorf("empty git sha")
	}
	return sha, nil
}