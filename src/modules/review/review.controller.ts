import { FastifyReply, FastifyRequest } from "fastify";
import { ok } from "../../shared/http/response";
import { createReviewBodySchema, listReviewQuerySchema, resolveReviewBodySchema } from "./review.schemas";
import { ReviewService } from "./review.service";

export class ReviewController {
  constructor(private readonly service: ReviewService) {}

  list = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = listReviewQuerySchema.parse(request.query);

    const items = await this.service.list({
      ...(query.businessId ? { businessId: query.businessId } : {}),
      ...(query.status ? { status: query.status } : {}),
    });

    return reply.send(ok(items));
  };

  create = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = createReviewBodySchema.parse(request.body);

    const item = await this.service.create({
      businessId: body.businessId,
      issueType: body.issueType,
      ...(body.details !== undefined ? { details: body.details } : {}),
    });

    return reply.code(201).send(ok(item));
  };

  resolve = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) => {
    const body = resolveReviewBodySchema.parse(request.body);

    const item = await this.service.resolve(request.params.id, {
      status: body.status,
      ...(body.details !== undefined ? { details: body.details } : {}),
    });

    return reply.send(ok(item));
  };
}
