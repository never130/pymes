import { FastifyReply, FastifyRequest } from "fastify";
import { ok } from "../../shared/http/response";
import { createBusinessBodySchema, listBusinessesQuerySchema } from "./businesses.schemas";
import { BusinessesService } from "./businesses.service";

export class BusinessesController {
  constructor(private readonly service: BusinessesService) {}

  list = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = listBusinessesQuerySchema.parse(request.query);

    const result = await this.service.list(
      {
        ...(query.search ? { search: query.search } : {}),
        ...(query.category ? { category: query.category } : {}),
        ...(query.city ? { city: query.city } : {}),
        ...(query.hasWebsite !== undefined ? { hasWebsite: query.hasWebsite } : {}),
      },
      {
        page: query.page,
        pageSize: query.pageSize,
      },
    );

    return reply.send(ok(result));
  };

  getById = async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const business = await this.service.getById(request.params.id);
    return reply.send(ok(business));
  };

  create = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = createBusinessBodySchema.parse(request.body);
    const business = await this.service.create({
      name: body.name,
      normalizedName: body.normalizedName,
      city: body.city,
      ...(body.category ? { category: body.category } : {}),
      ...(body.province ? { province: body.province } : {}),
      ...(body.country ? { country: body.country } : {}),
      ...(body.website ? { website: body.website } : {}),
      ...(body.address ? { address: body.address } : {}),
      ...(body.googlePlaceId ? { googlePlaceId: body.googlePlaceId } : {}),
      ...(body.googleMapsUrl ? { googleMapsUrl: body.googleMapsUrl } : {}),
      ...(body.lat !== undefined ? { lat: body.lat } : {}),
      ...(body.lng !== undefined ? { lng: body.lng } : {}),
    });

    return reply.code(201).send(ok(business));
  };
}
