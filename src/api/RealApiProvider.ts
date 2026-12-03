import type { ApiProvider } from './ApiProvider';
import type {
  Incident, Animal, Camera, Sensor, PushNotification,
  ApiHealth, ApiCredentials, AuthSession,
} from './models';
import { ApiClient } from './ApiClient';

export class RealApiProvider implements ApiProvider {
  readonly mode = 'real' as const;

  constructor(private readonly client: ApiClient) {}

  getIncidents(): Promise<Incident[]> {
    return this.client.request('/api/v1/incidents');
  }

  getCameras(): Promise<Camera[]> {
    return this.client.request('/api/v1/cameras');
  }

  getAnimals(): Promise<Animal[]> {
    return this.client.request('/api/v1/animals');
  }

  getSensors(): Promise<Sensor[]> {
    return this.client.request('/api/v1/sensors');
  }

  getNotifications(): Promise<PushNotification[]> {
    return this.client.request('/api/v1/notifications');
  }

  async authenticate(credentials: ApiCredentials): Promise<AuthSession> {
    const session = await this.client.request<AuthSession>(
      '/api/v1/auth/token',
      {
        method: 'POST',
        body: JSON.stringify(credentials),
      },
    );
    await this.client.saveAccessToken(session.accessToken);
    return session;
  }

  async checkHealth(): Promise<ApiHealth> {
    const started = Date.now();
    await this.client.request('/health');
    return {
      status: 'online',
      latencyMs: Date.now() - started,
      checkedAt: new Date().toISOString(),
    };
  }
}