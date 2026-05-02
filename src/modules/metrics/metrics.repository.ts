import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../shared/db/prisma";
import { SaveBusinessMetricsInput, MetricsListFilters } from "./metrics.types";

export class MetricsRepository {
  async list(filters: MetricsListFilters) {
    const where: Prisma.BusinessMetricWhereInput = {
      ...(filters.businessId ? { businessId: filters.businessId } : {}),
      ...(filters.hasInstagram !== undefined ? { hasInstagram: filters.hasInstagram } : {}),
      ...(filters.hasFacebook !== undefined ? { hasFacebook: filters.hasFacebook } : {}),
      ...(filters.hasWhatsapp !== undefined ? { hasWhatsapp: filters.hasWhatsapp } : {}),
    };

    return prisma.businessMetric.findMany({
      where,
      orderBy: [{ popularityScore: "desc" }, { updatedAt: "desc" }],
    });
  }

  async findByBusinessId(businessId: string) {
    return prisma.businessMetric.findUnique({
      where: { businessId },
    });
  }

  async upsert(input: SaveBusinessMetricsInput) {
    return prisma.businessMetric.upsert({
      where: {
        businessId: input.businessId,
      },
      update: {
        ...(input.googleRating !== undefined ? { googleRating: input.googleRating } : {}),
        ...(input.googleReviewsCount !== undefined ? { googleReviewsCount: input.googleReviewsCount } : {}),
        ...(input.hasWebsite !== undefined ? { hasWebsite: input.hasWebsite } : {}),
        ...(input.hasInstagram !== undefined ? { hasInstagram: input.hasInstagram } : {}),
        ...(input.hasFacebook !== undefined ? { hasFacebook: input.hasFacebook } : {}),
        ...(input.hasWhatsapp !== undefined ? { hasWhatsapp: input.hasWhatsapp } : {}),
        ...(input.estimatedSocialPresenceScore !== undefined
          ? { estimatedSocialPresenceScore: input.estimatedSocialPresenceScore }
          : {}),
        ...(input.popularityScore !== undefined ? { popularityScore: input.popularityScore } : {}),
      },
      create: {
        businessId: input.businessId,
        ...(input.googleRating !== undefined ? { googleRating: input.googleRating } : {}),
        ...(input.googleReviewsCount !== undefined ? { googleReviewsCount: input.googleReviewsCount } : {}),
        ...(input.hasWebsite !== undefined ? { hasWebsite: input.hasWebsite } : {}),
        ...(input.hasInstagram !== undefined ? { hasInstagram: input.hasInstagram } : {}),
        ...(input.hasFacebook !== undefined ? { hasFacebook: input.hasFacebook } : {}),
        ...(input.hasWhatsapp !== undefined ? { hasWhatsapp: input.hasWhatsapp } : {}),
        ...(input.estimatedSocialPresenceScore !== undefined
          ? { estimatedSocialPresenceScore: input.estimatedSocialPresenceScore }
          : {}),
        ...(input.popularityScore !== undefined ? { popularityScore: input.popularityScore } : {}),
      },
    });
  }
}
