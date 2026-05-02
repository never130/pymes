import { FastifyInstance } from "fastify";
import { SourcesController } from "../modules/sources/sources.controller";
import { SourcesRepository } from "../modules/sources/sources.repository";
import { SourcesService } from "../modules/sources/sources.service";

export async function sourcesRoutes(app: FastifyInstance) {
  const repository = new SourcesRepository();
  const service = new SourcesService(repository);
  const controller = new SourcesController(service);

  app.get("/sources", controller.list);
  app.post("/sources", controller.create);
}
