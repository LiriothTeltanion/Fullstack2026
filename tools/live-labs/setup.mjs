// Each exercise group has its own dependency graph. Use its reviewed lock.
import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const base = dirname(fileURLToPath(import.meta.url));
if (Number(process.versions.node.split(".")[0]) < 24) throw Error("Use Node.js 24 or later.");
for (const part of [".", "node-lessons", "services", "sql-apps", "node-extra"]) {
  const { error, status } = spawnSync(
    process.execPath,
    [process.env.npm_execpath, "ci", "--ignore-scripts", "--no-audit", "--no-fund"],
    { cwd: resolve(base, part), stdio: "inherit" }
  );
  if (error || status !== 0) throw error || Error("Dependency setup failed in " + part);
}
