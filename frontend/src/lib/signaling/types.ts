// Signaling server message types (must match Go backend)

export type MessageType =
    | "create_room"
    | "join_room"
    | "room_created"
    | "room_joined"
    | "peer_joined"
    | "peer_left"
    | "offer"
    | "answer"
    | "ice_candidate"
    | "leave"
    | "error"
    | "ping"
    | "pong";

export interface SignalingMessage {
    type: MessageType;
    payload?: unknown;
}

export interface RoomCreatedPayload {
    room_id: string;
}

export interface JoinRoomPayload {
    room_id: string;
}

export interface ErrorPayload {
    code: string;
    message: string;
}

export interface SDPPayload {
    sdp: string;
}

export interface CandidatePayload {
    candidate: string;
    sdpMid?: string;
    sdpMLineIndex?: number;
}
