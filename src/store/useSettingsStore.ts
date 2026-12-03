import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const SETTINGS_STORAGE_KEY = 'vibrafauna_settings_v2';

export type ConnectionMode = 'auto' | 'local' | 'remote';

export interface NotificationPreferences {
  notifyCritical: boolean;
  notifyHigh: boolean;
  notifyMedium: boolean;
  notifyLow: boolean;
  notifyCamera: boolean;
  notifyResolution: boolean;
  notificationSound: boolean;
  notificationHaptics: boolean;
}

export type NotificationPreferenceKey = keyof NotificationPreferences;

export interface SettingsState extends NotificationPreferences {
  farmName: string;
  farmCode: string;
  demoMode: boolean;
  notificationsEnabled: boolean;
  hapticsEnabled: boolean;
  autoDeterrentArmed: boolean;
  backendEndpoint: string;
  localBackendUrl: string;
  remoteBackendUrl: string;
  websocketUrl: string;
  connectionMode: ConnectionMode;
  connectionTimeoutMs: number;
  refreshIntervalSec: number;
  unreadNotificationsCount: number;

  setDemoMode: (enabled: boolean) => void;
  toggleNotifications: () => void;
  toggleHaptics: () => void;
  toggleAutoDeterrent: () => void;
  setNotificationPreference: (
    key: NotificationPreferenceKey,
    enabled: boolean,
  ) => void;
  setBackendEndpoint: (url: string) => void;
  setLocalBackendUrl: (url: string) => void;
  setRemoteBackendUrl: (url: string) => void;
  setWebsocketUrl: (url: string) => void;
  setConnectionMode: (mode: ConnectionMode) => void;
  setConnectionTimeoutMs: (timeout: number) => void;
  saveConnectionConfig: () => Promise<void>;
  resetConnectionConfig: () => Promise<void>;
  clearUnreadNotifications: () => void;
  hydrateSettings: () => Promise<void>;
}

interface PersistedSettings extends NotificationPreferences {
  demoMode: boolean;
  notificationsEnabled: boolean;
  hapticsEnabled: boolean;
  autoDeterrentArmed: boolean;
  localBackendUrl: string;
  remoteBackendUrl: string;
  websocketUrl: string;
  connectionMode: ConnectionMode;
  connectionTimeoutMs: number;
}

const DEFAULT_LOCAL_URL = '';
const DEFAULT_REMOTE_URL = '';
const DEFAULT_WEBSOCKET_URL = '';

const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  notifyCritical: true,
  notifyHigh: true,
  notifyMedium: true,
  notifyLow: false,
  notifyCamera: true,
  notifyResolution: true,
  notificationSound: true,
  notificationHaptics: true,
};

function getPersistedSettings(state: SettingsState): PersistedSettings {
  return {
    demoMode: state.demoMode,
    notificationsEnabled: state.notificationsEnabled,
    hapticsEnabled: state.hapticsEnabled,
    autoDeterrentArmed: state.autoDeterrentArmed,
    localBackendUrl: state.localBackendUrl,
    remoteBackendUrl: state.remoteBackendUrl,
    websocketUrl: state.websocketUrl,
    connectionMode: state.connectionMode,
    connectionTimeoutMs: state.connectionTimeoutMs,
    notifyCritical: state.notifyCritical,
    notifyHigh: state.notifyHigh,
    notifyMedium: state.notifyMedium,
    notifyLow: state.notifyLow,
    notifyCamera: state.notifyCamera,
    notifyResolution: state.notifyResolution,
    notificationSound: state.notificationSound,
    notificationHaptics: state.notificationHaptics,
  };
}

