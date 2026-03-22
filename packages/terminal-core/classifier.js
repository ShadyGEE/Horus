export function classifyInput(input) {
  const value = input.trim();

  if (!value) {
    return { kind: "empty", reason: "No input provided." };
  }

  const dangerousPatterns = [
    /rm\s+-rf\s+\//i,
    /mkfs/i,
    /dd\s+if=/i,
    /:\(\)\s*\{/,
    /shutdown/i,
    /reboot/i
  ];

  if (dangerousPatterns.some((pattern) => pattern.test(value))) {
    return {
      kind: "dangerous_command",
      reason: "The command matches a destructive or system-level pattern."
    };
  }

  const incompletePatterns = [/(\|\s*)$/, /(&&\s*)$/, /(\bfor\b.*\bdo\s*)$/i, /(^"|"$)/];
  if (incompletePatterns.some((pattern) => pattern.test(value))) {
    return {
      kind: "incomplete_command",
      reason: "The command looks unfinished and likely needs continuation."
    };
  }

  const naturalLanguageHints = [
    "how do",
    "why did",
    "explain",
    "help me",
    "find files",
    "what is",
    "summarize"
  ];
  if (naturalLanguageHints.some((hint) => value.toLowerCase().includes(hint))) {
    return {
      kind: "natural_language",
      reason: "The input reads like a request for help, not a shell command."
    };
  }

  const mixedPattern = /\b(why|how|what)\b.+\b(ls|git|cd|grep|find|cat)\b|\b(ls|git|cd|grep|find|cat)\b.+\?/i;
  if (mixedPattern.test(value)) {
    return {
      kind: "mixed",
      reason: "The input combines a command token with a natural-language question."
    };
  }

  const validCommands = [
    "ls", "pwd", "cd", "mkdir", "touch", "cat", "echo", "git", "grep", "find", "cp", "mv", "rm", "python", "node"
  ];
  const firstToken = value.split(/\s+/)[0];

  if (validCommands.includes(firstToken)) {
    return {
      kind: "valid_command",
      reason: "The first token matches a known shell command for the MVP."
    };
  }

  return {
    kind: "invalid_command",
    reason: "The input does not match the MVP command list and should fall back to AI."
  };
}

export function buildRepairResponse(command, stderr, exitCode) {
  if (/pus/.test(command)) {
    return {
      summary: "The command failed because `pus` is not a git subcommand.",
      cause: "This looks like a typo for `push`.",
      suggested_command: "git push origin main",
      risk: "low",
      auto_rerun_allowed: false,
      stderr,
      exit_code: exitCode
    };
  }

  return {
    summary: "The command exited with an error and needs review.",
    cause: stderr || "Unknown failure in the MVP simulator.",
    suggested_command: "",
    risk: "medium",
    auto_rerun_allowed: false,
    stderr,
    exit_code: exitCode
  };
}
