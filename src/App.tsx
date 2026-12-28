import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Download, Menu, Plus } from "lucide-react";
import {
  AppView,
  BackendConfig,
  ChatHistoryTurn,
  Conversation,
  ImageAttachment,
  Message,
  ResponseDepth,
  ResponseLanguage,
  SavedAction,
} from "./types/eco";
import { EcoApiError, sendChatMessage } from "./services/ecoApi";
import {
  createId,
  loadBackendConfig,
  loadConversations,
  loadSavedActions,
  saveBackendConfig,
  saveConversations,
  saveSavedActions,
} from "./utils/storage";
import { Sidebar } from "./components/Sidebar";
import { ChatView } from "./components/ChatView";
import { ImpactLabView } from "./components/ImpactLabView";
import { TopicsView } from "./components/TopicsView";
import { SdgExplorerView } from "./components/SdgExplorerView";
import { ActionPlanView } from "./components/ActionPlanView";
import { BackendView } from "./components/BackendView";

const deriveConversationTitle = (text: string): string => {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return "Photo sustainability scan";
  if (cleaned.length <= 44) return cleaned;
  return `${cleaned.slice(0, 44).trimEnd()}…`;
};

const VIEW_LABELS: Record<AppView, string> = {
  chat: "Assistant",
  impact: "Impact Lab",
  topics: "Environmental Topics",
  sdgs: "UN SDGs",
  actions: "Action Plan",
  backend: "API & Backend",
};

