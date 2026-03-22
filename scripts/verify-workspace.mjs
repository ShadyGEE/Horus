import { access } from "node:fs/promises";

const requiredFiles = [
  "index.html",
  "apps/shell-ui/index.html",
  "apps/terminal-ui/index.html",
  "apps/settings-ui/index.html",
  "services/agent-daemon/mock-daemon.js",
  "packages/terminal-core/classifier.js"
];

const checks = await Promise.all(
  requiredFiles.map(async (file) => {
    try {
      await access(file);
      return { file, ok: true };
    } catch {
      return { file, ok: false };
    }
  })
);

const failed = checks.filter((entry) => !entry.ok);

if (failed.length) {
  console.error("Workspace verification failed:");
  for (const entry of failed) {
    console.error(`- Missing: ${entry.file}`);
  }
  process.exit(1);
}

console.log("Workspace verification passed.");
