package releasetests

import (
	"dryl-planes/internal/alertstore"
	"dryl-planes/internal/pwaapi"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"strings"
	"testing"
)

func TestPwaRegisterAndOptOut(t *testing.T) {
	st, err := alertstore.Open(filepath.Join(t.TempDir(), "p.json"), "")
	if err != nil {
		t.Fatal(err)
	}
	mux := http.NewServeMux()
	(&pwaapi.Handler{Store: st, PublicKey: "PUB"}).Mount(mux)
	good := `{"installationId":"install-0001","location":{"lat":52.5,"lon":13.4},"radiusKm":80,"webPushSubscription":{"endpoint":"https://fcm.googleapis.com/fcm/send/abc","keys":{"p256dh":"BNcRdreALRFXTkOOUHK1EtK2wtaz5Ry4YfYCA","auth":"tBHItJI5svbpez7K"}}}`
	w := httptest.NewRecorder()
	mux.ServeHTTP(w, httptest.NewRequest("POST", "/registerPwaAlerts", strings.NewReader(good)))
	if w.Code != 200 || st.Count() != 1 {
		t.Fatalf("register %d %s count=%d", w.Code, w.Body, st.Count())
	}
	off := `{"installationId":"install-0001","pwaNotificationsEnabled":false,"location":{"lat":1,"lon":1}}`
	w = httptest.NewRecorder()
	mux.ServeHTTP(w, httptest.NewRequest("POST", "/registerPwaAlerts", strings.NewReader(off)))
	if w.Code != 200 || st.Count() != 0 {
		t.Fatalf("opt out %d %s count=%d", w.Code, w.Body, st.Count())
	}
}