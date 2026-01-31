import xxhash from "xxhash-wasm";

let hasherInstance: Awaited<ReturnType<typeof xxhash>> | null = null;

/**
 * Initialize the WASM XXHash module.
 * Should be called during app initialization or engine startup.
 */
export async function initIntegrity() {
    if (!hasherInstance) {
        hasherInstance = await xxhash();
    }
    return hasherInstance;
}

/**
 * Computes XXHash64 for a given chunk of data (Uint8Array)
 */
export function computeChunkHash(data: Uint8Array): string {
    if (!hasherInstance) {
        throw new Error("Integrity module not initialized. Call initIntegrity() first.");
    }
    // h64 is generally faster for larger chunks (like ours > 64KB)
    return hasherInstance.h64Raw(data).toString(16);
}

/**
 * Merkle Tree Node
 */
export interface MerkleNode {
    hash: string;
    left?: MerkleNode;
    right?: MerkleNode;
}

/**
 * Computes the Merkle Root for a list of chunk hashes
 * @param chunkHashes Array of chunk hashes (hex strings)
 */
export function computeMerkleRoot(chunkHashes: string[]): string {
    if (!hasherInstance) {
        throw new Error("Integrity module not initialized");
    }

    if (chunkHashes.length === 0) return "";
    if (chunkHashes.length === 1) return chunkHashes[0];

    const nextLevel: string[] = [];

    for (let i = 0; i < chunkHashes.length; i += 2) {
        const left = chunkHashes[i];
        const right = i + 1 < chunkHashes.length ? chunkHashes[i + 1] : left; // Duplicate last if odd

        // Combine hashes: h64(left + right)
        // We need to convert hex strings back to bytes or just hash the string concatenation?
        // Ideally strict binary hashing, but for this application string concat of hexes is sufficient 
        // as long as consistent.
        // Let's use the h64 over the string "left+right" for simplicity and speed.
        const combined = left + right;
        nextLevel.push(hasherInstance.h64ToString(combined));
    }

    return computeMerkleRoot(nextLevel);
}
