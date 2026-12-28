import React, { useMemo, useState } from "react";
import { ArrowUpRight, Leaf } from "lucide-react";
import { ENVIRONMENTAL_TOPICS, EnvironmentalTopic } from "../data/topics";
import { getSdgById } from "../data/sdgs";

interface TopicsViewProps {
  initialTopicId?: string | null;
  onAskPrompt: (prompt: string) => void;
  onOpenSdg: (sdgId: number) => void;
}

export function TopicsView({
  initialTopicId,
  onAskPrompt,
  onOpenSdg,
}: TopicsViewProps) {
  const [selectedId, setSelectedId] = useState<string>(
    initialTopicId || ENVIRONMENTAL_TOPICS[0].id
  );
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const selectedTopic: EnvironmentalTopic = useMemo(() => {
    return (
      ENVIRONMENTAL_TOPICS.find((t) => t.id === selectedId) ??
      ENVIRONMENTAL_TOPICS[0]
    );
  }, [selectedId]);

  const visualTopics = useMemo(
    () => ENVIRONMENTAL_TOPICS.filter((t) => Boolean(t.imageUrl)),
    []
  );
  const editorialTopics = useMemo(
    () => ENVIRONMENTAL_TOPICS.filter((t) => !t.imageUrl),
    []
  );

  return (
    <div className="eco-scroll h-full overflow-y-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8">
      <div className="mx-auto max-w-5xl space-y-8 animate-eco-in">
        {/* Page Heading */}
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#16221C] text-balance">
            Environmental Knowledge Guide
          </h1>
          <p className="text-[15px] leading-relaxed text-[#4B5D52]">
            Explore eight core sustainability topics. Select any domain to review key principles, related UN SDGs, and ready-to-ask questions.
          </p>
        </div>

        {/* 3 Visual Feature Topic Cards */}
        <section className="grid gap-4 md:grid-cols-3">
          {visualTopics.map((topic) => {
            const isSelected = topic.id === selectedTopic.id;
            const failed = failedImages[topic.id];
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => setSelectedId(topic.id)}
                className={`group flex flex-col overflow-hidden rounded-2xl border text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]/40 ${
                  isSelected
                    ? "border-[#1B4D3E] bg-white shadow-[0_2px_10px_rgba(27,77,62,0.08)]"
                    : "border-[#DCE2D5] bg-white hover:border-[#B9C5AD]"
                }`}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#E6EEE8]">
                  {topic.imageUrl && !failed ? (
                    <img
                      src={topic.imageUrl}
                      alt={topic.imageAlt ?? topic.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [topic.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#E6EEE8] to-[#DCE6D9]">
                      <Leaf className="h-8 w-8 text-[#1B4D3E]/60" />
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-1.5 p-4">
                  <span className="text-[11.5px] font-mono text-[#64756A] tabular-nums">
                    SDGs {topic.sdgIds.join(" · ")}
                  </span>
                  <h2 className="font-sans text-[15.5px] font-semibold text-[#16221C]">
                    {topic.title}
                  </h2>
                  <p className="text-[13px] leading-relaxed text-[#4B5D52]">
                    {topic.shortDesc}
                  </p>
                </div>
              </button>
            );
          })}
        </section>

        {/* Remaining 5 Core Domains (Clean Typographic Cards) */}
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {editorialTopics.map((topic) => {
            const isSelected = topic.id === selectedTopic.id;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => setSelectedId(topic.id)}
                className={`flex flex-col gap-1.5 rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]/40 ${
                  isSelected
                    ? "border-[#1B4D3E] bg-[#E6EEE8]/60"
                    : "border-[#DCE2D5] bg-white hover:border-[#B9C5AD]"
                }`}
              >
                <span className="text-[11px] font-mono text-[#64756A] tabular-nums">
                  SDGs {topic.sdgIds.join(", ")}
                </span>
                <span className="text-sm font-semibold text-[#16221C]">
                  {topic.title}
                </span>
                <span className="text-xs leading-snug text-[#4B5D52] line-clamp-2">
                  {topic.shortDesc}
                </span>
              </button>
            );
          })}
        </section>

        {/* Selected Topic Detail Surface */}
        <section className="rounded-2xl border border-[#DCE2D5] bg-white p-6 sm:p-8 space-y-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between border-b border-[#E7ECE2] pb-5">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-medium text-[#4B5D52]">
                Selected topic overview
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#16221C]">
                {selectedTopic.title}
              </h2>
              <p className="text-[15px] leading-[1.68] text-[#24342C]">
                {selectedTopic.overview}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onAskPrompt(selectedTopic.prompts[0])}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#1B4D3E] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#143B2F] transition-colors whitespace-nowrap"
            >
              <span>Ask in Assistant</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid gap-8 md:grid-cols-12">
            {/* Key takeaways */}
            <div className="md:col-span-6 space-y-3">
              <h3 className="text-sm font-semibold text-[#16221C]">
                Core sustainability principles
              </h3>
              <ul className="space-y-2.5 pl-4 list-disc marker:text-[#1B4D3E]/70">
                {selectedTopic.keyTakeaways.map((point) => (
                  <li
                    key={point}
                    className="text-[14px] leading-relaxed text-[#24342C]"
                  >
                    {point}
                  </li>
                ))}
              </ul>

              {/* Linked SDGs */}
              <div className="pt-4">
                <h3 className="text-sm font-semibold text-[#16221C] mb-2.5">
                  Related UN SDGs
                </h3>
                <div className="flex flex-wrap gap-2">
                  {selectedTopic.sdgIds.map((id) => {
                    const sdg = getSdgById(id);
                    if (!sdg) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onOpenSdg(id)}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#DCE2D5] bg-[#FAFBF8] px-3 py-1.5 text-xs font-medium text-[#16221C] hover:border-[#1B4D3E]/40 transition-colors whitespace-nowrap"
                      >
                        <span
                          className="h-2.5 w-2.5 rounded-sm shrink-0"
                          style={{ backgroundColor: sdg.color }}
                          aria-hidden="true"
                        />
                        <span className="font-mono tabular-nums">SDG {sdg.id}</span>
                        <span className="text-[#4B5D52]">{sdg.shortTitle}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Suggested Prompts */}
            <div className="md:col-span-6 space-y-3">
              <h3 className="text-sm font-semibold text-[#16221C]">
                Suggested questions
              </h3>
              <div className="space-y-2">
                {selectedTopic.prompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => onAskPrompt(prompt)}
                    className="group flex w-full items-center justify-between gap-3 rounded-xl border border-[#DCE2D5] bg-[#FAFBF8] px-4 py-3 text-left text-[13.5px] font-medium text-[#16221C] transition-colors hover:border-[#1B4D3E]/45 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]/40"
                  >
                    <span>{prompt}</span>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[#64756A] group-hover:text-[#1B4D3E] transition-colors"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
