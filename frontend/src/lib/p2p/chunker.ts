/**
 * Adaptive Chunking Logic for P2P Transfer
 * 
 * Formula: L = min(16MB, max(64KB, S/1000))
 * Where S is total file size.
 */

import { getChunkSize } from '../utils/deviceCapabilities';

export const MIN_CHUNK_SIZE = 64 * 1024;        // 64 KB
export const MAX_CHUNK_SIZE = getChunkSize();   // Adaptive (16-32 MB)
export const TARGET_CHUNK_COUNT = 1000;

/**
 * Calculates the optimal chunk size for a given file size.
 * @param totalSize Total size of the file in bytes
 * @returns Optimal chunk size in bytes
 */
export function calculateChunkSize(totalSize: number): number {
    if (totalSize === 0) return MIN_CHUNK_SIZE;

    // Calculate raw chunk size based on target count
    const rawSize = Math.floor(totalSize / TARGET_CHUNK_COUNT);

    // Clamp between min and max
    return Math.min(MAX_CHUNK_SIZE, Math.max(MIN_CHUNK_SIZE, rawSize));
}

/**
 * Calculates the total number of chunks for a file
 * @param totalSize Total file size
 * @param chunkSize Size of each chunk
 */
export function calculateTotalChunks(totalSize: number, chunkSize: number): number {
    if (totalSize === 0) return 0;
    return Math.ceil(totalSize / chunkSize);
}

export interface ChunkMetadata {
    index: number;
    offset: number;
    size: number;
    totalChunks: number;
    fileId: string; // Used to identify which file this chunk belongs to in the stream
}
