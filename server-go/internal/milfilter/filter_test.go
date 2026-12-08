package milfilter

import (
	"encoding/json"
	"testing"
)

func plane(t *testing.T, js string) Plane {
	t.Helper()
	var row map[string]json.RawMessage
	if err := json.Unmarshal([]byte(js), &row); err != nil {
		t.Fatal(err)
	}
	return FromRow(row)
}

func TestShouldAlert(t *testing.T) {
	cases := map[string]bool{
		`{"hex":"ae1","flight":"RCH123","t":"C17","desc":"BOEING C-17A Globemaster III","dbFlags":1}`: true,
		`{"hex":"ae2","flight":"GAF1","t":"EUFI","desc":"Eurofighter Typhoon","mil":true}`:            true,
		`{"hex":"ae3","flight":"MMF01","t":"A332","desc":"Airbus A330 MRTT","dbFlags":1}`:             false,
		`{"hex":"ae4","flight":"N123","t":"C172","desc":"Cessna 172","mil":true}`:                     false,
		`{"hex":"ae5","flight":"DLH4","t":"A320","desc":"Airbus A320"}`:                               false,
		`{"hex":"ae6","flight":"USAF12","dbFlags":1}`:                                                 false,
		`{"hex":"ae7","flight":"RRR9","dbFlags":1}`:                                                   true,
		`{"hex":"ae8","flight":"RESQ1","t":"H145","category":"A7","dbFlags":1}`:                       false,
		`{"hex":"ae9","flight":"BAF1","t":"GLF5","desc":"Gulfstream V","mil":true}`:                   false,
		`{"hex":"aea","flight":"PAT1","t":"K35R","desc":"Boeing KC-135R Stratotanker","mil":true}`:    true,
	}
	for js, want := range cases {
		if got := ShouldAlert(plane(t, js), false); got != want {
			t.Errorf("%s: got %v want %v", js, got, want)
		}
	}
	if !ShouldAlert(plane(t, `{"hex":"abc","t":"A320"}`), true) {
		t.Error("special aircraft must always alert")
	}
}

func TestFromRowPosition(t *testing.T) {
	p := plane(t, `{"hex":"abc","lat":52.5,"lon":13.4,"alt_baro":"ground"}`)
	if !p.HasPos || p.HasAlt {
		t.Fatalf("%+v", p)
	}
}
