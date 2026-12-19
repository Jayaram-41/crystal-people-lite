export type Role = "manager" | "employee";

export type UserAccount = {
  id: string;
  username: string;
  password: string;
  name: string;
  role: Role;
  title: string;
};

export type SessionUser = {
  id: string;
  username: string;
  name: string;
  role: Role;
  title: string;
};

export type ReviewScores = {
  outputQuality: number;
  attendance: number;
  teamwork: number;
};

export type ReviewRecord = {
  id: string;
  employee_id: string;
  employee_name: string;
  manager_name: string;
  review_month: string;
  output_quality: number;
  attendance: number;
  teamwork: number;
  overall_score: number;
  comment: string;
  created_at: string;
};

export type DraftCommentResult = {
  intent: "draft_comment";
  draftComment: string;
  talkingPoints: string[];
};

export type ConsistencyResult = {
  intent: "check_consistency";
  aligned: boolean;
  summary: string;
  suggestion: string;
};

export type EmployeeInsightResult = {
  intent: "employee_insight";
  summary: string;
  strengths: string[];
  focusAreas: string[];
  trend: "improving" | "steady" | "declining" | "insufficient_data";
};

export type ReviewAiResult =
  | DraftCommentResult
  | ConsistencyResult
  | EmployeeInsightResult;
