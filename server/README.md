# Disktroline Signaling Server

High-performance Go signaling server for P2P WebRTC connections.

## Quick Start

```bash
# Build
go build -o disktroline-server.exe .

# Run
./disktroline-server.exe
```

Server will start on `http://localhost:8080`

## Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /health` | Health check |
| `GET /ws` | WebSocket signaling endpoint |
| `GET /stats` | Active room count |

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `8080` | Server port |
| `FRONTEND_ORIGIN` | `http://localhost:3000` | CORS allowed origin |
| `ROOM_TTL_HOURS` | `24` | Room expiration time in hours |

## WebSocket Protocol

### Client → Server

```json
// Create room (sender)
{"type": "create_room"}

// Join room (receiver)
{"type": "join_room", "payload": {"room_id": "abc123"}}

// WebRTC signaling
{"type": "offer", "payload": {"sdp": "..."}}
{"type": "answer", "payload": {"sdp": "..."}}
{"type": "ice_candidate", "payload": {"candidate": "...", "sdpMid": "...", "sdpMLineIndex": 0}}
```

### Server → Client

```json
// Room created response
{"type": "room_created", "payload": {"room_id": "abc123"}}

// Room joined response
{"type": "room_joined", "payload": {"room_id": "abc123"}}

// Peer joined notification
{"type": "peer_joined"}

// Peer left notification
{"type": "peer_left"}

// Error
{"type": "error", "payload": {"code": "room_not_found", "message": "Room does not exist"}}
```

## Architecture

```
server/
├── main.go                    # Entry point, HTTP/WS server
├── internal/
│   ├── config/config.go       # Environment configuration
│   ├── room/
│   │   ├── room.go            # Room struct
│   │   ├── manager.go         # Room lifecycle
│   │   └── errors.go          # Error definitions
│   └── signaling/
│       ├── handler.go         # WebSocket handler
│       └── messages.go        # Protocol types
└── go.mod
```
