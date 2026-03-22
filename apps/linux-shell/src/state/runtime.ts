import { daemonClient, type ContextLevel, type ProviderStatus, type ShellSnapshot } from "../ipc/client"

export function loadRuntimeSnapshot(level: ContextLevel) {
  const snapshot = daemonClient.requestShellSnapshot(level)
  return snapshot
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

export function approvalsLabel(snapshot: ShellSnapshot) {
  const pending = snapshot.approvals.filter((item) => item.status === "pending").length
  return `${pending} approvals pending`
}
