import { z } from "zod";
import { JobStatus } from "../../generated/prisma/enums";

export const listJobsQuerySchema = z.object({
  jobType: z.string().optional(),
  status: z.nativeEnum(JobStatus).optional(),
});

export const enqueueJobBodySchema = z.object({
  jobType: z.string().min(1),
  payload: z.unknown().optional(),
});

export const updateJobBodySchema = z.object({
  status: z.nativeEnum(JobStatus).optional(),
  result: z.unknown().optional(),
  error: z.string().optional(),
});
