package room

import (
	"crypto/rand"
	"encoding/hex"
	"sync"
	"time"

	"github.com/gorilla/websocket"
)

// Room represents a P2P session between a sender and receiver
type Room struct {
	ID           string
	SenderConn   *websocket.Conn
	ReceiverConn *websocket.Conn
	CreatedAt    time.Time
	ExpiresAt    time.Time
	mu           sync.RWMutex
}

// NewRoom creates a new room with a unique ID and TTL
func NewRoom(ttl time.Duration) *Room {
	return &Room{
		ID:        generateRoomID(),
		CreatedAt: time.Now(),
		ExpiresAt: time.Now().Add(ttl),
	}
}

// IsExpired checks if the room has exceeded its TTL
func (r *Room) IsExpired() bool {
	r.mu.RLock()
	defer r.mu.RUnlock()
	return time.Now().After(r.ExpiresAt)
}

// SetSender sets the sender's WebSocket connection
func (r *Room) SetSender(conn *websocket.Conn) {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.SenderConn = conn
}

// SetReceiver sets the receiver's WebSocket connection
func (r *Room) SetReceiver(conn *websocket.Conn) {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.ReceiverConn = conn
}

// GetSender returns the sender's connection
func (r *Room) GetSender() *websocket.Conn {
	r.mu.RLock()
	defer r.mu.RUnlock()
	return r.SenderConn
}

// GetReceiver returns the receiver's connection
func (r *Room) GetReceiver() *websocket.Conn {
	r.mu.RLock()
	defer r.mu.RUnlock()
	return r.ReceiverConn
}

// HasBothPeers checks if both sender and receiver are connected
func (r *Room) HasBothPeers() bool {
	r.mu.RLock()
	defer r.mu.RUnlock()
	return r.SenderConn != nil && r.ReceiverConn != nil
}

// Close closes both WebSocket connections
func (r *Room) Close() {
	r.mu.Lock()
	defer r.mu.Unlock()
	if r.SenderConn != nil {
		r.SenderConn.Close()
	}
	if r.ReceiverConn != nil {
		r.ReceiverConn.Close()
	}
}

// generateRoomID creates a 6-character alphanumeric room code
func generateRoomID() string {
	bytes := make([]byte, 3)
	rand.Read(bytes)
	return hex.EncodeToString(bytes)
}
