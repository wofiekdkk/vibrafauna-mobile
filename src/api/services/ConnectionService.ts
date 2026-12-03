import type { ApiProvider } from '../ApiProvider';

export class ConnectionService {
  constructor(private readonly api: ApiProvider) {}

  async test() {
    return this.api.checkHealth();
  }
}