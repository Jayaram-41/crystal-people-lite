import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { ReviewRecord } from "@/lib/types";

let client: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

export function getSupabaseClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
    );
  }

  if (!client) {
    client = createClient(url, anonKey);
  }

  return client;
}

export async function fetchReviews(employeeId?: string): Promise<ReviewRecord[]> {
  let query = getSupabaseClient()
    .from("reviews")
    .select("*")
    .order("review_month", { ascending: false })
    .order("created_at", { ascending: false });

  if (employeeId) {
    query = query.eq("employee_id", employeeId);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return ((data ?? []) as ReviewRecord[]).map((review) => ({
    ...review,
    output_quality: Number(review.output_quality),
    attendance: Number(review.attendance),
    teamwork: Number(review.teamwork),
    overall_score: Number(review.overall_score),
  }));
}

export async function saveReview(
  review: Omit<ReviewRecord, "id" | "created_at">,
): Promise<ReviewRecord> {
  const { data, error } = await getSupabaseClient()
    .from("reviews")
    .upsert(review, { onConflict: "employee_id,review_month" })
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return data as ReviewRecord;
}
