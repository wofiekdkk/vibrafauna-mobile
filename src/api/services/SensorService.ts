import type { ApiProvider } from '../ApiProvider';

export class SensorService {
  constructor(private readonly api: ApiProvider) {}
  list() { return this.api.getSensors(); }
}