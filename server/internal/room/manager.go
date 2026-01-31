package room

import (
	"log"
	"sync"
	"time"

	"github.com/gorilla/websocket"
)

// Manager handles room lifecycle operations
type Manager struct {
	rooms    map[string]*Room
	mu       sync.RWMutex
	roomTTL  time.Duration
	stopChan chan struct{}
}

// NewManager creates a new room manager
func NewManager(ttl time.Duration) *Manager {
	m := &Manager{
		rooms:    make(map[string]*Room),
		roomTTL:  ttl,
		stopChan: make(chan struct{}),
	}
	// Start cleanup goroutine
	go m.cleanupLoop()
	return m
}

// CreateRoom creates a new room and returns it
func (m *Manager) CreateRoom() *Room {
	m.mu.Lock()
	defer m.mu.Unlock()

	room := NewRoom(m.roomTTL)
	m.rooms[room.ID] = room
	log.Printf("[RoomManager] Created room: %s (TTL: %v)", room.ID, m.roomTTL)
	return room
}

// GetRoom retrieves a room by ID
func (m *Manager) GetRoom(id string) (*Room, bool) {
	m.mu.RLock()
	defer m.mu.RUnlock()
	room, exists := m.rooms[id]
	return room, exists
}

// JoinRoom adds a receiver to an existing room
func (m *Manager) JoinRoom(id string, conn *websocket.Conn) (*Room, error) {
	m.mu.Lock()
	defer m.mu.Unlock()

	room, exists := m.rooms[id]
	if !exists {
		return nil, ErrRoomNotFound
	}
	if room.IsExpired() {
		delete(m.rooms, id)
		return nil, ErrRoomExpired
	}
	if room.GetReceiver() != nil {
		return nil, ErrRoomFull
	}

	room.SetReceiver(conn)
	log.Printf("[RoomManager] Receiver joined room: %s", id)
	return room, nil
}

// RemoveRoom removes a room by ID
func (m *Manager) RemoveRoom(id string) {
	m.mu.Lock()
	defer m.mu.Unlock()
	if room, exists := m.rooms[id]; exists {
		room.Close()
		delete(m.rooms, id)
		log.Printf("[RoomManager] Removed room: %s", id)
	}
}

// GetRoomCount returns the number of active rooms
func (m *Manager) GetRoomCount() int {
	m.mu.RLock()
	defer m.mu.RUnlock()
	return len(m.rooms)
}

// cleanupLoop periodically removes expired rooms
func (m *Manager) cleanupLoop() {
	ticker := time.NewTicker(1 * time.Minute)
	defer ticker.Stop()

	for {
		select {
		case <-ticker.C:
			m.cleanupExpired()
		case <-m.stopChan:
			return
		}
	}
}

// cleanupExpired removes all expired rooms
func (m *Manager) cleanupExpired() {
	m.mu.Lock()
	defer m.mu.Unlock()

	now := time.Now()
	expiredCount := 0
	for id, room := range m.rooms {
		if now.After(room.ExpiresAt) {
			room.Close()
			delete(m.rooms, id)
			expiredCount++
		}
	}
	if expiredCount > 0 {
		log.Printf("[RoomManager] Cleaned up %d expired rooms", expiredCount)
	}
}

// Stop stops the cleanup goroutine
func (m *Manager) Stop() {
	close(m.stopChan)
}
