import { getSignalingClient, CandidatePayload } from "../signaling";

export type ConnectionState = "new" | "connecting" | "connected" | "disconnected" | "failed";

export type PeerConnectionEventType =
    | "statechange"
    | "datachannel"
    | "error";

export type PeerConnectionEventHandler = (data?: unknown) => void;

// ICE servers configuration
// Using Google STUN + Your own TURN server on Cloud Run
const ICE_SERVERS: RTCIceServer[] = [
    // Google STUN - Highly reliable for basic NAT traversal
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    // Your own dedicated TURN server (separate Cloud Run service)
    {
        urls: [
            "turn:disktroline-turn-714215775590.asia-south1.run.app:443?transport=tcp"
        ],
        username: "disktroline",
        credential: "disktroline-secret-2024"
    }
];

/**
 * WebRTC PeerConnection wrapper for P2P file transfer
 */
export class PeerConnection {
    private pc: RTCPeerConnection | null = null;
    private dataChannel: RTCDataChannel | null = null;
    private eventHandlers: Map<PeerConnectionEventType, PeerConnectionEventHandler[]> = new Map();
    private state: ConnectionState = "new";
    private isSender: boolean;

    // ICE Candidate Buffering to prevent race conditions
    private candidateQueue: RTCIceCandidate[] = [];
    private isRemoteDescriptionSet = false;

    // Bound handlers for cleanup
    private onOfferHandler: (data: unknown) => void;
    private onAnswerHandler: (data: unknown) => void;
    private onCandidateHandler: (data: unknown) => void;
    private onPeerLeftHandler: () => void;

    constructor(isSender: boolean) {
        this.isSender = isSender;
        this.onOfferHandler = (data) => this.handleOffer(data as string);
        this.onAnswerHandler = (data) => this.handleAnswer(data as string);
        this.onCandidateHandler = (data) => this.handleCandidate(data as CandidatePayload);
        this.onPeerLeftHandler = () => this.close();
    }

    /**
     * Initialize the peer connection
     */
    async init(): Promise<void> {
        this.pc = new RTCPeerConnection({
            iceServers: ICE_SERVERS,
            iceCandidatePoolSize: 10,
            bundlePolicy: "max-bundle",
            iceTransportPolicy: "all"
        });

        this.setupEventHandlers();
        this.setupSignalingHandlers();

        // If sender, create the data channel
        if (this.isSender) {
            this.createDataChannel();
        }
    }

    /**
     * Create and send an SDP offer (sender only)
     */
    async createOffer(): Promise<void> {
        if (!this.pc) throw new Error("PeerConnection not initialized");

        const offer = await this.pc.createOffer();
        await this.pc.setLocalDescription(offer);

        if (offer.sdp) {
            getSignalingClient().sendOffer(offer.sdp);
        }
    }

    /**
     * Handle incoming SDP offer and create answer (receiver only)
     */
    async handleOffer(sdp: string): Promise<void> {
        if (!this.pc) return;

        // Avoid race condition if state is already stable/participating
        if (this.pc.signalingState !== "stable" && this.pc.signalingState !== "have-remote-offer") {
            // Glare handling omitted for simplicity in this stable version
        }

        try {
            await this.pc.setRemoteDescription({
                type: "offer",
                sdp,
            });

            this.isRemoteDescriptionSet = true;
            await this.flushCandidates();

            const answer = await this.pc.createAnswer();
            await this.pc.setLocalDescription(answer);

            if (answer.sdp) {
                getSignalingClient().sendAnswer(answer.sdp);
            }
        } catch (err) {
            console.error("[WebRTC] Error handling offer:", err);
        }
    }

    /**
     * Handle incoming SDP answer (sender only)
     */
    async handleAnswer(sdp: string): Promise<void> {
        if (!this.pc) return;

        try {
            await this.pc.setRemoteDescription({
                type: "answer",
                sdp,
            });
            this.isRemoteDescriptionSet = true;
            await this.flushCandidates();
        } catch (err) {
            console.error("[WebRTC] Error handling answer:", err);
        }
    }

    /**
     * Handle incoming ICE candidate
     */
    async handleCandidate(candidate: CandidatePayload): Promise<void> {
        if (!this.pc) return;

        const iceCandidate = new RTCIceCandidate({
            candidate: candidate.candidate,
            sdpMid: candidate.sdpMid,
            sdpMLineIndex: candidate.sdpMLineIndex,
        });

        if (this.isRemoteDescriptionSet) {
            try {
                await this.pc.addIceCandidate(iceCandidate);
            } catch (err) {
                console.error("[WebRTC] Failed to add ICE candidate:", err);
            }
        } else {
            console.log("[WebRTC] Queuing ICE Candidate (Remote desc not ready)");
            this.candidateQueue.push(iceCandidate);
        }
    }

    private async flushCandidates() {
        if (!this.pc || this.candidateQueue.length === 0) return;

        console.log(`[WebRTC] Flushing ${this.candidateQueue.length} queued candidates`);
        for (const candidate of this.candidateQueue) {
            try {
                await this.pc.addIceCandidate(candidate);
            } catch (err) {
                console.error("[WebRTC] Failed to add queued candidate:", err);
            }
        }
        this.candidateQueue = [];
    }

    /**
     * Get the data channel for file transfer
     */
    getDataChannel(): RTCDataChannel | null {
        return this.dataChannel;
    }

    /**
     * Get current connection state
     */
    getState(): ConnectionState {
        return this.state;
    }

    /**
     * Check if connected
     */
    isConnected(): boolean {
        return this.state === "connected" && this.dataChannel?.readyState === "open";
    }

