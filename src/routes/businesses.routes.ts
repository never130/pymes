import { FastifyInstance } from "fastify";
import { BusinessesController } from "../modules/businesses/businesses.controller";
import { BusinessesRepository } from "../modules/businesses/businesses.repository";
import { BusinessesService } from "../modules/businesses/businesses.service";

export async function businessesRoutes(app: FastifyInstance) {
  const repository = new BusinessesRepository();
  const service = new BusinessesService(repository);
  const controller = new BusinessesController(service);

  app.get("/businesses", controller.list);
  app.get("/businesses/:id", controller.getById);
  app.post("/businesses", controller.create);
}
