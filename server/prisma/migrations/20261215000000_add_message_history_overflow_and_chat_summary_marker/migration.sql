-- AlterTable
ALTER TABLE "workspaces" ADD COLUMN "messageHistoryOverflow" TEXT;

-- AlterTable
ALTER TABLE "workspace_chat_summaries" ADD COLUMN "marker_chat_id" INTEGER;
