import { create } from 'zustand';
import type { ConnectionStatus, FarmOperationalStatus } from '@/types';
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
  attemptLiveConnectionCheck: (url?: string, timeoutMs?: number) => Promise<void>;
  refreshTelemetryPulse: () => void;
}

export const useConnectionStore = create<ConnectionStoreState>((set) => ({
  connectionStatus: 'demo',
  farmMonitoringStatus: 'active_intrusion',
  backendReachable: false,
  latencyMs: 0,
  lastHeartbeatIso: '',
  gatewayVersion: 'DEMO MODE — BACKEND NOT CONNECTED',
  camerasOnline: INITIAL_DASHBOARD_SNAPSHOT.camerasOnline,
  camerasTotal: INITIAL_DASHBOARD_SNAPSHOT.camerasTotal,
  sensorsOnline: INITIAL_DASHBOARD_SNAPSHOT.sensorsOnline,
  sensorsTotal: INITIAL_DASHBOARD_SNAPSHOT.sensorsTotal,
  animalsMonitored: INITIAL_DASHBOARD_SNAPSHOT.animalsMonitored,
  perimeterIntegrityPercent: INITIAL_DASHBOARD_SNAPSHOT.perimeterIntegrityPercent,

  syncWithDemoMode: (isDemo) => {
    set(isDemo
      ? {
          connectionStatus: 'demo',
          backendReachable: false,
          latencyMs: 0,
          gatewayVersion: 'DEMO MODE — BACKEND NOT CONNECTED',
          lastHeartbeatIso: '',
        }
      : {
          connectionStatus: 'disconnected',
          backendReachable: false,
          latencyMs: 0,
          gatewayVersion: 'No verified backend connection',
          lastHeartbeatIso: '',
        });
  },

  attemptLiveConnectionCheck: async (url, timeoutMs = 10000) => {
    if (!url?.trim()) {
      set({
        connectionStatus: 'disconnected',
        backendReachable: false,
        latencyMs: 0,
        gatewayVersion: 'No backend URL configured',
        lastHeartbeatIso: '',
      });
      throw new Error('Enter a backend URL before testing the connection.');
    }

    const normalizedUrl = url.trim().replace(/\/+$/, '');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    const startedAt = Date.now();

    set({
      connectionStatus: 'connecting',
      backendReachable: false,
      latencyMs: 0,
      gatewayVersion: 'Testing configured backend…',
      lastHeartbeatIso: '',
    });

    try {
      const response = await fetch(`${normalizedUrl}/health`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`Backend health check returned HTTP ${response.status}.`);
      }

      const elapsed = Date.now() - startedAt;
      let version = 'Backend health check passed';

      try {
        const body = await response.json() as { version?: string; status?: string };
        if (body.version) version = `Backend ${body.version}`;
        else if (body.status) version = `Backend status: ${body.status}`;
      } catch {
        // A successful non-JSON health response is still a successful health check.
      }

      set({
        connectionStatus: 'connected',
        backendReachable: true,
        latencyMs: elapsed,
        gatewayVersion: version,
        lastHeartbeatIso: new Date().toISOString(),
      });
    } catch (error) {
      const message = error instanceof Error
        ? error.name === 'AbortError'
          ? `Connection test timed out after ${timeoutMs} ms.`
          : error.message
        : 'Unable to reach the configured backend.';

      set({
        connectionStatus: 'disconnected',
        backendReachable: false,
        latencyMs: 0,
        gatewayVersion: message,
        lastHeartbeatIso: '',
      });
      throw new Error(message);
    } finally {
      clearTimeout(timeout);
    }
  },

  refreshTelemetryPulse: () => {
    // No synthetic heartbeat or latency: only a successful backend check updates these.
  },
}));