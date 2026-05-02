import { z } from "zod";
import { SourceType } from "../../generated/prisma/enums";

export const listPhonesQuerySchema = z.object({
  businessId: z.string().uuid().optional(),
  isWhatsapp: z
    .enum(["true", "false"])
    .optional()
    .transform((value) => {
      if (value === undefined) {
        return undefined;
      }

      return value === "true";
    }),
});

export const createPhoneBodySchema = z.object({
  businessId: z.string().uuid(),
  phoneRaw: z.string().min(1),
  phoneNormalized: z.string().optional(),
  isWhatsapp: z.boolean().optional(),
  confidenceScore: z.number().min(0).max(100).optional(),
  sourceType: z.nativeEnum(SourceType),
  sourceUrl: z.string().url().optional(),
});
