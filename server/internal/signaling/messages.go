package signaling

import "encoding/json"

// MessageType defines the type of WebSocket message
type MessageType string

const (
	// Client -> Server
	TypeCreateRoom MessageType = "create_room"
	TypeJoinRoom   MessageType = "join_room"
	TypeOffer      MessageType = "offer"
	TypeAnswer     MessageType = "answer"
	TypeCandidate  MessageType = "ice_candidate"
	TypeLeave      MessageType = "leave"

	// Server -> Client
	TypeRoomCreated MessageType = "room_created"
	TypeRoomJoined  MessageType = "room_joined"
	TypePeerJoined  MessageType = "peer_joined"
	TypePeerLeft    MessageType = "peer_left"
	TypeError       MessageType = "error"
)

// Message is the base WebSocket message structure
type Message struct {
	Type    MessageType     `json:"type"`
	Payload json.RawMessage `json:"payload,omitempty"`
}

// RoomCreatedPayload is sent when a room is successfully created
type RoomCreatedPayload struct {
	RoomID string `json:"room_id"`
}

// JoinRoomPayload is sent by receiver to join a room
type JoinRoomPayload struct {
	RoomID string `json:"room_id"`
}

// ErrorPayload contains error information
type ErrorPayload struct {
	Code    string `json:"code"`
	Message string `json:"message"`
}

// SDPPayload contains SDP offer or answer
type SDPPayload struct {
	SDP string `json:"sdp"`
}

// CandidatePayload contains an ICE candidate
type CandidatePayload struct {
	Candidate     string `json:"candidate"`
	SDPMid        string `json:"sdpMid,omitempty"`
	SDPMLineIndex int    `json:"sdpMLineIndex,omitempty"`
}

// NewMessage creates a new message with the given type and payload
func NewMessage(msgType MessageType, payload interface{}) (*Message, error) {
	var rawPayload json.RawMessage
	if payload != nil {
		data, err := json.Marshal(payload)
		if err != nil {
			return nil, err
		}
		rawPayload = data
	}
	return &Message{
		Type:    msgType,
		Payload: rawPayload,
	}, nil
}

// NewErrorMessage creates an error message
func NewErrorMessage(code, message string) *Message {
	msg, _ := NewMessage(TypeError, ErrorPayload{
		Code:    code,
		Message: message,
	})
	return msg
}
