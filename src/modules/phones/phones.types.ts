import { SourceType } from "../../generated/prisma/enums";

export type PhoneListFilters = {
  businessId?: string;
  isWhatsapp?: boolean;
};

export type SavePhoneInput = {
  businessId: string;
  phoneRaw: string;
  phoneNormalized?: string;
  isWhatsapp?: boolean;
  confidenceScore?: number;
  sourceType: SourceType;
  sourceUrl?: string;
};
