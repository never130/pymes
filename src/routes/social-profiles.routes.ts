import { FastifyInstance } from "fastify";
import { SocialProfilesController } from "../modules/social-profiles/social-profiles.controller";
import { SocialProfilesRepository } from "../modules/social-profiles/social-profiles.repository";
import { SocialProfilesService } from "../modules/social-profiles/social-profiles.service";

export async function socialProfilesRoutes(app: FastifyInstance) {
  const repository = new SocialProfilesRepository();
  const service = new SocialProfilesService(repository);
  const controller = new SocialProfilesController(service);

  app.get("/social-profiles", controller.list);
  app.post("/social-profiles", controller.create);
}
