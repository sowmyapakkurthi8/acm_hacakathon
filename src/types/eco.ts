export type ResponseLanguage = "en" | "te" | "hi";
export type ResponseDepth = "concise" | "detailed";

export interface ImageAttachment {
  data: string; // raw base64 without data: prefix
  mime_type: "image/jpeg" | "image/png" | "image/webp";
  previewUrl?: string; // local object/data URL for rendering in chat
  name?: string;
}

export interface SdgItem {
  id: number;
  title: string;
  reason?: string;
}

export interface SourceItem {
  title: string;
  url: string;
}

export interface ChatHistoryTurn {
  role: "user" | "assistant";
  content: string;
}

export interface ChatRequest {
  message: string;
  conversation_id?: string;
  history?: ChatHistoryTurn[];
  language?: ResponseLanguage;
  depth?: ResponseDepth;
  image?: {
    data: string;
    mime_type: "image/jpeg" | "image/png" | "image/webp";
  };
}

export interface ChatResponse {
  answer: string;
  recommendations: string[];
  sdgs: SdgItem[];
  sources: SourceItem[];
  is_unknown: boolean;
  topic?: string;
  uncertainty_note?: string;
  follow_ups?: string[];
  conversation_id?: string;
  mode?: "live" | "demo";
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  imagePreview?: string;
  imageName?: string;
  recommendations?: string[];
  sdgs?: SdgItem[];
  sources?: SourceItem[];
  followUps?: string[];
  isUnknown?: boolean;
  topic?: string;
  uncertaintyNote?: string;
  mode?: "live" | "demo";
  error?: {
    message: string;
    code?: string;
    retryPrompt?: string;
  };
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: Message[];
}

export interface SavedAction {
  id: string;
  text: string;
  topic: string;
  sdgIds: number[];
  completed: boolean;
  savedAt: string;
}

export type AppMode = "live" | "demo";

export interface BackendConfig {
  mode: AppMode;
  apiBaseUrl: string;
}

export interface HealthStatus {
  reachable: boolean;
  service?: string;
  geminiConfigured?: boolean;
  detail: string;
  checkedAt: string;
}

export type AppView = "chat" | "impact" | "topics" | "sdgs" | "actions" | "backend";
