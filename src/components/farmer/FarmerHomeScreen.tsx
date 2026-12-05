"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowRight, BadgeCheck, TrendingUp, Users } from "lucide-react";
import { computeDealAgreementMetrics, formatINR } from "@/lib/dealEngine";
import { getPublicAssetPath } from "@/lib/assets";
import { t, UI_COPY } from "@/lib/i18n";
import type { BuyOffer, LanguageMode, SellingGroup } from "@/types/molbhaav";

interface FarmerHomeScreenProps {
  lang: LanguageMode;
  offers: BuyOffer[];
  groups: SellingGroup[];
  onNavigateRates: () => void;
  onNavigateGroups: (groupId?: string) => void;
}

export function FarmerHomeScreen({
  lang,
  offers,
  groups,
  onNavigateRates,
  onNavigateGroups,
}: FarmerHomeScreenProps) {
  const [homeTab, setHomeTab] = useState<"offers" | "groups">("offers");

  const bestOverall = offers.reduce(
    (best, cur) => (cur.ratePerQuintal > best.ratePerQuintal ? cur : best),
    offers[0]
  );
  const bestMakhana =
    offers
      .filter((o) => o.cropId === "makhana")
      .sort((a, b) => b.ratePerQuintal - a.ratePerQuintal)[0] ?? bestOverall;
  const bestMakka =
    offers
      .filter((o) => o.cropId === "makka")
      .sort((a, b) => b.ratePerQuintal - a.ratePerQuintal)[0] ?? bestOverall;

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
        <div className="grid items-center md:grid-cols-12">
          <div className="space-y-3 p-6 sm:p-8 md:col-span-7">
            <h1 className="text-3xl font-extrabold tracking-tight text-stone-900 sm:text-4xl">
              {t(lang, UI_COPY.heroTitleA)}{" "}
              <span className="text-[#15803D]">{t(lang, UI_COPY.heroTitleB)}</span>
            </h1>
            <p className="text-sm text-stone-600 sm:text-base">{t(lang, UI_COPY.heroSub)}</p>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => onNavigateGroups()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#15803D] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#166534] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2"
              >
                <span>{t(lang, UI_COPY.joinGroupBtn)}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="relative h-48 w-full md:col-span-5 md:h-60">
            <Image
              src={getPublicAssetPath("/bihar-hero.svg")}
              alt="Bihar green agricultural fields and heritage stupa"
              fill
              className="object-cover"
              priority
            />
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-3.5 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-lg font-bold text-[#15803D]">
            ₹
          </div>
          <div>
            <p className="text-xs font-medium text-stone-500">
              Makhana Best Rate ({bestMakhana.buyerName})
            </p>
            <p className="text-lg font-extrabold text-stone-900 tabular-nums">
              {formatINR(bestMakhana.ratePerQuintal)}{" "}
              <span className="text-xs font-medium text-stone-500">/ Quintal</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <TrendingUp className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-medium text-stone-500">
              Makka Best Rate ({bestMakka.buyerName})
            </p>
            <p className="text-lg font-extrabold text-stone-900 tabular-nums">
              {formatINR(bestMakka.ratePerQuintal)}{" "}
              <span className="text-xs font-medium text-stone-500">/ Quintal</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3.5 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#15803D]">
            <Users className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-medium text-stone-500">
              {t(lang, { hi: "सक्रिय ग्रुप", en: "Active Groups", hinglish: "Active Groups" })}
            </p>
            <p className="text-lg font-extrabold text-stone-900 tabular-nums">
              {groups.length} <span className="text-xs font-medium text-stone-500">in Bihar</span>
            </p>
          </div>
        </div>
      </div>

      <section className="rounded-2xl border border-stone-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-stone-200 px-5 pt-3">
          <div className="flex gap-6" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={homeTab === "offers"}
              onClick={() => setHomeTab("offers")}
              className={`border-b-2 pb-3 text-sm font-semibold transition ${
                homeTab === "offers"
                  ? "border-[#15803D] text-[#15803D]"
                  : "border-transparent text-stone-500 hover:text-stone-800"
              }`}
            >
              {t(lang, { hi: "खरीदार ऑफर", en: "Buyer Offers", hinglish: "Buyer Offers" })}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={homeTab === "groups"}
              onClick={() => setHomeTab("groups")}
              className={`border-b-2 pb-3 text-sm font-semibold transition ${
                homeTab === "groups"
                  ? "border-[#15803D] text-[#15803D]"
                  : "border-transparent text-stone-500 hover:text-stone-800"
              }`}
            >
              {t(lang, { hi: "आस-पास के ग्रुप", en: "Nearby Groups", hinglish: "Nearby Groups" })}
            </button>
          </div>

          <button
            type="button"
            onClick={() => (homeTab === "offers" ? onNavigateRates() : onNavigateGroups())}
            className="pb-3 text-xs font-semibold text-[#15803D] hover:underline"
          >
            View All →
          </button>
        </div>

        {homeTab === "offers" ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-100 bg-stone-50/70 text-xs font-semibold text-stone-500">
                <tr>
                  <th className="px-5 py-3">Buyer</th>
                  <th className="px-5 py-3">Crop</th>
                  <th className="px-5 py-3">Price (per Quintal)</th>
                  <th className="px-5 py-3">Min. Quantity</th>
                  <th className="px-5 py-3">Location</th>
                  <th className="px-5 py-3">Posted On</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {offers.map((offer) => (
                  <tr key={offer.offerId} className="hover:bg-stone-50/60">
                    <td className="px-5 py-3.5 font-semibold text-stone-900">
                      <span className="inline-flex items-center gap-1.5">
                        {offer.buyerName}
                        {offer.verifiedBuyer && (
                          <BadgeCheck className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                        )}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 capitalize text-stone-700">{offer.cropId}</td>
                    <td className="px-5 py-3.5">
                      <span className="inline-block rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-[#15803D] tabular-nums">
                        {formatINR(offer.ratePerQuintal)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-stone-700 tabular-nums">
                      {offer.minQtyQuintal} Quintal
                    </td>
                    <td className="px-5 py-3.5 text-stone-600">{offer.location}</td>
                    <td className="px-5 py-3.5 text-xs text-stone-500">{offer.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {groups.map((grp) => {
              const m = computeDealAgreementMetrics(grp.members, grp.activeDeal.minQtyQuintal);
              return (
                <div
                  key={grp.groupId}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                >
                  <div>
                    <p className="font-semibold text-stone-900">{grp.name}</p>
                    <p className="text-xs text-stone-600">
                      {grp.members.length} kisan · {m.totalWeightQuintal} quintal (Target{" "}
                      {grp.targetQtyQuintal})
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigateGroups(grp.groupId)}
                    className="rounded-xl bg-[#DCFCE7] px-3.5 py-1.5 text-xs font-semibold text-[#15803D] hover:bg-emerald-200"
                  >
                    Open Group →
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
