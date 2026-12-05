import { describe, expect, it } from "vitest";
import { GET as getHealth } from "@/app/api/health/route";
import { POST as postModerate } from "@/app/api/chat/moderate/route";
import { POST as postGradeEstimate } from "@/app/api/ai/grade-estimate/route";

describe("MolBhaav API Routes", () => {
  it("GET /api/health returns 200 healthy", async () => {
    const res = await getHealth();
    expect(res.status).toBe(200);
    const json = (await res.json()) as { success: boolean; data: { status: string } };
    expect(json.success).toBe(true);
    expect(json.data.status).toBe("healthy");
  });

  it("POST /api/chat/moderate blocks phone numbers and allows normal chat", async () => {
    const badReq = new Request("http://localhost/api/chat/moderate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: "Call me 9876543210" }),
    });
    const badRes = await postModerate(badReq);
    expect(badRes.status).toBe(200);
    const badJson = (await badRes.json()) as { success: boolean; data: { blocked: boolean } };
    expect(badJson.success).toBe(true);
    expect(badJson.data.blocked).toBe(true);

    const goodReq = new Request("http://localhost/api/chat/moderate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: "20 quintal sukha makhana taiyar hai" }),
    });
    const goodRes = await postModerate(goodReq);
    expect(goodRes.status).toBe(200);
    const goodJson = (await goodRes.json()) as { success: boolean; data: { blocked: boolean } };
    expect(goodJson.success).toBe(true);
    expect(goodJson.data.blocked).toBe(false);
  });

  it("POST /api/chat/moderate returns 400 on empty text", async () => {
    const req = new Request("http://localhost/api/chat/moderate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: "" }),
    });
    const res = await postModerate(req);
    expect(res.status).toBe(400);
  });

  it("POST /api/ai/grade-estimate returns estimate with disclaimer and validates cropId", async () => {
    const okReq = new Request("http://localhost/api/ai/grade-estimate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cropId: "makhana" }),
    });
    const okRes = await postGradeEstimate(okReq);
    expect(okRes.status).toBe(200);
    const okJson = (await okRes.json()) as {
      success: boolean;
      data: { estimatedGrade: string; disclaimer: string };
    };
    expect(okJson.success).toBe(true);
    expect(okJson.data.disclaimer).toContain("estimate");

    const errReq = new Request("http://localhost/api/ai/grade-estimate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cropId: "invalid-crop" }),
    });
    const errRes = await postGradeEstimate(errReq);
    expect(errRes.status).toBe(400);
  });
});
