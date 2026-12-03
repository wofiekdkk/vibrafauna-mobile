import { useMemo } from 'react';

import {
  useAnimalStore,
  useCameraStore,
  useConnectionStore,
  useIncidentStore,
  useNotificationStore,
  useSensorStore,
  useSettingsStore,
} from '@/store';

import {
  FarmOperationalStatus,
  RiskLevel
} from '@/types';

export function useDashboardMetrics() {
  const incidents = useIncidentStore((s) => s.incidents);
  const activities = useIncidentStore((s) => s.activities);
  const zones = useIncidentStore((s) => s.zones);

  const animals = useAnimalStore((s) => s.animals);
  const cameras = useCameraStore((s) => s.cameras);
  const sensors = useSensorStore((s) => s.sensors);
  const notifications = useNotificationStore((s) => s.notifications);

  const connectionStatus = useConnectionStore((s) => s.connectionStatus);
  const backendReachable = useConnectionStore((s) => s.backendReachable);
  const latencyMs = useConnectionStore((s) => s.latencyMs);
  const lastHeartbeatIso = useConnectionStore((s) => s.lastHeartbeatIso);
  const perimeterIntegrityPercent = useConnectionStore((s) => s.perimeterIntegrityPercent);

  const demoMode = useSettingsStore((s) => s.demoMode);
  const farmName = useSettingsStore((s) => s.farmName);

  const derived = useMemo(() => {
    const activeIncidents = incidents.filter(
      (i) => i.status === 'active' || i.status === 'investigating'
    );

    const unacknowledgedCount = activeIncidents.filter(
      (i) => !i.acknowledged
    ).length;

    const activeIntrusionCount = incidents.filter(
      (i) => i.status === 'active'
    ).length;

    const camerasOnline = cameras.filter(
      (c) => c.status === 'online' || c.status === 'alert_locked'
    ).length;

    const camerasTotal = cameras.length;

    const sensorsOnline = sensors.filter(
      (s) => s.online
    ).length;

    const sensorsTotal = sensors.length;

    const unreadNotificationsCount = notifications.filter(
      (n) => !n.read
    ).length;

    let currentRisk: RiskLevel = 'low';

    if (activeIncidents.some((i) => i.riskLevel === 'critical')) {
      currentRisk = 'critical';
    } else if (activeIncidents.some((i) => i.riskLevel === 'high')) {
      currentRisk = 'high';
    } else if (activeIncidents.some((i) => i.riskLevel === 'elevated')) {
      currentRisk = 'elevated';
    } else if (activeIncidents.some((i) => i.riskLevel === 'moderate')) {
      currentRisk = 'moderate';
    }

    let farmMonitoringStatus: FarmOperationalStatus = 'armed_optimal';

    if (activeIntrusionCount > 0) {
      farmMonitoringStatus = 'active_intrusion';
    } else if (activeIncidents.length > 0) {
      farmMonitoringStatus = 'elevated_watch';
    }

    const riskScore =
      currentRisk === 'critical'
        ? 92
        : currentRisk === 'high'
        ? 78
        : currentRisk === 'elevated'
        ? 54
        : 18;

    return {
      activeIncidents,
      unacknowledgedCount,
      activeIntrusionCount,
      camerasOnline,
      camerasTotal,
      sensorsOnline,
      sensorsTotal,
      animalsMonitored: animals.length,
      unreadNotificationsCount,
      currentRisk,
      farmMonitoringStatus,
      riskScore,
    };
  }, [
    incidents,
    cameras,
    sensors,
    animals,
    notifications
  ]);

  return {
    farmName,
    demoMode,
    connectionStatus,
    backendReachable,
    latencyMs,
    lastHeartbeatIso,
    perimeterIntegrityPercent,
    incidents,
    activities,
    zones,
    animals,
    cameras,
    sensors,
    notifications,
    ...derived,
  };
}