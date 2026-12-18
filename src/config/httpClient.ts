import { environment } from "@/config/environment";
import { isRecord } from "@/utils/isRecord";

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal | undefined;
}

export class HttpError extends Error {
  readonly status: number;
  readonly detail: unknown;

  constructor(status: number, payload: unknown) {
    const detail = isRecord(payload) ? payload.detail : undefined;
    const mensaje =
      typeof detail === "string"
        ? detail
        : isRecord(detail)
          ? detail.mensaje
          : undefined;
    const campos =
      isRecord(payload) && Array.isArray(payload.campos)
        ? payload.campos.filter((campo) => typeof campo === "string")
        : [];
    super(
      [
        typeof mensaje === "string" && mensaje.trim()
          ? mensaje
          : `El orquestador respondió con HTTP ${status}.`,
        campos.join(", "),
      ]
        .filter(Boolean)
        .join(" "),
    );
    this.status = status;
    this.detail = detail;
  }
}

export const httpClient = {
  async request(path: string, options: RequestOptions = {}): Promise<unknown> {
    const headers: Record<string, string> = { Accept: "application/json" };
    const init: RequestInit = { method: options.method ?? "GET", headers };
    if (options.signal) init.signal = options.signal;
    if (options.body !== undefined) {
      if (options.body instanceof FormData) {
        init.body = options.body;
      } else {
        headers["Content-Type"] = "application/json";
        init.body = JSON.stringify(options.body);
      }
    }

    let response: Response;
    const url = /^https?:\/\//i.test(path)
      ? path
      : environment.apiBaseUrl.replace(/\/+$/, "") +
        "/" +
        path.replace(/^\//, "");
    try {
      response = await fetch(url, init);
    } catch (error) {
      if (options.signal?.aborted) throw error;
      throw new Error(
        "No se pudo conectar con el orquestador. Comprueba que esté en ejecución.",
        { cause: error },
      );
    }
    if (!response.ok) {
      throw new HttpError(
        response.status,
        await response.json().catch(() => null),
      );
    }
    const payload: unknown = await response.json();
    return payload;
  },
};
