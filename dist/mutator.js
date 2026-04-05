// LLM-driven mutation via Claude CLI — implements Mutator from sevo-score
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { git } from "./git.js";
const exec = promisify(execFile);
const BLUEPRINT_TRUNCATE = 3000;
async function callClaude(prompt, options = {}) {
    const claudePath = options.claudePath ?? join(homedir(), ".local/bin/claude");
    const retries = options.retries ?? 3;
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            const { stdout, stderr } = await exec(claudePath, ["-p", prompt, "--output-format", "text", "--model", options.model ?? "haiku"], { timeout: 120_000 });
            const text = stdout.trim();
            if (!text) {
                if (attempt < retries) {
                    await new Promise((r) => setTimeout(r, attempt * 15_000));
                    continue;
                }
                throw new Error(`claude CLI returned empty: ${stderr.slice(0, 200)}`);
            }
            return text;
        }
        catch (e) {
            if (attempt === retries)
                throw e;
            await new Promise((r) => setTimeout(r, attempt * 15_000));
        }
    }
    throw new Error("callClaude: unreachable");
}
/** Create a Mutator that proposes changes via Claude CLI */
export function createMutator(graph, options = {}) {
    return {
        async propose(agent, benchmark, fitnessHistory) {
            const blueprint = await readFile(agent.blueprint, "utf-8");
            const truncated = blueprint.slice(0, BLUEPRINT_TRUNCATE);
            const prompt = `You are mutating a SEVO agent blueprint to improve EQS.

Current blueprint (truncated):
\`\`\`typescript
${truncated}
\`\`\`

Current benchmark: ${benchmark.task.slice(0, 500)}

Recent fitness history:
${fitnessHistory.slice(-5).map((f) => `- EQS ${f.eqs.toFixed(3)} accuracy=${f.accuracy} magnitude=${f.magnitude.toFixed(3)}`).join("\n") || "No history yet."}

Propose ONE specific, minimal change to improve EQS.

Respond with JSON only, no markdown fences:
{
  "reasoning": "why this mutation improves EQS",
  "change": "exact description of what to change",
  "expectedImprovement": 0.1,
  "targetMetric": "accuracy|magnitude|branches|predictionError"
}`;
            const response = await callClaude(prompt, options);
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : response);
            const branchName = `mutation/${agent["@id"]}-${Date.now()}`;
            await git.run(["checkout", "-b", branchName]);
            const mutationNode = {
                "@context": "sevo://v1",
                "@type": "Mutation",
                "@id": `mutation:${agent["@id"]}-${Date.now()}`,
                timestamp: new Date().toISOString(),
                parent: agent["@id"],
                proposal: parsed.change,
                branch: branchName,
                status: "proposed",
                reasoning: parsed.reasoning,
            };
            await graph.writeNode(mutationNode);
            await git.checkout("main");
            return mutationNode;
        },
    };
}
export { callClaude };
