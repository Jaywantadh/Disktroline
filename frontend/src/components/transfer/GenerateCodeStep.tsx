"use client";

import { motion } from "framer-motion";
import { useTransferStore } from "@/lib/store/transferStore";
import { useEffect, useState } from "react";
import { ConnectionState } from "@/lib/webrtc";

interface GenerateCodeStepProps {
    createRoom: () => void;
    roomCode: string;
    connectionState: ConnectionState;
    error: string | null;
}

export default function GenerateCodeStep({ createRoom, roomCode, connectionState, error }: GenerateCodeStepProps) {
    const { pakeCode, setStep, reset } = useTransferStore();
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        // Create room when component mounts if not already created
        if (!roomCode && !error) {
            createRoom();
        }
    }, [createRoom, roomCode, error]);

    const handleCopy = async () => {
        const codeToUse = roomCode || pakeCode;
        if (codeToUse) {
            await navigator.clipboard.writeText(codeToUse);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const formatCode = (code: string) => {
        if (code.length < 6) return code;
        return code.slice(0, 3) + " - " + code.slice(3);
    };

    const displayCode = roomCode || pakeCode || "";

    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] relative">
            {/* Background Effects */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute inset-0 bg-grid-pattern opacity-5" />
            </div>

            {/* Content */}
            <motion.div
                className="relative z-10 flex flex-col items-center gap-8 text-center px-4 max-w-lg w-full"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                {/* Status Icon */}
                <div className="relative">
                    <div className="absolute inset-0 bg-primary/30 blur-2xl rounded-full animate-pulse" />
                    <motion.div
                        className="relative bg-primary/20 rounded-full p-6"
                        animate={{ scale: [1, 1.05, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                    >
                        <span className="material-symbols-outlined text-5xl text-primary">
                            vpn_key
                        </span>
                    </motion.div>
                </div>

                {/* Title */}
                <div className="space-y-2">
                    <h1 className="text-3xl md:text-4xl font-bold text-white">
                        Share This Code
                    </h1>
                    <p className="text-muted">
                        Give this code to your recipient so they can connect to you securely.
                    </p>
                </div>

                {/* Code Display */}
                <motion.div
                    className="w-full glass-card-highlight rounded-2xl p-8 relative overflow-hidden"
                    initial={{ scale: 0.95 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2 }}
                >
                    {/* Decorative */}
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <span className="material-symbols-outlined text-6xl text-primary">
                            lock
                        </span>
                    </div>

                    <div className="relative space-y-6">
                        {/* The Code */}
                        <div className="font-mono text-5xl md:text-6xl font-bold tracking-[0.3em] text-white text-glow">
                            {displayCode ? formatCode(displayCode) : "--- - ---"}
                        </div>

                        {/* Copy Button */}
                        <motion.button
                            onClick={handleCopy}
                            disabled={!displayCode}
                            className="flex items-center justify-center gap-2 mx-auto px-6 py-3 bg-primary/20 hover:bg-primary/30 rounded-lg text-primary font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <span className="material-symbols-outlined text-[20px]">
                                {copied ? "check" : "content_copy"}
                            </span>
                            {copied ? "Copied!" : "Copy Code"}
                        </motion.button>
                    </div>
                </motion.div>

                {/* Error Display */}
                {error && (
                    <motion.div
                        className="flex items-center gap-2 text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-2"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <span className="material-symbols-outlined text-[16px]">error</span>
                        {error}
                    </motion.div>
                )}

                {/* Connection Status */}
                <motion.div
                    className="flex items-center gap-3 text-muted"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                >
                    {connectionState === "connecting" ? (
                        <>
                            <motion.div
                                className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full"
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            />
                            <span className="text-sm text-primary">Connecting to peer...</span>
                        </>
                    ) : connectionState === "connected" ? (
                        <>
                            <span className="material-symbols-outlined text-green-500 text-[16px]">check_circle</span>
                            <span className="text-sm text-green-400">Connected!</span>
                        </>
                    ) : (
                        <>
                            <motion.div
                                className="w-2 h-2 rounded-full bg-primary"
                                animate={{ opacity: [1, 0.3, 1] }}
                                transition={{ duration: 1.5, repeat: Infinity }}
                            />
                            <span className="text-sm">Waiting for recipient to connect...</span>
                        </>
                    )}
                </motion.div>

                {/* Encryption Notice */}
                <div className="flex items-center gap-2 text-xs text-muted bg-surface-dark rounded-lg px-4 py-2 border border-border">
                    <span className="material-symbols-outlined text-green-500 text-[16px]">
                        verified_user
                    </span>
                    End-to-end encrypted with PAKE protocol
                </div>

                {/* Back Button */}
                <button
                    onClick={() => {
                        setStep("initiate");
                        reset();
                    }}
                    className="text-sm text-muted hover:text-primary transition-colors flex items-center gap-1"
                >
                    <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                    Start Over
                </button>
            </motion.div>
        </div>
    );
}

