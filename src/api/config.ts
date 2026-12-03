export type ApiMode = 'mock' | 'real';

export interface ApiRuntimeConfig {
  mode: ApiMode;
  baseUrl: string;
  timeoutMs: number;
}

const configuredMode = process.env.EXPO_PUBLIC_API_MODE;

export const API_CONFIG: ApiRuntimeConfig = {
  mode: configuredMode === 'real' ? 'real' : 'mock',
  baseUrl: process.env.EXPO_PUBLIC_API_URL ?? '',
  timeoutMs: 10000,
};

export function validateRealApiConfig(config = API_CONFIG): string | null {
  if (config.mode !== 'real') return null;
  if (!config.baseUrl.trim()) return 'Real API mode requires an API URL.';
  try {
    const url = new URL(config.baseUrl);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') {
      return 'API URL must use HTTP or HTTPS.';
    }
  } catch {
    return 'The configured API URL is invalid.';
  }
  return null;
}