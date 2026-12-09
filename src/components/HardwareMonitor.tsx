import React, { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { useNotificationStore, useSettingsStore } from '@/store';
import { useConnectionStore } from '@/store/useConnectionStore';

type Imu = { online?: boolean; ax: number; ay: number; az: number; gx: number; gy: number; gz: number; temperature: number };
type SensorPayload = { connected?: boolean; sensor1?: Imu; sensor2?: Imu; vibration?: number; timestamp?: string };

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true, shouldPlaySound: true, shouldSetBadge: true,
    shouldShowBanner: true, shouldShowList: true,
  }),
});

const magnitudeDelta = (a: Imu, b: Imu) => Math.hypot(a.ax-b.ax, a.ay-b.ay, a.az-b.az);
const classify = (delta: number, vibration: boolean, combined: boolean) => {
  if (delta >= 0.65 || combined) return { risk: 'critical' as const, color: 'BLACK', label: 'CRITICAL' };
  if (delta >= 0.35 || vibration) return { risk: 'high' as const, color: 'RED', label: 'HIGH' };
  if (delta >= 0.16) return { risk: 'moderate' as const, color: 'YELLOW', label: 'ELEVATED' };
  return { risk: 'low' as const, color: 'GREEN', label: 'LOW' };
};

export function HardwareMonitor() {
  const endpoint = useSettingsStore((s) => s.backendEndpoint);
  const enabled = useSettingsStore((s) => s.notificationsEnabled);
  const addAlert = useNotificationStore((s) => s.addHardwareAlert);
  const setConnection = useConnectionStore((s) => s.setLiveHardwareStatus);
  useEffect(() => {
    if (!endpoint || endpoint.includes('.local:8443')) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let previous: { one?: Imu; two?: Imu; vibration?: number } = {};
    let lastSent: Record<string, number> = {};
    let lastSensorTrigger = 0;
    let askingPermission = false;

    const notify = async (sensorId: string, delta: number, vibration: boolean, combined: boolean, timestamp: string) => {
      const now = Date.now();
      if (now - (lastSent[sensorId] ?? 0) < 1200) return;
      lastSent[sensorId] = now;
      const level = classify(delta, vibration, combined);
      const id = 'ERI-' + sensorId + '-' + now;
      const title = level.color + ' ' + level.label + ' MOVEMENT';
      const details = sensorId + ' | acceleration change ' + delta.toFixed(3) + ' g' + (vibration ? ' | SW-420 vibration active' : '');
      addAlert({ id, title, message: details, riskLevel: level.risk, timestampIso: timestamp });
      if (enabled && !askingPermission) {
        try {
          let permission = await Notifications.getPermissionsAsync();
          if (!permission.granted) {
            askingPermission = true;
            permission = await Notifications.requestPermissionsAsync();
            askingPermission = false;
          }
          if (permission.granted) await Notifications.scheduleNotificationAsync({
            content: { title, body: details, sound: true, data: { sensorId, level: level.color } },
            trigger: null,
          });
        } catch { askingPermission = false; }
      }
    };

    const poll = async () => {
      try {
        const base = endpoint.replace(/\/+$/, '');
        const response = await fetch(base + '/api/sensors');
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const data = await response.json() as SensorPayload;
        if (stopped) return;
        const one = data.sensor1?.online ? data.sensor1 : undefined;
        const two = data.sensor2?.online ? data.sensor2 : undefined;
        const connected = data.connected === true && !!one && !!two;
        setConnection(connected);
        const now = Date.now();
        const vibration = Number(data.vibration) === 1;
        const d1 = one && previous.one ? magnitudeDelta(one, previous.one) : 0;
        const d2 = two && previous.two ? magnitudeDelta(two, previous.two) : 0;
        const anyMpu = d1 >= 0.08 || d2 >= 0.08;
        const combined = vibration && now - lastSensorTrigger < 2500 && anyMpu;
        const stamp = data.timestamp || new Date().toISOString();
        if (connected && one && previous.one && d1 >= 0.08) {
          await notify('MPU6050-1', d1, vibration, combined, stamp);
          lastSensorTrigger = now;
        }
        if (connected && two && previous.two && d2 >= 0.08) {
          await notify('MPU6050-2', d2, vibration, combined, stamp);
          lastSensorTrigger = now;
        }
        if (vibration && previous.vibration !== 1) {
          await notify('SW-420', 0, true, combined, stamp);
          lastSensorTrigger = now;
        }
        previous = { one, two, vibration: data.vibration };
      } catch {
        if (!stopped) setConnection(false);
      }
      if (!stopped && AppState.currentState === 'active') timer = setTimeout(poll, 500);
    };
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active' && !timer) void poll();
      if (state !== 'active' && timer) { clearTimeout(timer); timer = undefined; }
    });
    void poll();
    return () => { stopped = true; if (timer) clearTimeout(timer); subscription.remove(); };
  }, [endpoint, enabled, addAlert, setConnection]);
  return null;
}
