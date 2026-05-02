import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../shared/db/prisma";
import { SaveSourceInput, SourceListFilters } from "./sources.types";

export class SourcesRepository {
  async list(filters: SourceListFilters) {
    const where: Prisma.SourceWhereInput = {
      ...(filters.businessId ? { businessId: filters.businessId } : {}),
      ...(filters.sourceType ? { sourceType: filters.sourceType } : {}),
    };

    return prisma.source.findMany({
      where,
      orderBy: [{ capturedAt: "desc" }],
    });
  }

  async create(input: SaveSourceInput) {
    return prisma.source.create({
      data: {
        sourceType: input.sourceType,
        ...(input.businessId ? { businessId: input.businessId } : {}),
        ...(input.externalId ? { externalId: input.externalId } : {}),
        ...(input.sourceUrl ? { sourceUrl: input.sourceUrl } : {}),
        ...(input.rawPayload !== undefined ? { rawPayload: input.rawPayload as Prisma.InputJsonValue } : {}),
      },
    });
  }

  async findByExternalId(sourceType: SaveSourceInput["sourceType"], externalId: string) {
    return prisma.source.findFirst({
      where: {
        sourceType,
        externalId,
      },
      orderBy: { capturedAt: "desc" },
    });
  }

  async findSimilar(input: SaveSourceInput) {
    return prisma.source.findFirst({
      where: {
        ...(input.businessId ? { businessId: input.businessId } : {}),
        sourceType: input.sourceType,
        ...(input.externalId ? { externalId: input.externalId } : {}),
        ...(input.sourceUrl ? { sourceUrl: input.sourceUrl } : {}),
      },
      orderBy: {
        capturedAt: "desc",
      },
    });
  }
}
