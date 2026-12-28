import React, { useMemo, useState } from "react";
import {
  BookmarkCheck,
  BookOpen,
  Gauge,
  Globe,
  Leaf,
  MessageSquare,
  Plus,
  Search,
  Server,
  Trash2,
  X,
} from "lucide-react";
import { AppMode, AppView, Conversation } from "../types/eco";
import { formatRelativeTime } from "../utils/storage";

interface SidebarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  onDeleteConversation: (id: string) => void;
  savedActionsCount: number;
  mode: AppMode;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: AppView;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: "chat", label: "Assistant", icon: MessageSquare },
  { id: "impact", label: "Impact Lab", icon: Gauge },
  { id: "topics", label: "Topics", icon: BookOpen },
  { id: "sdgs", label: "UN SDGs", icon: Globe },
  { id: "actions", label: "Action Plan", icon: BookmarkCheck },
  { id: "backend", label: "API & Backend", icon: Server },
];

export function Sidebar({
  activeView,
  onSelectView,
  conversations,
  activeConversationId,
  onSelectConversation,
  onNewConversation,
  onDeleteConversation,
  savedActionsCount,
  mode,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(
      (conv) =>
        conv.title.toLowerCase().includes(q) ||
        conv.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  }, [conversations, searchQuery]);

  const handleNavClick = (view: AppView) => {
    onSelectView(view);
    onCloseMobile();
  };

  const handleSelectChat = (id: string) => {
    onSelectConversation(id);
    onCloseMobile();
  };

  const handleNewChat = () => {
    onNewConversation();
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#F0F3EB] text-[#16221C] border-r border-[#DCE2D5]">
      {/* Brand header */}
      <div className="flex items-center justify-between px-4 h-16 shrink-0 border-b border-[#DCE2D5]">
        <button
          type="button"
          onClick={handleNewChat}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]/40 rounded-md"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1B4D3E] text-white shrink-0">
            <Leaf className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="font-display text-[19px] font-semibold tracking-tight text-[#16221C] whitespace-nowrap">
            EcoAssist AI
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg text-[#4B5D52] hover:bg-[#E4E9DC] transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Primary New Chat button */}
      <div className="px-4 pt-4 pb-3 shrink-0">
        <button
          type="button"
          onClick={handleNewChat}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1B4D3E] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#143B2F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F0F3EB] whitespace-nowrap"
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>New conversation</span>
        </button>
      </div>

      {/* Workspace Navigation */}
      <nav aria-label="Main navigation" className="px-3 pb-3 shrink-0 space-y-0.5">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeView === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleNavClick(id)}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]/40 ${
                active
                  ? "bg-[#FFFFFF] text-[#16221C] shadow-[0_1px_2px_rgba(22,34,28,0.06)] border border-[#DCE2D5]"
                  : "text-[#4B5D52] hover:bg-[#E6ECE0] hover:text-[#16221C] border border-transparent"
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? "text-[#1B4D3E]" : "text-[#64756A]"
                  }`}
                />
                <span className="truncate">{label}</span>
              </span>
              {id === "actions" && savedActionsCount > 0 && (
                <span className="text-xs font-mono tabular-nums text-[#4B5D52] shrink-0">
                  {savedActionsCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Hairline divider */}
      <div className="mx-4 border-t border-[#DCE2D5]" />

      {/* Conversation History */}
      <div className="flex min-h-0 flex-1 flex-col pt-3">
        <div className="flex items-center justify-between px-4 pb-2">
          <span className="text-xs font-semibold text-[#4B5D52]">History</span>
          {conversations.length > 0 && (
            <span className="text-xs font-mono tabular-nums text-[#64756A]">
              {conversations.length}
            </span>
          )}
        </div>

        {conversations.length > 2 && (
          <div className="px-3 pb-2 shrink-0">
            <label htmlFor="chat-history-search" className="sr-only">
              Search conversations
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64756A]"
                aria-hidden="true"
              />
              <input
                id="chat-history-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter chats"
                className="w-full rounded-lg border border-[#DCE2D5] bg-white pl-8 pr-3 py-1.5 text-xs text-[#16221C] placeholder:text-[#64756A] focus:border-[#1B4D3E] focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/15"
              />
            </div>
          </div>
        )}

        <div className="eco-scroll flex-1 overflow-y-auto px-3 pb-3 space-y-1">
          {filteredConversations.length === 0 ? (
            <p className="px-2 py-4 text-xs leading-relaxed text-[#64756A]">
              {conversations.length === 0
                ? "Your saved sustainability conversations will appear here in local storage."
                : "No conversations match that filter."}
            </p>
          ) : (
            filteredConversations.map((conv) => {
              const isSelected =
                activeView === "chat" && activeConversationId === conv.id;
              return (
                <div
                  key={conv.id}
                  className={`group flex items-center gap-1 rounded-lg px-2.5 py-2 transition-colors ${
                    isSelected
                      ? "bg-[#E4ECE2] text-[#16221C]"
                      : "text-[#35463D] hover:bg-[#E7ECE2]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleSelectChat(conv.id)}
                    className="flex min-w-0 flex-1 flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]/40 rounded"
                  >
                    <span className="truncate text-[13px] font-medium leading-snug">
                      {conv.title}
                    </span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#64756A] tabular-nums">
                      <span>{formatRelativeTime(conv.updatedAt)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{conv.messages.length} msgs</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteConversation(conv.id)}
                    aria-label={`Delete conversation ${conv.title}`}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#64756A] opacity-100 lg:opacity-0 lg:group-hover:opacity-100 hover:bg-white hover:text-[#B42318] focus-visible:opacity-100 transition-all"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Quiet Footer Mode Switcher Shortcut */}
      <div className="border-t border-[#DCE2D5] px-4 py-3 shrink-0">
        <button
          type="button"
          onClick={() => handleNavClick("backend")}
          className="flex w-full items-center justify-between text-left text-xs text-[#4B5D52] hover:text-[#16221C] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4D3E]/40 rounded"
        >
          <span>
            {mode === "demo" ? "Demonstration mode" : "Live backend API"}
          </span>
          <span className="underline underline-offset-2 text-[#1B4D3E] font-medium">
            Configure
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 h-full">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#16221C]/35 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[280px] max-w-[85vw] shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
