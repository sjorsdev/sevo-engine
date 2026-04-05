import type { AgentRunner } from "sevo-score";
export interface RunPermissions {
    read: string[];
    write: string[];
    network: string[];
    env: string[];
}
export declare const DEFAULT_PERMISSIONS: RunPermissions;
/** Create an AgentRunner that executes Deno blueprints in a sandbox */
export declare function createRunner(permissions?: RunPermissions, timeoutMs?: number): AgentRunner;
