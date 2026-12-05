"use client";

import { useState } from "react";
import { useDemoUser } from "@/context/DemoUserContext";
import { DEMO_FARMER, DEMO_BUYER } from "@/data/demoProfiles";
import { AdminPanel } from "@/components/AdminPanel";
import { BuyerPanel } from "@/components/BuyerPanel";
import { FarmerPanel } from "@/components/FarmerPanel";
import {
  SignInScreen,
  type AdminSignInPayload,
  type BuyerSignInPayload,
  type FarmerSignInPayload,
} from "@/components/SignInScreen";
import {
  INITIAL_ADMIN,
  INITIAL_AUDIT_LOGS,
  INITIAL_BUYER,
  INITIAL_BUY_OFFERS,
  INITIAL_FARMER,
  INITIAL_GROUPS,
} from "@/data/seedData";
import { computeDealAgreementMetrics } from "@/lib/dealEngine";
import { detectPhoneNumberInText } from "@/lib/phoneDetector";
import type {
  AdminProfile,
  AuditLogEntry,
  BuyOffer,
  BuyerProfile,
  CropId,
  DealState,
  DistrictName,
  FarmerProfile,
  LanguageMode,
  MoistureType,
  QualityGrade,
  SellingGroup,
  UserRole,
} from "@/types/molbhaav";

