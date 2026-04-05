// Append-only JSON-LD graph store — implements GraphStore from sevo-score

import { readdir, readFile, writeFile, mkdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { git } from "./git.js";
import type { SeVoNode, GraphStore, GraphReader, GitReader } from "sevo-score";

function nodeToPath(baseDir: string, node: SeVoNode): string {
  const type = node["@type"].toLowerCase();
  const id = node["@id"].replace(/[^a-z0-9-]/gi, "-");
  return join(baseDir, `${type}s`, `${id}.jsonld`);
}

/** Create a GraphStore backed by the filesystem + git */
export function createGraphStore(graphDir = "./graph"): GraphStore {
  return {
    async queryNodes<T extends SeVoNode>(
      type: string,
      filter?: (node: T) => boolean,
    ): Promise<T[]> {
      const dir = join(graphDir, `${type.toLowerCase()}s`);
      const nodes: T[] = [];
      try {
        const entries = await readdir(dir);
        for (const entry of entries) {
          if (!entry.endsWith(".jsonld")) continue;
          const text = await readFile(join(dir, entry), "utf-8");
          const node = JSON.parse(text) as T;
          if (!filter || filter(node)) nodes.push(node);
        }
      } catch {
        // directory may not exist yet
      }
      return nodes;
    },

    async readNode<T extends SeVoNode>(id: string): Promise<T> {
      const sanitized = id.replace(/[^a-z0-9-]/gi, "-");
      const entries = await readdir(graphDir);
      for (const dirName of entries) {
        const path = join(graphDir, dirName, `${sanitized}.jsonld`);
        try {
          const text = await readFile(path, "utf-8");
          return JSON.parse(text) as T;
        } catch {
          continue;
        }
      }
      throw new Error(`Node not found: ${id}`);
    },

    async writeNode(node: SeVoNode): Promise<string> {
      const path = nodeToPath(graphDir, node);

      // Constitutional constraint I: append-only — never overwrite
      try {
        await stat(path);
        throw new Error(
          `Constitutional violation: cannot overwrite ${path}. Create a new node instead.`,
        );
      } catch (e: unknown) {
        if (e instanceof Error && "code" in e && (e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
        if (e instanceof Error && e.message.startsWith("Constitutional")) throw e;
      }

      const dir = join(graphDir, `${node["@type"].toLowerCase()}s`);
      await mkdir(dir, { recursive: true });
      await writeFile(path, JSON.stringify(node, null, 2));
      await git.add(path);
      await git.commit(`graph: ${node["@type"]} ${node["@id"]}`);
      return path;
    },

    async archiveNode(id: string, reason: string): Promise<void> {
      const original = await this.readNode(id);
      const archived: SeVoNode & Record<string, unknown> = {
        ...original,
        "@id": `${original["@id"]}-archived-${Date.now()}`,
        status: "archived",
        archivedReason: reason,
        archivedAt: new Date().toISOString(),
        originalId: id,
        timestamp: new Date().toISOString(),
      };
      await this.writeNode(archived as SeVoNode);
    },
  };
}

/** Create a GraphReader for sevo-score's computeSevoScore() */
export function createGraphReader(graphDir = "./graph"): GraphReader {
  const store = createGraphStore(graphDir);
  return {
    readNodes: (type) => store.queryNodes(type),

    async countLoc(dir: string): Promise<number> {
      let total = 0;
      try {
        const entries = await readdir(dir);
        for (const entry of entries) {
          if (!entry.endsWith(".ts")) continue;
          const text = await readFile(join(dir, entry), "utf-8");
          total += text.split("\n").length;
        }
      } catch {
        // dir may not exist
      }
      return total;
    },

    async readJson<T>(path: string): Promise<T | null> {
      try {
        const text = await readFile(path, "utf-8");
        return JSON.parse(text) as T;
      } catch {
        return null;
      }
    },
  };
}

/** Create a GitReader for sevo-score's detectForkPoint() */
export function createGitReader(): GitReader {
  return {
    fileCommitTimestamps: (filePath) => git.fileCommitTimestamps(filePath),
  };
}
