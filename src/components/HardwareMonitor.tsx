import React, { useEffect } from 'react';
import { AppState } from 'react-native';
import * as Notifications from 'expo-notifications';
import { useNotificationStore, useSettingsStore } from '@/store';
import { useConnectionStore } from '@/store/useConnectionStore';
import { useHardwareTelemetryStore } from '@/store/useHardwareTelemetryStore';
import { useSensorPlacementStore } from '@/store/useSensorPlacementStore';

type Imu = { online?: boolean; ax: number; ay: number; az: number; gx: number; gy: number; gz: number; temperature: number };
type SensorPayload = { connected?: boolean; sensor1?: Imu; sensor2?: Imu; vibration?: number | boolean | null; timestamp?: string | null };

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true, shouldPlaySound: true, shouldSetBadge: true,
    shouldShowBanner: true, shouldShowList: true,
  }),
});

const MOVEMENT_THRESHOLD_G = 0.005;
const isImu = (value: unknown): value is Imu => {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return ['ax', 'ay', 'az', 'gx', 'gy', 'gz'].every((key) => Number.isFinite(Number(v[key])));
};
const magnitudeDelta = (a: Imu, b: Imu) => Math.hypot(a.ax-b.ax, a.ay-b.ay, a.az-b.az);
const classify = (delta: number, vibration: boolean, combined: boolean) => {
  if (delta >= 0.65 || combined) return { risk: 'critical' as const, color: 'BLACK', label: 'CRITICAL' };
  if (delta >= 0.35 || vibration) return { risk: 'high' as const, color: 'RED', label: 'HIGH' };
  if (delta >= 0.16) return { risk: 'moderate' as const, color: 'YELLOW', label: 'ELEVATED' };
  return { risk: 'low' as const, color: 'GREEN', label: 'SLIGHT MOVEMENT' };
};

