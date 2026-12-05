export type UserRole = "farmer" | "buyer" | "admin";

export type LanguageMode = "hinglish" | "hindi" | "english";

export type CropId = "makhana" | "makka" | "litchi" | "banana";

export type DistrictName =
  | "Darbhanga"
  | "Purnia"
  | "Katihar"
  | "Muzaffarpur"
  | "Madhubani"
  | "Saharsa";

export type MoistureType = "sukha" | "geela";

export type QualityGrade = "A" | "B";

export type DealState =
  | "GROUP_OPEN"
  | "RATE_DISCUSSION"
  | "90%_AGREED"
  | "12H_WINDOW"
  | "FARMERS_LOCKED"
  | "ADMIN_CALLS"
  | "VERIFICATION"
  | "BUYER_CONFIRMED"
  | "BUYER_PAID"
  | "FARMERS_DELIVERING"
  | "WEIGHED_AT_WAREHOUSE"
  | "FARMERS_PAID"
  | "BUYER_PICKUP"
  | "CLOSED";

export interface CropInfo {
  id: CropId;
  nameHi: string;
  nameEn: string;
  mspFlag: boolean;
  unit: string;
}

export interface FarmerProfile {
  uid: string;
  name: string;
  age: number;
  phonePrivate: string; // Never exposed to buyers or other farmers
  district: DistrictName;
  village: string;
  address?: string;
  cropId: CropId;
  approxQtyQuintal: number;
  bankAccountLast4: string;
  ifsc: string;
  rating: number;
  blocked: boolean;
  blockReason?: string;
  dpdpConsentGiven: boolean;
}

export interface BuyerProfile {
  uid: string;
  contactName: string;
  age: number;
  company: string;
  gst: string;
  phonePrivate: string;
  location: string;
  address?: string;
  kycVerified: boolean;
  rating: number;
}

export interface AdminProfile {
  uid: string;
  name: string;
  roleTitle: string;
  phonePrivate: string;
  location: string;
  address?: string;
  department: string;
}

export interface BuyOffer {
  offerId: string;
  buyerId: string;
  buyerName: string;
  cropId: CropId;
  ratePerQuintal: number;
  minQtyQuintal: number;
  location: string;
  date: string;
  source: string;
  verifiedBuyer: boolean;
}

export interface GroupMember {
  farmerId: string;
  name: string;
  village: string;
  rating: number;
  estQtyQuintal: number;
  moisture: MoistureType;
  grade: QualityGrade;
  agreed: boolean;
  blocked: boolean;
  verifiedWeightQuintal?: number;
  payoutAmount?: number;
  payoutStatus?: "PENDING" | "PAID";
}

export interface ChatMessage {
  id: string;
  groupId: string;
  senderId: string;
  senderName: string;
  senderVillage: string;
  text: string;
  isVoiceNote?: boolean;
  flagged: boolean;
  flagReason?: string;
  timestamp: string;
}

export interface DealRecord {
  dealId: string;
  groupId: string;
  buyerId: string;
  buyerName: string;
  ratePerQuintal: number;
  minQtyQuintal: number;
  feePercent: number;
  status: DealState;
  windowEndsAt?: string;
  warehouseName: string;
  warehouseAddress: string;
  warehouseDistanceKm: number;
  sharedGaadiCostPerQuintal: number;
  warehouseLat: number;
  warehouseLng: number;
  gatePassCode?: string;
  escrowPaidAmount?: number;
  verificationNotes?: string;
  verifiedGrade?: QualityGrade;
}

export interface SellingGroup {
  groupId: string;
  name: string;
  cropId: CropId;
  district: DistrictName;
  targetQtyQuintal: number;
  deadline: string;
  members: GroupMember[];
  messages: ChatMessage[];
  activeDeal: DealRecord;
}

export interface AuditLogEntry {
  id: string;
  adminId: string;
  action: "view_phone" | "click_to_call" | "unblock_farmer" | "state_transition" | "resolve_dispute";
  farmerId?: string;
  farmerName?: string;
  dealId: string;
  reason: string;
  timestamp: string;
}

export interface DealAgreementMetrics {
  totalMembers: number;
  agreedMembers: number;
  farmerAgreementPct: number;
  totalWeightQuintal: number;
  agreedWeightQuintal: number;
  weightAgreementPct: number;
  meets90Rule: boolean;
  meetsBuyerMinimum: boolean;
}

export interface BuyerFeeBreakdown {
  totalQuintal: number;
  ratePerQuintal: number;
  farmerGrossTotal: number;
  appFeePercent: number;
  appFeeAmount: number;
  buyerTotalPayable: number;
}
