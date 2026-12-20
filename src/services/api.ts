const API_URL = "http://127.0.0.1:5000";

export async function getHistory() {
  const response = await fetch(`${API_URL}/api/history`);

  if (!response.ok) {
    throw new Error("Failed to fetch history");
  }

  return response.json();
}

export async function saveHistory(data: {
  input_text: string;
  result: string;
  explanation: string;
}) {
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