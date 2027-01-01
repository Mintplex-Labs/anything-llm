import React from "react";
import { PERMISSIONS } from "@/utils/permissions";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import App from "@/App.jsx";
import PrivateRoute, {
  AdminRoute,
  PermissionRoute,
  SingleUserRoute,
} from "@/components/PrivateRoute";
import Login from "@/pages/Login";
import SimpleSSOPassthrough from "@/pages/Login/SSO/simple";
import OnboardingFlow from "@/pages/OnboardingFlow";
import "@/index.css";

const isDev = import.meta.env.DEV;
const REACTWRAP = isDev ? React.Fragment : React.StrictMode;

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        path: "/",
        lazy: async () => {
          const { default: Main } = await import("@/pages/Main");
          return { element: <PrivateRoute Component={Main} /> };
        },
      },
      {
        path: "/login",
        element: <Login />,
      },
      {
        path: "/sso/simple",
        element: <SimpleSSOPassthrough />,
      },
      {
        path: "/workspace/:slug/settings/:tab",
        lazy: async () => {
          const { default: WorkspaceSettings } = await import(
            "@/pages/WorkspaceSettings"
          );
          return {
            element: (
              <PermissionRoute
                Component={WorkspaceSettings}
                permission={[
                  PERMISSIONS.workspacesManage,
                  PERMISSIONS.workspacesMembers,
                ]}
              />
            ),
          };
        },
      },
      {
        path: "/workspace/:slug",
        lazy: async () => {
          const { default: WorkspaceChat } = await import(
            "@/pages/WorkspaceChat"
          );
          return { element: <PrivateRoute Component={WorkspaceChat} /> };
        },
        // Pathless-element child so the thread URL matches and `threadSlug`
        // is exposed via params - WorkspaceChat renders the page itself and
        // has no <Outlet/>. The explicit null element silences the dev-only
        // "matched leaf route has no element" warning.
        children: [{ path: "t/:threadSlug", element: null }],
      },
      {
        path: "/accept-invite/:code",
        lazy: async () => {
          const { default: InvitePage } = await import("@/pages/Invite");
          return { element: <InvitePage /> };
        },
      },
      // Admin routes
      {
        path: "/settings/llm-preference",
        lazy: async () => {
          const { default: GeneralLLMPreference } = await import(
            "@/pages/GeneralSettings/LLMPreference"
          );
          return {
            element: (
              <PermissionRoute
                Component={GeneralLLMPreference}
                permission={PERMISSIONS.aiProvidersManage}
              />
            ),
          };
        },
      },
      {
        path: "/settings/transcription-preference",
        lazy: async () => {
          const { default: GeneralTranscriptionPreference } = await import(
            "@/pages/GeneralSettings/TranscriptionPreference"
          );
          return {
            element: (
              <PermissionRoute
                Component={GeneralTranscriptionPreference}
                permission={PERMISSIONS.aiProvidersManage}
              />
            ),
          };
        },
      },
      {
        path: "/settings/audio-preference",
        lazy: async () => {
          const { default: GeneralAudioPreference } = await import(
            "@/pages/GeneralSettings/AudioPreference"
          );
          return {
            element: (
              <PermissionRoute
                Component={GeneralAudioPreference}
                permission={PERMISSIONS.aiProvidersManage}
              />
            ),
          };
        },
      },
      {
        path: "/settings/embedding-preference",
        lazy: async () => {
          const { default: GeneralEmbeddingPreference } = await import(
            "@/pages/GeneralSettings/EmbeddingPreference"
          );
          return {
            element: (
              <PermissionRoute
                Component={GeneralEmbeddingPreference}
                permission={PERMISSIONS.aiProvidersManage}
              />
            ),
          };
        },
      },
      {
        path: "/settings/image-generation-preference",
        lazy: async () => {
          const { default: ImageGenerationPreference } = await import(
            "@/pages/GeneralSettings/ImageGenerationPreference"
          );
          return {
            element: (
              <PermissionRoute
                Component={ImageGenerationPreference}
                permission={PERMISSIONS.aiProvidersManage}
              />
            ),
          };
        },
      },
      {
        path: "/settings/text-splitter-preference",
        lazy: async () => {
          const { default: EmbeddingTextSplitterPreference } = await import(
            "@/pages/GeneralSettings/EmbeddingTextSplitterPreference"
          );
          return {
            element: (
              <PermissionRoute
                Component={EmbeddingTextSplitterPreference}
                permission={PERMISSIONS.aiProvidersManage}
              />
            ),
          };
        },
      },
      {
        path: "/settings/vector-database",
        lazy: async () => {
          const { default: GeneralVectorDatabase } = await import(
            "@/pages/GeneralSettings/VectorDatabase"
          );
          return {
            element: (
              <PermissionRoute
                Component={GeneralVectorDatabase}
                permission={PERMISSIONS.aiProvidersManage}
              />
            ),
          };
        },
      },
      {
        path: "/settings/agents",
        lazy: async () => {
          const { default: AdminAgents } = await import("@/pages/Admin/Agents");
          return {
            element: (
              <PermissionRoute
                Component={AdminAgents}
                permission={PERMISSIONS.agentSkillsManage}
              />
            ),
          };
        },
      },
      {
        path: "/settings/agents/builder",
        lazy: async () => {
          const { default: AgentBuilder } = await import(
            "@/pages/Admin/AgentBuilder"
          );
          return {
            element: (
              <PermissionRoute
                Component={AgentBuilder}
                permission={PERMISSIONS.agentSkillsManage}
                hideUserMenu={true}
              />
            ),
          };
        },
      },
      {
        path: "/settings/agents/builder/:flowId",
        lazy: async () => {
          const { default: AgentBuilder } = await import(
            "@/pages/Admin/AgentBuilder"
          );
          return {
            element: (
              <PermissionRoute
                Component={AgentBuilder}
                permission={PERMISSIONS.agentSkillsManage}
                hideUserMenu={true}
              />
            ),
          };
        },
      },
      {
        path: "/settings/event-logs",
        lazy: async () => {
          const { default: AdminLogs } = await import("@/pages/Admin/Logging");
          return {
            element: (
              <PermissionRoute
                Component={AdminLogs}
                permission={PERMISSIONS.eventLogsManage}
              />
            ),
          };
        },
      },
      {
        path: "/settings/embed-chat-widgets",
        lazy: async () => {
          const { default: ChatEmbedWidgets } = await import(
            "@/pages/GeneralSettings/ChatEmbedWidgets"
          );
          return {
            element: (
              <PermissionRoute
                Component={ChatEmbedWidgets}
                permission={PERMISSIONS.embedsManage}
              />
            ),
          };
        },
      },
      // Manager routes
      {
        path: "/settings/security",
        lazy: async () => {
          const { default: GeneralSecurity } = await import(
            "@/pages/GeneralSettings/Security"
          );
          return {
            element: (
              <PermissionRoute
                Component={GeneralSecurity}
                permission={PERMISSIONS.customizationManage}
              />
            ),
          };
        },
      },
      {
        path: "/settings/privacy",
        lazy: async () => {
          const { default: PrivacyAndData } = await import(
            "@/pages/GeneralSettings/PrivacyAndData"
          );
          return { element: <AdminRoute Component={PrivacyAndData} /> };
        },
      },
      {
        path: "/settings/interface",
        lazy: async () => {
          const { default: InterfaceSettings } = await import(
            "@/pages/GeneralSettings/Settings/Interface"
          );
          return {
            element: (
              <PermissionRoute
                Component={InterfaceSettings}
                permission={PERMISSIONS.customizationManage}
              />
            ),
          };
        },
      },
      {
        path: "/settings/branding",
        lazy: async () => {
          const { default: BrandingSettings } = await import(
            "@/pages/GeneralSettings/Settings/Branding"
          );
          return {
            element: (
              <PermissionRoute
                Component={BrandingSettings}
                permission={PERMISSIONS.customizationManage}
              />
            ),
          };
        },
      },
      {
        path: "/settings/default-system-prompt",
        lazy: async () => {
          const { default: DefaultSystemPrompt } = await import(
            "@/pages/Admin/DefaultSystemPrompt"
          );
          return {
            element: (
              <PermissionRoute
                Component={DefaultSystemPrompt}
                permission={PERMISSIONS.defaultSystemPromptManage}
              />
            ),
          };
        },
      },
      {
        path: "/settings/chat",
        lazy: async () => {
          const { default: ChatSettings } = await import(
            "@/pages/GeneralSettings/Settings/Chat"
          );
          return {
            element: (
              <PermissionRoute
                Component={ChatSettings}
                permission={PERMISSIONS.customizationManage}
              />
            ),
          };
        },
      },
      {
        path: "/settings/beta-features",
        lazy: async () => {
          const { default: ExperimentalFeatures } = await import(
            "@/pages/Admin/ExperimentalFeatures"
          );
          return { element: <AdminRoute Component={ExperimentalFeatures} /> };
        },
      },
      {
        path: "/settings/api-keys",
        lazy: async () => {
          const { default: GeneralApiKeys } = await import(
            "@/pages/GeneralSettings/ApiKeys"
          );
          return {
            element: (
              <PermissionRoute
                Component={GeneralApiKeys}
                permission={PERMISSIONS.apiKeysManage}
              />
            ),
          };
        },
      },
      {
        path: "/settings/model-routers",
        lazy: async () => {
          const { default: ModelRouters } = await import(
            "@/pages/GeneralSettings/ModelRouters"
          );
          return {
            element: (
              <PermissionRoute
                Component={ModelRouters}
                permission={PERMISSIONS.aiProvidersManage}
              />
            ),
          };
        },
      },
      {
        path: "/settings/model-routers/:id",
        lazy: async () => {
          const { default: RouterRulesPage } = await import(
            "@/pages/GeneralSettings/ModelRouters/RouterRulesPage"
          );
          return {
            element: (
              <PermissionRoute
                Component={RouterRulesPage}
                permission={PERMISSIONS.aiProvidersManage}
              />
            ),
          };
        },
      },
      {
        path: "/settings/system-prompt-variables",
        lazy: async () => {
          const { default: SystemPromptVariables } = await import(
            "@/pages/Admin/SystemPromptVariables"
          );
          return {
            element: (
              <PermissionRoute
                Component={SystemPromptVariables}
                permission={PERMISSIONS.promptVariablesManage}
              />
            ),
          };
        },
      },
      {
        path: "/settings/browser-extension",
        lazy: async () => {
          const { default: GeneralBrowserExtension } = await import(
            "@/pages/GeneralSettings/BrowserExtensionApiKey"
          );
          return {
            element: (
              <PermissionRoute
                Component={GeneralBrowserExtension}
                permission={PERMISSIONS.browserExtensionManage}
              />
            ),
          };
        },
      },
      {
        path: "/settings/workspace-chats",
        lazy: async () => {
          const { default: GeneralChats } = await import(
            "@/pages/GeneralSettings/Chats"
          );
          return {
            element: (
              <PermissionRoute
                Component={GeneralChats}
                permission={PERMISSIONS.chatsViewAll}
              />
            ),
          };
        },
      },
      {
        path: "/settings/invites",
        lazy: async () => {
          const { default: AdminInvites } = await import(
            "@/pages/Admin/Invitations"
          );
          return {
            element: (
              <PermissionRoute
                Component={AdminInvites}
                permission={PERMISSIONS.invitesManage}
              />
            ),
          };
        },
      },
      {
        path: "/settings/roles",
        lazy: async () => {
          const { default: AdminRoles } = await import("@/pages/Admin/Roles");
          return { element: <AdminRoute Component={AdminRoles} /> };
        },
      },
      {
        path: "/settings/retention-policy",
        lazy: async () => {
          const { default: AdminRetentionPolicy } = await import(
            "@/pages/Admin/RetentionPolicy"
          );
          return { element: <AdminRoute Component={AdminRetentionPolicy} /> };
        },
      },
      {
        path: "/settings/users",
        lazy: async () => {
          const { default: AdminUsers } = await import("@/pages/Admin/Users");
          return {
            element: (
              <PermissionRoute
                Component={AdminUsers}
                permission={PERMISSIONS.usersManage}
              />
            ),
          };
        },
      },
      {
        path: "/settings/workspaces",
        lazy: async () => {
          const { default: AdminWorkspaces } = await import(
            "@/pages/Admin/Workspaces"
          );
          return {
            element: (
              <PermissionRoute
                Component={AdminWorkspaces}
                permission={PERMISSIONS.workspacesViewAll}
              />
            ),
          };
        },
      },
      // Onboarding Flow
      {
        path: "/onboarding",
        element: <OnboardingFlow />,
      },
      {
        path: "/onboarding/:step",
        element: <OnboardingFlow />,
      },
      // Experimental feature pages
      {
        path: "/settings/beta-features/live-document-sync/manage",
        lazy: async () => {
          const { default: LiveDocumentSyncManage } = await import(
            "@/pages/Admin/ExperimentalFeatures/Features/LiveSync/manage"
          );
          return {
            element: <AdminRoute Component={LiveDocumentSyncManage} />,
          };
        },
      },
      {
        path: "/settings/community-hub/trending",
        lazy: async () => {
          const { default: CommunityHubTrending } = await import(
            "@/pages/GeneralSettings/CommunityHub/Trending"
          );
          return {
            element: (
              <PermissionRoute
                Component={CommunityHubTrending}
                permission={PERMISSIONS.communityHubManage}
              />
            ),
          };
        },
      },
      {
        path: "/settings/community-hub/authentication",
        lazy: async () => {
          const { default: CommunityHubAuthentication } = await import(
            "@/pages/GeneralSettings/CommunityHub/Authentication"
          );
          return {
            element: (
              <PermissionRoute
                Component={CommunityHubAuthentication}
                permission={PERMISSIONS.communityHubManage}
              />
            ),
          };
        },
      },
      {
        path: "/settings/community-hub/import-item",
        lazy: async () => {
          const { default: CommunityHubImportItem } = await import(
            "@/pages/GeneralSettings/CommunityHub/ImportItem"
          );
          return {
            element: (
              <PermissionRoute
                Component={CommunityHubImportItem}
                permission={PERMISSIONS.communityHubManage}
              />
            ),
          };
        },
      },
      {
        path: "/settings/mobile-connections",
        lazy: async () => {
          const { default: MobileConnections } = await import(
            "@/pages/GeneralSettings/MobileConnections"
          );
          return {
            element: (
              <PermissionRoute
                Component={MobileConnections}
                permission={PERMISSIONS.mobileManage}
              />
            ),
          };
        },
      },
      {
        path: "/settings/external-connections/telegram",
        lazy: async () => {
          const { default: TelegramBotSettings } = await import(
            "@/pages/GeneralSettings/Connections/TelegramBot"
          );
          return { element: <AdminRoute Component={TelegramBotSettings} /> };
        },
      },
      {
        path: "/settings/scheduled-jobs",
        lazy: async () => {
          const { default: ScheduledJobs } = await import(
            "@/pages/GeneralSettings/ScheduledJobs"
          );
          return { element: <SingleUserRoute Component={ScheduledJobs} /> };
        },
      },
      {
        path: "/settings/scheduled-jobs/:id/runs",
        lazy: async () => {
          const { default: ScheduledJobRuns } = await import(
            "@/pages/GeneralSettings/ScheduledJobs/RunHistoryPage"
          );
          return { element: <SingleUserRoute Component={ScheduledJobRuns} /> };
        },
      },
      {
        path: "/settings/scheduled-jobs/:id/runs/:runId",
        lazy: async () => {
          const { default: ScheduledJobRunDetail } = await import(
            "@/pages/GeneralSettings/ScheduledJobs/RunDetailPage"
          );
          return {
            element: <SingleUserRoute Component={ScheduledJobRunDetail} />,
          };
        },
      },
      // Catch-all route for 404s
      {
        path: "*",
        lazy: async () => {
          const { default: NotFound } = await import("@/pages/404");
          return { element: <NotFound /> };
        },
      },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <REACTWRAP>
    <RouterProvider router={router} />
  </REACTWRAP>
);
