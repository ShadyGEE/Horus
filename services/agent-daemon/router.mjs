import {
  deleteMemory,
  getSetting,
  getProviderStatus,
  getPersistenceStatus,
  getShellSnapshot,
  getWorkspaceContext,
  listApprovals,
  listAuditEntries,
  listMemories,
  listNotifications,
  proposeAction,
  setProviderRouting,
  setSetting,
  updateApprovalStatus,
  upsertMemory,
  upsertProviderProfile,
} from "./state-store.mjs"

export function handleMessage(message) {
  switch (message.type) {
    case "shell.context.request":
      return ok(message, getWorkspaceContext(message.payload?.level))
    case "shell.snapshot":
      return ok(message, getShellSnapshot(message.payload?.level))
    case "shell.approvals.list":
      return ok(message, { items: listApprovals() })
    case "shell.approvals.update":
      return ok(message, updateApprovalStatus(message.payload?.id, message.payload?.status))
    case "shell.notifications.list":
      return ok(message, { items: listNotifications() })
    case "shell.action.propose":
      return ok(message, proposeAction(message.payload?.action || "Unknown action"))
    case "provider.status":
      return ok(message, getProviderStatus())
    case "provider.profile.upsert":
      return ok(message, upsertProviderProfile(message.payload))
    case "provider.routing.set":
      return ok(message, setProviderRouting(message.payload))
    case "persistence.status":
      return ok(message, getPersistenceStatus())
    case "settings.get":
      return ok(message, getSetting(message.payload?.key))
    case "settings.set":
      return ok(message, setSetting(message.payload?.key, message.payload?.value))
    case "memory.list":
      return ok(message, { items: listMemories() })
    case "memory.upsert":
      return ok(message, upsertMemory(message.payload))
    case "memory.delete":
      return ok(message, deleteMemory(message.payload?.id))
    case "audit.list":
      return ok(message, { items: listAuditEntries() })
    case "health.ping":
      return ok(message, {
        service: "horus-agent-daemon",
        status: "ok",
        timestamp: new Date().toISOString(),
      })
    default:
      return error(message, `Unsupported message type: ${message.type}`)
  }
}

function ok(message, payload) {
  return {
    id: `resp_${Date.now()}`,
    reply_to: message.id ?? null,
    type: `${message.type}.result`,
    ok: true,
    timestamp: new Date().toISOString(),
    payload,
  }
}

function error(message, details) {
  return {
    id: `resp_${Date.now()}`,
    reply_to: message.id ?? null,
    type: `${message.type}.error`,
    ok: false,
    timestamp: new Date().toISOString(),
    error: details,
  }
}