    /**
     * Subscribe to events
     */
    on(event: PeerConnectionEventType, handler: PeerConnectionEventHandler): void {
        if (!this.eventHandlers.has(event)) {
            this.eventHandlers.set(event, []);
        }
        this.eventHandlers.get(event)!.push(handler);
    }

    /**
     * Close the connection
     */
    close(): void {
        this.cleanupSignalingHandlers();

        if (this.dataChannel) {
            this.dataChannel.close();
            this.dataChannel = null;
        }
        if (this.pc) {
            this.pc.close();
            this.pc = null;
        }
        this.setState("disconnected");
        this.candidateQueue = [];
        this.isRemoteDescriptionSet = false;
    }

    private createDataChannel(): void {
        if (!this.pc) return;

        // Optimized data channel settings for maximum transfer speed
        this.dataChannel = this.pc.createDataChannel("file-transfer", {
            ordered: true,           // Ensure chunks arrive in order for file integrity
            maxRetransmits: 30,      // Limit retries for faster recovery on lossy networks
        });

        // Set binary type for raw ArrayBuffer transfer (faster than blob)
        this.dataChannel.binaryType = "arraybuffer";

        // Set higher buffer threshold for better throughput (1MB)
        // This allows more data to be queued before backpressure kicks in
        this.dataChannel.bufferedAmountLowThreshold = 1024 * 1024; // 1MB

        this.setupDataChannelHandlers(this.dataChannel);
        console.log("[WebRTC] Data channel created (optimized for speed)");
    }

    private setupEventHandlers(): void {
        if (!this.pc) return;

        this.pc.onicecandidate = (event) => {
            if (event.candidate) {
                const c = event.candidate;
                console.log(`[WebRTC] Generated CANDIDATE (${c.type}) - ${c.protocol} ${c.address}:${c.port}`);
                getSignalingClient().sendCandidate(event.candidate);
            } else {
                console.log("[WebRTC] ICE gathering complete (null candidate)");
            }
        };

        // Track ICE gathering state to understand TURN behavior
        this.pc.onicegatheringstatechange = () => {
            console.log("[WebRTC] ICE Gathering State:", this.pc?.iceGatheringState);
        };

        // Capture ICE candidate errors (e.g., TURN auth failures)
        (this.pc as any).onicecandidateerror = (event: any) => {
            console.error("[WebRTC] ICE Candidate Error:", {
                errorCode: event.errorCode,
                errorText: event.errorText,
                url: event.url,
                address: event.address,
                port: event.port
            });
        };

        this.pc.oniceconnectionstatechange = () => {
            console.log("[WebRTC] ICE state:", this.pc?.iceConnectionState);
            this.updateStateFromICE();
        };

        this.pc.onconnectionstatechange = () => {
            console.log("[WebRTC] Connection state:", this.pc?.connectionState);
            this.updateStateFromConnection();
        };

        // Receiver gets data channel from sender
        this.pc.ondatachannel = (event) => {
            console.log("[WebRTC] Received data channel");
            this.dataChannel = event.channel;
            this.setupDataChannelHandlers(this.dataChannel);
            this.emit("datachannel", this.dataChannel);
        };
    }

    private setupDataChannelHandlers(dc: RTCDataChannel): void {
        dc.onopen = () => {
            console.log("[WebRTC] Data channel opened");
            this.setState("connected");
        };

        dc.onclose = () => {
            console.log("[WebRTC] Data channel closed");
            this.setState("disconnected");
        };

        dc.onerror = (error: any) => {
            // Check if error is actually a closure or "The user-agent is closing this channel"
            const msg = error.message || "";
            if (msg.includes("closing") || msg.includes("closed") || error.error?.message?.includes("closing")) {
                console.warn("[WebRTC] Data channel closing (expected):", msg);
                return;
            }
            console.error("[WebRTC] Data channel error:", error);
            this.emit("error", error);
        };
    }

    private setupSignalingHandlers(): void {
        const signaling = getSignalingClient();
        signaling.on("offer", this.onOfferHandler);
        signaling.on("answer", this.onAnswerHandler);
        signaling.on("ice_candidate", this.onCandidateHandler);
        signaling.on("peer_left", this.onPeerLeftHandler);
    }

    private cleanupSignalingHandlers(): void {
        const signaling = getSignalingClient();
        signaling.off("offer", this.onOfferHandler);
        signaling.off("answer", this.onAnswerHandler);
        signaling.off("ice_candidate", this.onCandidateHandler);
        signaling.off("peer_left", this.onPeerLeftHandler);
    }

    private updateStateFromICE(): void {
        if (!this.pc) return;

        switch (this.pc.iceConnectionState) {
            case "checking":
                this.setState("connecting");
                break;
            case "connected":
            case "completed":
                // Wait for data channel to be ready
                break;
            case "disconnected":
                this.setState("disconnected");
                break;
            case "failed":
                this.setState("failed");
                break;
        }
    }

    private updateStateFromConnection(): void {
        if (!this.pc) return;

        switch (this.pc.connectionState) {
            case "connecting":
                this.setState("connecting");
                break;
            case "connected":
                // Wait for data channel to be ready
                break;
            case "disconnected":
                this.setState("disconnected");
                break;
            case "failed":
                this.setState("failed");
                break;
        }
    }

    private setState(state: ConnectionState): void {
        if (this.state !== state) {
            this.state = state;
            this.emit("statechange", state);
        }
    }

    private emit(event: PeerConnectionEventType, data?: unknown): void {
        const handlers = this.eventHandlers.get(event);
        if (handlers) {
            handlers.forEach((handler) => handler(data));
        }
    }
}
