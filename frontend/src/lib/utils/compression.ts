/**
 * LZ4 Compression Utility for File Transfer
 * 
 * Uses LZ4 fast compression for compressible file types
 * to reduce transfer time over the network.
 */

import { isCompressibleType, shouldUseCompression } from './deviceCapabilities';

// LZ4 library (using dynamic import to avoid SSR issues)
let lz4: typeof import('lz4js') | null = null;

/**
 * Initialize LZ4 library (lazy load)
 */
async function initLz4(): Promise<typeof import('lz4js')> {
    if (!lz4) {
        lz4 = await import('lz4js');
    }
    return lz4;
}

// Compression header to identify compressed chunks
const COMPRESSION_MAGIC = 0x4C5A3401; // "LZ4\x01"

/**
 * Compress data if applicable
 * Returns compressed data with header if compression is beneficial,
 * otherwise returns original data
 */
export async function compressData(
    data: Uint8Array,
    mimeType: string
): Promise<{ data: Uint8Array; isCompressed: boolean }> {
    // Skip compression if disabled by device settings
    if (!shouldUseCompression()) {
        return { data, isCompressed: false };
    }

    // Skip compression for non-compressible types
    if (!isCompressibleType(mimeType)) {
        return { data, isCompressed: false };
    }

    // Skip compression for small chunks (overhead not worth it)
    if (data.byteLength < 1024) {
        return { data, isCompressed: false };
    }

    try {
        const lib = await initLz4();

        // Compress the data
        const compressed = lib.compress(data);

        // Only use compression if it actually reduces size
        if (compressed.byteLength >= data.byteLength * 0.9) {
            // Compression didn't help much, skip it
            return { data, isCompressed: false };
        }

        // Create output with header: [4B magic][4B original size][compressed data]
        const output = new Uint8Array(8 + compressed.byteLength);
        const view = new DataView(output.buffer);

        view.setUint32(0, COMPRESSION_MAGIC, false); // Magic number
        view.setUint32(4, data.byteLength, false);   // Original size
        output.set(compressed, 8);

        console.log(`[Compression] ${data.byteLength} -> ${output.byteLength} (${Math.round(output.byteLength / data.byteLength * 100)}%)`);

        return { data: output, isCompressed: true };
    } catch (err) {
        console.warn('[Compression] Failed to compress:', err);
        return { data, isCompressed: false };
    }
}

/**
 * Decompress data if it has compression header
 */
export async function decompressData(data: Uint8Array): Promise<Uint8Array> {
    // Check if data has compression header
    if (data.byteLength < 8) {
        return data;
    }

    const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
    const magic = view.getUint32(0, false);

    if (magic !== COMPRESSION_MAGIC) {
        // Not compressed, return as-is
        return data;
    }

    try {
        const lib = await initLz4();

        const originalSize = view.getUint32(4, false);
        const compressed = data.slice(8);

        // Decompress
        const decompressed = lib.decompress(compressed, originalSize);

        console.log(`[Compression] Decompressed ${data.byteLength} -> ${decompressed.byteLength}`);

        return decompressed;
    } catch (err) {
        console.error('[Compression] Failed to decompress:', err);
        // Return original data on failure
        return data;
    }
}

/**
 * Pre-load LZ4 library for faster first compression
 */
export async function preloadCompression(): Promise<void> {
    if (shouldUseCompression()) {
        try {
            await initLz4();
            console.log('[Compression] LZ4 library preloaded');
        } catch (err) {
            console.warn('[Compression] Failed to preload LZ4:', err);
        }
    }
}
