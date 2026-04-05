import type { GraphStore, GraphReader, GitReader } from "sevo-score";
/** Create a GraphStore backed by the filesystem + git */
export declare function createGraphStore(graphDir?: string): GraphStore;
/** Create a GraphReader for sevo-score's computeSevoScore() */
export declare function createGraphReader(graphDir?: string): GraphReader;
/** Create a GitReader for sevo-score's detectForkPoint() */
export declare function createGitReader(): GitReader;
