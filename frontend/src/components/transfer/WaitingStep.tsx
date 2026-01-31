"use client";

import { motion } from "framer-motion";

export default function WaitingStep() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8">
            <motion.div
                className="relative mb-8"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
            >
                <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full animate-pulse" />
                <div className="bg-surface-dark border border-border rounded-full p-8 relative z-10">
                    <motion.span
                        className="material-symbols-outlined text-6xl text-primary"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                    >
                        sync
                    </motion.span>
                </div>
            </motion.div>

            <motion.h2
                className="text-3xl font-bold text-white mb-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
            >
                Connection Established
            </motion.h2>

            <motion.p
                className="text-muted max-w-md mx-auto mb-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
            >
                Waiting for the sender to select files...
                <br />
                The transfer will start automatically.
            </motion.p>

            <div className="flex gap-2 justify-center">
                <div className="w-2 h-2 rounded-full bg-primary animate-bounce delay-0" />
                <div className="w-2 h-2 rounded-full bg-primary animate-bounce delay-100" />
                <div className="w-2 h-2 rounded-full bg-primary animate-bounce delay-200" />
            </div>
        </div>
    );
}
