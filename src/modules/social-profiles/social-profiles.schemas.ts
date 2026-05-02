import { z } from "zod";
import { SocialPlatform, SourceType } from "../../generated/prisma/enums";

export const listSocialProfilesQuerySchema = z.object({
  businessId: z.string().uuid().optional(),
  platform: z.nativeEnum(SocialPlatform).optional(),
  isOfficial: z
    .enum(["true", "false"])
    .optional()
    .transform((value) => {
      if (value === undefined) {
        return undefined;
      }

      return value === "true";
    }),
});

export const createSocialProfileBodySchema = z.object({
  businessId: z.string().uuid(),
  platform: z.nativeEnum(SocialPlatform),
  url: z.string().url(),
  username: z.string().trim().optional(),
  isOfficial: z.boolean().optional(),
  confidenceScore: z.number().min(0).max(100).optional(),
  sourceType: z.nativeEnum(SourceType),
  sourceUrl: z.string().url().optional(),
  lastCheckedAt: z.coerce.date().optional(),
});
