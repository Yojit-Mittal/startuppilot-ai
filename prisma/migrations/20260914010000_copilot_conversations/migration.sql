CREATE TABLE "CopilotConversation" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "projectId" UUID NOT NULL,
  "title" VARCHAR(160) NOT NULL,
  "isPinned" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "CopilotConversation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CopilotMessage" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "conversationId" UUID NOT NULL,
  "role" VARCHAR(20) NOT NULL,
  "content" TEXT NOT NULL,
  "sources" JSONB NOT NULL DEFAULT '[]',
  "tokens" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "CopilotMessage_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "CopilotConversation"
ADD CONSTRAINT "CopilotConversation_projectId_fkey"
FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "CopilotMessage"
ADD CONSTRAINT "CopilotMessage_conversationId_fkey"
FOREIGN KEY ("conversationId") REFERENCES "CopilotConversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE INDEX "CopilotConversation_projectId_updatedAt_idx" ON "CopilotConversation"("projectId", "updatedAt");
CREATE INDEX "CopilotConversation_projectId_isPinned_idx" ON "CopilotConversation"("projectId", "isPinned");
CREATE INDEX "CopilotMessage_conversationId_createdAt_idx" ON "CopilotMessage"("conversationId", "createdAt");
CREATE INDEX "CopilotMessage_role_idx" ON "CopilotMessage"("role");
