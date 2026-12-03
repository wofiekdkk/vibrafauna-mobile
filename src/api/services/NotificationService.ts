import type { ApiProvider } from '../ApiProvider';

export class NotificationService {
  constructor(private readonly api: ApiProvider) {}
  list() { return this.api.getNotifications(); }
}