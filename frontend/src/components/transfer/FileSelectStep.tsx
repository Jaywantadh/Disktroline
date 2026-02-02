"use client";

import { motion } from "framer-motion";
import { useTransferStore, SelectedFile } from "@/lib/store/transferStore";
import { useState, useCallback } from "react";

// Format bytes to human readable
const formatSize = (bytes: number): string => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

interface FileSelectStepProps {
    sendFiles: (files: SelectedFile[]) => Promise<void>;
}

export default function FileSelectStep({ sendFiles }: FileSelectStepProps) {
    const {
        selectedFiles,
        addSelectedFiles,
        removeSelectedFile,
        clearSelectedFiles,
        stats,
        tier,
        freeQuotaRemaining,
        setStep,
    } = useTransferStore();

    const [isDragging, setIsDragging] = useState(false);
    const [isHovering, setIsHovering] = useState(false);

    // Check if File System Access API is supported
    const isFileSystemAccessSupported =
        typeof window !== "undefined" && "showOpenFilePicker" in window;

    const handleFilesSelect = async () => {
        if (!isFileSystemAccessSupported) {
            const input = document.createElement("input");
            input.type = "file";
            input.multiple = true;
            input.onchange = (e) => {
                const files = (e.target as HTMLInputElement).files;
                if (files) {
                    const selectedFiles: SelectedFile[] = Array.from(files).map((f) => ({
                        name: f.name,
                        size: f.size,
                        type: f.type,
                    }));
                    addSelectedFiles(selectedFiles);
                }
            };
            input.click();
            return;
        }

        try {
            const handles = await window.showOpenFilePicker({ multiple: true });
            const files: SelectedFile[] = await Promise.all(
                handles.map(async (handle) => {
                    const file = await handle.getFile();
                    return {
                        name: file.name,
                        size: file.size,
                        type: file.type,
                        handle,
                    };
                })
            );
            addSelectedFiles(files);
        } catch (err) {
            console.log("File selection cancelled");
        }
    };

    const handleFolderSelect = async () => {
        if (!isFileSystemAccessSupported) {
            const input = document.createElement("input");
            input.type = "file";
            input.webkitdirectory = true;
            input.onchange = (e) => {
                const files = (e.target as HTMLInputElement).files;
                if (files) {
                    const selectedFiles: SelectedFile[] = Array.from(files).map((f) => ({
                        name: f.webkitRelativePath || f.name,
                        size: f.size,
                        type: f.type,
                    }));
                    addSelectedFiles(selectedFiles);
                }
            };
            input.click();
            return;
        }

        try {
            const dirHandle = await window.showDirectoryPicker();
            const files: SelectedFile[] = [];
            await traverseDirectory(dirHandle, "", files);
            addSelectedFiles(files);
        } catch (err) {
            console.log("Folder selection cancelled");
        }
    };

    const traverseDirectory = async (
        dirHandle: FileSystemDirectoryHandle,
        path: string,
        files: SelectedFile[]
    ) => {
        // @ts-expect-error - values() exists on FileSystemDirectoryHandle but TypeScript DOM lib doesn't include it
        for await (const entry of dirHandle.values()) {
            const entryPath = path ? `${path}/${entry.name}` : entry.name;
            if (entry.kind === "file") {
                const fileHandle = entry as FileSystemFileHandle;
                const file = await fileHandle.getFile();
                files.push({
                    name: entryPath,
                    size: file.size,
                    type: file.type,
                    path: entryPath,
                    handle: fileHandle,
                });
            } else if (entry.kind === "directory") {
                await traverseDirectory(entry as FileSystemDirectoryHandle, entryPath, files);
            }
        }
    };


    const handleDrop = useCallback(
        async (e: React.DragEvent) => {
            e.preventDefault();
            setIsDragging(false);

            const items = e.dataTransfer.items;
            const files: SelectedFile[] = [];

            for (const item of items) {
                if (item.kind === "file") {
                    const file = item.getAsFile();
                    if (file) {
                        files.push({
                            name: file.name,
                            size: file.size,
                            type: file.type,
                        });
                    }
                }
            }

            if (files.length > 0) {
                addSelectedFiles(files);
            }
        },
        [addSelectedFiles]
    );

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const isOverQuota = tier === "free" && stats.totalSize > freeQuotaRemaining;

    const handleStartTransfer = async () => {
        if (selectedFiles.length > 0 && !isOverQuota) {
            // Initiate transfer via engine
            await sendFiles(selectedFiles);
            // setStep("transferring") should be handled by engine callback or manually here?
            // The engine sends control message, receiver goes to "transferring".
            // Sender: sendFiles iterates over files.
            // We should set step to "transferring" immediately.
            setStep("transferring");
        }
    };

    return (
        <div className="relative min-h-screen overflow-hidden pt-16">
            {/* Grid Background */}
            <div className="fixed inset-0 z-0 bg-grid-mesh opacity-30" />

            {/* Floating Shards */}
            <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
                <div className="shard absolute top-1/4 left-[10%] w-16 h-32 bg-primary/10 blur-sm opacity-20 rotate-45" />
                <div className="shard absolute bottom-1/4 right-[15%] w-24 h-48 bg-primary/5 blur-md opacity-30 -rotate-12" />
                <div className="shard absolute top-1/2 left-[80%] w-8 h-16 bg-primary/20 blur-none opacity-40 rotate-[120deg]" />
            </div>

            {/* WiFi Caution Banner */}
            <div className="relative z-20 mx-6 mt-2">
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-amber-500/10 border border-amber-500/30 rounded-lg px-4 py-3 flex items-start gap-3"
                >
                    <span className="material-symbols-outlined text-amber-500 text-xl flex-shrink-0 mt-0.5">
                        warning
                    </span>
                    <div>
                        <p className="text-sm text-amber-200 font-medium">
                            Connection Issues on WiFi?
                        </p>
                        <p className="text-xs text-amber-200/70 mt-1">
                            Some WiFi networks block P2P connections. If transfer fails, switch to <strong>mobile data</strong> or use a <strong>mobile hotspot</strong> for reliable transfers.
                        </p>
                    </div>
                </motion.div>
            </div>

            {/* Main Grid Layout */}
            <div className="relative z-10 grid grid-cols-12 min-h-[calc(100vh-4rem)] w-full p-6 gap-6">

                {/* Left Status Panel */}
                <aside className="col-span-12 lg:col-span-2 lg:row-span-2 self-center order-2 lg:order-1">
                    <motion.div
                        className="deconstructed-module p-6 glass-card border border-primary/20"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <div className="flex flex-col gap-6">
                            <div>
                                <p className="text-[10px] text-primary/60 font-bold uppercase tracking-widest mb-1">Status</p>
                                <div className="flex items-center gap-2">
                                    <motion.span
                                        className="size-2 rounded-full bg-primary"
                                        animate={{ opacity: [1, 0.3, 1] }}
                                        transition={{ duration: 1.5, repeat: Infinity }}
                                    />
                                    <p className="text-sm font-bold">Singularity Stable</p>
                                </div>
                            </div>
                            <div>
                                <p className="text-[10px] text-primary/60 font-bold uppercase tracking-widest mb-1">Connection</p>
                                <div className="flex items-center gap-2">
                                    <span className="material-symbols-outlined text-sm text-primary">link</span>
                                    <p className="text-sm font-bold uppercase">P2P Active</p>
                                </div>
                            </div>
                            {selectedFiles.length > 0 && (
                                <div>
                                    <p className="text-[10px] text-primary/60 font-bold uppercase tracking-widest mb-1">Queued</p>
                                    <p className="text-lg font-bold text-primary">{selectedFiles.length} files</p>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </aside>

                {/* Main Gravity Well Area */}
                <main
                    className="col-span-12 lg:col-span-8 relative flex items-center justify-center min-h-[500px] order-1 lg:order-2"
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                >
                    {/* GRAVITY WELL Watermark */}
                    <div className="absolute top-0 left-0 pointer-events-none">
                        <h2 className="text-6xl lg:text-8xl font-black uppercase leading-none tracking-tighter opacity-10">
                            GRAVITY<br />WELL
                        </h2>
                    </div>

                    {/* Orbital Rings */}
                    <div className="absolute inset-0 flex items-center justify-center" style={{ perspective: "2000px" }}>
                        <div className="absolute size-[500px] border border-primary/10 rounded-full opacity-20 rotate-45 scale-125" />
                        <div className="absolute size-[600px] border border-primary/5 rounded-full opacity-10 -rotate-12 scale-110" />
                    </div>

                    {/* The Singularity */}
                    <div
                        className="group relative flex items-center justify-center cursor-pointer"
                        onMouseEnter={() => setIsHovering(true)}
                        onMouseLeave={() => setIsHovering(false)}
                        onClick={handleFilesSelect}
                    >
                        {/* Outer Rotating Ring */}
                        <motion.div
                            className="absolute size-80 lg:size-96 rounded-full border-2 border-primary/30 opacity-50"
                            animate={{ rotate: 360 }}
                            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                        />

                        {/* Dashed Ring */}
                        <motion.div
                            className="absolute size-[340px] lg:size-[420px] rounded-full border border-dashed border-primary/20"
                            animate={{ rotate: -360 }}
                            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                        />

                        {/* The Core Singularity */}
                        <motion.div
                            className={`relative size-56 lg:size-64 rounded-full flex flex-col items-center justify-center transition-all duration-700 ${isDragging ? "scale-110" : ""
                                }`}
                            style={{
                                background: "radial-gradient(circle, #000 30%, #27bff1 70%, transparent 100%)",
                                boxShadow: isHovering || isDragging
                                    ? "0 0 150px #27bff1, inset 0 0 50px #000"
                                    : "0 0 100px #27bff1, inset 0 0 50px #000",
                            }}
                            animate={isDragging ? { scale: [1, 1.05, 1] } : {}}
                            transition={{ duration: 0.5, repeat: isDragging ? Infinity : 0 }}
                        >
                            {/* Dark Overlay */}
                            <div className={`absolute inset-0 bg-obsidian rounded-full transition-opacity duration-300 ${isHovering || isDragging ? "opacity-0" : "opacity-40"
                                }`} />

                            {/* Icon */}
                            <motion.span
                                className="material-symbols-outlined text-5xl lg:text-6xl text-white relative z-10"
                                animate={{ scale: isHovering || isDragging ? 1.25 : 1 }}
                                transition={{ duration: 0.3 }}
                            >
                                filter_tilt_shift
                            </motion.span>

                            {/* Feed the Well Text */}
                            <motion.p
                                className="absolute bottom-10 lg:bottom-12 text-[10px] font-black tracking-[0.3em] uppercase transition-all"
                                animate={{
                                    opacity: isHovering || isDragging ? 1 : 0.6,
                                    y: isHovering || isDragging ? 2 : 0
                                }}
                            >
                                Feed the Well
                            </motion.p>
                        </motion.div>

                        {/* Floating Labels */}
                        <motion.div
                            className="absolute -top-12 lg:-top-16 -right-12 lg:-right-16 glass-card border border-primary/30 p-3 rotate-12 group-hover:rotate-0 transition-transform"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.3 }}
                        >
                            <p className="text-[10px] font-bold text-primary whitespace-nowrap">DRAG &amp; DROP</p>
                        </motion.div>

                        <motion.div
                            className="absolute -bottom-8 lg:-bottom-12 -left-16 lg:-left-20 glass-card border border-primary/30 p-3 -rotate-6 group-hover:rotate-0 transition-transform"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.4 }}
                        >
                            <p className="text-[10px] font-bold text-primary whitespace-nowrap">MAX 50GB PAYLOAD</p>
                        </motion.div>
                    </div>

                    {/* Bottom Description */}
                    <div className="absolute bottom-4 right-0 lg:bottom-0 lg:right-0 max-w-xs text-right">
                        <p className="text-sm text-primary/80 font-medium leading-relaxed italic border-r-2 border-primary pr-4">
                            Bypass the cloud. Feed your data directly into the P2P singularity for instantaneous distortion-free transfer.
                        </p>
                    </div>
                </main>

                {/* Right Action Panel */}
                <aside className="col-span-12 lg:col-span-2 lg:row-span-2 self-end order-3">
                    <motion.div
                        className="deconstructed-module p-6 glass-card border border-primary/20"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <div className="space-y-6">
                            <button
                                onClick={handleFilesSelect}
                                className="w-full flex items-center justify-between group hover:text-primary transition-colors"
                            >
                                <span className="text-[10px] font-bold uppercase tracking-widest text-primary/60 group-hover:text-primary">Browse Files</span>
                                <span className="material-symbols-outlined text-sm">open_in_new</span>
                            </button>

                            <button
                                onClick={handleFolderSelect}
                                className="w-full flex items-center justify-between group hover:text-primary transition-colors"
                            >
                                <span className="text-[10px] font-bold uppercase tracking-widest text-primary/60 group-hover:text-primary">Browse Folder</span>
                                <span className="material-symbols-outlined text-sm">folder_open</span>
                            </button>

                            <div className="h-[1px] bg-primary/10" />

                            {tier === "free" && (
                                <div className="flex flex-col gap-2">
                                    <div className="flex justify-between text-[10px] uppercase font-bold tracking-widest opacity-40">
                                        <span>Quota</span>
                                        <span>{((freeQuotaRemaining / (50 * 1024 * 1024 * 1024)) * 100).toFixed(0)}%</span>
                                    </div>
                                    <div className="h-1 bg-primary/10 w-full overflow-hidden rounded-full">
                                        <div
                                            className="h-full bg-primary transition-all"
                                            style={{ width: `${(freeQuotaRemaining / (50 * 1024 * 1024 * 1024)) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </aside>
            </div>

            {/* Selected Files Drawer */}
            {selectedFiles.length > 0 && (
                <motion.div
                    className="fixed bottom-0 left-0 right-0 z-20 glass-card border-t border-primary/30 p-6"
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                >
                    <div className="max-w-6xl mx-auto">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <span className="material-symbols-outlined text-primary">folder_zip</span>
                                Payload Queue ({selectedFiles.length} items)
                            </h3>
                            <div className="flex items-center gap-4">
                                <span className={`text-lg font-bold ${isOverQuota ? "text-red-400" : "text-primary"}`}>
                                    {formatSize(stats.totalSize)}
                                </span>
                                <button
                                    onClick={clearSelectedFiles}
                                    className="text-xs text-muted hover:text-red-400 transition-colors"
                                >
                                    Clear All
                                </button>
                            </div>
                        </div>

                        <div className="flex gap-4 overflow-x-auto terminal-scroll pb-2 mb-4">
                            {selectedFiles.slice(0, 10).map((file, index) => (
                                <motion.div
                                    key={file.name + index}
                                    className="flex-shrink-0 flex items-center gap-3 p-3 bg-surface-dark rounded-lg border border-border group hover:border-primary/30 transition-colors"
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: index * 0.05 }}
                                >
                                    <span className="material-symbols-outlined text-muted text-[18px]">
                                        {file.type?.startsWith("image/") ? "image" : file.type?.startsWith("video/") ? "movie" : "description"}
                                    </span>
                                    <div className="max-w-[150px]">
                                        <p className="truncate text-sm text-white">{file.name}</p>
                                        <p className="text-xs text-muted font-mono">{formatSize(file.size)}</p>
                                    </div>
                                    <button
                                        onClick={() => removeSelectedFile(file.name)}
                                        className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 transition-all ml-2"
                                    >
                                        <span className="material-symbols-outlined text-[16px]">close</span>
                                    </button>
                                </motion.div>
                            ))}
                            {selectedFiles.length > 10 && (
                                <div className="flex-shrink-0 flex items-center justify-center px-4 text-muted text-sm">
                                    +{selectedFiles.length - 10} more
                                </div>
                            )}
                        </div>

                        <div className="flex items-center justify-between">
                            <button
                                onClick={() => setStep("initiate")}
                                className="text-sm text-muted hover:text-primary transition-colors flex items-center gap-1"
                            >
                                <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                                Back
                            </button>

                            <motion.button
                                onClick={handleStartTransfer}
                                disabled={selectedFiles.length === 0 || isOverQuota}
                                className={`flex items-center gap-2 px-8 py-3 rounded-lg font-bold transition-all ${isOverQuota
                                    ? "bg-red-500/20 text-red-400 border border-red-500/50 cursor-not-allowed"
                                    : "bg-primary text-obsidian hover:shadow-[0_0_30px_rgba(39,191,241,0.5)]"
                                    }`}
                                whileHover={!isOverQuota ? { scale: 1.05 } : {}}
                                whileTap={!isOverQuota ? { scale: 0.95 } : {}}
                            >
                                <span className="material-symbols-outlined text-[20px]">
                                    {isOverQuota ? "block" : "rocket_launch"}
                                </span>
                                {isOverQuota ? "Exceeds Quota" : "Initiate Transfer"}
                            </motion.button>
                        </div>

                        {isOverQuota && (
                            <p className="mt-4 text-sm text-red-400 text-center">
                                Transfer size exceeds your free quota. Upgrade to Pro for unlimited transfers.
                            </p>
                        )}
                    </div>
                </motion.div>
            )}
        </div>
    );
}

// Type declarations for File System Access API
declare global {
    interface Window {
        showOpenFilePicker: (options?: {
            multiple?: boolean;
        }) => Promise<FileSystemFileHandle[]>;
        showDirectoryPicker: () => Promise<FileSystemDirectoryHandle>;
    }
    interface HTMLInputElement {
        webkitdirectory: boolean;
    }
}

export { };

