import { FastifyInstance } from "fastify";
import { PhonesController } from "../modules/phones/phones.controller";
import { PhonesRepository } from "../modules/phones/phones.repository";
import { PhonesService } from "../modules/phones/phones.service";

export async function phonesRoutes(app: FastifyInstance) {
  const repository = new PhonesRepository();
  const service = new PhonesService(repository);
  const controller = new PhonesController(service);

  app.get("/phones", controller.list);
  app.post("/phones", controller.create);
}
