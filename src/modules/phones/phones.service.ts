import { detectWhatsapp, normalizePhone } from "../../shared/utils/phone";
import { PhonesRepository } from "./phones.repository";
import { PhoneListFilters, SavePhoneInput } from "./phones.types";

export class PhonesService {
  constructor(private readonly repository: PhonesRepository) {}

  async list(filters: PhoneListFilters) {
    return this.repository.list(filters);
  }

  async create(input: SavePhoneInput) {
    const normalizedPhone = input.phoneNormalized ?? normalizePhone(input.phoneRaw);
    const isWhatsapp = input.isWhatsapp ?? detectWhatsapp(input.sourceUrl ?? input.phoneRaw);

    return this.repository.create({
      ...input,
      phoneNormalized: normalizedPhone,
      isWhatsapp,
    });
  }

  async createIfNotExists(input: SavePhoneInput) {
    const normalizedPhone = input.phoneNormalized ?? normalizePhone(input.phoneRaw);
    const existing = await this.repository.findByBusinessAndNormalizedPhone(input.businessId, normalizedPhone);

    if (existing) {
      return existing;
    }

    return this.create({
      ...input,
      phoneNormalized: normalizedPhone,
    });
  }

  async findByNormalizedPhone(phoneNormalized: string) {
    const normalized = normalizePhone(phoneNormalized);
    return this.repository.findByNormalizedPhone(normalized);
  }
}
