"use client";

import { useEffect, useState } from "react";
import type {
  PracticeMetadata,
  PracticeSettings,
  TenseOption,
} from "@/types/practice";
import {
  DEFAULT_PRACTICE_SETTINGS,
  loadPracticeSettings,
  savePracticeSettings,
} from "@/lib/practice-settings";

export default function SettingsPage() {
  const [metadata, setMetadata] = useState<PracticeMetadata | null>(null);
  const [settings, setSettings] = useState<PracticeSettings>(
    DEFAULT_PRACTICE_SETTINGS
  );

  useEffect(() => {
    setSettings(loadPracticeSettings());

    async function loadMetadata() {
      const response = await fetch("/api/metadata");
      const data = (await response.json()) as PracticeMetadata;
      setMetadata(data);
    }

    loadMetadata();
  }, []);

  function toggleVerb(verb: string) {
    setSettings((current) => {
      const selected = current.selectedVerbs.includes(verb);

      const nextSelectedVerbs = selected
        ? current.selectedVerbs.filter((item) => item !== verb)
        : [...current.selectedVerbs, verb];

      const next = {
        ...current,
        useAllVerbs: nextSelectedVerbs.length === 0,
        selectedVerbs: nextSelectedVerbs,
      };

      savePracticeSettings(next);
      return next;
    });
  }

  function toggleTense(key: string) {
    setSettings((current) => {
      const selected = current.selectedTenses.includes(key);

      const nextSelectedTenses = selected
        ? current.selectedTenses.filter((item) => item !== key)
        : [...current.selectedTenses, key];

      const next = {
        ...current,
        useAllTenses: nextSelectedTenses.length === 0,
        selectedTenses: nextSelectedTenses,
      };

      savePracticeSettings(next);
      return next;
    });
  }

  function toggleSound() {
    setSettings((current) => {
      const next = {
        ...current,
        soundEnabled: !current.soundEnabled,
      };

      savePracticeSettings(next);
      return next;
    });
  }

  function resetSettings() {
      setSettings(DEFAULT_PRACTICE_SETTINGS);
      savePracticeSettings(DEFAULT_PRACTICE_SETTINGS);
  }

  if (!metadata) {
    return (
      <main className="min-h-screen bg-gray-50 p-8">
        <p>Loading...</p>
      </main>
    );
  }

  const allVerbsSelected = settings.selectedVerbs.length === 0;
  const allTensesSelected = settings.selectedTenses.length === 0;

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <section className="mx-auto max-w-4xl rounded-2xl bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Settings
            </h1>
            <p className="mt-2 text-gray-600">
              If you want to practice specific verbs or tenses, you can select them here. By default, all verbs and tenses are included.
            </p>
          </div>

            <div className="flex items-center gap-3">
                <a
                    href="/"
                    className="rounded-xl bg-gray-100 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-200"
                >
                    Back
                </a>

                <button
                    onClick={resetSettings}
                    className="rounded-xl bg-gray-100 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-200"
                >
                    Reset
                </button>
            </div>
        </div>

        <label className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-gray-300 px-4 py-3 mt-4">
          <span>
            {settings.soundEnabled ? "🔊 Sound On" : "🔇 Sound Off"}
          </span>

          <input
            type="checkbox"
            checked={settings.soundEnabled}
            onChange={toggleSound}
            className="h-5 w-5 cursor-pointer"
          />
        </label>

        <div className="mt-4 grid gap-8 md:grid-cols-2">
          <section>
            <h2 className="text-lg font-semibold text-gray-900">
              Verbs
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Currently: {allVerbsSelected ? "all" : settings.selectedVerbs.length}
            </p>

            <div className="mt-4 max-h-96 space-y-2 overflow-y-auto rounded-xl border p-3">
              {metadata.verbs.map((verb) => {
                const checked =
                  allVerbsSelected || settings.selectedVerbs.includes(verb);

                return (
                  <label
                    key={verb}
                    className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 hover:bg-gray-50"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleVerb(verb)}
                    />
                    <span>{verb}</span>
                  </label>
                );
              })}
            </div>
          </section>

          <section>
            <h2 className="text-lg font-semibold text-gray-900">
              Tenses
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Currently:{" "}
              {allTensesSelected ? "all" : settings.selectedTenses.length}
            </p>

            <div className="mt-4 max-h-96 space-y-2 overflow-y-auto rounded-xl border p-3">
              {metadata.tenses.map((tense: TenseOption) => {
                const checked =
                  allTensesSelected || settings.selectedTenses.includes(tense.key);

                return (
                  <label
                    key={tense.key}
                    className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 hover:bg-gray-50"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleTense(tense.key)}
                    />
                    <span>{tense.mood} {tense.tense == "default" ? "" : " / " + tense.tense}</span>
                  </label>
                );
              })}
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}