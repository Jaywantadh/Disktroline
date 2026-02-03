import { calculateChunkSize, calculateTotalChunks, ChunkMetadata } from "./chunker";
import { computeChunkHash, computeMerkleRoot, initIntegrity } from "./integrity";
import { readChunk } from "./fileReader";
import { SelectedFile, useTransferStore } from "../store/transferStore";
import { compressData, decompressData, preloadCompression } from "../utils/compression";

type TransferState = "idle" | "sending" | "receiving" | "completed" | "error";

interface FileHeader {
    id: string;
    name: string;
    size: number;
    type: string;
    totalChunks: number;
    chunkSize: number;
    merkleRoot?: string;
}

// Binary Protocol Constants
const MSG_TYPE_CHUNK = 0x01; // Binary message starts with this byte

export class TransferEngine {
    private dataChannels: RTCDataChannel[];
    private primaryDc: RTCDataChannel; // First channel for control messages
    private state: TransferState = "idle";
    private queue: SelectedFile[] = [];
    private currentFile: SelectedFile | null = null;

    // Receiver state
    private receivedChunks: Map<number, Uint8Array> = new Map();
    private currentFileHeader: FileHeader | null = null;
    private receivedSize = 0;

    // Stats tracking
    private sessionStartTime = 0;
    private lastStatUpdate = 0;
    private totalTransferredBytes = 0;

    constructor(dataChannels: RTCDataChannel[]) {
        if (dataChannels.length === 0) {
            throw new Error("TransferEngine requires at least one data channel");
        }
        this.dataChannels = dataChannels;
        this.primaryDc = dataChannels[0];
        this.setupHandlers();
        initIntegrity().catch(console.error); // Ensure WASM is ready
        preloadCompression().catch(console.error); // Preload LZ4 library
    }

    private setupHandlers() {
        // Attach message handler to ALL channels (chunks may arrive on any channel)
        for (const dc of this.dataChannels) {
            dc.onmessage = async (event) => {
                const { data } = event;
                if (typeof data === "string") {
                    this.handleControlMessage(JSON.parse(data));
                } else if (data instanceof ArrayBuffer) {
                    await this.handleBinaryMessage(data);
                }
            };
        }
    }

    // --- SENDER LOGIC ---

    async sendFiles(files: SelectedFile[]) {
        if (this.state !== "idle" || !files.length) return;

        this.state = "sending";
        this.queue = [...files]; // Clone queue
        this.sessionStartTime = Date.now();
        this.totalTransferredBytes = 0;

        useTransferStore.getState().addLog({ type: "info", message: `Starting transfer of ${files.length} files` });

        await this.processQueue();
    }

    private async processQueue() {
        if (this.queue.length === 0) {
            this.sendControl({ type: "batch-complete" });
            this.state = "completed";
            useTransferStore.getState().addLog({ type: "success", message: "All files transferred successfully" });

            // Force final status update to ensure 100% progress
            this.forceUpdateStats();

            // Navigate to completion
            useTransferStore.getState().setStep("completed");
            return;
        }

        const file = this.queue.shift()!;
        this.currentFile = file;

        useTransferStore.getState().addLog({ type: "info", message: `Sending: ${file.name}` });

        // Deduct Quota (Sender side)
        useTransferStore.getState().deductFromQuota(file.size);

        // 1. Calculate Chunking
        const chunkSize = calculateChunkSize(file.size);
        const totalChunks = calculateTotalChunks(file.size, chunkSize);

        // 2. Send Header
        const header: FileHeader = {
            id: crypto.randomUUID(), // Or generic ID
            name: file.name,
            size: file.size,
            type: file.type,
            totalChunks,
            chunkSize
        };

        this.sendControl({ type: "file-start", header });

        // 3. Send Chunks
        await this.streamChunks(file, chunkSize, totalChunks);
    }

