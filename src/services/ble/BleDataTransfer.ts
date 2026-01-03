import {Device, Characteristic, BleError} from 'react-native-ble-plx';
import {BLE_SERVICE_UUID, BLE_CHARACTERISTICS, BLE_CONFIG} from '../../constants/ble';
import {DataChunk, SyncPacket, SyncRequest} from '../../types';
import {chunkData, reassembleChunks, validateChecksum} from './BleProtocol';
import {generateUUID} from '../../utils/uuid';

export type TransferProgress = (progress: number, status: string) => void;

interface ChunkBuffer {
  syncId: string;
  chunks: Map<number, DataChunk>;
  totalChunks: number;
  receivedAt: number;
}

class BleDataTransfer {
  private chunkBuffers: Map<string, ChunkBuffer> = new Map();

  /**
   * Send a sync request to a connected device
   */
  async sendSyncRequest(
    device: Device,
    request: SyncRequest,
  ): Promise<boolean> {
    try {
      const data = JSON.stringify(request);
      const base64Data = this.stringToBase64(data);

      await device.writeCharacteristicWithResponseForService(
        BLE_SERVICE_UUID,
        BLE_CHARACTERISTICS.SYNC_REQUEST,
        base64Data,
      );

      console.log('Sync request sent');
      return true;
    } catch (error) {
      console.error('Failed to send sync request:', error);
      return false;
    }
  }

  /**
   * Send sync confirmation/rejection
   */
  async sendSyncConfirm(
    device: Device,
    request: SyncRequest,
  ): Promise<boolean> {
    try {
      const data = JSON.stringify(request);
      const base64Data = this.stringToBase64(data);

      await device.writeCharacteristicWithResponseForService(
        BLE_SERVICE_UUID,
        BLE_CHARACTERISTICS.SYNC_CONFIRM,
        base64Data,
      );

      console.log('Sync confirmation sent:', request.type);
      return true;
    } catch (error) {
      console.error('Failed to send sync confirmation:', error);
      return false;
    }
  }

