import { create } from 'zustand';
import { ConnectionStatus } from '@/types';

type ConnectionState = {
  connectionStatus: ConnectionStatus;
  backendReachable: boolean;
  latencyMs: number | null;
  lastHeartbeatIso: string | null;
  backendError: string | null;
  setConnecting: () => void;
  setConnectionResult: (result: { connected: boolean; latencyMs?: number; error?: string | null }) => void;
  setDemoMode: () => void;
};

export const useConnectionStore = create<ConnectionState>((set) => ({
  connectionStatus: 'disconnected',
  backendReachable: false,
  latencyMs: null,
  lastHeartbeatIso: null,
  backendError: 'Backend has not been checked yet.',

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
  }),

  setDemoMode: () => set({
    connectionStatus: 'demo',
    backendReachable: false,
    latencyMs: null,
    lastHeartbeatIso: new Date().toISOString(),
    backendError: null,
  }),
}));
