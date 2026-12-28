import { BackendConfig, Conversation, SavedAction } from "../types/eco";
import { getEnvDefaultBaseUrl } from "../services/ecoApi";

const KEYS = {
  conversations: "ecoassist_conversations_v1",
  actions: "ecoassist_saved_actions_v1",
  config: "ecoassist_backend_config_v1",
};

const safeParse = <T>(raw: string | null, fallback: T): T => {
  if (!raw) {
    return fallback;
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

export function loadConversations(): Conversation[] {
  try {
    const parsed = safeParse<unknown>(localStorage.getItem(KEYS.conversations), []);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed as Conversation[];
  } catch {
    return [];
  }
}

export function saveConversations(conversations: Conversation[]): void {
  try {
    // Strip heavy base64 image data URLs before persisting to localStorage
    const light = conversations.map((conv) => ({
      ...conv,
      messages: conv.messages.map((msg) =>
        msg.imagePreview ? { ...msg, imagePreview: undefined } : msg
      ),
    }));
    localStorage.setItem(KEYS.conversations, JSON.stringify(light));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSavedActions(): SavedAction[] {
  try {
    const parsed = safeParse<unknown>(localStorage.getItem(KEYS.actions), []);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed as SavedAction[];
  } catch {
    return [];
  }
}

export function saveSavedActions(actions: SavedAction[]): void {
  try {
    localStorage.setItem(KEYS.actions, JSON.stringify(actions));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadBackendConfig(): BackendConfig {
  const defaultConfig: BackendConfig = {
    mode: "live",
    apiBaseUrl: getEnvDefaultBaseUrl(),
  };

  try {
    const parsed = safeParse<Partial<BackendConfig> | null>(
      localStorage.getItem(KEYS.config),
      null
    );
    if (!parsed || typeof parsed !== "object") {
      return defaultConfig;
    }
    return {
      mode: parsed.mode === "demo" ? "demo" : "live",
      apiBaseUrl:
        typeof parsed.apiBaseUrl === "string"
          ? parsed.apiBaseUrl
          : defaultConfig.apiBaseUrl,
    };
  } catch {
    return defaultConfig;
  }
}

export function saveBackendConfig(config: BackendConfig): void {
  try {
    localStorage.setItem(KEYS.config, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function createId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function formatRelativeTime(isoDate: string): string {
  const time = new Date(isoDate).getTime();
  if (Number.isNaN(time)) {
    return "";
  }
  const diffSec = Math.max(0, Math.floor((Date.now() - time) / 1000));
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(isoDate).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}
