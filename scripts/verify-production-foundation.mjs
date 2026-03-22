import { access } from "node:fs/promises";

const requiredFiles = [
  "services/persistence/database.mjs",
  "services/providers/secret-service.mjs",
  "docs/persistence.md",
  "docs/secrets.md",
  "node_modules/better-sqlite3/package.json"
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

if (missing.length) {
  console.error("Production foundation verification failed:");
  for (const entry of missing) {
    console.error(`- Missing: ${entry.file}`);
  }
  process.exit(1);
}

console.log("Production foundation verification passed.");
