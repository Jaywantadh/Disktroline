"use client";

import { motion } from "framer-motion";
import { useTransferStore } from "@/lib/store/transferStore";
import Link from "next/link";

// Format bytes to human readable
const formatSize = (bytes: number): string => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

// Format time in seconds to mm:ss
const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
};

interface CompletedStepProps {
    disconnect?: () => void;
}

export default function CompletedStep({ disconnect }: CompletedStepProps) {
    const {
        stats,
        selectedFiles,
        tier,
        logs,
        deductFromQuota,
        freeQuotaRemaining,
        reset,
        role,
    } = useTransferStore();

    // Calculate average speed
    const avgSpeed = stats.elapsedTime > 0 ? stats.totalSize / stats.elapsedTime : 0;

    // Enterprise Speed Branding
    const isSubSecond = stats.elapsedTime < 1;
    const durationDisplay = isSubSecond
        ? `${(stats.elapsedTime * 1000).toFixed(0)} ms`
        : `${stats.elapsedTime.toFixed(2)} secs`;

    const speedMessage = `File transferred in ${durationDisplay}`;

    const handleNewTransfer = () => {
        if (disconnect) disconnect();
        reset();
    };

    return (
        <div className="flex flex-col items-center min-h-[80vh] py-12 px-4">
            <motion.div
                className="w-full max-w-2xl"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                {/* Success Animation */}
                <div className="text-center mb-8">
                    <motion.div
                        className="relative inline-block mb-6"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 200, damping: 15 }}
                    >
                        <div className="absolute inset-0 bg-green-500/30 blur-3xl rounded-full" />
                        <motion.div
                            className="relative bg-green-500/20 rounded-full p-8 border-4 border-green-500"
                            animate={{ scale: [1, 1.05, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                        >
                            <motion.span
                                className="material-symbols-outlined text-7xl text-green-500"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.3 }}
                            >
                                check_circle
                            </motion.span>
                        </motion.div>
                    </motion.div>

                    <motion.h1
                        className="text-4xl font-bold text-white mb-2"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        Transfer Complete!
                    </motion.h1>

                    {/* Duration / Speed Branding */}
                    <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.25 }}
                        className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-1 mb-2"
                    >
                        <span className="material-symbols-outlined text-primary text-sm">timer</span>
                        <span className="text-primary font-mono font-bold">{speedMessage}</span>
                    </motion.div>

                    <motion.p
                        className="text-muted"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                    >
                        All files have been securely transferred.
                    </motion.p>
                </div>

                {/* Summary Stats */}
                <motion.div
                    className="glass-card rounded-2xl p-6 mb-6"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                >
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary">
                            analytics
                        </span>
                        Transfer Summary
                    </h3>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="p-4 bg-surface-dark rounded-xl">
                            <p className="text-xs text-muted uppercase tracking-wider mb-1">
                                Total Size
                            </p>
                            <p className="text-2xl font-bold text-white">
                                {formatSize(stats.totalSize)}
                            </p>
                        </div>
                        <div className="p-4 bg-surface-dark rounded-xl">
                            <p className="text-xs text-muted uppercase tracking-wider mb-1">
                                Duration
                            </p>
                            <p className="text-2xl font-bold text-white">
                                {formatTime(stats.elapsedTime)}
                            </p>
                        </div>
                        <div className="p-4 bg-surface-dark rounded-xl">
                            <p className="text-xs text-muted uppercase tracking-wider mb-1">
                                Avg Speed
                            </p>
                            <p className="text-2xl font-bold text-white">
                                {formatSize(avgSpeed)}/s
                            </p>
                        </div>
                        <div className="p-4 bg-surface-dark rounded-xl">
                            <p className="text-xs text-muted uppercase tracking-wider mb-1">
                                Compression
                            </p>
                            <p className="text-2xl font-bold text-white">
                                {stats.compressionRatio.toFixed(1)}x
                            </p>
                        </div>
                    </div>
                </motion.div>

                {/* Free Tier: Quota Update */}
                {tier === "free" && (
                    <motion.div
                        className="glass-card rounded-2xl p-6 mb-6 border-l-4 border-primary"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <span className="material-symbols-outlined text-primary">
                                    data_usage
                                </span>
                                Free Tier Usage
                            </h3>
                            <span className="text-sm text-muted">
                                {formatSize(stats.totalSize)} used
                            </span>
                        </div>

                        <div className="mb-3">
                            <div className="flex justify-between text-sm mb-1">
                                <span className="text-muted">Quota Remaining</span>
                                <span className="text-white font-mono">
                                    {formatSize(freeQuotaRemaining - stats.totalSize)} / 50 GB
                                </span>
                            </div>
                            <div className="h-2 bg-obsidian rounded-full overflow-hidden">
                                <motion.div
                                    className="h-full bg-primary"
                                    initial={{ width: `${((freeQuotaRemaining) / (50 * 1024 * 1024 * 1024)) * 100}%` }}
                                    animate={{ width: `${((freeQuotaRemaining - stats.totalSize) / (50 * 1024 * 1024 * 1024)) * 100}%` }}
                                    transition={{ duration: 1, delay: 0.5 }}
                                />
                            </div>
                        </div>

                        <p className="text-xs text-muted">
                            Need more? <Link href="/pricing" className="text-primary hover:underline">Upgrade to Pro</Link> for unlimited transfers.
                        </p>
                    </motion.div>
                )}

                {/* Premium: Detailed Logs */}
                {tier === "premium" && logs.length > 0 && (
                    <motion.div
                        className="glass-card-highlight rounded-2xl p-6 mb-6"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                    >
                        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                            <span className="material-symbols-outlined text-primary">
                                terminal
                            </span>
                            Transfer Logs
                            <span className="ml-auto text-xs bg-primary/20 text-primary px-2 py-1 rounded font-mono">
                                PRO
                            </span>
                        </h3>

                        <div className="max-h-48 overflow-y-auto terminal-scroll space-y-1 font-mono text-xs">
                            {logs.map((log, index) => (
                                <div
                                    key={index}
                                    className={`flex items-start gap-2 ${log.type === "error"
                                        ? "text-red-400"
                                        : log.type === "warning"
                                            ? "text-yellow-400"
                                            : log.type === "success"
                                                ? "text-green-400"
                                                : "text-muted"
                                        }`}
                                >
                                    <span className="opacity-50">
                                        [{new Date(log.timestamp).toLocaleTimeString()}]
                                    </span>
                                    <span>{log.message}</span>
                                </div>
                            ))}
                        </div>

                        {/* Additional Pro Stats */}
                        <div className="mt-4 pt-4 border-t border-border grid grid-cols-3 gap-4 text-center">
                            <div>
                                <p className="text-xs text-muted">Packets Sent</p>
                                <p className="text-lg font-mono text-white">
                                    {Math.floor(stats.totalSize / 16384).toLocaleString()}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-muted">Packet Loss</p>
                                <p className="text-lg font-mono text-green-400">
                                    {stats.packetsLost.toFixed(2)}%
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-muted">Avg Latency</p>
                                <p className="text-lg font-mono text-white">
                                    {stats.avgLatency.toFixed(0)}ms
                                </p>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* Files Transferred */}
                <motion.div
                    className="glass-card rounded-2xl p-6 mb-6"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                >
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary">
                            {role === 'sender' ? 'upload_file' : 'download'}
                        </span>
                        {role === 'sender' ? 'Files Transferred' : 'Files Received'} ({selectedFiles.length})
                    </h3>

                    <div className="space-y-2 max-h-32 overflow-y-auto terminal-scroll">
                        {selectedFiles.map((file, index) => (
                            <div
                                key={index}
                                className="flex items-center justify-between text-sm p-2 bg-surface-dark rounded-lg"
                            >
                                <div className="flex items-center gap-2 min-w-0">
                                    <span className="material-symbols-outlined text-green-500 text-[16px]">
                                        check
                                    </span>
                                    <span className="truncate text-white">{file.name}</span>
                                </div>
                                <span className="text-xs text-muted font-mono">
                                    {formatSize(file.size)}
                                </span>
                            </div>
                        ))}
                    </div>
                </motion.div>

                {/* Actions */}
                <motion.div
                    className="flex flex-col sm:flex-row gap-4 justify-center"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 }}
                >
                    <motion.button
                        onClick={handleNewTransfer}
                        className="flex items-center justify-center gap-2 px-8 py-3 bg-primary text-obsidian font-bold rounded-lg"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <span className="material-symbols-outlined text-[20px]">
                            replay
                        </span>
                        New Transfer
                    </motion.button>
                    <Link href="/">
                        <motion.button
                            className="flex items-center justify-center gap-2 px-8 py-3 bg-surface-dark border border-border text-white font-bold rounded-lg hover:border-primary/50 transition-colors w-full"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <span className="material-symbols-outlined text-[20px]">home</span>
                            Back to Home
                        </motion.button>
                    </Link>
                </motion.div>
            </motion.div>
        </div>
    );
}
