import { FastifyReply, FastifyRequest } from "fastify";
import { ok } from "../../shared/http/response";
import { createSourceBodySchema, listSourcesQuerySchema } from "./sources.schemas";
import { SourcesService } from "./sources.service";

export class SourcesController {
  constructor(private readonly service: SourcesService) {}

  list = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = listSourcesQuerySchema.parse(request.query);

    const sources = await this.service.list({
      ...(query.businessId ? { businessId: query.businessId } : {}),
      ...(query.sourceType ? { sourceType: query.sourceType } : {}),
    });

    return reply.send(ok(sources));
  };

  create = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = createSourceBodySchema.parse(request.body);
    const source = await this.service.create({
      sourceType: body.sourceType,
      ...(body.businessId ? { businessId: body.businessId } : {}),
      ...(body.externalId ? { externalId: body.externalId } : {}),
      ...(body.sourceUrl ? { sourceUrl: body.sourceUrl } : {}),
      ...(body.rawPayload !== undefined ? { rawPayload: body.rawPayload } : {}),
    });

    return reply.code(201).send(ok(source));
  };
}
