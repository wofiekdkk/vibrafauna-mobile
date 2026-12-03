import { describe, expect, it, vi } from 'vitest';
import { MockApiProvider } from '../../src/api/MockApiProvider';
import { RealApiProvider } from '../../src/api/RealApiProvider';
import type { ApiClient } from '../../src/api/ApiClient';

describe('MockApiProvider', () => {
  const provider = new MockApiProvider();

  it('identifies itself as mock mode', () => {
    expect(provider.mode).toBe('mock');
  });

  it('returns arrays for all demo resources', async () => {
    const results = await Promise.all([
      provider.getIncidents(),
      provider.getCameras(),
      provider.getAnimals(),
      provider.getSensors(),
      provider.getNotifications(),
    ]);

    for (const result of results) {
      expect(Array.isArray(result)).toBe(true);
    }
  });

  it('returns offline health without claiming backend connectivity', async () => {
    const health = await provider.checkHealth();

    expect(health.status).toBe('offline');
    expect(Number.isNaN(Date.parse(health.checkedAt))).toBe(false);
  });

  it('does not allow authentication in demo mode', async () => {
    await expect(
      provider.authenticate({
        username: 'demo',
        password: 'demo',
      }),
    ).rejects.toThrow('Authentication is unavailable in offline demo mode.');
  });

  it('returns independent copies of demo data', async () => {
    const first = await provider.getIncidents();
    const second = await provider.getIncidents();

    expect(first).not.toBe(second);
  });
});

describe('RealApiProvider', () => {
  function createClient() {
    return {
      request: vi.fn(),
      saveAccessToken: vi.fn().mockResolvedValue(undefined),
    };
  }

  it('identifies itself as real mode', () => {
    const client = createClient();
    const provider = new RealApiProvider(client as unknown as ApiClient);

    expect(provider.mode).toBe('real');
  });

  it('requests incidents from the expected endpoint', async () => {
    const client = createClient();
    client.request.mockResolvedValue([]);

    const provider = new RealApiProvider(client as unknown as ApiClient);

    await provider.getIncidents();

    expect(client.request).toHaveBeenCalledWith('/api/v1/incidents');
  });

  it('requests cameras from the expected endpoint', async () => {
    const client = createClient();
    client.request.mockResolvedValue([]);

    const provider = new RealApiProvider(client as unknown as ApiClient);

    await provider.getCameras();

    expect(client.request).toHaveBeenCalledWith('/api/v1/cameras');
  });

  it('requests animals from the expected endpoint', async () => {
    const client = createClient();
    client.request.mockResolvedValue([]);

    const provider = new RealApiProvider(client as unknown as ApiClient);

    await provider.getAnimals();

    expect(client.request).toHaveBeenCalledWith('/api/v1/animals');
  });

  it('requests sensors from the expected endpoint', async () => {
    const client = createClient();
    client.request.mockResolvedValue([]);

    const provider = new RealApiProvider(client as unknown as ApiClient);

    await provider.getSensors();

    expect(client.request).toHaveBeenCalledWith('/api/v1/sensors');
  });

  it('saves the access token after authentication', async () => {
    const client = createClient();
    client.request.mockResolvedValue({
      accessToken: 'test-token',
      tokenType: 'bearer',
    });

    const provider = new RealApiProvider(client as unknown as ApiClient);

    await provider.authenticate({
      username: 'test-user',
      password: 'test-password',
    });

    expect(client.saveAccessToken).toHaveBeenCalledWith('test-token');
  });

  it('does not report healthy if the health request fails', async () => {
    const client = createClient();
    client.request.mockRejectedValue(new Error('Network unavailable'));

    const provider = new RealApiProvider(client as unknown as ApiClient);

    await expect(provider.checkHealth()).rejects.toThrow(
      'Network unavailable',
    );
  });
});
