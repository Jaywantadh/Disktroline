import {
    SignalingMessage,
    MessageType,
    RoomCreatedPayload,
    ErrorPayload,
    SDPPayload,
    CandidatePayload,
} from "./types";

export type SignalingEventType =
    | "connected"
    | "disconnected"
    | "room_created"
    | "room_joined"
    | "peer_joined"
    | "peer_left"
    | "offer"
    | "answer"
    | "ice_candidate"
    | "error";

export type SignalingEventHandler = (data?: unknown) => void;

const SIGNALING_URL = process.env.NEXT_PUBLIC_SIGNALING_URL || "ws://localhost:8080/ws";

// Debug: Log the signaling URL being used
if (typeof window !== 'undefined') {
    console.log("[Signaling] Using URL:", SIGNALING_URL);
}

/**
 * WebSocket client for signaling server communication
 */
export class SignalingClient {
    private ws: WebSocket | null = null;
    private eventHandlers: Map<SignalingEventType, SignalingEventHandler[]> = new Map();
    private reconnectAttempts = 0;
    private maxReconnectAttempts = 5;
    private reconnectDelay = 1000;
    private isIntentionallyClosed = false;
    private pingInterval: NodeJS.Timeout | null = null;

    /**
     * Connect to the signaling server
     */
    connect(): Promise<void> {
        return new Promise((resolve, reject) => {
            if (this.ws?.readyState === WebSocket.OPEN) {
                resolve();
                return;
            }

            this.isIntentionallyClosed = false;
            this.ws = new WebSocket(SIGNALING_URL);

            this.ws.onopen = () => {
                console.log("[Signaling] Connected to server");
                this.reconnectAttempts = 0;
                this.startKeepAlive();
                this.emit("connected");
                resolve();
            };

            this.ws.onclose = (event) => {
                console.log("[Signaling] Disconnected:", event.code, event.reason);
                this.stopKeepAlive();
                this.emit("disconnected");

                if (!this.isIntentionallyClosed && this.reconnectAttempts < this.maxReconnectAttempts) {
                    this.reconnectAttempts++;
                    console.log(`[Signaling] Reconnecting... Attempt ${this.reconnectAttempts}`);
                    setTimeout(() => this.connect(), this.reconnectDelay * this.reconnectAttempts);
                }
            };

            this.ws.onerror = (error) => {
                console.error("[Signaling] WebSocket error:", error);
                this.stopKeepAlive();
                reject(new Error("Failed to connect to signaling server"));
            };

            this.ws.onmessage = (event) => {
                try {
                    const message: SignalingMessage = JSON.parse(event.data);
                    if (message.type === "pong") return; // Ignore pong
                    this.handleMessage(message);
                } catch (err) {
                    console.error("[Signaling] Failed to parse message:", err);
                }
            };
        });
    }

    /**
     * Disconnect from the signaling server
     */
    disconnect(): void {
        this.isIntentionallyClosed = true;
        this.stopKeepAlive();
        this.eventHandlers.clear();
        if (this.ws) {
            this.send({ type: "leave" });
            this.ws.close();
            this.ws = null;
        }
    }

    /**
     * Create a new room (sender flow)
     */
    createRoom(): void {
        this.send({ type: "create_room" });
    }

    /**
     * Join an existing room (receiver flow)
     */
    joinRoom(roomId: string): void {
        this.send({
            type: "join_room",
            payload: { room_id: roomId },
        });
    }

    /**
     * Send SDP offer to peer
     */
    sendOffer(sdp: string): void {
        this.send({
            type: "offer",
            payload: { sdp } as SDPPayload,
        });
    }

    /**
     * Send SDP answer to peer
     */
    sendAnswer(sdp: string): void {
        this.send({
            type: "answer",
            payload: { sdp } as SDPPayload,
        });
    }

    /**
     * Send ICE candidate to peer
     */
    sendCandidate(candidate: RTCIceCandidate): void {
        this.send({
            type: "ice_candidate",
            payload: {
                candidate: candidate.candidate,
                sdpMid: candidate.sdpMid,
                sdpMLineIndex: candidate.sdpMLineIndex,
            } as CandidatePayload,
        });
    }

    /**
     * Subscribe to signaling events
     */
    on(event: SignalingEventType, handler: SignalingEventHandler): void {
        if (!this.eventHandlers.has(event)) {
            this.eventHandlers.set(event, []);
        }
        this.eventHandlers.get(event)!.push(handler);
    }

    /**
     * Unsubscribe from signaling events
     */
    off(event: SignalingEventType, handler: SignalingEventHandler): void {
        const handlers = this.eventHandlers.get(event);
        if (handlers) {
            const index = handlers.indexOf(handler);
            if (index !== -1) {
                handlers.splice(index, 1);
            }
        }
    }

    /**
     * Check if connected
     */
    isConnected(): boolean {
        return this.ws?.readyState === WebSocket.OPEN;
    }

    private send(message: SignalingMessage): void {
        if (this.ws?.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify(message));
        } else {
            console.warn("[Signaling] Cannot send message, not connected");
        }
    }

    private handleMessage(message: SignalingMessage): void {
        console.log("[Signaling] Received:", message.type);

        switch (message.type) {
            case "room_created":
                const roomCreated = message.payload as RoomCreatedPayload;
                this.emit("room_created", roomCreated.room_id);
                break;

            case "room_joined":
                const roomJoined = message.payload as RoomCreatedPayload;
                this.emit("room_joined", roomJoined.room_id);
                break;

            case "peer_joined":
                this.emit("peer_joined");
                break;

            case "peer_left":
                this.emit("peer_left");
                break;

            case "offer":
                const offer = message.payload as SDPPayload;
                this.emit("offer", offer.sdp);
                break;

            case "answer":
                const answer = message.payload as SDPPayload;
                this.emit("answer", answer.sdp);
                break;

            case "ice_candidate":
                const candidate = message.payload as CandidatePayload;
                this.emit("ice_candidate", candidate);
                break;

            case "error":
                const error = message.payload as ErrorPayload;
                console.error("[Signaling] Error:", error.code, error.message);
                this.emit("error", error);
                break;
        }
    }

    private emit(event: SignalingEventType, data?: unknown): void {
        const handlers = this.eventHandlers.get(event);
        if (handlers) {
            handlers.forEach((handler) => handler(data));
        }
    }

    private startKeepAlive() {
        this.stopKeepAlive();
        this.pingInterval = setInterval(() => {
            if (this.ws?.readyState === WebSocket.OPEN) {
                this.ws.send(JSON.stringify({ type: "ping" }));
            }
        }, 30000);
    }

    private stopKeepAlive() {
        if (this.pingInterval) {
            clearInterval(this.pingInterval);
            this.pingInterval = null;
        }
    }
}

// Singleton instance
let signalingClient: SignalingClient | null = null;

export function getSignalingClient(): SignalingClient {
    if (!signalingClient) {
        signalingClient = new SignalingClient();
    }
    return signalingClient;
}
