import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { saveCountdown, type CountdownData } from "@/lib/kv";

const VALID_TEMPLATES = ["minimal", "digital", "flip-card"];

// Simple IANA timezone validation
function isValidTimezone(tz: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const { targetDate, timezone, title, template } = body;

    // Validation
    if (!targetDate) {
      return NextResponse.json(
        { error: "Missing required field: targetDate" },
        { status: 400 }
      );
    }

    const parsedDate = new Date(targetDate);
    if (isNaN(parsedDate.getTime())) {
      return NextResponse.json(
        { error: "Invalid targetDate format. Use ISO 8601 UTC string." },
        { status: 400 }
      );
    }

    if (!timezone || !isValidTimezone(timezone)) {
      return NextResponse.json(
        { error: "Invalid or missing timezone. Use IANA timezone (e.g., America/New_York)." },
        { status: 400 }
      );
    }

    const resolvedTemplate = template && VALID_TEMPLATES.includes(template)
      ? template
      : "minimal";

    const code = nanoid(6);

    const data: CountdownData = {
      targetDate: parsedDate.toISOString(),
      timezone,
      title: title || "Countdown",
      template: resolvedTemplate as CountdownData["template"],
      createdAt: Date.now(),
    };

    await saveCountdown(code, data);

    return NextResponse.json({ code }, { status: 201 });
  } catch (err) {
    if (err instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Invalid request body. Could not parse JSON." },
        { status: 400 }
      );
    }
    console.error("Create countdown error:", err);
    return NextResponse.json(
      { error: "Internal server error. Please try again." },
      { status: 500 }
    );
  }
}
