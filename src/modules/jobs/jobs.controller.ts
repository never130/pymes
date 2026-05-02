import { FastifyReply, FastifyRequest } from "fastify";
import { ok } from "../../shared/http/response";
import { enqueueJobBodySchema, listJobsQuerySchema } from "./jobs.schemas";
import { JobsService } from "./jobs.service";

export class JobsController {
  constructor(private readonly service: JobsService) {}

  list = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = listJobsQuerySchema.parse(request.query);

    const jobs = await this.service.list({
      ...(query.jobType ? { jobType: query.jobType } : {}),
      ...(query.status ? { status: query.status } : {}),
    });

    return reply.send(ok(jobs));
  };

  getById = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) => {
    const job = await this.service.getById(request.params.id);
    return reply.send(ok(job));
  };

  enqueue = async (request: FastifyRequest, reply: FastifyReply) => {
    const body = enqueueJobBodySchema.parse(request.body);

    const job = await this.service.enqueue({
      jobType: body.jobType,
      ...(body.payload !== undefined ? { payload: body.payload } : {}),
    });

    return reply.code(201).send(ok(job));
  };
}
