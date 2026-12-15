-- CreateTable
CREATE TABLE "workspace" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "workspace_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "person" (
    "id" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "userId" TEXT,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "side" TEXT NOT NULL DEFAULT 'internal',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "person_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "client" (
    "id" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "client_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project" (
    "id" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "stage" TEXT NOT NULL,
    "leadId" TEXT NOT NULL,
    "startDate" DATE NOT NULL,
    "hoursPerWeek" INTEGER NOT NULL,
    "costRatePaise" BIGINT NOT NULL,
    "targetMarginBp" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "baseline" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "hours" INTEGER NOT NULL,
    "costPaise" BIGINT NOT NULL,
    "contractPaise" BIGINT NOT NULL,
    "finishDate" DATE NOT NULL,
    "reason" TEXT NOT NULL,
    "changeId" TEXT,
    "createdByPersonId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "baseline_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workPackage" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "deliverable" TEXT NOT NULL,
    "hours" INTEGER NOT NULL,
    "hoursSpent" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL,
    "optional" BOOLEAN NOT NULL DEFAULT false,
    "phase" INTEGER NOT NULL DEFAULT 1,
    "ownerId" TEXT,
    "dependsOn" TEXT[],

    CONSTRAINT "workPackage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "milestone" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "dueDate" DATE NOT NULL,
    "ownerId" TEXT NOT NULL,
    "evidence" TEXT NOT NULL,
    "done" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "milestone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "qualityGate" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "unit" TEXT NOT NULL,
    "total" INTEGER NOT NULL,
    "passed" INTEGER NOT NULL,
    "sourceVersion" TEXT NOT NULL,
    "syncedAt" TIMESTAMP(3) NOT NULL,
    "ownerId" TEXT NOT NULL,

    CONSTRAINT "qualityGate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "gateException" (
    "id" TEXT NOT NULL,
    "gateId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "count" INTEGER NOT NULL,
    "ownerId" TEXT NOT NULL,

    CONSTRAINT "gateException_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "changeRequest" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "request" TEXT NOT NULL,
    "rationale" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "requesterId" TEXT NOT NULL,
    "estimatorId" TEXT NOT NULL,
    "extraHours" INTEGER NOT NULL,
    "scopeClause" TEXT NOT NULL,
    "classification" TEXT NOT NULL,
    "state" TEXT NOT NULL DEFAULT 'open',
    "proposedOption" TEXT,
    "proposalVersion" INTEGER NOT NULL DEFAULT 0,
    "baselineVersion" INTEGER,
    "frozenComparison" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "changeRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "approval" (
    "id" TEXT NOT NULL,
    "changeId" TEXT NOT NULL,
    "proposalVersion" INTEGER NOT NULL,
    "role" TEXT NOT NULL,
    "personId" TEXT NOT NULL,
    "decision" TEXT NOT NULL,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "approval_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "changeEvent" (
    "id" TEXT NOT NULL,
    "changeId" TEXT NOT NULL,
    "personId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "detail" TEXT NOT NULL,
    "proposalVersion" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "changeEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "person_userId_idx" ON "person"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "person_workspaceId_userId_key" ON "person"("workspaceId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "project_workspaceId_code_key" ON "project"("workspaceId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "baseline_projectId_version_key" ON "baseline"("projectId", "version");

-- CreateIndex
CREATE UNIQUE INDEX "workPackage_projectId_code_key" ON "workPackage"("projectId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "changeRequest_projectId_code_key" ON "changeRequest"("projectId", "code");

-- CreateIndex
CREATE UNIQUE INDEX "approval_changeId_proposalVersion_role_key" ON "approval"("changeId", "proposalVersion", "role");

-- CreateIndex
CREATE INDEX "changeEvent_changeId_createdAt_idx" ON "changeEvent"("changeId", "createdAt");

-- AddForeignKey
ALTER TABLE "person" ADD CONSTRAINT "person_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "client" ADD CONSTRAINT "client_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project" ADD CONSTRAINT "project_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project" ADD CONSTRAINT "project_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "client"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "baseline" ADD CONSTRAINT "baseline_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workPackage" ADD CONSTRAINT "workPackage_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "milestone" ADD CONSTRAINT "milestone_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "qualityGate" ADD CONSTRAINT "qualityGate_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gateException" ADD CONSTRAINT "gateException_gateId_fkey" FOREIGN KEY ("gateId") REFERENCES "qualityGate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "changeRequest" ADD CONSTRAINT "changeRequest_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "approval" ADD CONSTRAINT "approval_changeId_fkey" FOREIGN KEY ("changeId") REFERENCES "changeRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "changeEvent" ADD CONSTRAINT "changeEvent_changeId_fkey" FOREIGN KEY ("changeId") REFERENCES "changeRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;
