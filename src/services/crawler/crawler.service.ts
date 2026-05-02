import { SourceType } from "../../generated/prisma/enums";
import { BusinessesService } from "../../modules/businesses/businesses.service";
import { MetricsService } from "../../modules/metrics/metrics.service";
import { PhonesService } from "../../modules/phones/phones.service";
import { SocialProfilesService } from "../../modules/social-profiles/social-profiles.service";
import { SourcesService } from "../../modules/sources/sources.service";
import { NormalizationService } from "../normalization/normalization.service";
import { CrawlerClient } from "./crawler.client";
import { CrawlerExtractor } from "./crawler.extractor";
import { CrawlWebsiteInput } from "./crawler.types";

export class CrawlerService {
  constructor(
    private readonly client: CrawlerClient,
    private readonly extractor: CrawlerExtractor,
    private readonly businessesService: BusinessesService,
    private readonly socialProfilesService: SocialProfilesService,
    private readonly phonesService: PhonesService,
    private readonly sourcesService: SourcesService,
    private readonly metricsService: MetricsService,
    private readonly normalizationService: NormalizationService,
  ) {}

  async crawlWebsite(input: CrawlWebsiteInput) {
    const fetched = await this.client.fetchHtml(input);
    return this.extractor.extract(fetched.html, fetched.finalUrl);
  }

  async enrichBusinessWebsite(businessId: string) {
    const business = await this.businessesService.getById(businessId);

    if (!business.website) {
      throw new Error("El negocio no tiene website para enriquecer.");
    }

    const crawlResult = await this.crawlWebsite({
      url: business.website,
    });

    await this.sourcesService.createIfNotExists({
      businessId,
      sourceType: SourceType.website,
      sourceUrl: crawlResult.finalUrl,
      rawPayload: crawlResult,
    });

    for (const socialLink of crawlResult.socialLinks) {
      const normalizedUrl = this.normalizationService.normalizeSocialUrl(socialLink.url);
      await this.socialProfilesService.createIfNotExists({
        businessId,
        platform: socialLink.platform,
        url: normalizedUrl,
        ...(socialLink.username ? { username: socialLink.username } : {}),
        sourceType: SourceType.website,
        sourceUrl: crawlResult.finalUrl,
        confidenceScore: 95,
        isOfficial: true,
      });
    }

    for (const phone of crawlResult.phoneNumbers) {
      const normalizedPhone = this.normalizationService.normalizePhone(phone);
      await this.phonesService.createIfNotExists({
        businessId,
        phoneRaw: phone,
        phoneNormalized: normalizedPhone,
        sourceType: SourceType.website,
        sourceUrl: crawlResult.finalUrl,
        confidenceScore: 90,
      });
    }

    await this.metricsService.recalculateMetrics(businessId);

    return crawlResult;
  }

  async enrichBatch(limit: number) {
    const candidates = await this.businessesService.listEnrichmentCandidates(limit);
    const results: Array<{ businessId: string; status: "completed" | "failed"; message?: string }> = [];

    for (const business of candidates) {
      try {
        await this.enrichBusinessWebsite(business.id);
        results.push({
          businessId: business.id,
          status: "completed",
        });
      } catch (error) {
        results.push({
          businessId: business.id,
          status: "failed",
          message: error instanceof Error ? error.message : "Error desconocido.",
        });
      }
    }

    return {
      count: results.length,
      completed: results.filter((item) => item.status === "completed").length,
      failed: results.filter((item) => item.status === "failed").length,
      items: results,
    };
  }
}
