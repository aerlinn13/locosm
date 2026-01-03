/**
 * Environment Configuration
 *
 * Centralized environment detection and configuration.
 */

// Environment detection
export const IS_DEV = __DEV__;
export const IS_PROD = !__DEV__;

// Platform detection
import {Platform} from 'react-native';
export const IS_IOS = Platform.OS === 'ios';
export const IS_ANDROID = Platform.OS === 'android';
export const PLATFORM = Platform.OS;

/**
 * Environment-specific configuration
 */
export const ENV_CONFIG = {
  // Logging
  logging: {
    enabled: IS_DEV,
    level: IS_DEV ? 'debug' : 'error',
  },

  // Development features
  dev: {
    showDevTools: IS_DEV,
    mockBluetooth: IS_DEV,
    showPerformanceMonitor: false,
  },

  // Production features
  prod: {
    enableCrashReporting: IS_PROD,
    enableAnalytics: false, // We don't use analytics
  },

  // Timeouts (can be longer in dev for debugging)
  timeouts: {
    bleConnection: IS_DEV ? 30000 : 10000,
    bleTransfer: IS_DEV ? 120000 : 60000,
    bleScan: 30000,
  },
} as const;

/**
 * Logger utility that respects environment
 */
export const Logger = {
  debug: (...args: any[]) => {
    if (ENV_CONFIG.logging.enabled) {
      console.log('[DEBUG]', ...args);
    }
  },

  info: (...args: any[]) => {
    if (ENV_CONFIG.logging.enabled) {
      console.info('[INFO]', ...args);
    }
  },

  warn: (...args: any[]) => {
    console.warn('[WARN]', ...args);
  },

  error: (...args: any[]) => {
    console.error('[ERROR]', ...args);
  },
};

export default ENV_CONFIG;
