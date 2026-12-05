"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { DEMO_USERS } from "@/data/demoProfiles";
import { db } from "@/lib/firebase";
import type { DemoProfile } from "@/services/demoFirestore";
import type { UserRole } from "@/types/molbhaav";

const storageKey = "molbhaav.demoRole";

function isDemoRole(value: string | null): value is UserRole {
  return value === "farmer" || value === "buyer" || value === "admin";
}

interface DemoUserState {
  role: UserRole | null;
  profile: DemoProfile | null;
  notice: string | null;
  switchRole: (role: UserRole | null) => void;
}

const DemoUserContext = createContext<DemoUserState | null>(null);

export function DemoUserProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<UserRole | null>(null);
  const [remoteProfile, setRemoteProfile] = useState<DemoProfile | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      const storedRole = sessionStorage.getItem(storageKey);
      if (isDemoRole(storedRole)) setRole(storedRole);
    } catch {
      // The in-memory role still works when browser storage is unavailable.
    }
  }, []);

  function switchRole(nextRole: UserRole | null) {
    setRole(nextRole);
    setNotice(null);
    try {
      if (nextRole) sessionStorage.setItem(storageKey, nextRole);
      else sessionStorage.removeItem(storageKey);
    } catch {
      // The role has already switched in memory.
    }
  }

  useEffect(() => {
    if (!role || !db) return;
    let active = true;

    async function hydrateProfile(selectedRole: UserRole) {
      try {
        const [{ seedInitialData }, { loadDemoProfile }] = await Promise.all([
          import("@/lib/seedData"),
          import("@/services/demoFirestore"),
        ]);
        await seedInitialData();
        const profile = await loadDemoProfile(selectedRole);
        if (!active) return;
        if (!profile.success) throw new Error(profile.error.message);
        setRemoteProfile(profile.data);
        setNotice(null);
      } catch {
        if (active) setNotice("Firestore profile unavailable. Using the local demo profile.");
      }
    }

    void hydrateProfile(role);
    return () => { active = false; };
  }, [role]);

  let profile: DemoProfile | null = null;
  if (role) {
    const { uid, name, district, status, strike_count } = DEMO_USERS[role];
    profile = remoteProfile?.role === role
      ? remoteProfile
      : { uid, role, name, district, status, strike_count };
  }
  return (
    <DemoUserContext.Provider value={{ role, profile, notice: role ? notice : null, switchRole }}>
      {children}
    </DemoUserContext.Provider>
  );
}

export function useDemoUser() {
  const context = useContext(DemoUserContext);
  if (!context) throw new Error("useDemoUser requires DemoUserProvider.");
  return context;
}
