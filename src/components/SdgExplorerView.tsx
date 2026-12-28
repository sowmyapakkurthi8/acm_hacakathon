import React, { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { UN_SDGS, SdgDefinition } from "../data/sdgs";

interface SdgExplorerViewProps {
  initialSdgId?: number | null;
  onAskSdg: (prompt: string) => void;
}

export function SdgExplorerView({
  initialSdgId,
  onAskSdg,
}: SdgExplorerViewProps) {
  const [filterMode, setFilterMode] = useState<"environmental" | "all">("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<number>(initialSdgId ?? 13);

  useEffect(() => {
    if (initialSdgId) {
      setSelectedId(initialSdgId);
      setFilterMode("all");
    }
  }, [initialSdgId]);

  const filteredSdgs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return UN_SDGS.filter((sdg) => {
      if (filterMode === "environmental" && !sdg.coreEnvironmental) {
        return false;
      }
      if (!q) return true;
      return (
        String(sdg.id).includes(q) ||
        sdg.title.toLowerCase().includes(q) ||
        sdg.summary.toLowerCase().includes(q) ||
        sdg.environmentalFocus.toLowerCase().includes(q)
      );
    });
  }, [filterMode, query]);

  const selectedSdg: SdgDefinition = useMemo(
    () => UN_SDGS.find((s) => s.id === selectedId) ?? UN_SDGS[12],
    [selectedId]
  );

  return (
    <div className="eco-scroll h-full overflow-y-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8">
      <div className="mx-auto max-w-5xl space-y-6 animate-eco-in">
        {/* Header & Filter Row */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2 max-w-2xl">
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#16221C] text-balance">
              UN Sustainable Development Goals
            </h1>
            <p className="text-[15px] leading-relaxed text-[#4B5D52]">
              Every question in EcoAssist AI maps to relevant UN 2030 Agenda goals so you can connect daily actions to global targets.
            </p>
          </div>
        </div>

        {/* Selected SDG Spotlight */}
        <section className="rounded-2xl border border-[#DCE2D5] bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <div
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl font-mono text-2xl font-medium text-white tabular-nums"
              style={{ backgroundColor: selectedSdg.color }}
            >
              {selectedSdg.id}
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-xs font-medium text-[#64756A]">
                SDG {selectedSdg.id} of 17
                {selectedSdg.coreEnvironmental ? " · Core environmental goal" : ""}
              </p>
              <h2 className="font-display text-2xl font-semibold text-[#16221C]">
                {selectedSdg.title}
              </h2>
              <p className="text-[14.5px] leading-relaxed text-[#24342C]">
                {selectedSdg.summary}
              </p>
              <p className="text-[13.5px] leading-relaxed text-[#4B5D52]">
                <span className="font-semibold text-[#16221C]">
                  Environmental connection:{" "}
                </span>
                {selectedSdg.environmentalFocus}
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onAskSdg(selectedSdg.sampleQuestion)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B4D3E] px-4 py-2 text-sm font-medium text-white hover:bg-[#143B2F] transition-colors whitespace-nowrap"
                >
                  <span>Ask about SDG {selectedSdg.id}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Controls Bar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex items-center gap-1 rounded-lg bg-[#E9EDE3] p-1 self-start">
            <button
              type="button"
              onClick={() => setFilterMode("all")}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                filterMode === "all"
                  ? "bg-white text-[#16221C] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                  : "text-[#4B5D52] hover:text-[#16221C]"
              }`}
            >
              All 17 goals
            </button>
            <button
              type="button"
              onClick={() => setFilterMode("environmental")}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                filterMode === "environmental"
                  ? "bg-white text-[#16221C] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                  : "text-[#4B5D52] hover:text-[#16221C]"
              }`}
            >
              Core environmental
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <label htmlFor="sdg-search" className="sr-only">
              Search UN SDGs
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64756A]"
              aria-hidden="true"
            />
            <input
              id="sdg-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search goal number or title"
              className="w-full rounded-lg border border-[#DCE2D5] bg-white pl-9 pr-3 py-2 text-sm text-[#16221C] placeholder:text-[#64756A] focus:border-[#1B4D3E] focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/15"
            />
          </div>
        </div>

        {/* SDG Grid */}
        {filteredSdgs.length === 0 ? (
          <div className="rounded-xl border border-[#DCE2D5] bg-white p-8 text-center">
            <p className="text-sm text-[#4B5D52]">
              No UN SDGs match your search. Clear the filter to view all 17 goals.
            </p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSdgs.map((sdg) => {
              const isSelected = sdg.id === selectedSdg.id;
              return (
                <button
                  key={sdg.id}
                  type="button"
                  onClick={() => setSelectedId(sdg.id)}
                  className={`flex items-start gap-3.5 rounded-xl border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]/40 ${
                    isSelected
                      ? "border-[#1B4D3E] bg-white shadow-[0_2px_8px_rgba(27,77,62,0.07)]"
                      : "border-[#DCE2D5] bg-white hover:border-[#B9C5AD]"
                  }`}
                >
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg font-mono text-sm font-medium text-white tabular-nums"
                    style={{ backgroundColor: sdg.color }}
                  >
                    {sdg.id}
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <h3 className="text-[14px] font-semibold text-[#16221C] leading-snug">
                      {sdg.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#4B5D52] line-clamp-2">
                      {sdg.environmentalFocus}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
