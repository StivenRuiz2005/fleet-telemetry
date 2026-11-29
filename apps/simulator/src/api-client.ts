import { config } from "./config.js";

export async function sendPosition(
  body: Record<string, unknown>,
): Promise<{ status: number; ok: boolean }> {
  const response = await fetch(`${config.apiUrl}/gps`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return { status: response.status, ok: response.ok };
}
