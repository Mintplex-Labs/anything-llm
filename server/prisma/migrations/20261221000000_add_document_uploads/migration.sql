-- CreateTable
CREATE TABLE "document_uploads" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "docpath" TEXT NOT NULL,
    "user_id" INTEGER,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "document_uploads_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "document_uploads_docpath_key" ON "document_uploads"("docpath");

-- CreateIndex
CREATE INDEX "document_uploads_user_id_idx" ON "document_uploads"("user_id");
