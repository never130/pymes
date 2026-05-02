import { SourceType, SocialPlatform } from "../../generated/prisma/enums";

export type ConfidenceScoreInput = {
  sourceTypes: SourceType[];
  socialProfiles: Array<{
    platform: SocialPlatform;
    confidenceScore: number;
    isOfficial: boolean;
  }>;
  phones: Array<{
    confidenceScore: number;
    isWhatsapp: boolean;
  }>;
  hasWebsite: boolean;
};

export type PopularityScoreInput = {
  googleRating?: number;
  googleReviewsCount: number;
  hasWebsite: boolean;
  socialPlatforms: SocialPlatform[];
  sourceCount: number;
};

export type RecalculatedScores = {
  confidenceScore: number;
  popularityScore: number;
  estimatedSocialPresenceScore: number;
  hasInstagram: boolean;
  hasFacebook: boolean;
  hasWhatsapp: boolean;
  hasWebsite: boolean;
};
