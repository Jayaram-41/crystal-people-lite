"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AppHeader } from "@/components/AppHeader";
import { ReviewTimeline } from "@/components/ReviewTimeline";
import { ScorePicker } from "@/components/ScorePicker";
import { currentMonthValue, formatMonthLabel, recentMonthOptions } from "@/lib/months";
import { isCompleteScores, overallScore } from "@/lib/scoring";
import { readSession } from "@/lib/session";
import { fetchReviews, isSupabaseConfigured, saveReview } from "@/lib/supabase";
import type {
  ConsistencyResult,
  DraftCommentResult,
  ReviewRecord,
  ReviewScores,
  SessionUser,
} from "@/lib/types";
import { EMPLOYEES } from "@/lib/users";

const emptyScores: Partial<ReviewScores> = {};

export default function ManagerPage() {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [employeeId, setEmployeeId] = useState(EMPLOYEES[0]?.id ?? "");
  const [month, setMonth] = useState(currentMonthValue());
  const [scores, setScores] = useState<Partial<ReviewScores>>(emptyScores);
  const [notes, setNotes] = useState("");
  const [comment, setComment] = useState("");
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draftResult, setDraftResult] = useState<DraftCommentResult | null>(null);
  const [consistencyResult, setConsistencyResult] =
    useState<ConsistencyResult | null>(null);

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
    if (!user || !isSupabaseConfigured()) return;

    fetchReviews()
      .then(setReviews)
      .catch((loadError: unknown) => {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Could not load reviews.",
        );
      });
  }, [user]);

  async function postReview(body: unknown) {
    const response = await fetch("/api/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await response.json()) as { error?: string } & Record<
      string,
      unknown
    >;
    if (!response.ok) {
      throw new Error(data.error || "The review assistant failed.");
    }
    return data;
  }

  async function draftComment() {
    if (!employee || !isCompleteScores(scores)) {
      setError("Score all three dimensions before asking for a draft.");
      return;
    }

    setAiBusy(true);
    setError("");
    try {
      const data = (await postReview({
        intent: "draft_comment",
        employeeName: employee.name,
        month: formatMonthLabel(month),
        scores,
        notes,
      })) as DraftCommentResult;
      setDraftResult(data);
      if (data.draftComment) setComment(data.draftComment);
    } catch (draftError) {
      setError(
        draftError instanceof Error
          ? draftError.message
          : "Could not draft a comment.",
      );
    } finally {
      setAiBusy(false);
    }
  }

  async function checkConsistency() {
    if (!employee || !isCompleteScores(scores) || !comment.trim()) {
      setError("Add scores and a comment before checking consistency.");
      return;
    }

    setAiBusy(true);
    setError("");
    try {
      const data = (await postReview({
        intent: "check_consistency",
        employeeName: employee.name,
        scores,
        comment,
      })) as ConsistencyResult;
      setConsistencyResult(data);
    } catch (checkError) {
      setError(
        checkError instanceof Error
          ? checkError.message
          : "Could not check the comment.",
      );
    } finally {
      setAiBusy(false);
    }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!user || !employee || !isCompleteScores(scores) || !comment.trim()) {
      setError("Choose an employee, score all three dimensions, and add a comment.");
      return;
    }
    if (!isSupabaseConfigured()) {
      setError(
        "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
      );
      return;
    }

    setSaving(true);
    setError("");
    setStatus("");
    try {
      await saveReview({
        employee_id: employee.id,
        employee_name: employee.name,
        manager_name: user.name,
        review_month: month,
        output_quality: scores.outputQuality,
        attendance: scores.attendance,
        teamwork: scores.teamwork,
        overall_score: overallScore(scores),
        comment: comment.trim(),
      });
      const nextReviews = await fetchReviews();
      setReviews(nextReviews);
      router.push(
        `/manager/history?employee=${encodeURIComponent(employee.id)}&saved=1`,
      );
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Could not save review.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (!user) {
    return (
      <main className="page-container flex flex-1 items-center justify-center text-sm text-muted">
        Loading manager dashboard…
      </main>
    );
  }

  const completeScores = isCompleteScores(scores) ? scores : null;
  const employeeReviews = reviews.filter(
    (review) => review.employee_id === employeeId,
  );

  return (
    <>
      <AppHeader user={user} />
      <main className="page-container grid flex-1 gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <form
          onSubmit={onSubmit}
          className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-card"
        >
          <div>
            <h2 className="text-xl font-semibold text-ink">Monthly review</h2>
            <p className="mt-1 text-sm text-muted">
              Score 1 to 5, add a comment, then save one row for the month.
            </p>
          </div>

          {!isSupabaseConfigured() ? (
            <p className="rounded-md border border-border bg-surface px-3 py-2 text-sm text-text">
              Supabase keys are missing. Reviews cannot be saved until
              NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set.
            </p>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-text">
              Employee
              <select
                value={employeeId}
                onChange={(event) => {
                  setEmployeeId(event.target.value);
                  setDraftResult(null);
                  setConsistencyResult(null);
                }}
                className="mt-1 w-full min-w-[320px] rounded-md border border-border bg-card px-3 py-2 text-text"
              >
                {EMPLOYEES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} - {item.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-medium text-text">
              Month
              <select
                value={month}
                onChange={(event) => setMonth(event.target.value)}
                className="mt-1 w-full rounded-md border border-border bg-card px-3 py-2 text-text"
              >
                {recentMonthOptions().map((value) => (
                  <option key={value} value={value}>
                    {formatMonthLabel(value)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <ScorePicker
            label="Output Quality"
            value={scores.outputQuality ?? null}
            onChange={(outputQuality) =>
              setScores((current) => ({ ...current, outputQuality }))
            }
          />
          <ScorePicker
            label="Attendance"
            value={scores.attendance ?? null}
            onChange={(attendance) =>
              setScores((current) => ({ ...current, attendance }))
            }
          />
          <ScorePicker
            label="Teamwork"
            value={scores.teamwork ?? null}
            onChange={(teamwork) =>
              setScores((current) => ({ ...current, teamwork }))
            }
          />

          {completeScores ? (
            <p className="text-sm text-text">
              Overall score:{" "}
              <span className="font-semibold text-accent">
                {overallScore(completeScores).toFixed(1)}
              </span>
            </p>
          ) : null}

          <label className="block text-sm font-medium text-text">
            Rough notes for the assistant
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={3}
              className="mt-1 w-full rounded-md border border-border bg-card px-3 py-2 text-text"
              placeholder="Optional facts the comment should use, such as a late dispatch or a strong handover."
            />
          </label>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={draftComment}
              disabled={aiBusy}
              className="rounded-md bg-accent px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
            >
              {aiBusy ? "Working…" : "Draft comment with AI"}
            </button>
            <button
              type="button"
              onClick={checkConsistency}
              disabled={aiBusy}
              className="rounded-md border border-border bg-card px-3 py-2 text-sm font-medium text-text disabled:opacity-60"
            >
              Check comment against scores
            </button>
          </div>

          {draftResult ? (
            <div className="rounded-md border border-border bg-surface p-3 text-sm text-text">
              <p className="font-medium">Draft JSON</p>
              <p className="mt-2 leading-6">{draftResult.draftComment}</p>
              <ul className="mt-2 list-disc pl-5">
                {draftResult.talkingPoints?.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {consistencyResult ? (
            <div className="rounded-md border border-border bg-surface p-3 text-sm text-text">
              <p className="font-medium">
                Consistency: {consistencyResult.aligned ? "aligned" : "needs a rewrite"}
              </p>
              <p className="mt-2 leading-6">{consistencyResult.summary}</p>
              <p className="mt-1 leading-6">{consistencyResult.suggestion}</p>
            </div>
          ) : null}

          <label className="block text-sm font-medium text-text">
            Comment
            <textarea
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              rows={5}
              className="mt-1 w-full rounded-md border border-border bg-card px-3 py-2 text-text"
              required
            />
          </label>

          {error ? <p className="text-sm text-accent">{error}</p> : null}
          {status ? <p className="text-sm text-accent">{status}</p> : null}

          <button
            type="submit"
            disabled={saving}
            className="rounded-md border border-border bg-card px-4 py-2.5 text-sm font-semibold text-text disabled:opacity-60"
          >
            {saving ? "Saving…" : "Submit review"}
          </button>
        </form>

        <section>
          <h2 className="mb-3 text-lg font-semibold text-ink">
            {employee?.name ?? "Employee"} history
          </h2>
          <ReviewTimeline reviews={employeeReviews} />
        </section>
      </main>
    </>
  );
}
