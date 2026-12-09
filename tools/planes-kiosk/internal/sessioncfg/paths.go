package sessioncfg

import (
	"os"
	"path/filepath"
)

type Paths struct {
	ConfigDir string
	Profile   string
	CredsFile string
	JarFile   string
	LoginURL  string
	VerifyURL string
	PlanesURL string
}

func DefaultPaths() Paths {
	config := envOr("PLANES_KIOSK_CONFIG", "/home/pi/.config/planes-kiosk")
	return Paths{
		ConfigDir: config,
		Profile:   envOr("PLANES_KIOSK_PROFILE", "/home/pi/.config/planes-kiosk-chromium"),
		CredsFile: filepath.Join(config, "credentials.env"),
		JarFile:   filepath.Join(config, "session.jar"),
		LoginURL:  envOr("DRYL_AUTH_LOGIN_JSON", "https://admin.dryl.io/api/auth/login-json"),
		VerifyURL: envOr("DRYL_AUTH_VERIFY_URL", "https://admin.dryl.io/api/auth/verify"),
		PlanesURL: envOr("PLANES_KIOSK_URL", "https://planes.dryl.io/"),
	}
}

func envOr(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}