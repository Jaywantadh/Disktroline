package signaling

import (
	"encoding/json"
	"log"
	"net/http"
	"sync"
	"time"

	"github.com/Jaywantadh/Disktroline/server/internal/room"
	"github.com/gorilla/websocket"
)

// Handler handles WebSocket signaling for P2P connections
type Handler struct {
	roomManager *room.Manager
	upgrader    websocket.Upgrader
	connRoom    map[*websocket.Conn]string // Maps connection to room ID
	mu          sync.RWMutex
}

// NewHandler creates a new signaling handler
func NewHandler(rm *room.Manager, allowedOrigins []string) *Handler {
	return &Handler{
		roomManager: rm,
		upgrader: websocket.Upgrader{
			ReadBufferSize:  1024,
			WriteBufferSize: 1024,
			CheckOrigin: func(r *http.Request) bool {
				// Allow all origins (handled by Middleware CORS usually, but safe for WS)
				return true
			},
			HandshakeTimeout: 10 * time.Second,
		},
		connRoom: make(map[*websocket.Conn]string),
	}
}

// ServeWS handles WebSocket upgrade and message routing
func (h *Handler) ServeWS(w http.ResponseWriter, r *http.Request) {
	conn, err := h.upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Printf("[Signaling] Failed to upgrade connection: %v", err)
		return
	}
	defer h.handleDisconnect(conn)

	log.Printf("[Signaling] New WebSocket connection from %s", r.RemoteAddr)

	// Increased timeout for long file transfers (5 minutes)
	const pongWait = 5 * time.Minute

	// Set read deadlines and pong handler for keepalive
	conn.SetReadLimit(32768) // 32KB max message size
	conn.SetReadDeadline(time.Now().Add(pongWait))
	conn.SetPongHandler(func(string) error {
		conn.SetReadDeadline(time.Now().Add(pongWait))
		return nil
	})

	// Start ping sender goroutine to keep connection alive
	done := make(chan struct{})
	go func() {
		ticker := time.NewTicker(30 * time.Second)
		defer ticker.Stop()
		for {
			select {
			case <-ticker.C:
				if err := conn.WriteControl(websocket.PingMessage, nil, time.Now().Add(10*time.Second)); err != nil {
					log.Printf("[Signaling] Ping failed: %v", err)
					return
				}
			case <-done:
				return
			}
		}
	}()
	defer close(done) // Stop ping sender when connection closes

	for {
		_, data, err := conn.ReadMessage()
		if err != nil {
			if websocket.IsUnexpectedCloseError(err, websocket.CloseGoingAway, websocket.CloseAbnormalClosure) {
				log.Printf("[Signaling] Connection error: %v", err)
			}
			break
		}

		// Reset deadline on any message received
		conn.SetReadDeadline(time.Now().Add(pongWait))

		var msg Message
		if err := json.Unmarshal(data, &msg); err != nil {
			log.Printf("[Signaling] Failed to parse message: %v", err)
			continue
		}

		h.handleMessage(conn, &msg)
	}
}

// handleMessage routes messages to appropriate handlers
func (h *Handler) handleMessage(conn *websocket.Conn, msg *Message) {
	switch msg.Type {
	case TypePing:
		// Respond to Ping with Pong to keep connection alive
		if err := conn.WriteJSON(Message{Type: TypePong}); err != nil {
			log.Printf("[Signaling] Failed to send pong: %v", err)
		}
	case TypeCreateRoom:
		h.handleCreateRoom(conn)
	case TypeJoinRoom:
		h.handleJoinRoom(conn, msg.Payload)
	case TypeOffer, TypeAnswer, TypeCandidate:
		h.handleRelay(conn, msg)
	case TypeLeave:
		h.handleLeave(conn)
	default:
		log.Printf("[Signaling] Unknown message type: %s", msg.Type)
		h.sendError(conn, "unknown_type", "Unknown message type: "+string(msg.Type))
	}
}

// handleCreateRoom creates a new room and assigns sender
func (h *Handler) handleCreateRoom(conn *websocket.Conn) {
	newRoom := h.roomManager.CreateRoom()
	newRoom.SetSender(conn)

	h.mu.Lock()
	h.connRoom[conn] = newRoom.ID
	h.mu.Unlock()

	response, _ := NewMessage(TypeRoomCreated, RoomPayload{
		RoomID: newRoom.ID,
	})

	if err := conn.WriteJSON(response); err != nil {
		log.Printf("[Signaling] Failed to send room_created: %v", err)
	}
	log.Printf("[Signaling] Room created: %s", newRoom.ID)
}

