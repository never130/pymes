import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";
import { BusinessesRepository } from "../modules/businesses/businesses.repository";
import { BusinessesService } from "../modules/businesses/businesses.service";
import { MetricsRepository } from "../modules/metrics/metrics.repository";
import { MetricsService } from "../modules/metrics/metrics.service";
import { PhonesRepository } from "../modules/phones/phones.repository";
import { PhonesService } from "../modules/phones/phones.service";
import { SocialProfilesRepository } from "../modules/social-profiles/social-profiles.repository";
import { SocialProfilesService } from "../modules/social-profiles/social-profiles.service";
import { SourcesRepository } from "../modules/sources/sources.repository";
import { SourcesService } from "../modules/sources/sources.service";
import { CrawlerClient } from "../services/crawler/crawler.client";
import { CrawlerExtractor } from "../services/crawler/crawler.extractor";
import { CrawlerService } from "../services/crawler/crawler.service";
import { NormalizationService } from "../services/normalization/normalization.service";
import { ok } from "../shared/http/response";

const crawlUrlBodySchema = z.object({
  url: z.string().url(),
  timeoutMs: z.number().int().positive().optional(),
});

export async function enrichmentRoutes(app: FastifyInstance) {
  const businessesService = new BusinessesService(new BusinessesRepository());
  const socialProfilesService = new SocialProfilesService(new SocialProfilesRepository());
  const phonesService = new PhonesService(new PhonesRepository());
  const sourcesService = new SourcesService(new SourcesRepository());
  const metricsService = new MetricsService(new MetricsRepository(), new BusinessesRepository());
  const normalizationService = new NormalizationService();
  const crawlerService = new CrawlerService(
    new CrawlerClient(),
    new CrawlerExtractor(),
    businessesService,
    socialProfilesService,
    phonesService,
    sourcesService,
    metricsService,
    normalizationService,
  );

  app.post("/enrichment/crawl", async (request: FastifyRequest, reply: FastifyReply) => {
    const body = crawlUrlBodySchema.parse(request.body);
    const result = await crawlerService.crawlWebsite({
      url: body.url,
      ...(body.timeoutMs !== undefined ? { timeoutMs: body.timeoutMs } : {}),
    });
    return reply.send(ok(result));
  });

  app.post(
    "/enrichment/business/:businessId",
    async (request: FastifyRequest<{ Params: { businessId: string } }>, reply: FastifyReply) => {
      const result = await crawlerService.enrichBusinessWebsite(request.params.businessId);
      return reply.send(ok(result));
    },
  );
}
