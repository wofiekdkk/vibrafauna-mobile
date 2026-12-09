import { create } from 'zustand';
import { ConnectionStatus, FarmOperationalStatus } from '@/types';

type ConnectionState = {
  connectionStatus: ConnectionStatus;
  farmMonitoringStatus: FarmOperationalStatus;
  backendReachable: boolean;
  latencyMs: number | null;
  lastHeartbeatIso: string | null;
  backendError: string | null;
  gatewayVersion: string;
  camerasOnline: number;
  camerasTotal: number;
  sensorsOnline: number;
  sensorsTotal: number;
  animalsMonitored: number;
  perimeterIntegrityPercent: number;
  setConnecting: () => void;
  setConnectionResult: (result: { connected: boolean; latencyMs?: number; error?: string | null }) => void;
  setDemoMode: () => void;
  syncWithDemoMode: (enabled: boolean) => void;
  setLiveHardwareStatus: (connected: boolean) => void;
  refreshTelemetryPulse: () => void;
  attemptLiveConnectionCheck: () => Promise<void>;
};

export const useConnectionStore = create<ConnectionState>((set) => ({
  connectionStatus: 'disconnected',
  farmMonitoringStatus: 'armed_optimal',
  backendReachable: false,
  latencyMs: null,
  lastHeartbeatIso: null,
  backendError: 'Backend has not been checked yet.',
  gatewayVersion: 'ERI Arduino Gateway',
  camerasOnline: 0,
  camerasTotal: 0,
  sensorsOnline: 0,
  sensorsTotal: 3,
  animalsMonitored: 0,
  perimeterIntegrityPercent: 0,

  setConnecting: () => set({
    connectionStatus: 'connecting',
    backendError: null,
  }),

  setConnectionResult: ({ connected, latencyMs, error }) => set({
    connectionStatus: connected ? 'connected' : 'disconnected',
    backendReachable: connected,
    latencyMs: connected ? (latencyMs ?? null) : null,
    lastHeartbeatIso: connected ? new Date().toISOString() : null,
    backendError: connected ? null : (error || 'Could not reach the backend.'),
    gatewayVersion: connected ? 'ERI Arduino Gateway' : 'ERI Gateway Offline',
  }),

  setDemoMode: () => set({
    connectionStatus: 'demo',
    backendReachable: false,
    latencyMs: null,
    lastHeartbeatIso: new Date().toISOString(),
    backendError: null,
    gatewayVersion: 'Local Demo Mode',
  }),

  syncWithDemoMode: (enabled) => {
    if (enabled) {
      set({
        connectionStatus: 'demo',
        backendReachable: false,
        latencyMs: null,
        lastHeartbeatIso: new Date().toISOString(),
        backendError: null,
        gatewayVersion: 'Local Demo Mode',
      });
    } else {
      set({
        connectionStatus: 'disconnected',
        backendReachable: false,
        latencyMs: null,
        backendError: 'Waiting for the ERI backend connection.',
        gatewayVersion: 'ERI Gateway Offline',
      });
    }
  },

  setLiveHardwareStatus: (connected) => set({
    connectionStatus: connected ? 'connected' : 'disconnected',
    backendReachable: connected,
    lastHeartbeatIso: connected ? new Date().toISOString() : null,
    backendError: connected ? null : 'ERI Gateway Offline',
    gatewayVersion: connected ? 'ERI Arduino Gateway' : 'ERI Gateway Offline',
    sensorsOnline: connected ? 3 : 0,
  }),

  refreshTelemetryPulse: () => set((state) => ({
    lastHeartbeatIso: state.backendReachable ? new Date().toISOString() : state.lastHeartbeatIso,
  })),

  attemptLiveConnectionCheck: async () => {
    set({ connectionStatus: 'connecting', backendError: null });
  },
}));
