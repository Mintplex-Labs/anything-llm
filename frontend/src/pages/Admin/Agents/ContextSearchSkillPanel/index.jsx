import React, { useEffect, useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  Brain,
  CircleNotch,
  Files,
  FloppyDiskBack,
} from "@phosphor-icons/react";
import Toggle, { SimpleToggleSwitch } from "@/components/lib/Toggle";
import Admin from "@/models/admin";
import { DefaultBadge } from "../Badges/default";

const PREFERENCE_KEY = "disabled_context_search_skills";

export const getContextSearchSkills = (t) => [
  {
    name: "search-documents",
    title: t("agent.skill.contextSearch.skills.search-documents.title"),
    description: t(
      "agent.skill.contextSearch.skills.search-documents.description"
    ),
    icon: Files,
  },
  {
    name: "search-memories",
    title: t("agent.skill.contextSearch.skills.search-memories.title"),
    description: t(
      "agent.skill.contextSearch.skills.search-memories.description"
    ),
    icon: Brain,
  },
  {
    name: "save-memory",
    title: t("agent.skill.contextSearch.skills.save-memory.title"),
    description: t("agent.skill.contextSearch.skills.save-memory.description"),
    icon: FloppyDiskBack,
  },
];

async function fetchDisabledSkills() {
  const res = await Admin.systemPreferencesByFields([PREFERENCE_KEY]);
  return res?.settings?.[PREFERENCE_KEY] ?? [];
}

export default function ContextSearchSkillPanel({
  title,
  description,
  skill,
  toggleSkill,
  enabled = true,
  image,
  icon,
  setHasChanges,
  hasChanges = false,
}) {
  const { t } = useTranslation();
  const [disabledSkills, setDisabledSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const prevHasChanges = useRef(hasChanges);

  useEffect(() => {
    fetchDisabledSkills()
      .then(setDisabledSkills)
      .catch(() => setDisabledSkills([]))
      .finally(() => setLoading(false));
  }, []);

  // Changes were saved or cancelled, so show what is stored now.
  useEffect(() => {
    if (prevHasChanges.current === true && hasChanges === false)
      fetchDisabledSkills()
        .then(setDisabledSkills)
        .catch(() => {});
    prevHasChanges.current = hasChanges;
  }, [hasChanges]);

  function toggleSubSkill(name) {
    setHasChanges(true);
    setDisabledSkills((prev) =>
      prev.includes(name) ? prev.filter((s) => s !== name) : [...prev, name]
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
            <DefaultBadge title={title} />
          </div>
          <Toggle
            size="lg"
            enabled={enabled}
            onChange={() => toggleSkill(skill)}
          />
        </div>
        <img src={image} alt={title} className="w-full rounded-md" />
        <p className="text-theme-text-secondary text-opacity-60 text-xs font-medium py-1.5">
          {description}
        </p>

        {enabled && loading && (
          <div className="flex items-center justify-center py-4">
            <CircleNotch
              size={24}
              className="animate-spin text-theme-text-primary"
            />
          </div>
        )}
        {enabled && !loading && (
          <div className="flex flex-col gap-y-2">
            <input
              name={`system::${PREFERENCE_KEY}`}
              type="hidden"
              value={disabledSkills.join(",")}
            />
            {getContextSearchSkills(t).map((subSkill) => (
              <SubSkillRow
                key={subSkill.name}
                subSkill={subSkill}
                enabled={!disabledSkills.includes(subSkill.name)}
                onToggle={() => toggleSubSkill(subSkill.name)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function SubSkillRow({ subSkill, enabled, onToggle }) {
  const Icon = subSkill.icon;
  return (
    <div
      className={`flex items-center justify-between gap-x-2 p-2 rounded-lg border ${
        enabled
          ? "bg-theme-bg-secondary/50 border-theme-sidebar-border/50"
          : "bg-theme-bg-secondary/30 border-theme-sidebar-border/30"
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
      <SimpleToggleSwitch enabled={enabled} onChange={onToggle} size="md" />
    </div>
  );
}
