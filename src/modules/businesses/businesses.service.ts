import { AppError } from "../../shared/errors/app-error";
import { BusinessesRepository } from "./businesses.repository";
import { BusinessListFilters, CreateBusinessInput, PaginationInput, UpsertBusinessInput } from "./businesses.types";

export class BusinessesService {
  constructor(private readonly repository: BusinessesRepository) {}

  async list(filters: BusinessListFilters, pagination: PaginationInput) {
    const result = await this.repository.list(filters, pagination);

    return {
      items: result.items,
      pagination: {
        page: pagination.page,
        pageSize: pagination.pageSize,
        total: result.total,
      },
    };
  }

  async getById(id: string) {
    const business = await this.repository.findById(id);

    if (!business) {
      throw new AppError("Negocio no encontrado.", 404);
    }

    return business;
  }

  async create(input: CreateBusinessInput) {
    return this.repository.create(input);
  }

  async upsert(input: UpsertBusinessInput) {
    return this.repository.upsert(input);
  }

  async listAll() {
    return this.repository.listAll();
  }

  async updateScores(
    businessId: string,
    input: {
      confidenceScore?: number;
      popularityScore?: number;
    },
  ) {
    return this.repository.updateScores(businessId, input);
  }

  async listEnrichmentCandidates(limit: number) {
    return this.repository.listEnrichmentCandidates(limit);
  }

  async mergeBusinesses(primaryId: string, duplicateId: string) {
    return this.repository.mergeBusinesses(primaryId, duplicateId);
  }
}
