
const API_URL = process.env.NEXT_PUBLIC_API_URL;
const API_TIMEOUT = 15_000;

function getXsrfToken(): string {
  if (typeof document === "undefined") return "";

  const cookie = document.cookie
    .split("; ")
    .find((item) => item.startsWith("XSRF-TOKEN="));

  return cookie
    ? decodeURIComponent(cookie.substring("XSRF-TOKEN=".length))
    : "";
}

interface ApiOptions {
  method?: string;
  body?: unknown;
}

export async function apiRequest<T>(
  endpoint: string,
  options: ApiOptions = {}
): Promise<T> {
  if (!API_URL) {
    throw new Error("API URL is not configured.");
  }

  const method = options.method ?? "GET";

  const isFormData =
    typeof FormData !== "undefined" &&
    options.body instanceof FormData;

  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (options.body !== undefined && !isFormData) {
    headers["Content-Type"] = "application/json";
  }

  if (!["GET", "HEAD", "OPTIONS"].includes(method.toUpperCase())) {
    const token = getXsrfToken();

    if (token) {
      headers["X-XSRF-TOKEN"] = token;
    }
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(),
    API_TIMEOUT
  );

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method,
      headers,
      credentials: "include",
      body:
        options.body === undefined
          ? undefined
          : isFormData
            ? options.body as FormData
            : JSON.stringify(options.body),
      signal: controller.signal,
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(
        data?.message || "حدث خطأ أثناء الاتصال بالخادم."
      );
    }

    return data as T;
  } catch (err: unknown) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error(
        "انتهت مهلة الاتصال بالخادم بعد 15 ثانية. تحقق من استجابة الخادم."
      );
    }

    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}
