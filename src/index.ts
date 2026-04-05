// sevo-engine — the SEVO evolution engine
//
// Usage:
//   import { createGraphStore, createRunner, createScorer, createSelector } from "sevo-engine";
//
// Implements the contracts from sevo-score. Provides:
// - Append-only graph store (filesystem + git)
// - Sandboxed agent runner (Deno subprocess)
// - EQS scorer (blended formula)
// - Selection with diversity enforcement
// - LLM-driven mutation via Claude CLI
//
// Works in both Node and Deno.

// Graph
export { createGraphStore, createGraphReader, createGitReader } from "./graph.js";

// Runner
export { createRunner, type RunPermissions, DEFAULT_PERMISSIONS } from "./runner.js";

// Scorer
export { createScorer } from "./scorer.js";

// Selector
export {
  createSelector,
  MAX_RESOURCE_SHARE,
  MIN_ACTIVE_VARIANTS,
} from "./selector.js";

// Mutator
export { createMutator, callClaude, type MutatorOptions } from "./mutator.js";

// Git
export { git } from "./git.js";

// Re-export key types from sevo-score for convenience
export type {
  GraphStore,
  GraphReader,
  GitReader,
  AgentRunner,
  Mutator,
  Selector,
  Scorer,
  AgentOutput,
} from "sevo-score";
