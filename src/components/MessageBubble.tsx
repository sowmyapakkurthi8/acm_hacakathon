import React, { useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Check,
  Copy,
  HelpCircle,
  Leaf,
  RotateCcw,
  Square,
  Volume2,
} from "lucide-react";
import { Message, SdgItem } from "../types/eco";
import { getSdgById } from "../data/sdgs";
import { RichText } from "./RichText";

interface MessageBubbleProps {
  message: Message;
  isActionSaved: (text: string) => boolean;
  onToggleSaveAction: (text: string, topic: string, sdgIds: number[]) => void;
  onOpenSdg: (sdgId: number) => void;
  onRetryPrompt?: (prompt: string) => void;
  onSwitchToDemo?: () => void;
  onQuickAsk?: (prompt: string) => void;
}

const isSafeExternalUrl = (url: string): boolean => {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
};

export function MessageBubble({
  message,
  isActionSaved,
  onToggleSaveAction,
  onOpenSdg,
  onRetryPrompt,
  onSwitchToDemo,
  onQuickAsk,
}: MessageBubbleProps) {
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const supportsSpeech =
    typeof window !== "undefined" && "speechSynthesis" in window;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const handleToggleSpeak = () => {
    if (!supportsSpeech) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const cleanText = message.content.replace(/\*\*/g, "").replace(/^- /gm, "");
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  if (message.role === "user") {
    return (
      <div className="flex justify-end animate-eco-in">
        <div className="max-w-[85%] md:max-w-[72%] space-y-2 rounded-2xl rounded-br-sm bg-[#1B4D3E] px-4 py-3 text-[15px] leading-[1.6] text-white">
          {message.imagePreview && (
            <div className="overflow-hidden rounded-xl border border-white/15 bg-black/10">
              <img
                src={message.imagePreview}
                alt={message.imageName ?? "Uploaded sustainability photo"}
                className="max-h-56 w-full object-cover"
              />
            </div>
          )}
          {message.content && (
            <div className="whitespace-pre-wrap break-words">{message.content}</div>
          )}
        </div>
      </div>
    );
  }

  // Error message presentation (never masks failures silently)
  if (message.error) {
    return (
      <div className="flex items-start gap-3 animate-eco-in">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E7C9C5] bg-[#FDF4F3] text-[#9E2A2B]">
          <AlertCircle className="h-4 w-4" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1 rounded-xl border border-[#E7C9C5] bg-[#FDF4F3] p-4">
          <p className="text-sm font-semibold text-[#6F1D1B]">
            Could not reach the live AI backend
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[#7F2F2D]">
            {message.error.message}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {message.error.retryPrompt && onRetryPrompt && (
              <button
                type="button"
                onClick={() => onRetryPrompt(message.error!.retryPrompt!)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8B4AF] bg-white px-3 py-1.5 text-xs font-medium text-[#6F1D1B] hover:bg-[#F9EAEA] transition-colors whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry</span>
              </button>
            )}
            {onSwitchToDemo && (
              <button
                type="button"
                onClick={onSwitchToDemo}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4D3E] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#143B2F] transition-colors whitespace-nowrap"
              >
                <span>Use Demonstration Mode</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const sdgs: SdgItem[] = message.sdgs ?? [];
  const sdgIds = sdgs.map((s) => s.id);
  const recommendations = message.recommendations ?? [];
  const sources = (message.sources ?? []).filter((s) => isSafeExternalUrl(s.url));
  const topicLabel = message.topic || (message.isUnknown ? "Out of Scope" : "Sustainability");

  return (
    <div className="flex items-start gap-3 animate-eco-in">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#DCE2D5] bg-white text-[#1B4D3E]">
        {message.isUnknown ? (
          <HelpCircle className="h-4 w-4 text-[#8A5A12]" aria-hidden="true" />
        ) : (
          <Leaf className="h-4 w-4" aria-hidden="true" />
        )}
      </div>

      <div className="min-w-0 flex-1 space-y-4">
        {/* Quiet unboxed metadata line */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64756A]">
          <span className="font-semibold text-[#16221C]">EcoAssist AI</span>
          <span aria-hidden="true">·</span>
          <span>{topicLabel}</span>
          {message.mode === "demo" && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#7C5210]">
                Demonstration mode
              </span>
            </>
          )}
        </div>

        {/* Main Answer */}
        <div
          className={
            message.isUnknown
              ? "rounded-xl border border-[#E7DEC4] bg-[#FBF8EE] p-4"
              : "text-[#16221C]"
          }
        >
          <RichText content={message.content} />

          {message.isUnknown && onQuickAsk && (
            <div className="mt-4 pt-3 border-t border-[#E7DEC4] flex flex-wrap gap-2">
              {[
                "How can I save water daily?",
                "How do I start composting?",
                "What drives climate change?",
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => onQuickAsk(suggestion)}
                  className="rounded-lg border border-[#DCE2D5] bg-white px-3 py-1.5 text-xs font-medium text-[#1B4D3E] hover:bg-[#E6EEE8] transition-colors whitespace-nowrap"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Uncertainty notice when applicable */}
        {message.uncertaintyNote && !message.isUnknown && (
          <p className="rounded-lg border border-[#E4E8DE] bg-[#F0F3EB]/70 px-3.5 py-2.5 text-[13px] leading-relaxed text-[#4B5D52]">
            <span className="font-semibold text-[#2E3F36]">Note on evidence: </span>
            {message.uncertaintyNote}
          </p>
        )}

        {/* Personalized Eco-Friendly Recommendations */}
        {recommendations.length > 0 && (
          <section aria-label="Recommended eco-friendly actions" className="pt-1">
            <h3 className="text-[13px] font-semibold text-[#16221C] mb-2.5">
              Recommended actions
            </h3>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {recommendations.map((actionText, idx) => {
                const saved = isActionSaved(actionText);
                return (
                  <div
                    key={`${message.id}-rec-${idx}`}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-[#DCE2D5] bg-white p-3.5"
                  >
                    <p className="text-[13.5px] leading-[1.55] text-[#24342C]">
                      {actionText}
                    </p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] font-mono tabular-nums text-[#64756A]">
                        Action {idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onToggleSaveAction(actionText, topicLabel, sdgIds)
                        }
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                          saved
                            ? "bg-[#E6EEE8] text-[#1B4D3E]"
                            : "text-[#4B5D52] hover:bg-[#F0F3EB] hover:text-[#16221C]"
                        }`}
                      >
                        {saved ? (
                          <>
                            <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Saved</span>
                          </>
                        ) : (
                          <>
                            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Save action</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Relevant UN SDGs */}
        {sdgs.length > 0 && (
          <section aria-label="Relevant UN Sustainable Development Goals" className="pt-1">
            <h3 className="text-[13px] font-semibold text-[#16221C] mb-2.5">
              Aligned UN Sustainable Development Goals
            </h3>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {sdgs.map((sdg) => {
                const def = getSdgById(sdg.id);
                const bg = def?.color ?? "#1B4D3E";
                return (
                  <button
                    key={`${message.id}-sdg-${sdg.id}`}
                    type="button"
                    onClick={() => onOpenSdg(sdg.id)}
                    className="group flex items-start gap-3 rounded-xl border border-[#DCE2D5] bg-white p-3 text-left transition-colors hover:border-[#B9C5AD] hover:bg-[#FAFBF8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]/40"
                  >
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-mono text-sm font-medium text-white tabular-nums"
                      style={{ backgroundColor: bg }}
                    >
                      {sdg.id}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-semibold text-[#16221C] leading-snug group-hover:text-[#1B4D3E] transition-colors">
                        SDG {sdg.id}: {def?.title ?? sdg.title}
                      </p>
                      {(sdg.reason || def?.environmentalFocus) && (
                        <p className="mt-1 text-xs leading-relaxed text-[#4B5D52]">
                          {sdg.reason || def?.environmentalFocus}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Institutional Sources */}
        {sources.length > 0 && (
          <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#4B5D52]">
            <span className="font-semibold text-[#16221C]">References</span>
            {sources.map((src, idx) => (
              <a
                key={`${message.id}-src-${idx}`}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#1B4D3E] hover:underline underline-offset-2"
              >
                <span>{src.title}</span>
                <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
              </a>
            ))}
          </div>
        )}

        {/* Follow-up Suggestions */}
        {message.followUps && message.followUps.length > 0 && onQuickAsk && (
          <section aria-label="Suggested follow-up questions" className="pt-1">
            <p className="mb-2 text-xs font-medium text-[#64756A]">
              Explore further
            </p>
            <div className="flex flex-wrap gap-2">
              {message.followUps.map((q) => (
                <button
                  key={`${message.id}-fu-${q}`}
                  type="button"
                  onClick={() => onQuickAsk(q)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE2D5] bg-white px-3 py-1.5 text-left text-xs font-medium text-[#16221C] hover:border-[#1B4D3E]/45 hover:bg-[#FAFBF8] transition-colors"
                >
                  <span>{q}</span>
                  <ArrowUpRight className="h-3 w-3 shrink-0 text-[#64756A]" aria-hidden="true" />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Quiet Utility Actions */}
        <div className="flex items-center gap-4 pt-1">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64756A] hover:text-[#16221C] transition-colors"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#1B4D3E]" aria-hidden="true" />
                <span className="text-[#1B4D3E]">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy response</span>
              </>
            )}
          </button>

          {supportsSpeech && (
            <button
              type="button"
              onClick={handleToggleSpeak}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64756A] hover:text-[#16221C] transition-colors"
            >
              {speaking ? (
                <>
                  <Square className="h-3 w-3 text-[#1B4D3E] fill-current" aria-hidden="true" />
                  <span className="text-[#1B4D3E]">Stop audio</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Listen</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
