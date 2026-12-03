import { describe, expect, it, vi } from 'vitest';
import {
  UnconfiguredDeviceRegistrationProvider,
} from '../../src/notifications/deviceRegistration';

describe('Device registration provider', () => {
  it('explicitly reports that backend registration is not configured', async () => {
    const provider = new UnconfiguredDeviceRegistrationProvider();

    const result = await provider.register({
      pushToken: 'test-token',
      platform: 'ios',
      deviceName: 'Test iPhone',
      appVersion: '1.0.0',
    });

    expect(result).toBe('not_configured');
  });

  it('does not transmit tokens to an external service', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const provider = new UnconfiguredDeviceRegistrationProvider();

    await provider.register({
      pushToken: 'test-token',
      platform: 'android',
    });

    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});
