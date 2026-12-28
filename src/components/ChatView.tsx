import React, { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  ImagePlus,
  Leaf,
  Mic,
  MicOff,
  X,
} from "lucide-react";
import {
  AppMode,
  ImageAttachment,
  Message,
  ResponseDepth,
  ResponseLanguage,
} from "../types/eco";
import {
  ENVIRONMENTAL_TOPICS,
  FEATURED_STARTER_PROMPTS,
  HERO_IMAGE,
} from "../data/topics";
import { MessageBubble } from "./MessageBubble";

interface ChatViewProps {
  messages: Message[];
  isLoading: boolean;
  mode: AppMode;
  language: ResponseLanguage;
  onChangeLanguage: (lang: ResponseLanguage) => void;
  depth: ResponseDepth;
  onChangeDepth: (depth: ResponseDepth) => void;
  onSendMessage: (text: string, image?: ImageAttachment | null) => void;
  isActionSaved: (text: string) => boolean;
  onToggleSaveAction: (text: string, topic: string, sdgIds: number[]) => void;
  onOpenSdg: (sdgId: number) => void;
  onOpenTopic: (topicId: string) => void;
  onOpenImpactLab: () => void;
  onSwitchToDemo: () => void;
}

const ALLOWED_MIMES = ["image/jpeg", "image/png", "image/webp"] as const;
const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

