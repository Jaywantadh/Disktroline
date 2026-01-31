"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import Link from "next/link";
import { useTransferStore } from "@/lib/store/transferStore";
import { useP2PConnection } from "@/hooks/useP2PConnection";
import InitiateStep from "@/components/transfer/InitiateStep";
import GenerateCodeStep from "@/components/transfer/GenerateCodeStep";
import EnterCodeStep from "@/components/transfer/EnterCodeStep";
import FileSelectStep from "@/components/transfer/FileSelectStep";
import ActiveTransferStep from "@/components/transfer/ActiveTransferStep";
import CompletedStep from "@/components/transfer/CompletedStep";
import WaitingStep from "@/components/transfer/WaitingStep";

export default function TransferPage() {
    const { step, reset } = useTransferStore();
    const [showIntro, setShowIntro] = useState(true);

    // Lifted P2P connection state
    const {
        createRoom,
        joinRoom,
        sendFiles,
        connectionState,
        roomCode,
        error,
        disconnect
    } = useP2PConnection();

    const handleBack = () => {
        // Disconnect P2P session
        disconnect();

        // If at initial step, go back to home
        if (step === "initiate") {
            window.location.href = "/";
        } else {
            // Reset to initial step
            reset();
        }
    };

    const renderStep = () => {
        switch (step) {
            case "initiate":
                return <InitiateStep />;
            case "generate-code":
                return (
                    <GenerateCodeStep
                        createRoom={createRoom}
                        roomCode={roomCode}
                        connectionState={connectionState}
                        error={error}
                    />
                );
            case "enter-code":
                return (
                    <EnterCodeStep
                        joinRoom={joinRoom}
                        connectionState={connectionState}
                        connectionError={error}
                    />
                );
            case "connected":
                return <WaitingStep />;
            case "file-select":
                return <FileSelectStep sendFiles={sendFiles} />;
            case "transferring":
                return <ActiveTransferStep disconnect={disconnect} />;
            case "completed":
                return <CompletedStep disconnect={disconnect} />;
            default:
                return <InitiateStep />;
        }
    };

    return (
        <>
            {/* Intro Overlay */}
            {showIntro && (
                <motion.div
                    className="fixed inset-0 z-[100] vortex-container flex items-center justify-center overflow-hidden cursor-pointer"
                    onClick={() => setShowIntro(false)}
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                    {/* Background Effects */}
                    <div className="absolute inset-0 overflow-hidden pointer-events-none">
                        <div className="absolute inset-0 bg-obsidian/90" />
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200vw] h-[200vw] rounded-full border-[1px] border-primary/20 opacity-20 rotate-45 scale-150" />
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150vw] h-[150vw] rounded-full border-[2px] border-primary/10 opacity-10 -rotate-12 scale-125" />
                        <div className="absolute inset-0 opacity-40">
                            <div className="absolute top-1/4 left-1/4 w-px h-64 bg-primary/40 rotate-45" />
                            <div className="absolute top-1/2 left-1/3 w-px h-96 bg-primary/20 -rotate-12" />
                            <div className="absolute bottom-1/4 right-1/4 w-px h-64 bg-primary/40 rotate-[135deg]" />
                            <div className="absolute top-1/3 right-1/3 w-px h-80 bg-primary/30 rotate-90" />
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
                                <div className="w-2 h-2 rounded-full bg-white shadow-[0_0_50px_20px_rgba(39,191,241,0.6)]" />
                            </div>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="relative z-10 flex flex-col items-center gap-8 text-center px-4">
                        <div className="relative group">
                            <div className="absolute -inset-8 bg-primary/20 blur-3xl rounded-full group-hover:bg-primary/40 transition-all duration-700" />
                            <motion.span
                                className="material-symbols-outlined text-[120px] text-white opacity-90 relative text-glow"
                                animate={{ rotate: 360 }}
                                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                            >
                                hub
                            </motion.span>
                        </div>

                        <div className="space-y-4">
                            <h2 className="text-xs font-bold tracking-[0.5em] uppercase text-primary mb-2">
                                P2P Singularity Initialized
                            </h2>
                            <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-white">
                                DISKTROLINE
                            </h1>
                            <p className="text-muted font-light max-w-sm mx-auto text-sm md:text-base leading-relaxed">
                                A massive vortex of high-velocity data. Move to ripple the
                                stream. Click to enter the velocity core.
                            </p>
                        </div>

                        <motion.button
                            className="mt-8 group relative px-12 py-4 bg-transparent border border-primary/40 overflow-hidden rounded-full"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <div className="absolute inset-0 bg-primary/10 -translate-x-full group-hover:translate-x-0 transition-transform duration-500" />
                            <span className="relative text-primary font-bold tracking-widest text-sm flex items-center gap-2">
                                INITIATE TRANSFER{" "}
                                <span className="material-symbols-outlined text-sm">
                                    arrow_forward
                                </span>
                            </span>
                        </motion.button>
                    </div>
                </motion.div>
            )}

            {/* Back Button - Always visible */}
            <motion.div
                className="fixed top-6 left-6 z-50"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
            >
                <motion.button
                    onClick={handleBack}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-obsidian/80 backdrop-blur-md border border-border hover:border-primary/50 text-white transition-colors group"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                >
                    <span className="material-symbols-outlined text-[20px] group-hover:text-primary transition-colors">
                        arrow_back
                    </span>
                    <span className="text-sm font-medium">
                        {step === "initiate" ? "Home" : "Back"}
                    </span>
                </motion.button>
            </motion.div>

            {/* Main Content - no navbar padding needed */}
            <main className="min-h-screen">
                {renderStep()}
            </main>
        </>
    );
}

