export const repairExamples = [
  {
    command: "git pus origin main",
    stderr: "git: 'pus' is not a git command. See 'git --help'.",
    exit_code: 1,
    suggested_command: "git push origin main",
    risk: "low"
  }
];
