let csrfToken = null;
export function setCsrfToken(value) {
  csrfToken = value;
}

export class ApiError extends Error {
  constructor(message, status, fields = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export async function apiClient(path, { method = "GET", body, signal } = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      credentials: "same-origin",
      cache: "no-store",
      signal,
      headers: {
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(method !== "GET" && csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError(
      "Sunucuya ulaşılamadı. Bağlantıyı kontrol edin. Kayıt gönderdiyseniz yeniden denemeden önce listeyi kontrol edin.",
      0,
    );
  }
  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && path !== "/auth/login") {
      setCsrfToken(null);
      window.dispatchEvent(new Event("session-expired"));
    }
    throw new ApiError(
      data.message || "İşlem tamamlanamadı. Yeniden deneyin.",
      response.status,
      data.fields,
    );
  }
  return data;
}
