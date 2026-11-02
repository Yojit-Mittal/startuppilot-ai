CREATE TABLE "CustomerPersona" (
  "id"                 UUID          NOT NULL DEFAULT gen_random_uuid(),
  "projectId"          UUID          NOT NULL,
  "analysisVersion"    INTEGER       NOT NULL,
  "personaName"        VARCHAR(120)  NOT NULL,
  "ageRange"           VARCHAR(40)   NOT NULL,
  "gender"             VARCHAR(40)   NOT NULL,
  "occupation"         VARCHAR(120)  NOT NULL,
  "location"           VARCHAR(120)  NOT NULL,
  "education"          VARCHAR(120)  NOT NULL,
  "incomeRange"        VARCHAR(80)   NOT NULL,
  "companySize"        VARCHAR(80),
  "industry"           VARCHAR(80),
  "bio"                TEXT          NOT NULL,
  "goals"              TEXT          NOT NULL,
  "painPoints"         TEXT          NOT NULL,
  "motivations"        TEXT          NOT NULL,
  "behaviours"         TEXT          NOT NULL,
  "preferredChannels"  TEXT          NOT NULL,
  "buyingTriggers"     TEXT          NOT NULL,
  "objections"         TEXT          NOT NULL,
  "preferredContent"   TEXT          NOT NULL,
  "technologyUsage"    TEXT          NOT NULL,
  "personalityTraits"  TEXT          NOT NULL,
  "quote"              TEXT          NOT NULL,
  "avatarSeed"         VARCHAR(80)   NOT NULL,
  "generatedByAI"      BOOLEAN       NOT NULL DEFAULT true,
  "createdAt"          TIMESTAMP(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"          TIMESTAMP(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "CustomerPersona_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "CustomerPersona_projectId_analysisVersion_idx" ON "CustomerPersona"("projectId", "analysisVersion");
CREATE INDEX "CustomerPersona_projectId_createdAt_idx"       ON "CustomerPersona"("projectId", "createdAt");
CREATE INDEX "CustomerPersona_projectId_occupation_idx"      ON "CustomerPersona"("projectId", "occupation");

ALTER TABLE "CustomerPersona"
  ADD CONSTRAINT "CustomerPersona_projectId_fkey"
  FOREIGN KEY ("projectId")
  REFERENCES "Project"("id")
  ON DELETE CASCADE
  ON UPDATE CASCADE;
