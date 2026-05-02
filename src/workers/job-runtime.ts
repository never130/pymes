import { BusinessesRepository } from "../modules/businesses/businesses.repository";
import { BusinessesService } from "../modules/businesses/businesses.service";
import { JobsRepository } from "../modules/jobs/jobs.repository";
import { JobsService } from "../modules/jobs/jobs.service";
import { MetricsRepository } from "../modules/metrics/metrics.repository";
import { MetricsService } from "../modules/metrics/metrics.service";
import { PhonesRepository } from "../modules/phones/phones.repository";
import { PhonesService } from "../modules/phones/phones.service";
import { ReviewRepository } from "../modules/review/review.repository";
import { ReviewService } from "../modules/review/review.service";
import { SocialProfilesRepository } from "../modules/social-profiles/social-profiles.repository";
import { SocialProfilesService } from "../modules/social-profiles/social-profiles.service";
import { SourcesRepository } from "../modules/sources/sources.repository";
import { SourcesService } from "../modules/sources/sources.service";
import { CrawlerClient } from "../services/crawler/crawler.client";
import { CrawlerExtractor } from "../services/crawler/crawler.extractor";
import { CrawlerService } from "../services/crawler/crawler.service";
import { DedupeService } from "../services/dedupe/dedupe.service";
import { NormalizationService } from "../services/normalization/normalization.service";
import { PlacesClient } from "../services/places/places.client";
import { PlacesMapper } from "../services/places/places.mapper";
import { PlacesService } from "../services/places/places.service";

export function createJobRuntime() {
  const businessesRepository = new BusinessesRepository();
  const businessesService = new BusinessesService(businessesRepository);
  const metricsService = new MetricsService(new MetricsRepository(), businessesRepository);
  const phonesService = new PhonesService(new PhonesRepository());
  const sourcesService = new SourcesService(new SourcesRepository());
  const reviewService = new ReviewService(new ReviewRepository());
  const normalizationService = new NormalizationService();
  const crawlerService = new CrawlerService(
    new CrawlerClient(),
    new CrawlerExtractor(),
    businessesService,
    new SocialProfilesService(new SocialProfilesRepository()),
    phonesService,
    sourcesService,
    metricsService,
    normalizationService,
  );
  const placesService = new PlacesService(
    new PlacesClient(),
    new PlacesMapper(normalizationService),
    businessesService,
    sourcesService,
    phonesService,
    metricsService,
    normalizationService,
  );

  return {
    jobsService: new JobsService(
      new JobsRepository(),
      placesService,
      crawlerService,
      metricsService,
      businessesService,
      new DedupeService(businessesRepository),
      reviewService,
    ),
  };
}
