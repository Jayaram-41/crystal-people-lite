"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { ReviewTimeline } from "@/components/ReviewTimeline";
import { readSession } from "@/lib/session";
import { fetchReviews, isSupabaseConfigured } from "@/lib/supabase";
import type { ReviewRecord, SessionUser } from "@/lib/types";
import { EMPLOYEES } from "@/lib/users";

function ManagerHistoryContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const employeeId = searchParams.get("employee") ?? EMPLOYEES[0]?.id ?? "";
  const saved = searchParams.get("saved") === "1";
  const [user, setUser] = useState<SessionUser | null>(null);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [error, setError] = useState("");

  const employee = useMemo(
    () => EMPLOYEES.find((item) => item.id === employeeId) ?? EMPLOYEES[0],
    [employeeId],
  );

  useEffect(() => {
    const session = readSession();
    if (!session || session.role !== "manager") {
      router.replace("/");
      return;
    }
    setUser(session);
  }, [router]);

  useEffect(() => {
    if (!user) return;
    if (!isSupabaseConfigured()) {
      setError(
        "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
      );
      return;
    }

    fetchReviews(employee?.id)
      .then(setReviews)
      .catch((loadError: unknown) => {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load reviews.",
        );
      });
  }, [user, employee?.id]);

  if (!user) {
    return (
      <main className="page-container flex flex-1 items-center justify-center text-sm text-muted">
        Loading review history…
      </main>
    );
  }

  return (
    <>
      <AppHeader user={user} />
      <main className="page-container flex-1">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-ink">
              {employee?.name ?? "Employee"} history
            </h2>
            <p className="mt-1 text-sm text-muted">
              Saved monthly scores and comments, newest first.
            </p>
          </div>
          <Link
            href="/manager"
            className="rounded-md border border-border bg-card px-3 py-2 text-sm font-medium text-text"
          >
            Back to review form
          </Link>
        </div>

        {saved ? (
          <p className="mb-4 text-sm text-accent">
            Review saved. This is the updated history.
          </p>
        ) : null}
        {error ? (
          <p className="mb-4 text-sm text-accent">{error}</p>
        ) : null}

        <ReviewTimeline reviews={reviews} />
      </main>
    </>
  );
}

export default function ManagerHistoryPage() {
  return (
    <Suspense
      fallback={
        <main className="page-container flex flex-1 items-center justify-center text-sm text-muted">
          Loading review history…
        </main>
      }
    >
      <ManagerHistoryContent />
    </Suspense>
  );
}
