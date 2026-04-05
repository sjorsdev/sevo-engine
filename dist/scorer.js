// EQS (Evolution Quality Score) computation — implements Scorer from sevo-score
/**
 * Create a Scorer that computes EQS using the blended formula:
 * EQS = 0.6 × improvementSignal + 0.4 × absoluteFitness
 *
 * Where improvementSignal = (accuracy × magnitude) / (branches × predictionError)
 */
export function createScorer(graph) {
    return {
        async score(agentId, output, cycleId, parentPrediction) {
            const previousFitness = await graph.queryNodes("fitness", (n) => n.agent === agentId);
            const previousAppFitness = previousFitness.at(-1)?.context?.fitness ?? 0;
            const appFitness = output.fitness ?? 0;
            const branchesExplored = output.branches ?? 1;
            const predictionError = parentPrediction
                ? Math.abs(parentPrediction.eqs - appFitness) /
                    Math.max(appFitness, 0.001)
                : 1.0;
            const accuracy = appFitness > previousAppFitness ? 1.0 : 0.0;
            const magnitude = Math.max(0, appFitness - previousAppFitness);
            const improvementSignal = (accuracy * magnitude) /
                Math.max(branchesExplored * predictionError, 0.001);
            const eqs = 0.6 * improvementSignal + 0.4 * appFitness;
            const fitnessNode = {
                "@context": "sevo://v1",
                "@type": "Fitness",
                "@id": `fitness:${agentId}-${cycleId}`,
                timestamp: new Date().toISOString(),
                agent: agentId,
                eqs,
                accuracy,
                magnitude,
                branchesExplored,
                predictionError,
                cycleId,
                context: output,
            };
            await graph.writeNode(fitnessNode);
            return fitnessNode;
        },
    };
}
