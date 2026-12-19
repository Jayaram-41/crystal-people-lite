import { NextResponse } from "next/server";
import { isCompleteScores, overallScore } from "@/lib/scoring";
import type { ReviewRecord, ReviewScores } from "@/lib/types";

type DraftCommentBody = {
  intent: "draft_comment";
  employeeName: string;
  month: string;
  scores: ReviewScores;
  notes?: string;
};

type ConsistencyBody = {
  intent: "check_consistency";
  employeeName: string;
  scores: ReviewScores;
  comment: string;
};

type InsightBody = {
  intent: "employee_insight";
  employeeName: string;
  reviews: Array<
    Pick<
      ReviewRecord,
      | "review_month"
      | "output_quality"
      | "attendance"
      | "teamwork"
      | "overall_score"
      | "comment"
    >
  >;
};

type ReviewBody = DraftCommentBody | ConsistencyBody | InsightBody;

const MODEL = "gemini-3.8-flash";

function missingKeyResponse() {
  return NextResponse.json(
    {
      error:
        "GEMINI_API_KEY is missing on the server. Add it to .env.local and restart the app.",
    },
    { status: 500 },
  );
}

function badRequest(message: string) {
  return NextResponse.json({ error: message }, { status: 400 });
}

function buildPrompt(body: ReviewBody): string {
  if (body.intent === "draft_comment") {
    return `You help a warehouse people manager write a monthly performance comment.
Employee: ${body.employeeName}
Month: ${body.month}
Scores (1-5): Output Quality ${body.scores.outputQuality}, Attendance ${body.scores.attendance}, Teamwork ${body.scores.teamwork}
Overall: ${overallScore(body.scores)}
Manager notes: ${body.notes?.trim() || "None"}

Return JSON only with this shape:
{
  "draftComment": "3-5 sentence comment the manager can edit. Be specific, fair, and usable in a real check-in. Do not invent incidents that were not in the notes.",
  "talkingPoints": ["short point 1", "short point 2", "short point 3"]
}`;
  }

  if (body.intent === "check_consistency") {
    return `You check whether a manager comment matches the monthly scores.
Employee: ${body.employeeName}
Scores (1-5): Output Quality ${body.scores.outputQuality}, Attendance ${body.scores.attendance}, Teamwork ${body.scores.teamwork}
Overall: ${overallScore(body.scores)}
Comment: ${body.comment}

Return JSON only with this shape:
{
  "aligned": true,
  "summary": "one sentence on whether the comment matches the scores",
  "suggestion": "one sentence the manager can use if the comment should be clearer"
}`;
  }

  return `You summarise an employee's monthly performance history for the employee.
Employee: ${body.employeeName}
Reviews: ${JSON.stringify(body.reviews)}

Return JSON only with this shape:
{
  "summary": "2-3 sentences in plain language",
  "strengths": ["strength 1", "strength 2"],
  "focusAreas": ["focus 1", "focus 2"],
  "trend": "improving" | "steady" | "declining" | "insufficient_data"
}`;
}

async function callGemini(apiKey: string, prompt: string): Promise<unknown> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.4,
          responseMimeType: "application/json",
        },
      }),
    },
  );

  const payload = (await response.json()) as {
    error?: { message?: string };
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };

  if (!response.ok) {
    throw new Error(payload.error?.message || "The AI model request failed.");
  }

  const text = payload.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("The AI model returned an empty response.");
  }

  return JSON.parse(text) as unknown;
}

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return missingKeyResponse();
  }

  let body: ReviewBody;
  try {
    body = (await request.json()) as ReviewBody;
  } catch {
    return badRequest("Request body must be JSON.");
  }

  if (!body?.intent) {
    return badRequest("intent is required.");
  }

  if (body.intent === "draft_comment") {
    if (!body.employeeName || !body.month || !isCompleteScores(body.scores)) {
      return badRequest("draft_comment needs employeeName, month, and scores from 1 to 5.");
    }
  } else if (body.intent === "check_consistency") {
    if (!body.employeeName || !body.comment?.trim() || !isCompleteScores(body.scores)) {
      return badRequest("check_consistency needs employeeName, comment, and scores from 1 to 5.");
    }
  } else if (body.intent === "employee_insight") {
    if (!body.employeeName || !Array.isArray(body.reviews)) {
      return badRequest("employee_insight needs employeeName and reviews.");
    }
  } else {
    return badRequest("Unknown intent.");
  }

  try {
    const result = await callGemini(apiKey, buildPrompt(body));
    return NextResponse.json({ intent: body.intent, ...(result as object) });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "The AI review request failed.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
