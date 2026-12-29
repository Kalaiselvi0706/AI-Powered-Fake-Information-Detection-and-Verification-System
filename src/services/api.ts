import type { AnalysisLanguage, VerificationRecord } from "../types";

const API_URL = (
  import.meta.env.VITE_FLASK_API_URL ?? "http://127.0.0.1:5000"
).replace(/\/$/, "");

type HistoryPayload = {
  input_text?: string;
  result?: string;
  explanation?: string;
  claim?: string;
  status?: VerificationRecord["status"];
  aiAnalysis?: string;
  confidence?: number;
  statusSubtitle?: string;
  shortSummary?: string;
  supportingEvidence?: VerificationRecord["supportingEvidence"];
  contradictingEvidence?: VerificationRecord["contradictingEvidence"];
  sourcesChecked?: number;
  language?: VerificationRecord["language"];
  imageName?: string;
};

type AnalyzePayload = {
  claim: string;
  imageDataUrl?: string;
  imageName?: string;
  language: AnalysisLanguage;
};

export async function getHistory(): Promise<VerificationRecord[]> {
  const response = await fetch(`${API_URL}/api/history`);

  if (!response.ok) {
    throw new Error("Failed to fetch history");
  }

  return response.json() as Promise<VerificationRecord[]>;
}

export async function getVerificationHistory(): Promise<{
  verifications: VerificationRecord[];
}> {
  const verifications = await getHistory();
  return { verifications };
}

export async function analyzeVerification(
  payload: AnalyzePayload
): Promise<VerificationRecord> {
  const response = await fetch(`${API_URL}/api/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const data = (await response.json()) as {
    verification?: VerificationRecord;
    error?: string | {
      code?: string;
      message?: string;
      retryable?: boolean;
    };
  };

  if (!response.ok || !data.verification) {
    const message =
      typeof data.error === "string"
        ? data.error
        : data.error?.message || "Verification request failed.";
    throw new Error(message);
  }

  return data.verification;
}

export async function saveHistory(data: HistoryPayload) {
  const response = await fetch(`${API_URL}/api/history`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error("Failed to save history");
  }

  return response.json();
}

export async function deleteHistory(id: string) {
  const response = await fetch(`${API_URL}/api/history/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Failed to delete history");
  }

  return response.json();
}
