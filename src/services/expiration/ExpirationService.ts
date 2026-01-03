import {AppDispatch} from '../../app/store';
import {removeExpiredConnections, removeExpiredFoFs} from '../../features/connections/connectionsSlice';
import {
  removeExpiredVenueCheckins,
  removeExpiredVenueRegulars,
} from '../../features/venues/venuesSlice';
import {EXPIRATION_DAYS, MS_PER_DAY} from '../../utils/date';

export class ExpirationService {
  static EXPIRATION_DAYS = EXPIRATION_DAYS;

  static calculateExpiry(syncedAt: number, days: number = EXPIRATION_DAYS): number {
    return syncedAt + days * MS_PER_DAY;
  }

  static isExpired(expiresAt: number): boolean {
    return Date.now() > expiresAt;
  }

  static daysUntilExpiry(expiresAt: number): number {
    const ms = expiresAt - Date.now();
    return Math.max(0, Math.ceil(ms / MS_PER_DAY));
  }

  static isExpiringSoon(expiresAt: number, thresholdDays: number = 7): boolean {
    return this.daysUntilExpiry(expiresAt) <= thresholdDays;
  }

  static async cleanupExpired(dispatch: AppDispatch): Promise<void> {
    const now = Date.now();
    dispatch(removeExpiredConnections(now));
    dispatch(removeExpiredFoFs(now));
    dispatch(removeExpiredVenueCheckins(now));
    dispatch(removeExpiredVenueRegulars(now));
  }
}

export default ExpirationService;
