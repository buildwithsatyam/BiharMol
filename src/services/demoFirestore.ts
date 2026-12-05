import { collection, doc, getDoc, runTransaction, serverTimestamp } from "firebase/firestore";
import { z } from "zod";
import { DEMO_USERS } from "@/data/demoProfiles";
import { db } from "@/lib/firebase";
import type { AdminAuditLogDocument } from "@/types/database";
import type { UserRole } from "@/types/molbhaav";

const profileSchema = z.object({
  uid: z.string(),
  role: z.enum(["farmer", "buyer", "admin"]),
  name: z.string().trim().min(1),
  district: z.string().trim().min(1),
  status: z.enum(["active", "blocked"]),
  strike_count: z.number().int().nonnegative(),
});

const phoneSchema = profileSchema.extend({ phone: z.string().regex(/^\d{10}$/) });
const documentId = z.string().regex(/^[a-zA-Z0-9_-]{1,128}$/);
const accessSchema = z.object({ farmerId: documentId, dealId: documentId });
export type DemoProfile = z.infer<typeof profileSchema>;

type FirestoreResult<T> =
  | { success: true; data: T }
  | { success: false; error: { code: string; message: string } };

export async function loadDemoProfile(role: UserRole): Promise<FirestoreResult<DemoProfile>> {
  if (!db) return { success: false, error: { code: "UNCONFIGURED", message: "Firebase configuration is missing." } };
  const { uid } = DEMO_USERS[role];
  try {
    const snapshot = await getDoc(doc(db, "users", uid));
    const profile = profileSchema.parse(snapshot.data());
    if (profile.uid !== uid || profile.role !== role) throw new Error("Invalid demo profile.");
    return { success: true, data: profile };
  } catch {
    return { success: false, error: { code: "PROFILE_READ_FAILED", message: "Could not load the Firestore demo profile." } };
  }
}

export async function revealFarmerPhone(
  activeRole: UserRole | null, farmerId: string, dealId: string,
): Promise<FirestoreResult<{ phone: string; entry: Omit<AdminAuditLogDocument, "createdAt"> }>> {
  if (activeRole !== "admin" || !db || !accessSchema.safeParse({ farmerId, dealId }).success) {
    return { success: false, error: { code: "PHONE_ACCESS_UNAVAILABLE", message: "Phone access requires the Admin demo and Firestore." } };
  }
  const database = db;
  try {
    const data = await runTransaction(database, async (transaction) => {
      const snapshot = await transaction.get(doc(database, "users", farmerId));
      const farmer = phoneSchema.parse(snapshot.data());
      if (farmer.uid !== farmerId || farmer.role !== "farmer") throw new Error("Invalid farmer.");
      const ref = doc(collection(database, "admin_audit_log"));
      const entry = {
        id: ref.id, adminId: DEMO_USERS.admin.uid, action: "view_phone",
        farmerId, farmerName: farmer.name, dealId,
        reason: "Admin pre-verification confirmation call",
      } satisfies Omit<AdminAuditLogDocument, "createdAt">;
      transaction.set(ref, { ...entry, createdAt: serverTimestamp() });
      return { phone: farmer.phone, entry };
    });
    return { success: true, data };
  } catch {
    return { success: false, error: { code: "PHONE_ACCESS_FAILED", message: "Could not access the farmer’s phone and record the audit entry." } };
  }
}

