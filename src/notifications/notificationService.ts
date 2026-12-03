import { Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import Constants from 'expo-constants';
import { useSettingsStore } from '@/store/useSettingsStore';
import {
  deviceRegistrationProvider,
  type DeviceRegistrationStatus,
} from './deviceRegistration';

export type NotificationPermissionStatus =
  | 'granted'
  | 'denied'
  | 'undetermined'
  | 'unavailable';

export interface NotificationPermissionResult {
  status: NotificationPermissionStatus;
  canAskAgain: boolean;
}

export interface PushRegistrationResult {
  status: DeviceRegistrationStatus | 'permission_denied' | 'unsupported';
  token?: string;
  message: string;
}

type NotificationSettings = ReturnType<typeof useSettingsStore.getState>;

export function shouldDeliverNotification(
  settings: NotificationSettings,
  data: Record<string, unknown>,
): boolean {
  if (!settings.notificationsEnabled) return false;

  const type = String(data.type ?? data.event_type ?? '').toLowerCase();
  const category = String(data.category ?? '').toLowerCase();

  if (type === 'local_test') return true;

  if (
    type === 'camera_status_update' ||
    category === 'camera'
  ) {
    return settings.notifyCamera;
  }

  if (
    type === 'incident_resolved' ||
    category === 'resolution'
  ) {
    return settings.notifyResolution;
  }

  const risk = String(
    data.riskLevel ?? data.risk_level ?? data.risk ?? '',
  ).toLowerCase();

  switch (risk) {
    case 'critical':
      return settings.notifyCritical;
    case 'high':
      return settings.notifyHigh;
    case 'medium':
      return settings.notifyMedium;
    case 'low':
      return settings.notifyLow;
    default:
      // Do not silently suppress unknown event formats.
      return true;
  }
}

Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    const settings = useSettingsStore.getState();
    const data = notification.request.content.data ?? {};
    const allowed = shouldDeliverNotification(settings, data);

    return {
      shouldShowAlert: allowed,
      shouldPlaySound: allowed && settings.notificationSound,
      shouldSetBadge: allowed,
      shouldShowBanner: allowed,
      shouldShowList: allowed,
    };
  },
});

export async function configureNotificationChannels(): Promise<void> {
  if (Platform.OS !== 'android') return;

  await Notifications.setNotificationChannelAsync('farm-alerts', {
    name: 'Farm alerts',
    importance: AndroidImportance.MAX,
    vibrationPattern: [0, 250, 150, 250],
    sound: 'default',
    enableVibrate: true,
  });

  await Notifications.setNotificationChannelAsync('farm-alerts-silent', {
    name: 'Farm alerts (silent)',
    importance: AndroidImportance.MAX,
    vibrationPattern: [],
    enableVibrate: false,
    sound: null,
  });
}

export async function getNotificationPermissionStatus():
Promise<NotificationPermissionResult> {
  if (Platform.OS === 'web') {
    return { status: 'unavailable', canAskAgain: false };
  }

  const permission = await Notifications.getPermissionsAsync();

  return {
    status: permission.granted
      ? 'granted'
      : permission.canAskAgain
        ? 'undetermined'
        : 'denied',
    canAskAgain: permission.canAskAgain,
  };
}

export async function requestNotificationPermission():
Promise<NotificationPermissionResult> {
  if (Platform.OS === 'web') {
    return { status: 'unavailable', canAskAgain: false };
  }

  await configureNotificationChannels();

  const existing = await Notifications.getPermissionsAsync();

  const permission = existing.granted
    ? existing
    : await Notifications.requestPermissionsAsync();

  return {
    status: permission.granted
      ? 'granted'
      : permission.canAskAgain
        ? 'undetermined'
        : 'denied',
    canAskAgain: permission.canAskAgain,
  };
}

export async function enablePushNotifications():
Promise<PushRegistrationResult> {
  const permission = await requestNotificationPermission();

  if (permission.status !== 'granted') {
    return {
      status: 'permission_denied',
      message: 'Notification permission has not been granted.',
    };
  }

  if (!Device.isDevice) {
    return {
      status: 'unsupported',
      message: 'Push-token registration requires a physical device.',
    };
  }

  const projectId =
    Constants.easConfig?.projectId ??
    Constants.expoConfig?.extra?.eas?.projectId;

  if (!projectId) {
    return {
      status: 'not_configured',
      message: 'EAS project ID is not configured. Local notifications remain available.',
    };
  }

  try {
    const tokenResult = await Notifications.getExpoPushTokenAsync({
      projectId,
    });

    const token = tokenResult.data;

    const registration = await deviceRegistrationProvider.register({
      pushToken: token,
      platform: Platform.OS === 'ios' ? 'ios' : 'android',
      deviceName: Device.deviceName ?? undefined,
      appVersion: Constants.expoConfig?.version ?? undefined,
    });

    if (registration === 'not_configured') {
      return {
        status: 'not_configured',
        token,
        message: 'Push token retrieved, but no backend registration endpoint is configured.',
      };
    }

    return {
      status: registration,
      token,
      message: registration === 'registered'
        ? 'Device registered for push notifications.'
        : 'Device registration failed.',
    };
  } catch (error) {
    return {
      status: 'failed',
      message: error instanceof Error
        ? error.message
        : 'Unable to retrieve the push token.',
    };
  }
}

export async function scheduleLocalTestNotification(
  title = 'VibraFauna local test',
  body = 'Local device notifications are working.',
  incidentId?: string,
): Promise<string> {
  await configureNotificationChannels();

  const permission = await requestNotificationPermission();

  if (permission.status !== 'granted') {
    throw new Error('Notification permission is not granted.');
  }

  const settings = useSettingsStore.getState();

  if (!settings.notificationsEnabled) {
    throw new Error('Notifications are disabled in Settings.');
  }

  return Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      ...(settings.notificationSound ? { sound: 'default' as const } : {}),
      ...(Platform.OS === 'android'
        ? {
            channelId: settings.notificationSound
              ? 'farm-alerts'
              : 'farm-alerts-silent',
          }
        : {}),
      data: {
        type: 'local_test',
        incidentId: incidentId ?? null,
      },
    },
    trigger: null,
  });
}

export function addNotificationReceivedListener(
  listener: (notification: Notifications.Notification) => void,
) {
  return Notifications.addNotificationReceivedListener(listener);
}

export function addNotificationResponseListener(
  listener: (response: Notifications.NotificationResponse) => void,
) {
  return Notifications.addNotificationResponseReceivedListener(listener);
}

export async function getLastNotificationResponse() {
  return Notifications.getLastNotificationResponseAsync();
}

export function addPushTokenRefreshListener(
  listener: (token: Notifications.DevicePushToken) => void,
) {
  return Notifications.addPushTokenListener(listener);
}