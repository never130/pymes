-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "SourceType" AS ENUM ('google_places', 'website', 'search_engine', 'directory', 'manual');

-- CreateEnum
CREATE TYPE "SocialPlatform" AS ENUM ('instagram', 'facebook', 'whatsapp', 'tiktok', 'linkedin', 'youtube', 'other');

-- CreateEnum
CREATE TYPE "JobStatus" AS ENUM ('pending', 'running', 'completed', 'failed', 'cancelled');

-- CreateEnum
CREATE TYPE "ReviewStatus" AS ENUM ('pending', 'approved', 'rejected', 'merged');

-- CreateTable
CREATE TABLE "Business" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "normalizedName" TEXT NOT NULL,
    "category" TEXT,
    "description" TEXT,
    "address" TEXT,
    "city" TEXT NOT NULL DEFAULT 'Rio Grande',
    "province" TEXT DEFAULT 'Tierra del Fuego',
    "country" TEXT DEFAULT 'Argentina',
    "lat" DECIMAL(65,30),
    "lng" DECIMAL(65,30),
    "website" TEXT,
    "googlePlaceId" TEXT,
    "googleMapsUrl" TEXT,
    "status" TEXT NOT NULL DEFAULT 'active',
    "confidenceScore" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "popularityScore" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "lastSeenAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Business_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SocialProfile" (
    "id" TEXT NOT NULL,
    "businessId" TEXT NOT NULL,
    "platform" "SocialPlatform" NOT NULL,
    "url" TEXT NOT NULL,
    "username" TEXT,
    "isOfficial" BOOLEAN NOT NULL DEFAULT false,
    "confidenceScore" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "sourceType" "SourceType" NOT NULL,
    "sourceUrl" TEXT,
    "lastCheckedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SocialProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Phone" (
    "id" TEXT NOT NULL,
    "businessId" TEXT NOT NULL,
    "phoneRaw" TEXT NOT NULL,
    "phoneNormalized" TEXT,
    "isWhatsapp" BOOLEAN NOT NULL DEFAULT false,
    "confidenceScore" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "sourceType" "SourceType" NOT NULL,
    "sourceUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Phone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Source" (
    "id" TEXT NOT NULL,
    "businessId" TEXT,
    "sourceType" "SourceType" NOT NULL,
    "externalId" TEXT,
    "sourceUrl" TEXT,
    "rawPayload" JSONB,
    "capturedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Source_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BusinessMetric" (
    "id" TEXT NOT NULL,
    "businessId" TEXT NOT NULL,
    "googleRating" DECIMAL(65,30),
    "googleReviewsCount" INTEGER NOT NULL DEFAULT 0,
    "hasWebsite" BOOLEAN NOT NULL DEFAULT false,
    "hasInstagram" BOOLEAN NOT NULL DEFAULT false,
    "hasFacebook" BOOLEAN NOT NULL DEFAULT false,
    "hasWhatsapp" BOOLEAN NOT NULL DEFAULT false,
    "estimatedSocialPresenceScore" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "popularityScore" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BusinessMetric_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReviewQueue" (
    "id" TEXT NOT NULL,
    "businessId" TEXT NOT NULL,
    "issueType" TEXT NOT NULL,
    "details" JSONB,
    "status" "ReviewStatus" NOT NULL DEFAULT 'pending',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReviewQueue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CrawlJob" (
    "id" TEXT NOT NULL,
    "jobType" TEXT NOT NULL,
    "status" "JobStatus" NOT NULL DEFAULT 'pending',
    "payload" JSONB,
    "result" JSONB,
    "error" TEXT,
    "attemptCount" INTEGER NOT NULL DEFAULT 0,
    "maxAttempts" INTEGER NOT NULL DEFAULT 3,
    "availableAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "startedAt" TIMESTAMP(3),
    "finishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CrawlJob_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Business_googlePlaceId_key" ON "Business"("googlePlaceId");

-- CreateIndex
CREATE INDEX "Business_normalizedName_idx" ON "Business"("normalizedName");

-- CreateIndex
CREATE INDEX "Business_category_idx" ON "Business"("category");

-- CreateIndex
CREATE INDEX "Business_city_idx" ON "Business"("city");

-- CreateIndex
CREATE INDEX "SocialProfile_businessId_idx" ON "SocialProfile"("businessId");

-- CreateIndex
CREATE UNIQUE INDEX "SocialProfile_platform_url_key" ON "SocialProfile"("platform", "url");

-- CreateIndex
CREATE INDEX "Phone_businessId_idx" ON "Phone"("businessId");

-- CreateIndex
CREATE INDEX "Phone_phoneNormalized_idx" ON "Phone"("phoneNormalized");

-- CreateIndex
CREATE INDEX "Source_businessId_idx" ON "Source"("businessId");

-- CreateIndex
CREATE INDEX "Source_sourceType_externalId_idx" ON "Source"("sourceType", "externalId");

-- CreateIndex
CREATE UNIQUE INDEX "BusinessMetric_businessId_key" ON "BusinessMetric"("businessId");

-- CreateIndex
CREATE INDEX "ReviewQueue_businessId_idx" ON "ReviewQueue"("businessId");

-- CreateIndex
CREATE INDEX "ReviewQueue_status_idx" ON "ReviewQueue"("status");

-- CreateIndex
CREATE INDEX "CrawlJob_jobType_status_idx" ON "CrawlJob"("jobType", "status");

-- CreateIndex
CREATE INDEX "CrawlJob_status_availableAt_idx" ON "CrawlJob"("status", "availableAt");

-- AddForeignKey
ALTER TABLE "SocialProfile" ADD CONSTRAINT "SocialProfile_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "Business"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Phone" ADD CONSTRAINT "Phone_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "Business"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Source" ADD CONSTRAINT "Source_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "Business"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BusinessMetric" ADD CONSTRAINT "BusinessMetric_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "Business"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReviewQueue" ADD CONSTRAINT "ReviewQueue_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "Business"("id") ON DELETE CASCADE ON UPDATE CASCADE;
