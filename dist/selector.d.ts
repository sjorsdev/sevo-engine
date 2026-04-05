import type { Selector } from "sevo-score";
import type { GraphStore } from "sevo-score";
declare const MAX_RESOURCE_SHARE = 0.4;
declare const MIN_ACTIVE_VARIANTS = 2;
/** Create a Selector that enforces diversity constraints */
export declare function createSelector(graph: GraphStore): Selector;
export { MAX_RESOURCE_SHARE, MIN_ACTIVE_VARIANTS };
