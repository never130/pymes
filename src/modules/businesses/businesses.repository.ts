import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../shared/db/prisma";
import { BusinessListFilters, CreateBusinessInput, PaginationInput, UpsertBusinessInput } from "./businesses.types";

export class BusinessesRepository {
  async list(filters: BusinessListFilters, pagination: PaginationInput) {
    const where: Prisma.BusinessWhereInput = {
      ...(filters.city ? { city: filters.city } : {}),
      ...(filters.category ? { category: filters.category } : {}),
      ...(filters.hasWebsite !== undefined
        ? { website: filters.hasWebsite ? { not: null } : null }
        : {}),
      ...(filters.search
        ? {
            OR: [
              { name: { contains: filters.search, mode: "insensitive" } },
              { normalizedName: { contains: filters.search, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.business.findMany({
        where,
        orderBy: [{ popularityScore: "desc" }, { name: "asc" }],
        skip: (pagination.page - 1) * pagination.pageSize,
        take: pagination.pageSize,
        include: {
          metrics: true,
          socialProfiles: true,
          phones: true,
        },
      }),
      prisma.business.count({ where }),
    ]);

    return { items, total };
  }

  async findById(id: string) {
    return prisma.business.findUnique({
      where: { id },
      include: {
        metrics: true,
        socialProfiles: true,
        phones: true,
        sources: true,
        reviewItems: true,
      },
    });
  }

  async create(input: CreateBusinessInput) {
    return prisma.business.create({
      data: input,
    });
  }

  async upsert(input: UpsertBusinessInput) {
    const data = {
      name: input.name,
      normalizedName: input.normalizedName,
      city: input.city,
      ...(input.category ? { category: input.category } : {}),
      ...(input.province ? { province: input.province } : {}),
      ...(input.country ? { country: input.country } : {}),
      ...(input.website ? { website: input.website } : {}),
      ...(input.address ? { address: input.address } : {}),
      ...(input.googleMapsUrl ? { googleMapsUrl: input.googleMapsUrl } : {}),
      ...(input.googlePlaceId ? { googlePlaceId: input.googlePlaceId } : {}),
      ...(input.lat !== undefined ? { lat: input.lat } : {}),
      ...(input.lng !== undefined ? { lng: input.lng } : {}),
    };

    if (input.googlePlaceId) {
      return prisma.business.upsert({
        where: { googlePlaceId: input.googlePlaceId },
        update: data,
        create: data,
      });
    }

    return prisma.business.create({
      data,
    });
  }

  async findManyByNormalizedName(normalizedName: string, city?: string) {
    return prisma.business.findMany({
      where: {
        normalizedName: {
          contains: normalizedName,
          mode: "insensitive",
        },
        ...(city ? { city } : {}),
      },
      include: {
        phones: true,
        socialProfiles: true,
        sources: true,
        metrics: true,
      },
      take: 20,
    });
  }

  async findByWebsite(website: string) {
    return prisma.business.findFirst({
      where: {
        website,
      },
      include: {
        phones: true,
        socialProfiles: true,
        sources: true,
        metrics: true,
      },
    });
  }

  async listAll() {
    return prisma.business.findMany({
      include: {
        phones: true,
        socialProfiles: true,
        sources: true,
        metrics: true,
      },
      orderBy: [{ updatedAt: "desc" }],
    });
  }

  async updateScores(businessId: string, input: { confidenceScore?: number; popularityScore?: number }) {
    return prisma.business.update({
      where: { id: businessId },
      data: {
        ...(input.confidenceScore !== undefined ? { confidenceScore: input.confidenceScore } : {}),
        ...(input.popularityScore !== undefined ? { popularityScore: input.popularityScore } : {}),
      },
    });
  }

  async listEnrichmentCandidates(limit: number) {
    return prisma.business.findMany({
      where: {
        website: {
          not: null,
        },
      },
      include: {
        socialProfiles: true,
        phones: true,
        sources: true,
        metrics: true,
      },
      orderBy: [{ updatedAt: "asc" }],
      take: limit,
    });
  }

  async mergeBusinesses(primaryId: string, duplicateId: string) {
    if (primaryId === duplicateId) {
      return this.findById(primaryId);
    }

    return prisma.$transaction(async (tx) => {
      const primary = await tx.business.findUnique({
        where: { id: primaryId },
        include: {
          socialProfiles: true,
          phones: true,
          sources: true,
          metrics: true,
        },
      });
      const duplicate = await tx.business.findUnique({
        where: { id: duplicateId },
        include: {
          socialProfiles: true,
          phones: true,
          sources: true,
          metrics: true,
        },
      });

      if (!primary || !duplicate) {
        throw new Error("No se pudo mergear porque uno de los negocios no existe.");
      }

      for (const profile of duplicate.socialProfiles) {
        const exists = primary.socialProfiles.some(
          (item) => item.platform === profile.platform && item.url === profile.url,
        );

        if (!exists) {
          await tx.socialProfile.create({
            data: {
              businessId: primaryId,
              platform: profile.platform,
              url: profile.url,
              ...(profile.username ? { username: profile.username } : {}),
              isOfficial: profile.isOfficial,
              confidenceScore: profile.confidenceScore,
              sourceType: profile.sourceType,
              ...(profile.sourceUrl ? { sourceUrl: profile.sourceUrl } : {}),
              ...(profile.lastCheckedAt ? { lastCheckedAt: profile.lastCheckedAt } : {}),
            },
          });
        }
      }

      for (const phone of duplicate.phones) {
        const exists = primary.phones.some(
          (item) =>
            Boolean(item.phoneNormalized) &&
            item.phoneNormalized === phone.phoneNormalized &&
            item.businessId === primaryId,
        );

        if (!exists) {
          await tx.phone.create({
            data: {
              businessId: primaryId,
              phoneRaw: phone.phoneRaw,
              ...(phone.phoneNormalized ? { phoneNormalized: phone.phoneNormalized } : {}),
              isWhatsapp: phone.isWhatsapp,
              confidenceScore: phone.confidenceScore,
              sourceType: phone.sourceType,
              ...(phone.sourceUrl ? { sourceUrl: phone.sourceUrl } : {}),
            },
          });
        }
      }

      for (const source of duplicate.sources) {
        const exists = primary.sources.some(
          (item) =>
            item.sourceType === source.sourceType &&
            item.externalId === source.externalId &&
            item.sourceUrl === source.sourceUrl,
        );

        if (!exists) {
          await tx.source.create({
            data: {
              businessId: primaryId,
              sourceType: source.sourceType,
              ...(source.externalId ? { externalId: source.externalId } : {}),
              ...(source.sourceUrl ? { sourceUrl: source.sourceUrl } : {}),
              ...(source.rawPayload ? { rawPayload: source.rawPayload } : {}),
              capturedAt: source.capturedAt,
            },
          });
        }
      }

      if (duplicate.metrics) {
        const existingMetrics = await tx.businessMetric.findUnique({
          where: { businessId: primaryId },
        });

        if (!existingMetrics) {
          await tx.businessMetric.create({
            data: {
              businessId: primaryId,
              ...(duplicate.metrics.googleRating ? { googleRating: duplicate.metrics.googleRating } : {}),
              googleReviewsCount: duplicate.metrics.googleReviewsCount,
              hasWebsite: duplicate.metrics.hasWebsite,
              hasInstagram: duplicate.metrics.hasInstagram,
              hasFacebook: duplicate.metrics.hasFacebook,
              hasWhatsapp: duplicate.metrics.hasWhatsapp,
              estimatedSocialPresenceScore: duplicate.metrics.estimatedSocialPresenceScore,
              popularityScore: duplicate.metrics.popularityScore,
            },
          });
        } else {
          await tx.businessMetric.update({
            where: { businessId: primaryId },
            data: {
              googleRating:
                existingMetrics.googleRating && duplicate.metrics.googleRating
                  ? (Number(existingMetrics.googleRating) >= Number(duplicate.metrics.googleRating)
                      ? existingMetrics.googleRating
                      : duplicate.metrics.googleRating)
                  : (existingMetrics.googleRating ?? duplicate.metrics.googleRating),
              googleReviewsCount: Math.max(existingMetrics.googleReviewsCount, duplicate.metrics.googleReviewsCount),
              hasWebsite: existingMetrics.hasWebsite || duplicate.metrics.hasWebsite,
              hasInstagram: existingMetrics.hasInstagram || duplicate.metrics.hasInstagram,
              hasFacebook: existingMetrics.hasFacebook || duplicate.metrics.hasFacebook,
              hasWhatsapp: existingMetrics.hasWhatsapp || duplicate.metrics.hasWhatsapp,
              estimatedSocialPresenceScore:
                Number(existingMetrics.estimatedSocialPresenceScore) >=
                Number(duplicate.metrics.estimatedSocialPresenceScore)
                  ? existingMetrics.estimatedSocialPresenceScore
                  : duplicate.metrics.estimatedSocialPresenceScore,
              popularityScore:
                Number(existingMetrics.popularityScore) >= Number(duplicate.metrics.popularityScore)
                  ? existingMetrics.popularityScore
                  : duplicate.metrics.popularityScore,
            },
          });
        }
      }

      await tx.business.update({
        where: { id: primaryId },
        data: {
          ...(primary.website ? {} : duplicate.website ? { website: duplicate.website } : {}),
          ...(primary.address ? {} : duplicate.address ? { address: duplicate.address } : {}),
          ...(primary.googleMapsUrl ? {} : duplicate.googleMapsUrl ? { googleMapsUrl: duplicate.googleMapsUrl } : {}),
          ...(primary.googlePlaceId ? {} : duplicate.googlePlaceId ? { googlePlaceId: duplicate.googlePlaceId } : {}),
          ...(primary.lat ? {} : duplicate.lat ? { lat: duplicate.lat } : {}),
          ...(primary.lng ? {} : duplicate.lng ? { lng: duplicate.lng } : {}),
          ...(primary.category ? {} : duplicate.category ? { category: duplicate.category } : {}),
        },
      });

      await tx.business.delete({
        where: { id: duplicateId },
      });

      return tx.business.findUnique({
        where: { id: primaryId },
        include: {
          socialProfiles: true,
          phones: true,
          sources: true,
          metrics: true,
          reviewItems: true,
        },
      });
    });
  }
}
