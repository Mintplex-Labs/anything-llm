const { SystemSettings } = require("../../models/systemSettings");
const { safeJsonParse } = require("../http");

const LEGACY_SKILL = "create-scheduled-job";
const GROUPED_SKILL = "scheduled-jobs-agent";

/**
 * `create-scheduled-job` used to be a standalone skill and is now a tool of
 * `scheduled-jobs-agent`. Swaps the old name in `default_agent_skills` for the
 * new one, so the skill stays on for instances that had it enabled.
 * @returns {Promise<boolean>} true if the setting was changed on this boot.
 */
async function migrateScheduledJobsSkill() {
  try {
    const enabledSkills = safeJsonParse(
      await SystemSettings.getValueOrFallback(
        { label: "default_agent_skills" },
        "[]"
      ),
      []
    );
    if (!enabledSkills.includes(LEGACY_SKILL)) return false;

    const migrated = new Set(
      enabledSkills.map((skill) =>
        skill === LEGACY_SKILL ? GROUPED_SKILL : skill
      )
    );
    await SystemSettings._updateSettings({
      default_agent_skills: [...migrated].join(","),
    });
    console.log(
      `\x1b[33m[SCHEDULED JOBS MIGRATION]\x1b[0m ${LEGACY_SKILL} is now part of the ${GROUPED_SKILL} skill - updated the enabled skills. You will not see this message again.`
    );
    return true;
  } catch (e) {
    console.error(
      "\x1b[31m[SCHEDULED JOBS MIGRATION]\x1b[0m Error migrating the scheduled jobs skill",
      e.message
    );
    return false;
  }
}

module.exports = migrateScheduledJobsSkill;
