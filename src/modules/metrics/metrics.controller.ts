import { FastifyReply, FastifyRequest } from "fastify";
import { ok } from "../../shared/http/response";
import { createMetricsBodySchema, listMetricsQuerySchema } from "./metrics.schemas";
import { MetricsService } from "./metrics.service";

export class MetricsController {
  constructor(private readonly service: MetricsService) {}

  list = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = listMetricsQuerySchema.parse(request.query);

    const metrics = await this.service.list({
      ...(query.businessId ? { businessId: query.businessId } : {}),
      ...(query.hasInstagram !== undefined ? { hasInstagram: query.hasInstagram } : {}),
      ...(query.hasFacebook !== undefined ? { hasFacebook: query.hasFacebook } : {}),
      ...(query.hasWhatsapp !== undefined ? { hasWhatsapp: query.hasWhatsapp } : {}),
    });

    return reply.send(ok(metrics));
  };

  upsert = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = createMetricsBodySchema.parse(request.body);

    const metrics = await this.service.upsert({
      businessId: body.businessId,
      ...(body.googleRating !== undefined ? { googleRating: body.googleRating } : {}),
      ...(body.googleReviewsCount !== undefined ? { googleReviewsCount: body.googleReviewsCount } : {}),
      ...(body.hasWebsite !== undefined ? { hasWebsite: body.hasWebsite } : {}),
      ...(body.hasInstagram !== undefined ? { hasInstagram: body.hasInstagram } : {}),
      ...(body.hasFacebook !== undefined ? { hasFacebook: body.hasFacebook } : {}),
      ...(body.hasWhatsapp !== undefined ? { hasWhatsapp: body.hasWhatsapp } : {}),
      ...(body.estimatedSocialPresenceScore !== undefined
        ? { estimatedSocialPresenceScore: body.estimatedSocialPresenceScore }
        : {}),
      ...(body.popularityScore !== undefined ? { popularityScore: body.popularityScore } : {}),
    });

    return reply.code(201).send(ok(metrics));
  };

  recalculate = async (
    request: FastifyRequest<{ Params: { businessId: string } }>,
    reply: FastifyReply,
  ) => {
    const metrics = await this.service.recalculateMetrics(request.params.businessId);
    return reply.send(ok(metrics));
  };
}