export default function MolBhaavHome() {
  const { role: demoRole, profile, switchRole } = useDemoUser();
  const [formRole, setFormRole] = useState<UserRole | null>(null);
  const signedInRole = demoRole ?? formRole;
  const [lang, setLang] = useState<LanguageMode>("hinglish");
  const [farmerDraft, setFarmer] = useState<FarmerProfile>(INITIAL_FARMER);
  const [buyerDraft, setBuyer] = useState<BuyerProfile>(INITIAL_BUYER);
  const [adminDraft, setAdmin] = useState<AdminProfile>(INITIAL_ADMIN);
  const farmer: FarmerProfile = demoRole === "farmer" && profile ? {
    ...farmerDraft, name: profile.name, phonePrivate: "******0025",
    district: "Purnia", village: DEMO_FARMER.village,
    cropId: DEMO_FARMER.cropId, approxQtyQuintal: DEMO_FARMER.est_qty,
  } : farmerDraft;
  const buyer = demoRole === "buyer" && profile ? {
    ...buyerDraft, contactName: profile.name, company: DEMO_BUYER.company,
    phonePrivate: "******0026", location: profile.district, gst: DEMO_BUYER.gst,
  } : buyerDraft;
  const admin = demoRole === "admin" && profile ? {
    ...adminDraft, name: profile.name, phonePrivate: "******0027",
  } : adminDraft;
  const [offers, setOffers] = useState<BuyOffer[]>(INITIAL_BUY_OFFERS);
  const [groups, setGroups] = useState<SellingGroup[]>(INITIAL_GROUPS);
  const [selectedGroupId, setSelectedGroupId] = useState<string>(INITIAL_GROUPS[0].groupId);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);

  function appendAuditLog(entry: Omit<AuditLogEntry, "id" | "timestamp">) {
    setAuditLogs((prev) => [
      {
        ...entry,
        id: `audit-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
      ...prev,
    ]);
  }

  function handleSignIn(
    role: UserRole,
    payload?: {
      farmer?: FarmerSignInPayload;
      buyer?: BuyerSignInPayload;
      admin?: AdminSignInPayload;
    }
  ) {
    if (role === "farmer" && payload?.farmer) {
      const f = payload.farmer;
      setFarmer((prev) => ({
        ...prev,
        name: f.name,
        phonePrivate: f.phone,
        age: f.age,
        district: f.district,
        village: f.village,
      }));
    }
    if (role === "buyer" && payload?.buyer) {
      const b = payload.buyer;
      setBuyer((prev) => ({
        ...prev,
        contactName: b.contactName,
        age: b.age,
        company: b.company,
        phonePrivate: b.phone,
        location: b.location,
        gst: b.gst,
      }));
    }
    if (role === "admin" && payload?.admin) {
      const a = payload.admin;
      setAdmin((prev) => ({
        ...prev,
        name: a.name,
        phonePrivate: a.phone,
      }));
    }
    setFormRole(role);
  }

  function handleSignOut() {
    setFormRole(null);
    switchRole(null);
  }

  function handleJoinGroup(groupId: string, qty: number, moisture: MoistureType) {
    setGroups((prev) =>
      prev.map((grp) => {
        if (grp.groupId !== groupId) return grp;
        if (grp.members.some((m) => m.farmerId === farmer.uid)) return grp;
        return {
          ...grp,
          members: [
            ...grp.members,
            {
              farmerId: farmer.uid,
              name: farmer.name,
              village: farmer.village,
              rating: farmer.rating,
              estQtyQuintal: qty,
              moisture,
              grade: moisture === "sukha" ? "A" : "B",
              agreed: false,
              blocked: farmer.blocked,
            },
          ],
        };
      })
    );
  }

  function handleCreateGroup(
    cropId: CropId,
    district: DistrictName,
    qty: number,
    moisture: MoistureType
  ) {
    const newId = `grp-${cropId}-${district.toLowerCase()}-${Date.now()}`;
    const matchingOffer = offers.find((o) => o.cropId === cropId) ?? offers[0];
    const newGroup: SellingGroup = {
      groupId: newId,
      name: `${cropId.charAt(0).toUpperCase() + cropId.slice(1)} Group ${district}`,
      cropId,
      district,
      targetQtyQuintal: Math.max(matchingOffer.minQtyQuintal, 120),
      deadline: "12h window on 90% lock",
      members: [
        {
          farmerId: farmer.uid,
          name: farmer.name,
          village: farmer.village,
          rating: farmer.rating,
          estQtyQuintal: qty,
          moisture,
          grade: moisture === "sukha" ? "A" : "B",
          agreed: false,
          blocked: farmer.blocked,
        },
      ],
      messages: [],
      activeDeal: {
        dealId: `deal-${Date.now()}`,
        groupId: newId,
        buyerId: matchingOffer.buyerId,
        buyerName: matchingOffer.buyerName,
        ratePerQuintal: matchingOffer.ratePerQuintal,
        minQtyQuintal: matchingOffer.minQtyQuintal,
        feePercent: 2.5,
        status: "GROUP_OPEN",
        warehouseName: `${district} PACS Collection Center`,
        warehouseAddress: `Main Mandi Road, ${district}, Bihar`,
        warehouseDistanceKm: 15,
        sharedGaadiCostPerQuintal: 35,
        warehouseLat: 26.1542,
        warehouseLng: 85.8918,
      },
    };

    setGroups((prev) => [newGroup, ...prev]);
    setSelectedGroupId(newId);
  }

  async function handleSendMessage(
    groupId: string,
    text: string,
    isVoiceNote = false
  ): Promise<{ blocked: boolean; reason: string }> {
    let blocked = false;
    let reason = "";

    try {
      const res = await fetch("/api/chat/moderate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, senderId: farmer.uid }),
      });
      if (res.ok) {
        const json = (await res.json()) as {
          success: boolean;
          data?: { blocked: boolean; reason: string };
        };
        if (json.success && json.data?.blocked) {
          blocked = true;
          reason = json.data.reason;
        }
      } else {
        const localCheck = detectPhoneNumberInText(text);
        blocked = localCheck.detected;
        reason = localCheck.reason;
      }
    } catch {
      const localCheck = detectPhoneNumberInText(text);
      blocked = localCheck.detected;
      reason = localCheck.reason;
    }

    if (blocked) {
      setFarmer((prev) => ({ ...prev, blocked: true, blockReason: reason }));
      setGroups((prev) =>
        prev.map((g) =>
          g.groupId === groupId
            ? {
                ...g,
                messages: [
                  ...g.messages,
                  {
                    id: `msg-${Date.now()}`,
                    groupId,
                    senderId: farmer.uid,
                    senderName: farmer.name,
                    senderVillage: farmer.village,
                    text: "[Message blocked: Phone number / contact sharing detected]",
                    flagged: true,
                    flagReason: reason,
                    timestamp: new Date().toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    }),
                  },
                ],
              }
            : g
        )
      );
      return { blocked: true, reason };
    }

    setGroups((prev) =>
      prev.map((g) =>
        g.groupId === groupId
          ? {
              ...g,
              messages: [
                ...g.messages,
                {
                  id: `msg-${Date.now()}`,
                  groupId,
                  senderId: farmer.uid,
                  senderName: farmer.name,
                  senderVillage: farmer.village,
                  text,
                  isVoiceNote,
                  flagged: false,
                  timestamp: new Date().toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
                },
              ],
            }
          : g
      )
    );
    return { blocked: false, reason: "" };
  }

  function handleToggleDealDone(groupId: string) {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.groupId !== groupId) return g;
        const updatedMembers = g.members.map((m) =>
          m.farmerId === farmer.uid ? { ...m, agreed: !m.agreed } : m
        );
        const metrics = computeDealAgreementMetrics(updatedMembers, g.activeDeal.minQtyQuintal);
        const nextStatus: DealState =
          metrics.meets90Rule &&
          (g.activeDeal.status === "GROUP_OPEN" || g.activeDeal.status === "RATE_DISCUSSION")
            ? "90%_AGREED"
            : g.activeDeal.status;

        return {
          ...g,
          members: updatedMembers,
          activeDeal: { ...g.activeDeal, status: nextStatus },
        };
      })
    );
  }

  function handlePublishOffer(offer: Omit<BuyOffer, "offerId" | "date" | "verifiedBuyer">) {
    setOffers((prev) => [
      {
        ...offer,
        offerId: `offer-${Date.now()}`,
        date: "05 Dec 2026",
        verifiedBuyer: true,
      },
      ...prev,
    ]);
  }

  function handleConfirmAndPayEscrow(groupId: string, totalPayable: number) {
    setGroups((prev) =>
      prev.map((g) =>
        g.groupId === groupId
          ? {
              ...g,
              activeDeal: {
                ...g.activeDeal,
                status: "BUYER_PAID",
                escrowPaidAmount: totalPayable,
                gatePassCode: `MB-GP-${Math.floor(1000 + Math.random() * 9000)}`,
              },
            }
          : g
      )
    );
    appendAuditLog({
      adminId: "system-escrow",
      action: "state_transition",
      dealId: groupId,
      reason: `Buyer locked escrow payment of ₹${totalPayable.toLocaleString("en-IN")}`,
    });
  }

  function handleAdvanceState(groupId: string, nextState: DealState) {
    setGroups((prev) =>
      prev.map((g) =>
        g.groupId === groupId ? { ...g, activeDeal: { ...g.activeDeal, status: nextState } } : g
      )
    );
    appendAuditLog({
      adminId: admin.uid,
      action: "state_transition",
      dealId: groupId,
      reason: `Advanced deal status to ${nextState}`,
    });
  }

  function handleDropPendingAfterWindow(groupId: string) {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.groupId !== groupId) return g;
        return {
          ...g,
          members: g.members.filter((m) => m.agreed),
          activeDeal: { ...g.activeDeal, status: "FARMERS_LOCKED" },
        };
      })
    );
    appendAuditLog({
      adminId: admin.uid,
      action: "state_transition",
      dealId: groupId,
      reason: "12h window ended: pending farmers removed from lot, remaining lot locked.",
    });
  }

  function handleSaveVerification(groupId: string, grade: QualityGrade, notes: string) {
    setGroups((prev) =>
      prev.map((g) =>
        g.groupId === groupId
          ? {
              ...g,
              activeDeal: {
                ...g.activeDeal,
                status: "VERIFICATION",
                verifiedGrade: grade,
                verificationNotes: notes,
              },
            }
          : g
      )
    );
    appendAuditLog({
      adminId: admin.uid,
      action: "state_transition",
      dealId: groupId,
      reason: `Verification saved (Grade ${grade}): ${notes}`,
    });
  }

  function handleTriggerWarehousePayout(groupId: string, rameshVerifiedWeight: number) {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.groupId !== groupId) return g;
        return {
          ...g,
          members: g.members.map((m) => {
            const weight = m.farmerId === farmer.uid ? rameshVerifiedWeight : m.estQtyQuintal;
            return {
              ...m,
              verifiedWeightQuintal: weight,
              payoutAmount: Math.round(weight * g.activeDeal.ratePerQuintal),
              payoutStatus: m.agreed ? "PAID" : "PENDING",
            };
          }),
          activeDeal: { ...g.activeDeal, status: "FARMERS_PAID" },
        };
      })
    );
    appendAuditLog({
      adminId: admin.uid,
      action: "state_transition",
      dealId: groupId,
      reason: `Warehouse tulai recorded (${rameshVerifiedWeight} qtl for farmer) & direct bank payouts released.`,
    });
  }

  function handleUnblockFarmer(farmerId: string) {
    if (farmer.uid === farmerId) {
      setFarmer((prev) => ({ ...prev, blocked: false, blockReason: undefined }));
    }
    appendAuditLog({
      adminId: admin.uid,
      action: "unblock_farmer",
      farmerId,
      farmerName: farmer.name,
      dealId: selectedGroupId,
      reason: "Admin reviewed chat flag and unblocked farmer (false positive / typo review).",
    });
  }

  async function handleRevealFarmerPhone(farmerId: string, dealId: string) {
    const { revealFarmerPhone } = await import("@/services/demoFirestore");
    const result = await revealFarmerPhone(signedInRole, farmerId, dealId);
    if (!result.success) throw new Error(result.error.message);
    setAuditLogs((previous) => [{
      ...result.data.entry,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    }, ...previous]);
    return result.data.phone;
  }

  if (signedInRole === null) {
    return (
      <SignInScreen
        lang={lang}
        onLangChange={setLang}
        onSignIn={handleSignIn}
      />
    );
  }

  if (signedInRole === "farmer") {
    return (
      <FarmerPanel
        lang={lang}
        onLangChange={setLang}
        onSignOut={handleSignOut}
        farmer={farmer}
        onUpdateFarmer={setFarmer}
        offers={offers}
        groups={groups}
        selectedGroupId={selectedGroupId}
        onSelectGroup={setSelectedGroupId}
        onJoinGroup={handleJoinGroup}
        onCreateGroup={handleCreateGroup}
        onSendMessage={handleSendMessage}
        onToggleDealDone={handleToggleDealDone}
      />
    );
  }

  if (signedInRole === "buyer") {
    return (
      <BuyerPanel
        lang={lang}
        onLangChange={setLang}
        onSignOut={handleSignOut}
        buyer={buyer}
        onUpdateBuyer={setBuyer}
        offers={offers}
        groups={groups}
        onPublishOffer={handlePublishOffer}
        onConfirmAndPayEscrow={handleConfirmAndPayEscrow}
      />
    );
  }

  return (
    <AdminPanel
      lang={lang}
      onLangChange={setLang}
      onSignOut={handleSignOut}
      admin={admin}
      onUpdateAdmin={setAdmin}
      groups={groups}
      farmer={farmer}
      auditLogs={auditLogs}
      onAdvanceState={handleAdvanceState}
      onDropPendingAfterWindow={handleDropPendingAfterWindow}
      onSaveVerification={handleSaveVerification}
      onTriggerWarehousePayout={handleTriggerWarehousePayout}
      onUnblockFarmer={handleUnblockFarmer}
      onRevealFarmerPhone={handleRevealFarmerPhone}
    />
  );
}
