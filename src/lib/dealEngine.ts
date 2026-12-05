import type {
  BuyerFeeBreakdown,
  DealAgreementMetrics,
  DealState,
  GroupMember,
} from "@/types/molbhaav";

export const DEAL_STATE_ORDER: DealState[] = [
  "GROUP_OPEN",
  "RATE_DISCUSSION",
  "90%_AGREED",
  "12H_WINDOW",
  "FARMERS_LOCKED",
  "ADMIN_CALLS",
  "VERIFICATION",
  "BUYER_CONFIRMED",
  "BUYER_PAID",
  "FARMERS_DELIVERING",
  "WEIGHED_AT_WAREHOUSE",
  "FARMERS_PAID",
  "BUYER_PICKUP",
  "CLOSED",
];

export const DEAL_STATE_LABELS: Record<DealState, { en: string; hi: string }> = {
  GROUP_OPEN: { en: "Group Open", hi: "Group Khula Hai" },
  RATE_DISCUSSION: { en: "Rate Discussion", hi: "Rate Par Baat" },
  "90%_AGREED": { en: "90%+ Agreed (Admin Notified)", hi: "90%+ Taiyar (Admin Ko Khabar)" },
  "12H_WINDOW": { en: "12-Hour Final Window", hi: "12 Ghante Ka Samay" },
  FARMERS_LOCKED: { en: "Farmers Locked", hi: "Kisan Lot Lock" },
  ADMIN_CALLS: { en: "Admin Confirmation Calls", hi: "Admin Call Confirmation" },
  VERIFICATION: { en: "Field Quality & Weight Check", hi: "Gaon Mein Quality Check" },
  BUYER_CONFIRMED: { en: "Buyer Confirmed Deal", hi: "Buyer Ne Deal Pakki Ki" },
  BUYER_PAID: { en: "Buyer Paid (Escrow)", hi: "Buyer Ka Paisa Escrow Mein" },
  FARMERS_DELIVERING: { en: "Delivering to Warehouse", hi: "Kisan Warehouse La Rahe Hain" },
  WEIGHED_AT_WAREHOUSE: { en: "Weighed at Warehouse", hi: "Warehouse Mein Tulai Ho Gayi" },
  FARMERS_PAID: { en: "Farmers Paid Directly", hi: "Kisanon Ke Bank Mein Paisa Gaya" },
  BUYER_PICKUP: { en: "Buyer Pickup (Gate Pass)", hi: "Buyer Maal Utha Raha Hai" },
  CLOSED: { en: "Deal Closed", hi: "Deal Poori Hui" },
};

/**
 * Calculates both farmer count % and weight % for the 90% threshold rule.
 * Both >= 90% are required so one large farmer opting out cannot silently pass.
 */
export function computeDealAgreementMetrics(
  members: GroupMember[],
  buyerMinQty: number
): DealAgreementMetrics {
  const totalMembers = members.length;
  const agreedList = members.filter((m) => m.agreed);
  const agreedMembers = agreedList.length;

  const totalWeightQuintal = members.reduce((sum, m) => sum + m.estQtyQuintal, 0);
  const agreedWeightQuintal = agreedList.reduce((sum, m) => sum + m.estQtyQuintal, 0);

  const farmerAgreementPct =
    totalMembers === 0 ? 0 : Math.round((agreedMembers / totalMembers) * 100);
  const weightAgreementPct =
    totalWeightQuintal === 0 ? 0 : Math.round((agreedWeightQuintal / totalWeightQuintal) * 100);

  const meets90Rule = farmerAgreementPct >= 90 && weightAgreementPct >= 90;
  const meetsBuyerMinimum = agreedWeightQuintal >= buyerMinQty;

  return {
    totalMembers,
    agreedMembers,
    farmerAgreementPct,
    totalWeightQuintal,
    agreedWeightQuintal,
    weightAgreementPct,
    meets90Rule,
    meetsBuyerMinimum,
  };
}

/**
 * Transparent fee calculation: ₹0 from farmer, 2.5% buyer-side fee on top.
 */
export function computeBuyerFeeBreakdown(
  totalQuintal: number,
  ratePerQuintal: number,
  appFeePercent = 2.5
): BuyerFeeBreakdown {
  const farmerGrossTotal = Math.round(totalQuintal * ratePerQuintal);
  const appFeeAmount = Math.round((farmerGrossTotal * appFeePercent) / 100);
  const buyerTotalPayable = farmerGrossTotal + appFeeAmount;

  return {
    totalQuintal,
    ratePerQuintal,
    farmerGrossTotal,
    appFeePercent,
    appFeeAmount,
    buyerTotalPayable,
  };
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function maskPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 4) return "**********";
  return `******${digits.slice(-4)}`;
}

export function getNextDealState(current: DealState): DealState | null {
  const idx = DEAL_STATE_ORDER.indexOf(current);
  if (idx === -1 || idx === DEAL_STATE_ORDER.length - 1) return null;
  return DEAL_STATE_ORDER[idx + 1];
}
