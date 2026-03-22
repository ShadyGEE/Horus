import { daemonClient, type ProviderStatus } from "../ipc/client"
import { shellState, workspaceSummary, type ContextLevel } from "./shell-state"

export async function loadRuntimeSnapshot(level: ContextLevel) {
  const summaryMessage = await daemonClient.requestWorkspaceSummary(level)
  const approvalsMessage = await daemonClient.requestApprovals()
  const providerStatus = await daemonClient.requestProviderStatus()

  return {
    summary: workspaceSummary(level),
    summaryMessage,
    approvalsMessage,
    providerStatus,
    shellState,
  }
}

export function providerStatusLabel(status: ProviderStatus) {
  if (status.validation === "ok") {
    return `Provider OK (${status.mode})`
  }

  if (status.validation === "warning") {
    return `Provider Warning (${status.mode})`
  }

  if (status.validation === "error") {
    return `Provider Error (${status.mode})`
  }

  return `Provider Unverified (${status.mode})`
}
