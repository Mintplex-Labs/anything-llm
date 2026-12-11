#!/bin/bash
# This is the entrypoint for Render.com docker builds. Do not use for targeting
# in other service docker builds

# Keep the database on the mounted disk. Without this it defaults to server/storage/anythingllm.db,
# which is not persisted on Render/Railway.
export DATABASE_URL="${DATABASE_URL:-file:$STORAGE_DIR/anythingllm.db}"

# Copy pre-built assets into storage dir.
cp -r /app/server/storage/assets/ "$STORAGE_DIR/assets"
mkdir -p "$STORAGE_DIR/documents/custom-documents"
mkdir -p "$STORAGE_DIR/models"
mkdir -p "$STORAGE_DIR/vector-cache"
mkdir -p "$STORAGE_DIR/assets"
mkdir -p "$STORAGE_DIR/generated-images"
touch "$STORAGE_DIR/anythingllm.db"

{ cd /app/server/ &&\
  node prisma/migrate.js &&\
  node /app/server/index.js
} &
{ node /app/collector/index.js; } &
wait -n
exit $?