const getSpeechRecognitionCtor = (): (new () => SpeechRecognitionInstance) | null => {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

export function ChatView({
  messages,
  isLoading,
  mode,
  language,
  onChangeLanguage,
  depth,
  onChangeDepth,
  onSendMessage,
  isActionSaved,
  onToggleSaveAction,
  onOpenSdg,
  onOpenTopic,
  onOpenImpactLab,
  onSwitchToDemo,
}: ChatViewProps) {
  const [input, setInput] = useState("");
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [attachment, setAttachment] = useState<ImageAttachment | null>(null);
  const [attachError, setAttachError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const hasMessages = messages.length > 0;
  const voiceSupported = Boolean(getSpeechRecognitionCtor());

  useEffect(() => {
    if (hasMessages) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading, hasMessages]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 168)}px`;
  }, [input]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setAttachError(null);

    if (!ALLOWED_MIMES.includes(file.type as (typeof ALLOWED_MIMES)[number])) {
      setAttachError("Please choose a JPEG, PNG, or WebP photo.");
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setAttachError("Image must be 4 MB or smaller.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const commaIdx = result.indexOf(",");
      if (commaIdx === -1) {
        setAttachError("Could not read that image file.");
        return;
      }
      const base64Data = result.slice(commaIdx + 1);
      setAttachment({
        data: base64Data,
        mime_type: file.type as ImageAttachment["mime_type"],
        previewUrl: result,
        name: file.name,
      });
    };
    reader.onerror = () => setAttachError("Could not read that image file.");
    reader.readAsDataURL(file);
  };

  const handleToggleVoice = () => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    try {
      const recognition = new Ctor();
      recognition.lang =
        language === "te" ? "te-IN" : language === "hi" ? "hi-IN" : "en-US";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim();
        if (transcript) {
          setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };
      recognition.onerror = () => setListening(false);
      recognition.onend = () => setListening(false);

      recognitionRef.current = recognition;
      setListening(true);
      recognition.start();
    } catch {
      setListening(false);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = input.trim();
    if ((!trimmed && !attachment) || isLoading) return;
    onSendMessage(trimmed, attachment);
    setInput("");
    setAttachment(null);
    setAttachError(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const canSubmit = (Boolean(input.trim()) || Boolean(attachment)) && !isLoading;

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Scrollable conversation or welcome canvas */}
      <div className="eco-scroll flex-1 overflow-y-auto px-4 sm:px-6 lg:px-10 py-6">
        {!hasMessages ? (
          <div className="mx-auto max-w-5xl space-y-8 animate-eco-in">
            {/* Editorial Welcome Split */}
            <section className="grid gap-6 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-between gap-6 py-2">
                <div className="space-y-4">
                  <p className="text-xs font-medium text-[#4B5D52]">
                    AI for Sustainability · Text, Photo &amp; Multilingual Support
                  </p>
                  <h1 className="font-display text-[clamp(2rem,3.6vw,3.15rem)] font-semibold leading-[1.12] tracking-tight text-[#16221C] text-balance">
                    Practical guidance for climate, water, and daily sustainability.
                  </h1>
                  <p className="max-w-[54ch] text-[15.5px] leading-[1.65] text-[#4B5D52]">
                    Ask questions, snap a photo of packaging or waste to check recycling options, estimate your footprint in Impact Lab, and map every answer to UN SDGs.
                  </p>
                </div>

                {/* Starter questions grid */}
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {FEATURED_STARTER_PROMPTS.map((item) => (
                    <button
                      key={item.prompt}
                      type="button"
                      onClick={() => onSendMessage(item.prompt)}
                      className="group flex flex-col justify-between gap-2 rounded-xl border border-[#DCE2D5] bg-white p-3.5 text-left transition-colors hover:border-[#1B4D3E]/45 hover:bg-[#FAFBF8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]/40"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-[#4B5D52]">
                          {item.topic}
                        </span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 text-[#64756A] group-hover:text-[#1B4D3E] transition-colors shrink-0"
                          aria-hidden="true"
                        />
                      </div>
                      <p className="text-[13.5px] font-medium leading-snug text-[#16221C]">
                        {item.prompt}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="relative h-64 sm:h-72 lg:h-full min-h-[260px] w-full overflow-hidden rounded-2xl border border-[#DCE2D5] bg-[#E6EEE8]">
                  {!heroImgFailed ? (
                    <img
                      src={HERO_IMAGE.src}
                      alt={HERO_IMAGE.alt}
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#E6EEE8] via-[#F0F3EB] to-[#DCE6D9] p-6 text-center">
                      <Leaf className="h-10 w-10 text-[#1B4D3E]/70" />
                      <p className="mt-3 text-sm font-medium text-[#16221C]">
                        EcoAssist Sustainability Hub
                      </p>
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#16221C]/75 via-[#16221C]/25 to-transparent p-4">
                    <p className="text-xs font-medium text-white/95">
                      Supports English, Telugu &amp; Hindi responses, photo waste checks, and footprint estimation.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Quick Action Strip: Topics + Impact Lab */}
            <section className="border-t border-[#DCE2D5] pt-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-sans text-sm font-semibold text-[#16221C]">
                  Explore environmental topics
                </h2>
                <button
                  type="button"
                  onClick={onOpenImpactLab}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B4D3E] hover:underline underline-offset-2"
                >
                  <span>Estimate your footprint in Impact Lab</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {ENVIRONMENTAL_TOPICS.map((topic) => (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => onOpenTopic(topic.id)}
                    className="flex flex-col gap-1 rounded-xl border border-[#DCE2D5] bg-white px-3.5 py-3 text-left transition-colors hover:border-[#1B4D3E]/40 hover:bg-[#FAFBF8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]/40"
                  >
                    <span className="text-[13.5px] font-semibold text-[#16221C]">
                      {topic.title}
                    </span>
                    <span className="text-xs text-[#64756A] line-clamp-1">
                      SDGs {topic.sdgIds.join(", ")}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          </div>
        ) : (
          <div className="mx-auto max-w-3xl space-y-7 pb-4">
            {messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                message={msg}
                isActionSaved={isActionSaved}
                onToggleSaveAction={onToggleSaveAction}
                onOpenSdg={onOpenSdg}
                onRetryPrompt={(p) => onSendMessage(p)}
                onSwitchToDemo={mode === "live" ? onSwitchToDemo : undefined}
                onQuickAsk={(p) => onSendMessage(p)}
              />
            ))}

            {isLoading && (
              <div
                className="flex items-start gap-3 animate-eco-in"
                role="status"
                aria-live="polite"
              >
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#DCE2D5] bg-white text-[#1B4D3E]">
                  <Leaf className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="flex items-center gap-2 pt-2 text-sm text-[#4B5D52]">
                  <span>Researching sustainability guidance</span>
                  <span className="inline-flex items-center gap-1" aria-hidden="true">
                    <span className="eco-typing-dot h-1.5 w-1.5 rounded-full bg-[#1B4D3E]" />
                    <span className="eco-typing-dot h-1.5 w-1.5 rounded-full bg-[#1B4D3E]" />
                    <span className="eco-typing-dot h-1.5 w-1.5 rounded-full bg-[#1B4D3E]" />
                  </span>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Bottom Multiline Composer with Photo Scan, Voice, Language, Depth */}
      <div className="shrink-0 border-t border-[#DCE2D5] bg-[#F7F8F3]/95 backdrop-blur px-4 sm:px-6 lg:px-10 py-3">
        <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-2">
          {/* Compact preference bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1 rounded-lg bg-[#E9EDE3] p-0.5">
              {(["concise", "detailed"] as ResponseDepth[]).map((modeOpt) => (
                <button
                  key={modeOpt}
                  type="button"
                  onClick={() => onChangeDepth(modeOpt)}
                  className={`rounded-md px-2.5 py-1 text-[11.5px] font-medium capitalize transition-colors whitespace-nowrap ${
                    depth === modeOpt
                      ? "bg-white text-[#16221C] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                      : "text-[#4B5D52] hover:text-[#16221C]"
                  }`}
                >
                  {modeOpt}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="response-lang-select" className="sr-only">
                Response language
              </label>
              <select
                id="response-lang-select"
                value={language}
                onChange={(e) => onChangeLanguage(e.target.value as ResponseLanguage)}
                className="rounded-lg border border-[#DCE2D5] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#16221C] focus:border-[#1B4D3E] focus:outline-none"
              >
                <option value="en">English</option>
                <option value="te">తెలుగు (Telugu)</option>
                <option value="hi">हिन्दी (Hindi)</option>
              </select>
            </div>
          </div>

          {/* Attached image preview */}
          {attachment && (
            <div className="flex items-center gap-3 rounded-xl border border-[#DCE2D5] bg-white p-2">
              <img
                src={attachment.previewUrl}
                alt="Selected upload preview"
                className="h-12 w-12 rounded-lg object-cover border border-[#E7ECE2]"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-[#16221C]">
                  {attachment.name ?? "Attached photo"}
                </p>
                <p className="text-[11px] text-[#64756A]">
                  Ready to scan for recycling, reuse, and SDG guidance
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAttachment(null)}
                aria-label="Remove attached photo"
                className="flex h-7 w-7 items-center justify-center rounded-md text-[#64756A] hover:bg-[#F0F3EB] hover:text-[#16221C]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {attachError && (
            <p className="px-1 text-xs text-[#9E2A2B]">{attachError}</p>
          )}

          {/* Main Input Box */}
          <div className="flex items-end gap-1.5 rounded-2xl border border-[#C8D1BE] bg-white p-2 pl-2.5 shadow-[0_2px_8px_rgba(22,34,28,0.04)] focus-within:border-[#1B4D3E] focus-within:ring-2 focus-within:ring-[#1B4D3E]/15 transition-all">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Attach photo to check recyclability or sustainability"
              aria-label="Attach photo"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#4B5D52] hover:bg-[#F0F3EB] hover:text-[#1B4D3E] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]/40"
            >
              <ImagePlus className="h-[18px] w-[18px]" />
            </button>

            <label htmlFor="eco-chat-input" className="sr-only">
              Ask an environmental sustainability question
            </label>
            <textarea
              id="eco-chat-input"
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                attachment
                  ? "Ask what to do with this item (or press Send to scan)..."
                  : "Ask about water saving, clean energy, composting, or attach a photo..."
              }
              className="eco-scroll max-h-40 min-h-[28px] w-full resize-none bg-transparent py-1.5 text-[15px] leading-snug text-[#16221C] placeholder:text-[#64756A] focus:outline-none"
            />

            {voiceSupported && (
              <button
                type="button"
                onClick={handleToggleVoice}
                title={listening ? "Stop voice input" : "Speak your question"}
                aria-label={listening ? "Stop voice input" : "Start voice input"}
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]/40 ${
                  listening
                    ? "bg-[#FDF4F3] text-[#9E2A2B]"
                    : "text-[#4B5D52] hover:bg-[#F0F3EB] hover:text-[#1B4D3E]"
                }`}
              >
                {listening ? (
                  <MicOff className="h-[18px] w-[18px]" />
                ) : (
                  <Mic className="h-[18px] w-[18px]" />
                )}
              </button>
            )}

            <button
              type="submit"
              disabled={!canSubmit}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1B4D3E] text-white transition-colors hover:bg-[#143B2F] disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]/50"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11.5px] text-[#64756A]">
            <span>
              {listening
                ? "Listening... speak your sustainability question now."
                : "Enter to send · Shift+Enter for new line."}
            </span>
            {mode === "demo" ? (
              <span className="font-medium text-[#7C5210]">
                Demonstration mode active — sample curated responses
              </span>
            ) : (
              <span>
                Answers note scientific uncertainty when evidence varies.
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
