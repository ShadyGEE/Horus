import { access } from "node:fs/promises";

const requiredFiles = [
  "deploy/linux/systemd/horus-daemon.service",
  "deploy/linux/systemd/horus-shell.service",
  "deploy/linux/autostart/horus-shell.desktop",
  "deploy/linux/config/horus.env.example",
  "services/agent-daemon/ipc-contract.md",
  "services/agent-daemon/README.md",
  "apps/linux-shell/src/ipc/client.ts",
  "apps/linux-shell/src/state/runtime.ts",
  "apps/linux-shell/src/windows/notifications.tsx",
  "apps/terminal-native/README.md",
  "docs/terminal-native-architecture.md"
];

const checks = await Promise.all(
  requiredFiles.map(async (file) => {
    try {
      await access(file);
      return { file, ok: true };
    } catch {
      return { file, ok: false };
    }
  }),
);

const missing = checks.filter((entry) => !entry.ok);

if (missing.length) {
  console.error("Linux runtime verification failed:");
  for (const item of missing) {
    console.error(`- Missing: ${item.file}`);
  }
  process.exit(1);
}

console.log("Linux runtime scaffold verification passed.");
