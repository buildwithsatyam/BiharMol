"use client";

import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Bell,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Landmark,
  PhoneCall,
  ShieldAlert,
  ShieldCheck,
  Unlock,
  User,
} from "lucide-react";
import { AppShell, type NavItem } from "@/components/AppShell";
import { ProfileView } from "@/components/ProfileView";
import {
  computeBuyerFeeBreakdown,
  computeDealAgreementMetrics,
  DEAL_STATE_LABELS,
  formatINR,
  getNextDealState,
} from "@/lib/dealEngine";
import { t } from "@/lib/i18n";
import type {
  AdminProfile,
  AuditLogEntry,
  DealState,
  FarmerProfile,
  LanguageMode,
  QualityGrade,
  SellingGroup,
} from "@/types/molbhaav";

interface AdminPanelProps {
  lang: LanguageMode;
  onLangChange: (lang: LanguageMode) => void;
  onSignOut: () => void;
  admin: AdminProfile;
  onUpdateAdmin: (next: AdminProfile) => void;
  groups: SellingGroup[];
  farmer: FarmerProfile;
  auditLogs: AuditLogEntry[];
  onAdvanceState: (groupId: string, nextState: DealState) => void;
  onDropPendingAfterWindow: (groupId: string) => void;
  onSaveVerification: (groupId: string, grade: QualityGrade, notes: string) => void;
  onTriggerWarehousePayout: (groupId: string, rameshVerifiedWeight: number) => void;
  onUnblockFarmer: (farmerId: string) => void;
  onRevealFarmerPhone: (farmerId: string, dealId: string) => Promise<string>;
}

type AdminScreen = "dashboard" | "verification" | "payouts" | "safety" | "profile";

