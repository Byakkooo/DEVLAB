/**
 * Client HTTP du frontend. Tous les appels passent par ici :
 * - URL relative "/api/..." (relayée vers Flask par Vite en dev, par nginx en Docker) ;
 * - mesure du temps de réponse côté navigateur ;
 * - conversion des erreurs JSON du backend en exceptions lisibles.
 */

export class ApiError extends Error {
  status: number;
  durationMs: number;
  constructor(message: string, status: number, durationMs: number) {
    super(message);
    this.status = status;
    this.durationMs = durationMs;
  }
}

export type Timed<T> = { data: T; status: number; durationMs: number };

async function request<T>(method: string, url: string, body?: unknown): Promise<Timed<T>> {
  const start = performance.now();
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      "Backend DEVLAB injoignable. Est-il lancé (python run.py) ?",
      0,
      performance.now() - start,
    );
  }
  const durationMs = performance.now() - start;
  const text = await response.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!response.ok) {
    const serverMessage =
      data && typeof data === "object" && "error" in data ? String((data as { error: unknown }).error) : "";
    throw new ApiError(serverMessage || `Erreur HTTP ${response.status}`, response.status, durationMs);
  }
  return { data: data as T, status: response.status, durationMs };
}

export const api = {
  get: <T>(url: string) => request<T>("GET", url).then((r) => r.data),
  post: <T>(url: string, body?: unknown) => request<T>("POST", url, body ?? {}).then((r) => r.data),
  put: <T>(url: string, body?: unknown) => request<T>("PUT", url, body ?? {}).then((r) => r.data),
  patch: <T>(url: string, body?: unknown) => request<T>("PATCH", url, body ?? {}).then((r) => r.data),
  del: <T>(url: string) => request<T>("DELETE", url).then((r) => r.data),
  timed: request,
};

export function downloadUrl(url: string) {
  const link = document.createElement("a");
  link.href = url;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export function downloadText(filename: string, content: string, type = "text/plain") {
  const blob = new Blob([content], { type: `${type};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
