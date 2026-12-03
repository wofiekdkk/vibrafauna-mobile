import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as SecureStore from 'expo-secure-store';
import { ApiClient } from '../../src/api/ApiClient';

vi.mock('expo-secure-store', () => ({
  getItemAsync: vi.fn(),
  setItemAsync: vi.fn(),
  deleteItemAsync: vi.fn(),
}));

vi.mock('react-native', () => ({
  Platform: { OS: 'ios' },
}));

describe('ApiClient', () => {
  beforeEach(() => {
    vi.mocked(SecureStore.getItemAsync).mockResolvedValue(null);
    vi.mocked(SecureStore.setItemAsync).mockResolvedValue(undefined);
    vi.mocked(SecureStore.deleteItemAsync).mockResolvedValue(undefined);
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('rejects requests when the base URL is empty', async () => {
    const client = new ApiClient('');

    await expect(client.request('/health'))
      .rejects.toThrow('API base URL is not configured.');
  });

  it('normalizes the URL and parses JSON responses', async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify({ status: 'ok' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const client = new ApiClient('https://example.test/');
    const result = await client.request<{ status: string }>('/health');

    expect(result).toEqual({ status: 'ok' });
    expect(fetch).toHaveBeenCalledWith(
      'https://example.test/health',
      expect.objectContaining({
        headers: expect.objectContaining({
          Accept: 'application/json',
          'Content-Type': 'application/json',
        }),
      }),
    );
  });

  it('adds a bearer token when one is stored', async () => {
    vi.mocked(SecureStore.getItemAsync).mockResolvedValue('test-token');
    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const client = new ApiClient('https://example.test');
    await client.request('/private');

    expect(fetch).toHaveBeenCalledWith(
      'https://example.test/private',
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer test-token',
        }),
      }),
    );
  });

  it('allows request headers to override defaults', async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const client = new ApiClient('https://example.test');
    await client.request('/custom', {
      headers: { 'Content-Type': 'application/custom' },
    });

    expect(fetch).toHaveBeenCalledWith(
      'https://example.test/custom',
      expect.objectContaining({
        headers: expect.objectContaining({
          'Content-Type': 'application/custom',
        }),
      }),
    );
  });

  it('throws a useful error for HTTP failures', async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response('Service unavailable', {
        status: 503,
        statusText: 'Unavailable',
      }),
    );

    const client = new ApiClient('https://example.test');

    await expect(client.request('/health'))
      .rejects.toThrow('API request failed (503): Service unavailable');
  });

  it('returns undefined for HTTP 204 responses', async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(null, { status: 204 }),
    );

    const client = new ApiClient('https://example.test');

    await expect(client.request('/empty')).resolves.toBeUndefined();
  });

  it('translates aborted requests into timeout errors', async () => {
    vi.useFakeTimers();

    vi.mocked(fetch).mockImplementation((_input, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          reject(new DOMException('Aborted', 'AbortError'));
        });
      }),
    );

    const client = new ApiClient('https://example.test', 50);
    const request = client.request('/slow');

    const assertion = expect(request)
      .rejects.toThrow('API request timed out after 50 ms.');

    await vi.advanceTimersByTimeAsync(60);
    await assertion;
  });

  it('stores and retrieves an access token', async () => {
    vi.mocked(SecureStore.getItemAsync).mockResolvedValue('saved-token');

    const client = new ApiClient('https://example.test');

    await client.saveAccessToken('saved-token');

    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
      'vibrafauna_access_token_v1',
      'saved-token',
    );

    await expect(client.getAccessToken()).resolves.toBe('saved-token');
  });

  it('deletes the stored access token', async () => {
    const client = new ApiClient('https://example.test');

    await client.clearAccessToken();

    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith(
      'vibrafauna_access_token_v1',
    );
  });
});