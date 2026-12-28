import React, { useState } from "react";
import { Check, Copy, RefreshCw } from "lucide-react";
import { BackendConfig, HealthStatus } from "../types/eco";
import { checkBackendHealth, isValidBaseUrl } from "../services/ecoApi";

interface BackendViewProps {
  config: BackendConfig;
  onUpdateConfig: (next: BackendConfig) => void;
}

const REQUEST_SAMPLE = `{
  "message": "How can I save water?",
  "conversation_id": "conv_123"
}`;

const RESPONSE_SAMPLE = `{
  "answer": "You can save water by...",
  "recommendations": [
    "Fix leaking taps promptly",
    "Reuse clean vegetable rinse water for plants"
  ],
  "sdgs": [
    {
      "id": 6,
      "title": "Clean Water and Sanitation",
      "reason": "Reduces avoidable freshwater demand."
    }
  ],
  "sources": [],
  "is_unknown": false,
  "topic": "Water Conservation"
}`;

const FASTAPI_SNIPPET = `from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Restrict to your Netlify URL in production
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str
    conversation_id: str | None = None

@app.get("/api/health")
def health():
    return {"status": "ok", "service": "EcoAssist FastAPI", "gemini_configured": True}

@app.post("/api/chat")
def chat(req: ChatRequest):
    # Call Gemini server-side using GEMINI_API_KEY env var
    return {
        "answer": "...",
        "recommendations": ["Fix leaking taps"],
        "sdgs": [{"id": 6, "title": "Clean Water and Sanitation"}],
        "sources": [],
        "is_unknown": False,
        "topic": "Water Conservation",
    }`;

