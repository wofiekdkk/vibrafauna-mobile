import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const SETTINGS_STORAGE_KEY = 'vibrafauna_settings_v1';

export interface SettingsState {
  farmName: string;
  farmCode: string;
  demoMode: boolean;
  notificationsEnabled: boolean;
  hapticsEnabled: boolean;
  autoDeterrentArmed: boolean;
  backendEndpoint: string;
  refreshIntervalSec: number;
  unreadNotificationsCount: number;
  setDemoMode: (enabled: boolean) => void;
  toggleNotifications: () => void;
  toggleHaptics: () => void;
  toggleAutoDeterrent: () => void;
  setBackendEndpoint: (url: string) => void;
  clearUnreadNotifications: () => void;
  hydrateSettings: () => Promise<void>;
}

async function saveSecureSetting(payload: Partial<SettingsState>): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    await SecureStore.setItemAsync(SETTINGS_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Non-blocking fallback
  }
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  farmName: 'Green Valley Farm',
  farmCode: 'GVF-SONOMA-01',
  demoMode: true,
  notificationsEnabled: true,
  hapticsEnabled: true,
  autoDeterrentArmed: true,
  backendEndpoint: 'wss://telemetry.vibrafauna.local:8443/v1/stream',
  refreshIntervalSec: 5,
  unreadNotificationsCount: 3,

  setDemoMode: (enabled: boolean) => {
    set({ demoMode: enabled });
    saveSecureSetting({ demoMode: enabled, backendEndpoint: get().backendEndpoint });
  },

  toggleNotifications: () => {
    const next = !get().notificationsEnabled;
    set({ notificationsEnabled: next });
    saveSecureSetting({ demoMode: get().demoMode, notificationsEnabled: next });
  },

  toggleHaptics: () => {
    set({ hapticsEnabled: !get().hapticsEnabled });
  },

  toggleAutoDeterrent: () => {
    set({ autoDeterrentArmed: !get().autoDeterrentArmed });
  },

  setBackendEndpoint: (url: string) => {
    set({ backendEndpoint: url });
    saveSecureSetting({ demoMode: get().demoMode, backendEndpoint: url });
  },

  clearUnreadNotifications: () => {
    set({ unreadNotificationsCount: 0 });
  },

  hydrateSettings: async () => {
    if (Platform.OS === 'web') return;
    try {
      const raw = await SecureStore.getItemAsync(SETTINGS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SettingsState>;
        set({
          demoMode: parsed.demoMode ?? true,
          notificationsEnabled: parsed.notificationsEnabled ?? true,
          backendEndpoint:
            parsed.backendEndpoint ?? 'wss://telemetry.vibrafauna.local:8443/v1/stream',
        });
      }
    } catch {
      // Keep default state
    }
  },
}));