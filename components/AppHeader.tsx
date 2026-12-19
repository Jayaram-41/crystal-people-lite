"use client";

import { useRouter } from "next/navigation";
import { clearSession } from "@/lib/session";
import type { SessionUser } from "@/lib/types";

export function AppHeader({ user }: { user: SessionUser }) {
  const router = useRouter();

  function signOut() {
    clearSession();
    router.replace("/");
  }

  return (
    <header className="border-b border-[var(--line)] bg-white">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--brand)]">
            Crystal Group
          </p>
          <h1 className="text-lg font-semibold">Crystal People Lite</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm font-medium">{user.name}</p>
            <p className="text-xs text-[var(--muted)]">{user.title}</p>
          </div>
          <button
            type="button"
            onClick={signOut}
            className="rounded-md border border-[var(--line)] px-3 py-1.5 text-sm hover:bg-[var(--background)]"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
