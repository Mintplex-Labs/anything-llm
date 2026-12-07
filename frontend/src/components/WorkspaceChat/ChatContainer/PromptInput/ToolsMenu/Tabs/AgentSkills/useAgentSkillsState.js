import { useState, useEffect, useCallback } from "react";
import Admin from "@/models/admin";
import System from "@/models/system";
import AgentPlugins from "@/models/experimental/agentPlugins";
import AgentFlows from "@/models/agentFlows";
import MCPServers from "@/models/mcpServers";
import { getSubSkillPreferenceKeys } from "./skillRegistry";
import useSubSkillPreferences from "./useSubSkillPreferences";
import { toggleAgentSessionTool } from "@/utils/chat/agent";

/**
 * Core hook for managing all agent skill state.
 * Handles fetching, toggling, and persisting skill preferences.
 */
export default function useAgentSkillsState(
  defaultSkills,
  workspaceSlug = null
) {
  // Core skill state
  const [fileSystemAgentAvailable, setFileSystemAgentAvailable] =
    useState(false);
  const [imageGenerationAvailable, setImageGenerationAvailable] =
    useState(false);
  const [isMultiUser, setIsMultiUser] = useState(false);
  const [disabledDefaults, setDisabledDefaults] = useState([]);
  const [enabledConfigurable, setEnabledConfigurable] = useState([]);
  const [importedSkills, setImportedSkills] = useState([]);
  const [flows, setFlows] = useState([]);
  const [mcpServers, setMcpServers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mcpLoading, setMcpLoading] = useState(true);
  const [showCustomSkillsAndMcp, setShowCustomSkillsAndMcp] = useState(false);

  // Sub-skill preferences (managed by dedicated hook)
  const subSkillPrefs = useSubSkillPreferences();

  // Fetch all skill settings on mount
  useEffect(() => {
    fetchSkillSettings();
    System.isCustomSkillsAndMcpAvailable().then((available) => {
      setShowCustomSkillsAndMcp(available);
      if (available) fetchMcpServers(workspaceSlug);
      else setMcpLoading(false);
    });
  }, [workspaceSlug]);

  async function fetchSkillSettings() {
    try {
      const subSkillPrefKeys = getSubSkillPreferenceKeys();
      const [
        prefs,
        flowsRes,
        fsAgentAvailable,
        multiUserMode,
        imageGenAvailable,
      ] = await Promise.all([
        Admin.systemPreferencesByFields([
          "disabled_agent_skills",
          "default_agent_skills",
          "imported_agent_skills",
          ...subSkillPrefKeys,
        ]),
        AgentFlows.listFlows(),
        System.isFileSystemAgentAvailable(),
        System.isMultiUserMode(),
        System.isImageGenerationAvailable(),
      ]);

      if (prefs?.settings) {
        setDisabledDefaults(prefs.settings.disabled_agent_skills ?? []);
        setEnabledConfigurable(prefs.settings.default_agent_skills ?? []);
        setImportedSkills(prefs.settings.imported_agent_skills ?? []);
        subSkillPrefs.loadFromSettings(prefs.settings);
      }
      if (flowsRes?.flows) setFlows(flowsRes.flows);
      setFileSystemAgentAvailable(fsAgentAvailable);
      setImageGenerationAvailable(imageGenAvailable);
      setIsMultiUser(!!multiUserMode);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function fetchMcpServers(slug = null) {
    try {
      const { servers = [] } = await MCPServers.listServers(slug);
      setMcpServers(servers);
    } catch (e) {
      console.error(e);
    } finally {
      setMcpLoading(false);
    }
  }

  // Skill enabled/disabled checks
  const isSkillEnabled = useCallback(
    (key) => {
      return key in defaultSkills
        ? !disabledDefaults.includes(key)
        : enabledConfigurable.includes(key);
    },
    [defaultSkills, disabledDefaults, enabledConfigurable]
  );

  // Toggle functions
  const toggleSkill = useCallback(
    async (key) => {
      const toggleItem = (arr, item) =>
        arr.includes(item) ? arr.filter((s) => s !== item) : [...arr, item];
      const newEnabled = !isSkillEnabled(key);

      if (key in defaultSkills) {
        const updated = toggleItem(disabledDefaults, key);
        setDisabledDefaults(updated);
        await Admin.updateSystemPreferences({
          disabled_agent_skills: updated.join(","),
          default_agent_skills: enabledConfigurable.join(","),
        });
        toggleAgentSessionTool(key, newEnabled);
        return;
      }

      const updated = toggleItem(enabledConfigurable, key);
      setEnabledConfigurable(updated);
      await Admin.updateSystemPreferences({
        disabled_agent_skills: disabledDefaults.join(","),
        default_agent_skills: updated.join(","),
      });
      toggleAgentSessionTool(key, newEnabled);
    },
    [defaultSkills, disabledDefaults, enabledConfigurable, isSkillEnabled]
  );

  const toggleImportedSkill = useCallback(async (skill) => {
    const newActive = !skill.active;
    setImportedSkills((prev) =>
      prev.map((s) =>
        s.hubId === skill.hubId ? { ...s, active: newActive } : s
      )
    );
    await AgentPlugins.toggleFeature(skill.hubId, newActive);
    toggleAgentSessionTool(skill.hubId, newActive);
  }, []);

  const toggleFlow = useCallback(async (flow) => {
    const newActive = !flow.active;
    setFlows((prev) =>
      prev.map((f) => (f.uuid === flow.uuid ? { ...f, active: newActive } : f))
    );
    await AgentFlows.toggleFlow(flow.uuid, newActive);
    toggleAgentSessionTool(`@@flow_${flow.uuid}`, newActive);
  }, []);

  const toggleMcpTool = useCallback(
    async (serverName, toolName, currentlyEnabled) => {
      const newEnabled = !currentlyEnabled;
      setMcpServers((prev) => {
        return prev.map((server) => {
          if (server.name !== serverName) return server;
          const currentSuppressed =
            server.config?.anythingllm?.suppressedTools || [];
          const newSuppressed = newEnabled
            ? currentSuppressed.filter((t) => t !== toolName)
            : [...currentSuppressed, toolName];
          return {
            ...server,
            config: {
              ...server.config,
              anythingllm: {
                ...server.config?.anythingllm,
                suppressedTools: newSuppressed,
              },
            },
          };
        });
      });
      await MCPServers.toggleTool(serverName, toolName, newEnabled);
      toggleAgentSessionTool(
        `${serverName}-${toolName}`,
        newEnabled,
        serverName
      );
    },
    []
  );

  return {
    // State
    fileSystemAgentAvailable,
    imageGenerationAvailable,
    isMultiUser,
    disabledDefaults,
    enabledConfigurable,
    importedSkills: showCustomSkillsAndMcp ? importedSkills : [],
    flows,
    mcpServers,
    loading,
    mcpLoading,

    // Skill checks
    isSkillEnabled,

    // Toggle functions
    toggleSkill,
    toggleImportedSkill,
    toggleFlow,
    toggleMcpTool,

    // Sub-skill preferences (delegated)
    isSubSkillEnabled: subSkillPrefs.isSubSkillEnabled,
    toggleSubSkill: subSkillPrefs.toggleSubSkill,
    disabledSubSkills: subSkillPrefs.disabledSubSkills,
  };
}
