import { z } from "zod";
import { ReviewStatus } from "../../generated/prisma/enums";

export const listReviewQuerySchema = z.object({
  businessId: z.string().uuid().optional(),
  status: z.nativeEnum(ReviewStatus).optional(),
});

export const createReviewBodySchema = z.object({
  businessId: z.string().uuid(),
  issueType: z.string().min(1),
  details: z.unknown().optional(),
});

export const resolveReviewBodySchema = z.object({
  status: z.nativeEnum(ReviewStatus),
  details: z.unknown().optional(),
});
