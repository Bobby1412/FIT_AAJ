import { apiUrl } from "../config";

export async function requestJson(path, options) {
  const user = getStoredUser();
  const headers = new Headers(options?.headers);
  if (user?.token) headers.set("Authorization", `Bearer ${user.token}`);
  if (options?.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const response = await fetch(apiUrl(path), { ...options, headers });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && user?.token) {
      localStorage.removeItem("fitUser");
      window.dispatchEvent(new Event("storage"));
    }
    throw new Error(data.message || `Request failed (${response.status})`);
  }

  return data;
}

export function getStoredUser() {
  try {
    const user = JSON.parse(localStorage.getItem("fitUser") || "null");
    return user?.id ? user : null;
  } catch {
    return null;
  }
}

export function getLocalDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}
