package main

import (
	"encoding/json"
	"fmt"
	"io"
	"os"
	"path/filepath"
)

func prepareFunctionsShared() error {
	root, err := repoRoot()
	if err != nil {
		return err
	}
	shared := filepath.Join(root, "shared")
	functions := filepath.Join(root, "functions")
	outDir := filepath.Join(functions, "shared-package")
	raw, err := os.ReadFile(filepath.Join(shared, "package.json"))
	if err != nil {
		return err
	}
	var pkg map[string]any
	if err := json.Unmarshal(raw, &pkg); err != nil {
		return err
	}
	minimal := map[string]any{}
	for _, key := range []string{"name", "version", "description", "main", "module", "types", "exports", "license", "keywords"} {
		if v, ok := pkg[key]; ok {
			minimal[key] = v
		}
	}
	_ = os.RemoveAll(outDir)
	if err := os.MkdirAll(outDir, 0o755); err != nil {
		return err
	}
	encoded, err := json.MarshalIndent(minimal, "", "  ")
	if err != nil {
		return err
	}
	if err := os.WriteFile(filepath.Join(outDir, "package.json"), encoded, 0o644); err != nil {
		return err
	}
	if err := copyTree(filepath.Join(shared, "dist"), filepath.Join(outDir, "dist")); err != nil {
		return err
	}
	if err := copyTree(filepath.Join(shared, "data"), filepath.Join(outDir, "data")); err != nil {
		return err
	}
	fmt.Println("Prepared shared package for functions:", outDir)
	return nil
}

func copyTree(src, dest string) error {
	if _, err := os.Stat(src); err != nil {
		return err
	}
	return filepath.WalkDir(src, func(path string, d os.DirEntry, err error) error {
		if err != nil || d.IsDir() {
			return err
		}
		rel, err := filepath.Rel(src, path)
		if err != nil {
			return err
		}
		target := filepath.Join(dest, rel)
		if err := os.MkdirAll(filepath.Dir(target), 0o755); err != nil {
			return err
		}
		return copyFile(path, target)
	})
}