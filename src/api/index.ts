import { API_CONFIG, validateRealApiConfig } from './config';
import { ApiClient } from './ApiClient';
import { MockApiProvider } from './MockApiProvider';
import { RealApiProvider } from './RealApiProvider';
import { IncidentService } from './services/IncidentService';
import { CameraService } from './services/CameraService';
import { AnimalService } from './services/AnimalService';
import { SensorService } from './services/SensorService';
import { AuthenticationService } from './services/AuthenticationService';
import { NotificationService } from './services/NotificationService';
import { ConnectionService } from './services/ConnectionService';

const configError = validateRealApiConfig();

export const apiProvider = API_CONFIG.mode === 'real' && !configError
  ? new RealApiProvider(
      new ApiClient(API_CONFIG.baseUrl, API_CONFIG.timeoutMs),
    )
  : new MockApiProvider();

export const apiConfigurationError = configError;

export const apiServices = {
  incidents: new IncidentService(apiProvider),
  cameras: new CameraService(apiProvider),
  animals: new AnimalService(apiProvider),
  sensors: new SensorService(apiProvider),
  authentication: new AuthenticationService(apiProvider),
  notifications: new NotificationService(apiProvider),
  connection: new ConnectionService(apiProvider),
};

export * from './ApiProvider';
export * from './models';
export * from './config';
export * from './realtime';
export { ApiClient } from './ApiClient';
export { MockApiProvider } from './MockApiProvider';
export { RealApiProvider } from './RealApiProvider';