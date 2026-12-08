package milfilter

import "strings"

func hasPrefix(callsign string, prefixes []string) bool {
	n := NormalizeCallsign(callsign)
	if n == "" {
		return false
	}
	for _, p := range prefixes {
		if strings.HasPrefix(n, p) {
			return true
		}
	}
	return false
}

// IsMilitaryCallsign matches known air-force callsign prefixes.
func IsMilitaryCallsign(callsign string) bool { return hasPrefix(callsign, milCallsignPrefixes) }

func isBoringCallsign(callsign string) bool { return hasPrefix(callsign, boringCallsignPrefixes) }

func isJunk(v string) bool {
	v = strings.ToUpper(strings.NewReplacer("-", "", " ", "", "_", "", "/", "").Replace(strings.TrimSpace(v)))
	return v == "" || junkToken.MatchString(v)
}

func meaningfulModel(p Plane) bool {
	if p.Type != "" && !isJunk(p.Type) && !strings.EqualFold(p.Type, "helicopter") {
		return true
	}
	return p.Desc != "" && !isJunk(p.Desc) && !strings.EqualFold(p.Desc, "helicopter")
}

func likelyHelicopter(p Plane) bool {
	t := strings.ToUpper(strings.NewReplacer("-", "", " ", "").Replace(p.Type))
	if strings.EqualFold(p.Category, "A7") || strings.EqualFold(p.Desc, "helicopter") {
		return true
	}
	if t != "" && !isJunk(t) {
		if heliType.MatchString(t) {
			return true
		}
		for _, k := range heliKnown {
			if k == t {
				return true
			}
		}
	}
	return heliCallsign.MatchString(NormalizeCallsign(p.Flight))
}

func boringTypeOrDesc(typ, desc string) bool {
	if typ != "" {
		for _, b := range boringTypes {
			if strings.Contains(typ, b) {
				return true
			}
		}
	}
	if desc == "" {
		return false
	}
	up := strings.ToUpper(desc)
	if boringDesc.MatchString(up) {
		return true
	}
	flat := strings.NewReplacer("-", "", " ", "").Replace(up)
	for _, b := range boringTypes {
		if strings.Contains(flat, b) {
			return true
		}
	}
	return false
}

// IsBoring reports trainers, transports and business jets that stay quiet.
func IsBoring(p Plane) bool {
	cs := p.Flight
	if isBoringCallsign(cs) {
		return true
	}
	if likelyHelicopter(p) && !meaningfulModel(p) {
		return true
	}
	typ := strings.ToUpper(strings.NewReplacer("-", "", " ", "").Replace(p.Type))
	if isJunk(typ) {
		typ = ""
	}
	desc := p.Desc
	if isJunk(desc) {
		desc = ""
	}
	usaf := strings.HasPrefix(NormalizeCallsign(cs), "USAF")
	milCS := IsMilitaryCallsign(cs)
	if typ == "" && desc == "" && !meaningfulModel(p) {
		if usaf {
			return true
		}
		if milCS {
			return false
		}
		if p.Flagged() {
			return true
		}
	}
	if boringTypeOrDesc(typ, desc) {
		return true
	}
	if overrideDesc.MatchString(strings.ToUpper(p.Desc)) {
		return false
	}
	if desc == "" {
		if typ != "" {
			return false
		}
		return usaf || (!milCS && p.Flagged())
	}
	signal := p.Flagged() || milCS
	if signal && !interestDesc.MatchString(strings.ToUpper(desc)) && typ == "" {
		return usaf || !milCS
	}
	return false
}

// ShouldAlert is the single alert gate: special always, else military and not boring.
func ShouldAlert(p Plane, special bool) bool {
	if special {
		return true
	}
	if !(p.Flagged() || IsMilitaryCallsign(p.Flight)) {
		return false
	}
	return !IsBoring(p)
}