export function HardwareMonitor() {
  const endpoint = useSettingsStore((s) => s.backendEndpoint);
  const enabled = useSettingsStore((s) => s.notificationsEnabled);
  const addAlert = useNotificationStore((s) => s.addHardwareAlert);
  const setConnection = useConnectionStore((s) => s.setLiveHardwareStatus);
  const setTelemetry = useHardwareTelemetryStore((s) => s.setTelemetry);
  const gateDemoArmed = useSettingsStore((s) => s.gateExitDemoArmed);
  const startleResponseEnabled = useSettingsStore((s) => s.startleResponseEnabled);
  const consumeGateTrigger = useSettingsStore((s) => s.consumeGateExitDemoTrigger);
  const addGateAlert = useNotificationStore((s) => s.addHardwareAlert);


  useEffect(() => {
    if (!endpoint) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let previous: { one?: Imu; two?: Imu; vibration?: number | null } = {};
    let lastSent: Record<string, number> = {};
    let askingPermission = false;

    const notify = async (sensorId: string, delta: number, vibration: boolean, combined: boolean, timestamp: string) => {
      const now = Date.now();
      if (now - (lastSent[sensorId] ?? 0) < 5000) return;
      lastSent[sensorId] = now;
      const level = classify(delta, vibration, combined);
      const id = 'ERI-' + sensorId + '-' + now;
      const title = level.color + ' ' + level.label;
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
        const base = endpoint.trim().replace(/\/+$/, '');
        const response = await fetch(base + '/api/sensors');
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const data = await response.json() as SensorPayload;
        if (stopped) return;
        const one = isImu(data.sensor1) && data.sensor1.online !== false ? data.sensor1 : undefined;
        const two = isImu(data.sensor2) && data.sensor2.online !== false ? data.sensor2 : undefined;
        const vibrationValue = data.vibration == null ? null : (data.vibration === true ? 1 : data.vibration === false ? 0 : Number(data.vibration));
        const connected = data.connected === true || !!one || !!two || vibrationValue !== null;
        setConnection(connected);
        setTelemetry({ connected, sensor1: one ?? null, sensor2: two ?? null, vibration: vibrationValue, updatedAt: data.timestamp ?? new Date().toISOString() });
        const d1 = one && previous.one ? magnitudeDelta(one, previous.one) : 0;
        const d2 = two && previous.two ? magnitudeDelta(two, previous.two) : 0;
        const anyMpu = d1 >= MOVEMENT_THRESHOLD_G || d2 >= MOVEMENT_THRESHOLD_G;
        const vibration = vibrationValue === 1;
        const combined = vibration && anyMpu;
        const stamp = data.timestamp || new Date().toISOString();
        if (gateDemoArmed) {
          const gatePositions = useSensorPlacementStore.getState().positions;
          const gateSensor = d1 >= MOVEMENT_THRESHOLD_G && gatePositions.mpu1.z >= 35 ? 'MPU6050-1' : d2 >= MOVEMENT_THRESHOLD_G && gatePositions.mpu2.z >= 35 ? 'MPU6050-2' : vibration && previous.vibration !== 1 && gatePositions.sw420.z >= 35 ? 'SW-420' : null;
          if (gateSensor) {
            const cowIds = ['C01', 'C02', 'C03', 'C04', 'C05', 'C06'];
            const exited = useSensorPlacementStore.getState().exitedCowIds;
            const cowId = cowIds.find((id) => !exited.includes(id));
            const trigger = consumeGateTrigger();
            if (trigger && cowId) {
              useSensorPlacementStore.getState().simulateCowExit(cowId);
              const id = 'GATE-EXIT-' + Date.now();
              const message = gateSensor + ' detected movement near the configured south-gate sensor zone. Virtual cow ' + cowId + ' was recorded as exited in the demo. This is not verification of a real cow or physical gate crossing.';
              addGateAlert({ id, title: 'SIMULATED GATE EXIT · ' + cowId, message, riskLevel: 'moderate', timestampIso: stamp });
              if (enabled && !askingPermission) {
                try {
                  const permission = await Notifications.getPermissionsAsync();
                  if (permission.granted) await Notifications.scheduleNotificationAsync({
                    content: { title: 'Simulated gate exit · ' + cowId, body: message, sound: true, data: { sensorId: gateSensor, cowId, simulated: true } },
                    trigger: null,
                  });
                } catch { /* In-app alert remains available if local delivery fails. */ }
              }
            } else if (trigger) {
              addGateAlert({ id: 'GATE-ZONE-' + Date.now(), title: 'GATE SENSOR TRIGGERED · NO VIRTUAL CATTLE REMAINING', message: 'The gate sensor zone detected movement, but all virtual cattle are already recorded as exited. Reset the demo cattle count before testing again.', riskLevel: 'low', timestampIso: stamp });
            }
          }
        }
        if (startleResponseEnabled) {
          if (one && previous.one && d1 >= MOVEMENT_THRESHOLD_G) await notify('MPU6050-1', d1, vibration, combined, stamp);
          if (two && previous.two && d2 >= MOVEMENT_THRESHOLD_G) await notify('MPU6050-2', d2, vibration, combined, stamp);
          if (vibration && previous.vibration !== 1) await notify('SW-420', 0, true, combined, stamp);
        }
        previous = { one, two, vibration: vibrationValue };
      } catch {
        if (!stopped) {
          setConnection(false);
          setTelemetry({ connected: false, sensor1: null, sensor2: null, vibration: null, updatedAt: new Date().toISOString() });
        }
      }
      if (!stopped && AppState.currentState === 'active') timer = setTimeout(poll, 500);
    };
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active' && !timer) void poll();
      if (state !== 'active' && timer) { clearTimeout(timer); timer = undefined; }
    });
    void poll();
    return () => { stopped = true; if (timer) clearTimeout(timer); subscription.remove(); };
  }, [endpoint, enabled, addAlert, addGateAlert, consumeGateTrigger, gateDemoArmed, startleResponseEnabled, setConnection, setTelemetry]);
  return null;
}
