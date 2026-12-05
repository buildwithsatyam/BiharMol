import type { BuyerDocument, FarmerDocument, UserDocument } from "@/types/database";
import type { UserRole } from "@/types/molbhaav";

export const DEMO_USERS = {
  farmer: { uid: "farmer_ramesh", role: "farmer", name: "Ramesh", phone: "0000000025", district: "Purnia-Katihar", status: "active", strike_count: 0 },
  buyer: { uid: "buyer_sharma", role: "buyer", name: "Sharma Feeds", phone: "0000000026", district: "Purnia-Katihar", status: "active", strike_count: 0 },
  admin: { uid: "admin_01", role: "admin", name: "MolBhaav Admin", phone: "0000000027", district: "Patna", status: "active", strike_count: 0 },
} as const satisfies Record<UserRole, UserDocument>;

export const DEMO_FARMER: FarmerDocument = {
  uid: DEMO_USERS.farmer.uid,
  village: "Kasba",
  bank_details: null,
  rating: 4.8,
  blocked: false,
  cropId: "makka",
  est_qty: 25,
};

export const DEMO_BUYER: BuyerDocument = {
  uid: DEMO_USERS.buyer.uid,
  company: DEMO_USERS.buyer.name,
  gst: "DEMO",
  rating: 4.7,
  cropIds: ["makhana", "makka"],
};
