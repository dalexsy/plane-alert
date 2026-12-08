package pwaapi

import (
	"dryl-planes/internal/alertstore"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"strings"
	"testing"
)

func serve(t *testing.T) (*http.ServeMux, *alertstore.Store) {
	st, err := alertstore.Open(filepath.Join(t.TempDir(), "p.json"), "")
	if err != nil {
		t.Fatal(err)
	}
	mux := http.NewServeMux()
	(&Handler{Store: st, PublicKey: "PUB"}).Mount(mux)
	return mux, st
}

func post(mux *http.ServeMux, body string) *httptest.ResponseRecorder {
	w := httptest.NewRecorder()
	mux.ServeHTTP(w, httptest.NewRequest("POST", "/registerPwaAlerts", strings.NewReader(body)))
	return w
}

const good = `{"installationId":"install-0001","location":{"lat":52.5,"lon":13.4},"radiusKm":80,"webPushSubscription":{"endpoint":"https://fcm.googleapis.com/fcm/send/abc","keys":{"p256dh":"BNcRdreALRFXTkOOUHK1EtK2wtaz5Ry4YfYCA","auth":"tBHItJI5svbpez7K"}}}`

func TestRegisterAndOptOut(t *testing.T) {
	mux, st := serve(t)
	if w := post(mux, good); w.Code != 200 || st.Count() != 1 {
		t.Fatalf("%d %s", w.Code, w.Body)
	}
	off := `{"installationId":"install-0001","pwaNotificationsEnabled":false,"location":{"lat":1,"lon":1}}`
	if w := post(mux, off); w.Code != 200 || st.Count() != 0 {
		t.Fatalf("%d %s", w.Code, w.Body)
	}
}

func TestRejectsUnsafeInput(t *testing.T) {
	mux, st := serve(t)
	for _, body := range []string{
		strings.Replace(good, "https://fcm.googleapis.com/fcm/send/abc", "https://127.0.0.1/x", 1),
		strings.Replace(good, "https://fcm.googleapis.com", "http://fcm.googleapis.com", 1),
		strings.Replace(good, "52.5", "952.5", 1),
		strings.Replace(good, "install-0001", "short", 1),
	} {
		if w := post(mux, body); w.Code != 400 {
			t.Errorf("want 400, got %d for %s", w.Code, body)
		}
	}
	if st.Count() != 0 {
		t.Fatal("nothing should be stored")
	}
	w := httptest.NewRecorder()
	mux.ServeHTTP(w, httptest.NewRequest("GET", "/push/vapidPublicKey", nil))
	if w.Code != 200 || !strings.Contains(w.Body.String(), "PUB") {
		t.Fatal(w.Body)
	}
}
