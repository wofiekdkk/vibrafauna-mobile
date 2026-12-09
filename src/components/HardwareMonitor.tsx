import React, { useEffect } from 'react';
import { AppState } from 'react-native';
import * as Notifications from 'expo-notifications';
import { useNotificationStore, useSettingsStore } from '@/store';
import { useConnectionStore } from '@/store/useConnectionStore';
import { useHardwareTelemetryStore } from '@/store/useHardwareTelemetryStore';

type Imu = {
  online?: boolean;
  ax: number; ay: number; az: number;
  gx: number; gy: number; gz: number;
  temperature: number;
};
type SensorPayload = {
  connected?: boolean;
  sensor1?: Imu | null;
  sensor2?: Imu | null;
  vibration?: number | boolean | null;
  timestamp?: string | null;
};

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const POLL_INTERVAL_MS = 1000;
const REQUEST_TIMEOUT_MS = 3500;
const MOVEMENT_THRESHOLD_G = 0.08;

const isImu = (value: unknown): value is Imu => {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return ['ax', 'ay', 'az', 'gx', 'gy', 'gz', 'temperature']
    .every((key) => Number.isFinite(Number(v[key])));
};

const magnitudeDelta = (a: Imu, b: Imu) =>
  Math.hypot(a.ax - b.ax, a.ay - b.ay, a.az - b.az);

const classify = (delta: number, vibration: boolean) => {
  if (vibration && delta >= 0.35) return { risk: 'critical' as const, label: 'CRITICAL MOVEMENT + VIBRATION' };
  if (delta >= 0.35 || vibration) return { risk: 'high' as const, label: 'HIGH MOVEMENT' };
  if (delta >= 0.16) return { risk: 'moderate' as const, label: 'ELEVATED MOVEMENT' };
  return { risk: 'low' as const, label: 'SLIGHT MOVEMENT' };
};

async function fetchSensors(baseUrl: string): Promise<{ data: SensorPayload; latencyMs: number }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const started = Date.now();
  try {
    const response = await fetch(baseUrl + '/api/sensors', {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error('Backend returned HTTP ' + response.status);
    const data = await response.json() as SensorPayload;
    if (!data || typeof data !== 'object') throw new Error('Backend returned an invalid sensor response.');
    return { data, latencyMs: Date.now() - started };
  } finally {
    clearTimeout(timeout);
  }
}

export function HardwareMonitor() {
  const endpoint = useSettingsStore((s) => s.backendEndpoint);
  const enabled = useSettingsStore((s) => s.notificationsEnabled);
  const addAlert = useNotificationStore((s) => s.addHardwareAlert);
  const setConnecting = useConnectionStore((s) => s.setConnecting);
  const setConnectionResult = useConnectionStore((s) => s.setConnectionResult);
  const setTelemetry = useHardwareTelemetryStore((s) => s.setTelemetry);

  useEffect(() => {
    const baseUrl = endpoint.trim().replace(/\/+$/, '');
    if (!baseUrl) {
      setConnectionResult({ connected: false, error: 'Enter your laptop backend URL in Settings.' });
      setTelemetry({ connected: false, sensor1: null, sensor2: null, vibration: null, updatedAt: new Date().toISOString() });
      return;
    }

    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let inFlight = false;
    let previous: { one?: Imu; two?: Imu; vibration?: number | null } = {};
    let lastAlertAt: Record<string, number> = {};

    const notify = async (sensorId: string, delta: number, vibration: boolean, timestamp: string) => {
      const now = Date.now();
      if (now - (lastAlertAt[sensorId] ?? 0) < 5000) return;
      lastAlertAt[sensorId] = now;
      const level = classify(delta, vibration);
      const message = sensorId + ' | acceleration change ' + delta.toFixed(3) + ' g' +
        (vibration ? ' | SW-420 vibration active' : '');
      addAlert({
        id: 'ERI-' + sensorId + '-' + now,
        title: level.label,
        message,
        riskLevel: level.risk,
        timestampIso: timestamp,
      });

      if (!enabled) return;
      try {
        let permission = await Notifications.getPermissionsAsync();
        if (!permission.granted) permission = await Notifications.requestPermissionsAsync();
        if (permission.granted) {
          await Notifications.scheduleNotificationAsync({
            content: { title: level.label, body: message, sound: true, data: { sensorId } },
            trigger: null,
          });
        }
      } catch {
        // In-app alert history remains available if OS notifications are unavailable.
      }
    };

    const poll = async () => {
      if (stopped || inFlight || AppState.currentState !== 'active') return;
      inFlight = true;
      try {
        const { data, latencyMs } = await fetchSensors(baseUrl);
        if (stopped) return;

        const one = isImu(data.sensor1) && data.sensor1.online !== false ? data.sensor1 : undefined;
        const two = isImu(data.sensor2) && data.sensor2.online !== false ? data.sensor2 : undefined;
        const vibrationValue = data.vibration == null
          ? null
          : (data.vibration === true ? 1 : data.vibration === false ? 0 : Number(data.vibration));
        const connected = data.connected === true || !!one || !!two || vibrationValue !== null;
        const timestamp = data.timestamp || new Date().toISOString();

        setConnectionResult({
          connected,
          latencyMs,
          error: connected ? null : 'Backend responded, but no sensor data is available. Check Arduino connection in the backend.',
        });
        setTelemetry({
          connected,
          sensor1: one ?? null,
          sensor2: two ?? null,
          vibration: vibrationValue,
          updatedAt: timestamp,
        });

        const d1 = one && previous.one ? magnitudeDelta(one, previous.one) : 0;
        const d2 = two && previous.two ? magnitudeDelta(two, previous.two) : 0;
        const vibration = vibrationValue === 1;
        if (one && previous.one && d1 >= MOVEMENT_THRESHOLD_G) await notify('MPU6050-1', d1, vibration, timestamp);
        if (two && previous.two && d2 >= MOVEMENT_THRESHOLD_G) await notify('MPU6050-2', d2, vibration, timestamp);
        if (vibration && previous.vibration !== 1) await notify('SW-420', 0, true, timestamp);
        previous = { one, two, vibration: vibrationValue };
      } catch (error) {
        if (!stopped) {
          const message = error instanceof Error
            ? (error.name === 'AbortError' ? 'Backend request timed out. Check Wi-Fi and firewall.' : error.message)
            : 'Could not connect to the backend.';
          setConnectionResult({ connected: false, error: message });
          setTelemetry({
            connected: false,
            sensor1: null,
            sensor2: null,
            vibration: null,
            updatedAt: new Date().toISOString(),
          });
        }
      } finally {
        inFlight = false;
        if (!stopped && AppState.currentState === 'active') {
          timer = setTimeout(poll, POLL_INTERVAL_MS);
        }
      }
    };

    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        if (timer) clearTimeout(timer);
        timer = undefined;
        void poll();
      } else if (timer) {
        clearTimeout(timer);
        timer = undefined;
      }
    });

    setConnecting();
    void poll();
    return () => {
      stopped = true;
      if (timer) clearTimeout(timer);
      subscription.remove();
    };
  }, [endpoint, enabled, addAlert, setConnecting, setConnectionResult, setTelemetry]);

  return null;
}
