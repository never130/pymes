import { SocialPlatform } from "../../generated/prisma/enums";
import { AppError } from "../../shared/errors/app-error";
import { ScoringService } from "../../services/scoring/scoring.service";
import { BusinessesRepository } from "../businesses/businesses.repository";
import { MetricsRepository } from "./metrics.repository";
import { MetricsListFilters, SaveBusinessMetricsInput } from "./metrics.types";

export class MetricsService {
  constructor(
    private readonly repository: MetricsRepository,
    private readonly businessesRepository: BusinessesRepository,
    private readonly scoringService: ScoringService = new ScoringService(),
  ) {}

  async list(filters: MetricsListFilters) {
    return this.repository.list(filters);
  }

  async upsert(input: SaveBusinessMetricsInput) {
    return this.repository.upsert(input);
  }

  async getByBusinessId(businessId: string) {
    return this.repository.findByBusinessId(businessId);
  }

  async recalculateMetrics(businessId: string) {
    const business = await this.businessesRepository.findById(businessId);

    if (!business) {
      throw new AppError("Negocio no encontrado para recalcular metricas.", 404);
    }

    const hasWebsite = Boolean(business.website);
    const hasInstagram = business.socialProfiles.some((profile) => profile.platform === SocialPlatform.instagram);
    const hasFacebook = business.socialProfiles.some((profile) => profile.platform === SocialPlatform.facebook);
    const hasWhatsapp =
      business.socialProfiles.some((profile) => profile.platform === SocialPlatform.whatsapp) ||
      business.phones.some((phone) => phone.isWhatsapp);

    const previousMetrics = business.metrics;
    const googleRating = previousMetrics?.googleRating ? Number(previousMetrics.googleRating) : undefined;
    const googleReviewsCount = previousMetrics?.googleReviewsCount ?? 0;
    const recalculated = this.scoringService.recalculateBusinessScores({
      sourceTypes: business.sources.map((source) => source.sourceType),
      socialProfiles: business.socialProfiles.map((profile) => ({
        platform: profile.platform,
        confidenceScore: Number(profile.confidenceScore),
        isOfficial: profile.isOfficial,
      })),
      phones: business.phones.map((phone) => ({
        confidenceScore: Number(phone.confidenceScore),
        isWhatsapp: phone.isWhatsapp,
      })),
      hasWebsite,
      ...(googleRating !== undefined ? { googleRating } : {}),
      googleReviewsCount,
      sourceCount: business.sources.length,
    });

    const metrics = await this.repository.upsert({
      businessId,
      ...(googleRating !== undefined ? { googleRating } : {}),
      googleReviewsCount,
      hasWebsite: recalculated.hasWebsite,
      hasInstagram: recalculated.hasInstagram,
      hasFacebook: recalculated.hasFacebook,
      hasWhatsapp: recalculated.hasWhatsapp,
      estimatedSocialPresenceScore: recalculated.estimatedSocialPresenceScore,
      popularityScore: recalculated.popularityScore,
    });

    await this.businessesRepository.updateScores(businessId, {
      confidenceScore: recalculated.confidenceScore,
      popularityScore: recalculated.popularityScore,
    });

    return metrics;
  }
}
