import React, { useMemo, useState } from "react";
import { Check, Download, Plus, Trash2 } from "lucide-react";
import { SavedAction } from "../types/eco";

interface ActionPlanViewProps {
  actions: SavedAction[];
  onToggleComplete: (id: string) => void;
  onRemoveAction: (id: string) => void;
  onAddCustomAction: (text: string, topic: string) => void;
  onOpenChat: () => void;
}

export function ActionPlanView({
  actions,
  onToggleComplete,
  onRemoveAction,
  onAddCustomAction,
  onOpenChat,
}: ActionPlanViewProps) {
  const [filter, setFilter] = useState<"all" | "pending" | "completed">("all");
  const [newActionText, setNewActionText] = useState("");
  const [newActionTopic, setNewActionTopic] = useState("Personal Habit");

  const completedCount = useMemo(
    () => actions.filter((a) => a.completed).length,
    [actions]
  );

  const visibleActions = useMemo(() => {
    if (filter === "pending") return actions.filter((a) => !a.completed);
    if (filter === "completed") return actions.filter((a) => a.completed);
    return actions;
  }, [actions, filter]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newActionText.trim();
    if (!trimmed) return;
    onAddCustomAction(trimmed, newActionTopic);
    setNewActionText("");
  };

  const handleExport = () => {
    const lines = [
      "# EcoAssist AI — Personal Sustainability Action Plan",
      "",
      ...actions.map(
        (a) =>
          `- [${a.completed ? "x" : " "}] ${a.text} (${a.topic}${
            a.sdgIds.length > 0 ? ` · SDGs ${a.sdgIds.join(", ")}` : ""
          })`
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ecoassist-action-plan.md";
    link.click();
    URL.revokeObjectURL(url);
  };

  const progressPct =
    actions.length > 0 ? Math.round((completedCount / actions.length) * 100) : 0;

  return (
    <div className="eco-scroll h-full overflow-y-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8">
      <div className="mx-auto max-w-4xl space-y-6 animate-eco-in">
        {/* Heading */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2 max-w-2xl">
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#16221C]">
              Personal Action Plan
            </h1>
            <p className="text-[15px] leading-relaxed text-[#4B5D52]">
              Save practical recommendations from any conversation and track your progress locally in this browser.
            </p>
          </div>
          {actions.length > 0 && (
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE2D5] bg-white px-3.5 py-2 text-xs font-medium text-[#16221C] hover:bg-[#FAFBF8] transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export checklist</span>
            </button>
          )}
        </div>

        {/* Summary Progress Strip */}
        <div className="grid gap-4 sm:grid-cols-3 rounded-2xl border border-[#DCE2D5] bg-white p-5">
          <div>
            <p className="text-xs text-[#64756A]">Saved actions</p>
            <p className="mt-1 font-mono text-2xl font-medium text-[#16221C] tabular-nums">
              {actions.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#64756A]">Completed</p>
            <p className="mt-1 font-mono text-2xl font-medium text-[#1B4D3E] tabular-nums">
              {completedCount}
            </p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#64756A]">Completion rate</span>
              <span className="font-mono tabular-nums font-medium text-[#16221C]">
                {progressPct}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#E9EDE3]">
              <div
                className="h-full rounded-full bg-[#1B4D3E] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Add Custom Action Form */}
        <form
          onSubmit={handleAdd}
          className="flex flex-col gap-2.5 sm:flex-row rounded-2xl border border-[#DCE2D5] bg-white p-3.5"
        >
          <label htmlFor="custom-eco-action" className="sr-only">
            Add a custom eco-friendly action
          </label>
          <input
            id="custom-eco-action"
            type="text"
            value={newActionText}
            onChange={(e) => setNewActionText(e.target.value)}
            placeholder="Add a personal goal, e.g. Carry a reusable bottle to lectures"
            className="min-w-0 flex-1 rounded-lg border border-[#DCE2D5] bg-[#FAFBF8] px-3.5 py-2 text-sm text-[#16221C] placeholder:text-[#64756A] focus:border-[#1B4D3E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/15"
          />
          <label htmlFor="custom-eco-topic" className="sr-only">
            Select category
          </label>
          <select
            id="custom-eco-topic"
            value={newActionTopic}
            onChange={(e) => setNewActionTopic(e.target.value)}
            className="rounded-lg border border-[#DCE2D5] bg-[#FAFBF8] px-3 py-2 text-sm text-[#16221C] focus:border-[#1B4D3E] focus:outline-none"
          >
            <option>Personal Habit</option>
            <option>Water Conservation</option>
            <option>Waste Management</option>
            <option>Renewable Energy</option>
            <option>Climate Change</option>
            <option>Air Pollution</option>
            <option>Biodiversity</option>
            <option>Sustainable Agriculture</option>
          </select>
          <button
            type="submit"
            disabled={!newActionText.trim()}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1B4D3E] px-4 py-2 text-sm font-medium text-white hover:bg-[#143B2F] disabled:opacity-45 transition-colors whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add</span>
          </button>
        </form>

        {/* Filter Bar */}
        {actions.length > 0 && (
          <div className="inline-flex items-center gap-1 rounded-lg bg-[#E9EDE3] p-1">
            {(["all", "pending", "completed"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors whitespace-nowrap ${
                  filter === tab
                    ? "bg-white text-[#16221C] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                    : "text-[#4B5D52] hover:text-[#16221C]"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        )}

        {/* Action List */}
        {actions.length === 0 ? (
          <div className="rounded-2xl border border-[#DCE2D5] bg-white p-10 text-center space-y-4">
            <h2 className="font-sans text-base font-semibold text-[#16221C]">
              No saved actions yet
            </h2>
            <p className="mx-auto max-w-md text-sm leading-relaxed text-[#4B5D52]">
              Ask a question in the Assistant and click Save action on any recommendation card to build your personal sustainability checklist.
            </p>
            <button
              type="button"
              onClick={onOpenChat}
              className="inline-flex items-center justify-center rounded-lg bg-[#1B4D3E] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#143B2F] transition-colors"
            >
              Ask a sustainability question
            </button>
          </div>
        ) : visibleActions.length === 0 ? (
          <div className="rounded-xl border border-[#DCE2D5] bg-white p-8 text-center text-sm text-[#4B5D52]">
            No actions in this filter right now.
          </div>
        ) : (
          <ul className="divide-y divide-[#E7ECE2] overflow-hidden rounded-2xl border border-[#DCE2D5] bg-white">
            {visibleActions.map((action) => (
              <li
                key={action.id}
                className="flex items-start gap-3.5 p-4 transition-colors hover:bg-[#FAFBF8]"
              >
                <button
                  type="button"
                  onClick={() => onToggleComplete(action.id)}
                  aria-label={
                    action.completed ? "Mark as incomplete" : "Mark as complete"
                  }
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                    action.completed
                      ? "border-[#1B4D3E] bg-[#1B4D3E] text-white"
                      : "border-[#B9C5AD] bg-white hover:border-[#1B4D3E]"
                  }`}
                >
                  {action.completed && <Check className="h-3.5 w-3.5" />}
                </button>

                <div className="min-w-0 flex-1">
                  <p
                    className={`text-[14.5px] leading-relaxed ${
                      action.completed
                        ? "line-through text-[#64756A]"
                        : "text-[#16221C]"
                    }`}
                  >
                    {action.text}
                  </p>
                  <p className="mt-1 text-xs text-[#64756A]">
                    <span>{action.topic}</span>
                    {action.sdgIds.length > 0 && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span className="font-mono tabular-nums">
                          SDGs {action.sdgIds.join(", ")}
                        </span>
                      </>
                    )}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onRemoveAction(action.id)}
                  aria-label={`Remove action ${action.text}`}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#64756A] hover:bg-[#FDF4F3] hover:text-[#9E2A2B] transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
