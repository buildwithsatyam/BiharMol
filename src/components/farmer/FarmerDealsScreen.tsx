"use client";

import { ExternalLink, MapPin, Truck } from "lucide-react";
import { DEAL_STATE_LABELS, formatINR } from "@/lib/dealEngine";
import { t } from "@/lib/i18n";
import type { DealRecord, LanguageMode } from "@/types/molbhaav";

interface FarmerDealsScreenProps {
  lang: LanguageMode;
  deal: DealRecord;
}

export function FarmerDealsScreen({ lang, deal }: FarmerDealsScreenProps) {
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-stone-900">
        {t(lang, {
          hi: "मेरी डील और वेयरहाउस",
          en: "My Deals & Warehouse",
          hinglish: "Meri Deal & Warehouse",
        })}
      </h1>

      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
          <div className="flex items-center gap-2.5">
            <Truck className="h-5 w-5 text-[#15803D]" aria-hidden="true" />
            <div>
              <h2 className="font-bold text-stone-900">{deal.warehouseName}</h2>
              <p className="text-xs text-stone-600">{deal.warehouseAddress}</p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#15803D]">
            {DEAL_STATE_LABELS[deal.status][lang === "hindi" ? "hi" : "en"]}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-3 text-sm">
          <div className="rounded-xl bg-stone-50 p-3.5">
            <p className="text-xs text-stone-500">Buyer</p>
            <p className="font-bold text-stone-900">{deal.buyerName}</p>
          </div>
          <div className="rounded-xl bg-stone-50 p-3.5">
            <p className="text-xs text-stone-500">Distance (within 15-20 km)</p>
            <p className="font-bold text-stone-900 tabular-nums">{deal.warehouseDistanceKm} km</p>
          </div>
          <div className="rounded-xl bg-stone-50 p-3.5">
            <p className="text-xs text-stone-500">Shared Gaadi Cost</p>
            <p className="font-bold text-stone-900 tabular-nums">
              ~{formatINR(deal.sharedGaadiCostPerQuintal)} / quintal
            </p>
          </div>
        </div>

        <a
          href={`https://www.google.com/maps/search/?api=1&query=${deal.warehouseLat},${deal.warehouseLng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl bg-[#15803D] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#166534]"
        >
          <MapPin className="h-4 w-4" aria-hidden="true" />
          Open Google Maps Route
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
