import { z } from "zod";

export const listBusinessesQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().trim().optional(),
  category: z.string().trim().optional(),
  city: z.string().trim().optional(),
  hasWebsite: z
    .enum(["true", "false"])
    .optional()
    .transform((value) => {
      if (value === undefined) {
        return undefined;
      }

      return value === "true";
    }),
});

export const createBusinessBodySchema = z.object({
  name: z.string().min(1),
  normalizedName: z.string().min(1),
  category: z.string().optional(),
  city: z.string().min(1),
  province: z.string().optional(),
  country: z.string().optional(),
  website: z.string().url().optional(),
  address: z.string().optional(),
  googlePlaceId: z.string().optional(),
  googleMapsUrl: z.string().url().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
});
