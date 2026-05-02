import { SourceType } from "../../generated/prisma/enums";

export type SourceListFilters = {
  businessId?: string;
  sourceType?: SourceType;
};

export type SaveSourceInput = {
  businessId?: string;
  sourceType: SourceType;
  externalId?: string;
  sourceUrl?: string;
  rawPayload?: unknown;
};
