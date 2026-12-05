"use client";

import { useState } from "react";
import { CreditCard, Home, Package, Sprout, TrendingUp, User, Users } from "lucide-react";
import { AppShell, type NavItem } from "@/components/AppShell";
import { FarmerDealsScreen } from "@/components/farmer/FarmerDealsScreen";
import { FarmerGroupsScreen } from "@/components/farmer/FarmerGroupsScreen";
import { FarmerHomeScreen } from "@/components/farmer/FarmerHomeScreen";
import { FarmerPaymentsScreen } from "@/components/farmer/FarmerPaymentsScreen";
import { FarmerRatesScreen } from "@/components/farmer/FarmerRatesScreen";
import { FarmerSchemesScreen } from "@/components/farmer/FarmerSchemesScreen";
import { ProfileView } from "@/components/ProfileView";
import { t } from "@/lib/i18n";
import type {
  BuyOffer,
  CropId,
  DistrictName,
  FarmerProfile,
  LanguageMode,
  MoistureType,
  SellingGroup,
} from "@/types/molbhaav";

interface FarmerPanelProps {
  lang: LanguageMode;
  onLangChange: (lang: LanguageMode) => void;
  onSignOut: () => void;
  farmer: FarmerProfile;
  onUpdateFarmer: (next: FarmerProfile) => void;
  offers: BuyOffer[];
  groups: SellingGroup[];
  selectedGroupId: string;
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

type FarmerScreen = "home" | "rates" | "groups" | "deals" | "payments" | "schemes" | "profile";

export function FarmerPanel({
  lang,
  onLangChange,
  onSignOut,
  farmer,
  onUpdateFarmer,
  offers,
  groups,
  selectedGroupId,
  onSelectGroup,
  onJoinGroup,
  onCreateGroup,
  onSendMessage,
  onToggleDealDone,
}: FarmerPanelProps) {
  const [screen, setScreen] = useState<FarmerScreen>("home");

  const navItems: NavItem[] = [
    { id: "home", label: t(lang, { hi: "होम", en: "Home", hinglish: "Home" }), icon: Home },
    {
      id: "rates",
      label: t(lang, { hi: "बाज़ार भाव", en: "Market Rates", hinglish: "Market Rates" }),
      icon: TrendingUp,
    },
    {
      id: "groups",
      label: t(lang, { hi: "मेरे ग्रुप", en: "My Groups", hinglish: "My Groups" }),
      icon: Users,
    },
    {
      id: "deals",
      label: t(lang, { hi: "मेरी डील", en: "My Deals", hinglish: "My Deals" }),
      icon: Package,
    },
    {
      id: "payments",
      label: t(lang, { hi: "पेमेंट", en: "Payments", hinglish: "Payments" }),
      icon: CreditCard,
    },
    {
      id: "schemes",
      label: t(lang, { hi: "योजनाएं", en: "Schemes", hinglish: "Schemes" }),
      icon: Sprout,
    },
    {
      id: "profile",
      label: t(lang, { hi: "प्रोफ़ाइल", en: "Profile", hinglish: "Profile" }),
      icon: User,
    },
  ];

  const selectedGroup = groups.find((g) => g.groupId === selectedGroupId) ?? groups[0];
  const myMember = selectedGroup.members.find((m) => m.farmerId === farmer.uid);
  const deal = selectedGroup.activeDeal;
  const expectedGross = (myMember?.estQtyQuintal ?? farmer.approxQtyQuintal) * deal.ratePerQuintal;
  const expectedTransport =
    (myMember?.estQtyQuintal ?? farmer.approxQtyQuintal) * deal.sharedGaadiCostPerQuintal;
  const displayPayout = myMember?.payoutAmount ?? expectedGross;

  return (
    <AppShell
      role="farmer"
      userName={farmer.name}
      locationLabel={`${farmer.district}, Bihar`}
      lang={lang}
      onLangChange={onLangChange}
      navItems={navItems}
      activeScreen={screen}
      onSelectScreen={(id) => setScreen(id as FarmerScreen)}
      alertCount={farmer.blocked ? 1 : 0}
      onSignOut={onSignOut}
    >
      {screen === "home" && (
        <FarmerHomeScreen
          lang={lang}
          offers={offers}
          groups={groups}
          onNavigateRates={() => setScreen("rates")}
          onNavigateGroups={(groupId) => {
            if (groupId) onSelectGroup(groupId);
            setScreen("groups");
          }}
        />
      )}

      {screen === "rates" && <FarmerRatesScreen lang={lang} offers={offers} />}

      {screen === "groups" && (
        <FarmerGroupsScreen
          lang={lang}
          farmer={farmer}
          groups={groups}
          selectedGroup={selectedGroup}
          onSelectGroup={onSelectGroup}
          onJoinGroup={onJoinGroup}
          onCreateGroup={onCreateGroup}
          onSendMessage={onSendMessage}
          onToggleDealDone={onToggleDealDone}
        />
      )}

      {screen === "deals" && <FarmerDealsScreen lang={lang} deal={deal} />}

      {screen === "payments" && (
        <FarmerPaymentsScreen
          lang={lang}
          farmer={farmer}
          myMember={myMember}
          displayPayout={displayPayout}
          expectedGross={expectedGross}
          expectedTransport={expectedTransport}
        />
      )}

      {screen === "schemes" && <FarmerSchemesScreen lang={lang} />}

      {screen === "profile" && (
        <ProfileView role="farmer" profile={farmer} onSave={onUpdateFarmer} />
      )}
    </AppShell>
  );
}
