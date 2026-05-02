import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../shared/db/prisma";
import { SavePhoneInput, PhoneListFilters } from "./phones.types";

export class PhonesRepository {
  async list(filters: PhoneListFilters) {
    const where: Prisma.PhoneWhereInput = {
      ...(filters.businessId ? { businessId: filters.businessId } : {}),
      ...(filters.isWhatsapp !== undefined ? { isWhatsapp: filters.isWhatsapp } : {}),
    };

    return prisma.phone.findMany({
      where,
      orderBy: [{ createdAt: "desc" }],
    });
  }

  async create(input: SavePhoneInput) {
    return prisma.phone.create({
      data: {
        businessId: input.businessId,
        phoneRaw: input.phoneRaw,
        sourceType: input.sourceType,
        ...(input.phoneNormalized ? { phoneNormalized: input.phoneNormalized } : {}),
        ...(input.isWhatsapp !== undefined ? { isWhatsapp: input.isWhatsapp } : {}),
        ...(input.confidenceScore !== undefined ? { confidenceScore: input.confidenceScore } : {}),
        ...(input.sourceUrl ? { sourceUrl: input.sourceUrl } : {}),
      },
    });
  }

  async findByNormalizedPhone(phoneNormalized: string) {
    return prisma.phone.findMany({
      where: { phoneNormalized },
      orderBy: [{ createdAt: "desc" }],
    });
  }

  async findByBusinessAndNormalizedPhone(businessId: string, phoneNormalized: string) {
    return prisma.phone.findFirst({
      where: {
        businessId,
        phoneNormalized,
      },
      orderBy: [{ createdAt: "desc" }],
    });
  }
}
