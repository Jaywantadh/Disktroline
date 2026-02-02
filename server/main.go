package main

import (
	"fmt"
	"io"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/Jaywantadh/Disktroline/server/internal/config"
	"github.com/Jaywantadh/Disktroline/server/internal/room"
	"github.com/Jaywantadh/Disktroline/server/internal/signaling"
	"github.com/Jaywantadh/Disktroline/server/internal/turn"
	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
)

func main() {
	// Load configuration
	cfg := config.Load()

	// Setup logging
	log.SetFlags(log.LstdFlags | log.Lshortfile)
	log.Printf("Starting Disktroline Signaling Server on port %s", cfg.Port)

	// Initialize room manager
	roomManager := room.NewManager(cfg.RoomTTL)
	defer roomManager.Stop()

	// Initialize signaling handler
	signalingHandler := signaling.NewHandler(roomManager, []string{cfg.FrontendOrigin})

	// Start TURN server
	turnServer, err := startTURNServer(cfg)
	if err != nil {
		log.Printf("[TURN] Warning: Failed to start TURN server: %v", err)
		log.Println("[TURN] Continuing without TURN - connections may fail on restricted networks")
	} else {
		defer turnServer.Stop()
	}

	// Setup router
	r := chi.NewRouter()

	// Middleware
	r.Use(middleware.Logger)
	r.Use(middleware.Recoverer)
	r.Use(middleware.RequestID)
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   []string{cfg.FrontendOrigin, "http://localhost:3000"},
		AllowedMethods:   []string{"GET", "POST", "OPTIONS"},
		AllowedHeaders:   []string{"Accept", "Content-Type", "X-Request-ID"},
		AllowCredentials: true,
		MaxAge:           300,
	}))

	// Routes
	r.Get("/health", healthHandler)
	r.Get("/ws", signalingHandler.ServeWS)
	r.Get("/stats", func(w http.ResponseWriter, r *http.Request) {
		turnStatus := "disabled"
		if turnServer != nil {
			turnStatus = "running"
		}
		fmt.Fprintf(w, `{"active_rooms": %d, "turn_server": "%s"}`, roomManager.GetRoomCount(), turnStatus)
	})

	// Graceful shutdown
	stop := make(chan os.Signal, 1)
	signal.Notify(stop, os.Interrupt, syscall.SIGTERM)

	// Start server
	server := &http.Server{
		Addr:    ":" + cfg.Port,
		Handler: r,
	}

	go func() {
		log.Printf("Server listening on http://localhost:%s", cfg.Port)
		log.Printf("WebSocket endpoint: ws://localhost:%s/ws", cfg.Port)
		log.Printf("Health check: http://localhost:%s/health", cfg.Port)
		if err := server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("Server error: %v", err)
		}
	}()

	// Wait for shutdown signal
	<-stop
	log.Println("Shutting down server...")
}

func startTURNServer(cfg *config.Config) (*turn.Server, error) {
	// Get public IP
	publicIP := cfg.TURNPublicIP
	if publicIP == "" {
		// Try to auto-detect public IP
		detectedIP, err := getPublicIP()
		if err != nil {
			return nil, fmt.Errorf("failed to detect public IP: %v (set TURN_PUBLIC_IP env var)", err)
		}
		publicIP = detectedIP
		log.Printf("[TURN] Auto-detected public IP: %s", publicIP)
	}

	// Create TURN server
	turnSrv, err := turn.NewServer(turn.Config{
		Realm:    cfg.TURNRealm,
		PublicIP: publicIP,
		Port:     cfg.TURNPort,
		Username: cfg.TURNUsername,
		Password: cfg.TURNPassword,
	})
	if err != nil {
		return nil, err
	}

	// Start TURN server
	if err := turnSrv.Start(); err != nil {
		return nil, err
	}

	return turnSrv, nil
}

func getPublicIP() (string, error) {
	// Use multiple services for reliability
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
		return string(ip), nil
	}

	return "", fmt.Errorf("all IP detection services failed")
}

func healthHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	fmt.Fprint(w, `{"status": "ok", "service": "disktroline-signaling"}`)
}
