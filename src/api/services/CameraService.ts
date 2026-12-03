import type { ApiProvider } from '../ApiProvider';

export class CameraService {
  constructor(private readonly api: ApiProvider) {}
  list() { return this.api.getCameras(); }
}