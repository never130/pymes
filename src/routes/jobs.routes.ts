import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";
import { BusinessesRepository } from "../modules/businesses/businesses.repository";
import { BusinessesService } from "../modules/businesses/businesses.service";
import { JobsController } from "../modules/jobs/jobs.controller";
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
import { ok } from "../shared/http/response";

const discoveryJobBodySchema = z.object({
  city: z.string().min(1),
  query: z.string().min(1),
  lat: z.number(),
  lng: z.number(),
  radiusMeters: z.number().int().positive().optional(),
  pageToken: z.string().optional(),
});

const rescoreJobBodySchema = z.object({
  businessId: z.string().uuid().optional(),
});

const enrichmentJobBodySchema = z.object({
  businessId: z.string().uuid(),
});

const batchEnrichmentJobBodySchema = z.object({
  limit: z.number().int().positive().max(200).default(25),
});

const dedupeScanJobBodySchema = z.object({
  minScore: z.number().int().min(70).max(100).default(95),
});

export async function jobsRoutes(app: FastifyInstance) {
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
  const jobsService = new JobsService(
    new JobsRepository(),
    placesService,
    crawlerService,
    metricsService,
    businessesService,
    new DedupeService(businessesRepository),
    reviewService,
  );
  const controller = new JobsController(jobsService);

  app.get("/jobs", controller.list);
  app.get("/jobs/:id", controller.getById);
  app.post("/jobs", controller.enqueue);

  app.post("/jobs/discovery", async (request: FastifyRequest, reply: FastifyReply) => {
    const body = discoveryJobBodySchema.parse(request.body);

    const job = await jobsService.enqueueDiscovery({
      city: body.city,
      query: body.query,
      lat: body.lat,
      lng: body.lng,
      ...(body.radiusMeters !== undefined ? { radiusMeters: body.radiusMeters } : {}),
      ...(body.pageToken ? { pageToken: body.pageToken } : {}),
    });

    return reply.code(201).send(ok(job));
  });

  app.post("/jobs/rescore", async (request: FastifyRequest, reply: FastifyReply) => {
    const body = rescoreJobBodySchema.parse(request.body);
    const job = await jobsService.enqueueRescore(body.businessId);
    return reply.code(201).send(ok(job));
  });

  app.post("/jobs/enrichment", async (request: FastifyRequest, reply: FastifyReply) => {
    const body = enrichmentJobBodySchema.parse(request.body);
    const job = await jobsService.enqueueEnrichment(body.businessId);
    return reply.code(201).send(ok(job));
  });

  app.post("/jobs/enrichment/batch", async (request: FastifyRequest, reply: FastifyReply) => {
    const body = batchEnrichmentJobBodySchema.parse(request.body);
    const job = await jobsService.enqueueBatchEnrichment(body.limit);
    return reply.code(201).send(ok(job));
  });

  app.post("/jobs/dedupe-scan", async (request: FastifyRequest, reply: FastifyReply) => {
    const body = dedupeScanJobBodySchema.parse(request.body);
    const job = await jobsService.enqueueDedupeScan(body.minScore);
    return reply.code(201).send(ok(job));
  });
}
