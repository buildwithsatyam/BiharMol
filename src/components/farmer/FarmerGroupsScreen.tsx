"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Mic, PhoneOff, Plus, Send, ShieldAlert } from "lucide-react";
import { CROPS } from "@/data/seedData";
import {
  computeDealAgreementMetrics,
  DEAL_STATE_LABELS,
  formatINR,
} from "@/lib/dealEngine";
import { t } from "@/lib/i18n";
import type {
  CropId,
  DistrictName,
  FarmerProfile,
  LanguageMode,
  MoistureType,
  SellingGroup,
} from "@/types/molbhaav";

interface FarmerGroupsScreenProps {
  lang: LanguageMode;
  farmer: FarmerProfile;
  groups: SellingGroup[];
  selectedGroup: SellingGroup;
  onSelectGroup: (groupId: string) => void;
  onJoinGroup: (groupId: string, qty: number, moisture: MoistureType) => void;
  onCreateGroup: (
    cropId: CropId,
    district: DistrictName,
    qty: number,
    moisture: MoistureType
  ) => void;
  onSendMessage: (
    groupId: string,
    text: string,
    isVoiceNote?: boolean
  ) => Promise<{ blocked: boolean; reason: string }>;
  onToggleDealDone: (groupId: string) => void;
}

export function FarmerGroupsScreen({
  lang,
  farmer,
  groups,
  selectedGroup,
  onSelectGroup,
  onJoinGroup,
  onCreateGroup,
  onSendMessage,
  onToggleDealDone,
}: FarmerGroupsScreenProps) {
  const [joinQty, setJoinQty] = useState(farmer.approxQtyQuintal);
  const [joinMoisture, setJoinMoisture] = useState<MoistureType>("sukha");
  const [newGroupDistrict, setNewGroupDistrict] = useState<DistrictName>(farmer.district);
  const [newGroupCrop, setNewGroupCrop] = useState<CropId>(farmer.cropId);
  const [chatInput, setChatInput] = useState("");
  const [chatSending, setChatSending] = useState(false);
  const [chatWarning, setChatWarning] = useState<string | null>(null);

  const metrics = computeDealAgreementMetrics(
    selectedGroup.members,
    selectedGroup.activeDeal.minQtyQuintal
  );
  const myMember = selectedGroup.members.find((m) => m.farmerId === farmer.uid);
  const deal = selectedGroup.activeDeal;

  async function handleChatSubmit(e: FormEvent) {
    e.preventDefault();
    if (!chatInput.trim() || chatSending || farmer.blocked) return;
    setChatSending(true);
    setChatWarning(null);
    const result = await onSendMessage(selectedGroup.groupId, chatInput.trim());
    if (result.blocked) {
      setChatWarning(result.reason);
    } else {
      setChatInput("");
    }
    setChatSending(false);
  }

  async function handleVoiceNote() {
    if (farmer.blocked || chatSending) return;
    setChatSending(true);
    setChatWarning(null);
    const sampleVoice = "Voice note: Mera sukha maal taiyar hai, Deal Done karte hain.";
    await onSendMessage(selectedGroup.groupId, sampleVoice, true);
    setChatSending(false);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-5">
        <h1 className="text-xl font-bold text-stone-900">
          {t(lang, {
            hi: "किसान ग्रुप",
            en: "Farmer Groups",
            hinglish: "Kisan Groups (1 Fasal + 1 District)",
          })}
        </h1>

        <div className="space-y-2.5">
          {groups.map((grp) => {
            const m = computeDealAgreementMetrics(grp.members, grp.activeDeal.minQtyQuintal);
            const active = grp.groupId === selectedGroup.groupId;
            return (
              <button
                key={grp.groupId}
                type="button"
                onClick={() => onSelectGroup(grp.groupId)}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  active
                    ? "border-[#15803D] bg-emerald-50/60"
                    : "border-stone-200 bg-white hover:border-stone-300"
                }`}
              >
                <div className="flex justify-between">
                  <span className="font-bold text-stone-900">{grp.name}</span>
                  <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-700">
                    {grp.district}
                  </span>
                </div>
                <p className="mt-1 text-xs text-stone-600 tabular-nums">
                  {grp.members.length} kisan · {m.totalWeightQuintal} qtl (Target{" "}
                  {grp.targetQtyQuintal})
                </p>
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm space-y-3">
          {!myMember ? (
            <>
              <h2 className="font-bold text-sm text-stone-900">Group Mein Judo</h2>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="number"
                  aria-label="Weight in quintals"
                  value={joinQty}
                  onChange={(e) => setJoinQty(Number(e.target.value))}
                  className="rounded-xl border border-stone-300 px-3 py-2 text-sm tabular-nums"
                />
                <select
                  aria-label="Moisture"
                  value={joinMoisture}
                  onChange={(e) => setJoinMoisture(e.target.value as MoistureType)}
                  className="rounded-xl border border-stone-300 px-3 py-2 text-sm"
                >
                  <option value="sukha">Sukha</option>
                  <option value="geela">Geela</option>
                </select>
              </div>
              <button
                type="button"
                onClick={() => onJoinGroup(selectedGroup.groupId, joinQty, joinMoisture)}
                className="w-full rounded-xl bg-[#15803D] py-2 text-sm font-semibold text-white"
              >
                Judo ({joinQty} quintal)
              </button>
            </>
          ) : (
            <p className="text-xs font-medium text-stone-700">
              Joined with <strong>{myMember.estQtyQuintal} quintal</strong> ({myMember.moisture})
            </p>
          )}

          <div className="border-t border-stone-100 pt-3">
            <p className="text-xs font-semibold text-stone-700 mb-2">Naya Group Banao</p>
            <div className="flex gap-2">
              <select
                aria-label="Crop"
                value={newGroupCrop}
                onChange={(e) => setNewGroupCrop(e.target.value as CropId)}
                className="rounded-lg border border-stone-300 px-2 py-1.5 text-xs"
              >
                {CROPS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameEn}
                  </option>
                ))}
              </select>
              <select
                aria-label="District"
                value={newGroupDistrict}
                onChange={(e) => setNewGroupDistrict(e.target.value as DistrictName)}
                className="rounded-lg border border-stone-300 px-2 py-1.5 text-xs"
              >
                {["Darbhanga", "Purnia", "Katihar", "Muzaffarpur", "Madhubani", "Saharsa"].map(
                  (d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  )
                )}
              </select>
              <button
                type="button"
                onClick={() =>
                  onCreateGroup(newGroupCrop, newGroupDistrict, joinQty, joinMoisture)
                }
                className="inline-flex items-center gap-1 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Create
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4 lg:col-span-7">
        {farmer.blocked && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-900"
          >
            <PhoneOff className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
            <div>
              <p className="font-bold">Chat Blocked — Phone Number Detected</p>
              <p className="text-xs">{farmer.blockReason}</p>
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-stone-900">
                {selectedGroup.name} · {deal.buyerName}
              </h2>
              <p className="text-xs text-stone-600">
                Rate:{" "}
                <strong className="text-[#15803D]">{formatINR(deal.ratePerQuintal)}/qtl</strong> ·{" "}
                {DEAL_STATE_LABELS[deal.status][lang === "hindi" ? "hi" : "en"]}
              </p>
            </div>
            {myMember && (
              <button
                type="button"
                onClick={() => onToggleDealDone(selectedGroup.groupId)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold ${
                  myMember.agreed
                    ? "border border-emerald-300 bg-emerald-50 text-[#15803D]"
                    : "bg-[#15803D] text-white hover:bg-[#166534]"
                }`}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                {myMember.agreed ? "Deal Done (Voted)" : "Deal Done"}
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-stone-50 px-4 py-3 text-sm">
            <span className="font-medium text-stone-700">
              Group Votes:{" "}
              <strong className="text-stone-900 tabular-nums">
                {metrics.agreedMembers} of {metrics.totalMembers} farmers
              </strong>{" "}
              voted Deal Done ({metrics.agreedWeightQuintal} quintal ready)
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                metrics.meets90Rule
                  ? "bg-emerald-100 text-[#15803D]"
                  : "bg-amber-100 text-amber-900"
              }`}
            >
              {metrics.meets90Rule ? "Group Ready" : "Voting Open"}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-stone-100 pb-2.5">
            <h3 className="font-bold text-stone-900">Group Chat</h3>
            <span className="text-xs text-stone-500">Phone numbers auto-blocked</span>
          </div>

          <div className="max-h-64 space-y-2 overflow-y-auto">
            {selectedGroup.messages.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-xl p-3 text-sm ${
                  msg.flagged
                    ? "border border-red-200 bg-red-50 text-red-900"
                    : "border border-stone-100 bg-stone-50 text-stone-900"
                }`}
              >
                <div className="flex justify-between text-xs text-stone-500">
                  <span className="font-semibold text-stone-800">
                    {msg.senderName} ({msg.senderVillage})
                  </span>
                  <span>{msg.timestamp}</span>
                </div>
                <p className="mt-1">{msg.text}</p>
              </div>
            ))}
          </div>

          {chatWarning && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-300 bg-red-50 p-3 text-xs text-red-900"
            >
              <ShieldAlert className="h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
              <span>{chatWarning}</span>
            </div>
          )}

          <form onSubmit={handleChatSubmit} className="flex gap-2">
            <input
              type="text"
              disabled={farmer.blocked || chatSending}
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Type message... (Test: 9876543210)"
              className="w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm"
            />
            <button
              type="button"
              disabled={farmer.blocked || chatSending}
              onClick={() => void handleVoiceNote()}
              aria-label="Send voice note"
              title="Send Hindi voice note"
              className="inline-flex shrink-0 items-center justify-center rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-stone-700 hover:bg-stone-100 disabled:opacity-50"
            >
              <Mic className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="submit"
              disabled={farmer.blocked || chatSending || !chatInput.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#15803D] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
