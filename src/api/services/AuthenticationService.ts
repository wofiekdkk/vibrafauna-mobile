import type { ApiProvider } from '../ApiProvider';
import type { ApiCredentials } from '../models';

export class AuthenticationService {
  constructor(private readonly api: ApiProvider) {}
  signIn(credentials: ApiCredentials) {
    return this.api.authenticate(credentials);
  }
}