export default function App() {
  const [activeView, setActiveView] = useState<AppView>("chat");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [conversations, setConversations] = useState<Conversation[]>(() =>
    loadConversations()
  );
  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    null
  );
  const [savedActions, setSavedActions] = useState<SavedAction[]>(() =>
    loadSavedActions()
  );
  const [backendConfig, setBackendConfig] = useState<BackendConfig>(() =>
    loadBackendConfig()
  );

  const [language, setLanguage] = useState<ResponseLanguage>("en");
  const [depth, setDepth] = useState<ResponseDepth>("detailed");

  const [focusedTopicId, setFocusedTopicId] = useState<string | null>(null);
  const [focusedSdgId, setFocusedSdgId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    saveConversations(conversations);
  }, [conversations]);

  useEffect(() => {
    saveSavedActions(savedActions);
  }, [savedActions]);

  useEffect(() => {
    saveBackendConfig(backendConfig);
  }, [backendConfig]);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeConversationId) ?? null,
    [conversations, activeConversationId]
  );

  const handleNewConversation = useCallback(() => {
    setActiveConversationId(null);
    setActiveView("chat");
  }, []);

  const handleSelectConversation = useCallback((id: string) => {
    setActiveConversationId(id);
    setActiveView("chat");
  }, []);

  const handleDeleteConversation = useCallback(
    (id: string) => {
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeConversationId === id) {
        setActiveConversationId(null);
      }
    },
    [activeConversationId]
  );

  const handleExportConversation = useCallback(() => {
    if (!activeConversation) return;
    const lines: string[] = [
      `# ${activeConversation.title}`,
      "",
      `Exported from EcoAssist AI · ${new Date().toLocaleDateString()}`,
      "",
      "---",
      "",
    ];

    for (const msg of activeConversation.messages) {
      if (msg.role === "user") {
        lines.push(`## You`);
        if (msg.imageName) lines.push(`*(Attached photo: ${msg.imageName})*`);
        lines.push(msg.content || "Photo scan request");
      } else if (!msg.error) {
        lines.push(`## EcoAssist AI${msg.topic ? ` (${msg.topic})` : ""}`);
        lines.push(msg.content);
        if (msg.recommendations && msg.recommendations.length > 0) {
          lines.push("", "**Recommended actions**");
          msg.recommendations.forEach((r) => lines.push(`- ${r}`));
        }
        if (msg.sdgs && msg.sdgs.length > 0) {
          lines.push("", "**Aligned UN SDGs**");
          msg.sdgs.forEach((s) =>
            lines.push(`- SDG ${s.id}: ${s.title}${s.reason ? ` — ${s.reason}` : ""}`)
          );
        }
      }
      lines.push("", "---", "");
    }

    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ecoassist-conversation.md";
    link.click();
    URL.revokeObjectURL(url);
  }, [activeConversation]);

  const handleSendMessage = useCallback(
    async (rawText: string, image?: ImageAttachment | null) => {
      const text = rawText.trim();
      if ((!text && !image) || isLoading) return;

      const now = new Date().toISOString();
      const targetConvId = activeConversationId ?? createId("conv");

      const displayPrompt =
        text || "Please scan this photo for recycling, reuse, and sustainability advice.";

      const userMessage: Message = {
        id: createId("msg"),
        role: "user",
        content: displayPrompt,
        timestamp: now,
        imagePreview: image?.previewUrl,
        imageName: image?.name,
      };

      const existingConv = conversations.find((c) => c.id === targetConvId);
      const historyForApi: ChatHistoryTurn[] = (existingConv?.messages ?? [])
        .filter((m) => !m.error)
        .slice(-6)
        .map((m) => ({ role: m.role, content: m.content }));

      setActiveView("chat");
      setActiveConversationId(targetConvId);

      setConversations((prev) => {
        const exists = prev.some((c) => c.id === targetConvId);
        if (exists) {
          return prev
            .map((c) =>
              c.id === targetConvId
                ? {
                    ...c,
                    updatedAt: now,
                    messages: [...c.messages, userMessage],
                  }
                : c
            )
            .sort(
              (a, b) =>
                new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
            );
        }

        const newConv: Conversation = {
          id: targetConvId,
          title: deriveConversationTitle(text || image?.name || ""),
          createdAt: now,
          updatedAt: now,
          messages: [userMessage],
        };
        return [newConv, ...prev];
      });

      setIsLoading(true);

      try {
        const reply = await sendChatMessage({
          message: text,
          conversationId: targetConvId,
          history: historyForApi,
          config: backendConfig,
          language,
          depth,
          image,
        });

        const assistantMessage: Message = {
          id: createId("msg"),
          role: "assistant",
          content: reply.answer,
          timestamp: new Date().toISOString(),
          recommendations: reply.recommendations,
          sdgs: reply.sdgs,
          sources: reply.sources,
          followUps: reply.follow_ups,
          isUnknown: reply.is_unknown,
          topic: reply.topic,
          uncertaintyNote: reply.uncertainty_note,
          mode: reply.mode ?? backendConfig.mode,
        };

        setConversations((prev) =>
          prev.map((c) =>
            c.id === targetConvId
              ? {
                  ...c,
                  updatedAt: assistantMessage.timestamp,
                  messages: [...c.messages, assistantMessage],
                }
              : c
          )
        );
      } catch (err: unknown) {
        const errorMessage =
          err instanceof EcoApiError
            ? err.message
            : "Something went wrong while contacting the backend.";
        const errorCode = err instanceof EcoApiError ? err.code : "UNKNOWN_ERROR";

        const errorReply: Message = {
          id: createId("msg"),
          role: "assistant",
          content: errorMessage,
          timestamp: new Date().toISOString(),
          error: {
            message: errorMessage,
            code: errorCode,
            retryPrompt: text,
          },
        };

        setConversations((prev) =>
          prev.map((c) =>
            c.id === targetConvId
              ? {
                  ...c,
                  updatedAt: errorReply.timestamp,
                  messages: [...c.messages, errorReply],
                }
              : c
          )
        );
      } finally {
        setIsLoading(false);
      }
    },
    [activeConversationId, backendConfig, conversations, depth, isLoading, language]
  );

  const isActionSaved = useCallback(
    (text: string) =>
      savedActions.some(
        (item) => item.text.trim().toLowerCase() === text.trim().toLowerCase()
      ),
    [savedActions]
  );

  const handleToggleSaveAction = useCallback(
    (text: string, topic: string, sdgIds: number[]) => {
      const normalized = text.trim().toLowerCase();
      setSavedActions((prev) => {
        const exists = prev.some(
          (item) => item.text.trim().toLowerCase() === normalized
        );
        if (exists) {
          return prev.filter(
            (item) => item.text.trim().toLowerCase() !== normalized
          );
        }
        const entry: SavedAction = {
          id: createId("act"),
          text: text.trim(),
          topic: topic || "Sustainability",
          sdgIds,
          completed: false,
          savedAt: new Date().toISOString(),
        };
        return [entry, ...prev];
      });
    },
    []
  );

  const handleToggleActionComplete = useCallback((id: string) => {
    setSavedActions((prev) =>
      prev.map((a) => (a.id === id ? { ...a, completed: !a.completed } : a))
    );
  }, []);

  const handleRemoveAction = useCallback((id: string) => {
    setSavedActions((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const handleAddCustomAction = useCallback((text: string, topic: string) => {
    const entry: SavedAction = {
      id: createId("act"),
      text,
      topic,
      sdgIds: [],
      completed: false,
      savedAt: new Date().toISOString(),
    };
    setSavedActions((prev) => [entry, ...prev]);
  }, []);

  const handleOpenTopic = useCallback((topicId: string) => {
    setFocusedTopicId(topicId);
    setActiveView("topics");
  }, []);

  const handleOpenSdg = useCallback((sdgId: number) => {
    setFocusedSdgId(sdgId);
    setActiveView("sdgs");
  }, []);

  const handleSwitchToDemo = useCallback(() => {
    setBackendConfig((prev) => ({ ...prev, mode: "demo" }));
  }, []);

  const topBreadcrumb =
    activeView === "chat" && activeConversation
      ? activeConversation.title
      : VIEW_LABELS[activeView];

  return (
    <div className="flex h-full w-full overflow-hidden bg-[#F7F8F3] text-[#16221C]">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={handleSelectConversation}
        onNewConversation={handleNewConversation}
        onDeleteConversation={handleDeleteConversation}
        savedActionsCount={savedActions.length}
        mode={backendConfig.mode}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Clean 1-line workspace header */}
        <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-[#DCE2D5] bg-[#F7F8F3] px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DCE2D5] bg-white text-[#16221C] hover:bg-[#FAFBF8]"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden sm:inline text-[#64756A] whitespace-nowrap shrink-0">
                EcoAssist AI
              </span>
              <span
                className="hidden sm:inline text-[#B4BEAA]"
                aria-hidden="true"
              >
                /
              </span>
              <span className="truncate font-semibold text-[#16221C]">
                {topBreadcrumb}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {backendConfig.mode === "demo" && (
              <button
                type="button"
                onClick={() => setActiveView("backend")}
                className="rounded-lg border border-[#E7DEC4] bg-[#FBF8EE] px-3 py-1.5 text-xs font-medium text-[#7C5210] hover:bg-[#F5EED8] transition-colors whitespace-nowrap shrink-0"
              >
                Demo mode
              </button>
            )}
            {activeView === "chat" &&
              activeConversation &&
              activeConversation.messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportConversation}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#DCE2D5] bg-white px-3 py-1.5 text-xs font-medium text-[#16221C] hover:bg-[#FAFBF8] transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Export</span>
                </button>
              )}
            <button
              type="button"
              onClick={handleNewConversation}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE2D5] bg-white px-3 py-1.5 text-xs font-medium text-[#16221C] hover:bg-[#FAFBF8] transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>New chat</span>
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="min-h-0 flex-1 overflow-hidden">
          {activeView === "chat" && (
            <ChatView
              messages={activeConversation?.messages ?? []}
              isLoading={isLoading}
              mode={backendConfig.mode}
              language={language}
              onChangeLanguage={setLanguage}
              depth={depth}
              onChangeDepth={setDepth}
              onSendMessage={handleSendMessage}
              isActionSaved={isActionSaved}
              onToggleSaveAction={handleToggleSaveAction}
              onOpenSdg={handleOpenSdg}
              onOpenTopic={handleOpenTopic}
              onOpenImpactLab={() => setActiveView("impact")}
              onSwitchToDemo={handleSwitchToDemo}
            />
          )}

          {activeView === "impact" && (
            <ImpactLabView
              onAskPersonalized={(prompt) => handleSendMessage(prompt)}
              isActionSaved={isActionSaved}
              onToggleSaveAction={handleToggleSaveAction}
            />
          )}

          {activeView === "topics" && (
            <TopicsView
              initialTopicId={focusedTopicId}
              onAskPrompt={(prompt) => handleSendMessage(prompt)}
              onOpenSdg={handleOpenSdg}
            />
          )}

          {activeView === "sdgs" && (
            <SdgExplorerView
              initialSdgId={focusedSdgId}
              onAskSdg={(prompt) => handleSendMessage(prompt)}
            />
          )}

          {activeView === "actions" && (
            <ActionPlanView
              actions={savedActions}
              onToggleComplete={handleToggleActionComplete}
              onRemoveAction={handleRemoveAction}
              onAddCustomAction={handleAddCustomAction}
              onOpenChat={handleNewConversation}
            />
          )}

          {activeView === "backend" && (
            <BackendView
              config={backendConfig}
              onUpdateConfig={setBackendConfig}
            />
          )}
        </main>
      </div>
    </div>
  );
}
