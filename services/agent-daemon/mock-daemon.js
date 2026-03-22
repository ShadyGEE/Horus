import { classifyInput, buildRepairResponse } from "../../packages/terminal-core/classifier.js";
import { createWorkspaceSummary } from "../../packages/shell-core/context.js";
import {
  getProviderStatus,
  getWorkspaceContext,
  listApprovals,
  listNotifications
} from "./state-store.mjs";

export function resolveProviders(mode) {
  if (mode === "shared") {
    return {
      mode,
      shared_profile_id: "profile_default",
      shell_profile_id: "profile_default",
      terminal_profile_id: "profile_default"
    };
  }

  return {
    mode,
    shared_profile_id: null,
    shell_profile_id: "profile_default",
    terminal_profile_id: "profile_terminal_local"
  };
}

export function simulateShellAction(level) {
  return {
    summary: getWorkspaceContext(level).summary || createWorkspaceSummary(level),
    proposed_action: "Enable focus mode for 45 minutes and mute notifications.",
    approval_required: true,
    tool: "notification_manager"
  };
}

export function getShellSnapshot(level = "level0") {
  return {
    context: getWorkspaceContext(level),
    approvals: listApprovals(),
    notifications: listNotifications(),
    providers: getProviderStatus()
  };
}

export function simulateTerminalTurn(input) {
  const classification = classifyInput(input);

  if (classification.kind === "valid_command") {
    if (input.trim() === "git pus origin main") {
      return {
        classification,
        execution: {
          success: false,
          stdout: "",
          stderr: "git: 'pus' is not a git command. See 'git --help'.",
          exit_code: 1
        },
        repair: buildRepairResponse(
          input,
          "git: 'pus' is not a git command. See 'git --help'.",
          1
        )
      };
    }

    return {
      classification,
      execution: {
        success: true,
        stdout: "Command executed successfully in MVP simulator.",
        stderr: "",
        exit_code: 0
      }
    };
  }

  if (classification.kind === "dangerous_command") {
    return {
      classification,
      approval_required: true,
      message: "This command is blocked pending explicit approval."
    };
  }

  return {
    classification,
    ai_response: "The terminal agent would answer this request in AI mode, explain the next step, and offer a runnable command where appropriate."
  };
}
