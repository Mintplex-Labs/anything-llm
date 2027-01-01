import React, { useEffect, useState, useRef } from "react";
import Toggle, { SimpleToggleSwitch } from "@/components/lib/Toggle";
import { useTranslation } from "react-i18next";
import {
  CalendarPlus,
  ListMagnifyingGlass,
  Play,
  CircleNotch,
} from "@phosphor-icons/react";
import Admin from "@/models/admin";

export const getScheduledJobSubSkills = (t) => [
  {
    name: "create-scheduled-job",
    title: t("agent.skill.scheduledJob.skills.create.title"),
    description: t("agent.skill.scheduledJob.skills.create.description"),
    icon: CalendarPlus,
  },
  {
    name: "read-scheduled-jobs",
    title: t("agent.skill.scheduledJob.skills.read.title"),
    description: t("agent.skill.scheduledJob.skills.read.description"),
    icon: ListMagnifyingGlass,
  },
  {
    name: "run-scheduled-job",
    title: t("agent.skill.scheduledJob.skills.run.title"),
    description: t("agent.skill.scheduledJob.skills.run.description"),
    icon: Play,
  },
];

export default function ScheduledJobsSkillPanel({
  title,
  skill,
  toggleSkill,
  enabled = false,
  disabled = false,
  image,
  icon,
  setHasChanges,
  hasChanges = false,
}) {
  const { t } = useTranslation();
  const [disabledSubSkills, setDisabledSubSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const prevHasChanges = useRef(hasChanges);
  const subSkills = getScheduledJobSubSkills(t);

  useEffect(() => {
    setLoading(true);
    Admin.systemPreferencesByFields(["disabled_scheduled_jobs_skills"])
      .then((res) =>
        setDisabledSubSkills(
          res?.settings?.disabled_scheduled_jobs_skills ?? []
        )
      )
      .catch(() => setDisabledSubSkills([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (prevHasChanges.current === true && hasChanges === false) {
      Admin.systemPreferencesByFields(["disabled_scheduled_jobs_skills"])
        .then((res) =>
          setDisabledSubSkills(
            res?.settings?.disabled_scheduled_jobs_skills ?? []
          )
        )
        .catch(() => {});
    }
    prevHasChanges.current = hasChanges;
  }, [hasChanges]);

  function toggleSubSkill(subSkillName) {
    setHasChanges(true);
    setDisabledSubSkills((prev) =>
      prev.includes(subSkillName)
        ? prev.filter((s) => s !== subSkillName)
        : [...prev, subSkillName]
    );
  }

  return (
    <div className="p-2">
      <div className="flex flex-col gap-y-[18px] max-w-[500px]">
        <div className="flex w-full justify-between items-center">
          <div className="flex items-center gap-x-2">
            {icon &&
              React.createElement(icon, {
                size: 24,
                color: "var(--theme-text-primary)",
                weight: "bold",
              })}
            <label
              htmlFor="name"
              className="text-theme-text-primary text-md font-bold"
            >
              {title}
            </label>
          </div>
          <Toggle
            size="lg"
            enabled={enabled}
            disabled={disabled}
            onChange={() => toggleSkill(skill)}
          />
        </div>

        <img src={image} alt={title} className="w-full rounded-md" />
        <p className="text-theme-text-secondary text-opacity-60 text-xs font-medium">
          {t("agent.skill.scheduledJob.description")}
        </p>

        {enabled && (
          <>
            <input
              name="system::disabled_scheduled_jobs_skills"
              type="hidden"
              value={disabledSubSkills.join(",")}
            />
            <div className="flex flex-col mt-2 gap-y-2">
              <p className="text-theme-text-primary font-semibold text-sm">
                {t("agent.skill.filesystem.configuration")}
              </p>
              <SubSkillList
                loading={loading}
                subSkills={subSkills}
                disabledSubSkills={disabledSubSkills}
                toggleSubSkill={toggleSubSkill}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function SubSkillList({
  loading,
  subSkills,
  disabledSubSkills,
  toggleSubSkill,
}) {
  if (loading)
    return (
      <div className="flex items-center justify-center py-4">
        <CircleNotch
          size={24}
          className="animate-spin text-theme-text-primary"
        />
      </div>
    );

  return (
    <div className="flex flex-col gap-y-2">
      {subSkills.map((subSkill) => (
        <SubSkillRow
          key={subSkill.name}
          subSkill={subSkill}
          disabled={disabledSubSkills.includes(subSkill.name)}
          onToggle={() => toggleSubSkill(subSkill.name)}
        />
      ))}
    </div>
  );
}

function SubSkillRow({ subSkill, disabled, onToggle }) {
  const Icon = subSkill.icon;
  return (
    <div
      className={`flex items-center justify-between p-2 rounded-lg border ${
        disabled
          ? "bg-theme-bg-secondary/30 border-theme-sidebar-border/30"
          : "bg-theme-bg-secondary/50 border-theme-sidebar-border/50"
      }`}
    >
      <div className="flex items-center gap-x-2">
        <Icon
          size={22}
          className="text-slate-100 light:text-slate-900 shrink-0"
        />
        <div className="flex flex-col">
          <span className="text-sm font-medium text-slate-100 light:text-slate-900">
            {subSkill.title}
          </span>
          <span className="text-xs text-slate-100/50 light:text-slate-900/50">
            {subSkill.description}
          </span>
        </div>
      </div>
      <SimpleToggleSwitch enabled={!disabled} onChange={onToggle} size="md" />
    </div>
  );
}
