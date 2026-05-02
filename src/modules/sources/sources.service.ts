import { SourcesRepository } from "./sources.repository";
import { SaveSourceInput, SourceListFilters } from "./sources.types";

export class SourcesService {
  constructor(private readonly repository: SourcesRepository) {}

  async list(filters: SourceListFilters) {
    return this.repository.list(filters);
  }

  async create(input: SaveSourceInput) {
    return this.repository.create(input);
  }

  async createIfNotExists(input: SaveSourceInput) {
    const existing = await this.repository.findSimilar(input);

    if (existing) {
      return existing;
    }

    return this.repository.create(input);
  }

  async findByExternalId(sourceType: SaveSourceInput["sourceType"], externalId: string) {
    return this.repository.findByExternalId(sourceType, externalId);
  }
}
