import { NextResponse } from "next/server";
import { aiController } from "@/controllers/ai.controller";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { fallback: true, error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const headerDraftToken = request.headers.get("x-draft-token");
  const result = await aiController.generateActionPlan(body, headerDraftToken);
  return NextResponse.json(result.body, { status: result.status });
}
