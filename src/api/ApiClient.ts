import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const ACCESS_TOKEN_KEY = 'vibrafauna_access_token_v1';

export class ApiClient {
  constructor(
    private readonly baseUrl: string,
    private readonly timeoutMs = 10000,
  ) {}

  async request<T>(
    path: string,
    options: RequestInit = {},
  ): Promise<T> {
    if (!this.baseUrl) {
      throw new Error('API base URL is not configured.');
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const token = await this.getAccessToken();
      const response = await fetch(
        `${this.baseUrl.replace(/\/$/, '')}/${path.replace(/^\//, '')}`,
        {
          ...options,
          signal: controller.signal,
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
          },
        },
      );

      if (!response.ok) {
        const body = await response.text().catch(() => '');
        throw new Error(
          `API request failed (${response.status}): ${body || response.statusText}`,
        );
      }

      if (response.status === 204) return undefined as T;
      return (await response.json()) as T;
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error(`API request timed out after ${this.timeoutMs} ms.`);
      }
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }

  async getAccessToken(): Promise<string | null> {
    if (Platform.OS === 'web') return null;
    return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  }

  async saveAccessToken(token: string): Promise<void> {
    if (Platform.OS === 'web') {
      throw new Error('Secure token storage is unavailable on web.');
    }
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token);
  }

  async clearAccessToken(): Promise<void> {
    if (Platform.OS !== 'web') {
      await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
    }
  }
}