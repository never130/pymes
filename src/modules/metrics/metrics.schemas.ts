import { z } from "zod";

const booleanQuery = z
  .enum(["true", "false"])
  .optional()
  .transform((value) => {
    if (value === undefined) {
      return undefined;
    }

    return value === "true";
  });

export const listMetricsQuerySchema = z.object({
  businessId: z.string().uuid().optional(),
  hasInstagram: booleanQuery,
  hasFacebook: booleanQuery,
  hasWhatsapp: booleanQuery,
});

export const createMetricsBodySchema = z.object({
  businessId: z.string().uuid(),
  googleRating: z.number().min(0).max(5).optional(),
  googleReviewsCount: z.number().int().min(0).optional(),
  hasWebsite: z.boolean().optional(),
  hasInstagram: z.boolean().optional(),
  hasFacebook: z.boolean().optional(),
  hasWhatsapp: z.boolean().optional(),
  estimatedSocialPresenceScore: z.number().min(0).max(100).optional(),
  popularityScore: z.number().min(0).max(1000).optional(),
});
