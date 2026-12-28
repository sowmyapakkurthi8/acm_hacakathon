import {
  BackendConfig,
  ChatHistoryTurn,
  ChatRequest,
  ChatResponse,
  HealthStatus,
  ImageAttachment,
  ResponseDepth,
  ResponseLanguage,
} from "../types/eco";
import { generateDemoResponse } from "./demoKnowledge";

export class EcoApiError extends Error {
  code?: string;
  status?: number;

  constructor(message: string, code?: string, status?: number) {
    super(message);
    this.name = "EcoApiError";
    this.code = code;
    this.status = status;
  }
}

export const normalizeBaseUrl = (rawUrl: string): string => {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return "";
  }
  return trimmed.replace(/\/+$/, "");
};

export const isValidBaseUrl = (rawUrl: string): boolean => {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export const buildEndpoint = (baseUrl: string, path: string): string => {
  const normalized = normalizeBaseUrl(baseUrl);
  return normalized ? `${normalized}${path}` : path;
};

export const getEnvDefaultBaseUrl = (): string => {
  const envUrl = import.meta.env.VITE_API_BASE_URL;
  return typeof envUrl === "string" ? normalizeBaseUrl(envUrl) : "";
};

export async function checkBackendHealth(baseUrl: string): Promise<HealthStatus> {
  const checkedAt = new Date().toISOString();

  if (!isValidBaseUrl(baseUrl)) {
    return {
      reachable: false,
      detail: "Enter a valid http:// or https:// backend URL.",
      checkedAt,
    };
  }

  const endpoint = buildEndpoint(baseUrl, "/api/health");

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    const res = await fetch(endpoint, {
      method: "GET",
      signal: controller.signal,
    });
    window.clearTimeout(timer);

    if (!res.ok) {
      return {
        reachable: false,
        detail: `Endpoint responded with HTTP ${res.status}.`,
        checkedAt,
      };
    }

    const data = await res.json().catch(() => ({}));
    return {
      reachable: true,
      service: typeof data.service === "string" ? data.service : "Connected API",
      geminiConfigured:
        typeof data.gemini_configured === "boolean"
          ? data.gemini_configured
          : undefined,
      detail:
        data.gemini_configured === false
          ? "Backend is reachable, but GEMINI_API_KEY is not configured yet."
          : "Backend is reachable and ready to serve /api/chat.",
      checkedAt,
    };
  } catch {
    return {
      reachable: false,
      detail: baseUrl.trim()
        ? "Could not reach the configured backend URL. Confirm the server is running and allows CORS."
        : "Could not reach /api/health on the current origin.",
      checkedAt,
    };
  }
}

export async function sendChatMessage(params: {
  message: string;
  conversationId: string;
  history: ChatHistoryTurn[];
  config: BackendConfig;
  language?: ResponseLanguage;
  depth?: ResponseDepth;
  image?: ImageAttachment | null;
}): Promise<ChatResponse> {
  const { message, conversationId, history, config, language, depth, image } = params;

  if (config.mode === "demo") {
    return generateDemoResponse(message, {
      hasImage: Boolean(image),
      language,
      depth,
    });
  }

  if (!isValidBaseUrl(config.apiBaseUrl)) {
    throw new EcoApiError(
      "The configured backend URL is invalid. Please enter an http:// or https:// URL.",
      "INVALID_URL"
    );
  }

  const endpoint = buildEndpoint(config.apiBaseUrl, "/api/chat");

  const payload: ChatRequest = {
    message,
    conversation_id: conversationId,
    history,
    language,
    depth,
    ...(image
      ? {
          image: {
            data: image.data,
            mime_type: image.mime_type,
          },
        }
      : {}),
  };

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new EcoApiError(
      config.apiBaseUrl.trim()
        ? "Could not connect to your external backend server. Verify it is running with CORS enabled, or switch to Demonstration Mode."
        : "Network error while reaching the EcoAssist API. Please retry or try Demonstration Mode.",
      "NETWORK_ERROR"
    );
  }

  let body: Record<string, unknown> = {};
  try {
    body = await response.json();
  } catch {
    // Keep empty object for fallback error reporting
  }

  if (!response.ok) {
    const errorMsg =
      typeof body.error === "string" && body.error.trim()
        ? body.error.trim()
        : `Backend request failed (HTTP ${response.status}).`;
    const code = typeof body.code === "string" ? body.code : `HTTP_${response.status}`;
    throw new EcoApiError(errorMsg, code, response.status);
  }

  if (typeof body.answer !== "string" || !body.answer.trim()) {
    throw new EcoApiError(
      "The backend returned an unexpected format. Ensure /api/chat returns an 'answer' string.",
      "INVALID_RESPONSE_SHAPE"
    );
  }

  return {
    answer: body.answer.trim(),
    recommendations: Array.isArray(body.recommendations)
      ? body.recommendations.filter((r): r is string => typeof r === "string")
      : [],
    sdgs: Array.isArray(body.sdgs)
      ? body.sdgs
          .filter(
            (s): s is { id: number; title: string; reason?: string } =>
              Boolean(s) &&
              typeof s === "object" &&
              typeof (s as { id?: unknown }).id === "number" &&
              typeof (s as { title?: unknown }).title === "string"
          )
          .map((s) => ({
            id: s.id,
            title: s.title,
            reason: typeof s.reason === "string" ? s.reason : undefined,
          }))
      : [],
    sources: Array.isArray(body.sources)
      ? body.sources.filter(
          (src): src is { title: string; url: string } =>
            Boolean(src) &&
            typeof src === "object" &&
            typeof (src as { title?: unknown }).title === "string" &&
            typeof (src as { url?: unknown }).url === "string"
        )
      : [],
    is_unknown: Boolean(body.is_unknown),
    topic: typeof body.topic === "string" ? body.topic : undefined,
    uncertainty_note:
      typeof body.uncertainty_note === "string" ? body.uncertainty_note : undefined,
    follow_ups: Array.isArray(body.follow_ups)
      ? body.follow_ups.filter((f): f is string => typeof f === "string").slice(0, 3)
      : [],
    conversation_id:
      typeof body.conversation_id === "string" ? body.conversation_id : conversationId,
    mode: "live",
  };
}
