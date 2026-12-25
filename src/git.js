import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);

export class NotAGitRepoError extends Error {}

export async function changedFiles(root = process.cwd()) {
  try {
    await run("git", ["rev-parse", "--is-inside-work-tree"], { cwd: root });
  } catch {
    throw new NotAGitRepoError("--diff needs a Git repository, but none was found here");
  }

  try {
    await run("git", ["rev-parse", "--verify", "HEAD"], { cwd: root });
  } catch {
    throw new NotAGitRepoError("--diff needs at least one commit (HEAD does not exist yet)");
  }

  // --relative makes paths relative to the current folder, matching walk.js.
  // --diff-filter=d skips files that were deleted.
  const { stdout } = await run(
    "git",
    ["diff", "--name-only", "--relative", "--diff-filter=d", "HEAD"],
    { cwd: root }
  );

  return new Set(stdout.split("\n").map((line) => line.trim()).filter(Boolean));
}