import fs from "node:fs"
import path from "node:path"
import Database from "better-sqlite3"

const isWindows = process.platform === "win32"

function resolveDatabasePath() {
  if (process.env.HORUS_DB_PATH) {
    return process.env.HORUS_DB_PATH
  }

  if (isWindows) {
    return path.resolve(process.cwd(), ".horus", "horus.db")
  }

  const home = process.env.HOME || "/tmp"
  return path.join(home, ".local", "share", "horus", "horus.db")
}

function ensureDirectory(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
}

const dbPath = resolveDatabasePath()
ensureDirectory(dbPath)

const db = new Database(dbPath)
db.pragma("journal_mode = WAL")

db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS approvals (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    tool TEXT NOT NULL,
    risk TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    source TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS memories (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    content TEXT NOT NULL,
    source TEXT NOT NULL,
    created_at TEXT NOT NULL,
    confidence REAL NOT NULL,
    editable INTEGER NOT NULL,
    ttl_days INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS audit_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp TEXT NOT NULL,
    user_request TEXT NOT NULL,
    agent TEXT NOT NULL,
    tools_used_json TEXT NOT NULL,
    action_proposed TEXT NOT NULL,
    action_executed TEXT,
    approval_status TEXT NOT NULL,
    result TEXT NOT NULL,
    rollback_hint TEXT
  );

  CREATE TABLE IF NOT EXISTS provider_profiles (
    id TEXT PRIMARY KEY,
    provider TEXT NOT NULL,
    base_url TEXT,
    model TEXT NOT NULL,
    secret_ref TEXT NOT NULL,
    validated_at TEXT,
    last_validation_status TEXT NOT NULL,
    enabled INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS provider_routing (
    id TEXT PRIMARY KEY,
    mode TEXT NOT NULL,
    shared_profile_id TEXT,
    shell_profile_id TEXT,
    terminal_profile_id TEXT,
    updated_at TEXT NOT NULL
  );
`)

function seedIfEmpty() {
  const now = new Date().toISOString()

  if (db.prepare("SELECT COUNT(*) AS count FROM approvals").get().count === 0) {
    const insert = db.prepare(`
      INSERT INTO approvals (id, title, tool, risk, status, created_at, updated_at)
      VALUES (@id, @title, @tool, @risk, @status, @created_at, @updated_at)
    `)
    insert.run({
      id: "approval_focus_mode",
      title: "Enable focus mode for 45 minutes",
      tool: "notification_manager",
      risk: "medium",
      status: "pending",
      created_at: now,
      updated_at: now,
    })
    insert.run({
      id: "approval_context_escalation",
      title: "Allow screenshot context escalation",
      tool: "screenshot_tool",
      risk: "high",
      status: "pending",
      created_at: now,
      updated_at: now,
    })
  }

  if (db.prepare("SELECT COUNT(*) AS count FROM notifications").get().count === 0) {
    const insert = db.prepare(`
      INSERT INTO notifications (id, title, body, source, created_at)
      VALUES (@id, @title, @body, @source, @created_at)
    `)
    insert.run({
      id: "notif_1",
      title: "Daemon scaffold ready",
      body: "The Horus agent daemon prototype is accepting IPC requests.",
      source: "system",
      created_at: now,
    })
    insert.run({
      id: "notif_2",
      title: "Provider validation succeeded",
      body: "Shared provider profile is healthy.",
      source: "providers",
      created_at: now,
    })
  }

  if (db.prepare("SELECT COUNT(*) AS count FROM memories").get().count === 0) {
    const insert = db.prepare(`
      INSERT INTO memories (id, type, content, source, created_at, confidence, editable, ttl_days)
      VALUES (@id, @type, @content, @source, @created_at, @confidence, @editable, @ttl_days)
    `)
    insert.run({
      id: "mem_001",
      type: "preference",
      content: "User prefers concise terminal explanations.",
      source: "explicit_user_statement",
      created_at: now,
      confidence: 1,
      editable: 1,
      ttl_days: 365,
    })
    insert.run({
      id: "mem_002",
      type: "project_context",
      content: "Horus is targeting an AGS/GTK shell with a local daemon.",
      source: "project_state",
      created_at: now,
      confidence: 0.95,
      editable: 1,
      ttl_days: 180,
    })
  }

  if (db.prepare("SELECT COUNT(*) AS count FROM provider_profiles").get().count === 0) {
    db.prepare(`
      INSERT INTO provider_profiles (id, provider, base_url, model, secret_ref, validated_at, last_validation_status, enabled)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      "profile_default",
      "openai_compatible",
      "https://api.example.com/v1",
      "gpt-5.1",
      "secret://aegis/profile_default/api_key",
      now,
      "ok",
      1,
    )
  }

  if (db.prepare("SELECT COUNT(*) AS count FROM provider_routing").get().count === 0) {
    db.prepare(`
      INSERT INTO provider_routing (id, mode, shared_profile_id, shell_profile_id, terminal_profile_id, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run("routing_default", "shared", "profile_default", "profile_default", "profile_default", now)
  }

  if (db.prepare("SELECT COUNT(*) AS count FROM audit_log").get().count === 0) {
    db.prepare(`
      INSERT INTO audit_log (
        timestamp, user_request, agent, tools_used_json, action_proposed, action_executed, approval_status, result, rollback_hint
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      now,
      "Continue building Horus as a Linux shell",
      "planner",
      JSON.stringify(["repo_skeleton", "linux_shell_scaffold"]),
      "Create AGS shell scaffolding",
      "Created Linux shell workspace",
      "not-needed",
      "ok",
      null,
    )
  }
}

seedIfEmpty()

export function getDatabase() {
  return db
}

export function getDatabasePath() {
  return dbPath
}
