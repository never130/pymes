import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  LOG_LEVEL: z.string().default("info"),
  APP_NAME: z.string().default("buscador-de-pymes"),
  DATABASE_URL: z.string().min(1),
  GOOGLE_PLACES_API_KEY: z.string().optional(),
  GOOGLE_PLACES_DEFAULT_RADIUS_METERS: z.coerce.number().int().positive().default(2500),
  GOOGLE_PLACES_MAX_PAGES: z.coerce.number().int().positive().default(3),
  SEARCH_PROVIDER: z.string().default("google"),
  SEARCH_API_KEY: z.string().optional(),
  SEARCH_ENGINE_ID: z.string().optional(),
  CRAWLER_TIMEOUT_MS: z.coerce.number().int().positive().default(20000),
  CRAWLER_MAX_REDIRECTS: z.coerce.number().int().positive().default(5),
  CRAWLER_CONCURRENCY: z.coerce.number().int().positive().default(4),
  CRAWLER_USER_AGENT: z.string().default("BuscadorPymesBot/1.0"),
  QUEUE_PROVIDER: z.enum(["database", "redis"]).default("database"),
  REDIS_URL: z.string().optional(),
  DISCOVERY_BATCH_SIZE: z.coerce.number().int().positive().default(50),
  ENRICHMENT_BATCH_SIZE: z.coerce.number().int().positive().default(25),
  RESCORE_BATCH_SIZE: z.coerce.number().int().positive().default(100),
  WORKER_POLL_INTERVAL_MS: z.coerce.number().int().positive().default(3000),
  WORKER_STALE_JOB_THRESHOLD_MS: z.coerce.number().int().positive().default(300000),
  WORKER_RETRY_BACKOFF_MS: z.coerce.number().int().positive().default(15000),
  DEFAULT_CITY: z.string().default("Rio Grande"),
  DEFAULT_PROVINCE: z.string().default("Tierra del Fuego"),
  DEFAULT_COUNTRY: z.string().default("Argentina"),
  ADMIN_APP_URL: z.string().url().default("http://localhost:3001"),
  API_BASE_URL: z.string().url().default("http://localhost:3000"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Configuracion invalida:", parsed.error.flatten().fieldErrors);
  throw new Error("No se pudo cargar la configuracion de entorno.");
}

export const env = {
  nodeEnv: parsed.data.NODE_ENV,
  port: parsed.data.PORT,
  logLevel: parsed.data.LOG_LEVEL,
  appName: parsed.data.APP_NAME,
  databaseUrl: parsed.data.DATABASE_URL,
  googlePlacesApiKey: parsed.data.GOOGLE_PLACES_API_KEY,
  googlePlacesDefaultRadiusMeters: parsed.data.GOOGLE_PLACES_DEFAULT_RADIUS_METERS,
  googlePlacesMaxPages: parsed.data.GOOGLE_PLACES_MAX_PAGES,
  searchProvider: parsed.data.SEARCH_PROVIDER,
  searchApiKey: parsed.data.SEARCH_API_KEY,
  searchEngineId: parsed.data.SEARCH_ENGINE_ID,
  crawlerTimeoutMs: parsed.data.CRAWLER_TIMEOUT_MS,
  crawlerMaxRedirects: parsed.data.CRAWLER_MAX_REDIRECTS,
  crawlerConcurrency: parsed.data.CRAWLER_CONCURRENCY,
  crawlerUserAgent: parsed.data.CRAWLER_USER_AGENT,
  queueProvider: parsed.data.QUEUE_PROVIDER,
  redisUrl: parsed.data.REDIS_URL,
  discoveryBatchSize: parsed.data.DISCOVERY_BATCH_SIZE,
  enrichmentBatchSize: parsed.data.ENRICHMENT_BATCH_SIZE,
  rescoreBatchSize: parsed.data.RESCORE_BATCH_SIZE,
  workerPollIntervalMs: parsed.data.WORKER_POLL_INTERVAL_MS,
  workerStaleJobThresholdMs: parsed.data.WORKER_STALE_JOB_THRESHOLD_MS,
  workerRetryBackoffMs: parsed.data.WORKER_RETRY_BACKOFF_MS,
  defaultCity: parsed.data.DEFAULT_CITY,
  defaultProvince: parsed.data.DEFAULT_PROVINCE,
  defaultCountry: parsed.data.DEFAULT_COUNTRY,
  adminAppUrl: parsed.data.ADMIN_APP_URL,
  apiBaseUrl: parsed.data.API_BASE_URL,
};

export type AppEnv = typeof env;
