import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/cache";
import { parseVoiceOnboarding } from "@/services/geminiService";

const VoiceParseSchema = z.object({
  transcript: z.string().trim().min(3, "Transcript too short").max(1000),
});

export async function POST(req: Request) {
  try {
    const clientKey = req.headers.get("x-forwarded-for") ?? "local-client";
    const rate = checkRateLimit(`voice:${clientKey}`, 30, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: { code: "RATE_LIMITED", message: "Too many requests." } },
        { status: 429 }
      );
    }

    const body: unknown = await req.json();
    const parsed = VoiceParseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "VALIDATION_ERROR", details: parsed.error.flatten() },
        },
        { status: 400 }
      );
    }

    const result = await parseVoiceOnboarding(parsed.data.transcript);
    return NextResponse.json({ success: true, data: result }, { status: 200 });
  } catch (error) {
    console.error("[POST /api/ai/voice-parse] Unexpected error:", error);
    return NextResponse.json(
      { success: false, error: { code: "INTERNAL_ERROR", message: "Voice parse failed." } },
      { status: 500 }
    );
  }
}
