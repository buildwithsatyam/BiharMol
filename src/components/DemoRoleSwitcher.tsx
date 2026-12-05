"use client";

import { useId } from "react";
import { useDemoUser } from "@/context/DemoUserContext";
import type { UserRole } from "@/types/molbhaav";

const roles: ReadonlyArray<{ role: UserRole; label: string }> = [
  { role: "farmer", label: "Farmer · Ramesh" },
  { role: "buyer", label: "Buyer · Sharma Feeds" },
  { role: "admin", label: "Admin · MolBhaav" },
];

export function DemoRoleSwitcher() {
  const id = useId();
  const { role, notice, switchRole } = useDemoUser();
  return (
    <div>
      <label htmlFor={id} className="sr-only">Switch demo role</label>
      <select
        id={id}
        value={role ?? ""}
        onChange={(event) => {
          const selected = roles.find(({ role }) => role === event.target.value);
          if (selected) switchRole(selected.role);
        }}
        className="max-w-full rounded-xl border border-stone-300 bg-white px-2 py-1.5 text-xs font-semibold text-stone-800 focus-visible:outline-2 focus-visible:outline-emerald-700"
      >
        <option value="" disabled>Choose demo role</option>
        {roles.map(({ role, label }) => <option key={role} value={role}>{label}</option>)}
      </select>
      <span role="status" className="block text-xs text-stone-700">{notice}</span>
    </div>
  );
}
