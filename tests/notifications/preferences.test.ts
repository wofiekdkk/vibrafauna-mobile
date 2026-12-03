import { describe, expect, it } from 'vitest';
import {
  shouldDeliverNotification,
  type NotificationPreferenceSettings,
} from '../../src/notifications/notificationPreferences';

const defaultSettings: NotificationPreferenceSettings = {
  notificationsEnabled: true,
  notifyCritical: true,
  notifyHigh: true,
  notifyMedium: true,
  notifyLow: false,
  notifyCamera: true,
  notifyResolution: true,
};

describe('Notification preference filtering', () => {
  it('blocks all notifications when globally disabled', () => {
    expect(shouldDeliverNotification(
      { ...defaultSettings, notificationsEnabled: false },
      { riskLevel: 'critical' },
    )).toBe(false);
  });

  it('allows critical alerts when enabled', () => {
    expect(shouldDeliverNotification(
      defaultSettings,
      { riskLevel: 'critical' },
    )).toBe(true);
  });

  it('blocks low-risk alerts when disabled', () => {
    expect(shouldDeliverNotification(
      defaultSettings,
      { risk_level: 'low' },
    )).toBe(false);
  });

  it('allows low-risk alerts when enabled', () => {
    expect(shouldDeliverNotification(
      { ...defaultSettings, notifyLow: true },
      { risk: 'low' },
    )).toBe(true);
  });

  it('respects camera notification preference', () => {
    expect(shouldDeliverNotification(
      { ...defaultSettings, notifyCamera: false },
      { type: 'camera_status_update' },
    )).toBe(false);
  });

  it('respects camera category', () => {
    expect(shouldDeliverNotification(
      { ...defaultSettings, notifyCamera: false },
      { category: 'camera' },
    )).toBe(false);
  });

  it('respects resolution notification preference', () => {
    expect(shouldDeliverNotification(
      { ...defaultSettings, notifyResolution: false },
      { event_type: 'incident_resolved' },
    )).toBe(false);
  });

  it('allows local test notifications when globally enabled', () => {
    expect(shouldDeliverNotification(
      defaultSettings,
      { type: 'local_test' },
    )).toBe(true);
  });

  it('allows unknown event formats rather than silently suppressing them', () => {
    expect(shouldDeliverNotification(
      defaultSettings,
      { type: 'unclassified_event' },
    )).toBe(true);
  });
});
