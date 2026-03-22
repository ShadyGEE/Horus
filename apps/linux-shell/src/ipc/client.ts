export type AgentSurface = "shell" | "terminal" | "planner"

export type HMessage<T = Record<string, unknown>> = {
  id: string
  type: string
  source: AgentSurface
  target: string
  timestamp: string
  payload: T
}

export type ProviderStatus = {
  mode: "shared" | "separate"
  shellProfile: string | null
  terminalProfile: string | null
  validation: "ok" | "warning" | "error" | "unverified"
}

export class HorusDaemonClient {
  constructor(readonly socketPath = "/run/user/1000/horus/daemon.sock") {}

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

  async requestWorkspaceSummary(level: "level0" | "level1" | "level2") {
    return this.buildMessage("shell.context.request", { level })
  }

  async requestApprovals() {
    return this.buildMessage("shell.approvals.list", {})
  }

  async requestProviderStatus(): Promise<ProviderStatus> {
    return {
      mode: "shared",
      shellProfile: "profile_default",
      terminalProfile: "profile_default",
      validation: "ok",
    }
  }

  async proposeShellAction(action: string) {
    return this.buildMessage("shell.action.propose", { action })
  }
}

export const daemonClient = new HorusDaemonClient()
