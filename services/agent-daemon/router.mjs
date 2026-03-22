import {
  getProviderStatus,
  getPersistenceStatus,
  getWorkspaceContext,
  listApprovals,
  listAuditEntries,
  listMemories,
  listNotifications,
  proposeAction,
} from "./state-store.mjs"

export function handleMessage(message) {
  switch (message.type) {
    case "shell.context.request":
      return ok(message, getWorkspaceContext(message.payload?.level))
    case "shell.approvals.list":
      return ok(message, { items: listApprovals() })
    case "shell.notifications.list":
      return ok(message, { items: listNotifications() })
    case "shell.action.propose":
      return ok(message, proposeAction(message.payload?.action || "Unknown action"))
    case "provider.status":
      return ok(message, getProviderStatus())
    case "persistence.status":
      return ok(message, getPersistenceStatus())
    case "memory.list":
      return ok(message, { items: listMemories() })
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
