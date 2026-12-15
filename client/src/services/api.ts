export class ApiError extends Error {
  status: number;
  constructor(status: number) {
    super("API response " + status);
    this.status = status;
  }
}

type Options = {
  method?: "POST" | "PUT" | "DELETE";
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
};

export async function request(path: string, { method, body, headers, signal }: Options = {}) {
  const controller = new AbortController();
  const abort = () => controller.abort();
  const timer = setTimeout(abort, 6000);
  signal?.addEventListener("abort", abort);
  if (signal?.aborted) abort();
  try {
    const response = await fetch("/api/" + path, {
      method, signal: controller.signal, credentials: "same-origin",
      headers: { Accept: "application/json", ...(body && { "Content-Type": "application/json" }), ...headers },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!response.ok) throw new ApiError(response.status);
    const data: unknown = response.status === 204 ? undefined : await response.json();
    return { data, headers: response.headers, status: response.status };
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", abort);
  }
}

export function version(headers: Headers, name: "Catalog" | "Planner") {
  const value = Number(headers.get("X-" + name + "-Version"));
  if (!Number.isSafeInteger(value) || value < 1) throw new Error("Missing version");
  return value;
}
