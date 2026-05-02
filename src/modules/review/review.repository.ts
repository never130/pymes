import { Prisma } from "../../generated/prisma/client";
import { ReviewStatus } from "../../generated/prisma/enums";
import { prisma } from "../../shared/db/prisma";
import { CreateReviewInput, ResolveReviewInput, ReviewListFilters } from "./review.types";

export class ReviewRepository {
  async list(filters: ReviewListFilters) {
    const where: Prisma.ReviewQueueWhereInput = {
      ...(filters.businessId ? { businessId: filters.businessId } : {}),
      ...(filters.status ? { status: filters.status } : {}),
    };

    return prisma.reviewQueue.findMany({
      where,
      include: {
        business: true,
      },
      orderBy: [{ createdAt: "desc" }],
    });
  }

  async findById(id: string) {
    return prisma.reviewQueue.findUnique({
      where: { id },
      include: {
        business: true,
      },
    });
  }

  async create(input: CreateReviewInput) {
    return prisma.reviewQueue.create({
      data: {
        businessId: input.businessId,
        issueType: input.issueType,
        ...(input.details !== undefined ? { details: input.details as Prisma.InputJsonValue } : {}),
      },
    });
  }

  async resolve(id: string, resolution: ResolveReviewInput) {
    return prisma.reviewQueue.update({
      where: { id },
      data: {
        status: resolution.status,
        ...(resolution.details !== undefined ? { details: resolution.details as Prisma.InputJsonValue } : {}),
      },
    });
  }

  async createIfPendingSimilar(businessId: string, issueType: string, details?: unknown) {
    const existing = await prisma.reviewQueue.findFirst({
      where: {
        businessId,
        issueType,
        status: ReviewStatus.pending,
      },
    });

    if (existing) {
      return existing;
    }

    return this.create({
      businessId,
      issueType,
      ...(details !== undefined ? { details } : {}),
    });
  }
}
