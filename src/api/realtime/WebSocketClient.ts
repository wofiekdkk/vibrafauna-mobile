import type { ApiEvent } from '../models';
import {
  isAuthenticationMessage,
  isHeartbeatAcknowledgement,
  parseRealtimeEvent,
} from './eventParser';

export type RealtimeConnectionState =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'authenticated'
  | 'reconnecting'
  | 'disconnected'
  | 'error';

export interface RealtimeClientOptions {
  url: string;
  getAccessToken?: () => Promise<string | null>;
  onStateChange?: (state: RealtimeConnectionState) => void;
  onEvent?: (event: ApiEvent) => void;
  onError?: (message: string) => void;
  onAuthentication?: (authenticated: boolean) => void;
  heartbeatIntervalMs?: number;
  heartbeatTimeoutMs?: number;
  reconnectBaseDelayMs?: number;
  reconnectMaxDelayMs?: number;
  maxReconnectAttempts?: number;
  createSocket?: (url: string) => WebSocket;
}

const DEFAULT_HEARTBEAT_INTERVAL = 20000;
const DEFAULT_HEARTBEAT_TIMEOUT = 45000;
const DEFAULT_RECONNECT_BASE = 1000;
const DEFAULT_RECONNECT_MAX = 30000;
const DEFAULT_MAX_RECONNECTS = 10;

function validateWebSocketUrl(url: string): string | null {
  if (!url.trim()) return 'WebSocket URL is empty.';

  try {
    const parsed = new URL(url);

    if (parsed.protocol !== 'ws:' && parsed.protocol !== 'wss:') {
      return 'WebSocket URL must use ws:// or wss://.';
    }

    if (!parsed.hostname) return 'WebSocket URL has no hostname.';

    return null;
  } catch {
    return 'The configured WebSocket URL is invalid.';
  }
}

export class RealtimeWebSocketClient {
  private socket: WebSocket | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private watchdogTimer: ReturnType<typeof setInterval> | null = null;

  private intentionallyClosed = false;
  private reconnectAttempts = 0;
  private lastMessageAt = 0;
  private currentState: RealtimeConnectionState = 'idle';
  private authenticated = false;

  private readonly options: RealtimeClientOptions;

  constructor(options: RealtimeClientOptions) {
    this.options = options;
  }

  get state(): RealtimeConnectionState {
    return this.currentState;
  }

  get isAuthenticated(): boolean {
    return this.authenticated;
  }

  connect(): void {
    if (
      this.socket &&
      (this.socket.readyState === 0 || this.socket.readyState === 1)
    ) {
      return;
    }

    const validationError = validateWebSocketUrl(this.options.url);

    if (validationError) {
      this.setState('error');
      this.reportError(validationError);
      return;
    }

    this.intentionallyClosed = false;
    this.openSocket();
  }

  disconnect(): void {
    this.intentionallyClosed = true;
    this.clearTimers();
    this.authenticated = false;
    this.options.onAuthentication?.(false);

    if (this.socket) {
      const currentSocket = this.socket;
      this.socket = null;

      if (currentSocket.readyState === 0 || currentSocket.readyState === 1) {
        currentSocket.close(1000, 'Client disconnected');
      }
    }

    this.setState('disconnected');
  }

  private openSocket(): void {
    if (this.intentionallyClosed) return;

    this.clearReconnectTimer();
    this.setState(
      this.reconnectAttempts > 0 ? 'reconnecting' : 'connecting',
    );

    let socket: WebSocket;

    try {
      const factory =
        this.options.createSocket ?? ((url: string) => new WebSocket(url));

      socket = factory(this.options.url);
      this.socket = socket;
    } catch (error) {
      this.handleConnectionFailure(error);
      return;
    }

    socket.onopen = () => {
      if (this.socket !== socket) return;

      this.reconnectAttempts = 0;
      this.lastMessageAt = Date.now();
      this.setState('connected');
      this.startHeartbeat();

      void this.authenticateSocket(socket);
    };

    socket.onmessage = (message: MessageEvent) => {
      if (this.socket !== socket) return;

      this.lastMessageAt = Date.now();
      this.handleMessage(message.data);
    };

    socket.onerror = () => {
      if (this.socket !== socket) return;
      this.reportError('WebSocket transport error.');
    };

    socket.onclose = (event: CloseEvent) => {
      if (this.socket !== socket) return;

      this.socket = null;
      this.stopHeartbeat();
      this.authenticated = false;
      this.options.onAuthentication?.(false);

      if (this.intentionallyClosed) {
        this.setState('disconnected');
        return;
      }

      const reason = event.reason
        ? `WebSocket closed: ${event.reason}`
        : `WebSocket closed (code ${event.code}).`;

      this.reportError(reason);
      this.scheduleReconnect();
    };
  }