// handleJoinRoom adds a receiver to an existing room
func (h *Handler) handleJoinRoom(conn *websocket.Conn, payload json.RawMessage) {
	var joinPayload JoinRoomPayload
	if err := json.Unmarshal(payload, &joinPayload); err != nil {
		h.sendError(conn, "invalid_payload", "Invalid join_room payload")
		return
	}

	existingRoom, err := h.roomManager.JoinRoom(joinPayload.RoomID, conn)
	if err != nil {
		switch err {
		case room.ErrRoomNotFound:
			h.sendError(conn, "room_not_found", "Room does not exist")
		case room.ErrRoomExpired:
			h.sendError(conn, "room_expired", "Room has expired")
		case room.ErrRoomFull:
			h.sendError(conn, "room_full", "Room already has a receiver")
		default:
			h.sendError(conn, "join_failed", err.Error())
		}
		return
	}

	h.mu.Lock()
	h.connRoom[conn] = existingRoom.ID
	h.mu.Unlock()

	// Notify receiver they joined
	roomJoinedMsg, _ := NewMessage(TypeRoomJoined, RoomPayload{
		RoomID: existingRoom.ID,
	})
	conn.WriteJSON(roomJoinedMsg)

	// Notify sender that peer joined
	if sender := existingRoom.GetSender(); sender != nil {
		peerJoinedMsg, _ := NewMessage(TypePeerJoined, nil)
		sender.WriteJSON(peerJoinedMsg)
	}

	log.Printf("[Signaling] Receiver joined room: %s", existingRoom.ID)
}

// handleRelay forwards signaling messages between peers
func (h *Handler) handleRelay(conn *websocket.Conn, msg *Message) {
	h.mu.RLock()
	roomID, exists := h.connRoom[conn]
	h.mu.RUnlock()

	if !exists {
		h.sendError(conn, "not_in_room", "You are not in a room")
		return
	}

	existingRoom, exists := h.roomManager.GetRoom(roomID)
	if !exists {
		h.sendError(conn, "room_not_found", "Room no longer exists")
		return
	}

	// Determine the target peer
	var target *websocket.Conn
	sender := existingRoom.GetSender()
	receiver := existingRoom.GetReceiver()

	if conn == sender {
		target = receiver
	} else if conn == receiver {
		target = sender
	}

	if target == nil {
		h.sendError(conn, "no_peer", "Peer is not connected")
		return
	}

	// Forward the message to the peer
	if err := target.WriteJSON(msg); err != nil {
		log.Printf("[Signaling] Failed to relay %s: %v", msg.Type, err)
	} else {
		// Log relay success (optional, verbose)
		// log.Printf("[Signaling] Relayed %s in room %s", msg.Type, roomID)
	}
}

// handleLeave removes a connection from its room
func (h *Handler) handleLeave(conn *websocket.Conn) {
	h.handleDisconnect(conn)
}

// handleDisconnect cleans up when a connection is closed
func (h *Handler) handleDisconnect(conn *websocket.Conn) {
	h.mu.Lock()
	roomID, exists := h.connRoom[conn]
	delete(h.connRoom, conn)
	h.mu.Unlock()

	if !exists {
		conn.Close()
		return
	}

	existingRoom, exists := h.roomManager.GetRoom(roomID)
	if !exists {
		conn.Close()
		return
	}

	// Notify the other peer
	var otherPeer *websocket.Conn
	if existingRoom.GetSender() == conn {
		otherPeer = existingRoom.GetReceiver()
	} else {
		otherPeer = existingRoom.GetSender()
	}

	if otherPeer != nil {
		peerLeftMsg, _ := NewMessage(TypePeerLeft, nil)
		otherPeer.WriteJSON(peerLeftMsg)
	}

	// Remove the room if sender disconnects
	if existingRoom.GetSender() == conn {
		h.roomManager.RemoveRoom(roomID)
	}

	conn.Close()
	log.Printf("[Signaling] Connection disconnected from room: %s", roomID)
}

// sendError sends an error message to the client
func (h *Handler) sendError(conn *websocket.Conn, code, message string) {
	errMsg := NewErrorMessage(code, message)
	if err := conn.WriteJSON(errMsg); err != nil {
		log.Printf("[Signaling] Failed to send error: %v", err)
	}
}
