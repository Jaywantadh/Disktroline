import { useEffect, useRef, useCallback, useState } from "react";
import { getSignalingClient, ErrorPayload } from "@/lib/signaling";
import { PeerConnection, ConnectionState } from "@/lib/webrtc";
import { useTransferStore, SelectedFile } from "@/lib/store/transferStore";
import { TransferEngine } from "@/lib/p2p/engine";

/**
 * Custom hook for managing P2P connection lifecycle
 */
export function useP2PConnection() {
    const [connectionState, setConnectionState] = useState<ConnectionState>("new");
    const [roomCode, setRoomCode] = useState<string>("");
    const [error, setError] = useState<string | null>(null);

    const peerConnectionRef = useRef<PeerConnection | null>(null);
    const transferEngineRef = useRef<TransferEngine | null>(null);
    // Track active signaling listeners to allow targeted cleanup
    const listenersRef = useRef<{ event: string; handler: (data: unknown) => void }[]>([]);

    const { role, setConnected, setStep, setPakeCode, addLog } = useTransferStore();

    // Helper to request strict cleanup of tracked listeners
    const clearTrackedListeners = useCallback(() => {
        const signaling = getSignalingClient();
        listenersRef.current.forEach(({ event, handler }) => {
            signaling.off(event as any, handler);
        });
        listenersRef.current = [];
    }, []);

    // Helper to add tracked listener
    const addTrackedListener = useCallback((event: string, handler: (data: unknown) => void) => {
        const signaling = getSignalingClient();
        // Remove existing identical listener if any (though typically we use fresh closures)
        // Just push to ref
        signaling.on(event as any, handler);
        listenersRef.current.push({ event, handler });
    }, []);


    // Initialize signaling connection
    const initSignaling = useCallback(async () => {
        try {
            const signaling = getSignalingClient();
            await signaling.connect();
            addLog({ type: "info", message: "Connected to signaling server" });
            return true;
        } catch (err) {
            setError("Failed to connect to signaling server");
            addLog({ type: "error", message: "Failed to connect to signaling server" });
            return false;
        }
    }, [addLog]);

    // Initialize Transfer Engine
    const initTransferEngine = useCallback((pc: PeerConnection) => {
        const channels = pc.getDataChannels();
        const primaryChannel = channels[0];

        if (channels.length === 0) {
            console.error("[P2P] No DataChannels found!");
            return;
        }

        // Check if all channels are ready
        const allOpen = channels.every(dc => dc.readyState === "open");

        if (allOpen) {
            console.log(`[P2P] Initializing Transfer Engine with ${channels.length} parallel channels`);
            transferEngineRef.current = new TransferEngine(channels);
        } else if (primaryChannel) {
            console.log("[P2P] Waiting for DataChannels to open...");
            // Wait for all channels to open before initializing
            let openCount = 0;
            channels.forEach(dc => {
                dc.onopen = () => {
                    openCount++;
                    if (openCount === channels.length) {
                        console.log(`[P2P] All ${channels.length} channels opened, engine init`);
                        transferEngineRef.current = new TransferEngine(channels);
                    }
                };
            });
        }
    }, []);

    // Create room (sender flow)
    const createRoom = useCallback(async () => {
        // Prevent duplicate execution/listeners
        clearTrackedListeners();

        const connected = await initSignaling();
        if (!connected) return;

        const signaling = getSignalingClient();

        const onRoomCreated = (code: unknown) => {
            const roomId = code as string;
            setRoomCode(roomId);
            setPakeCode(roomId);
            addLog({ type: "success", message: `Room created: ${roomId}` });
        };

        const onPeerJoined = async () => {
            addLog({ type: "info", message: "Peer joined, establishing connection..." });

            // Clean up old PC if any
            peerConnectionRef.current?.close();

            // Initialize WebRTC as sender
            const peerConn = new PeerConnection(true);
            peerConnectionRef.current = peerConn;

            peerConn.on("statechange", (state) => {
                setConnectionState(state as ConnectionState);

                const currentStep = useTransferStore.getState().step;

                if (state === "connected") {
                    setConnected(true, "Remote Peer");
                    // Only transition to file-select if we were waiting (not if we reconnected?)
                    // For now, simple logic:
                    if (currentStep !== "transferring" && currentStep !== "completed") {
                        setStep("file-select");
                    }
                    addLog({ type: "success", message: "P2P connection established!" });

                    // Init engine
                    initTransferEngine(peerConn);
                } else if (state === "disconnected" || state === "failed") {
                    setConnected(false);
                    if (currentStep === "transferring" || currentStep === "file-select") {
                        addLog({ type: "warning", message: "Peer disconnected. Transfer aborted." });
                        // Optionally go to an "aborted" step or stay on active with error?
                        // For now, let's reset to initiate or show error
                        // setStep("error"); // or stay and show toast?
                    }
                }
            });

            try {
                await peerConn.init();

                // Concurrency check: If another peer_joined event fired effectively cancelling this one
                if (peerConnectionRef.current !== peerConn) {
                    console.warn("[P2P] PeerConnection superseded during init. Aborting.");
                    // Ensure this instance is closed if it wasn't already
                    if (peerConn.getState() !== 'disconnected') peerConn.close();
                    return;
                }

                // Add delay for mobile latency / cross-device stability
                setTimeout(async () => {
                    // Check if connection is still valid
                    if (peerConnectionRef.current === peerConn) {
                        await peerConn.createOffer();
                    }
                }, 1000);
            } catch (err) {
                console.error("[P2P] Error initializing PeerConnection:", err);
                addLog({ type: "error", message: "Failed to initialize P2P connection" });
                // Cleanup if this was the active connection (or even if not, just to be safe)
                if (peerConnectionRef.current === peerConn) {
                    peerConnectionRef.current = null;
                }
                peerConn.close();
            }
        };

        const onError = (err: unknown) => {
            const errorPayload = err as ErrorPayload;
            setError(errorPayload.message);
            addLog({ type: "error", message: errorPayload.message });
        };

        addTrackedListener("room_created", onRoomCreated);
        addTrackedListener("peer_joined", onPeerJoined);
        addTrackedListener("error", onError);

        signaling.createRoom();
    }, [initSignaling, setPakeCode, setConnected, setStep, addLog, initTransferEngine, clearTrackedListeners, addTrackedListener]);

    // Join room (receiver flow)
    const joinRoom = useCallback(async (code: string) => {
        clearTrackedListeners();

        const connected = await initSignaling();
        if (!connected) return;

        const signaling = getSignalingClient();

        const onRoomJoined = async () => {
            setRoomCode(code);
            addLog({ type: "success", message: `Joined room: ${code}` });

            // Clean up old PC
            peerConnectionRef.current?.close();

            // Initialize WebRTC as receiver
            const peerConn = new PeerConnection(false);
            peerConnectionRef.current = peerConn;

            peerConn.on("statechange", (state) => {
                setConnectionState(state as ConnectionState);

                const currentStep = useTransferStore.getState().step;

                if (state === "connected") {
                    setConnected(true, "Remote Peer");
                    if (currentStep !== "transferring" && currentStep !== "completed") {
                        setStep("connected"); // Receiver goes to connected state waiting for files
                    }
                    addLog({ type: "success", message: "P2P connection established!" });

                    // Init engine
                    initTransferEngine(peerConn);
                } else if (state === "disconnected" || state === "failed") {
                    setConnected(false);
                    if (currentStep === "transferring" || currentStep === "connected") {
                        addLog({ type: "warning", message: "Sender disconnected." });
                        // User might want to go back?
                    }
                }
            });

            try {
                await peerConn.init();

                // Concurrency check
                if (peerConnectionRef.current !== peerConn) {
                    console.warn("[P2P] PeerConnection superseded (receiver). Aborting.");
                    if (peerConn.getState() !== 'disconnected') peerConn.close();
                    return;
                }
            } catch (err) {
                console.error("[P2P] Failed to init receiver:", err);
                addLog({ type: "error", message: "Connection init failed" });
                if (peerConnectionRef.current === peerConn) {
                    peerConnectionRef.current = null;
                }
                peerConn.close();
            }
        };

        const onError = (err: unknown) => {
            const errorPayload = err as ErrorPayload;
            setError(errorPayload.message);
            addLog({ type: "error", message: errorPayload.message });
        };

        addTrackedListener("room_joined", onRoomJoined);
        addTrackedListener("error", onError);

        signaling.joinRoom(code);
    }, [initSignaling, setConnected, setStep, addLog, initTransferEngine, clearTrackedListeners, addTrackedListener]);

    // Send files
    const sendFiles = useCallback(async (files: SelectedFile[]) => {
        if (!transferEngineRef.current) {
            console.error("Transfer Engine not initialized");
            addLog({ type: "error", message: "Transfer engine not ready" });
            return;
        }
        await transferEngineRef.current.sendFiles(files);
    }, [addLog]);

    // Manual disconnect
    const disconnect = useCallback(() => {
        peerConnectionRef.current?.close();
        // Clear hooks listeners but ALSO disconnect signaling client (which clears its own handlers)
        // But for safety:
        clearTrackedListeners();

        getSignalingClient().disconnect();
        transferEngineRef.current = null;
        setConnectionState("disconnected");
        setRoomCode("");
        setError(null);
    }, [clearTrackedListeners]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            // Only disconnect on unmount? Or should we persist?
            // If we lift state to Page, unmount happens when navigating away.
            // So this is fine.
            peerConnectionRef.current?.close();
            getSignalingClient().disconnect();
            transferEngineRef.current = null;
        };
    }, []);

    return {
        connectionState,
        roomCode,
        error,
        createRoom,
        joinRoom,
        sendFiles,
        disconnect,
        isConnected: connectionState === "connected",
    };
}

