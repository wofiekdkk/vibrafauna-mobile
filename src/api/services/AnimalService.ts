import type { ApiProvider } from '../ApiProvider';

export class AnimalService {
  constructor(private readonly api: ApiProvider) {}
  list() { return this.api.getAnimals(); }
}