import { access } from "node:fs/promises";

const requiredFiles = [
  "apps/linux-shell/app.tsx",
  "apps/linux-shell/src/theme.ts",
  "apps/linux-shell/src/windows/bar.tsx",
  "apps/linux-shell/src/windows/side-panel.tsx",
  "docs/linux-shell-architecture.md",
  "docs/linux-install.md",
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

const missing = results.filter((entry) => !entry.ok);

if (missing.length > 0) {
  console.error("Linux shell verification failed:");
  for (const entry of missing) {
    console.error(`- Missing: ${entry.file}`);
  }
  process.exit(1);
}

console.log("Linux shell scaffold verification passed.");
