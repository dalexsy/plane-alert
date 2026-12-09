package session

import (
	"github.com/dalexsy/plane-alert/tools/planes-kiosk/internal/sessioncfg"
)

type Paths = sessioncfg.Paths

func DefaultPaths() Paths {
	return sessioncfg.DefaultPaths()
}

func LoadCredentials(p Paths) (user, password string, err error) {
	return sessioncfg.LoadCredentials(p)
}