  private async authenticateSocket(socket: WebSocket): Promise<void> {
    if (!this.options.getAccessToken) return;

    try {
      const token = await this.options.getAccessToken();

      if (this.socket !== socket || socket.readyState !== 1) return;

      if (!token) {
        this.reportError(
          'WebSocket connected, but no access token is available. Authentication was not completed.',
        );
        return;
      }

      socket.send(JSON.stringify({
        type: 'authenticate',
        token,
      }));
    } catch {
      this.reportError('Unable to retrieve the stored access token.');
    }
  }

  private handleMessage(raw: unknown): void {
    const authResult = isAuthenticationMessage(raw);

    if (authResult === 'success') {
      this.authenticated = true;
      this.options.onAuthentication?.(true);
      this.setState('authenticated');
      return;
    }

    if (authResult === 'error') {
      this.authenticated = false;
      this.options.onAuthentication?.(false);
      this.reportError('WebSocket authentication was rejected by the server.');
      return;
    }

    if (isHeartbeatAcknowledgement(raw)) return;

    const event = parseRealtimeEvent(raw);

    if (event) {
      this.options.onEvent?.(event);
      return;
    }

    this.reportError('Ignored an unrecognized or invalid WebSocket message.');
  }

  private startHeartbeat(): void {
    this.stopHeartbeat();

    const interval =
      this.options.heartbeatIntervalMs ?? DEFAULT_HEARTBEAT_INTERVAL;

    const timeout =
      this.options.heartbeatTimeoutMs ?? DEFAULT_HEARTBEAT_TIMEOUT;

    this.heartbeatTimer = setInterval(() => {
      const socket = this.socket;

      if (!socket || socket.readyState !== 1) return;

      try {
        socket.send(JSON.stringify({
          type: 'heartbeat',
          timestamp: new Date().toISOString(),
        }));
      } catch {
        this.reportError('Unable to send WebSocket heartbeat.');
      }
    }, interval);

    this.watchdogTimer = setInterval(() => {
      const socket = this.socket;

      if (!socket || socket.readyState !== 1) return;

      if (Date.now() - this.lastMessageAt > timeout) {
        this.reportError('WebSocket heartbeat timed out.');
        socket.close(4000, 'Heartbeat timeout');
      }
    }, Math.min(5000, interval));
  }

  private stopHeartbeat(): void {
    if (this.heartbeatTimer) clearInterval(this.heartbeatTimer);
    if (this.watchdogTimer) clearInterval(this.watchdogTimer);

    this.heartbeatTimer = null;
    this.watchdogTimer = null;
  }

  private scheduleReconnect(): void {
    if (this.intentionallyClosed) return;

    const maximum =
      this.options.maxReconnectAttempts ?? DEFAULT_MAX_RECONNECTS;

    if (this.reconnectAttempts >= maximum) {
      this.setState('error');
      this.reportError('Maximum WebSocket reconnect attempts reached.');
      return;
    }

    const base =
      this.options.reconnectBaseDelayMs ?? DEFAULT_RECONNECT_BASE;

    const cap =
      this.options.reconnectMaxDelayMs ?? DEFAULT_RECONNECT_MAX;

    const delay = Math.min(
      base * Math.pow(2, this.reconnectAttempts),
      cap,
    );

    this.reconnectAttempts += 1;
    this.setState('reconnecting');

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.openSocket();
    }, delay);
  }

  private handleConnectionFailure(error: unknown): void {
    const message = error instanceof Error
      ? error.message
      : 'Unable to create WebSocket connection.';

    this.reportError(message);
    this.scheduleReconnect();
  }

  private setState(state: RealtimeConnectionState): void {
    this.currentState = state;
    this.options.onStateChange?.(state);
  }

  private reportError(message: string): void {
    this.options.onError?.(message);
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
  }

  private clearTimers(): void {
    this.clearReconnectTimer();
    this.stopHeartbeat();
  }
}