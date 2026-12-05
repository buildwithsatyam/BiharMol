"use client";

import { Landmark } from "lucide-react";
import { formatINR } from "@/lib/dealEngine";
import { t } from "@/lib/i18n";
import type { FarmerProfile, GroupMember, LanguageMode } from "@/types/molbhaav";

interface FarmerPaymentsScreenProps {
  lang: LanguageMode;
  farmer: FarmerProfile;
  myMember?: GroupMember;
  displayPayout: number;
  expectedGross: number;
  expectedTransport: number;
}

export function FarmerPaymentsScreen({
  lang,
  farmer,
  myMember,
  displayPayout,
  expectedGross,
  expectedTransport,
}: FarmerPaymentsScreenProps) {
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-stone-900">
        {t(lang, {
          hi: "सीधा बैंक पेमेंट",
          en: "Direct Bank Payments",
          hinglish: "Seedha Bank Payment",
        })}
      </h1>

      <div className="max-w-xl rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Landmark className="h-5 w-5 text-[#15803D]" aria-hidden="true" />
            <h2 className="font-bold text-stone-900">Your Bank Payout</h2>
          </div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#15803D]">
            ₹0 Farmer Fee
          </span>
        </div>

        <p className="text-4xl font-extrabold text-[#15803D] tabular-nums">
          {formatINR(displayPayout)}
        </p>

        <div className="rounded-xl bg-stone-50 p-4 text-sm space-y-1.5">
          <div className="flex justify-between text-stone-700">
            <span>Bank Account</span>
            <span className="font-semibold tabular-nums">
              ****{farmer.bankAccountLast4} ({farmer.ifsc})
            </span>
          </div>
          <div className="flex justify-between text-stone-700">
            <span>Status</span>
            <span className="font-semibold text-[#15803D]">
              {myMember?.payoutStatus === "PAID"
                ? "Paid (SMS Receipt Sent)"
                : "Pending Warehouse Weigh-In"}
            </span>
          </div>
          <div className="flex justify-between text-stone-700">
            <span>Net After Shared Gaadi (~{formatINR(expectedTransport)})</span>
            <span className="font-bold text-stone-900 tabular-nums">
              {formatINR(expectedGross - expectedTransport)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
