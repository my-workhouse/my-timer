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

  return NextResponse.json(data);
}
