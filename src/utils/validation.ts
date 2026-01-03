import {Profile, SyncPacket} from '../types';

export function isValidProfile(profile: unknown): profile is Profile {
  if (!profile || typeof profile !== 'object') {
    return false;
  }

  const p = profile as Record<string, unknown>;

  return (
    typeof p.id === 'string' &&
    p.id.length > 0 &&
    (p.type === 'individual' || p.type === 'venue') &&
    typeof p.displayName === 'string' &&
    p.displayName.length > 0 &&
    Array.isArray(p.socialHandles) &&
    typeof p.createdAt === 'number' &&
    typeof p.settings === 'object' &&
    p.settings !== null
  );
}

export function isValidSyncPacket(packet: unknown): packet is SyncPacket {
  if (!packet || typeof packet !== 'object') {
    return false;
  }

  const p = packet as Record<string, unknown>;

  return (
    p.version === 1 &&
    (p.type === 'individual' || p.type === 'venue') &&
    isValidProfile(p.profile) &&
    typeof p.timestamp === 'number' &&
    typeof p.deviceId === 'string'
  );
}

export function validateDisplayName(name: string): string | null {
  const trimmed = name.trim();

  if (trimmed.length === 0) {
    return 'Name is required';
  }

  if (trimmed.length < 2) {
    return 'Name must be at least 2 characters';
  }

  if (trimmed.length > 50) {
    return 'Name must be 50 characters or less';
  }

  return null;
}

export function validateSocialHandle(handle: string): string | null {
  const trimmed = handle.trim();

  if (trimmed.length === 0) {
    return 'Handle is required';
  }

  if (trimmed.length > 100) {
    return 'Handle must be 100 characters or less';
  }

  return null;
}
