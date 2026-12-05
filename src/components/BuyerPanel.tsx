"use client";

import { useState, type FormEvent } from "react";
import {
  BadgeCheck,
  CheckCircle2,
  CreditCard,
  FileText,
  Home,
  PackageCheck,
  PlusCircle,
  ShieldCheck,
  Truck,
  User,
} from "lucide-react";
import { AppShell, type NavItem } from "@/components/AppShell";
import { ProfileView } from "@/components/ProfileView";
import { CROPS } from "@/data/seedData";
import {
  computeBuyerFeeBreakdown,
  computeDealAgreementMetrics,
  DEAL_STATE_LABELS,
  formatINR,
} from "@/lib/dealEngine";
import { t } from "@/lib/i18n";
import type {
  BuyOffer,
  BuyerProfile,
  CropId,
  LanguageMode,
  SellingGroup,
} from "@/types/molbhaav";

interface BuyerPanelProps {
  lang: LanguageMode;
  onLangChange: (lang: LanguageMode) => void;
  onSignOut: () => void;
  buyer: BuyerProfile;
  onUpdateBuyer: (next: BuyerProfile) => void;
  offers: BuyOffer[];
  groups: SellingGroup[];
  onPublishOffer: (offer: Omit<BuyOffer, "offerId" | "date" | "verifiedBuyer">) => void;
  onConfirmAndPayEscrow: (groupId: string, totalPayable: number) => void;
}

type BuyerScreen = "overview" | "set-rate" | "lots" | "invoices" | "profile";

