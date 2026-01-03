export interface SocialPlatformConfig {
  name: string;
  icon: string;
  prefix: string;
  urlTemplate: string;
  color: string;
}

export const SOCIAL_PLATFORMS: Record<string, SocialPlatformConfig> = {
  instagram: {
    name: 'Instagram',
    icon: 'instagram',
    prefix: '@',
    urlTemplate: 'https://instagram.com/{handle}',
    color: '#E4405F',
  },
  telegram: {
    name: 'Telegram',
    icon: 'send',
    prefix: '@',
    urlTemplate: 'https://t.me/{handle}',
    color: '#0088cc',
  },
  twitter: {
    name: 'X (Twitter)',
    icon: 'twitter',
    prefix: '@',
    urlTemplate: 'https://x.com/{handle}',
    color: '#000000',
  },
  linkedin: {
    name: 'LinkedIn',
    icon: 'linkedin',
    prefix: '',
    urlTemplate: 'https://linkedin.com/in/{handle}',
    color: '#0A66C2',
  },
  tiktok: {
    name: 'TikTok',
    icon: 'music',
    prefix: '@',
    urlTemplate: 'https://tiktok.com/@{handle}',
    color: '#000000',
  },
  whatsapp: {
    name: 'WhatsApp',
    icon: 'message-circle',
    prefix: '+',
    urlTemplate: 'https://wa.me/{handle}',
    color: '#25D366',
  },
};

export function getSocialUrl(platform: string, handle: string): string {
  const config = SOCIAL_PLATFORMS[platform.toLowerCase()];
  if (!config) {
    return '';
  }

  const cleanHandle = handle.replace(/^[@+]/, '');
  return config.urlTemplate.replace('{handle}', cleanHandle);
}

export function formatHandle(platform: string, handle: string): string {
  const config = SOCIAL_PLATFORMS[platform.toLowerCase()];
  const cleanHandle = handle.replace(/^[@+]/, '');

  if (config) {
    return `${config.prefix}${cleanHandle}`;
  }

  return cleanHandle;
}
