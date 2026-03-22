import { access } from "node:fs/promises";

const requiredFiles = [
  "services/agent-daemon/server.mjs",
  "services/agent-daemon/client.mjs",
  "services/agent-daemon/router.mjs",
  "services/agent-daemon/state-store.mjs",
  "docs/daemon-runtime.md",
];

const results = await Promise.all(
  requiredFiles.map(async (file) => {
    try {
      await access(file);
      return { file, ok: true };
    } catch {
      return { file, ok: false };
    }
  }),
);

const missing = results.filter((item) => !item.ok);

if (missing.length) {
  console.error("Daemon runtime verification failed:");
  for (const item of missing) {
    console.error(`- Missing: ${item.file}`);
  }
  process.exit(1);
}

console.log("Daemon runtime verification passed.");
