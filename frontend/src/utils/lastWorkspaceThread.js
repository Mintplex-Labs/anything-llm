import { LAST_CHAT_LOCATION } from "@/utils/constants";
import paths from "@/utils/paths";
import { safeJsonParse } from "@/utils/request";
import Workspace from "@/models/workspace";

// Remembers, per browser tab, where the user last was in the chat UI so
// leaving settings returns there instead of a default thread:
// { workspace: slug of the workspace last open, or null for the home page,
//   threads: { [workspaceSlug]: slug of the thread last open in it } }
// sessionStorage keeps separate tabs from sending each other to their threads.

function read() {
  const stored = safeJsonParse(sessionStorage.getItem(LAST_CHAT_LOCATION));
  return {
    workspace: stored?.workspace ?? null,
    threads: stored?.threads ?? {},
  };
}

function write(location) {
  sessionStorage.setItem(LAST_CHAT_LOCATION, JSON.stringify(location));
}

/**
 * Record the thread open in a workspace. Pass a null threadSlug when the
 * workspace's default thread is open, which forgets any remembered thread.
 * @param {string} workspaceSlug
 * @param {string|null} threadSlug
 */
export function rememberWorkspaceThread(workspaceSlug, threadSlug = null) {
  const location = read();
  location.workspace = workspaceSlug;
  if (threadSlug) location.threads[workspaceSlug] = threadSlug;
  else delete location.threads[workspaceSlug];
  write(location);
}

/** Record that the home page, not a workspace, is open. */
export function rememberHomePage() {
  write({ ...read(), workspace: null });
}

/**
 * @param {string} workspaceSlug
 * @returns {string|null} the thread last open in the workspace in this tab
 */
export function rememberedThread(workspaceSlug) {
  return read().threads[workspaceSlug] ?? null;
}

/**
 * The path to go back to a workspace: the thread last open in it in this tab,
 * or the workspace's default thread.
 * @param {string} workspaceSlug
 * @returns {string}
 */
export function workspaceReturnPath(workspaceSlug) {
  const threadSlug = rememberedThread(workspaceSlug);
  return threadSlug
    ? paths.workspace.thread(workspaceSlug, threadSlug)
    : paths.workspace.chat(workspaceSlug);
}

/**
 * The path to go back to the chat UI from system settings: the workspace and
 * thread last open in this tab, or the home page when that was last open or
 * the workspace is gone.
 * @returns {Promise<string>}
 */
export async function chatReturnPath() {
  const { workspace } = read();
  if (!workspace) return paths.home();
  if (!(await Workspace.bySlug(workspace))) {
    rememberHomePage();
    return paths.home();
  }
  return workspaceReturnPath(workspace);
}
