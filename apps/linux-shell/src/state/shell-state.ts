export type ContextLevel = "level0" | "level1" | "level2"

export const shellState = {
  workspace: "Workspace 2",
  focusedApp: "Code Editor",
  notifications: 3,
  contextLevel: "level0" as ContextLevel,
  approvals: [
    "Enable focus mode for 45 minutes",
    "Allow screenshot context escalation",
  ],
  memories: [
    "User prefers concise terminal explanations.",
    "Project context: Horus is the bootstrap repo for Aegis OS.",
    "Approved pattern: focus mode can mute notifications for 45 minutes.",
  ],
  activity: [
    "Shell surface initialized.",
    "Daemon connected in local mock mode.",
    "Provider validation status: ok.",
  ],
}

export function workspaceSummary(level: ContextLevel) {
  if (level === "level0") {
    return "Metadata-only view: Code Editor is focused, Terminal and Browser are open, and 3 notifications are waiting."
  }

  if (level === "level1") {
    return "Structured view: selected text mentions provider routing, clipboard contains a git push command, and project docs are visible."
  }

  return "Pixel view: the workspace contains docs, terminal output, and provider settings related to Horus."
}
