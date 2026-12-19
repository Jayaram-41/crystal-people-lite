"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { ReviewTimeline } from "@/components/ReviewTimeline";
import { readSession } from "@/lib/session";
import { fetchReviews, isSupabaseConfigured } from "@/lib/supabase";
import type { EmployeeInsightResult, ReviewRecord, SessionUser } from "@/lib/types";

export default function EmployeePage() {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [insight, setInsight] = useState<EmployeeInsightResult | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const session = readSession();
    if (!session || session.role !== "employee") {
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

    fetchReviews(user.id)
      .then(setReviews)
      .catch((loadError: unknown) => {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load your reviews.",
        );
      });
  }, [user]);

  async function loadInsight() {
    if (!user) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          intent: "employee_insight",
          employeeName: user.name,
          reviews: reviews.map((review) => ({
            review_month: review.review_month,
            output_quality: review.output_quality,
            attendance: review.attendance,
            teamwork: review.teamwork,
            overall_score: review.overall_score,
            comment: review.comment,
          })),
        }),
      });
      const data = (await response.json()) as EmployeeInsightResult & {
        error?: string;
      };
      if (!response.ok) {
        throw new Error(data.error || "Could not summarise your reviews.");
      }
      setInsight(data);
    } catch (insightError) {
      setError(
        insightError instanceof Error
          ? insightError.message
          : "Could not summarise your reviews.",
      );
    } finally {
      setBusy(false);
    }
  }

  if (!user) {
    return (
      <main className="page-container flex flex-1 items-center justify-center text-sm text-muted">
        Loading your reviews…
      </main>
    );
  }

  return (
    <>
      <AppHeader user={user} />
      <main className="page-container flex-1">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-ink">Your score history</h2>
            <p className="mt-1 text-sm text-muted">
              Monthly scores and manager feedback, newest first.
            </p>
          </div>
          <button
            type="button"
            onClick={loadInsight}
            disabled={busy || reviews.length === 0}
            className="rounded-md bg-accent px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {busy ? "Summarising…" : "Summarise my trend"}
          </button>
        </div>

        {error ? <p className="mb-4 text-sm text-accent">{error}</p> : null}

        {insight ? (
          <section className="mb-5 rounded-lg border border-border bg-card p-5 text-sm text-text shadow-card">
            <p className="font-medium">Trend: {insight.trend.replace("_", " ")}</p>
            <p className="mt-2 leading-6">{insight.summary}</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="font-medium">Strengths</p>
                <ul className="mt-1 list-disc pl-5">
                  {insight.strengths?.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-medium">Focus areas</p>
                <ul className="mt-1 list-disc pl-5">
                  {insight.focusAreas?.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        ) : null}

        <ReviewTimeline reviews={reviews} />
      </main>
    </>
  );
}
