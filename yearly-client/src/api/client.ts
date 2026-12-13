const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T | undefined> {
  const headers = new Headers(options.headers);
  if (!headers.has("Accept")) headers.set("Accept", "application/json");
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  } catch {
    throw new ApiError(
      `Unable to reach the Yearly API at ${API_BASE_URL}. Check that the backend is running and VITE_API_URL is correct.`,
    );
  }

  let text: string;
  try {
    text = await response.text();
  } catch {
    throw new ApiError("Unable to read the response from the Yearly API.");
  }

  let body: unknown;
  if (text.trim()) {
    try {
      body = JSON.parse(text);
    } catch {
      if (response.ok) {
        throw new ApiError("The Yearly API returned an invalid JSON response.");
      }
    }
  }

  if (!response.ok) {
    const bodyMessage =
      typeof body === "object" && body !== null && "error" in body
        ? String(body.error)
        : typeof body === "object" && body !== null && "message" in body
          ? String(body.message)
          : text.trim();
    throw new ApiError(
      bodyMessage || `The Yearly API returned HTTP ${response.status}.`,
      response.status,
    );
  }

  return body as T | undefined;
}

export function requireApiResponse<T>(body: T | undefined, resource: string): T {
  if (body === undefined) {
    throw new ApiError(`The Yearly API returned an empty ${resource} response.`);
  }
  return body;
}

export function getApiErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "An unexpected error occurred.";
}
