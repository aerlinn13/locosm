import {SyncPacket, DataChunk} from '../../types';
import {BLE_CONFIG} from '../../constants/ble';

// Base64 encoding/decoding for React Native
function base64Encode(str: string): string {
  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
  let output = '';
  for (
    let block = 0, charCode, i = 0, map = chars;
    str.charAt(i | 0) || ((map = '='), i % 1);
    output += map.charAt(63 & (block >> (8 - (i % 1) * 8)))
  ) {
    charCode = str.charCodeAt((i += 3 / 4));
    block = (block << 8) | charCode;
  }
  return output;
}

function base64Decode(str: string): string {
  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
  let output = '';
  str = str.replace(/=+$/, '');
  for (
    let bc = 0, bs = 0, buffer, i = 0;
    (buffer = str.charAt(i++));
    ~buffer && ((bs = bc % 4 ? bs * 64 + buffer : buffer), bc++ % 4)
      ? (output += String.fromCharCode(255 & (bs >> ((-2 * bc) & 6))))
      : 0
  ) {
    buffer = chars.indexOf(buffer);
  }
  return output;
}

export function encodeSyncPacket(packet: SyncPacket): string {
  try {
    const json = JSON.stringify(packet);
    return base64Encode(json);
  } catch (error) {
    console.error('Error encoding sync packet:', error);
    return '';
  }
}

export function decodeSyncPacket(data: string): SyncPacket | null {
  try {
    const json = base64Decode(data);
    const packet = JSON.parse(json);

    // Basic validation
    if (
      packet.version === 1 &&
      (packet.type === 'individual' || packet.type === 'venue') &&
      packet.profile &&
      typeof packet.timestamp === 'number' &&
      typeof packet.deviceId === 'string'
    ) {
      return packet;
    }

    return null;
  } catch (error) {
    console.error('Error decoding sync packet:', error);
    return null;
  }
}

export function chunkData(
  data: string,
  syncId: string,
  chunkSize: number = BLE_CONFIG.CHUNK_SIZE_BYTES,
): DataChunk[] {
  const chunks: DataChunk[] = [];
  const totalChunks = Math.ceil(data.length / chunkSize);

  for (let i = 0; i < totalChunks; i++) {
    const start = i * chunkSize;
    const end = Math.min(start + chunkSize, data.length);
    const chunkData = data.slice(start, end);

    chunks.push({
      syncId,
      chunkIndex: i,
      totalChunks,
      data: chunkData,
      checksum: simpleChecksum(chunkData),
    });
  }

  return chunks;
}

export function reassembleChunks(chunks: DataChunk[]): string | null {
  // Sort chunks by index
  const sorted = [...chunks].sort((a, b) => a.chunkIndex - b.chunkIndex);

  // Validate we have all chunks
  const totalChunks = sorted[0]?.totalChunks || 0;
  if (sorted.length !== totalChunks) {
    console.error('Missing chunks:', sorted.length, 'of', totalChunks);
    return null;
  }

  // Validate checksums and indices
  for (let i = 0; i < sorted.length; i++) {
    const chunk = sorted[i];
    if (chunk.chunkIndex !== i) {
      console.error('Chunk index mismatch:', chunk.chunkIndex, 'expected', i);
      return null;
    }
    if (simpleChecksum(chunk.data) !== chunk.checksum) {
      console.error('Checksum mismatch at chunk:', i);
      return null;
    }
  }

  // Reassemble data
  return sorted.map(c => c.data).join('');
}

function simpleChecksum(data: string): string {
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    const char = data.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return hash.toString(16);
}

export function validateChecksum(chunk: DataChunk): boolean {
  return simpleChecksum(chunk.data) === chunk.checksum;
}
