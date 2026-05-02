import { JobStatus } from "../../generated/prisma/enums";

export type JobListFilters = {
  jobType?: string;
  status?: JobStatus;
};

export type EnqueueJobInput = {
  jobType: string;
  payload?: unknown;
  maxAttempts?: number;
};

export type UpdateJobInput = {
  status?: JobStatus;
  result?: unknown | null;
  error?: string | null;
  attemptCount?: number;
  maxAttempts?: number;
  availableAt?: Date;
  startedAt?: Date | null;
  finishedAt?: Date | null;
};
