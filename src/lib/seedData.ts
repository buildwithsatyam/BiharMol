import { doc, runTransaction, Timestamp } from "firebase/firestore";
import { DEMO_BUYER, DEMO_FARMER, DEMO_USERS } from "@/data/demoProfiles";
import { INITIAL_BUY_OFFERS } from "@/data/seedData";
import type { DatabaseCollections } from "@/types/database";
import { db } from "./firebase";

const groupId = "grp-makka-purnia";
const farmerId = DEMO_FARMER.uid;
const memberId = `${groupId}_${farmerId}`;

function seedRecord<K extends keyof DatabaseCollections>(
  collection: K, id: string, data: DatabaseCollections[K],
) {
  return { collection, id, data };
}

const initialDocuments = [
  ...Object.values(DEMO_USERS).map((user) => seedRecord("users", user.uid, user)),
  seedRecord("farmers", farmerId, DEMO_FARMER),
  seedRecord("buyers", DEMO_BUYER.uid, DEMO_BUYER),
  seedRecord("buyers", "buyer-koshi-starch", {
    uid: "buyer-koshi-starch", company: "Koshi Maize & Starch Ltd.",
    gst: "DEMO", rating: 4.7, cropIds: ["makka"],
  }),
  seedRecord("crops", "makka", { cropId: "makka", name: "Makka", msp_flag: true }),
  seedRecord("crops", "makhana", { cropId: "makhana", name: "Makhana", msp_flag: false }),
  seedRecord("crops", "litchi", { cropId: "litchi", name: "Litchi", msp_flag: false }),
  ...INITIAL_BUY_OFFERS.filter((offer) => ["offer-koshi-makka", "offer-sharma-makhana"].includes(offer.offerId))
    .map((offer) => seedRecord("buy_offers", offer.offerId, {
      offerId: offer.offerId,
      buyerId: offer.offerId === "offer-sharma-makhana" ? DEMO_BUYER.uid : offer.buyerId,
      cropId: offer.cropId,
      rate: offer.ratePerQuintal,
      min_qty: offer.minQtyQuintal,
      location: offer.location,
      date: Timestamp.fromDate(new Date("2026-12-05T00:00:00+05:30")),
      source: "Demo buyer quote",
    })),
  seedRecord("groups", groupId, {
    groupId, cropId: "makka", district: DEMO_USERS.farmer.district,
    target_qty: 200, current_qty: DEMO_FARMER.est_qty, member_count: 1,
    agreed_member_count: 0, agreed_qty: 0, status: "GROUP_OPEN", lock_deadline: null,
  }),
  seedRecord("group_members", memberId, {
    id: memberId, groupId, farmerId, farmer_name: DEMO_USERS.farmer.name,
    village: DEMO_FARMER.village, est_qty: DEMO_FARMER.est_qty,
    moisture: "sukha", grade: "A", agreed: false,
  }),
];

let seedRequest: Promise<void> | undefined;

export function seedInitialData(): Promise<void> {
  if (!db) return Promise.reject(new Error("Configure Firebase in .env.local first."));
  const database = db;
  seedRequest ??= runTransaction(database, async (transaction) => {
    const refs = initialDocuments.map(({ collection, id }) => doc(database, collection, id));
    const snapshots = await Promise.all(refs.map((ref) => transaction.get(ref)));
    snapshots.forEach((snapshot, index) => {
      if (!snapshot.exists()) transaction.set(refs[index], initialDocuments[index].data);
    });
  }).catch((error: unknown) => {
    seedRequest = undefined;
    throw error;
  });
  return seedRequest;
}
