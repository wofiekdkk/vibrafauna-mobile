import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  RealtimeWebSocketClient,
} from '../../src/api/realtime/WebSocketClient';

const validEvent = {
  event_id: 'event-001',
  event_type: 'animal_intrusion',
  schema_version: '1.0',
  occurred_at: '2026-12-03T10:00:00.000Z',
  farm_id: 'farm-001',
  source: 'test-simulator',
  payload: { animal_id: 'animal-001' },
};

function createFakeSocket() {
  const socket = {
    readyState: 0,
    onopen: null as ((event: Event) => void) | null,
    onmessage: null as ((event: MessageEvent) => void) | null,
    onerror: null as ((event: Event) => void) | null,
    onclose: null as ((event: CloseEvent) => void) | null,
    send: vi.fn(),
    close: vi.fn(),
  } as unknown as WebSocket;

  return {
    socket,
    open() {
      (socket as unknown as { readyState: number }).readyState = 1;
      socket.onopen?.(new Event('open'));
    },
    message(data: unknown) {
      socket.onmessage?.({
        data: typeof data === 'string' ? data : JSON.stringify(data),
      } as MessageEvent);
    },
    close(code = 1006, reason = 'Connection lost') {
      (socket as unknown as { readyState: number }).readyState = 3;
      socket.onclose?.({ code, reason } as CloseEvent);
    },
  };
}

describe('RealtimeWebSocketClient', () => {
  const clients: RealtimeWebSocketClient[] = [];

  afterEach(() => {
    clients.forEach((client) => client.disconnect());
    clients.length = 0;
    vi.useRealTimers();
  });

  function makeClient(
    overrides: Partial<ConstructorParameters<typeof RealtimeWebSocketClient>[0]> = {},
  ) {
    const sockets: ReturnType<typeof createFakeSocket>[] = [];

    const client = new RealtimeWebSocketClient({
      url: 'wss://example.test/events',
      createSocket: () => {
        const fake = createFakeSocket();
        sockets.push(fake);
        return fake.socket;
      },
      reconnectBaseDelayMs: 100,
      reconnectMaxDelayMs: 400,
      maxReconnectAttempts: 2,
      heartbeatIntervalMs: 10000,
      heartbeatTimeoutMs: 30000,
      ...overrides,
    });

    clients.push(client);

    return { client, sockets };
  }

  it('rejects an invalid WebSocket URL', () => {
    const onError = vi.fn();
    const { client, sockets } = makeClient({
      url: 'https://example.test/events',
      onError,
    });

    client.connect();

    expect(client.state).toBe('error');
    expect(sockets).toHaveLength(0);
    expect(onError).toHaveBeenCalledWith(
      'WebSocket URL must use ws:// or wss://.',
    );
  });

  it('opens a socket and reports connected state', () => {
    const onStateChange = vi.fn();
    const { client, sockets } = makeClient({ onStateChange });

    client.connect();

    expect(client.state).toBe('connecting');
    expect(sockets).toHaveLength(1);

    sockets[0].open();

    expect(client.state).toBe('connected');
    expect(onStateChange).toHaveBeenCalledWith('connected');
  });

  it('does not create duplicate sockets while connecting', () => {
    const { client, sockets } = makeClient();

    client.connect();
    client.connect();

    expect(sockets).toHaveLength(1);
  });

  it('delivers valid realtime events', () => {
    const onEvent = vi.fn();
    const { client, sockets } = makeClient({ onEvent });

    client.connect();
    sockets[0].open();
    sockets[0].message(validEvent);

    expect(onEvent).toHaveBeenCalledWith(validEvent);
  });

  it('reports invalid incoming messages', () => {
    const onError = vi.fn();
    const onEvent = vi.fn();
    const { client, sockets } = makeClient({ onError, onEvent });

    client.connect();
    sockets[0].open();
    sockets[0].message({ type: 'unknown_message' });

    expect(onEvent).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledWith(
      'Ignored an unrecognized or invalid WebSocket message.',
    );
  });

  it('sends an authentication message when a token is available', async () => {
    const { client, sockets } = makeClient({
      getAccessToken: async () => 'test-access-token',
    });

    client.connect();
    sockets[0].open();

    await Promise.resolve();
    await Promise.resolve();

    expect(sockets[0].socket.send).toHaveBeenCalledWith(
      JSON.stringify({
        type: 'authenticate',
        token: 'test-access-token',
      }),
    );
  });

  it('reports successful authentication', () => {
    const onAuthentication = vi.fn();
    const { client, sockets } = makeClient({ onAuthentication });

    client.connect();
    sockets[0].open();
    sockets[0].message({ type: 'auth_success' });

    expect(client.isAuthenticated).toBe(true);
    expect(client.state).toBe('authenticated');
    expect(onAuthentication).toHaveBeenCalledWith(true);
  });

  it('reports rejected authentication', () => {
    const onError = vi.fn();
    const { client, sockets } = makeClient({ onError });

    client.connect();
    sockets[0].open();
    sockets[0].message({ type: 'auth_error' });

    expect(client.isAuthenticated).toBe(false);
    expect(onError).toHaveBeenCalledWith(
      'WebSocket authentication was rejected by the server.',
    );
  });

  it('sends heartbeat messages while connected', async () => {
    vi.useFakeTimers();

    const { client, sockets } = makeClient({
      heartbeatIntervalMs: 100,
      heartbeatTimeoutMs: 10000,
    });

    client.connect();
    sockets[0].open();

    await vi.advanceTimersByTimeAsync(110);

    expect(sockets[0].socket.send).toHaveBeenCalled();

    const sentMessages = vi.mocked(sockets[0].socket.send).mock.calls
      .map((call) => JSON.parse(String(call[0])));

    expect(sentMessages.some((message) => message.type === 'heartbeat'))
      .toBe(true);
  });

  it('disconnects intentionally without scheduling reconnection', () => {
    vi.useFakeTimers();

    const { client, sockets } = makeClient();

    client.connect();
    sockets[0].open();
    client.disconnect();

    expect(client.state).toBe('disconnected');
    expect(sockets[0].socket.close).toHaveBeenCalledWith(
      1000,
      'Client disconnected',
    );

    vi.advanceTimersByTime(1000);

    expect(sockets).toHaveLength(1);
  });

  it('reconnects after an unexpected close', () => {
    vi.useFakeTimers();

    const { client, sockets } = makeClient();

    client.connect();
    sockets[0].open();
    sockets[0].close();

    expect(client.state).toBe('reconnecting');

    vi.advanceTimersByTime(100);

    expect(sockets).toHaveLength(2);
    expect(client.state).toBe('reconnecting');
  });

  it('enforces the maximum reconnect attempts after repeated successful opens', () => {
    vi.useFakeTimers();

    const onError = vi.fn();
    const { client, sockets } = makeClient({
      maxReconnectAttempts: 1,
      onError,
    });

    client.connect();
    sockets[0].open();
    sockets[0].close();

    vi.advanceTimersByTime(100);

    expect(sockets).toHaveLength(2);

    sockets[1].open();
    sockets[1].close();

    expect(client.state).toBe('error');
    expect(onError).toHaveBeenCalledWith(
      'Maximum WebSocket reconnect attempts reached.',
    );

    vi.advanceTimersByTime(1000);
    expect(sockets).toHaveLength(2);
  });
});