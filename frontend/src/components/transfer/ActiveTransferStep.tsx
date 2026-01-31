"use client";

import { motion } from "framer-motion";
import { useTransferStore } from "@/lib/store/transferStore";
import { useState } from "react";

// Format bytes to human readable
const formatSize = (bytes: number): string => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

interface ActiveTransferStepProps {
    disconnect?: () => void;
}

export default function ActiveTransferStep({ disconnect }: ActiveTransferStepProps) {
    const {
        stats,
        selectedFiles,
        peerName,
        setStep,
        addLog,
        tier,
    } = useTransferStore();

    const [isPaused, setIsPaused] = useState(false);

    const progress = stats.totalSize > 0 ? (stats.transferredSize / stats.totalSize) * 100 : 0;
    const eta = stats.speed > 0 ? (stats.totalSize - stats.transferredSize) / stats.speed : 0;

    const handlePause = () => {
        // TODO: Implement real pause in engine
        setIsPaused(!isPaused);
        addLog({ type: "info", message: isPaused ? "Transfer resumed" : "Transfer paused" });
    };

    const handleAbort = () => {
        addLog({ type: "warning", message: "Transfer aborted by user" });
        if (disconnect) disconnect();
        setStep("initiate");
        useTransferStore.getState().reset();
    };

    return (
        <main className="flex-1 flex flex-col lg:flex-row max-w-[1600px] mx-auto w-full p-4 lg:p-8 gap-6">
            {/* Main Content Area */}
            <div className="flex-1 flex flex-col gap-6 min-w-0">
                {/* Headline */}
                <div className="flex items-center justify-between">
                    <motion.h1
                        className="text-2xl md:text-3xl font-bold tracking-tight text-white"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                    >
                        <span className="text-primary mr-2">●</span>Secure P2P Tunnel Active
                    </motion.h1>
                    <motion.span
                        className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest border border-primary/20"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                    >
                        Live
                    </motion.span>
                </div>

                {/* Pipeline Visualizer */}
                <motion.div
                    className="relative bg-surface-dark border border-border rounded-xl p-8 md:p-12 overflow-hidden glow-box"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    {/* Background Grid */}
                    <div
                        className="absolute inset-0 bg-[size:40px_40px] opacity-[0.1]"
                        style={{
                            backgroundImage: `linear-gradient(to right, #27bff1 1px, transparent 1px), linear-gradient(to bottom, #27bff1 1px, transparent 1px)`,
                        }}
                    />

                    <div className="relative flex flex-col md:flex-row items-center justify-between gap-8 z-10">
                        {/* Sender Node */}
                        <div className="flex flex-col items-center gap-4">
                            <div className="relative">
                                <div className="absolute inset-0 rounded-full bg-primary blur-md opacity-20 animate-pulse" />
                                <div className="bg-gradient-to-br from-blue-400 to-cyan-600 border-4 border-border rounded-full size-20 md:size-24 shadow-xl z-10 relative flex items-center justify-center">
                                    <span className="material-symbols-outlined text-4xl text-white">person</span>
                                </div>
                                <div className="absolute -bottom-2 -right-2 bg-green-500 border-4 border-surface-dark rounded-full p-1.5">
                                    <span className="material-symbols-outlined text-white text-[16px] block font-bold">upload</span>
                                </div>
                            </div>
                            <div className="text-center">
                                <h3 className="font-bold text-lg">You</h3>
                                <p className="text-muted text-xs font-mono uppercase">Sending</p>
                            </div>
                        </div>

                        {/* The Pipe (Connector) */}
                        <div className="flex-1 w-full flex flex-col items-center justify-center gap-2 px-4">
                            <div className="w-full flex justify-between text-xs font-mono text-primary mb-1 opacity-80">
                                <span>TX &gt;&gt;&gt;</span>
                                <span>AES-256</span>
                                <span>&gt;&gt;&gt; RX</span>
                            </div>
                            {/* Animated Line */}
                            <div className="h-2 w-full bg-obsidian rounded-full relative overflow-hidden">
                                <motion.div
                                    className="absolute inset-0 bg-gradient-to-r from-primary via-cyan-400 to-primary rounded-full"
                                    animate={{ x: ["-100%", "100%"] }}
                                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                    style={{ opacity: isPaused ? 0.3 : 0.8 }}
                                />
                            </div>
                            {/* Particles */}
                            <div className="flex justify-center gap-1 mt-2">
                                {[0, 1, 2].map((i) => (
                                    <motion.div
                                        key={i}
                                        className="w-1 h-1 bg-primary rounded-full"
                                        animate={isPaused ? {} : { y: [0, -3, 0] }}
                                        transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* Receiver Node */}
                        <div className="flex flex-col items-center gap-4">
                            <div className="relative">
                                <div className="absolute inset-0 rounded-full bg-primary blur-md opacity-20 animate-pulse" />
                                <div className="bg-gradient-to-br from-slate-700 to-slate-900 border-4 border-border rounded-full size-20 md:size-24 shadow-xl z-10 relative flex items-center justify-center">
                                    <span className="material-symbols-outlined text-4xl text-white">computer</span>
                                </div>
                                <div className="absolute -bottom-2 -left-2 bg-primary border-4 border-surface-dark rounded-full p-1.5">
                                    <span className="material-symbols-outlined text-white text-[16px] block font-bold">download</span>
                                </div>
                            </div>
                            <div className="text-center">
                                <h3 className="font-bold text-lg">{peerName}</h3>
                                <p className="text-muted text-xs font-mono uppercase">Receiving</p>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-4">
                    <motion.button
                        className={`py-4 rounded-lg font-bold border transition-all flex items-center justify-center gap-2 ${isPaused
                            ? "bg-primary/20 border-primary text-primary"
                            : "bg-border-highlight border-transparent text-white hover:border-muted"
                            }`}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handlePause}
                    >
                        <span className="material-symbols-outlined">
                            {isPaused ? "play_arrow" : "pause"}
                        </span>
                        {isPaused ? "Resume" : "Pause"}
                    </motion.button>
                    <motion.button
                        className="py-4 rounded-lg border-2 border-red-500/20 text-red-500 hover:bg-red-500/10 font-bold transition-all flex items-center justify-center gap-2"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleAbort}
                    >
                        <span className="material-symbols-outlined">cancel</span>
                        Abort
                    </motion.button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <motion.div
                        className="bg-surface-dark border border-border p-5 rounded-xl hover:border-primary/50 transition-colors group"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <div className="flex justify-between items-start mb-2">
                            <p className="text-muted text-xs font-bold uppercase tracking-wider">Speed</p>
                            <span className="material-symbols-outlined text-primary bg-primary/10 p-1 rounded-md">bolt</span>
                        </div>
                        <div>
                            <span className="text-3xl font-bold text-white group-hover:text-primary transition-colors">
                                {formatSize(stats.speed)}
                            </span>
                            <span className="text-sm text-muted font-medium">/s</span>
                        </div>
                    </motion.div>

                    <motion.div
                        className="bg-surface-dark border border-border p-5 rounded-xl hover:border-primary/50 transition-colors group"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                    >
                        <div className="flex justify-between items-start mb-2">
                            <p className="text-muted text-xs font-bold uppercase tracking-wider">Compression</p>
                            <span className="material-symbols-outlined text-primary bg-primary/10 p-1 rounded-md">all_inclusive</span>
                        </div>
                        <div>
                            <span className="text-3xl font-bold text-white group-hover:text-primary transition-colors">
                                {stats.compressionRatio.toFixed(1)}x
                            </span>
                        </div>
                    </motion.div>

                    <motion.div
                        className="bg-surface-dark border border-border p-5 rounded-xl hover:border-primary/50 transition-colors group"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                    >
                        <div className="flex justify-between items-start mb-2">
                            <p className="text-muted text-xs font-bold uppercase tracking-wider">ETA</p>
                            <span className="material-symbols-outlined text-primary bg-primary/10 p-1 rounded-md">timer</span>
                        </div>
                        <div>
                            <span className="text-3xl font-bold text-white group-hover:text-primary transition-colors">
                                {Math.floor(eta)}
                            </span>
                            <span className="text-sm text-muted font-medium"> seconds</span>
                        </div>
                    </motion.div>
                </div>

                {/* Progress */}
                <motion.div
                    className="bg-surface-dark border border-border rounded-xl p-6"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                >
                    <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="bg-primary/20 p-2 rounded-lg text-primary">
                                    <span className="material-symbols-outlined">folder_zip</span>
                                </div>
                                <div>
                                    <p className="text-white text-base font-bold">
                                        {selectedFiles.length} file(s)
                                    </p>
                                    <p className="text-muted text-sm">
                                        {formatSize(stats.transferredSize)} / {formatSize(stats.totalSize)}
                                    </p>
                                </div>
                            </div>
                            <p className="text-white text-2xl font-bold">{progress.toFixed(0)}%</p>
                        </div>

                        {/* Progress Bar */}
                        <div className="rounded-full bg-border-highlight h-3 overflow-hidden">
                            <motion.div
                                className="h-full bg-primary relative"
                                style={{ width: `${progress}%`, boxShadow: "0 0 10px #27bff1" }}
                            >
                                <div className="absolute inset-0 bg-white/20 animate-pulse" />
                            </motion.div>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Right Sidebar */}
            <aside className="w-full lg:w-80 flex flex-col gap-6 shrink-0">
                <motion.div
                    className="bg-surface-dark border border-border rounded-xl p-5 h-full flex flex-col"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    <h3 className="text-white font-bold text-lg mb-6 flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary">analytics</span> Status
                    </h3>

                    <div className="flex flex-col gap-6 flex-1">
                        {/* Encryption */}
                        <div className="rounded-lg bg-obsidian p-4 border-l-4 border-primary">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-muted text-xs font-bold uppercase">Encryption</span>
                                <span className="material-symbols-outlined text-green-500 text-lg">lock</span>
                            </div>
                            <p className="text-white font-mono font-bold">AES-256 GCM</p>
                            <p className="text-green-500 text-xs mt-1 flex items-center gap-1 font-bold">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                                VERIFIED SECURE
                            </p>
                        </div>

                        {/* Latency */}
                        <div className="rounded-lg bg-obsidian p-4 border-l-4 border-green-500">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-muted text-xs font-bold uppercase">Latency</span>
                                <span className="material-symbols-outlined text-green-500 text-lg">ssid_chart</span>
                            </div>
                            <p className="text-white font-bold text-lg">{stats.avgLatency.toFixed(0)}ms</p>
                            <p className="text-green-500 text-xs font-bold">Excellent</p>
                        </div>

                        {/* Logs Console */}
                        <div className="flex-1 bg-black/40 rounded-lg p-3 font-mono text-xs overflow-hidden flex flex-col min-h-[150px]">
                            <p className="text-muted text-[10px] uppercase font-bold mb-2 flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                                Transfer Log
                            </p>
                            <div className="overflow-y-auto space-y-1.5 scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent pr-2 max-h-[200px]">
                                {useTransferStore().logs.slice().reverse().map((log, i) => (
                                    <div key={i} className="flex gap-2 text-[11px] leading-tight opacity-80">
                                        <span className="text-muted shrink-0">
                                            {new Date(log.timestamp).toLocaleTimeString([], { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                                        </span>
                                        <span className={`${log.type === 'error' ? 'text-red-400' :
                                                log.type === 'success' ? 'text-green-400' :
                                                    'text-blue-300'
                                            }`}>
                                            {log.type === 'error' ? '>' : '$'} {log.message}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Packet Stats */}
                        <div className="mt-auto pt-4 border-t border-border">
                            <div className="flex justify-between items-center mb-1">
                                <span className="text-muted text-xs">Packets</span>
                                <span className="text-white text-xs font-mono">
                                    {Math.floor(stats.transferredSize / 16384).toLocaleString()}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-muted text-xs">Loss</span>
                                <span className="text-green-500 text-xs font-mono font-bold">
                                    {stats.packetsLost.toFixed(3)}%
                                </span>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </aside>
        </main>
    );
}
