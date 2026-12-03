import type { ApiEvent } from '../models';

const EVENT_TYPES = [
  'animal_intrusion',
  'animal_position_update',
  'risk_level_update',
  'incident_resolved',
  'camera_status_update',
  'simulator_status',
] as const;

export type RealtimeEventType = (typeof EVENT_TYPES)[number];

export function parseRealtimeEvent(raw: unknown): ApiEvent | null {
  let value: unknown = raw;

  if (typeof raw === 'string') {
    try {
      value = JSON.parse(raw);
    } catch {
      return null;
    }
  }

  if (!value || typeof value !== 'object') return null;

  const event = value as Record<string, unknown>;

  if (
    typeof event.event_id !== 'string' ||
    typeof event.event_type !== 'string' ||
    !EVENT_TYPES.includes(event.event_type as RealtimeEventType) ||
    event.schema_version !== '1.0' ||
    typeof event.occurred_at !== 'string' ||
    Number.isNaN(Date.parse(event.occurred_at)) ||
    typeof event.farm_id !== 'string' ||
    typeof event.source !== 'string' ||
    !Object.prototype.hasOwnProperty.call(event, 'payload')
  ) {
    return null;
  }

  return event as unknown as ApiEvent;
}

export function isHeartbeatAcknowledgement(raw: unknown): boolean {
  let value: unknown = raw;

  if (typeof raw === 'string') {
    try {
      value = JSON.parse(raw);
    } catch {
      return false;
    }
  }

  if (!value || typeof value !== 'object') return false;

  const message = value as Record<string, unknown>;
  return message.type === 'heartbeat_ack';
}

export function isAuthenticationMessage(
  raw: unknown,
): 'success' | 'error' | null {
  let value: unknown = raw;

  if (typeof raw === 'string') {
    try {
      value = JSON.parse(raw);
    } catch {
      return null;
    }
  }

  if (!value || typeof value !== 'object') return null;

  const message = value as Record<string, unknown>;

  if (message.type === 'auth_success') return 'success';
  if (message.type === 'auth_error') return 'error';

  return null;
}