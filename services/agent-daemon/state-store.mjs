import { createWorkspaceSummary } from "../../packages/shell-core/context.js"
import { getDatabase, getDatabasePath } from "../persistence/database.mjs"

const db = getDatabase()

export function getWorkspaceContext(level = "level0") {
  return {
    level,
    summary: createWorkspaceSummary(level),
    focused_app: "Code Editor",
    workspace: "Workspace 2",
    open_windows: ["Code Editor", "Terminal", "Browser"],
    notifications_count: listNotifications().length,
  }
}

export function listApprovals() {
  return db.prepare(`
    SELECT id, title, tool, risk, status, created_at, updated_at
    FROM approvals
    ORDER BY updated_at DESC
  `).all()
}

export function listNotifications() {
  return db.prepare(`
    SELECT id, title, body, source, created_at
    FROM notifications
    ORDER BY created_at DESC
  `).all()
}

export function listMemories() {
  return db.prepare(`
    SELECT id, type, content, source, created_at, confidence, editable, ttl_days
    FROM memories
    ORDER BY created_at DESC
  `).all().map((row) => ({
    ...row,
    editable: Boolean(row.editable),
  }))
}

export function listAuditEntries() {
  return db.prepare(`
    SELECT id, timestamp, user_request, agent, tools_used_json, action_proposed, action_executed, approval_status, result, rollback_hint
    FROM audit_log
    ORDER BY id DESC
    LIMIT 100
  `).all().map((row) => ({
    ...row,
    tools_used: JSON.parse(row.tools_used_json),
  }))
}

export function proposeAction(action) {
  const now = new Date().toISOString()
  const proposal = {
    id: `proposal_${Date.now()}`,
    action,
    status: "pending",
  }

  db.prepare(`
    INSERT INTO audit_log (
      timestamp, user_request, agent, tools_used_json, action_proposed, action_executed, approval_status, result, rollback_hint
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    now,
    action,
    "shell",
    JSON.stringify(["shell.action.propose"]),
    action,
    null,
    "pending",
    "awaiting approval",
    null,
  )

  return proposal
}

export function getProviderStatus() {
  const routing = db.prepare(`
    SELECT mode, shared_profile_id, shell_profile_id, terminal_profile_id
    FROM provider_routing
    LIMIT 1
  `).get()

  const profiles = db.prepare(`
    SELECT id, provider, base_url, model, secret_ref, validated_at, last_validation_status, enabled
    FROM provider_profiles
    ORDER BY id
  `).all().map((row) => ({
    ...row,
    enabled: Boolean(row.enabled),
  }))

  const primary = profiles.find((profile) => profile.id === routing?.shared_profile_id) ?? profiles[0]

  return {
    mode: routing?.mode ?? "shared",
    shared_profile_id: routing?.shared_profile_id ?? null,
    shell_profile_id: routing?.shell_profile_id ?? null,
    terminal_profile_id: routing?.terminal_profile_id ?? null,
    profiles,
    validation: primary?.last_validation_status ?? "unverified",
  }
}

export function getPersistenceStatus() {
  return {
    backend: "sqlite",
    database_path: getDatabasePath(),
  }
}
