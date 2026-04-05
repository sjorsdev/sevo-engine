// Sandboxed agent runner — executes blueprints as subprocesses
import { execFile } from "node:child_process";
import { promisify } from "node:util";
const exec = promisify(execFile);
export const DEFAULT_PERMISSIONS = {
    read: ["./graph", "./blueprints", "./goal.jsonld", "./src"],
    write: ["./graph", process.env.TMPDIR ?? "/tmp"],
    network: [],
    env: [],
};
/** Create an AgentRunner that executes Deno blueprints in a sandbox */
export function createRunner(permissions = DEFAULT_PERMISSIONS, timeoutMs = 300_000) {
    return {
        async run(blueprint) {
            const start = Date.now();
            const args = [
                "run",
                `--allow-read=${permissions.read.join(",")}`,
                `--allow-write=${permissions.write.join(",")}`,
            ];
            if (permissions.network.length) {
                args.push(`--allow-net=${permissions.network.join(",")}`);
            }
            else {
                args.push("--deny-net");
            }
            if (permissions.env.length) {
                args.push(`--allow-env=${permissions.env.join(",")}`);
            }
            args.push(blueprint);
            try {
                const { stdout, stderr } = await exec("deno", args, { timeout: timeoutMs });
                let output;
                try {
                    const lastLine = stdout.trim().split("\n").at(-1) ?? "";
                    output = JSON.parse(lastLine);
                }
                catch {
                    // not JSON
                }
                return {
                    success: true,
                    stdout,
                    stderr,
                    exitCode: 0,
                    durationMs: Date.now() - start,
                    output,
                };
            }
            catch (err) {
                const e = err;
                return {
                    success: false,
                    stdout: e.stdout ?? "",
                    stderr: e.stderr ?? String(err),
                    exitCode: e.code ?? 1,
                    durationMs: Date.now() - start,
                };
            }
        },
    };
}
