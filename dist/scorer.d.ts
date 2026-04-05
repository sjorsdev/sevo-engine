import type { Scorer } from "sevo-score";
import type { GraphStore } from "sevo-score";
/**
 * Create a Scorer that computes EQS using the blended formula:
 * EQS = 0.6 × improvementSignal + 0.4 × absoluteFitness
 *
 * Where improvementSignal = (accuracy × magnitude) / (branches × predictionError)
 */
export declare function createScorer(graph: GraphStore): Scorer;
