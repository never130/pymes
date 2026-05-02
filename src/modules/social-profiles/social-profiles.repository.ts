import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../shared/db/prisma";
import { SaveSocialProfileInput, SocialProfileListFilters } from "./social-profiles.types";

export class SocialProfilesRepository {
  async list(filters: SocialProfileListFilters) {
    const where: Prisma.SocialProfileWhereInput = {
      ...(filters.businessId ? { businessId: filters.businessId } : {}),
      ...(filters.platform ? { platform: filters.platform } : {}),
      ...(filters.isOfficial !== undefined ? { isOfficial: filters.isOfficial } : {}),
    };

    return prisma.socialProfile.findMany({
      where,
      orderBy: [{ createdAt: "desc" }],
    });
  }

  async create(input: SaveSocialProfileInput) {
    return prisma.socialProfile.create({
      data: {
        businessId: input.businessId,
        platform: input.platform,
        url: input.url,
        sourceType: input.sourceType,
        ...(input.username ? { username: input.username } : {}),
        ...(input.isOfficial !== undefined ? { isOfficial: input.isOfficial } : {}),
        ...(input.confidenceScore !== undefined ? { confidenceScore: input.confidenceScore } : {}),
        ...(input.sourceUrl ? { sourceUrl: input.sourceUrl } : {}),
        ...(input.lastCheckedAt ? { lastCheckedAt: input.lastCheckedAt } : {}),
      },
    });
  }

  async findByUrl(url: string) {
    return prisma.socialProfile.findFirst({
      where: { url },
      orderBy: [{ createdAt: "desc" }],
    });
  }

  async findByBusinessAndUrl(businessId: string, url: string) {
    return prisma.socialProfile.findFirst({
      where: {
        businessId,
        url,
      },
      orderBy: [{ createdAt: "desc" }],
    });
  }
}
