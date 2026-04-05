// Git operations — wraps child_process for both Node and Deno

import { execFile } from "node:child_process";
import { promisify } from "node:util";

const exec = promisify(execFile);

export const git = {
  async run(args: string[], cwd?: string): Promise<string> {
    const { stdout } = await exec("git", args, { cwd, timeout: 30_000 });
    return stdout.trim();
  },

  async add(path: string): Promise<void> {
    await this.run(["add", path]);
  },

  async commit(message: string): Promise<void> {
    await this.run(["commit", "-m", message]);
  },

  async branch(name: string): Promise<void> {
    await this.run(["checkout", "-b", name]);
  },

  async checkout(name: string): Promise<void> {
    await this.run(["checkout", name]);
  },

  async currentBranch(): Promise<string> {
    return this.run(["branch", "--show-current"]);
  },

  async log(n = 20): Promise<string> {
    return this.run(["log", "--oneline", `-${n}`]);
  },

  async fileCommitTimestamps(filePath: string): Promise<string[]> {
    const output = await this.run(["log", "--format=%aI", "--", filePath]);
    return output.split("\n").filter(Boolean);
  },
};
