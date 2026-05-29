import type { PracticeSettings } from "@/types/practice";

export const DEFAULT_PRACTICE_SETTINGS: PracticeSettings = {
  useAllVerbs: true,
  selectedVerbs: [],

  useAllTenses: true,
  selectedTenses: [],
};

const STORAGE_KEY = "italian-conjugator-practice-settings";

export function loadPracticeSettings(): PracticeSettings {
  if (typeof window === "undefined") {
    return DEFAULT_PRACTICE_SETTINGS;
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return DEFAULT_PRACTICE_SETTINGS;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<PracticeSettings>;

    return {
      useAllVerbs:
        typeof parsed.useAllVerbs === "boolean"
          ? parsed.useAllVerbs
          : true,
      selectedVerbs: Array.isArray(parsed.selectedVerbs)
        ? parsed.selectedVerbs
        : [],

      useAllTenses:
        typeof parsed.useAllTenses === "boolean"
          ? parsed.useAllTenses
          : true,
      selectedTenses: Array.isArray(parsed.selectedTenses)
        ? parsed.selectedTenses
        : [],
    };
  } catch {
    return DEFAULT_PRACTICE_SETTINGS;
  }
}

export function savePracticeSettings(settings: PracticeSettings): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}