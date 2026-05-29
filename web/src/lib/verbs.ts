import fs from "fs/promises";
import path from "path";
import type { CachedVerb, VerbData } from "@/types/verb";
import type { TenseOption } from "@/types/practice";

const dataDir = path.join(process.cwd(), "..", "data");

let cachedVerbs: CachedVerb[] | null = null;

export async function getAllVerbs(): Promise<CachedVerb[]> {
  if (cachedVerbs) {
    return cachedVerbs;
  }

  const files = await fs.readdir(dataDir);

  const jsonFiles = files.filter(
    (file) => file.endsWith(".json") && !file.startsWith("_")
  );

  cachedVerbs = await Promise.all(
    jsonFiles.map(async (file) => {
      const filePath = path.join(dataDir, file);
      const fileContent = await fs.readFile(filePath, "utf-8");

      return {
        filename: file,
        data: JSON.parse(fileContent) as VerbData,
      };
    })
  );

  return cachedVerbs;
}

export async function getAvailableVerbs(): Promise<string[]> {
  const verbs = await getAllVerbs();

  return verbs
    .map((item) => item.data.verb)
    .sort((a, b) => a.localeCompare(b));
}

export async function getAvailableTenses(): Promise<TenseOption[]> {
  const verbs = await getAllVerbs();

  const map = new Map<string, TenseOption>();

  for (const verb of verbs) {
    for (const [mood, tenses] of Object.entries(verb.data.conjugations)) {
      for (const tense of Object.keys(tenses)) {
        const key = `${mood}.${tense}`;

        if (!map.has(key)) {
          map.set(key, {
            key,
            mood,
            tense,
            label: `${mood} / ${tense}`,
          });
        }
      }
    }
  }

  return Array.from(map.values()).sort((a, b) =>
    a.label.localeCompare(b.label)
  );
}