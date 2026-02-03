"use client";

import { motion } from "framer-motion";
import { useTransferStore } from "@/lib/store/transferStore";

export default function InitiateStep() {
    const { setRole } = useTransferStore();

    const handleSend = () => {
        setRole("sender");
    };

    const handleReceive = () => {
        setRole("receiver");
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen relative">
            {/* Background Effects */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute inset-0 bg-obsidian/80" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200vw] h-[200vw] rounded-full border-[1px] border-primary/20 opacity-20 rotate-45 scale-150" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150vw] h-[150vw] rounded-full border-[2px] border-primary/10 opacity-10 -rotate-12 scale-125" />
            </div>

            {/* Content */}
            <div className="relative z-10 flex flex-col items-center gap-10 text-center px-4 max-w-2xl">
                {/* Icon & Title */}
                <motion.div
                    className="relative"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                >
                    <div className="absolute -inset-8 bg-primary/20 blur-3xl rounded-full" />
                    <motion.span
                        className="material-symbols-outlined text-[100px] text-white text-glow relative"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                    >
                        hub
                    </motion.span>
                </motion.div>

                <motion.div
                    className="space-y-4"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <h2 className="text-xs font-bold tracking-[0.5em] uppercase text-primary">
                        P2P Singularity Initialized
                    </h2>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-white">
                        INITIATE TRANSFER
                    </h1>
                    <p className="text-muted font-light max-w-md mx-auto">
                        Choose your role to begin. Sender creates a secure code, receiver enters it to connect.
                    </p>
                </motion.div>

                {/* Network Tips Banner */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="w-full max-w-md bg-primary/10 border border-primary/30 rounded-lg px-4 py-3 flex items-start gap-3"
                >
                    <span className="material-symbols-outlined text-primary text-xl flex-shrink-0 mt-0.5">
                        tips_and_updates
                    </span>
                    <div className="text-left">
                        <p className="text-sm text-white font-medium">
                            For Best Results
                        </p>
                        <p className="text-xs text-white/70 mt-1">
                            Both devices should be on the <strong>same network</strong> (same WiFi or both on mobile data).
                            Mixing WiFi and mobile data may cause connection issues.
                        </p>
                        <p className="text-xs text-primary/80 mt-2 flex items-center gap-1">
                            <span className="material-symbols-outlined text-sm">lightbulb</span>
                            <strong>Tip:</strong> Use your phone&apos;s hotspot and connect your PC to it!
                        </p>
                    </div>
                </motion.div>

                {/* Action Buttons */}
                <motion.div
                    className="flex flex-col sm:flex-row gap-6 w-full max-w-md"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                >
                    {/* Send Button */}
                    <motion.button
                        onClick={handleSend}
                        className="flex-1 group relative overflow-hidden rounded-2xl border-2 border-primary/30 bg-primary/5 p-8 transition-all hover:border-primary hover:bg-primary/10"
                        whileHover={{ scale: 1.02, y: -4 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="relative flex flex-col items-center gap-4">
                            <span className="material-symbols-outlined text-5xl text-primary">
                                upload
                            </span>
                            <div>
                                <h3 className="text-xl font-bold text-white mb-1">Send</h3>
                                <p className="text-sm text-muted">Share files or folders</p>
                            </div>
                        </div>
                    </motion.button>

                    {/* Receive Button */}
                    <motion.button
                        onClick={handleReceive}
                        className="flex-1 group relative overflow-hidden rounded-2xl border-2 border-border bg-surface-dark p-8 transition-all hover:border-primary/50"
                        whileHover={{ scale: 1.02, y: -4 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="relative flex flex-col items-center gap-4">
                            <span className="material-symbols-outlined text-5xl text-muted group-hover:text-primary transition-colors">
                                download
                            </span>
                            <div>
                                <h3 className="text-xl font-bold text-white mb-1">Receive</h3>
                                <p className="text-sm text-muted">Enter code to connect</p>
                            </div>
                        </div>
                    </motion.button>
                </motion.div>
            </div>
        </div>
    );
}
