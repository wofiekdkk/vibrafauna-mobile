import type { ApiProvider } from '../ApiProvider';

export class IncidentService {
  constructor(private readonly api: ApiProvider) {}
  list() { return this.api.getIncidents(); }
}