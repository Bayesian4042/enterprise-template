-- Client-side people belong to one client. Without a client they see no projects.
-- AlterTable
ALTER TABLE "person" ADD COLUMN     "clientId" TEXT;

-- AddForeignKey
ALTER TABLE "person" ADD CONSTRAINT "person_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "client"("id") ON DELETE SET NULL ON UPDATE CASCADE;

