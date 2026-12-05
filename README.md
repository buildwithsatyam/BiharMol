# BiharMol — Bihar Kisan Group-Selling Platform

> **"Kisan akela bechta hai isliye kam daam pata hai. BiharMol use group ki taqat, bade buyer ka sahi rate, verified quality aur safe payment deta hai. Kisan se hum kuch nahi lete."**

## Problem Statement Alignment

Bihar's marginal farmers (91%+ holdings under 1 hectare, selling 20–30 quintals) sell non-MSP crops (**Makhana, Makka, Shahi Litchi, Banana**) individually to local traders without visibility into large buyer rates or sufficient volume to negotiate directly.

BiharMol solves this end-to-end across **3 Role Panels** with **Hindi / English / Hinglish** support:

1. **Role-Based Sign-In (`I'm a Farmer` / `I'm a Buyer` / `As an Admin` in footer)**:
   - User-entered onboarding fields (Name, Age, District/Location, Phone + OTP verification, Company/GSTIN for Buyer).
2. **Farmer Panel (`Home`, `Market Rates`, `My Groups`, `My Deals`, `Payments`, `Schemes`, `Profile`)**:
   - **Home**: Bihar showcase banner, crop-wise best rates (**Makhana** & **Makka**), active groups, and tabbed `Buyer Offers` / `Nearby Groups`.
   - **Market Rates**: Crop filter pills with verified source & quote date.
   - **My Groups**: `1 Crop + 1 District` group discovery/creation, `Deal Done` voting, and **safe group chat with phone-number auto-block** (Regex + Gemini AI backup).
   - **My Deals & Payments**: PACS/FPO warehouse delivery within 15–20 km with Google Maps route, shared gaadi hisaab, and **₹0 farmer fee** direct bank payout.
   - **Schemes & Profile**: `PM-KISAN`, `Farmer Registry`, `PMFBY`, and a tabbed editable Profile.
3. **Buyer Panel (`Overview`, `Set Rate`, `Ready Lots & Escrow`, `Pickup & Invoices`, `Profile`)**:
   - Publish buying rates, view transparent **2.5% buyer-side fee** breakdown, confirm demo escrow, and access Gate Pass & GST invoice details.
4. **Admin Panel (`Dashboard & Alerts`, `Calls & Verification`, `Escrow & Payouts`, `Safety & Audit Log`, `Profile`)**:
   - 90% threshold alerts & 12-hour window cutoff, need-to-know click-to-call with **`admin_audit_log`**, field verification (Grade A/B), warehouse tulai payout release, and chat safety unblock/review.

## Architecture

```mermaid
flowchart LR
  SignIn["Role Sign-In (Farmer / Buyer / Admin)"] --> Panels["Next.js App Router Panels (AppShell + Sidebar Screens)"]
  Panels --> API["Validated API Routes (Zod + Rate Limit)"]
  API --> Gemini["@google/genai (gemini-2.5-flash + responseSchema)"]
  API --> Regex["Regex Phone Guard (src/lib/phoneDetector.ts)"]
  Panels --> Engine["Deal State & 90% Rule Engine (src/lib/dealEngine.ts)"]
```

## Google Services Integration

- **`@google/genai` (`gemini-2.5-flash`)** with `systemInstruction`, `responseMimeType: "application/json"`, `responseSchema`, `<user_input>` XML prompt-injection delimiters, and TTL caching ([src/services/geminiService.ts](src/services/geminiService.ts)).
- **Google Maps**: Direct warehouse navigation links for PACS/FPO collection hubs.

## Setup & Verification

```bash
npm install
cp .env.example .env.local   # Add your GEMINI_API_KEY (server-side only)
npm run dev                  # Start on http://localhost:3000
npm run typecheck            # Strict TypeScript check
npm run lint                 # ESLint check
npm test                     # Vitest unit & API integration tests
npm run build                # Production Next.js build
```
