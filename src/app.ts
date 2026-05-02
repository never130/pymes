import Fastify from "fastify";
import { ZodError } from "zod";
import { env } from "./config/env";
import { registerRoutes } from "./routes";
import { AppError } from "./shared/errors/app-error";

export function buildApp() {
  const app = Fastify({
    logger: env.nodeEnv === "development",
  });

  app.setErrorHandler((error, request, reply) => {
    request.log.error(error);

    if (error instanceof ZodError) {
      return reply.status(400).send({
        error: "ValidationError",
        message: "La solicitud no es valida.",
        details: error.flatten(),
      });
    }

    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        error: error.name,
        message: error.message,
      });
    }

    return reply.status(500).send({
      error: "InternalServerError",
      message: "Ocurrio un error inesperado.",
    });
  });

  app.register(registerRoutes);

  return app;
}
