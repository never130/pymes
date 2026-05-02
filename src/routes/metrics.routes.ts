import { FastifyInstance } from "fastify";
import { BusinessesRepository } from "../modules/businesses/businesses.repository";
import { MetricsController } from "../modules/metrics/metrics.controller";
import { MetricsRepository } from "../modules/metrics/metrics.repository";
import { MetricsService } from "../modules/metrics/metrics.service";

export async function metricsRoutes(app: FastifyInstance) {
  const repository = new MetricsRepository();
  const businessesRepository = new BusinessesRepository();
  const service = new MetricsService(repository, businessesRepository);
  const controller = new MetricsController(service);

  app.get("/metrics", controller.list);
  app.post("/metrics", controller.upsert);
  app.post("/metrics/recalculate/:businessId", controller.recalculate);
}
