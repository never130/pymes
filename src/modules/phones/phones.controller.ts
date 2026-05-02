import { FastifyReply, FastifyRequest } from "fastify";
import { ok } from "../../shared/http/response";
import { createPhoneBodySchema, listPhonesQuerySchema } from "./phones.schemas";
import { PhonesService } from "./phones.service";

export class PhonesController {
  constructor(private readonly service: PhonesService) {}

  list = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = listPhonesQuerySchema.parse(request.query);

    const phones = await this.service.list({
      ...(query.businessId ? { businessId: query.businessId } : {}),
      ...(query.isWhatsapp !== undefined ? { isWhatsapp: query.isWhatsapp } : {}),
    });

    return reply.send(ok(phones));
  };

  create = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = createPhoneBodySchema.parse(request.body);

    const phone = await this.service.create({
      businessId: body.businessId,
      phoneRaw: body.phoneRaw,
      sourceType: body.sourceType,
      ...(body.phoneNormalized ? { phoneNormalized: body.phoneNormalized } : {}),
      ...(body.isWhatsapp !== undefined ? { isWhatsapp: body.isWhatsapp } : {}),
      ...(body.confidenceScore !== undefined ? { confidenceScore: body.confidenceScore } : {}),
      ...(body.sourceUrl ? { sourceUrl: body.sourceUrl } : {}),
    });

    return reply.code(201).send(ok(phone));
  };
}
