-- Roles become workspace data; approvals record a step and the role label at decision time.

-- CreateTable
CREATE TABLE "deliveryRole" (
    "id" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "side" TEXT NOT NULL DEFAULT 'internal',
    "capabilities" TEXT[],
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "deliveryRole_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "deliveryRole_workspaceId_key_key" ON "deliveryRole"("workspaceId", "key");

ALTER TABLE "deliveryRole" ADD CONSTRAINT "deliveryRole_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Default role pack for every existing workspace. Keep in step with DEFAULT_ROLES.
INSERT INTO "deliveryRole" ("id", "workspaceId", "key", "label", "side", "capabilities", "position")
SELECT gen_random_uuid()::text, w."id", r.key, r.label, r.side, r.capabilities, r.position
FROM "workspace" w
CROSS JOIN (VALUES
  ('sales', 'Sales lead', 'internal', ARRAY['approve_commercial', 'approve_money', 'see_financials'], 1),
  ('solution', 'Solution engineer', 'internal', ARRAY['see_financials'], 2),
  ('pm', 'Project manager', 'internal', ARRAY['propose_change', 'see_financials'], 3),
  ('fde', 'Forward deployed engineer', 'internal', ARRAY['see_financials'], 4),
  ('sde', 'Software engineer', 'internal', ARRAY[]::text[], 5),
  ('heizen_lead', 'Heizen lead', 'internal', ARRAY['see_financials'], 6),
  ('client_sponsor', 'Client sponsor', 'client', ARRAY['client_consent'], 7)
) AS r(key, label, side, capabilities, position);

-- Map retired role keys onto the default pack.
UPDATE "person" SET "role" = 'sales' WHERE "role" = 'sales_lead';
UPDATE "person" SET "role" = 'solution' WHERE "role" IN ('account_manager', 'finance_lead');

-- Approvals: one internal step replaces the sales and finance sign-offs.
ALTER TABLE "approval" ADD COLUMN "roleLabel" TEXT NOT NULL DEFAULT '';
UPDATE "approval" SET "roleLabel" = CASE "role"
  WHEN 'sales_lead' THEN 'Sales lead'
  WHEN 'finance_lead' THEN 'Finance lead'
  WHEN 'client_sponsor' THEN 'Client sponsor'
  ELSE "role" END;
DELETE FROM "approval" a
WHERE a."role" = 'finance_lead'
  AND EXISTS (
    SELECT 1 FROM "approval" b
    WHERE b."changeId" = a."changeId"
      AND b."proposalVersion" = a."proposalVersion"
      AND b."role" = 'sales_lead'
  );
DROP INDEX "approval_changeId_proposalVersion_role_key";
ALTER TABLE "approval" RENAME COLUMN "role" TO "step";
UPDATE "approval" SET "step" = CASE WHEN "step" = 'client_sponsor' THEN 'client' ELSE 'internal' END;
CREATE UNIQUE INDEX "approval_changeId_proposalVersion_step_key" ON "approval"("changeId", "proposalVersion", "step");
