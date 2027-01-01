import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, renameSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const script = fileURLToPath(new URL("../../tools/netlify-ignore.mjs", import.meta.url));
test("Netlify only skips metadata-only production diffs", () => {
  const cwd = mkdtempSync(join(tmpdir(), "netlify-ignore-"));
  try {
    const git = (...args) => execFileSync("git", args, { cwd, stdio: ["ignore", "pipe", "pipe"], encoding: "utf8" }).trim();
    git("init");
    git("config", "user.name", "Test");
    git("config", "user.email", "test@example.invalid");
    git("config", "commit.gpgsign", "false");
    mkdirSync(join(cwd, ".github"));
    writeFileSync(join(cwd, "index.html"), "one");
    const commit = () => { git("add", "-A"); git("commit", "-m", "test"); return git("rev-parse", "HEAD"); };
    const start = commit();
    writeFileSync(join(cwd, ".github", "dependabot.yml"), "metadata");
    const metadata = commit();
    writeFileSync(join(cwd, "index.html"), "two");
    const page = commit();
    renameSync(join(cwd, ".github", "dependabot.yml"), join(cwd, "README.md"));
    const moved = commit();
    const code = (previous, current, context = "production") => spawnSync(process.execPath, [script], {
      cwd, env: { ...process.env, CONTEXT: context, CACHED_COMMIT_REF: previous, COMMIT_REF: current },
    }).status;
    assert.equal(code(start, metadata), 0);
    assert.equal(code(start, metadata, "deploy-preview"), 1);
    assert.equal(code(start, metadata, "branch-deploy"), 1);
    assert.equal(code(metadata, page), 1);
    assert.equal(code(page, moved), 1);
    assert.equal(code(start, page), 1);
    assert.equal(code(start, start), 1);
    assert.equal(code("", page), 1);
    assert.equal(code("1".repeat(40), page), 1);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