    private async streamChunks(file: SelectedFile, chunkSize: number, totalChunks: number) {
        if (!file.handle) {
            console.error("Missing file handle for", file.name);
            useTransferStore.getState().addLog({ type: "error", message: `File read error: ${file.name}` });
            return;
        }

        // Lower watermark to prevent queue overflow (per channel)
        const HIGH_WATERMARK = 4 * 1024 * 1024; // 4MB - leave room for overhead

        for (let i = 0; i < totalChunks; i++) {
            // Round-robin: distribute chunks across channels
            const channelIndex = i % this.dataChannels.length;
            const channel = this.dataChannels[channelIndex];

            // Check if any channel is still open
            if (!this.anyChannelOpen()) {
                console.error("[Transfer] All data channels closed during transfer");
                useTransferStore.getState().addLog({ type: "error", message: "Connection lost during transfer" });
                return;
            }

            const offset = i * chunkSize;
            // Handle last chunk size correctly
            const size = Math.min(chunkSize, file.size - offset);

            const rawChunkData = await readChunk(file.handle as FileSystemFileHandle, offset, size);

            // Compress data if applicable (using LZ4)
            const { data: chunkData, isCompressed } = await compressData(rawChunkData, file.type);

            if (isCompressed) {
                // If compressed, we can potentially send more data in the next tick
                // No specific action needed here, but good for debugging/metrics
            }

            // Construct Binary Packet: [1B Type][4B Index][Data]
            const packetHeader = new Uint8Array(5);
            packetHeader[0] = MSG_TYPE_CHUNK;
            new DataView(packetHeader.buffer).setUint32(1, i, false); // Big endian

            // Combine header + data
            const packet = new Uint8Array(5 + chunkData.byteLength);
            packet.set(packetHeader);
            packet.set(chunkData, 5);

            // Try sending with proper error handling for connection drops
            try {
                // Wait BEFORE sending if THIS channel's buffer is getting full
                while (channel.bufferedAmount > HIGH_WATERMARK && channel.readyState === "open") {
                    await this.waitForDrain(channel);
                }

                // Check connection before sending
                if (channel.readyState !== "open") {
                    throw new Error(`Channel ${channelIndex} closed`);
                }

                channel.send(packet);
            } catch (err) {
                // Connection dropped - exit gracefully
                console.error("[Transfer] Connection lost during transfer:", err);
                useTransferStore.getState().addLog({
                    type: "error",
                    message: "Connection lost. Please try again with a stable network (mobile data recommended)."
                });
                this.state = "error";
                return;
            }

            // Update stats (use original size for progress)
            this.updateStats(rawChunkData.byteLength);

            // Update UI Progress
            useTransferStore.getState().updateFileProgress(file.name, (offset + size) / file.size * 100);
        }

        this.sendControl({ type: "file-end" });
        useTransferStore.getState().addLog({ type: "success", message: `Sent: ${file.name}` });

        // Force update after file finishes
        this.forceUpdateStats();

        // Proceed to next file after small delay
        setTimeout(() => this.processQueue(), 50);
    }

    /**
     * Check if any data channel is still open
     */
    private anyChannelOpen(): boolean {
        return this.dataChannels.some(dc => dc.readyState === "open");
    }

    // --- RECEIVER LOGIC ---

    private handleControlMessage(msg: any) {
        switch (msg.type) {
            case "file-start":
                this.currentFileHeader = msg.header;
                this.receivedChunks.clear();
                this.receivedSize = 0;

                // Initialize stats if first file
                if (this.state === "idle") {
                    this.state = "receiving";
                    this.sessionStartTime = Date.now();
                }

                useTransferStore.getState().setStep("transferring"); // Ensure UI is valid
                useTransferStore.getState().addLog({ type: "info", message: `Receiving: ${this.currentFileHeader?.name}` });
                useTransferStore.getState().updateFileProgress(this.currentFileHeader?.name || "", 0); // Added this line

                // Update Total Size on Receiver (Accumulate)
                const currentStats = useTransferStore.getState().stats;
                useTransferStore.getState().updateStats({
                    totalSize: currentStats.totalSize + (this.currentFileHeader?.size || 0)
                });

                console.log("Receiving file:", this.currentFileHeader?.name);
                break;
            case "file-end":
                this.finalizeFile();
                this.forceUpdateStats(); // Update stats on completion
                break;
            case "batch-complete":
                this.state = "completed";
                useTransferStore.getState().setStep("completed");
                useTransferStore.getState().addLog({ type: "success", message: "Transfer completed" });
                this.forceUpdateStats();
                break;
        }
    }

