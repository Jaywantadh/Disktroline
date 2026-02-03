/**
 * Device Capabilities Detection Service
 * 
 * Runs at site load to detect device performance characteristics
 * and determine optimal transfer settings.
 */

export interface DeviceCapabilities {
    memory: number;        // GB of RAM
    cores: number;         // Number of CPU cores
    isMobile: boolean;     // Is mobile device
    isLowEnd: boolean;     // Is low-end device (<3GB RAM or <4 cores)
    connectionType: string; // Network connection type
}

export interface TransferSettings {
    channelCount: number;  // Number of parallel data channels
    chunkSize: number;     // Chunk size in bytes
    useCompression: boolean; // Whether to use LZ4 compression
}

// Cached capabilities and settings (computed once at load)
let cachedCapabilities: DeviceCapabilities | null = null;
let cachedSettings: TransferSettings | null = null;

// Compressible MIME types that benefit from LZ4
const COMPRESSIBLE_TYPES = new Set([
    'text/plain',
    'text/html',
    'text/css',
    'text/javascript',
    'application/json',
    'application/xml',
    'application/javascript',
    'image/svg+xml',
    'text/csv',
    'text/xml',
    'application/x-yaml',
    'text/markdown',
]);

/**
 * Detect if file type is compressible
 */
export function isCompressibleType(mimeType: string): boolean {
    return COMPRESSIBLE_TYPES.has(mimeType) ||
        mimeType.startsWith('text/') ||
        mimeType.includes('json') ||
        mimeType.includes('xml');
}

/**
 * Detect device capabilities
 * Called automatically at module load
 */
export function detectCapabilities(): DeviceCapabilities {
    if (cachedCapabilities) {
        return cachedCapabilities;
    }

    // Detect RAM (in GB, defaults to 4 if not available)
    const memory = (navigator as any).deviceMemory || 4;

    // Detect CPU cores (defaults to 4 if not available)
    const cores = navigator.hardwareConcurrency || 4;

    // Detect if mobile device
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
    );

    // Low-end: mobile with <3GB RAM or <4 cores
    const isLowEnd = isMobile && (memory < 3 || cores < 4);

    // Detect connection type if available
    let connectionType = 'unknown';
    if ('connection' in navigator) {
        const conn = (navigator as any).connection;
        connectionType = conn?.effectiveType || conn?.type || 'unknown';
    }

    cachedCapabilities = {
        memory,
        cores,
        isMobile,
        isLowEnd,
        connectionType,
    };

    console.log('[DeviceCapabilities] Detected:', cachedCapabilities);
    return cachedCapabilities;
}

/**
 * Get optimal transfer settings based on device capabilities
 */
/**
 * Get optimal transfer settings based on device capabilities
 */
export function getTransferSettings(): TransferSettings {
    if (cachedSettings) {
        return cachedSettings;
    }

    const caps = detectCapabilities();

    // FORCE MAX PERFORMANCE (User Request)
    // "Remove rate limiter. Keep everything else at maximum output."
    let channelCount = 8;
    let chunkSize = 32 * 1024 * 1024; // 32MB

    // Compression is still adaptive because it's CPU intensive
    // (User said "Only unable and disable the compression feature")
    let useCompression = !caps.isLowEnd;

    // Log if we are forcing max settings despite low-end device
    if (caps.isLowEnd) {
        console.log('[DeviceCapabilities] Low-end device detected but FORCING MAX PERFORMANCE');
    }

    cachedSettings = {
        channelCount,
        chunkSize,
        useCompression,
    };

    console.log('[DeviceCapabilities] Transfer settings (MAX PERFORMANCE):', cachedSettings);
    return cachedSettings;
}

/**
 * Get channel count for WebRTC connection
 */
export function getChannelCount(): number {
    return getTransferSettings().channelCount;
}

/**
 * Get chunk size for file transfer
 */
export function getChunkSize(): number {
    return getTransferSettings().chunkSize;
}

/**
 * Check if compression should be used
 */
export function shouldUseCompression(): boolean {
    return getTransferSettings().useCompression;
}

// Auto-detect on module load (runs when site loads)
if (typeof window !== 'undefined') {
    // Run detection immediately when this module is imported
    detectCapabilities();
    getTransferSettings();
}
