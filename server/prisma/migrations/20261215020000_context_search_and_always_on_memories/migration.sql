-- The "rag-memory" agent skill is now "context-search". Keep it disabled where it
-- was disabled. Scheduled jobs have no workspace to search, so it is removed from them.
UPDATE "system_settings" SET "value" = REPLACE("value", '"rag-memory"', '"context-search"') WHERE "label" = 'disabled_agent_skills';
UPDATE "scheduled_jobs" SET "tools" = (
  SELECT json_group_array("value") FROM json_each("scheduled_jobs"."tools") WHERE "value" <> 'rag-memory'
) WHERE "tools" LIKE '%"rag-memory"%' AND json_valid("tools");

-- Memories are always on now, so "memory_enabled" is gone, and automatic memories
-- are off unless turned on. They used to be on by default once memories were
-- enabled: keep them running only where they were running.
INSERT INTO "system_settings" ("label", "value", "createdAt", "lastUpdatedAt")
SELECT 'memory_auto_extraction', 'true', "createdAt", "lastUpdatedAt" FROM "system_settings"
WHERE "label" = 'memory_enabled' AND "value" = 'true'
  AND NOT EXISTS (SELECT 1 FROM "system_settings" WHERE "label" = 'memory_auto_extraction');
UPDATE "system_settings" SET "value" = 'false'
WHERE "label" = 'memory_auto_extraction'
  AND NOT EXISTS (SELECT 1 FROM "system_settings" WHERE "label" = 'memory_enabled' AND "value" = 'true');
DELETE FROM "system_settings" WHERE "label" = 'memory_enabled';
