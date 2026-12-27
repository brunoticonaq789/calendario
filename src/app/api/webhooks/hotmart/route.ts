import { NextResponse } from "next/server";
import { webhookController } from "@/controllers/webhook.controller";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }

  // `Headers.get` is case-insensitive per Fetch spec.
  const hottok = request.headers.get("x-hotmart-hottok");
  const result = await webhookController.handleHotmartWebhook(body, hottok);
  return NextResponse.json(result.body, { status: result.status });
}
