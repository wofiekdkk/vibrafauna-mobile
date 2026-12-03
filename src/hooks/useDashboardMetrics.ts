import { useMemo } from 'react';
import { useConnectionStore, useIncidentStore, useSettingsStore } from '@/store';
import { FarmOperationalStatus, RiskLevel } from '@/types';

export function useDashboardMetrics() {
  const incidents = useIncidentStore((s) => s.incidents);
  const activities = useIncidentStore((s) => s.activities);
  const zones = useIncidentStore((s) => s.zones);

  const connectionStatus = useConnectionStore((s) => s.connectionStatus);
  const backendReachable = useConnectionStore((s) => s.backendReachable);
  const latencyMs = useConnectionStore((s) => s.latencyMs);
  const lastHeartbeatIso = useConnectionStore((s) => s.lastHeartbeatIso);
  const camerasOnline = useConnectionStore((s) => s.camerasOnline);
  const camerasTotal = useConnectionStore((s) => s.camerasTotal);
  const sensorsOnline = useConnectionStore((s) => s.sensorsOnline);
  const sensorsTotal = useConnectionStore((s) => s.sensorsTotal);
  const animalsMonitored = useConnectionStore((s) => s.animalsMonitored);
  const perimeterIntegrityPercent = useConnectionStore((s) => s.perimeterIntegrityPercent);

  const demoMode = useSettingsStore((s) => s.demoMode);
  const farmName = useSettingsStore((s) => s.farmName);

  const derived = useMemo(() => {
    const activeIncidents = incidents.filter(
      (i) => i.status === 'active' || i.status === 'investigating'
    );
    const unacknowledgedCount = activeIncidents.filter((i) => !i.acknowledged).length;
    const activeIntrusionCount = activeIncidents.filter((i) => i.status === 'active').length;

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
      currentRisk,
      farmMonitoringStatus,
      riskScore,
    };
  }, [incidents]);

  return {
    farmName,
    demoMode,
    connectionStatus,
    backendReachable,
    latencyMs,
    lastHeartbeatIso,
    camerasOnline,
    camerasTotal,
    sensorsOnline,
    sensorsTotal,
    animalsMonitored,
    perimeterIntegrityPercent,
    incidents,
    activities,
    zones,
    ...derived,
  };
}