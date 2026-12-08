import { LAST_WORKSPACE_THREAD_MAP } from "@/utils/constants";
import paths from "@/utils/paths";
import { safeJsonParse } from "@/utils/request";

// Remembers, per browser tab, which thread was last open in each workspace so
// leaving workspace settings returns there instead of the default thread.
// sessionStorage keeps separate tabs from sending each other to their threads.

function readMap() {
  return (
    safeJsonParse(sessionStorage.getItem(LAST_WORKSPACE_THREAD_MAP), {}) ?? {}
  );
}

/**
 * Record the thread open in a workspace. Pass a null threadSlug when the
 * workspace's default thread is open, which forgets any remembered thread.
 * @param {string} workspaceSlug
 * @param {string|null} threadSlug
 */
export function rememberWorkspaceThread(workspaceSlug, threadSlug = null) {
  const map = readMap();
  if (threadSlug) map[workspaceSlug] = threadSlug;
  else delete map[workspaceSlug];
  sessionStorage.setItem(LAST_WORKSPACE_THREAD_MAP, JSON.stringify(map));
}

/**
 * The path to go back to a workspace: the thread last open in it in this tab,
 * or the workspace's default thread.
 * @param {string} workspaceSlug
 * @returns {string}
 */
export function workspaceReturnPath(workspaceSlug) {
  const threadSlug = readMap()[workspaceSlug];
  return threadSlug
    ? paths.workspace.thread(workspaceSlug, threadSlug)
    : paths.workspace.chat(workspaceSlug);
}
