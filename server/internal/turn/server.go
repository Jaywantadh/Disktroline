package turn

import (
	"log"
	"net"
	"strconv"

	"github.com/pion/turn/v3"
)

// Config holds TURN server configuration
type Config struct {
	Realm      string
	PublicIP   string
	Port       int
	Username   string
	Password   string
}

// Server wraps the pion/turn server
type Server struct {
	config     Config
	turnServer *turn.Server
	listener   net.Listener
}

// NewServer creates a new TURN server instance
func NewServer(cfg Config) (*Server, error) {
	return &Server{
		config: cfg,
	}, nil
}

// Start starts the TURN server on TCP
func (s *Server) Start() error {
	// Create TCP listener for TURN
	addr := "0.0.0.0:" + strconv.Itoa(s.config.Port)
	listener, err := net.Listen("tcp", addr)
	if err != nil {
		return err
	}
	s.listener = listener

	log.Printf("[TURN] Starting TURN server on TCP %s", addr)
	log.Printf("[TURN] Realm: %s, Username: %s", s.config.Realm, s.config.Username)

	// Create the TURN server
	turnServer, err := turn.NewServer(turn.ServerConfig{
		Realm: s.config.Realm,
		// AuthHandler validates TURN credentials
		AuthHandler: func(username, realm string, srcAddr net.Addr) ([]byte, bool) {
			if username == s.config.Username {
				// Return the key for this user
				return turn.GenerateAuthKey(username, realm, s.config.Password), true
			}
			log.Printf("[TURN] Auth failed for user: %s from %s", username, srcAddr.String())
			return nil, false
		},
		// TCP listener for TURN over TCP (works through firewalls on port 443)
		ListenerConfigs: []turn.ListenerConfig{
			{
				Listener: listener,
				RelayAddressGenerator: &turn.RelayAddressGeneratorStatic{
					RelayAddress: net.ParseIP(s.config.PublicIP),
					Address:      "0.0.0.0",
				},
			},
		},
	})
	if err != nil {
		listener.Close()
		return err
	}

	s.turnServer = turnServer
	log.Printf("[TURN] Server started successfully. Public IP: %s", s.config.PublicIP)
	return nil
}

// Stop stops the TURN server
func (s *Server) Stop() error {
	log.Println("[TURN] Stopping TURN server...")
	if s.turnServer != nil {
		return s.turnServer.Close()
	}
	return nil
}

// GetPublicIP attempts to detect the public IP address
func GetPublicIP() string {
	// For Cloud Run, we can use the K_SERVICE env or detect via external service
	// For now, return empty and let config override
	return ""
}
