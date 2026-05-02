import { AppError } from "../../shared/errors/app-error";
import { CreateReviewInput, ResolveReviewInput, ReviewListFilters } from "./review.types";
import { ReviewRepository } from "./review.repository";

export class ReviewService {
  constructor(private readonly repository: ReviewRepository) {}

  async list(filters: ReviewListFilters) {
    return this.repository.list(filters);
  }

  async getById(id: string) {
    const item = await this.repository.findById(id);

    if (!item) {
      throw new AppError("Item de revision no encontrado.", 404);
    }

    return item;
  }

  async create(input: CreateReviewInput) {
    return this.repository.create(input);
  }

  async createIfPendingSimilar(businessId: string, issueType: string, details?: unknown) {
    return this.repository.createIfPendingSimilar(businessId, issueType, details);
  }

  async resolve(id: string, resolution: ResolveReviewInput) {
    await this.getById(id);
    return this.repository.resolve(id, resolution);
  }
}
