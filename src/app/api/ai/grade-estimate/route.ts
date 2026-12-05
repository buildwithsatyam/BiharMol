import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/cache";
import { estimateCropQuality } from "@/services/geminiService";

const GradeRequestSchema = z.object({
  cropId: z.enum(["makhana", "makka", "litchi", "banana"]),
  base64Image: z.string().max(4_000_000).optional(),
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]).optional(),
});

export async function POST(req: Request) {
  try {
    const clientKey = req.headers.get("x-forwarded-for") ?? "local-client";
    const rate = checkRateLimit(`grade:${clientKey}`, 20, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: { code: "RATE_LIMITED", message: "Too many requests." } },
        { status: 429 }
      );
    }

    const body: unknown = await req.json();
    const parsed = GradeRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: { code: "VALIDATION_ERROR", details: parsed.error.flatten() },
        },
        { status: 400 }
      );
    }

    const estimate = await estimateCropQuality(
      parsed.data.cropId,
      parsed.data.base64Image,
      parsed.data.mimeType
    );

    return NextResponse.json({ success: true, data: estimate }, { status: 200 });
  } catch (error) {
    console.error("[POST /api/ai/grade-estimate] Unexpected error:", error);
    return NextResponse.json(
      { success: false, error: { code: "INTERNAL_ERROR", message: "Grade estimate failed." } },
      { status: 500 }
    );
  }
}
