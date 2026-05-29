import type { PracticeSettings } from "@/types/practice";
import type { CachedVerb, VerbForm } from "@/types/verb";

type Question = {
  mode: string;
  verb: string;
  mood: string;
  tense: string;
  pronoun: string | null;
  question: string;
  answer: string;
};

function randomItem<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function generateGuessFormQuestion(
  allVerbs: CachedVerb[],
  settings: PracticeSettings
): Question | null {
  const allowedVerbs = settings.useAllVerbs
    ? allVerbs
    : allVerbs.filter((item) => settings.selectedVerbs.includes(item.data.verb));

  const candidates: Question[] = [];

  for (const item of allowedVerbs) {
    const verb = item.data;

    for (const [mood, tenses] of Object.entries(verb.conjugations)) {
      for (const [tense, forms] of Object.entries(tenses)) {
        const tenseKey = `${mood}.${tense}`;

        if (
          !settings.useAllTenses &&
          !settings.selectedTenses.includes(tenseKey)
        ) {
          continue;
        }

        for (const form of forms as VerbForm[]) {
          candidates.push({
            mode: "guess-form",
            verb: verb.verb,
            mood,
            tense,
            pronoun: form.pronoun,
            question: `${verb.verb} / ${mood} / ${tense} / ${
              form.pronoun ?? "—"
            }`,
            answer: form.form,
          });
        }
      }
    }
  }

  if (candidates.length === 0) {
    return null;
  }

  return randomItem(candidates);
}