import { FastifyInstance } from "fastify";
import { ReviewController } from "../modules/review/review.controller";
import { ReviewRepository } from "../modules/review/review.repository";
import { ReviewService } from "../modules/review/review.service";

export async function reviewRoutes(app: FastifyInstance) {
  const repository = new ReviewRepository();
  const service = new ReviewService(repository);
  const controller = new ReviewController(service);

  app.get("/review", controller.list);
  app.post("/review", controller.create);
  app.patch("/review/:id", controller.resolve);
}
