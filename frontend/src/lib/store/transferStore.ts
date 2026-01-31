import { create } from "zustand";

// Transfer flow states
export type TransferStep =
    | "initiate"      // Choose Send or Receive
    | "generate-code" // Sender: show PAKE code
    | "enter-code"    // Receiver: input PAKE code
    | "connecting"    // WebRTC connection in progress
    | "connected"     // P2P tunnel established
    | "file-select"   // Sender: pick files/folders
    | "transferring"  // Active transfer
    | "completed"     // Transfer done
    | "error";        // Error state

export type UserRole = "sender" | "receiver" | null;
export type UserTier = "free" | "premium";

export interface SelectedFile {
    name: string;
    size: number;
    type: string;
    path?: string;
    handle?: FileSystemFileHandle;
}

export interface TransferStats {
    totalSize: number;
    transferredSize: number;
    speed: number; // bytes per second
    startTime: number;
    elapsedTime: number;
    compressionRatio: number;
    packetsLost: number;
    avgLatency: number;
}

export interface TransferLog {
    timestamp: number;
    type: "info" | "warning" | "error" | "success";
    message: string;
}

interface TransferState {
    // Current step in the flow
    step: TransferStep;

    // User role (sender or receiver)
    role: UserRole;

    // User tier (free or premium)
    tier: UserTier;

    // PAKE code for handshake
    pakeCode: string;

    // Selected files for transfer
    selectedFiles: SelectedFile[];

    // Connection state
    isConnected: boolean;
    peerName: string;

    // Transfer progress
    stats: TransferStats;

    // Transfer logs (premium feature)
    logs: TransferLog[];

    // Free tier quota (50GB = 53687091200 bytes)
    freeQuotaRemaining: number;

    // Bypass mode for UI testing (skip connection)
    bypassMode: boolean;

    // Transfer progress per file (0-100)
    fileProgress: Record<string, number>;

    // Actions
    setStep: (step: TransferStep) => void;
    setRole: (role: UserRole) => void;
    setTier: (tier: UserTier) => void;
    generatePakeCode: () => void;
    setPakeCode: (code: string) => void;
    addSelectedFile: (file: SelectedFile) => void;
    addSelectedFiles: (files: SelectedFile[]) => void;
    removeSelectedFile: (name: string) => void;
    clearSelectedFiles: () => void;
    setConnected: (connected: boolean, peerName?: string) => void;
    updateStats: (stats: Partial<TransferStats>) => void;
    updateFileProgress: (fileName: string, progress: number) => void;
    addLog: (log: Omit<TransferLog, "timestamp">) => void;
    deductFromQuota: (size: number) => void;
    setBypassMode: (bypass: boolean) => void;
    simulateConnection: () => void;
    reset: () => void;
}

// Default stats
const defaultStats: TransferStats = {
    totalSize: 0,
    transferredSize: 0,
    speed: 0,
    startTime: 0,
    elapsedTime: 0,
    compressionRatio: 1,
    packetsLost: 0,
    avgLatency: 0,
};

// 50GB in bytes
const FREE_QUOTA = 50 * 1024 * 1024 * 1024;

// Generate random 6-digit code
const generateCode = (): string => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

// Get stored quota from localStorage
const getStoredQuota = (): number => {
    if (typeof window === "undefined") return FREE_QUOTA;
    const stored = localStorage.getItem("disktroline-quota");
    if (stored) {
        return parseInt(stored, 10);
    }
    return FREE_QUOTA;
};

// Save quota to localStorage
const saveQuota = (quota: number): void => {
    if (typeof window === "undefined") return;
    localStorage.setItem("disktroline-quota", quota.toString());
};

