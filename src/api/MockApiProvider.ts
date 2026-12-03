import type { ApiProvider } from './ApiProvider';
import type {
  Incident, Animal, Camera, Sensor, PushNotification,
  ApiHealth, ApiCredentials, AuthSession,
} from './models';
import {
  INITIAL_MOCK_INCIDENTS,
  INITIAL_MOCK_ANIMALS,
  INITIAL_MOCK_CAMERAS,
  INITIAL_MOCK_SENSORS,
  INITIAL_MOCK_NOTIFICATIONS,
} from '@/data';

const copy = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

export class MockApiProvider implements ApiProvider {
  readonly mode = 'mock' as const;

  async getIncidents(): Promise<Incident[]> {
    return copy(INITIAL_MOCK_INCIDENTS);
  }

  async getCameras(): Promise<Camera[]> {
    return copy(INITIAL_MOCK_CAMERAS);
  }

  async getAnimals(): Promise<Animal[]> {
    return copy(INITIAL_MOCK_ANIMALS);
  }

  async getSensors(): Promise<Sensor[]> {
    return copy(INITIAL_MOCK_SENSORS);
  }

  async getNotifications(): Promise<PushNotification[]> {
    return copy(INITIAL_MOCK_NOTIFICATIONS);
  }

  async authenticate(_credentials: ApiCredentials): Promise<AuthSession> {
    throw new Error('Authentication is unavailable in offline demo mode.');
  }

  async checkHealth(): Promise<ApiHealth> {
    return {
      status: 'offline',
      checkedAt: new Date().toISOString(),
    };
  }
}