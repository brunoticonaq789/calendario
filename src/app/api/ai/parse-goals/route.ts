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

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "local";

  const result = await aiController.parseGoals(body, ip);
  return NextResponse.json(result.body, { status: result.status });
}
