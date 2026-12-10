import useUser from "@/hooks/useUser";
import { PERMISSIONS, userCan } from "@/utils/permissions";
import paths from "@/utils/paths";
import { ArrowUUpLeft, Wrench } from "@phosphor-icons/react";
import { Link, useMatch, useNavigate } from "react-router-dom";
import { chatReturnPath } from "@/utils/lastWorkspaceThread";

/**
 * The settings page the settings button opens: the first one the user may
 * see. Null when the user may see none, so there is nothing to open.
 * @param {object|null} user - Null in single-user mode.
 * @returns {string|null}
 */
export function settingsEntryPath(user) {
  const pages = [
    [PERMISSIONS.customizationManage, paths.settings.interface],
    [PERMISSIONS.usersManage, paths.settings.users],
    [PERMISSIONS.invitesManage, paths.settings.invites],
    [PERMISSIONS.workspacesViewAll, paths.settings.workspaces],
    [PERMISSIONS.chatsViewAll, paths.settings.chats],
    [PERMISSIONS.browserExtensionManage, paths.settings.browserExtension],
    [PERMISSIONS.aiProvidersManage, paths.settings.llmPreference],
    [PERMISSIONS.agentSkillsManage, paths.settings.agentSkills],
    [PERMISSIONS.defaultSystemPromptManage, paths.settings.defaultSystemPrompt],
    [PERMISSIONS.promptVariablesManage, paths.settings.systemPromptVariables],
    [PERMISSIONS.communityHubManage, paths.communityHub.trending],
    [PERMISSIONS.embedsManage, paths.settings.embedChatWidgets],
    [PERMISSIONS.eventLogsManage, paths.settings.logs],
    [PERMISSIONS.apiKeysManage, paths.settings.apiKeys],
    [PERMISSIONS.mobileManage, paths.settings.mobileConnections],
  ];
  const page = pages.find(([permission]) => userCan(user, permission));
  return page ? page[1]() : null;
}

export default function SettingsButton() {
  const isInSettings = !!useMatch("/settings/*");
  const navigate = useNavigate();
  const { user } = useUser();

  const settingsPath = settingsEntryPath(user);
  if (!settingsPath) return null;

  if (isInSettings)
    return (
      <div className="flex w-fit">
        <Link
          to={paths.home()}
          onClick={async (e) => {
            e.preventDefault();
            navigate(await chatReturnPath());
          }}
          className="transition-all duration-300 p-2 rounded-full bg-theme-sidebar-footer-icon hover:bg-theme-sidebar-footer-icon-hover"
          aria-label="Home"
          data-tooltip-id="footer-item"
          data-tooltip-content="Back to workspaces"
        >
          <ArrowUUpLeft
            className="h-5 w-5 text-white light:text-slate-800"
            weight="fill"
          />
        </Link>
      </div>
    );

  return (
    <div className="flex w-fit">
      <Link
        to={settingsPath}
        className="transition-all duration-300 p-2 rounded-full bg-theme-sidebar-footer-icon hover:bg-theme-sidebar-footer-icon-hover"
        aria-label="Settings"
        data-tooltip-id="footer-item"
        data-tooltip-content="Open settings"
      >
        <Wrench
          className="h-5 w-5 text-white light:text-slate-800"
          weight="fill"
        />
      </Link>
    </div>
  );
}
