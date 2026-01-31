"use client";

import { motion } from "framer-motion";
import { useTransferStore } from "@/lib/store/transferStore";
import { useState, useRef, useEffect, KeyboardEvent, ClipboardEvent, useCallback } from "react";
import { ConnectionState } from "@/lib/webrtc";

interface EnterCodeStepProps {
    joinRoom: (code: string) => Promise<void>;
    connectionState: ConnectionState;
    connectionError: string | null;
}

export default function EnterCodeStep({ joinRoom, connectionState, connectionError }: EnterCodeStepProps) {
    const { setStep, reset } = useTransferStore();
    const [code, setCode] = useState<string[]>(["", "", "", "", "", ""]);
    const [error, setError] = useState("");
    const [isValidating, setIsValidating] = useState(false);
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    useEffect(() => {
        // Focus first input on mount
        inputRefs.current[0]?.focus();
    }, []);

    // Handle connection errors
    useEffect(() => {
        if (connectionError) {
            setError(connectionError);
            setIsValidating(false);
            setCode(["", "", "", "", "", ""]);
            inputRefs.current[0]?.focus();
        }
    }, [connectionError]);

    // Handle connection state changes
    useEffect(() => {
        if (connectionState === "connecting") {
            setIsValidating(true);
        } else if (connectionState === "connected") {
            setIsValidating(false);
            // Navigation is handled by the parent effect or store update in hook
        }
    }, [connectionState]);

    const handleSubmit = useCallback(async (fullCode: string) => {
        setIsValidating(true);
        setError("");
        // Join room via real signaling
        await joinRoom(fullCode);
    }, [joinRoom]);

    const handleChange = (index: number, value: string) => {
        // Allow alphanumeric for the room code (backend uses hex)
        if (!/^[a-zA-Z0-9]*$/.test(value)) return;

        const newCode = [...code];
        newCode[index] = value.slice(-1).toLowerCase();
        setCode(newCode);
        setError("");

        // Auto-advance to next input
        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }

        // Check if complete
        if (newCode.every((digit) => digit !== "")) {
            handleSubmit(newCode.join(""));
        }
    };

    const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Backspace" && !code[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
        if (e.key === "ArrowLeft" && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
        if (e.key === "ArrowRight" && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData("text").replace(/[^a-zA-Z0-9]/g, "").slice(0, 6).toLowerCase();
        if (pastedData.length === 6) {
            const newCode = pastedData.split("");
            setCode(newCode);
            handleSubmit(pastedData);
        }
    };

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
                    <div className="absolute inset-0 bg-primary/30 blur-2xl rounded-full" />
                    <div className="relative bg-primary/20 rounded-full p-6">
                        <span className="material-symbols-outlined text-5xl text-primary">
                            pin
                        </span>
                    </div>
                </div>

                {/* Title */}
                <div className="space-y-2">
                    <h1 className="text-3xl md:text-4xl font-bold text-white">
                        Enter Connection Code
                    </h1>
                    <p className="text-muted">
                        Enter the 6-character code shared by the sender to establish a secure connection.
                    </p>
                </div>

                {/* Code Input */}
                <motion.div
                    className="w-full glass-card rounded-2xl p-8"
                    initial={{ scale: 0.95 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2 }}
                >
                    <div className="flex justify-center gap-2 md:gap-4">
                        {code.map((digit, index) => (
                            <div key={index} className="relative">
                                {/* Separator after 3rd digit */}
                                {index === 3 && (
                                    <span className="absolute -left-3 md:-left-5 top-1/2 -translate-y-1/2 text-3xl text-muted font-bold">
                                        -
                                    </span>
                                )}
                                <motion.input
                                    ref={(el) => { inputRefs.current[index] = el; }}
                                    type="text"
                                    maxLength={1}
                                    value={digit}
                                    onChange={(e) => handleChange(index, e.target.value)}
                                    onKeyDown={(e) => handleKeyDown(index, e)}
                                    onPaste={handlePaste}
                                    disabled={isValidating}
                                    className={`w-12 h-16 md:w-16 md:h-20 text-center text-3xl md:text-4xl font-mono font-bold bg-obsidian border-2 rounded-xl outline-none transition-all uppercase ${error
                                        ? "border-red-500 text-red-400"
                                        : digit
                                            ? "border-primary text-white"
                                            : "border-border text-muted focus:border-primary"
                                        } ${isValidating ? "opacity-50" : ""}`}
                                    whileFocus={{ scale: 1.05 }}
                                />
                            </div>
                        ))}
                    </div>

                    {/* Error Message */}
                    {error && (
                        <motion.div
                            className="mt-4 text-red-400 text-sm flex items-center justify-center gap-2"
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <span className="material-symbols-outlined text-[16px]">error</span>
                            {error}
                        </motion.div>
                    )}

                    {/* Validating Status */}
                    {isValidating && (
                        <motion.div
                            className="mt-4 flex items-center justify-center gap-2 text-primary"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                        >
                            <motion.div
                                className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full"
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                            />
                            <span className="text-sm">
                                {connectionState === "connecting" ? "Establishing P2P connection..." : "Validating code..."}
                            </span>
                        </motion.div>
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