export function BackendView({ config, onUpdateConfig }: BackendViewProps) {
  const [urlDraft, setUrlDraft] = useState(config.apiBaseUrl);
  const [checking, setChecking] = useState(false);
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [savedToast, setSavedToast] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const urlValid = isValidBaseUrl(urlDraft);

  const handleSaveUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlValid) return;
    onUpdateConfig({
      ...config,
      apiBaseUrl: urlDraft.trim().replace(/\/+$/, ""),
    });
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2000);
  };

  const handleResetUrl = () => {
    setUrlDraft("");
    onUpdateConfig({
      ...config,
      apiBaseUrl: "",
    });
    setHealth(null);
  };

  const handleTestHealth = async () => {
    if (!urlValid) return;
    setChecking(true);
    const result = await checkBackendHealth(urlDraft);
    setHealth(result);
    setChecking(false);
  };

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="eco-scroll h-full overflow-y-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8">
      <div className="mx-auto max-w-4xl space-y-8 animate-eco-in">
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#16221C]">
            API &amp; Backend Integration
          </h1>
          <p className="text-[15px] leading-relaxed text-[#4B5D52]">
            The frontend is decoupled from backend logic. Use the built-in Express Gemini server, connect a separate Python Flask/FastAPI service, or toggle Demonstration Mode for offline previews.
          </p>
        </div>

        {/* Operating Mode */}
        <section className="rounded-2xl border border-[#DCE2D5] bg-white p-5 sm:p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="font-sans text-base font-semibold text-[#16221C]">
              Response mode
            </h2>
            <p className="text-sm text-[#4B5D52]">
              Demonstration Mode is always labelled explicitly and uses curated educational guidance rather than live AI calls.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onUpdateConfig({ ...config, mode: "live" })}
              className={`rounded-xl border p-4 text-left transition-all ${
                config.mode === "live"
                  ? "border-[#1B4D3E] bg-[#E6EEE8]/55"
                  : "border-[#DCE2D5] bg-[#FAFBF8] hover:border-[#B9C5AD]"
              }`}
            >
              <p className="text-sm font-semibold text-[#16221C]">
                Live Backend API
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#4B5D52]">
                Sends POST /api/chat requests to the configured backend server using server-side Gemini credentials.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onUpdateConfig({ ...config, mode: "demo" })}
              className={`rounded-xl border p-4 text-left transition-all ${
                config.mode === "demo"
                  ? "border-[#9C6B19] bg-[#FBF8EE]"
                  : "border-[#DCE2D5] bg-[#FAFBF8] hover:border-[#B9C5AD]"
              }`}
            >
              <p className="text-sm font-semibold text-[#16221C]">
                Demonstration Mode
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#4B5D52]">
                Runs curated responses locally for all 8 environmental domains and out-of-domain queries with clear labels.
              </p>
            </button>
          </div>
        </section>

        {/* Backend URL Configuration */}
        <section className="rounded-2xl border border-[#DCE2D5] bg-white p-5 sm:p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="font-sans text-base font-semibold text-[#16221C]">
              Backend endpoint URL
            </h2>
            <p className="text-sm text-[#4B5D52]">
              Leave blank to use this app&apos;s built-in <span className="font-mono text-xs">/api/chat</span> server, or enter an external Flask/FastAPI origin (or set <span className="font-mono text-xs">VITE_API_BASE_URL</span>).
            </p>
          </div>

          <form onSubmit={handleSaveUrl} className="space-y-3">
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <label htmlFor="backend-url-input" className="sr-only">
                Backend base URL
              </label>
              <input
                id="backend-url-input"
                type="text"
                value={urlDraft}
                onChange={(e) => setUrlDraft(e.target.value)}
                placeholder="Same-origin built-in server (or e.g. http://localhost:8000)"
                className="min-w-0 flex-1 rounded-lg border border-[#DCE2D5] bg-[#FAFBF8] px-3.5 py-2.5 font-mono text-xs text-[#16221C] placeholder:font-sans placeholder:text-[#64756A] focus:border-[#1B4D3E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/15"
              />
              <button
                type="submit"
                disabled={!urlValid}
                className="rounded-lg bg-[#1B4D3E] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#143B2F] disabled:opacity-45 transition-colors whitespace-nowrap"
              >
                Save URL
              </button>
              <button
                type="button"
                onClick={handleTestHealth}
                disabled={checking || !urlValid}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#DCE2D5] bg-white px-4 py-2.5 text-sm font-medium text-[#16221C] hover:bg-[#FAFBF8] disabled:opacity-45 transition-colors whitespace-nowrap"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${checking ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                <span>Test connection</span>
              </button>
            </div>

            {!urlValid && (
              <p className="text-xs text-[#9E2A2B]">
                Please enter a valid URL starting with http:// or https://, or leave empty for the built-in server.
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64756A]">
              <span>
                Active chat endpoint:{" "}
                <code className="font-mono text-[#16221C]">
                  {config.apiBaseUrl ? `${config.apiBaseUrl}/api/chat` : "/api/chat"}
                </code>
              </span>
              <div className="flex items-center gap-3">
                {savedToast && (
                  <span className="font-medium text-[#1B4D3E]">Saved</span>
                )}
                {urlDraft && (
                  <button
                    type="button"
                    onClick={handleResetUrl}
                    className="underline underline-offset-2 hover:text-[#16221C]"
                  >
                    Use built-in server
                  </button>
                )}
              </div>
            </div>
          </form>

          {health && (
            <div
              className={`rounded-xl border p-3.5 text-xs leading-relaxed ${
                health.reachable
                  ? "border-[#C6DAC9] bg-[#F2F7F3] text-[#1D3E2E]"
                  : "border-[#E7C9C5] bg-[#FDF4F3] text-[#6F1D1B]"
              }`}
            >
              <p className="font-semibold">
                {health.reachable
                  ? `Connected · ${health.service ?? "API Server"}`
                  : "Connection check failed"}
              </p>
              <p className="mt-0.5">{health.detail}</p>
            </div>
          )}
        </section>

        {/* Expected API Contract */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#16221C]">
            Contract for external Flask / FastAPI backend
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="overflow-hidden rounded-2xl border border-[#DCE2D5] bg-white">
              <div className="flex items-center justify-between border-b border-[#E7ECE2] px-4 py-2.5">
                <span className="font-mono text-xs font-medium text-[#16221C]">
                  POST /api/chat · Request
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy("req", REQUEST_SAMPLE)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#4B5D52] hover:text-[#16221C]"
                >
                  {copiedKey === "req" ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#1B4D3E]" />
                      <span className="text-[#1B4D3E]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="eco-scroll overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[#24342C]">
                {REQUEST_SAMPLE}
              </pre>
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#DCE2D5] bg-white">
              <div className="flex items-center justify-between border-b border-[#E7ECE2] px-4 py-2.5">
                <span className="font-mono text-xs font-medium text-[#16221C]">
                  200 OK · Response JSON
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy("res", RESPONSE_SAMPLE)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#4B5D52] hover:text-[#16221C]"
                >
                  {copiedKey === "res" ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#1B4D3E]" />
                      <span className="text-[#1B4D3E]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="eco-scroll overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[#24342C]">
                {RESPONSE_SAMPLE}
              </pre>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#DCE2D5] bg-white">
            <div className="flex items-center justify-between border-b border-[#E7ECE2] px-4 py-2.5">
              <span className="font-mono text-xs font-medium text-[#16221C]">
                Minimal Python FastAPI starter
              </span>
              <button
                type="button"
                onClick={() => handleCopy("py", FASTAPI_SNIPPET)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#4B5D52] hover:text-[#16221C]"
              >
                {copiedKey === "py" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#1B4D3E]" />
                    <span className="text-[#1B4D3E]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <pre className="eco-scroll overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[#24342C]">
              {FASTAPI_SNIPPET}
            </pre>
          </div>
        </section>
      </div>
    </div>
  );
}
