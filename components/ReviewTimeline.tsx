import { formatMonthLabel } from "@/lib/months";
import type { ReviewRecord } from "@/lib/types";

export function ReviewTimeline({ reviews }: { reviews: ReviewRecord[] }) {
  if (reviews.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border bg-card p-6 text-sm text-muted shadow-card">
        No monthly reviews yet.
      </div>
    );
  }

  return (
    <ol className="space-y-4">
      {reviews.map((review) => (
        <li
          key={review.id}
          className="rounded-lg border border-border bg-card p-5 shadow-card"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-ink">
                {formatMonthLabel(review.review_month)}
              </p>
              <p className="text-xs text-muted">
                Reviewed by {review.manager_name}
              </p>
            </div>
            <p className="text-2xl font-semibold text-accent">
              {review.overall_score.toFixed(1)}
            </p>
          </div>
          <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
            <div>
              <dt className="text-muted">Output Quality</dt>
              <dd className="font-medium text-text">{review.output_quality}/5</dd>
            </div>
            <div>
              <dt className="text-muted">Attendance</dt>
              <dd className="font-medium text-text">{review.attendance}/5</dd>
            </div>
            <div>
              <dt className="text-muted">Teamwork</dt>
              <dd className="font-medium text-text">{review.teamwork}/5</dd>
            </div>
          </dl>
          <p className="mt-4 text-sm leading-6 text-text">{review.comment}</p>
        </li>
      ))}
    </ol>
  );
}
