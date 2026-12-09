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
  startleResponseEnabled: boolean;
  gateExitDemoArmed: boolean;
  backendEndpoint: string;
  refreshIntervalSec: number;
  unreadNotificationsCount: number;
  setDemoMode: (enabled: boolean) => void;
  toggleNotifications: () => void;
  toggleHaptics: () => void;
  toggleAutoDeterrent: () => void;
  toggleStartleResponse: () => void;
  armGateExitDemo: () => void;
  consumeGateExitDemoTrigger: () => boolean;
  setBackendEndpoint: (url: string) => void;
  clearUnreadNotifications: () => void;
  hydrateSettings: () => Promise<void>;
}

async function saveSecureSetting(payload: Partial<SettingsState>): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    const current = await SecureStore.getItemAsync(SETTINGS_STORAGE_KEY);
    const previous = current ? JSON.parse(current) as Partial<SettingsState> : {};
    await SecureStore.setItemAsync(SETTINGS_STORAGE_KEY, JSON.stringify({ ...previous, ...payload }));
  } catch {
    // Keep the current in-memory value if secure storage is unavailable.
  }
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  farmName: 'VibraFauna Field Unit',
  farmCode: 'ERI-16',
  demoMode: false,
  notificationsEnabled: true,
  hapticsEnabled: true,
  autoDeterrentArmed: false,
  startleResponseEnabled: true,
  gateExitDemoArmed: false,
  backendEndpoint: 'http://172.20.10.5:8000',
  refreshIntervalSec: 1,
  unreadNotificationsCount: 0,

  setDemoMode: (enabled: boolean) => {
    set({ demoMode: enabled });
    void saveSecureSetting({ demoMode: enabled });
  },
  toggleNotifications: () => {
    const next = !get().notificationsEnabled;
    set({ notificationsEnabled: next });
    void saveSecureSetting({ notificationsEnabled: next });
  },
  toggleHaptics: () => {
    const next = !get().hapticsEnabled;
    set({ hapticsEnabled: next });
    void saveSecureSetting({ hapticsEnabled: next });
  },
  toggleStartleResponse: () => {
    const next = !get().startleResponseEnabled;
    set({ startleResponseEnabled: next });
    void saveSecureSetting({ startleResponseEnabled: next });
  },
  armGateExitDemo: () => set({ gateExitDemoArmed: true }),
  consumeGateExitDemoTrigger: () => {
    if (!get().gateExitDemoArmed) return false;
    set({ gateExitDemoArmed: false });
    return true;
  },
  toggleAutoDeterrent: () => {
    const next = !get().autoDeterrentArmed;
    set({ autoDeterrentArmed: next });
    void saveSecureSetting({ autoDeterrentArmed: next });
  },
  setBackendEndpoint: (url: string) => {
    set({ backendEndpoint: url });
    void saveSecureSetting({ backendEndpoint: url });
  },
  clearUnreadNotifications: () => set({ unreadNotificationsCount: 0 }),
  hydrateSettings: async () => {
    if (Platform.OS === 'web') return;
    try {
      const raw = await SecureStore.getItemAsync(SETTINGS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SettingsState>;
        set({
          demoMode: parsed.demoMode ?? false,
          notificationsEnabled: parsed.notificationsEnabled ?? true,
          hapticsEnabled: parsed.hapticsEnabled ?? true,
          autoDeterrentArmed: parsed.autoDeterrentArmed ?? false,
          startleResponseEnabled: parsed.startleResponseEnabled ?? true,
          backendEndpoint: parsed.backendEndpoint ?? 'http://172.20.10.5:8000',
        });
      }
    } catch {
      // Use defaults if secure storage cannot be read.
    }
  },
}));
