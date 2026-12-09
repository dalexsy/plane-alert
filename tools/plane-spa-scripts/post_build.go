package main

import (
	"fmt"
	"io"
	"os"
	"path/filepath"
	"regexp"
	"strings"
)

func postBuild() error {
	root, err := repoRoot()
	if err != nil {
		return err
	}
	dist := filepath.Join(root, "dist", "plane-alert", "browser")
	if _, err := os.Stat(filepath.Join(dist, "index.html")); err != nil {
		return fmt.Errorf("[fail] index.html not found in dist/plane-alert/browser")
	}
	swSrc := filepath.Join(root, "public", "sw.js")
	swDest := filepath.Join(dist, "sw.js")
	if _, err := os.Stat(swSrc); err == nil {
		if err := copyFile(swSrc, swDest); err != nil {
			return err
		}
		fmt.Println("[info] Copied Web Push service worker to dist")
	}
	pubProbe := filepath.Join(root, "public", "assets", "favicon")
	distProbe := filepath.Join(dist, "assets", "favicon")
	if st, err := os.Stat(pubProbe); err == nil && st.IsDir() {
		_ = os.MkdirAll(distProbe, 0o755)
		for _, name := range []string{"site.webmanifest", "favicon.ico"} {
			src := filepath.Join(pubProbe, name)
			if _, err := os.Stat(src); err != nil {
				continue
			}
			if err := copyFile(src, filepath.Join(distProbe, name)); err != nil {
				return err
			}
		}
		fmt.Println("[info] Synced auth-probe favicon assets to dist")
	}
	indexPath := filepath.Join(dist, "index.html")
	raw, err := os.ReadFile(indexPath)
	if err != nil {
		return err
	}
	html := string(raw)
	rePrint := regexp.MustCompile(`<link rel="stylesheet" href="(styles-[^"]+\.css)" media="print" onload="this\.media='all'">`)
	html = rePrint.ReplaceAllString(html, `<link rel="stylesheet" href="$1">`)
	reFlag := regexp.MustCompile(`<link rel="preload" href="(https://cdnjs\.cloudflare\.com/ajax/libs/flag-icon-css[^"]+)" as="style">`)
	html = reFlag.ReplaceAllString(html, `<link rel="stylesheet" href="$1">`)
	if err := os.WriteFile(indexPath, []byte(html), 0o644); err != nil {
		return err
	}
	if err := stampDistGitSource(dist, root); err != nil {
		return err
	}
	return nil
}

func copyFile(src, dest string) error {
	in, err := os.Open(src)
	if err != nil {
		return err
	}
	defer in.Close()
	_ = os.MkdirAll(filepath.Dir(dest), 0o755)
	out, err := os.Create(dest)
	if err != nil {
		return err
	}
	defer out.Close()
	_, err = io.Copy(out, in)
	return err
}