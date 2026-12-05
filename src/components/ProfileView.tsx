"use client";

import Image from "next/image";
import { useState } from "react";
import {
  Camera,
  CheckCircle2,
  FileText,
  Landmark,
  MapPin,
  Pencil,
  Phone,
  ShieldCheck,
  Sprout,
  Star,
  User,
  Users,
} from "lucide-react";
import { maskPhoneNumber } from "@/lib/dealEngine";
import { getPublicAssetPath } from "@/lib/assets";
import type {
  AdminProfile,
  BuyerProfile,
  CropId,
  DistrictName,
  FarmerProfile,
} from "@/types/molbhaav";

type ProfileViewProps =
  | {
      role: "farmer";
      profile: FarmerProfile;
      onSave: (next: FarmerProfile) => void;
    }
  | {
      role: "buyer";
      profile: BuyerProfile;
      onSave: (next: BuyerProfile) => void;
    }
  | {
      role: "admin";
      profile: AdminProfile;
      onSave: (next: AdminProfile) => void;
    };

type ProfileTab = "personal" | "role-details" | "bank" | "documents";

export function ProfileView(props: ProfileViewProps) {
  const [activeTab, setActiveTab] = useState<ProfileTab>("personal");
  const [isEditing, setIsEditing] = useState(false);
  const [savedNotice, setSavedNotice] = useState("");

  // Local editable drafts initialized from current profile
  const [farmerDraft, setFarmerDraft] = useState<FarmerProfile | null>(
    props.role === "farmer" ? props.profile : null
  );
  const [buyerDraft, setBuyerDraft] = useState<BuyerProfile | null>(
    props.role === "buyer" ? props.profile : null
  );
  const [adminDraft, setAdminDraft] = useState<AdminProfile | null>(
    props.role === "admin" ? props.profile : null
  );

  const displayName =
    props.role === "farmer"
      ? props.profile.name
      : props.role === "buyer"
      ? props.profile.contactName
      : props.profile.name;

  const roleLabel =
    props.role === "farmer"
      ? "Farmer"
      : props.role === "buyer"
      ? `Buyer · ${props.profile.company}`
      : `Admin · ${props.profile.roleTitle}`;

  const phoneValue = props.profile.phonePrivate;
  const maskedDisplay = `+91 ${maskPhoneNumber(phoneValue).replace(/\*/g, "X")}`;

  const locationDisplay =
    props.role === "farmer"
      ? `${props.profile.district}, Bihar`
      : props.profile.location;

  const ratingValue =
    props.role === "admin" ? "5.0" : props.profile.rating.toFixed(1);

  function handleSave() {
    if (props.role === "farmer" && farmerDraft) {
      props.onSave(farmerDraft);
    } else if (props.role === "buyer" && buyerDraft) {
      props.onSave(buyerDraft);
    } else if (props.role === "admin" && adminDraft) {
      props.onSave(adminDraft);
    }
    setIsEditing(false);
    setSavedNotice("Changes saved.");
  }

  function handleCancel() {
    if (props.role === "farmer") setFarmerDraft(props.profile);
    if (props.role === "buyer") setBuyerDraft(props.profile);
    if (props.role === "admin") setAdminDraft(props.profile);
    setIsEditing(false);
    setSavedNotice("");
  }

  const secondTabLabel =
    props.role === "farmer"
      ? "Farming Details"
      : props.role === "buyer"
      ? "Business Details"
      : "Admin Scope";

  const thirdTabLabel =
    props.role === "farmer"
      ? "Bank Details"
      : props.role === "buyer"
      ? "GST & Billing"
      : "Access & Security";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">My Profile</h1>
        <p className="text-sm text-stone-500">View and update your details</p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Left Profile Summary Card (Matches Reference Image) */}
        <aside className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm lg:col-span-4">
          <div className="relative h-28 w-full bg-emerald-50">
            <Image
              src={getPublicAssetPath("/bihar-hero.svg")}
              alt="Profile banner"
              fill
              className="object-cover opacity-55"
            />
          </div>

          <div className="relative px-6 pb-6 text-center">
            <div className="relative mx-auto -mt-12 flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-emerald-100 text-[#15803D] shadow-sm">
              <User className="h-10 w-10" aria-hidden="true" />
              <span
                aria-hidden="true"
                className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#15803D] text-white"
              >
                <Camera className="h-3.5 w-3.5" />
              </span>
            </div>

            <h2 className="mt-3 text-lg font-bold text-stone-900">{displayName}</h2>
            <p className="text-xs text-stone-500">{roleLabel}</p>

            <div className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-1 text-xs font-semibold text-stone-800">
              <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
              <span className="tabular-nums">{ratingValue}</span>
              <span className="text-stone-500">(12 deals)</span>
            </div>

            <div className="mt-5 space-y-3 border-t border-stone-100 pt-4 text-left text-xs text-stone-700">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2">
                  <Phone className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                  <span className="tabular-nums">{maskedDisplay}</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-[#15803D]">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  Verified
                </span>
              </div>

              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                <span>{locationDisplay}</span>
              </div>

              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
                <span>Member since Nov 2025</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Tabbed Details Card */}
        <section className="rounded-2xl border border-stone-200 bg-white shadow-sm lg:col-span-8">
          {/* Tabs Header */}
          <div className="flex flex-wrap gap-5 border-b border-stone-200 px-6 pt-4">
            {[
              { id: "personal" as const, label: "Personal Details", icon: User },
              { id: "role-details" as const, label: secondTabLabel, icon: Sprout },
              { id: "bank" as const, label: thirdTabLabel, icon: Landmark },
              { id: "documents" as const, label: "Documents", icon: FileText },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 border-b-2 pb-3 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? "border-[#15803D] text-[#15803D]"
                      : "border-transparent text-stone-500 hover:text-stone-900"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-6">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-base font-bold text-stone-900">
                {activeTab === "personal"
                  ? "Personal Details"
                  : activeTab === "role-details"
                  ? secondTabLabel
                  : activeTab === "bank"
                  ? thirdTabLabel
                  : "Documents"}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsEditing((prev) => !prev);
                  setSavedNotice("");
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-[#15803D] hover:bg-emerald-100"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                {isEditing ? "Editing" : "Edit"}
              </button>
            </div>

            {/* TAB 1: PERSONAL DETAILS */}
            {activeTab === "personal" && props.role === "farmer" && farmerDraft && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="prof-fname" className="block text-xs font-semibold text-stone-600">
                    Full Name *
                  </label>
                  <input
                    id="prof-fname"
                    type="text"
                    disabled={!isEditing}
                    value={farmerDraft.name}
                    onChange={(e) => setFarmerDraft({ ...farmerDraft, name: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm disabled:bg-stone-50"
                  />
                </div>
                <div>
                  <label htmlFor="prof-fphone" className="block text-xs font-semibold text-stone-600">
                    Mobile Number
                  </label>
                  <div className="mt-1 flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-sm">
                    <span className="tabular-nums text-stone-700">{maskedDisplay}</span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D]">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Verified
                    </span>
                  </div>
                </div>
                <div>
                  <label htmlFor="prof-fdistrict" className="block text-xs font-semibold text-stone-600">
                    District *
                  </label>
                  <select
                    id="prof-fdistrict"
                    disabled={!isEditing}
                    value={farmerDraft.district}
                    onChange={(e) =>
                      setFarmerDraft({ ...farmerDraft, district: e.target.value as DistrictName })
                    }
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm disabled:bg-stone-50"
                  >
                    {["Darbhanga", "Purnia", "Katihar", "Muzaffarpur", "Madhubani", "Saharsa"].map(
                      (d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      )
                    )}
                  </select>
                </div>
                <div>
                  <label htmlFor="prof-fvillage" className="block text-xs font-semibold text-stone-600">
                    Village *
                  </label>
                  <input
                    id="prof-fvillage"
                    type="text"
                    disabled={!isEditing}
                    value={farmerDraft.village}
                    onChange={(e) => setFarmerDraft({ ...farmerDraft, village: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm disabled:bg-stone-50"
                  />
                </div>
                <div>
                  <label htmlFor="prof-fage" className="block text-xs font-semibold text-stone-600">
                    Age
                  </label>
                  <input
                    id="prof-fage"
                    type="number"
                    disabled={!isEditing}
                    value={farmerDraft.age}
                    onChange={(e) =>
                      setFarmerDraft({ ...farmerDraft, age: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm tabular-nums disabled:bg-stone-50"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="prof-faddr" className="block text-xs font-semibold text-stone-600">
                    Address (Optional)
                  </label>
                  <textarea
                    id="prof-faddr"
                    rows={2}
                    disabled={!isEditing}
                    value={
                      farmerDraft.address ??
                      `${farmerDraft.village}, ${farmerDraft.district}, Bihar - 846001`
                    }
                    onChange={(e) => setFarmerDraft({ ...farmerDraft, address: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm disabled:bg-stone-50"
                  />
                </div>
              </div>
            )}

            {activeTab === "personal" && props.role === "buyer" && buyerDraft && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="prof-bname" className="block text-xs font-semibold text-stone-600">
                    Contact Name *
                  </label>
                  <input
                    id="prof-bname"
                    type="text"
                    disabled={!isEditing}
                    value={buyerDraft.contactName}
                    onChange={(e) => setBuyerDraft({ ...buyerDraft, contactName: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm disabled:bg-stone-50"
                  />
                </div>
                <div>
                  <label htmlFor="prof-bcomp" className="block text-xs font-semibold text-stone-600">
                    Company Name *
                  </label>
                  <input
                    id="prof-bcomp"
                    type="text"
                    disabled={!isEditing}
                    value={buyerDraft.company}
                    onChange={(e) => setBuyerDraft({ ...buyerDraft, company: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm disabled:bg-stone-50"
                  />
                </div>
                <div>
                  <label htmlFor="prof-bloc" className="block text-xs font-semibold text-stone-600">
                    Location *
                  </label>
                  <input
                    id="prof-bloc"
                    type="text"
                    disabled={!isEditing}
                    value={buyerDraft.location}
                    onChange={(e) => setBuyerDraft({ ...buyerDraft, location: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm disabled:bg-stone-50"
                  />
                </div>
                <div>
                  <label htmlFor="prof-bage" className="block text-xs font-semibold text-stone-600">
                    Age
                  </label>
                  <input
                    id="prof-bage"
                    type="number"
                    disabled={!isEditing}
                    value={buyerDraft.age}
                    onChange={(e) => setBuyerDraft({ ...buyerDraft, age: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm tabular-nums disabled:bg-stone-50"
                  />
                </div>
              </div>
            )}

            {activeTab === "personal" && props.role === "admin" && adminDraft && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="prof-aname" className="block text-xs font-semibold text-stone-600">
                    Admin Name *
                  </label>
                  <input
                    id="prof-aname"
                    type="text"
                    disabled={!isEditing}
                    value={adminDraft.name}
                    onChange={(e) => setAdminDraft({ ...adminDraft, name: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm disabled:bg-stone-50"
                  />
                </div>
                <div>
                  <label htmlFor="prof-arole" className="block text-xs font-semibold text-stone-600">
                    Role Title
                  </label>
                  <input
                    id="prof-arole"
                    type="text"
                    disabled={!isEditing}
                    value={adminDraft.roleTitle}
                    onChange={(e) => setAdminDraft({ ...adminDraft, roleTitle: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm disabled:bg-stone-50"
                  />
                </div>
                <div>
                  <label htmlFor="prof-aloc" className="block text-xs font-semibold text-stone-600">
                    Base Location
                  </label>
                  <input
                    id="prof-aloc"
                    type="text"
                    disabled={!isEditing}
                    value={adminDraft.location}
                    onChange={(e) => setAdminDraft({ ...adminDraft, location: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm disabled:bg-stone-50"
                  />
                </div>
                <div>
                  <label htmlFor="prof-adept" className="block text-xs font-semibold text-stone-600">
                    Department
                  </label>
                  <input
                    id="prof-adept"
                    type="text"
                    disabled={!isEditing}
                    value={adminDraft.department}
                    onChange={(e) => setAdminDraft({ ...adminDraft, department: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm disabled:bg-stone-50"
                  />
                </div>
              </div>
            )}

            {/* TAB 2: ROLE SPECIFIC */}
            {activeTab === "role-details" && props.role === "farmer" && farmerDraft && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="prof-fcrop" className="block text-xs font-semibold text-stone-600">
                    Primary Crop
                  </label>
                  <select
                    id="prof-fcrop"
                    disabled={!isEditing}
                    value={farmerDraft.cropId}
                    onChange={(e) =>
                      setFarmerDraft({ ...farmerDraft, cropId: e.target.value as CropId })
                    }
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm disabled:bg-stone-50"
                  >
                    <option value="makhana">Makhana</option>
                    <option value="makka">Makka (Maize)</option>
                    <option value="litchi">Shahi Litchi</option>
                    <option value="banana">Banana</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="prof-fqty" className="block text-xs font-semibold text-stone-600">
                    Approx Quantity (Quintal)
                  </label>
                  <input
                    id="prof-fqty"
                    type="number"
                    disabled={!isEditing}
                    value={farmerDraft.approxQtyQuintal}
                    onChange={(e) =>
                      setFarmerDraft({
                        ...farmerDraft,
                        approxQtyQuintal: Number(e.target.value),
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm tabular-nums disabled:bg-stone-50"
                  />
                </div>
              </div>
            )}

            {activeTab === "role-details" && props.role === "buyer" && buyerDraft && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="prof-bgst" className="block text-xs font-semibold text-stone-600">
                    GSTIN
                  </label>
                  <input
                    id="prof-bgst"
                    type="text"
                    disabled={!isEditing}
                    value={buyerDraft.gst}
                    onChange={(e) => setBuyerDraft({ ...buyerDraft, gst: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm font-mono uppercase disabled:bg-stone-50"
                  />
                </div>
                <div>
                  <p className="text-xs font-semibold text-stone-600">KYC Status</p>
                  <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D]">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    Verified Corporate Buyer
                  </p>
                </div>
              </div>
            )}

            {activeTab === "role-details" && props.role === "admin" && adminDraft && (
              <div className="rounded-xl bg-stone-50 p-4 text-sm text-stone-700 space-y-1.5">
                <p className="font-semibold text-stone-900">{adminDraft.department}</p>
                <p className="text-xs">
                  Permissions: 90% Deal Lock, Need-to-Know Click-to-Call (Audit Logged), Quality
                  Verification, Escrow & Warehouse Payout Release.
                </p>
              </div>
            )}

            {/* TAB 3: BANK / BILLING / SECURITY */}
            {activeTab === "bank" && props.role === "farmer" && farmerDraft && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="prof-fbank" className="block text-xs font-semibold text-stone-600">
                    Bank Account (Last 4 Digits)
                  </label>
                  <input
                    id="prof-fbank"
                    type="text"
                    maxLength={4}
                    disabled={!isEditing}
                    value={farmerDraft.bankAccountLast4}
                    onChange={(e) =>
                      setFarmerDraft({ ...farmerDraft, bankAccountLast4: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm tabular-nums disabled:bg-stone-50"
                  />
                </div>
                <div>
                  <label htmlFor="prof-fifsc" className="block text-xs font-semibold text-stone-600">
                    IFSC Code
                  </label>
                  <input
                    id="prof-fifsc"
                    type="text"
                    disabled={!isEditing}
                    value={farmerDraft.ifsc}
                    onChange={(e) => setFarmerDraft({ ...farmerDraft, ifsc: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm uppercase disabled:bg-stone-50"
                  />
                </div>
              </div>
            )}

            {activeTab === "bank" && props.role !== "farmer" && (
              <div className="rounded-xl bg-stone-50 p-4 text-sm text-stone-700">
                {props.role === "buyer"
                  ? "Escrow settlement & GST invoicing enabled for verified corporate buyers (2.5% transparent fee)."
                  : "DPDP audit logging & role-based phone access control active."}
              </div>
            )}

            {/* TAB 4: DOCUMENTS */}
            {activeTab === "documents" && (
              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-4 py-3">
                  <span className="font-medium text-stone-800">
                    {props.role === "buyer" ? "GST Certificate & Trade KYC" : "Phone OTP & Identity"}
                  </span>
                  <span className="text-xs font-semibold text-[#15803D]">Verified</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-4 py-3">
                  <span className="font-medium text-stone-800">DPDP Privacy Consent</span>
                  <span className="text-xs font-semibold text-[#15803D]">Accepted</span>
                </div>
              </div>
            )}

            {/* Footer Save / Cancel Buttons */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
              <p className="text-xs font-semibold text-[#15803D]">{savedNotice}</p>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="rounded-xl bg-[#15803D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#166534]"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
