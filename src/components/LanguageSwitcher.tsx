"use client";

import type { LanguageMode } from "@/types/molbhaav";

interface LanguageSwitcherProps {
  lang: LanguageMode;
  onChange: (lang: LanguageMode) => void;
}

const OPTIONS: Array<{ id: LanguageMode; label: string }> = [
  { id: "hindi", label: "हिंदी" },
  { id: "english", label: "English" },
  { id: "hinglish", label: "Hinglish" },
];

export function LanguageSwitcher({ lang, onChange }: LanguageSwitcherProps) {
  return (
    <div
      role="group"
      aria-label="Language selection"
      className="inline-flex items-center rounded-full border border-stone-200 bg-stone-100 p-0.5"
    >
      {OPTIONS.map((opt) => {
        const active = lang === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            aria-pressed={active}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
              active
                ? "bg-[#15803D] text-white shadow-sm"
                : "text-stone-700 hover:text-stone-950"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
