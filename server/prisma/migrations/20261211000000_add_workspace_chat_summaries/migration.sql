-- CreateTable
CREATE TABLE "workspace_chat_summaries" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "workspace_id" INTEGER NOT NULL,
    "thread_id" INTEGER,
    "user_id" INTEGER,
    "summary" TEXT NOT NULL,
    "last_chat_id" INTEGER NOT NULL,
    "chat_count" INTEGER NOT NULL DEFAULT 0,
    "original_tokens" INTEGER NOT NULL DEFAULT 0,
    "summary_tokens" INTEGER NOT NULL DEFAULT 0,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "workspace_chat_summaries_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "workspaces" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "workspace_chat_summaries_thread_id_fkey" FOREIGN KEY ("thread_id") REFERENCES "workspace_threads" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "workspace_chat_summaries_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "workspace_chat_summaries_workspace_id_thread_id_user_id_idx" ON "workspace_chat_summaries"("workspace_id", "thread_id", "user_id");

