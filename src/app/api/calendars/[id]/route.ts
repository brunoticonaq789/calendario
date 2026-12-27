import { NextResponse } from "next/server";
import { calendarController } from "@/controllers/calendar.controller";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const result = await calendarController.getPublicCalendar(id);
  return NextResponse.json(result.body, { status: result.status });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const headerDraftToken = request.headers.get("x-draft-token");
  const result = await calendarController.updateCalendar(
    id,
    body,
    headerDraftToken
  );
  return NextResponse.json(result.body, { status: result.status });
}
