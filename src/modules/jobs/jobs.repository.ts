import { JobStatus } from "../../generated/prisma/enums";
import { Prisma } from "../../generated/prisma/client";
import { prisma } from "../../shared/db/prisma";
import { EnqueueJobInput, JobListFilters, UpdateJobInput } from "./jobs.types";

export class JobsRepository {
  async list(filters: JobListFilters) {
    const where: Prisma.CrawlJobWhereInput = {
      ...(filters.jobType ? { jobType: filters.jobType } : {}),
      ...(filters.status ? { status: filters.status } : {}),
    };

    return prisma.crawlJob.findMany({
      where,
      orderBy: [{ createdAt: "desc" }],
    });
  }

  async findById(id: string) {
    return prisma.crawlJob.findUnique({
      where: { id },
    });
  }

  async create(input: EnqueueJobInput) {
    return prisma.crawlJob.create({
      data: {
        jobType: input.jobType,
        ...(input.payload !== undefined ? { payload: input.payload as Prisma.InputJsonValue } : {}),
        ...(input.maxAttempts !== undefined ? { maxAttempts: input.maxAttempts } : {}),
      },
    });
  }

  async update(id: string, input: UpdateJobInput) {
    return prisma.crawlJob.update({
      where: { id },
      data: {
        ...(input.status !== undefined ? { status: input.status } : {}),
        ...(input.result !== undefined
          ? {
              result:
                input.result === null ? Prisma.JsonNull : (input.result as Prisma.InputJsonValue),
            }
          : {}),
        ...(input.error !== undefined ? { error: input.error } : {}),
        ...(input.attemptCount !== undefined ? { attemptCount: input.attemptCount } : {}),
        ...(input.maxAttempts !== undefined ? { maxAttempts: input.maxAttempts } : {}),
        ...(input.availableAt !== undefined ? { availableAt: input.availableAt } : {}),
        ...(input.startedAt !== undefined ? { startedAt: input.startedAt } : {}),
        ...(input.finishedAt !== undefined ? { finishedAt: input.finishedAt } : {}),
      },
    });
  }

  async claimNextRunnable(staleThresholdMs: number) {
    const now = new Date();
    const staleBefore = new Date(now.getTime() - staleThresholdMs);

    const candidates = await prisma.crawlJob.findMany({
      where: {
        OR: [
          {
            status: JobStatus.pending,
            availableAt: {
              lte: now,
            },
          },
          {
            status: JobStatus.running,
            startedAt: {
              lte: staleBefore,
            },
          },
        ],
      },
      orderBy: [{ availableAt: "asc" }, { createdAt: "asc" }],
      take: 20,
    });
    const nextJob = candidates.find((job) => job.attemptCount < job.maxAttempts) ?? null;

    if (!nextJob) {
      return null;
    }

    const claimWhere: Prisma.CrawlJobWhereInput = {
      id: nextJob.id,
      status: nextJob.status,
      attemptCount: nextJob.attemptCount,
      availableAt: nextJob.availableAt,
      ...(nextJob.status === JobStatus.running ? { startedAt: nextJob.startedAt } : {}),
    };

    const claimed = await prisma.crawlJob.updateMany({
      where: claimWhere,
      data: {
        status: JobStatus.running,
        startedAt: now,
        finishedAt: null,
        availableAt: now,
        error: null,
        attemptCount: {
          increment: 1,
        },
      },
    });

    if (claimed.count === 0) {
      return null;
    }

    return this.findById(nextJob.id);
  }
}