export function AdminPanel({
  lang,
  onLangChange,
  onSignOut,
  admin,
  onUpdateAdmin,
  groups,
  farmer,
  auditLogs,
  onAdvanceState,
  onDropPendingAfterWindow,
  onSaveVerification,
  onTriggerWarehousePayout,
  onUnblockFarmer,
  onRevealFarmerPhone,
}: AdminPanelProps) {
  const [screen, setScreen] = useState<AdminScreen>("dashboard");
  const [selectedGroupId, setSelectedGroupId] = useState(groups[0].groupId);
  const [revealedPhones, setRevealedPhones] = useState<Record<string, string>>({});
  const [phonePending, setPhonePending] = useState(false);
  const [phoneError, setPhoneError] = useState("");
  const [verifyGrade, setVerifyGrade] = useState<QualityGrade>("A");
  const [verifyNotes, setVerifyNotes] = useState(
    "Sukha makhana, clean daana, moisture < 11%. Grade A confirmed."
  );
  const [rameshVerifiedWeight, setRameshVerifiedWeight] = useState(19.5);

  const group = groups.find((g) => g.groupId === selectedGroupId) ?? groups[0];
  const metrics = computeDealAgreementMetrics(group.members, group.activeDeal.minQtyQuintal);
  const fee = computeBuyerFeeBreakdown(
    metrics.agreedWeightQuintal,
    group.activeDeal.ratePerQuintal,
    group.activeDeal.feePercent
  );
  const nextState = getNextDealState(group.activeDeal.status);

  const navItems: NavItem[] = [
    {
      id: "dashboard",
      label: t(lang, { hi: "डैशबोर्ड और अलर्ट", en: "Alerts & 90% Check", hinglish: "Dashboard & Alerts" }),
      icon: Bell,
      badge: metrics.meets90Rule ? 1 : 0,
    },
    {
      id: "verification",
      label: t(lang, { hi: "कॉल और वेरिफिकेशन", en: "Calls & Verification", hinglish: "Calls & Verification" }),
      icon: ClipboardCheck,
    },
    {
      id: "payouts",
      label: t(lang, { hi: "एस्क्रो और पेआउट", en: "Escrow & Payouts", hinglish: "Escrow & Payouts" }),
      icon: Landmark,
    },
    {
      id: "safety",
      label: t(lang, { hi: "सेफ्टी और ऑडिट लॉग", en: "Safety & Audit Log", hinglish: "Safety & Audit Log" }),
      icon: ShieldCheck,
      badge: farmer.blocked ? 1 : 0,
    },
    {
      id: "profile",
      label: t(lang, { hi: "प्रोफ़ाइल", en: "Profile", hinglish: "Profile" }),
      icon: User,
    },
  ];

  async function handleRevealAndCall(farmerId: string, accessKey: string) {
    setPhonePending(true);
    setPhoneError("");
    try {
      const phone = await onRevealFarmerPhone(farmerId, group.activeDeal.dealId);
      setRevealedPhones((previous) => ({ ...previous, [accessKey]: phone }));
    } catch (error) {
      setPhoneError(error instanceof Error ? error.message : "Phone access failed.");
    } finally {
      setPhonePending(false);
    }
  }

  return (
    <AppShell
      role="admin"
      userName={admin.name}
      locationLabel={admin.location}
      lang={lang}
      onLangChange={onLangChange}
      navItems={navItems}
      activeScreen={screen}
      onSelectScreen={(id) => setScreen(id as AdminScreen)}
      alertCount={(metrics.meets90Rule ? 1 : 0) + (farmer.blocked ? 1 : 0)}
      onSignOut={onSignOut}
    >
      {/* Group Selector Bar */}
      {screen !== "profile" && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {groups.map((g) => (
              <button
                key={g.groupId}
                type="button"
                onClick={() => setSelectedGroupId(g.groupId)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
                  g.groupId === group.groupId
                    ? "bg-[#15803D] text-white"
                    : "border border-stone-200 bg-white text-stone-700"
                }`}
              >
                {g.name}
              </button>
            ))}
          </div>
          <span className="text-xs font-semibold text-stone-600">
            State: <strong className="text-[#15803D]">{group.activeDeal.status}</strong>
          </span>
        </div>
      )}

      {/* SCREEN 1: DASHBOARD & 90% ALERTS */}
      {screen === "dashboard" && (
        <div className="space-y-5">
          <h1 className="text-2xl font-bold text-stone-900">90% Threshold & Lot Status</h1>

          {metrics.meets90Rule ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-5 text-sm text-emerald-950">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="h-5 w-5 text-[#15803D]" aria-hidden="true" />
                <span>
                  90%+ Kisan ({metrics.farmerAgreementPct}%) & 90%+ Weight (
                  {metrics.weightAgreementPct}%) Agreed!
                </span>
              </div>
              <button
                type="button"
                onClick={() => onDropPendingAfterWindow(group.groupId)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-700 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-900"
              >
                <Clock className="h-4 w-4" aria-hidden="true" />
                End 12h Window (Drop Pending)
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm font-semibold text-amber-950">
              <AlertCircle className="h-5 w-5 text-amber-700" aria-hidden="true" />
              Waiting for 90% Kisan ({metrics.farmerAgreementPct}%) and 90% Weight (
              {metrics.weightAgreementPct}%) agreement.
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
              <p className="text-xs text-stone-500">Agreed vs Pending</p>
              <p className="mt-1 text-xl font-bold tabular-nums">
                {metrics.agreedMembers} / {metrics.totalMembers} Kisan
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
              <p className="text-xs text-stone-500">Agreed Weight vs Buyer Min</p>
              <p className="mt-1 text-xl font-bold tabular-nums">
                {metrics.agreedWeightQuintal} / {group.activeDeal.minQtyQuintal} qtl
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
              <p className="text-xs text-stone-500">App Revenue (2.5% Buyer Fee)</p>
              <p className="mt-1 text-xl font-bold text-[#15803D] tabular-nums">
                {formatINR(fee.appFeeAmount)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SCREEN 2: CALLS & VERIFICATION */}
      {screen === "verification" && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
            <h1 className="text-lg font-bold text-stone-900">
              Click-to-Call (Need-to-Know + Audit Logged)
            </h1>
            <div className="max-h-80 space-y-2 overflow-y-auto">
              {group.members.map((m) => {
                const accessKey = `${group.activeDeal.dealId}:${m.farmerId}`;
                const phone = revealedPhones[accessKey];
                return (
                  <div
                    key={m.farmerId}
                    className="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-stone-900">
                        {m.name} ({m.village})
                      </p>
                      <p className="text-stone-600 tabular-nums">
                        {m.estQtyQuintal} qtl · {phone ?? "••••••••••"}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={phonePending || !m.agreed || m.farmerId !== farmer.uid || Boolean(phone)}
                      onClick={() => void handleRevealAndCall(m.farmerId, accessKey)}
                      className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 font-semibold focus-visible:outline-2 focus-visible:outline-emerald-700 disabled:opacity-40"
                    >
                      <PhoneCall className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                      {phone ? "Logged" : "Call"}
                    </button>
                  </div>
                );
              })}
            </div>
            <p role="status" className="text-xs text-red-800">{phoneError}</p>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-stone-900">Field Quality & Nami Check</h2>
            <div>
              <label htmlFor="v-grade" className="block text-xs font-semibold text-stone-700">
                Verified Grade
              </label>
              <select
                id="v-grade"
                value={verifyGrade}
                onChange={(e) => setVerifyGrade(e.target.value as QualityGrade)}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              >
                <option value="A">Grade A (Standard)</option>
                <option value="B">Grade B (Deduction rule)</option>
              </select>
            </div>
            <div>
              <label htmlFor="v-notes" className="block text-xs font-semibold text-stone-700">
                Verifier Notes
              </label>
              <input
                id="v-notes"
                type="text"
                value={verifyNotes}
                onChange={(e) => setVerifyNotes(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="button"
              onClick={() => onSaveVerification(group.groupId, verifyGrade, verifyNotes)}
              className="w-full rounded-xl bg-[#15803D] py-2.5 text-sm font-semibold text-white hover:bg-[#166534]"
            >
              Save Verification & Notify Buyer
            </button>
          </div>
        </div>
      )}

      {/* SCREEN 3: ESCROW & PAYOUTS */}
      {screen === "payouts" && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-lg font-bold text-stone-900">Deal State Machine</h1>
              <p className="text-xs text-stone-600">
                {group.activeDeal.status} —{" "}
                {DEAL_STATE_LABELS[group.activeDeal.status][lang === "hindi" ? "hi" : "en"]}
              </p>
            </div>
            {nextState && (
              <button
                type="button"
                onClick={() => onAdvanceState(group.groupId, nextState)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#15803D] px-4 py-2 text-xs font-semibold text-white"
              >
                Move to {nextState}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
            <h2 className="text-lg font-bold text-stone-900">
              Warehouse Tulai & Direct Bank Payout
            </h2>
            <p className="text-xs text-stone-600">
              Record verified weight for farmer (e.g., 19.5 qtl × ₹2,000 = ₹39,000) to release
              direct bank payouts.
            </p>
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label htmlFor="tulai-qty" className="block text-xs font-semibold text-stone-700">
                  Verified Weight (qtl)
                </label>
                <input
                  id="tulai-qty"
                  type="number"
                  step="0.5"
                  value={rameshVerifiedWeight}
                  onChange={(e) => setRameshVerifiedWeight(Number(e.target.value))}
                  className="mt-1 w-40 rounded-xl border border-stone-300 px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <button
                type="button"
                onClick={() => onTriggerWarehousePayout(group.groupId, rameshVerifiedWeight)}
                className="rounded-xl bg-[#15803D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#166534]"
              >
                Release Payout (
                {formatINR(Math.round(rameshVerifiedWeight * group.activeDeal.ratePerQuintal))})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SCREEN 4: SAFETY & AUDIT LOG */}
      {screen === "safety" && (
        <div className="space-y-5">
          {farmer.blocked && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-300 bg-red-50 p-4"
            >
              <div className="flex items-start gap-2.5 text-sm text-red-950">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
                <div>
                  <p className="font-bold">
                    {farmer.name} blocked for number sharing in chat
                  </p>
                  <p className="text-xs">{farmer.blockReason}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onUnblockFarmer(farmer.uid)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-700 px-4 py-2 text-xs font-semibold text-white"
              >
                <Unlock className="h-4 w-4" aria-hidden="true" />
                Undo / Unblock Farmer
              </button>
            </div>
          )}

          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
            <h1 className="text-lg font-bold text-stone-900">
              Admin Audit Log ({auditLogs.length})
            </h1>
            <div className="space-y-2 text-xs">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-xl border border-stone-200 bg-stone-50 p-3 flex justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-stone-900">{log.action}</p>
                    <p className="text-stone-700">{log.reason}</p>
                  </div>
                  <span className="shrink-0 text-stone-500">{log.timestamp}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SCREEN 5: PROFILE */}
      {screen === "profile" && (
        <ProfileView role="admin" profile={admin} onSave={onUpdateAdmin} />
      )}
    </AppShell>
  );
}
