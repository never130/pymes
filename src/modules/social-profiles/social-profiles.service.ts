import { SocialProfilesRepository } from "./social-profiles.repository";
import { SaveSocialProfileInput, SocialProfileListFilters } from "./social-profiles.types";

export class SocialProfilesService {
  constructor(private readonly repository: SocialProfilesRepository) {}

  async list(filters: SocialProfileListFilters) {
    return this.repository.list(filters);
  }

  async create(input: SaveSocialProfileInput) {
    return this.repository.create(input);
  }

  async createIfNotExists(input: SaveSocialProfileInput) {
    const existing = await this.repository.findByBusinessAndUrl(input.businessId, input.url);

    if (existing) {
      return existing;
    }

    return this.repository.create(input);
  }

  async findByUrl(url: string) {
    return this.repository.findByUrl(url);
  }
}
