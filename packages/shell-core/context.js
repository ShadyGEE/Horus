export const shellContext = {
  level0: {
    workspace: "Workspace 2",
    focusedApp: "Code Editor",
    openWindows: ["Code Editor", "Terminal", "Browser"],
    notifications: 3
  },
  level1: {
    selectedText: "Refactor provider routing before Tauri integration.",
    clipboard: "git push origin main",
    visibleFiles: ["docs/providers.md", "packages/model-adapter/provider.schema.json"]
  },
  level2: {
    screenshotSummary: "A development workspace with docs, a terminal, and a provider settings view."
  }
};

export function createWorkspaceSummary(contextLevel = "level0") {
  const data = shellContext[contextLevel];

  if (contextLevel === "level0") {
    return `You are on ${data.workspace} with ${data.focusedApp} focused, ${data.openWindows.length} windows open, and ${data.notifications} unread notifications.`;
  }

  if (contextLevel === "level1") {
    return `Selected text mentions provider routing, clipboard contains a git push command, and the visible files are ${data.visibleFiles.join(", ")}.`;
  }

  return data.screenshotSummary;
}
