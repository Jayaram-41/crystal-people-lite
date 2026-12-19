"use client";

import { SCORE_MAX, SCORE_MIN } from "@/lib/scoring";

export function ScorePicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number | null;
  onChange: (score: number) => void;
}) {
  const scores = Array.from(
    { length: SCORE_MAX - SCORE_MIN + 1 },
    (_, index) => SCORE_MIN + index,
  );

  return (
    <fieldset className="rounded-lg border border-border bg-card p-4 shadow-card">
      <legend className="px-1 text-sm font-medium text-ink">{label}</legend>
      <div className="mt-2 flex gap-2">
        {scores.map((score) => {
          const selected = value === score;
          return (
            <button
              key={score}
              type="button"
              onClick={() => onChange(score)}
              className={`h-10 w-10 rounded-md border text-sm font-semibold ${
                selected
                  ? "border-ink bg-ink text-white ring-2 ring-ink ring-offset-2"
                  : "border-border bg-card text-muted"
              }`}
            >
              {score}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
