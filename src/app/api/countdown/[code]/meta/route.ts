import { NextResponse } from "next/server";
import { getCountdown } from "@/lib/kv";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;

  const data = await getCountdown(code);

  if (!data) {
    return NextResponse.json({ error: "Countdown not found" }, { status: 404 });
  }

  const targetDate = new Date(data.targetDate);
  const formattedDate = targetDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return NextResponse.json({
    title: data.title,
    targetDate: formattedDate,
    timezone: data.timezone,
    template: data.template,
  });
}
