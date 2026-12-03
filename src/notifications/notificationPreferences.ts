export interface NotificationPreferenceSettings {
  notificationsEnabled: boolean;
  notifyCritical: boolean;
  notifyHigh: boolean;
  notifyMedium: boolean;
  notifyLow: boolean;
  notifyCamera: boolean;
  notifyResolution: boolean;
}

export function shouldDeliverNotification(
  settings: NotificationPreferenceSettings,
  data: Record<string, unknown>,
): boolean {
  if (!settings.notificationsEnabled) return false;

  const type = String(data.type ?? data.event_type ?? '').toLowerCase();
  const category = String(data.category ?? '').toLowerCase();

  if (type === 'local_test') return true;

  if (type === 'camera_status_update' || category === 'camera') {
    return settings.notifyCamera;
  }

  if (type === 'incident_resolved' || category === 'resolution') {
    return settings.notifyResolution;
  }

  const risk = String(
    data.riskLevel ?? data.risk_level ?? data.risk ?? '',
  ).toLowerCase();

  switch (risk) {
    case 'critical':
      return settings.notifyCritical;
    case 'high':
      return settings.notifyHigh;
    case 'medium':
      return settings.notifyMedium;
    case 'low':
      return settings.notifyLow;
    default:
      return true;
  }
}
