-- Accounts: an owning person and a client-since date.
-- AlterTable
ALTER TABLE "client" ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "ownerId" TEXT;

