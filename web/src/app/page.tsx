"use client";

import { useEffect, useState, useRef } from "react";
import {
  DEFAULT_PRACTICE_SETTINGS,
  savePracticeSettings,
  loadPracticeSettings,
} from "@/lib/practice-settings";
import type { PracticeSettings } from "@/types/practice";

type Question = {
  mode: string;
  verb: string;
  mood: string;
  tense: string;
  pronoun: string | null;
  question: string;
  answer: string;
};

type CheckResult = "correct" | "wrong" | null;

export default function PracticePage() {
  const [settings, setSettings] = useState<PracticeSettings>(
    DEFAULT_PRACTICE_SETTINGS
  );

  const [question, setQuestion] = useState<Question | null>(null);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<CheckResult>(null);
  const [loading, setLoading] = useState(false);
  const [showCorrectAnswer, setShowCorrectAnswer] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function loadQuestion(currentSettings: PracticeSettings = settings) {
    setLoading(true);
    setError(null);
    setResult(null);
    setAnswer("");
    setShowCorrectAnswer(false);

    try {
      const response = await fetch("/api/question", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mode: "guess-form",
          settings: currentSettings,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Failed to load question");
      }

      setQuestion(data as Question);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unknown error");
      setQuestion(null);
    } finally {
      setLoading(false);
    }
  }

  function expandAnswer(answer: string): string[] {
    const parts = answer.split(" ");

    let results: string[] = [""];

    for (const part of parts) {
      const variants = part.split("/");

      const newResults: string[] = [];

      for (const prefix of results) {
        for (const variant of variants) {
          newResults.push(
            (prefix + " " + variant).trim().toLowerCase()
          );
        }
      }

      results = newResults;
    }

    return results;
  }

  function addAnswerResult() {
    setSettings((current) => {
      const next = {
        ...current,
        totalAnswers: current.totalAnswers + 1,
      };

      savePracticeSettings(next);
      return next;
    });
  }

  function resetAnswersCounter() {
    setSettings((current) => {
      const next = {
        ...current,
        totalAnswers: 0,
      };

      savePracticeSettings(next);
      return next;
    });
  }

  function checkAnswer() {
    if (!question) return false;

    const userAnswer = answer.trim().toLowerCase();
    const correctVariants = expandAnswer(question.answer);

    if (!userAnswer) {
      setResult(null);
      return false;
    }

    if (correctVariants.includes(userAnswer)) {
      setResult("correct");
      setShowCorrectAnswer(false);
      addAnswerResult();
      if (typeof window !== "undefined" && settings.soundEnabled) {
        const audio_correct = new Audio("/sounds/correct.wav");
        audio_correct.play();
      }
      return true;
    } 

    setResult("wrong");
    setShowCorrectAnswer(true);
    if (typeof window !== "undefined" && settings.soundEnabled) {
      const audio_wrong = new Audio("/sounds/wrong.wav");
      audio_wrong.play();
    }
    return false;
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (checkAnswer()) {
      setTimeout(() => {
        loadQuestion();
      }, 200);
    }
  }

  useEffect(() => {
    const savedSettings = loadPracticeSettings();

    setSettings(savedSettings);
    loadQuestion(savedSettings);
  }, []);

  useEffect(() => {
    if (!loading && question) {
      inputRef.current?.focus();
    }
  }, [loading, question]);

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <section className="mx-auto max-w-xl rounded-2xl bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Verb Practice
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Enter the correct form of the Italian verb.
            </p>
          </div>

          <a
            href="/settings"
            className="rounded-xl bg-gray-100 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-200"
          >
            Settings
          </a>
        </div>

        <div className="mt-6 rounded-2xl border bg-gray-50 p-5">
          {loading && (
            <p className="text-gray-500">
              Loading...
            </p>
          )}

          {error && (
            <div>
              <p className="font-medium text-red-600">
                Error
              </p>
              <p className="mt-1 text-sm text-red-500">
                {error}
              </p>
            </div>
          )}

          {!loading && !error && question && (
            <>
              <p className="text-sm text-gray-500">
                {question.mood} {question.tense == "default" ? "" : " / " + question.tense}
              </p>

              <p className="mt-3 text-lg text-gray-700">
                Verb:{" "}
                <span className="font-semibold text-gray-900">
                  {question.verb}
                </span>
              </p>

              <p className="mt-2 text-3xl font-bold text-gray-900">
                {question.pronoun} ___
              </p>
            </>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-6">
          <label
            htmlFor="answer"
            className="text-sm font-medium text-gray-700"
          >
            Your Answer
          </label>

          <input
            ref={inputRef}
            id="answer"
            value={answer}
            onChange={(event) => {
              setAnswer(event.target.value);
              setResult(null);
              setShowCorrectAnswer(false);
            }}
            autoComplete="off"
            autoCorrect="off"
            disabled={!question || loading}
            className="mt-2 w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 outline-none focus:border-gray-900 disabled:bg-gray-100"
          />

          {result === "correct" && (
            <p className="mt-3 rounded-xl bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
              Correct!
            </p>
          )}

          {result === "wrong" && showCorrectAnswer && question && (
            <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              Wrong. The correct answer is:{" "}
              <span className="font-bold">{question.answer}</span>
            </p>
          )}

          <div className="mt-6 flex items-center justify-between gap-3">
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={!question || loading}
                className="rounded-xl bg-black px-5 py-3 font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300"
              >
                Check
              </button>

              <button
                type="button"
                onClick={() => loadQuestion()}
                disabled={loading}
                className="rounded-xl bg-gray-100 px-5 py-3 font-medium text-gray-900 hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Next
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right text-sm text-gray-600">
                <div>Answers</div>
                <div className="font-medium text-gray-900">
                  {settings.totalAnswers}
                </div>
              </div>

              <button
                type="button"
                onClick={resetAnswersCounter}
                className="rounded-xl bg-gray-100 px-4 py-3 text-sm font-medium text-gray-900 hover:bg-gray-200"
              >
                Reset
              </button>
            </div>
          </div>

        </form>
      </section>
    </main>
  );
}