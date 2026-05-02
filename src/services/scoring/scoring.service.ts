import { SourceType, SocialPlatform } from "../../generated/prisma/enums";
import { ConfidenceScoreInput, PopularityScoreInput, RecalculatedScores } from "./scoring.types";

const SOURCE_CONFIDENCE_WEIGHTS: Record<SourceType, number> = {
  [SourceType.website]: 95,
  [SourceType.google_places]: 90,
  [SourceType.search_engine]: 70,
  [SourceType.directory]: 60,
  [SourceType.manual]: 50,
};

export class ScoringService {
  calculateConfidenceScore(input: ConfidenceScoreInput): number {
    const maxSourceScore = input.sourceTypes.reduce((max, sourceType) => {
      return Math.max(max, SOURCE_CONFIDENCE_WEIGHTS[sourceType] ?? 0);
    }, 0);

    const socialAverage =
      input.socialProfiles.length > 0
        ? input.socialProfiles.reduce((sum, profile) => sum + profile.confidenceScore, 0) / input.socialProfiles.length
        : 0;

    const phoneAverage =
      input.phones.length > 0
        ? input.phones.reduce((sum, phone) => sum + phone.confidenceScore, 0) / input.phones.length
        : 0;

    const officialBonus = input.socialProfiles.some((profile) => profile.isOfficial) ? 5 : 0;
    const websiteBonus = input.hasWebsite ? 3 : 0;
    const multiSourceBonus = input.sourceTypes.length >= 2 ? 4 : 0;

    const weighted =
      maxSourceScore * 0.55 + socialAverage * 0.25 + phoneAverage * 0.15 + officialBonus + websiteBonus + multiSourceBonus;

    return Math.max(0, Math.min(100, Math.round(weighted)));
  }

  calculatePopularityScore(input: PopularityScoreInput): number {
    const hasInstagram = input.socialPlatforms.includes(SocialPlatform.instagram);
    const hasFacebook = input.socialPlatforms.includes(SocialPlatform.facebook);
    const hasWhatsapp = input.socialPlatforms.includes(SocialPlatform.whatsapp);

    const reviewsScore = Math.min(40, input.googleReviewsCount * 0.4);
    const ratingScore = Math.min(15, (input.googleRating ?? 0) * 3);
    const websiteScore = input.hasWebsite ? 10 : 0;
    const instagramScore = hasInstagram ? 10 : 0;
    const facebookScore = hasFacebook ? 8 : 0;
    const whatsappScore = hasWhatsapp ? 7 : 0;
    const sourcesScore = Math.min(10, input.sourceCount * 2);

    const total =
      reviewsScore + ratingScore + websiteScore + instagramScore + facebookScore + whatsappScore + sourcesScore;

    return Math.max(0, Math.min(100, Math.round(total)));
  }

  calculateSocialPresenceScore(socialPlatforms: SocialPlatform[], officialProfilesCount: number): number {
    const uniquePlatforms = new Set(socialPlatforms);
    const base = uniquePlatforms.size * 20;
    const officialBonus = officialProfilesCount * 10;
    const whatsappBonus = uniquePlatforms.has(SocialPlatform.whatsapp) ? 10 : 0;

    return Math.max(0, Math.min(100, base + officialBonus + whatsappBonus));
  }

  recalculateBusinessScores(input: {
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
    googleRating?: number;
    googleReviewsCount: number;
    sourceCount: number;
  }): RecalculatedScores {
    const socialPlatforms = [
      ...input.socialProfiles.map((profile) => profile.platform),
      ...(input.phones.some((phone) => phone.isWhatsapp) ? [SocialPlatform.whatsapp] : []),
    ];

    const hasInstagram = socialPlatforms.includes(SocialPlatform.instagram);
    const hasFacebook = socialPlatforms.includes(SocialPlatform.facebook);
    const hasWhatsapp = socialPlatforms.includes(SocialPlatform.whatsapp);
    const officialProfilesCount = input.socialProfiles.filter((profile) => profile.isOfficial).length;

    const estimatedSocialPresenceScore = this.calculateSocialPresenceScore(socialPlatforms, officialProfilesCount);
    const confidenceScore = this.calculateConfidenceScore({
      sourceTypes: input.sourceTypes,
      socialProfiles: input.socialProfiles,
      phones: input.phones,
      hasWebsite: input.hasWebsite,
    });
    const popularityScore = this.calculatePopularityScore({
      googleReviewsCount: input.googleReviewsCount,
      hasWebsite: input.hasWebsite,
      socialPlatforms,
      sourceCount: input.sourceCount,
      ...(input.googleRating !== undefined ? { googleRating: input.googleRating } : {}),
    });

    return {
      confidenceScore,
      popularityScore,
      estimatedSocialPresenceScore,
      hasInstagram,
      hasFacebook,
      hasWhatsapp,
      hasWebsite: input.hasWebsite,
    };
  }
}
