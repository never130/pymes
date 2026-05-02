import { normalizePhone as normalizePhoneValue } from "../../shared/utils/phone";
import { NormalizedBusinessData, NormalizeBusinessInput } from "./normalization.types";

export class NormalizationService {
  normalizeText(value: string): string {
    return value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^\w\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  normalizeBusinessName(name: string): string {
    return this.normalizeText(name);
  }

  normalizeCity(city: string): string {
    return this.normalizeText(city);
  }

  normalizeWebsite(url: string): string {
    try {
      const parsed = new URL(url);
      const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
      const pathname = parsed.pathname.replace(/\/+$/, "");
      return `${host}${pathname}`;
    } catch {
      return url.trim().toLowerCase();
    }
  }

  normalizeSocialUrl(url: string): string {
    try {
      const parsed = new URL(url);
      const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
      const pathname = parsed.pathname.replace(/\/+$/, "");
      return `${host}${pathname}`.toLowerCase();
    } catch {
      return url.trim().toLowerCase();
    }
  }

  normalizePhone(phone: string): string {
    return normalizePhoneValue(phone);
  }

  normalizeBusiness(input: NormalizeBusinessInput): NormalizedBusinessData {
    return {
      normalizedName: this.normalizeBusinessName(input.name),
      ...(input.website ? { normalizedWebsite: this.normalizeWebsite(input.website) } : {}),
      ...(input.city ? { normalizedCity: this.normalizeCity(input.city) } : {}),
    };
  }
}
