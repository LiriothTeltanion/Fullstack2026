// Netlify interprets 0 as skip and nonzero as build.
import { spawnSync } from "node:child_process";
import process from "node:process";

const { CONTEXT, CACHED_COMMIT_REF: previous, COMMIT_REF: current } = process.env;
const sha = /^[a-f0-9]{40}$/i;
process.exitCode = 1;
// A missing reference, cold/manual build, or any preview must build.
if (CONTEXT === "production" && sha.test(previous ?? "") && sha.test(current ?? "") && previous !== current) {
  // The exercise viewer publishes the root and indexes Week*/README.md.
  // Ignore only GitHub-only metadata; all other files remain build inputs.
  const diff = spawnSync("git", [
    "diff", "--quiet", "--no-ext-diff", "--no-renames",
    previous, current, "--", ".", ":(top,exclude).github/**",
  ], { stdio: "inherit" });
  // Git errors (e.g. shallow history) also trigger the build.
  if (!diff.error && diff.status === 0) process.exitCode = 0;
}

