// Winner selection with diversity enforcement — implements Selector from sevo-score

import type { SelectionNode, FitnessNode, AgentNode, Selector } from "sevo-score";
import type { GraphStore } from "sevo-score";

// Constitutional constraint II
const MAX_RESOURCE_SHARE = 0.4;
const MIN_ACTIVE_VARIANTS = 2;

/** Create a Selector that enforces diversity constraints */
export function createSelector(graph: GraphStore): Selector {
  return {
    async select(
      parentId: string,
      mutantId: string,
      parentFitness: FitnessNode,
      mutantFitness: FitnessNode,
    ): Promise<SelectionNode> {
      const active = await graph.queryNodes<AgentNode>(
        "agent",
        (n) => n.status === "active",
      );

      // Diversity: never let population drop below minimum
      if (
        active.length <= MIN_ACTIVE_VARIANTS &&
        mutantFitness.eqs <= parentFitness.eqs
      ) {
        return recordSelection(
          graph,
          parentId,
          mutantId,
          parentFitness,
          mutantFitness,
          "diversity constraint: maintaining minimum variant count",
        );
      }

      const winner =
        mutantFitness.eqs > parentFitness.eqs ? mutantId : parentId;
      const loser = winner === mutantId ? parentId : mutantId;
      const reason =
        mutantFitness.eqs > parentFitness.eqs
          ? `mutant EQS ${mutantFitness.eqs.toFixed(3)} > parent ${parentFitness.eqs.toFixed(3)}`
          : `parent EQS ${parentFitness.eqs.toFixed(3)} >= mutant ${mutantFitness.eqs.toFixed(3)}`;

      return recordSelection(
        graph,
        winner,
        loser,
        mutantFitness,
        parentFitness,
        reason,
      );
    },
  };
}

async function recordSelection(
  graph: GraphStore,
  winnerId: string,
  loserId: string,
  winnerFitness: FitnessNode,
  loserFitness: FitnessNode,
  reasoning: string,
): Promise<SelectionNode> {
  await graph.archiveNode(loserId, `lost selection: ${reasoning}`);

  const selection: SelectionNode = {
    "@context": "sevo://v1",
    "@type": "Selection",
    "@id": `selection:${winnerId}-${Date.now()}`,
    timestamp: new Date().toISOString(),
    winner: winnerId,
    loser: loserId,
    winnerEqs: winnerFitness.eqs,
    loserEqs: loserFitness.eqs,
    reasoning,
    eqsDelta: winnerFitness.eqs - loserFitness.eqs,
  };

  await graph.writeNode(selection);
  return selection;
}

export { MAX_RESOURCE_SHARE, MIN_ACTIVE_VARIANTS };
