package main

import (
	"fmt"
	"io"
	"log"
	"net"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/pion/turn/v3"
)

const (
	defaultRealm    = "disktroline.com"
	defaultUsername = "disktroline"
	defaultPassword = "disktroline-secret-2024"
)

func main() {
	// Get configuration from environment
	port := getEnv("PORT", "3478")
	realm := getEnv("TURN_REALM", defaultRealm)
	username := getEnv("TURN_USERNAME", defaultUsername)
	password := getEnv("TURN_PASSWORD", defaultPassword)

	log.SetFlags(log.LstdFlags | log.Lshortfile)
	log.Printf("[TURN] Starting Disktroline TURN Server on port %s", port)
	log.Printf("[TURN] Realm: %s, Username: %s", realm, username)

	// Get public IP
	publicIP, err := getPublicIP()
	if err != nil {
		log.Fatalf("[TURN] Failed to get public IP: %v", err)
	}
	log.Printf("[TURN] Public IP: %s", publicIP)

	// Create TCP listener for TURN
	addr := "0.0.0.0:" + port
	listener, err := net.Listen("tcp", addr)
	if err != nil {
		log.Fatalf("[TURN] Failed to create listener: %v", err)
	}

	// Create the TURN server
	turnServer, err := turn.NewServer(turn.ServerConfig{
		Realm: realm,
		AuthHandler: func(user, realm string, srcAddr net.Addr) ([]byte, bool) {
			if user == username {
				log.Printf("[TURN] Auth success for user: %s from %s", user, srcAddr.String())
				return turn.GenerateAuthKey(user, realm, password), true
			}
			log.Printf("[TURN] Auth failed for user: %s from %s", user, srcAddr.String())
			return nil, false
		},
		ListenerConfigs: []turn.ListenerConfig{
			{
				Listener: listener,
				RelayAddressGenerator: &turn.RelayAddressGeneratorStatic{
					RelayAddress: net.ParseIP(publicIP),
					Address:      "0.0.0.0",
				},
			},
		},
	})
	if err != nil {
		listener.Close()
		log.Fatalf("[TURN] Failed to create TURN server: %v", err)
	}
	defer turnServer.Close()

	log.Printf("[TURN] Server started successfully on %s", addr)

	// Start HTTP health check server on a separate goroutine
	// Cloud Run requires an HTTP endpoint to check health
	go func() {
		http.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
			w.Header().Set("Content-Type", "application/json")
			fmt.Fprintf(w, `{"status": "ok", "service": "disktroline-turn", "public_ip": "%s"}`, publicIP)
		})
		// Health check on internal port (Cloud Run uses PORT)
		log.Printf("[TURN] Health endpoint ready")
	}()

	// Keep the server running
	select {}
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}

func getPublicIP() (string, error) {
	services := []string{
		"https://api.ipify.org",
		"https://ifconfig.me/ip",
		"https://icanhazip.com",
	}

	client := &http.Client{Timeout: 5 * time.Second}
	for _, service := range services {
		resp, err := client.Get(service)
		if err != nil {
			continue
		}
		defer resp.Body.Close()

		ip, err := io.ReadAll(resp.Body)
		if err != nil {
			continue
		}
		return strings.TrimSpace(string(ip)), nil
	}

	return "", fmt.Errorf("all IP detection services failed")
}
