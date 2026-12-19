import type { ReviewScores } from "@/lib/types";

export const SCORE_MIN = 1;
export const SCORE_MAX = 5;

export const SCORE_DIMENSIONS = [
  { key: "outputQuality", label: "Output Quality" },
  { key: "attendance", label: "Attendance" },
  { key: "teamwork", label: "Teamwork" },
] as const;

export function isValidScore(value: number): boolean {
  return Number.isInteger(value) && value >= SCORE_MIN && value <= SCORE_MAX;
}

export function isCompleteScores(scores: Partial<ReviewScores>): scores is ReviewScores {
  return (
    isValidScore(scores.outputQuality ?? NaN) &&
    isValidScore(scores.attendance ?? NaN) &&
    isValidScore(scores.teamwork ?? NaN)
  );
}

export function overallScore(scores: ReviewScores): number {
  const average =
    (scores.outputQuality + scores.attendance + scores.teamwork) / 3;
  return Math.round(average * 10) / 10;
}

export function scoreBand(score: number): "strong" | "mixed" | "attention" {
  if (score >= 4) return "strong";
  if (score >= 3) return "mixed";
  return "attention";
}
