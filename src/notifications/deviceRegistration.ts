export type DeviceRegistrationStatus =
  | 'registered'
  | 'not_configured'
  | 'failed';

export interface DeviceRegistrationPayload {
  pushToken: string;
  platform: 'ios' | 'android';
  deviceName?: string;
  appVersion?: string;
}

export interface DeviceRegistrationProvider {
  register(
    payload: DeviceRegistrationPayload,
  ): Promise<DeviceRegistrationStatus>;
}

/**
 * The mobile app does not yet have a device-registration API endpoint.
 * This provider deliberately does not send tokens anywhere.
 */
export class UnconfiguredDeviceRegistrationProvider
  implements DeviceRegistrationProvider {
  async register(
    _payload: DeviceRegistrationPayload,
  ): Promise<DeviceRegistrationStatus> {
    return 'not_configured';
  }
}

export const deviceRegistrationProvider =
  new UnconfiguredDeviceRegistrationProvider();