export const useTransferStore = create<TransferState>((set, get) => ({
    // Initial state
    step: "initiate",
    role: null,
    tier: "free",
    pakeCode: "",
    selectedFiles: [],
    isConnected: false,
    peerName: "",
    stats: defaultStats,
    logs: [],
    freeQuotaRemaining: FREE_QUOTA,
    bypassMode: false,
    fileProgress: {},

    // Actions
    setStep: (step) => set({ step }),

    setRole: (role) => {
        const nextStep = role === "sender" ? "generate-code" : "enter-code";
        set({ role, step: nextStep });
    },

    setTier: (tier) => set({ tier }),

    generatePakeCode: () => {
        const code = generateCode();
        set({ pakeCode: code });
        get().addLog({ type: "info", message: `Generated session code: ${code}` });
    },

    setPakeCode: (code) => set({ pakeCode: code }),

    addSelectedFile: (file) => {
        set((state) => ({
            selectedFiles: [...state.selectedFiles, file],
            stats: {
                ...state.stats,
                totalSize: state.stats.totalSize + file.size,
            },
        }));
    },

    addSelectedFiles: (files) => {
        const totalNewSize = files.reduce((sum, f) => sum + f.size, 0);
        set((state) => ({
            selectedFiles: [...state.selectedFiles, ...files],
            stats: {
                ...state.stats,
                totalSize: state.stats.totalSize + totalNewSize,
            },
        }));
        get().addLog({ type: "info", message: `Selected ${files.length} file(s)` });
    },

    removeSelectedFile: (name) => {
        set((state) => {
            const file = state.selectedFiles.find((f) => f.name === name);
            const sizeToRemove = file?.size || 0;
            return {
                selectedFiles: state.selectedFiles.filter((f) => f.name !== name),
                stats: {
                    ...state.stats,
                    totalSize: state.stats.totalSize - sizeToRemove,
                },
            };
        });
    },

    clearSelectedFiles: () => set({ selectedFiles: [], stats: { ...defaultStats }, fileProgress: {} }),

    setConnected: (connected, peerName = "Remote Peer") => {
        set({ isConnected: connected, peerName });
        if (connected) {
            get().addLog({ type: "success", message: `Connected to ${peerName}` });
        }
    },

    updateStats: (partialStats) => {
        set((state) => ({
            stats: { ...state.stats, ...partialStats },
        }));
    },

    updateFileProgress: (fileName, progress) => {
        set((state) => ({
            fileProgress: { ...state.fileProgress, [fileName]: progress }
        }));
    },

    addLog: (log) => {
        set((state) => ({
            logs: [...state.logs, { ...log, timestamp: Date.now() }],
        }));
    },

    deductFromQuota: (size) => {
        set((state) => {
            const newQuota = Math.max(0, state.freeQuotaRemaining - size);
            saveQuota(newQuota);
            return { freeQuotaRemaining: newQuota };
        });
        get().addLog({
            type: "info",
            message: `Deducted ${(size / (1024 * 1024 * 1024)).toFixed(2)} GB from free quota`
        });
    },

    setBypassMode: (bypass) => set({ bypassMode: bypass }),

    // Simulate connection for UI testing
    simulateConnection: () => {
        const state = get();
        set({
            isConnected: true,
            peerName: "Test Peer (Bypass)",
            step: state.role === "sender" ? "file-select" : "connected",
        });
        get().addLog({ type: "success", message: "Bypass mode: Connection simulated" });
    },

    reset: () => {
        set({
            step: "initiate",
            role: null,
            pakeCode: "",
            selectedFiles: [],
            isConnected: false,
            peerName: "",
            stats: defaultStats,
            logs: [],
            bypassMode: false,
            fileProgress: {},
        });
    },
}));

// Selectors
export const selectTotalSize = (state: TransferState) => state.stats.totalSize;
export const selectProgress = (state: TransferState) => {
    if (state.stats.totalSize === 0) return 0;
    return (state.stats.transferredSize / state.stats.totalSize) * 100;
};
export const selectQuotaPercent = (state: TransferState) => {
    return (state.freeQuotaRemaining / FREE_QUOTA) * 100;
};


