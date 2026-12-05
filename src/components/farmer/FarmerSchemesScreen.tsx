"use client";

import { ExternalLink } from "lucide-react";
import { SARKARI_SCHEMES } from "@/data/seedData";
import { t } from "@/lib/i18n";
import type { LanguageMode } from "@/types/molbhaav";

interface FarmerSchemesScreenProps {
  lang: LanguageMode;
}

export function FarmerSchemesScreen({ lang }: FarmerSchemesScreenProps) {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold text-stone-900">
        {t(lang, {
          hi: "सरकारी योजनाएं",
          en: "Government Schemes",
          hinglish: "Sarkari Schemes",
        })}
      </h1>
      <div className="grid gap-4 sm:grid-cols-3">
        {SARKARI_SCHEMES.map((s) => (
          <a
            key={s.id}
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm hover:border-[#15803D] transition"
          >
            <p className="flex items-center justify-between text-sm font-bold text-[#15803D]">
              {s.title}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </p>
            <p className="mt-2 text-xs text-stone-600">{s.desc}</p>
          </a>
        ))}
      </div>
    </section>
  );
}
