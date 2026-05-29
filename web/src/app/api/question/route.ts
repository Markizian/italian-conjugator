import { NextResponse } from "next/server";
import { getAllVerbs } from "@/lib/verbs";
import { generateGuessFormQuestion } from "@/lib/question-generator";
import type { PracticeSettings } from "@/types/practice";

type QuestionRequestBody = {
  mode: "guess-form";
  settings: PracticeSettings;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as QuestionRequestBody;

    const verbs = await getAllVerbs();

    if (body.mode === "guess-form") {
      const question = generateGuessFormQuestion(verbs, body.settings);

      if (!question) {
        return NextResponse.json(
          {
            error: "No questions available for selected settings",
          },
          { status: 400 }
        );
      }

      return NextResponse.json(question);
    }

    return NextResponse.json(
      {
        error: "Unsupported mode",
      },
      { status: 400 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}