export function BuyerPanel({
  lang,
  onLangChange,
  onSignOut,
  buyer,
  onUpdateBuyer,
  offers,
  groups,
  onPublishOffer,
  onConfirmAndPayEscrow,
}: BuyerPanelProps) {
  const [screen, setScreen] = useState<BuyerScreen>("overview");
  const [cropId, setCropId] = useState<CropId>("makhana");
  const [rate, setRate] = useState(2000);
  const [minQty, setMinQty] = useState(100);
  const [location, setLocation] = useState("Darbhanga PACS Hub");
  const [offerMsg, setOfferMsg] = useState("");

  const myGroups = groups.filter((g) => g.activeDeal.buyerId === buyer.uid);
  const readyCount = myGroups.filter(
    (g) => g.activeDeal.status === "VERIFICATION" || g.activeDeal.status === "BUYER_CONFIRMED"
  ).length;

  const navItems: NavItem[] = [
    { id: "overview", label: t(lang, { hi: "ओवरव्यू", en: "Overview", hinglish: "Overview" }), icon: Home },
    { id: "set-rate", label: t(lang, { hi: "रेट सेट करें", en: "Set Rate", hinglish: "Set Rate" }), icon: PlusCircle },
    {
      id: "lots",
      label: t(lang, { hi: "रेडी लॉट और एस्क्रो", en: "Ready Lots & Escrow", hinglish: "Ready Lots & Escrow" }),
      icon: PackageCheck,
      badge: readyCount,
    },
    { id: "invoices", label: t(lang, { hi: "गेट पास और बिल", en: "Pickup & Invoices", hinglish: "Pickup & Invoices" }), icon: FileText },
    { id: "profile", label: t(lang, { hi: "प्रोफ़ाइल", en: "Profile", hinglish: "Profile" }), icon: User },
  ];

  function handleOfferSubmit(e: FormEvent) {
    e.preventDefault();
    onPublishOffer({
      buyerId: buyer.uid,
      buyerName: buyer.company.split("&")[0].trim(),
      cropId,
      ratePerQuintal: rate,
      minQtyQuintal: minQty,
      location,
      source: "Buyer Direct Quote (App)",
    });
    setOfferMsg(`Published: ${cropId.toUpperCase()} at ${formatINR(rate)}/qtl.`);
  }

  return (
    <AppShell
      role="buyer"
      userName={buyer.contactName}
      locationLabel={buyer.location}
      lang={lang}
      onLangChange={onLangChange}
      navItems={navItems}
      activeScreen={screen}
      onSelectScreen={(id) => setScreen(id as BuyerScreen)}
      alertCount={readyCount}
      onSignOut={onSignOut}
    >
      {/* SCREEN 1: OVERVIEW & RECORDED MARKET RATES */}
      {screen === "overview" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-stone-900 flex items-center gap-2">
                  {buyer.company}
                  {buyer.kycVerified && (
                    <BadgeCheck className="h-5 w-5 text-[#15803D]" aria-label="KYC Verified" />
                  )}
                </h1>
                <p className="text-sm text-stone-600">
                  GST: <span className="font-mono">{buyer.gst}</span> · Rating: {buyer.rating}/5
                </p>
              </div>
              <button
                type="button"
                onClick={() => setScreen("set-rate")}
                className="rounded-xl bg-[#15803D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#166534]"
              >
                + Set New Rate
              </button>
            </div>
          </div>

          <section className="rounded-2xl border border-stone-200 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-stone-200 px-5 py-4">
              <h2 className="font-bold text-stone-900">Recorded Market & Buyer Rates</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-stone-50 text-xs font-semibold text-stone-500">
                  <tr>
                    <th className="px-5 py-3">Buyer</th>
                    <th className="px-5 py-3">Crop</th>
                    <th className="px-5 py-3">Rate</th>
                    <th className="px-5 py-3">Min Qty</th>
                    <th className="px-5 py-3">Location</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {offers.map((o) => (
                    <tr key={o.offerId}>
                      <td className="px-5 py-3.5 font-semibold text-stone-900">{o.buyerName}</td>
                      <td className="px-5 py-3.5 capitalize">{o.cropId}</td>
                      <td className="px-5 py-3.5 font-bold text-[#15803D] tabular-nums">
                        {formatINR(o.ratePerQuintal)}/qtl
                      </td>
                      <td className="px-5 py-3.5 tabular-nums">{o.minQtyQuintal} qtl</td>
                      <td className="px-5 py-3.5 text-stone-600">{o.location}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* SCREEN 2: SET RATE */}
      {screen === "set-rate" && (
        <div className="max-w-xl rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-4">
          <h1 className="text-xl font-bold text-stone-900">Set Your Buying Rate</h1>
          <form onSubmit={handleOfferSubmit} className="space-y-4">
            <div>
              <label htmlFor="b-crop" className="block text-xs font-semibold text-stone-700">
                Fasal (Crop)
              </label>
              <select
                id="b-crop"
                value={cropId}
                onChange={(e) => setCropId(e.target.value as CropId)}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
              >
                {CROPS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameEn}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="b-rate" className="block text-xs font-semibold text-stone-700">
                  Rate (₹ / Quintal)
                </label>
                <input
                  id="b-rate"
                  type="number"
                  value={rate}
                  onChange={(e) => setRate(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="b-min" className="block text-xs font-semibold text-stone-700">
                  Min Qty (Quintal)
                </label>
                <input
                  id="b-min"
                  type="number"
                  value={minQty}
                  onChange={(e) => setMinQty(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm tabular-nums"
                />
              </div>
            </div>
            <div>
              <label htmlFor="b-loc" className="block text-xs font-semibold text-stone-700">
                Delivery Warehouse Location
              </label>
              <input
                id="b-loc"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-[#15803D] py-2.5 text-sm font-semibold text-white hover:bg-[#166534]"
            >
              Publish Rate to Farmers
            </button>
            {offerMsg && <p className="text-xs font-semibold text-[#15803D]">{offerMsg}</p>}
          </form>
        </div>
      )}

      {/* SCREEN 3: READY LOTS & ESCROW */}
      {screen === "lots" && (
        <div className="space-y-5">
          <h1 className="text-2xl font-bold text-stone-900">Ready Lots & Escrow Payment</h1>
          {myGroups.map((grp) => {
            const metrics = computeDealAgreementMetrics(
              grp.members,
              grp.activeDeal.minQtyQuintal
            );
            const fee = computeBuyerFeeBreakdown(
              metrics.agreedWeightQuintal,
              grp.activeDeal.ratePerQuintal,
              grp.activeDeal.feePercent
            );
            const canPay =
              grp.activeDeal.status === "VERIFICATION" ||
              grp.activeDeal.status === "BUYER_CONFIRMED";
            const paid = Boolean(grp.activeDeal.escrowPaidAmount);

            return (
              <div
                key={grp.groupId}
                className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-stone-900">{grp.name}</h2>
                    <p className="text-xs text-stone-600">
                      {metrics.agreedWeightQuintal} quintal · Grade{" "}
                      {grp.activeDeal.verifiedGrade ?? "A"} ·{" "}
                      {DEAL_STATE_LABELS[grp.activeDeal.status][lang === "hindi" ? "hi" : "en"]}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#15803D]">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Quality & Weight Guaranteed
                  </span>
                </div>

                <div className="rounded-xl bg-stone-50 p-4 text-sm space-y-1.5">
                  <div className="flex justify-between">
                    <span>Farmers Payout ({fee.totalQuintal} qtl × {formatINR(fee.ratePerQuintal)})</span>
                    <span className="font-semibold tabular-nums">{formatINR(fee.farmerGrossTotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>BiharMol Fee ({fee.appFeePercent}% buyer-side)</span>
                    <span className="font-semibold tabular-nums">{formatINR(fee.appFeeAmount)}</span>
                  </div>
                  <div className="flex justify-between border-t border-stone-200 pt-2 font-bold">
                    <span>Total Escrow Payable</span>
                    <span className="text-[#15803D] tabular-nums">{formatINR(fee.buyerTotalPayable)}</span>
                  </div>
                </div>

                {canPay && !paid && (
                  <button
                    type="button"
                    onClick={() => onConfirmAndPayEscrow(grp.groupId, fee.buyerTotalPayable)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#15803D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#166534]"
                  >
                    <CreditCard className="h-4 w-4" aria-hidden="true" />
                    Confirm Deal & Pay Demo Escrow ({formatINR(fee.buyerTotalPayable)})
                  </button>
                )}

                {paid && (
                  <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D]">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    Escrow Locked: {formatINR(grp.activeDeal.escrowPaidAmount ?? 0)}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* SCREEN 4: PICKUP & INVOICES */}
      {screen === "invoices" && (
        <div className="space-y-5">
          <h1 className="text-2xl font-bold text-stone-900">Gate Pass, Pickup & GST Invoices</h1>
          {myGroups.map((grp) => (
            <div
              key={grp.groupId}
              className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-stone-900">{grp.name}</h2>
                <span className="font-mono text-xs font-bold text-[#15803D]">
                  Gate Pass: {grp.activeDeal.gatePassCode ?? "Pending Escrow"}
                </span>
              </div>
              <p className="text-sm text-stone-700 flex items-center gap-1.5">
                <Truck className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                Warehouse: {grp.activeDeal.warehouseName} ({grp.activeDeal.warehouseAddress})
              </p>
              <p className="text-xs text-stone-500">
                Verified Grade: {grp.activeDeal.verifiedGrade ?? "A"} · GST Invoice generated upon
                warehouse weigh-in.
              </p>
            </div>
          ))}
        </div>
      )}

      {/* SCREEN 5: PROFILE */}
      {screen === "profile" && (
        <ProfileView role="buyer" profile={buyer} onSave={onUpdateBuyer} />
      )}
    </AppShell>
  );
}
