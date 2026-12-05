"use client";

import { useState } from "react";
import { BadgeCheck, MapPin } from "lucide-react";
import { CROPS } from "@/data/seedData";
import { formatINR } from "@/lib/dealEngine";
import { t } from "@/lib/i18n";
import type { BuyOffer, CropId, LanguageMode } from "@/types/molbhaav";

interface FarmerRatesScreenProps {
  lang: LanguageMode;
  offers: BuyOffer[];
}

export function FarmerRatesScreen({ lang, offers }: FarmerRatesScreenProps) {
  const [cropFilter, setCropFilter] = useState<CropId | "all">("all");
  const filteredOffers =
    cropFilter === "all" ? offers : offers.filter((o) => o.cropId === cropFilter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">
            {t(lang, {
              hi: "ताज़ा बाज़ार भाव",
              en: "Live Buyer Rates",
              hinglish: "Bade Buyers Ke Taaza Rate",
            })}
          </h1>
          <p className="text-sm text-stone-600">
            Every rate includes verified source & quote date.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCropFilter("all")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
              cropFilter === "all"
                ? "bg-[#15803D] text-white"
                : "border border-stone-300 bg-white text-stone-700"
            }`}
          >
            All
          </button>
          {CROPS.map((crop) => (
            <button
              key={crop.id}
              type="button"
              onClick={() => setCropFilter(crop.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                cropFilter === crop.id
                  ? "bg-[#15803D] text-white"
                  : "border border-stone-300 bg-white text-stone-700"
              }`}
            >
              {lang === "hindi" ? crop.nameHi : crop.nameEn}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {filteredOffers.map((offer) => (
          <article
            key={offer.offerId}
            className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-bold text-stone-900 flex items-center gap-1.5">
                  {offer.buyerName}
                  {offer.verifiedBuyer && (
                    <BadgeCheck className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                  )}
                </h2>
                <p className="text-xs font-medium uppercase text-stone-500">
                  {offer.cropId} · Min {offer.minQtyQuintal} quintal
                </p>
              </div>
              <p className="text-2xl font-extrabold text-[#15803D] tabular-nums">
                {formatINR(offer.ratePerQuintal)}
                <span className="text-xs font-normal text-stone-500">/qtl</span>
              </p>
            </div>
            <div className="flex flex-wrap justify-between gap-2 border-t border-stone-100 pt-3 text-xs text-stone-600">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {offer.location}
              </span>
              <span>
                {offer.source} · {offer.date}
              </span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
