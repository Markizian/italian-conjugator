import { NextResponse } from "next/server";
import { getAvailableTenses, getAvailableVerbs } from "@/lib/verbs";

export async function GET() {
  try {
    const [verbs, tenses] = await Promise.all([
      getAvailableVerbs(),
      getAvailableTenses(),
    ]);

    return NextResponse.json({
      verbs,
      tenses,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}