import GLib from "gi://GLib"

export type AgentSurface = "shell" | "terminal" | "planner"
export type ContextLevel = "level0" | "level1" | "level2"

export type HMessage<T = Record<string, unknown>> = {
  id: string
  type: string
  source: AgentSurface
  target: string
  timestamp: string
  payload: T
}

export type ProviderProfile = {
  id: string
  provider: string
  base_url: string | null
  model: string
  secret_ref: string
  validated_at: string | null
  last_validation_status: "ok" | "warning" | "error" | "unverified"
  enabled: boolean
}

export type ProviderStatus = {
  mode: "shared" | "separate"
  shared_profile_id: string | null
  shell_profile_id: string | null
  terminal_profile_id: string | null
  profiles: ProviderProfile[]
  validation: "ok" | "warning" | "error" | "unverified"
}

export type ShellSnapshot = {
  context: {
    level: ContextLevel
    summary: string
    focused_app: string
    workspace: string
    open_windows: string[]
    notifications_count: number
  }
  approvals: Array<{
    id: string
    title: string
    tool: string
    risk: string
    status: string
  }>
  notifications: Array<{
    id: string
    title: string
    body: string
    source: string
  }>
  memories: Array<{
    id: string
    type: string
    content: string
    source: string
    created_at: string
    confidence: number
    editable: boolean
    ttl_days: number
  }>
  audit: Array<{
    id: number
    timestamp: string
    action_proposed: string
    result: string
  }>
  providers: ProviderStatus
  persistence: {
    backend: string
    database_path: string
  }
}

type DaemonResponse<T> = {
  ok: boolean
  payload: T
  error?: string
}

export class HorusDaemonClient {
  readonly repoRoot = GLib.getenv("HORUS_REPO_ROOT") || GLib.get_current_dir()
  readonly nodeBin = GLib.getenv("HORUS_NODE_BIN") || "node"
  readonly clientScript = GLib.getenv("HORUS_CLIENT_SCRIPT") || `${this.repoRoot}/services/agent-daemon/client.mjs`

  buildMessage<T>(type: string, payload: T, source: AgentSurface = "shell"): HMessage<T> {
    return {
      id: `msg_${Date.now()}`,
      type,
      source,
      target: "agent-daemon",
      timestamp: new Date().toISOString(),
      payload,
    }
  }

  requestShellSnapshot(level: ContextLevel = "level0"): ShellSnapshot {
    return this.invoke("shell.snapshot", { level }, createFallbackSnapshot(level))
  }

  requestProviderStatus(): ProviderStatus {
    return this.invoke("provider.status", {}, createFallbackSnapshot("level0").providers)
  }

  requestPersistenceStatus() {
    return this.invoke("persistence.status", {}, createFallbackSnapshot("level0").persistence)
  }

  updateApproval(id: string, status: string) {
    return this.invoke("shell.approvals.update", { id, status }, { id, status, updated: false })
  }

  setSetting(key: string, value: unknown) {
    return this.invoke("settings.set", { key, value }, { key, value, updated_at: new Date().toISOString() })
  }

  upsertProviderProfile(profile: ProviderProfile) {
    return this.invoke("provider.profile.upsert", profile, createFallbackSnapshot("level0").providers)
  }

  setProviderRouting(routing: Record<string, unknown>) {
    return this.invoke("provider.routing.set", routing, createFallbackSnapshot("level0").providers)
  }

  private invoke<T>(type: string, payload: Record<string, unknown>, fallback: T): T {
    try {
      const command = [this.nodeBin, this.clientScript, type]

      if (Object.keys(payload).length > 0) {
        command.push(JSON.stringify(payload))
      }

      const [ok, stdout, stderr, status] = GLib.spawn_sync(
        this.repoRoot,
        command,
        null,
        GLib.SpawnFlags.SEARCH_PATH,
        null,
      )

      if (!ok || status !== 0) {
        logDaemonFailure(type, stderr)
        return fallback
      }

      const raw = decode(stdout).trim()
      if (!raw) {
        return fallback
      }

      const parsed = JSON.parse(raw) as DaemonResponse<T>
      if (!parsed.ok) {
        return fallback
      }

      return parsed.payload
    } catch (error) {
      console.error(`Horus daemon call failed for ${type}:`, error)
      return fallback
    }
  }
}

function decode(value: Uint8Array | string | null | undefined) {
  if (!value) {
    return ""
  }

  if (typeof value === "string") {
    return value
  }

  return new TextDecoder().decode(value)
}

function logDaemonFailure(type: string, stderr: Uint8Array | string | null | undefined) {
  const message = decode(stderr).trim()
  if (message) {
    console.warn(`Horus daemon fallback for ${type}: ${message}`)
  }
}

function createFallbackSnapshot(level: ContextLevel): ShellSnapshot {
  return {
    context: {
      level,
      summary: "Daemon unavailable. Showing cached shell scaffold state.",
      focused_app: "Code Editor",
      workspace: "Workspace 2",
      open_windows: ["Code Editor", "Terminal", "Browser"],
      notifications_count: 0,
    },
    approvals: [],
    notifications: [],
    memories: [],
    audit: [],
    providers: {
      mode: "shared",
      shared_profile_id: "profile_default",
      shell_profile_id: "profile_default",
      terminal_profile_id: "profile_default",
      profiles: [],
      validation: "unverified",
    },
    persistence: {
      backend: "unknown",
      database_path: "unavailable",
    },
  }
}

export const daemonClient = new HorusDaemonClient()
