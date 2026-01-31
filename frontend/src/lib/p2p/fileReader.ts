/**
 * File Reader Utilities for File System Access API
 */

/**
 * Reads a specific chunk from a FileSystemFileHandle
 * @param handle The file handle
 * @param offset Start byte
 * @param size Number of bytes to read
 */
export async function readChunk(
    handle: FileSystemFileHandle,
    offset: number,
    size: number
): Promise<Uint8Array> {
    const file = await handle.getFile();
    // Blob.slice returns a new Blob, then we get ArrayBuffer
    const slice = file.slice(offset, offset + size);
    return new Uint8Array(await slice.arrayBuffer());
}
