-- Client reviewers own sign-offs such as UAT but cannot consent to changes.
INSERT INTO "deliveryRole" ("id", "workspaceId", "key", "label", "side", "capabilities", "position")
SELECT gen_random_uuid()::text, w."id", 'client_reviewer', 'Client reviewer', 'client', ARRAY[]::text[], 8
FROM "workspace" w
WHERE NOT EXISTS (
  SELECT 1 FROM "deliveryRole" r WHERE r."workspaceId" = w."id" AND r."key" = 'client_reviewer'
);
