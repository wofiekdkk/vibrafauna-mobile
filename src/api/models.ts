import type {
  Incident,
  TrackedAnimal,
  FarmCamera,
  SeismicSensorNode,
  WorldPosition3D,
  FarmZonePolygon,
  AppNotificationItem,
  ConnectionStatus,
} from '@/types';

export type {
  Incident,
  WorldPosition3D as Position,
  FarmZonePolygon as FarmZone,
  ConnectionStatus,
};

export type Animal = TrackedAnimal;
export type Camera = FarmCamera;
export type Sensor = SeismicSensorNode;
export type PushNotification = AppNotificationItem;

export interface ApiHealth {
  status: 'online' | 'offline' | 'unknown';
  latencyMs?: number;
  checkedAt: string;
  version?: string;
}

export interface ApiCredentials {
  username: string;
  password: string;
}

export interface AuthSession {
  accessToken: string;
  tokenType: string;
  expiresAt?: string;
}

export interface ApiEvent<T = unknown> {
  event_id: string;
  event_type:
    | 'animal_intrusion'
    | 'animal_position_update'
    | 'risk_level_update'
    | 'incident_resolved'
    | 'camera_status_update'
    | 'simulator_status';
  schema_version: '1.0';
  occurred_at: string;
  farm_id: string;
  source: string;
  payload: T;
}

export interface ApiErrorShape {
  code: string;
  message: string;
  status?: number;
}