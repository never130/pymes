import { JobStatus } from "../../generated/prisma/enums";
import { CrawlJob } from "../../generated/prisma/client";
import { BusinessesService } from "../businesses/businesses.service";
import { MetricsService } from "../metrics/metrics.service";
import { ReviewService } from "../review/review.service";
import { CrawlerService } from "../../services/crawler/crawler.service";
import { DedupeService } from "../../services/dedupe/dedupe.service";
import { PlacesService } from "../../services/places/places.service";
import { EnqueueJobInput, JobListFilters } from "./jobs.types";
import { JobsRepository } from "./jobs.repository";
import { AppError } from "../../shared/errors/app-error";

type DiscoveryPayload = {
  city: string;
  query: string;
  lat: number;
  lng: number;
  radiusMeters?: number;
  pageToken?: string;
};

type EnrichmentBatchPayload = {
  limit: number;
};

export class JobsService {
  constructor(
    private readonly repository: JobsRepository,
    private readonly placesService: PlacesService,
    private readonly crawlerService: CrawlerService,
    private readonly metricsService: MetricsService,
    private readonly businessesService: BusinessesService,
    private readonly dedupeService: DedupeService,
    private readonly reviewService: ReviewService,
  ) {}

  async list(filters: JobListFilters) {
    return this.repository.list(filters);
  }

  async getById(id: string) {
    return this.repository.findById(id);
  }

  async enqueue(input: EnqueueJobInput) {
    return this.repository.create(input);
  }

  async enqueueDiscovery(payload: DiscoveryPayload) {
    return this.repository.create({
      jobType: "discovery",
      payload,
    });
  }

  async enqueueRescore(businessId?: string) {
    return this.repository.create({
      jobType: "rescore",
      payload: businessId ? { businessId } : { mode: "all" },
    });
  }

  async enqueueEnrichment(businessId: string) {
    return this.repository.create({
      jobType: "enrichment",
      payload: { businessId },
    });
  }

  async enqueueBatchEnrichment(limit: number) {
    return this.repository.create({
      jobType: "batch_enrichment",
      payload: { limit } satisfies EnrichmentBatchPayload,
    });
  }

  async enqueueDedupeScan(minScore = 95) {
    return this.repository.create({
      jobType: "dedupe_scan",
      payload: { minScore },
    });
  }

  async executeJob(job: CrawlJob) {
    switch (job.jobType) {
      case "discovery":
        return this.processDiscovery(job.payload as DiscoveryPayload);
      case "rescore":
        return this.processRescore(job.payload as { businessId?: string; mode?: string });
      case "enrichment":
        return this.processEnrichment(job.payload as { businessId?: string });
      case "batch_enrichment":
        return this.processBatchEnrichment(job.payload as EnrichmentBatchPayload);
      case "dedupe_scan":
        return this.processDedupeScan(job.payload as { minScore?: number });
      default:
        throw new AppError(`Tipo de job no soportado: ${job.jobType}`, 400);
    }
  }

  async claimNextRunnableJob(staleThresholdMs: number) {
    return this.repository.claimNextRunnable(staleThresholdMs);
  }

  async markJobCompleted(jobId: string, result: unknown) {
    return this.repository.update(jobId, {
      status: JobStatus.completed,
      result,
      error: null,
      finishedAt: new Date(),
    });
  }

  async markJobFailed(job: CrawlJob, errorMessage: string, retryBackoffMs: number) {
    const hasMoreAttempts = job.attemptCount < job.maxAttempts;

    if (hasMoreAttempts) {
      return this.repository.update(job.id, {
        status: JobStatus.pending,
        error: errorMessage,
        availableAt: new Date(Date.now() + retryBackoffMs),
        startedAt: null,
        finishedAt: new Date(),
      });
    }

    return this.repository.update(job.id, {
      status: JobStatus.failed,
      error: errorMessage,
      finishedAt: new Date(),
    });
  }

  private async processDiscovery(payload: DiscoveryPayload) {
    const result = await this.placesService.discoverAndPersist(payload);

    for (const item of result.items) {
      const candidates = await this.dedupeService.findDuplicateCandidates(item.businessId);

      for (const candidate of candidates.filter((entry) => entry.score < 100)) {
        await this.reviewService.createIfPendingSimilar(item.businessId, "duplicate_candidate", candidate);
      }
    }

    return result;
  }

  private async processRescore(payload: { businessId?: string; mode?: string }) {
    const businesses = payload.businessId ? [{ id: payload.businessId }] : await this.businessesService.listAll();
    const processed: string[] = [];

    for (const business of businesses) {
      await this.metricsService.recalculateMetrics(business.id);
      processed.push(business.id);
    }

    return {
      count: processed.length,
      businessIds: processed,
    };
  }

  private async processEnrichment(payload: { businessId?: string }) {
    if (!payload.businessId) {
      throw new AppError("El job de enrichment requiere businessId.", 400);
    }

    return this.crawlerService.enrichBusinessWebsite(payload.businessId);
  }

  private async processBatchEnrichment(payload: EnrichmentBatchPayload) {
    const limit = payload.limit ?? 25;
    return this.crawlerService.enrichBatch(limit);
  }

  private async processDedupeScan(payload: { minScore?: number }) {
    const minScore = payload.minScore ?? 95;
    const candidates = await this.dedupeService.listGlobalDuplicateCandidates();
    const mergeable = candidates.filter((candidate) => candidate.score >= minScore);
    const ambiguous = candidates.filter((candidate) => candidate.score < minScore && candidate.score >= 70);
    const merged = await this.dedupeService.mergeSafeDuplicates(minScore);
    const createdReviews = [];

    for (const candidate of ambiguous) {
      const review = await this.reviewService.createIfPendingSimilar(
        candidate.businessId,
        "duplicate_candidate",
        candidate,
      );
      createdReviews.push(review.id);
    }

    return {
      totalCandidates: candidates.length,
      mergeableCandidates: mergeable.length,
      mergedCount: merged.length,
      merged,
      reviewCount: createdReviews.length,
      reviewIds: createdReviews,
    };
  }
}
