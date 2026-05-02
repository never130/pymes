import { env } from "../config/env";
import { JobsService } from "../modules/jobs/jobs.service";

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export class JobWorker {
  private stopping = false;
  private processing = false;

  constructor(
    private readonly jobsService: JobsService,
    private readonly pollIntervalMs = env.workerPollIntervalMs,
    private readonly staleThresholdMs = env.workerStaleJobThresholdMs,
    private readonly retryBackoffMs = env.workerRetryBackoffMs,
  ) {}

  async runOnce() {
    if (this.processing) {
      return false;
    }

    this.processing = true;

    try {
      const job = await this.jobsService.claimNextRunnableJob(this.staleThresholdMs);

      if (!job) {
        return false;
      }

      try {
        const result = await this.jobsService.executeJob(job);
        await this.jobsService.markJobCompleted(job.id, result);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Error desconocido ejecutando worker.";
        await this.jobsService.markJobFailed(job, message, this.retryBackoffMs);
      }

      return true;
    } finally {
      this.processing = false;
    }
  }

  async runLoop() {
    while (!this.stopping) {
      const processed = await this.runOnce();

      if (!processed) {
        await sleep(this.pollIntervalMs);
      }
    }
  }

  stop() {
    this.stopping = true;
  }
}
