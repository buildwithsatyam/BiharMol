"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Store,
  Tractor,
  UserCog,
} from "lucide-react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { DemoRoleSwitcher } from "@/components/DemoRoleSwitcher";
import { getPublicAssetPath } from "@/lib/assets";
import { t, UI_COPY } from "@/lib/i18n";
import type { DistrictName, LanguageMode, UserRole } from "@/types/molbhaav";

export interface FarmerSignInPayload {
  name: string;
  phone: string;
  age: number;
  district: DistrictName;
  village: string;
}

export interface BuyerSignInPayload {
  contactName: string;
  age: number;
  company: string;
  phone: string;
  location: string;
  gst: string;
}

export interface AdminSignInPayload {
  name: string;
  phone: string;
}

interface SignInScreenProps {
  lang: LanguageMode;
  onLangChange: (lang: LanguageMode) => void;
  onSignIn: (
    role: UserRole,
    payload?: {
      farmer?: FarmerSignInPayload;
      buyer?: BuyerSignInPayload;
      admin?: AdminSignInPayload;
    }
  ) => void;
}

export function SignInScreen({ lang, onLangChange, onSignIn }: SignInScreenProps) {
  const [selectedRole, setSelectedRole] = useState<"farmer" | "buyer">("farmer");

  // Farmer fields — empty by default so user fills them in
  const [farmerName, setFarmerName] = useState("");
  const [farmerPhone, setFarmerPhone] = useState("");
  const [farmerAge, setFarmerAge] = useState("");
  const [farmerDistrict, setFarmerDistrict] = useState<DistrictName>("Darbhanga");
  const [farmerVillage, setFarmerVillage] = useState("");
  const [farmerOtpSent, setFarmerOtpSent] = useState(false);
  const [farmerOtp, setFarmerOtp] = useState("");

  // Buyer fields — empty by default so user fills them in
  const [buyerContactName, setBuyerContactName] = useState("");
  const [buyerCompany, setBuyerCompany] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [buyerAge, setBuyerAge] = useState("");
  const [buyerLocation, setBuyerLocation] = useState("");
  const [buyerGst, setBuyerGst] = useState("");
  const [buyerOtpSent, setBuyerOtpSent] = useState(false);
  const [buyerOtp, setBuyerOtp] = useState("");

  // Admin footer sign-in
  const [showAdminSignIn, setShowAdminSignIn] = useState(false);
  const [adminName, setAdminName] = useState("");
  const [adminPhone, setAdminPhone] = useState("");
  const [adminPin, setAdminPin] = useState("");

  function handleFarmerSubmit(e: FormEvent) {
    e.preventDefault();
    if (!farmerOtpSent) {
      setFarmerOtpSent(true);
      return;
    }
    onSignIn("farmer", {
      farmer: {
        name: farmerName.trim() || "Kisan User",
        phone: farmerPhone.trim() || "9800000000",
        age: Number(farmerAge) || 35,
        district: farmerDistrict,
        village: farmerVillage.trim() || "Bihar",
      },
    });
  }

  function handleBuyerSubmit(e: FormEvent) {
    e.preventDefault();
    if (!buyerOtpSent) {
      setBuyerOtpSent(true);
      return;
    }
    onSignIn("buyer", {
      buyer: {
        contactName: buyerContactName.trim() || "Buyer User",
        age: Number(buyerAge) || 35,
        company: buyerCompany.trim() || "Agri Buyer",
        phone: buyerPhone.trim() || "9800000000",
        location: buyerLocation.trim() || "Bihar",
        gst: buyerGst.trim() || "10AABCS1429B1Z5",
      },
    });
  }

  function handleAdminSubmit(e: FormEvent) {
    e.preventDefault();
    onSignIn("admin", {
      admin: {
        name: adminName.trim() || "Admin Team",
        phone: adminPhone.trim() || "9900000000",
      },
    });
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAF9] text-stone-900">
      {/* Top Bar */}
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <Image
              src={getPublicAssetPath("/biharmol-logo.webp")}
              alt="BiharMol"
              width={44}
              height={44}
              className="h-11 w-11 rounded-xl object-contain"
              priority
            />
            <div>
              <span className="text-lg font-bold tracking-tight text-[#14532D]">BiharMol</span>
              <p className="text-xs text-stone-500">{t(lang, UI_COPY.tagline)}</p>
            </div>
          </div>

          <LanguageSwitcher lang={lang} onChange={onLangChange} />
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-8 sm:px-6">
        <div className="mb-4 self-end"><DemoRoleSwitcher /></div>
        <div className="grid items-stretch gap-6 lg:grid-cols-12">
          {/* Left Visual Showcase Card */}
          <section className="flex flex-col justify-between overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm lg:col-span-5">
            <div className="relative h-52 w-full sm:h-60">
              <Image
                src={getPublicAssetPath("/bihar-hero.svg")}
                alt="Bihar green agricultural fields and heritage stupa"
                fill
                className="object-cover"
                priority
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-stone-900 sm:text-3xl">
                  {t(lang, UI_COPY.heroTitleA)}{" "}
                  <span className="text-[#15803D]">{t(lang, UI_COPY.heroTitleB)}</span>
                </h1>
                <p className="mt-2 text-sm text-stone-600">{t(lang, UI_COPY.heroSub)}</p>
              </div>

              <div className="mt-5 space-y-2 border-t border-stone-100 pt-4 text-xs text-stone-700">
                <p className="flex items-center gap-2 font-semibold text-[#15803D]">
                  <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ₹0 Farmer Fee · Direct Bank Payout
                </p>
                <p className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#15803D]" aria-hidden="true" />
                  PACS / FPO Verified Quality & Weight
                </p>
                <p className="flex items-center gap-2">
                  <Lock className="h-4 w-4 shrink-0 text-stone-500" aria-hidden="true" />
                  Phone privacy protected (DPDP compliant)
                </p>
              </div>
            </div>
          </section>

          {/* Right Role-Based Sign-In Card ("I'm a Farmer" / "I'm a Buyer") */}
          <section
            aria-labelledby="role-signin-heading"
            className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm lg:col-span-7"
          >
            <h2 id="role-signin-heading" className="text-xl font-bold text-stone-900">
              {t(lang, UI_COPY.signInTitle)}
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              {t(lang, {
                hi: "चुनें कि आप कौन हैं:",
                en: "Select your role to continue:",
                hinglish: "Chunein ki aap kaun hain:",
              })}
            </p>

            {/* Role Picker: I'm a Farmer | I'm a Buyer */}
            <div className="mt-4 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account role">
              <button
                type="button"
                role="radio"
                aria-checked={selectedRole === "farmer"}
                onClick={() => setSelectedRole("farmer")}
                className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
                  selectedRole === "farmer"
                    ? "border-[#15803D] bg-[#DCFCE7]/60 text-[#14532D]"
                    : "border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
                }`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#15803D] shadow-sm">
                  <Tractor className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-bold">
                    {t(lang, { hi: "मैं किसान हूँ", en: "I'm a Farmer", hinglish: "I'm a Farmer" })}
                  </p>
                  <p className="text-[11px] text-stone-600">Sell crop in group</p>
                </div>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={selectedRole === "buyer"}
                onClick={() => setSelectedRole("buyer")}
                className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] ${
                  selectedRole === "buyer"
                    ? "border-[#15803D] bg-[#DCFCE7]/60 text-[#14532D]"
                    : "border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
                }`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-amber-700 shadow-sm">
                  <Store className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-bold">
                    {t(lang, { hi: "मैं खरीदार हूँ", en: "I'm a Buyer", hinglish: "I'm a Buyer" })}
                  </p>
                  <p className="text-[11px] text-stone-600">Buy verified lots</p>
                </div>
              </button>
            </div>

            {/* Farmer Form */}
            {selectedRole === "farmer" ? (
              <form onSubmit={handleFarmerSubmit} className="mt-5 space-y-3.5">
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label htmlFor="sf-name" className="block text-xs font-semibold text-stone-700">
                      Full Name *
                    </label>
                    <input
                      id="sf-name"
                      type="text"
                      required
                      value={farmerName}
                      onChange={(e) => setFarmerName(e.target.value)}
                      placeholder="Enter your full name"
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                    />
                  </div>
                  <div>
                    <label htmlFor="sf-age" className="block text-xs font-semibold text-stone-700">
                      Age *
                    </label>
                    <input
                      id="sf-age"
                      type="number"
                      min={18}
                      max={100}
                      required
                      value={farmerAge}
                      onChange={(e) => setFarmerAge(e.target.value)}
                      placeholder="e.g. 38"
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="sf-district"
                      className="block text-xs font-semibold text-stone-700"
                    >
                      District *
                    </label>
                    <select
                      id="sf-district"
                      value={farmerDistrict}
                      onChange={(e) => setFarmerDistrict(e.target.value as DistrictName)}
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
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
                    <label
                      htmlFor="sf-village"
                      className="block text-xs font-semibold text-stone-700"
                    >
                      Village / Location *
                    </label>
                    <input
                      id="sf-village"
                      type="text"
                      required
                      value={farmerVillage}
                      onChange={(e) => setFarmerVillage(e.target.value)}
                      placeholder="Enter your village"
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="signin-farmer-phone"
                    className="block text-xs font-semibold text-stone-700"
                  >
                    Phone Number (OTP Verification) *
                  </label>
                  <input
                    id="signin-farmer-phone"
                    type="tel"
                    required
                    value={farmerPhone}
                    onChange={(e) => setFarmerPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                  />
                </div>

                {farmerOtpSent && (
                  <div>
                    <label
                      htmlFor="signin-farmer-otp"
                      className="block text-xs font-semibold text-stone-700"
                    >
                      Enter Dummy OTP (use 1234) *
                    </label>
                    <input
                      id="signin-farmer-otp"
                      type="text"
                      required
                      value={farmerOtp}
                      onChange={(e) => setFarmerOtp(e.target.value)}
                      placeholder="1234"
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#15803D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#166534] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2"
                >
                  <span>{farmerOtpSent ? "Verify OTP & Sign In as Farmer" : "Send OTP"}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            ) : (
              /* Buyer Form */
              <form onSubmit={handleBuyerSubmit} className="mt-5 space-y-3.5">
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label htmlFor="sb-name" className="block text-xs font-semibold text-stone-700">
                      Your Name *
                    </label>
                    <input
                      id="sb-name"
                      type="text"
                      required
                      value={buyerContactName}
                      onChange={(e) => setBuyerContactName(e.target.value)}
                      placeholder="Enter your name"
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                    />
                  </div>
                  <div>
                    <label htmlFor="sb-age" className="block text-xs font-semibold text-stone-700">
                      Age *
                    </label>
                    <input
                      id="sb-age"
                      type="number"
                      min={18}
                      max={100}
                      required
                      value={buyerAge}
                      onChange={(e) => setBuyerAge(e.target.value)}
                      placeholder="e.g. 42"
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="sb-company"
                      className="block text-xs font-semibold text-stone-700"
                    >
                      Company / Business Name *
                    </label>
                    <input
                      id="sb-company"
                      type="text"
                      required
                      value={buyerCompany}
                      onChange={(e) => setBuyerCompany(e.target.value)}
                      placeholder="Enter company name"
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="sb-location"
                      className="block text-xs font-semibold text-stone-700"
                    >
                      Location *
                    </label>
                    <input
                      id="sb-location"
                      type="text"
                      required
                      value={buyerLocation}
                      onChange={(e) => setBuyerLocation(e.target.value)}
                      placeholder="City / Hub"
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="signin-buyer-phone"
                      className="block text-xs font-semibold text-stone-700"
                    >
                      Phone Number (OTP Verification) *
                    </label>
                    <input
                      id="signin-buyer-phone"
                      type="tel"
                      required
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="signin-buyer-gst"
                      className="block text-xs font-semibold text-stone-700"
                    >
                      GSTIN *
                    </label>
                    <input
                      id="signin-buyer-gst"
                      type="text"
                      required
                      value={buyerGst}
                      onChange={(e) => setBuyerGst(e.target.value)}
                      placeholder="15-character GSTIN"
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm font-mono uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                    />
                  </div>
                </div>

                {buyerOtpSent && (
                  <div>
                    <label
                      htmlFor="signin-buyer-otp"
                      className="block text-xs font-semibold text-stone-700"
                    >
                      Enter Dummy OTP (use 1234) *
                    </label>
                    <input
                      id="signin-buyer-otp"
                      type="text"
                      required
                      value={buyerOtp}
                      onChange={(e) => setBuyerOtp(e.target.value)}
                      placeholder="1234"
                      className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2 text-sm tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
                >
                  <span>{buyerOtpSent ? "Verify OTP & Sign In as Buyer" : "Send OTP"}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            )}
          </section>
        </div>

        {/* Optional Admin Sign-In Box */}
        {showAdminSignIn && (
          <section
            aria-label="Admin Sign In"
            className="mx-auto mt-6 w-full max-w-lg rounded-2xl border border-stone-300 bg-white p-5 shadow-sm"
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserCog className="h-5 w-5 text-[#15803D]" aria-hidden="true" />
                <h3 className="font-bold text-stone-900">Admin Sign In</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAdminSignIn(false)}
                className="text-xs font-semibold text-stone-500 hover:text-stone-800"
              >
                Close
              </button>
            </div>
            <form onSubmit={handleAdminSubmit} className="grid gap-3 sm:grid-cols-3">
              <input
                type="text"
                required
                aria-label="Admin name"
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
                placeholder="Admin Name"
                className="rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
              <input
                type="tel"
                required
                aria-label="Admin phone"
                value={adminPhone}
                onChange={(e) => setAdminPhone(e.target.value)}
                placeholder="Phone Number"
                className="rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
              <div className="flex gap-2">
                <input
                  type="password"
                  required
                  aria-label="Admin PIN"
                  value={adminPin}
                  onChange={(e) => setAdminPin(e.target.value)}
                  placeholder="PIN (1234)"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-xl bg-[#15803D] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#166534]"
                >
                  Enter
                </button>
              </div>
            </form>
          </section>
        )}
      </main>

      {/* Footer with "As an Admin" */}
      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-stone-600 sm:px-6">
          <p>BiharMol · Bihar Agri-Tech Group Selling Platform</p>
          <button
            type="button"
            onClick={() => setShowAdminSignIn((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 font-semibold text-stone-800 hover:border-[#15803D] hover:text-[#15803D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D]"
          >
            <UserCog className="h-3.5 w-3.5" aria-hidden="true" />
            {t(lang, UI_COPY.adminFooterLink)}
          </button>
        </div>
      </footer>
    </div>
  );
}
