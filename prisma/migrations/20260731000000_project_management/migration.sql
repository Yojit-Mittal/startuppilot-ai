CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE "Industry" AS ENUM (
  'AI',
  'Healthcare',
  'EdTech',
  'FinTech',
  'ClimateTech',
  'Cybersecurity',
  'Agriculture',
  'Marketplace',
  'Travel',
  'Gaming',
  'Manufacturing',
  'Other'
);

CREATE TYPE "StartupStage" AS ENUM (
  'Idea',
  'Research',
  'Prototype',
  'MVP',
  'Beta',
  'Launched',
  'Growth'
);

CREATE TYPE "Status" AS ENUM (
  'Draft',
  'Active',
  'Completed',
  'Archived'
);

CREATE TABLE "User" (
  "id" UUID NOT NULL,
  "email" TEXT,
  "name" TEXT,
  "image" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Project" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "userId" UUID NOT NULL,
  "startupName" VARCHAR(120) NOT NULL,
  "slug" VARCHAR(140) NOT NULL,
  "tagline" VARCHAR(160) NOT NULL,
  "description" TEXT NOT NULL,
  "industry" "Industry" NOT NULL,
  "country" VARCHAR(80) NOT NULL,
  "startupStage" "StartupStage" NOT NULL,
  "status" "Status" NOT NULL DEFAULT 'Draft',
  "logoUrl" VARCHAR(500),
  "website" VARCHAR(500),
  "isFavorite" BOOLEAN NOT NULL DEFAULT false,
  "isArchived" BOOLEAN NOT NULL DEFAULT false,
  "deletedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "Project_userId_slug_key" ON "Project"("userId", "slug");
CREATE INDEX "Project_userId_deletedAt_isArchived_idx" ON "Project"("userId", "deletedAt", "isArchived");
CREATE INDEX "Project_userId_isFavorite_idx" ON "Project"("userId", "isFavorite");
CREATE INDEX "Project_userId_industry_idx" ON "Project"("userId", "industry");
CREATE INDEX "Project_userId_startupStage_idx" ON "Project"("userId", "startupStage");
CREATE INDEX "Project_userId_status_idx" ON "Project"("userId", "status");
CREATE INDEX "Project_userId_updatedAt_idx" ON "Project"("userId", "updatedAt");

ALTER TABLE "Project"
  ADD CONSTRAINT "Project_userId_fkey"
  FOREIGN KEY ("userId")
  REFERENCES "User"("id")
  ON DELETE CASCADE
  ON UPDATE CASCADE;
