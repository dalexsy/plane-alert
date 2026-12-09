package main

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
)

func devDBServer() error {
	root, err := repoRoot()
	if err != nil {
		return err
	}
	dbFile := filepath.Join(root, "user-aircraft-db-auto.json")
	mux := http.NewServeMux()
	mux.HandleFunc("/save-db", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusOK)
			return
		}
		if r.Method != http.MethodPost {
			w.WriteHeader(http.StatusNotFound)
			return
		}
		body, err := io.ReadAll(r.Body)
		if err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		var payload struct {
			Content string `json:"content"`
			Count   int    `json:"count"`
		}
		if err := json.Unmarshal(body, &payload); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		if err := os.WriteFile(dbFile, []byte(payload.Content), 0o644); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		fmt.Printf("Updated user-aircraft-db-auto.json (%d aircraft)\n", payload.Count)
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(`{"success":true}`))
	})
	addr := ":3001"
	fmt.Printf("File server on http://localhost%s\n", addr)
	fmt.Printf("Aircraft DB: %s\n", dbFile)
	return http.ListenAndServe(addr, mux)
}