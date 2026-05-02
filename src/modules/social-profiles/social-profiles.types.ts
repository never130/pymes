import { SocialPlatform, SourceType } from "../../generated/prisma/enums";

export type SocialProfileListFilters = {
  businessId?: string;
  platform?: SocialPlatform;
  isOfficial?: boolean;
};

export type SaveSocialProfileInput = {
  businessId: string;
  platform: SocialPlatform;
  url: string;
  username?: string;
  isOfficial?: boolean;
  confidenceScore?: number;
  sourceType: SourceType;
  sourceUrl?: string;
  lastCheckedAt?: Date;
};
