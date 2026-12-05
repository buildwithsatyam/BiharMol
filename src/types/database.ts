import type { Timestamp } from "firebase/firestore";
import type { AuditLogEntry, CropId, DealState, MoistureType, QualityGrade, UserRole } from "./molbhaav";

export interface UserDocument {
  uid: string;
  role: UserRole;
  name: string;
  phone: string;
  district: string;
  status: "active" | "blocked";
  strike_count: number;
}

export interface FarmerDocument {
  uid: string;
  village: string;
  bank_details: { account_last4: string; ifsc: string } | null;
  rating: number;
  blocked: boolean;
  cropId: CropId;
  est_qty: number;
}

export interface BuyerDocument {
  uid: string;
  company: string;
  gst: string;
  rating: number;
  cropIds: CropId[];
}

export interface CropDocument {
  cropId: CropId;
  name: string;
  msp_flag: boolean;
}

export interface BuyOfferDocument {
  offerId: string;
  buyerId: string;
  cropId: CropId;
  rate: number;
  min_qty: number;
  location: string;
  date: Timestamp;
  source: string;
}

export interface GroupDocument {
  groupId: string;
  cropId: CropId;
  district: string;
  target_qty: number;
  current_qty: number;
  member_count: number;
  agreed_member_count: number;
  agreed_qty: number;
  status: DealState;
  lock_deadline: Timestamp | null;
}

export interface GroupMemberDocument {
  id: string;
  groupId: string;
  farmerId: string;
  farmer_name: string;
  village: string;
  est_qty: number;
  moisture: MoistureType;
  grade: QualityGrade;
  agreed: boolean;
}

export interface MessageDocument {
  messageId: string;
  groupId: string;
  senderId: string;
  sender_name: string;
  text: string;
  flagged: boolean;
  createdAt: Timestamp;
}

export interface DealDocument {
  dealId: string;
  groupId: string;
  buyerId: string;
  offerId: string;
  rate: number;
  agreed_qty: number;
  fee_percent: number;
  status: DealState;
  createdAt: Timestamp;
}

export interface VerificationDocument {
  verificationId: string;
  dealId: string;
  adminId: string;
  grade: QualityGrade;
  notes: string;
  createdAt: Timestamp;
}

export interface WarehouseReceiptDocument {
  receiptId: string;
  dealId: string;
  farmerId: string;
  warehouse_name: string;
  verified_qty: number;
  createdAt: Timestamp;
}

export interface PaymentDocument {
  paymentId: string;
  dealId: string;
  buyerId: string;
  amount: number;
  status: "pending" | "paid" | "failed";
  createdAt: Timestamp;
}

export interface PayoutDocument {
  payoutId: string;
  paymentId: string;
  receiptId: string;
  farmerId: string;
  amount: number;
  status: "pending" | "paid" | "failed";
  createdAt: Timestamp;
}

export interface RatingDocument {
  ratingId: string;
  dealId: string;
  fromUid: string;
  toUid: string;
  rating: number;
  comment: string;
  createdAt: Timestamp;
}

export interface AdminAuditLogDocument extends Omit<AuditLogEntry, "timestamp"> {
  createdAt: Timestamp;
}

export interface DatabaseCollections {
  users: UserDocument;
  farmers: FarmerDocument;
  buyers: BuyerDocument;
  crops: CropDocument;
  buy_offers: BuyOfferDocument;
  groups: GroupDocument;
  group_members: GroupMemberDocument;
  messages: MessageDocument;
  deals: DealDocument;
  verifications: VerificationDocument;
  warehouse_receipts: WarehouseReceiptDocument;
  payments: PaymentDocument;
  payouts: PayoutDocument;
  ratings: RatingDocument;
  admin_audit_log: AdminAuditLogDocument;
}
