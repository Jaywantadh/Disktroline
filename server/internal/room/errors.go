package room

import "errors"

var (
	// ErrRoomNotFound is returned when a room doesn't exist
	ErrRoomNotFound = errors.New("room not found")

	// ErrRoomExpired is returned when a room has exceeded its TTL
	ErrRoomExpired = errors.New("room has expired")

	// ErrRoomFull is returned when a room already has both peers
	ErrRoomFull = errors.New("room already has a receiver")
)
