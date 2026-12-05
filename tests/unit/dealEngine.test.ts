import { describe, expect, it } from "vitest";
import {
  computeBuyerFeeBreakdown,
  computeDealAgreementMetrics,
  maskPhoneNumber,
} from "@/lib/dealEngine";
import { detectPhoneNumberInText } from "@/lib/phoneDetector";
import type { GroupMember } from "@/types/molbhaav";

describe("detectPhoneNumberInText", () => {
  it("blocks standard 10-digit Indian mobile numbers", () => {
    const res = detectPhoneNumberInText("Mera number 9876543210 hai call karo");
    expect(res.detected).toBe(true);
  });

  it("blocks +91 and spaced phone numbers", () => {
    const res = detectPhoneNumberInText("Call me on +91 98765 43210");
    expect(res.detected).toBe(true);
  });

  it("blocks spoken Hindi/English digit sequences", () => {
    const res = detectPhoneNumberInText("nau aath saat chhe paanch chaar teen do ek shunya");
    expect(res.detected).toBe(true);
  });

  it("allows normal crop quantities and prices", () => {
    const res = detectPhoneNumberInText("Mera 20 quintal makhana 2000 rupay mein ready hai");
    expect(res.detected).toBe(false);
  });
});

describe("computeDealAgreementMetrics", () => {
  const sampleMembers: GroupMember[] = Array.from({ length: 10 }, (_, idx) => ({
    farmerId: `f-${idx}`,
    name: `Farmer ${idx}`,
    village: "Bahadurpur",
    rating: 4.8,
    estQtyQuintal: 15,
    moisture: "sukha",
    grade: "A",
    agreed: idx < 9, // 9 of 10 agreed = 90%
    blocked: false,
  }));

  it("passes 90% rule when both farmer count and weight are >= 90%", () => {
    const metrics = computeDealAgreementMetrics(sampleMembers, 100);
    expect(metrics.farmerAgreementPct).toBe(90);
    expect(metrics.weightAgreementPct).toBe(90);
    expect(metrics.meets90Rule).toBe(true);
    expect(metrics.meetsBuyerMinimum).toBe(true);
  });

  it("fails 90% rule if one large farmer holds >10% weight and disagrees", () => {
    const skewed: GroupMember[] = sampleMembers.map((m, idx) =>
      idx === 9 ? { ...m, estQtyQuintal: 50, agreed: false } : m
    );
    const metrics = computeDealAgreementMetrics(skewed, 100);
    expect(metrics.farmerAgreementPct).toBe(90);
    expect(metrics.weightAgreementPct).toBeLessThan(90);
    expect(metrics.meets90Rule).toBe(false);
  });
});

describe("computeBuyerFeeBreakdown & maskPhoneNumber", () => {
  it("computes 2.5% transparent buyer-side fee on top of farmer payout", () => {
    const fee = computeBuyerFeeBreakdown(200, 2000, 2.5);
    expect(fee.farmerGrossTotal).toBe(400000);
    expect(fee.appFeeAmount).toBe(10000);
    expect(fee.buyerTotalPayable).toBe(410000);
  });

  it("masks phone numbers to last 4 digits", () => {
    expect(maskPhoneNumber("9876501234")).toBe("******1234");
  });
});