  /**
   * Send sync packet data in chunks
   */
  async sendSyncData(
    device: Device,
    packet: SyncPacket,
    onProgress?: TransferProgress,
  ): Promise<boolean> {
    try {
      const packetJson = JSON.stringify(packet);
      const syncId = generateUUID();
      const chunks = chunkData(packetJson, syncId, BLE_CONFIG.CHUNK_SIZE_BYTES);

      console.log(`Sending ${chunks.length} chunks for sync ${syncId}`);
      onProgress?.(0, 'Starting transfer...');

      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        const chunkData = JSON.stringify(chunk);
        const base64Data = this.stringToBase64(chunkData);

        await device.writeCharacteristicWithResponseForService(
          BLE_SERVICE_UUID,
          BLE_CHARACTERISTICS.DATA_TRANSFER,
          base64Data,
        );

        const progress = ((i + 1) / chunks.length) * 100;
        onProgress?.(progress, `Sending chunk ${i + 1}/${chunks.length}`);

        // Small delay between chunks to prevent buffer overflow
        await this.delay(50);
      }

      console.log('All chunks sent successfully');
      onProgress?.(100, 'Transfer complete');
      return true;
    } catch (error) {
      console.error('Failed to send sync data:', error);
      onProgress?.(0, 'Transfer failed');
      return false;
    }
  }

  /**
   * Monitor for incoming sync request
   */
  async monitorSyncRequest(
    device: Device,
    onRequest: (request: SyncRequest) => void,
  ): Promise<() => void> {
    const subscription = device.monitorCharacteristicForService(
      BLE_SERVICE_UUID,
      BLE_CHARACTERISTICS.SYNC_REQUEST,
      (error: BleError | null, characteristic: Characteristic | null) => {
        if (error) {
          console.error('Sync request monitor error:', error);
          return;
        }

        if (characteristic?.value) {
          try {
            const data = this.base64ToString(characteristic.value);
            const request = JSON.parse(data) as SyncRequest;
            onRequest(request);
          } catch (e) {
            console.error('Failed to parse sync request:', e);
          }
        }
      },
    );

    return () => subscription.remove();
  }

  /**
   * Monitor for sync confirmation
   */
  async monitorSyncConfirm(
    device: Device,
    onConfirm: (request: SyncRequest) => void,
  ): Promise<() => void> {
    const subscription = device.monitorCharacteristicForService(
      BLE_SERVICE_UUID,
      BLE_CHARACTERISTICS.SYNC_CONFIRM,
      (error: BleError | null, characteristic: Characteristic | null) => {
        if (error) {
          console.error('Sync confirm monitor error:', error);
          return;
        }

        if (characteristic?.value) {
          try {
            const data = this.base64ToString(characteristic.value);
            const request = JSON.parse(data) as SyncRequest;
            onConfirm(request);
          } catch (e) {
            console.error('Failed to parse sync confirm:', e);
          }
        }
      },
    );

    return () => subscription.remove();
  }

  /**
   * Monitor for incoming data chunks
   */
  async monitorDataTransfer(
    device: Device,
    onComplete: (packet: SyncPacket | null) => void,
    onProgress?: TransferProgress,
  ): Promise<() => void> {
    const subscription = device.monitorCharacteristicForService(
      BLE_SERVICE_UUID,
      BLE_CHARACTERISTICS.DATA_TRANSFER,
      (error: BleError | null, characteristic: Characteristic | null) => {
        if (error) {
          console.error('Data transfer monitor error:', error);
          return;
        }

        if (characteristic?.value) {
          try {
            const data = this.base64ToString(characteristic.value);
            const chunk = JSON.parse(data) as DataChunk;

            const result = this.processIncomingChunk(chunk, onProgress);
            if (result) {
              onComplete(result);
            }
          } catch (e) {
            console.error('Failed to process incoming chunk:', e);
          }
        }
      },
    );

    return () => subscription.remove();
  }

  /**
   * Process an incoming data chunk and reassemble when complete
   */
  private processIncomingChunk(
    chunk: DataChunk,
    onProgress?: TransferProgress,
  ): SyncPacket | null {
    // Validate checksum
    if (!validateChecksum(chunk)) {
      console.error('Chunk checksum validation failed');
      return null;
    }

    // Get or create buffer for this sync
    let buffer = this.chunkBuffers.get(chunk.syncId);
    if (!buffer) {
      buffer = {
        syncId: chunk.syncId,
        chunks: new Map(),
        totalChunks: chunk.totalChunks,
        receivedAt: Date.now(),
      };
      this.chunkBuffers.set(chunk.syncId, buffer);
    }

    // Store chunk
    buffer.chunks.set(chunk.chunkIndex, chunk);

    const progress = (buffer.chunks.size / buffer.totalChunks) * 100;
    onProgress?.(progress, `Receiving chunk ${buffer.chunks.size}/${buffer.totalChunks}`);

    console.log(`Received chunk ${chunk.chunkIndex + 1}/${chunk.totalChunks}`);

    // Check if complete
    if (buffer.chunks.size === buffer.totalChunks) {
      const chunks = Array.from(buffer.chunks.values());
      const reassembled = reassembleChunks(chunks);

      // Clean up buffer
      this.chunkBuffers.delete(chunk.syncId);

      if (reassembled) {
        try {
          const packet = JSON.parse(reassembled) as SyncPacket;
          onProgress?.(100, 'Transfer complete');
          return packet;
        } catch (e) {
          console.error('Failed to parse reassembled packet:', e);
          onProgress?.(0, 'Parse error');
        }
      } else {
        onProgress?.(0, 'Reassembly failed');
      }
    }

    return null;
  }

  /**
   * Read characteristic value directly
   */
  async readCharacteristic(
    device: Device,
    characteristicUUID: string,
  ): Promise<string | null> {
    try {
      const characteristic = await device.readCharacteristicForService(
        BLE_SERVICE_UUID,
        characteristicUUID,
      );

      if (characteristic?.value) {
        return this.base64ToString(characteristic.value);
      }
      return null;
    } catch (error) {
      console.error('Failed to read characteristic:', error);
      return null;
    }
  }

  /**
   * Clean up stale buffers
   */
  cleanupStaleBuffers(): void {
    const now = Date.now();
    const staleThreshold = 60000; // 1 minute

    for (const [syncId, buffer] of this.chunkBuffers) {
      if (now - buffer.receivedAt > staleThreshold) {
        console.log('Cleaning up stale buffer:', syncId);
        this.chunkBuffers.delete(syncId);
      }
    }
  }

  // Helper methods
  private stringToBase64(str: string): string {
    // Simple base64 encoding for React Native
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
    let output = '';
    for (let block = 0, charCode, i = 0, map = chars;
      str.charAt(i | 0) || ((map = '='), i % 1);
      output += map.charAt(63 & (block >> (8 - (i % 1) * 8)))) {
      charCode = str.charCodeAt((i += 3 / 4));
      block = (block << 8) | charCode;
    }
    return output;
  }

  private base64ToString(base64: string): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
    let output = '';
    base64 = base64.replace(/=+$/, '');
    for (let bc = 0, bs = 0, buffer, i = 0;
      (buffer = base64.charAt(i++));
      ~buffer && ((bs = bc % 4 ? bs * 64 + buffer : buffer), bc++ % 4)
        ? (output += String.fromCharCode(255 & (bs >> ((-2 * bc) & 6))))
        : 0) {
      buffer = chars.indexOf(buffer);
    }
    return output;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const bleDataTransfer = new BleDataTransfer();
export default bleDataTransfer;
