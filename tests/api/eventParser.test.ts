import { describe, expect, it } from 'vitest';
import {
  parseRealtimeEvent,
  isHeartbeatAcknowledgement,
  isAuthenticationMessage,
} from '../../src/api/realtime/eventParser';

const validEvent = {
  event_id: 'event-001',
  event_type: 'animal_intrusion',
  schema_version: '1.0',
  occurred_at: '2026-12-03T10:00:00.000Z',
  farm_id: 'farm-001',
  source: 'test-simulator',
  payload: {
    animal_id: 'animal-001',
  },
};

describe('parseRealtimeEvent', () => {
  it('parses a valid object', () => {
    expect(parseRealtimeEvent(validEvent)).toEqual(validEvent);
  });

  it('parses valid JSON strings', () => {
    expect(parseRealtimeEvent(JSON.stringify(validEvent))).toEqual(validEvent);
  });

  it('rejects malformed JSON', () => {
    expect(parseRealtimeEvent('{invalid json')).toBeNull();
  });

  it('rejects null and primitive inputs', () => {
    expect(parseRealtimeEvent(null)).toBeNull();
    expect(parseRealtimeEvent(42)).toBeNull();
    expect(parseRealtimeEvent('hello')).toBeNull();
  });

  it('rejects unsupported event types', () => {
    expect(parseRealtimeEvent({
      ...validEvent,
      event_type: 'unknown_event',
    })).toBeNull();
  });

  it('rejects unsupported schema versions', () => {
    expect(parseRealtimeEvent({
      ...validEvent,
      schema_version: '2.0',
    })).toBeNull();
  });

  it('rejects invalid timestamps', () => {
    expect(parseRealtimeEvent({
      ...validEvent,
      occurred_at: 'not-a-date',
    })).toBeNull();
  });

  it('rejects missing required fields', () => {
    const incomplete = { ...validEvent };
    delete (incomplete as Partial<typeof validEvent>).farm_id;

    expect(parseRealtimeEvent(incomplete)).toBeNull();
  });
});

describe('WebSocket protocol messages', () => {
  it('recognizes heartbeat acknowledgements', () => {
    expect(isHeartbeatAcknowledgement({
      type: 'heartbeat_ack',
    })).toBe(true);
  });

  it('recognizes heartbeat acknowledgements encoded as JSON', () => {
    expect(isHeartbeatAcknowledgement(
      JSON.stringify({ type: 'heartbeat_ack' }),
    )).toBe(true);
  });

  it('recognizes successful authentication', () => {
    expect(isAuthenticationMessage({
      type: 'auth_success',
    })).toBe('success');
  });

  it('recognizes rejected authentication', () => {
    expect(isAuthenticationMessage({
      type: 'auth_error',
    })).toBe('error');
  });

  it('ignores unrelated protocol messages', () => {
    expect(isAuthenticationMessage({
      type: 'something_else',
    })).toBeNull();
  });
});