async function persistSettings(state: SettingsState): Promise<void> {
  if (Platform.OS === 'web') return;

  try {
    await SecureStore.setItemAsync(
      SETTINGS_STORAGE_KEY,
      JSON.stringify(getPersistedSettings(state)),
    );
  } catch (error) {
    console.warn('Unable to persist VibraFauna settings securely.', error);
  }
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  farmName: 'Green Valley Farm',
  farmCode: 'GVF-SONOMA-01',
  demoMode: true,
  notificationsEnabled: true,
  hapticsEnabled: true,
  autoDeterrentArmed: true,
  backendEndpoint: '',
  localBackendUrl: DEFAULT_LOCAL_URL,
  remoteBackendUrl: DEFAULT_REMOTE_URL,
  websocketUrl: DEFAULT_WEBSOCKET_URL,
  connectionMode: 'auto',
  connectionTimeoutMs: 10000,
  refreshIntervalSec: 5,
  unreadNotificationsCount: 3,

  ...DEFAULT_NOTIFICATION_PREFERENCES,

  setDemoMode: (enabled) => {
    set({ demoMode: enabled });
    void persistSettings(get());
  },

  toggleNotifications: () => {
    set((state) => ({ notificationsEnabled: !state.notificationsEnabled }));
    void persistSettings(get());
  },

  toggleHaptics: () => {
    set((state) => ({ hapticsEnabled: !state.hapticsEnabled }));
    void persistSettings(get());
  },

  toggleAutoDeterrent: () => {
    set((state) => ({ autoDeterrentArmed: !state.autoDeterrentArmed }));
    void persistSettings(get());
  },

  setNotificationPreference: (key, enabled) => {
    set({ [key]: enabled } as Pick<SettingsState, NotificationPreferenceKey>);
    void persistSettings(get());
  },

  setBackendEndpoint: (url) => {
    set({ backendEndpoint: url, websocketUrl: url });
    void persistSettings(get());
  },

  setLocalBackendUrl: (url) => set({ localBackendUrl: url }),
  setRemoteBackendUrl: (url) => set({ remoteBackendUrl: url }),
  setWebsocketUrl: (url) => set({ websocketUrl: url }),
  setConnectionMode: (mode) => set({ connectionMode: mode }),

  setConnectionTimeoutMs: (timeout) => {
    set({ connectionTimeoutMs: Math.min(60000, Math.max(2000, timeout)) });
  },

  saveConnectionConfig: async () => {
    await persistSettings(get());
  },

  resetConnectionConfig: async () => {
    set({
      connectionMode: 'auto',
      localBackendUrl: DEFAULT_LOCAL_URL,
      remoteBackendUrl: DEFAULT_REMOTE_URL,
      websocketUrl: DEFAULT_WEBSOCKET_URL,
      backendEndpoint: '',
      connectionTimeoutMs: 10000,
      demoMode: true,
    });
    await persistSettings(get());
  },

  clearUnreadNotifications: () => set({ unreadNotificationsCount: 0 }),

  hydrateSettings: async () => {
    if (Platform.OS === 'web') return;

    try {
      const raw = await SecureStore.getItemAsync(SETTINGS_STORAGE_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw) as Partial<PersistedSettings>;

      set({
        demoMode: parsed.demoMode ?? true,
        notificationsEnabled: parsed.notificationsEnabled ?? true,
        hapticsEnabled: parsed.hapticsEnabled ?? true,
        autoDeterrentArmed: parsed.autoDeterrentArmed ?? true,
        localBackendUrl: parsed.localBackendUrl ?? DEFAULT_LOCAL_URL,
        remoteBackendUrl: parsed.remoteBackendUrl ?? DEFAULT_REMOTE_URL,
        websocketUrl: parsed.websocketUrl ?? DEFAULT_WEBSOCKET_URL,
        connectionMode: parsed.connectionMode ?? 'auto',
        connectionTimeoutMs: parsed.connectionTimeoutMs ?? 10000,
        backendEndpoint:
          parsed.connectionMode === 'local'
            ? parsed.localBackendUrl ?? ''
            : parsed.connectionMode === 'remote'
              ? parsed.remoteBackendUrl ?? ''
              : parsed.localBackendUrl || parsed.remoteBackendUrl || '',
        notifyCritical: parsed.notifyCritical ?? true,
        notifyHigh: parsed.notifyHigh ?? true,
        notifyMedium: parsed.notifyMedium ?? true,
        notifyLow: parsed.notifyLow ?? false,
        notifyCamera: parsed.notifyCamera ?? true,
        notifyResolution: parsed.notifyResolution ?? true,
        notificationSound: parsed.notificationSound ?? true,
        notificationHaptics: parsed.notificationHaptics ?? true,
      });
    } catch (error) {
      console.warn('Unable to restore VibraFauna settings.', error);
    }
  },
}));