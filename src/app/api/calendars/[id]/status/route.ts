import { NextResponse } from "next/server";
import { calendarController } from "@/controllers/calendar.controller";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const url = new URL(request.url);
  const draftToken =
    request.headers.get("x-draft-token") ?? url.searchParams.get("draft_token");

  const result = await calendarController.getCalendarStatus(id, draftToken);
  return NextResponse.json(result.body, {
    status: result.status,
    headers: { "Cache-Control": "no-store" },
  });
}
