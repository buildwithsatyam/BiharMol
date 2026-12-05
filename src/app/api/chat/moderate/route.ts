import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/cache";
import { moderateChatMessage } from "@/services/geminiService";

const ModerateRequestSchema = z.object({
  text: z.string().trim().min(1, "Message cannot be empty").max(1000, "Message too long"),
  senderId: z.string().trim().min(1).max(64).optional(),
});

export async function POST(req: Request) {
  try {
    const clientKey = req.headers.get("x-forwarded-for") ?? "local-client";
    const rate = checkRateLimit(`moderate:${clientKey}`, 60, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: { code: "RATE_LIMITED", message: "Too many requests." } },
        { status: 429 }
      );
    }

    const body: unknown = await req.json();
    const parsed = ModerateRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "VALIDATION_ERROR", details: parsed.error.flatten() },
        },
        { status: 400 }
      );
    }

    const result = await moderateChatMessage(parsed.data.text);
    return NextResponse.json({ success: true, data: result }, { status: 200 });
  } catch (error) {
    console.error("[POST /api/chat/moderate] Unexpected error:", error);
    return NextResponse.json(
      { success: false, error: { code: "INTERNAL_ERROR", message: "Moderation check failed." } },
      { status: 500 }
    );
  }
}
