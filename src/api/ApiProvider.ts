import type {
  Incident,
  Animal,
  Camera,
  Sensor,
  PushNotification,
  ApiHealth,
  ApiCredentials,
  AuthSession,
} from './models';

export interface ApiProvider {
  readonly mode: 'mock' | 'real';
  getIncidents(): Promise<Incident[]>;
  getCameras(): Promise<Camera[]>;
  getAnimals(): Promise<Animal[]>;
  getSensors(): Promise<Sensor[]>;
  getNotifications(): Promise<PushNotification[]>;
  authenticate(credentials: ApiCredentials): Promise<AuthSession>;
  checkHealth(): Promise<ApiHealth>;
}