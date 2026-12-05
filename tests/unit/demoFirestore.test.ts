import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEMO_USERS } from "@/data/demoProfiles";
import { loadDemoProfile, revealFarmerPhone } from "@/services/demoFirestore";

const { getDoc, runTransaction, read, write } = vi.hoisted(() => ({
  getDoc: vi.fn(),
  runTransaction: vi.fn(),
  read: vi.fn(),
  write: vi.fn(),
}));

vi.mock("@/lib/firebase", () => ({ db: {} }));
vi.mock("firebase/firestore", () => ({
  collection: (_db: unknown, name: string) => name,
  doc: (parent: unknown, name?: string, id?: string) =>
    name ? `${name}/${id}` : { id: "audit-1", path: parent },
  getDoc,
  runTransaction,
  serverTimestamp: () => "server-time",
}));

describe("Firestore demo profile and phone access", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    read.mockResolvedValue({ data: () => DEMO_USERS.farmer });
    runTransaction.mockImplementation(async (
      _database: unknown,
      operation: (transaction: { get: typeof read; set: typeof write }) => Promise<unknown>,
    ) => operation({ get: read, set: write }));
  });

  it("excludes the phone field from the role profile", async () => {
    getDoc.mockResolvedValue({ data: () => DEMO_USERS.farmer });
    const result = await loadDemoProfile("farmer");
    expect(result.success).toBe(true);
    if (result.success) expect(result.data).not.toHaveProperty("phone");
  });

  it.each(["farmer", "buyer", null] as const)("denies phone access for %s before touching Firestore", async (role) => {
    const result = await revealFarmerPhone(role, DEMO_USERS.farmer.uid, "deal-test");
    expect(result.success).toBe(false);
    expect(runTransaction).not.toHaveBeenCalled();
  });

  it("writes an audit record containing the admin and farmer IDs without the phone", async () => {
    const result = await revealFarmerPhone("admin", DEMO_USERS.farmer.uid, "deal-test");
    expect(result).toMatchObject({ success: true, data: { phone: DEMO_USERS.farmer.phone } });
    expect(write).toHaveBeenCalledWith(
      { id: "audit-1", path: "admin_audit_log" },
      expect.objectContaining({
        action: "view_phone", adminId: "admin_01", farmerId: "farmer_ramesh",
        dealId: "deal-test", createdAt: "server-time",
      }),
    );
    expect(write.mock.calls[0][1]).not.toHaveProperty("phone");
  });

  it("withholds the phone when Firestore rejects the audit transaction", async () => {
    runTransaction.mockRejectedValue(new Error("Permission denied"));
    const result = await revealFarmerPhone("admin", DEMO_USERS.farmer.uid, "deal-test");
    expect(result).toMatchObject({ success: false, error: { code: "PHONE_ACCESS_FAILED" } });
    expect(result).not.toHaveProperty("data");
  });
});
