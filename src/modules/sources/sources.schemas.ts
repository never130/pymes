import { z } from "zod";
import { SourceType } from "../../generated/prisma/enums";

export const listSourcesQuerySchema = z.object({
  businessId: z.string().uuid().optional(),
  sourceType: z.nativeEnum(SourceType).optional(),
});

export const createSourceBodySchema = z.object({
  businessId: z.string().uuid().optional(),
  sourceType: z.nativeEnum(SourceType),
  externalId: z.string().trim().optional(),
  sourceUrl: z.string().url().optional(),
  rawPayload: z.unknown().optional(),
});
