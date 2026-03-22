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

export function getShellSnapshot(level = "level0") {
  return {
    context: getWorkspaceContext(level),
    approvals: listApprovals(),
    notifications: listNotifications(),
    memories: listMemories(),
    audit: listAuditEntries().slice(0, 10),
    providers: getProviderStatus(),
    persistence: getPersistenceStatus(),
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

export function updateApprovalStatus(id, status) {
  const now = new Date().toISOString()
  const result = db.prepare(`
    UPDATE approvals
    SET status = ?, updated_at = ?
    WHERE id = ?
  `).run(status, now, id)

  return {
    id,
    status,
    updated: result.changes > 0,
  }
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

export function getSetting(key) {
  const row = db.prepare(`
    SELECT key, value_json, updated_at
    FROM settings
    WHERE key = ?
  `).get(key)

  if (!row) {
    return null
  }

  return {
    key: row.key,
    value: JSON.parse(row.value_json),
    updated_at: row.updated_at,
  }
}

export function setSetting(key, value) {
  const now = new Date().toISOString()
  db.prepare(`
    INSERT INTO settings (key, value_json, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET
      value_json = excluded.value_json,
      updated_at = excluded.updated_at
  `).run(key, JSON.stringify(value), now)

  return getSetting(key)
}

export function upsertMemory(memory) {
  const createdAt = memory.created_at || new Date().toISOString()
  db.prepare(`
    INSERT INTO memories (id, type, content, source, created_at, confidence, editable, ttl_days)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      type = excluded.type,
      content = excluded.content,
      source = excluded.source,
      created_at = excluded.created_at,
      confidence = excluded.confidence,
      editable = excluded.editable,
      ttl_days = excluded.ttl_days
  `).run(
    memory.id,
    memory.type,
    memory.content,
    memory.source,
    createdAt,
    memory.confidence,
    memory.editable ? 1 : 0,
    memory.ttl_days,
  )

  return listMemories().find((entry) => entry.id === memory.id) ?? null
}

export function deleteMemory(id) {
  const result = db.prepare(`DELETE FROM memories WHERE id = ?`).run(id)
  return { id, deleted: result.changes > 0 }
}

export function upsertProviderProfile(profile) {
  db.prepare(`
    INSERT INTO provider_profiles (id, provider, base_url, model, secret_ref, validated_at, last_validation_status, enabled)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      provider = excluded.provider,
      base_url = excluded.base_url,
      model = excluded.model,
      secret_ref = excluded.secret_ref,
      validated_at = excluded.validated_at,
      last_validation_status = excluded.last_validation_status,
      enabled = excluded.enabled
  `).run(
    profile.id,
    profile.provider,
    profile.base_url ?? null,
    profile.model,
    profile.secret_ref,
    profile.validated_at ?? null,
    profile.last_validation_status,
    profile.enabled ? 1 : 0,
  )

  return getProviderStatus()
}

export function setProviderRouting(routing) {
  const now = new Date().toISOString()
  db.prepare(`
    INSERT INTO provider_routing (id, mode, shared_profile_id, shell_profile_id, terminal_profile_id, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      mode = excluded.mode,
      shared_profile_id = excluded.shared_profile_id,
      shell_profile_id = excluded.shell_profile_id,
      terminal_profile_id = excluded.terminal_profile_id,
      updated_at = excluded.updated_at
  `).run(
    routing.id ?? "routing_default",
    routing.mode,
    routing.shared_profile_id ?? null,
    routing.shell_profile_id ?? null,
    routing.terminal_profile_id ?? null,
    now,
  )

  return getProviderStatus()
}