    private async handleBinaryMessage(buffer: ArrayBuffer) {
        const view = new DataView(buffer);
        const type = view.getUint8(0);

        if (type === MSG_TYPE_CHUNK) {
            const index = view.getUint32(1, false);
            const data = new Uint8Array(buffer, 5);

            // Store chunk (Memory Buffer for MVP)
            this.receivedChunks.set(index, data);

            this.receivedSize += data.byteLength;
            this.updateStats(data.byteLength);

            if (this.currentFileHeader) {
                useTransferStore.getState().updateFileProgress(
                    this.currentFileHeader.name,
                    (this.receivedSize / this.currentFileHeader.size) * 100
                );
            }
        }
    }

    private async finalizeFile() {
        if (!this.currentFileHeader) return;

        // Reassemble
        const chunks = Array.from(this.receivedChunks.entries())
            .sort((a, b) => a[0] - b[0])
            .map(entry => entry[1]);

        const blob = new Blob(chunks as unknown as BlobPart[], { type: this.currentFileHeader.type });

        // Auto-download
        // In real app, we stream to disk. Here we trigger download.
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = this.currentFileHeader.name;
        a.click();
        URL.revokeObjectURL(url);

        useTransferStore.getState().addLog({ type: "success", message: `Received: ${this.currentFileHeader.name}` });
        this.currentFileHeader = null;
    }

    private sendControl(msg: any) {
        // Send control messages on primary channel only
        if (this.primaryDc.readyState === "open") {
            this.primaryDc.send(JSON.stringify(msg));
        }
    }

    /**
     * Wait for the specified data channel buffer to drain below threshold.
     * Uses the onbufferedamountlow event for efficient waiting.
     * Includes timeout to prevent deadlock if connection drops.
     */
    private waitForDrain(channel: RTCDataChannel): Promise<void> {
        return new Promise((resolve, reject) => {
            // Check if channel is still open
            if (channel.readyState !== "open") {
                reject(new Error("Data channel closed"));
                return;
            }

            // Set a low threshold and wait for it
            const lowThreshold = 1024 * 1024; // 1MB
            channel.bufferedAmountLowThreshold = lowThreshold;

            // Timeout to prevent infinite waiting (5 seconds)
            const timeout = setTimeout(() => {
                channel.removeEventListener("bufferedamountlow", handler);
                console.warn("[Transfer] waitForDrain timed out, continuing anyway");
                resolve(); // Continue anyway to prevent complete stall
            }, 5000);

            const handler = () => {
                clearTimeout(timeout);
                channel.removeEventListener("bufferedamountlow", handler);
                resolve();
            };

            channel.addEventListener("bufferedamountlow", handler);

            // Safety check: if already below threshold, resolve immediately
            if (channel.bufferedAmount <= lowThreshold) {
                clearTimeout(timeout);
                channel.removeEventListener("bufferedamountlow", handler);
                resolve();
            }
        });
    }

    private updateStats(chunkSize: number) {
        this.totalTransferredBytes += chunkSize;

        const now = Date.now();
        if (now - this.lastStatUpdate > 200) { // Reduced throttle to 200ms for smoother UI
            this.emitStats(now);
        }
    }

    private forceUpdateStats() {
        this.emitStats(Date.now());
    }

    private emitStats(now: number) {
        const elapsed = (now - this.sessionStartTime) / 1000; // seconds
        const speed = elapsed > 0 ? this.totalTransferredBytes / elapsed : 0;

        useTransferStore.getState().updateStats({
            transferredSize: this.totalTransferredBytes,
            speed,
            elapsedTime: elapsed
        });
        this.lastStatUpdate = now;
    }
}
