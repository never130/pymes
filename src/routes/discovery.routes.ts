import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";
import { BusinessesRepository } from "../modules/businesses/businesses.repository";
import { BusinessesService } from "../modules/businesses/businesses.service";
import { MetricsRepository } from "../modules/metrics/metrics.repository";
import { MetricsService } from "../modules/metrics/metrics.service";
import { PhonesRepository } from "../modules/phones/phones.repository";
import { PhonesService } from "../modules/phones/phones.service";
import { ReviewRepository } from "../modules/review/review.repository";
import { ReviewService } from "../modules/review/review.service";
import { SourcesRepository } from "../modules/sources/sources.repository";
import { SourcesService } from "../modules/sources/sources.service";
import { DedupeService } from "../services/dedupe/dedupe.service";
import { NormalizationService } from "../services/normalization/normalization.service";
import { PlacesClient } from "../services/places/places.client";
import { PlacesMapper } from "../services/places/places.mapper";
import { PlacesService } from "../services/places/places.service";
import { ok } from "../shared/http/response";

const discoveryBodySchema = z.object({
  city: z.string().min(1),
  query: z.string().min(1),
  lat: z.number(),
  lng: z.number(),
  radiusMeters: z.number().int().positive().optional(),
  pageToken: z.string().optional(),
});

export async function discoveryRoutes(app: FastifyInstance) {
  const businessesRepository = new BusinessesRepository();
  const businessesService = new BusinessesService(businessesRepository);
  const sourcesService = new SourcesService(new SourcesRepository());
  const phonesService = new PhonesService(new PhonesRepository());
  const metricsService = new MetricsService(new MetricsRepository(), businessesRepository);
  const reviewService = new ReviewService(new ReviewRepository());
  const normalizationService = new NormalizationService();
  const placesService = new PlacesService(
    new PlacesClient(),
    new PlacesMapper(normalizationService),
    businessesService,
    sourcesService,
    phonesService,
    metricsService,
    normalizationService,
  );
  const dedupeService = new DedupeService(businessesRepository);

  app.post("/discovery/places/search", async (request: FastifyRequest, reply: FastifyReply) => {
    const body = discoveryBodySchema.parse(request.body);
    const result = await placesService.search({
      city: body.city,
      query: body.query,
      lat: body.lat,
      lng: body.lng,
      ...(body.radiusMeters !== undefined ? { radiusMeters: body.radiusMeters } : {}),
      ...(body.pageToken ? { pageToken: body.pageToken } : {}),
    });
    return reply.send(ok(result));
  });

  app.post("/discovery/places/persist", async (request: FastifyRequest, reply: FastifyReply) => {
    const body = discoveryBodySchema.parse(request.body);
    const result = await placesService.discoverAndPersist({
      city: body.city,
      query: body.query,
      lat: body.lat,
      lng: body.lng,
      ...(body.radiusMeters !== undefined ? { radiusMeters: body.radiusMeters } : {}),
      ...(body.pageToken ? { pageToken: body.pageToken } : {}),
    });
    return reply.send(ok(result));
  });

  app.get(
    "/dedupe/:businessId",
    async (request: FastifyRequest<{ Params: { businessId: string } }>, reply: FastifyReply) => {
      const result = await dedupeService.findDuplicateCandidates(request.params.businessId);
      return reply.send(ok(result));
    },
  );

  app.get("/dedupe", async (_request: FastifyRequest, reply: FastifyReply) => {
    const result = await dedupeService.listGlobalDuplicateCandidates();
    return reply.send(ok(result));
  });

  app.post("/dedupe/merge", async (request: FastifyRequest, reply: FastifyReply) => {
    const body = z
      .object({
        primaryId: z.string().uuid(),
        duplicateId: z.string().uuid(),
      })
      .parse(request.body);

    const result = await businessesService.mergeBusinesses(body.primaryId, body.duplicateId);
    return reply.send(ok(result));
  });

  app.post(
    "/dedupe/:businessId/review",
    async (request: FastifyRequest<{ Params: { businessId: string } }>, reply: FastifyReply) => {
      const candidates = await dedupeService.findDuplicateCandidates(request.params.businessId);
      const created = [];

      for (const candidate of candidates.filter((item) => item.score < 100)) {
        const item = await reviewService.createIfPendingSimilar(
          request.params.businessId,
          "duplicate_candidate",
          candidate,
        );
        created.push(item);
      }

      return reply.send(ok(created));
    },
  );
}
