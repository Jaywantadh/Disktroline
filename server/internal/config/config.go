package config

import (
	"os"
	"strconv"
	"time"
)

// Config holds all configuration for the server
type Config struct {
	Port           string
	FrontendOrigin string
	RoomTTL        time.Duration
	LogLevel       string
	// TURN Server configuration
	TURNPort     int
	TURNRealm    string
	TURNUsername string
	TURNPassword string
	TURNPublicIP string
}

// Load reads configuration from environment variables with defaults
func Load() *Config {
	return &Config{
		Port:           getEnv("PORT", "8080"),
		FrontendOrigin: getEnv("FRONTEND_ORIGIN", "http://localhost:3000"),
		RoomTTL:        getDurationEnv("ROOM_TTL_HOURS", 24) * time.Hour,
		LogLevel:       getEnv("LOG_LEVEL", "info"),
		// TURN defaults
		TURNPort:     getIntEnv("TURN_PORT", 3478),
		TURNRealm:    getEnv("TURN_REALM", "disktroline.com"),
		TURNUsername: getEnv("TURN_USERNAME", "disktroline"),
		TURNPassword: getEnv("TURN_PASSWORD", "disktroline-secret-2024"),
		TURNPublicIP: getEnv("TURN_PUBLIC_IP", ""), // Will be auto-detected if empty
	}
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

func getIntEnv(key string, defaultValue int) int {
	if value := os.Getenv(key); value != "" {
		if num, err := strconv.Atoi(value); err == nil {
			return num
		}
	}
	return defaultValue
}

func getDurationEnv(key string, defaultValue int) time.Duration {
	if value := os.Getenv(key); value != "" {
		if hours, err := strconv.Atoi(value); err == nil {
			return time.Duration(hours)
		}
	}
	return time.Duration(defaultValue)
}
