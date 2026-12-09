import { create } from 'zustand';
import { ConnectionStatus, FarmOperationalStatus } from '@/types';
import { INITIAL_DASHBOARD_SNAPSHOT } from '@/data';

export interface ConnectionStoreState {
  connectionStatus: ConnectionStatus;
  farmMonitoringStatus: FarmOperationalStatus;
  backendReachable: boolean;
  latencyMs: number;
  lastHeartbeatIso: string;
  gatewayVersion: string;
  camerasOnline: number;
  camerasTotal: number;
  sensorsOnline: number;
  sensorsTotal: number;
  animalsMonitored: number;
  perimeterIntegrityPercent: number;
  syncWithDemoMode: (isDemo: boolean) => void;
  attemptLiveConnectionCheck: () => Promise<void>;
  refreshTelemetryPulse: () => void;
  setLiveHardwareStatus: (connected: boolean) => void;
}

export const useConnectionStore = create<ConnectionStoreState>((set, get) => ({
  connectionStatus: 'demo',
  farmMonitoringStatus: 'active_intrusion',
  backendReachable: false,
  latencyMs: 18,
  lastHeartbeatIso: new Date().toISOString(),
  gatewayVersion: 'VF-EdgeOS v4.2.1-sim',
  camerasOnline: INITIAL_DASHBOARD_SNAPSHOT.camerasOnline,
  camerasTotal: INITIAL_DASHBOARD_SNAPSHOT.camerasTotal,
  sensorsOnline: INITIAL_DASHBOARD_SNAPSHOT.sensorsOnline,
  sensorsTotal: INITIAL_DASHBOARD_SNAPSHOT.sensorsTotal,
  animalsMonitored: INITIAL_DASHBOARD_SNAPSHOT.animalsMonitored,
  perimeterIntegrityPercent: INITIAL_DASHBOARD_SNAPSHOT.perimeterIntegrityPercent,

  syncWithDemoMode: (isDemo: boolean) => {
    if (isDemo) {
      set({
        connectionStatus: 'demo',
        backendReachable: false,
        latencyMs: 16,
        gatewayVersion: 'VF-EdgeOS v4.2.1-sim (Demo Engine)',
        lastHeartbeatIso: new Date().toISOString(),
      });
    } else {
      set({
        connectionStatus: 'disconnected',
        backendReachable: false,
        latencyMs: 0,
        gatewayVersion: 'No Live Hardware Gateway Detected',
        lastHeartbeatIso: new Date().toISOString(),
      });
    }
  },

  attemptLiveConnectionCheck: async () => {
    set({ connectionStatus: 'connecting' });
    await new Promise((resolve) => setTimeout(resolve, 650));
    if (get().connectionStatus === 'connecting') {
      set({
        connectionStatus: 'disconnected',
        backendReachable: false,
        latencyMs: 0,
        lastHeartbeatIso: new Date().toISOString(),
      });
    }
  },

  setLiveHardwareStatus: (connected) => set({ connectionStatus: connected ? 'connected' : 'disconnected', backendReachable: connected, gatewayVersion: connected ? 'ERI Arduino Gateway' : 'ERI Gateway Offline', lastHeartbeatIso: new Date().toISOString(), sensorsOnline: connected ? 3 : 0, sensorsTotal: 3 }),

  refreshTelemetryPulse: () => {
    const jitter = Math.floor(Math.random() * 7) - 3;
    set((state) => ({
      latencyMs: state.connectionStatus === 'demo' ? Math.max(11, 18 + jitter) : 0,
      lastHeartbeatIso: new Date().toISOString(),
    }));
  },
}));