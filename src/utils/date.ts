export const EXPIRATION_DAYS = 100;
export const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function calculateExpiry(syncedAt: number, days: number = EXPIRATION_DAYS): number {
  return syncedAt + days * MS_PER_DAY;
}

export function isExpired(expiresAt: number): boolean {
  return Date.now() > expiresAt;
}

export function daysUntilExpiry(expiresAt: number): number {
  const ms = expiresAt - Date.now();
  return Math.max(0, Math.ceil(ms / MS_PER_DAY));
}

export function isExpiringSoon(expiresAt: number, thresholdDays: number = 7): boolean {
  return daysUntilExpiry(expiresAt) <= thresholdDays;
}

export function daysSinceSync(syncedAt: number): number {
  const ms = Date.now() - syncedAt;
  return Math.floor(ms / MS_PER_DAY);
}

export function formatTimeAgo(timestamp: number): string {
  const days = daysSinceSync(timestamp);

  if (days === 0) {
    return 'Today';
  } else if (days === 1) {
    return 'Yesterday';
  } else if (days < 7) {
    return `${days} days ago`;
  } else if (days < 30) {
    const weeks = Math.floor(days / 7);
    return weeks === 1 ? '1 week ago' : `${weeks} weeks ago`;
  } else if (days < 365) {
    const months = Math.floor(days / 30);
    return months === 1 ? '1 month ago' : `${months} months ago`;
  } else {
    const years = Math.floor(days / 365);
    return years === 1 ? '1 year ago' : `${years} years ago`;
  }
}
