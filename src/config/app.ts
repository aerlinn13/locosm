/**
 * App Configuration
 *
 * Central configuration for the Locosm app.
 * Version numbers should match iOS/Android native configs.
 */

export const APP_CONFIG = {
  // App Identity
  name: 'Locosm',
  displayName: 'Locosm',
  bundleId: {
    ios: 'com.locosm.app',
    android: 'com.locosm',
  },

  // Version Info
  version: '1.0.0',
  buildNumber: 1,

  // Feature Flags
  features: {
    // Enable real BLE (set to true for production)
    realBluetooth: __DEV__ ? false : true,

    // Enable developer tools in settings
    devTools: __DEV__,

    // Enable analytics (placeholder for future)
    analytics: false,

    // Enable crash reporting (placeholder for future)
    crashReporting: !__DEV__,
  },

  // Data Configuration
  data: {
    // Days until synced data expires
    expirationDays: 100,

    // Days before expiration to show warning
    expirationWarningDays: 14,

    // Maximum connections to store
    maxConnections: 1000,

    // Maximum friends-of-friends per connection
    maxFoFPerConnection: 50,
  },

  // BLE Configuration
  ble: {
    // Scan timeout in milliseconds
    scanTimeoutMs: 30000,

    // Connection timeout in milliseconds
    connectionTimeoutMs: 10000,

    // Data transfer timeout in milliseconds
    transferTimeoutMs: 60000,

    // Chunk size for data transfer
    chunkSizeBytes: 400,
  },

  // Links
  links: {
    privacy: 'https://locosm.app/privacy',
    terms: 'https://locosm.app/terms',
    support: 'https://locosm.app/support',
    website: 'https://locosm.app',
  },

  // Social Platforms Configuration
  socialPlatforms: [
    {id: 'instagram', name: 'Instagram', prefix: '@', urlPrefix: 'https://instagram.com/'},
    {id: 'twitter', name: 'X (Twitter)', prefix: '@', urlPrefix: 'https://x.com/'},
    {id: 'linkedin', name: 'LinkedIn', prefix: '', urlPrefix: 'https://linkedin.com/in/'},
    {id: 'tiktok', name: 'TikTok', prefix: '@', urlPrefix: 'https://tiktok.com/@'},
    {id: 'snapchat', name: 'Snapchat', prefix: '', urlPrefix: 'https://snapchat.com/add/'},
    {id: 'phone', name: 'Phone', prefix: '', urlPrefix: 'tel:'},
    {id: 'email', name: 'Email', prefix: '', urlPrefix: 'mailto:'},
    {id: 'website', name: 'Website', prefix: '', urlPrefix: ''},
  ] as const,
} as const;

// Type for social platform IDs
export type SocialPlatformId = typeof APP_CONFIG.socialPlatforms[number]['id'];

// Helper to get platform config by ID
export function getSocialPlatform(id: string) {
  return APP_CONFIG.socialPlatforms.find(p => p.id === id);
}

export default APP_CONFIG;
