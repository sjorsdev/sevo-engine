import type { Mutator } from "sevo-score";
import type { GraphStore } from "sevo-score";
export interface MutatorOptions {
    /** Path to claude CLI (defaults to ~/.local/bin/claude) */
    claudePath?: string;
    /** Model to use (defaults to "haiku") */
    model?: string;
    /** Max retries (defaults to 3) */
    retries?: number;
}
declare function callClaude(prompt: string, options?: MutatorOptions): Promise<string>;
/** Create a Mutator that proposes changes via Claude CLI */
export declare function createMutator(graph: GraphStore, options?: MutatorOptions): Mutator;
export { callClaude };
