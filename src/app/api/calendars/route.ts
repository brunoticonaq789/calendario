import { NextResponse } from "next/server";
import { calendarController } from "@/controllers/calendar.controller";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const result = await calendarController.createCalendar(body);
  return NextResponse.json(result.body, { status: result.status });
}
