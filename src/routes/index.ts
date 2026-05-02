import { FastifyInstance } from "fastify";
import { businessesRoutes } from "./businesses.routes";
import { discoveryRoutes } from "./discovery.routes";
import { enrichmentRoutes } from "./enrichment.routes";
import { jobsRoutes } from "./jobs.routes";
import { metricsRoutes } from "./metrics.routes";
import { phonesRoutes } from "./phones.routes";
import { reviewRoutes } from "./review.routes";
import { socialProfilesRoutes } from "./social-profiles.routes";
import { sourcesRoutes } from "./sources.routes";

export async function registerRoutes(app: FastifyInstance) {
  app.get("/", async () => ({
    service: "buscador-de-pymes",
    status: "ok",
    docs: {
      health: "/health",
      api: "/api",
    },
  }));

  app.get("/health", async () => ({
    status: "ok",
    service: "buscador-de-pymes",
  }));

  await app.register(businessesRoutes, { prefix: "/api" });
  await app.register(sourcesRoutes, { prefix: "/api" });
  await app.register(phonesRoutes, { prefix: "/api" });
  await app.register(socialProfilesRoutes, { prefix: "/api" });
  await app.register(metricsRoutes, { prefix: "/api" });
  await app.register(discoveryRoutes, { prefix: "/api" });
  await app.register(enrichmentRoutes, { prefix: "/api" });
  await app.register(reviewRoutes, { prefix: "/api" });
  await app.register(jobsRoutes, { prefix: "/api" });
}
