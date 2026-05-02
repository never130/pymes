import { FastifyReply, FastifyRequest } from "fastify";
import { ok } from "../../shared/http/response";
import {
  createSocialProfileBodySchema,
  listSocialProfilesQuerySchema,
} from "./social-profiles.schemas";
import { SocialProfilesService } from "./social-profiles.service";

export class SocialProfilesController {
  constructor(private readonly service: SocialProfilesService) {}

  list = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = listSocialProfilesQuerySchema.parse(request.query);

    const profiles = await this.service.list({
      ...(query.businessId ? { businessId: query.businessId } : {}),
      ...(query.platform ? { platform: query.platform } : {}),
      ...(query.isOfficial !== undefined ? { isOfficial: query.isOfficial } : {}),
    });

    return reply.send(ok(profiles));
  };

  create = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = createSocialProfileBodySchema.parse(request.body);

    const profile = await this.service.create({
      businessId: body.businessId,
      platform: body.platform,
      url: body.url,
      sourceType: body.sourceType,
      ...(body.username ? { username: body.username } : {}),
      ...(body.isOfficial !== undefined ? { isOfficial: body.isOfficial } : {}),
      ...(body.confidenceScore !== undefined ? { confidenceScore: body.confidenceScore } : {}),
      ...(body.sourceUrl ? { sourceUrl: body.sourceUrl } : {}),
      ...(body.lastCheckedAt ? { lastCheckedAt: body.lastCheckedAt } : {}),
    });

    return reply.code(201).send(ok(profile));
  };
}
