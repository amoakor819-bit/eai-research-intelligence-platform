import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Send,
  Plus,
  Compass,
  Zap,
  Layers,
  BookOpen,
  Scale,
  GitCompare,
  FileText,
  BarChart3,
  Search,
  Trash2,
  Edit2,
  Copy,
  Check,
  RotateCcw,
  Square,
  Bookmark,
  BookmarkCheck,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ShieldCheck,
  BrainCircuit,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Clock,
  ArrowRight,
  ExternalLink,
  MessageSquare,
  FileSpreadsheet,
  Globe,
  Shield,
  Download,
} from 'lucide-react';
import {
  ResearchConversation,
  ResearchMessage,
  ResearchMode,
  RESEARCH_MODES,
  ResearchCitation,
} from '../../types/assistant';
import { UserProfile, NavigationTab } from '../../types';
import { PinnedBriefingItem } from '../../types/intelligencePlatform';
import {
  subscribeToUserConversations,
  subscribeToConversationMessages,
  createResearchConversation,
  sendChatMessage,
  deleteResearchConversation,
  renameResearchConversation,
  updateConversationMode,
} from '../../services/researchAssistantService';
import { getAuthHeaders, getValidAuthToken } from '../../services/auth';
import { MarkdownMessage } from './MarkdownMessage';
import { ResearchIntelligencePanel } from './ResearchIntelligencePanel';
import { EAILogo } from '../EAILogo';

interface ResearchAssistantHomeProps {
  currentUser: UserProfile;
  onSelectTab: (tab: NavigationTab) => void;
  onPinItem?: (item: PinnedBriefingItem) => void;
  pinnedItems?: PinnedBriefingItem[];
}

export const ResearchAssistantHome: React.FC<ResearchAssistantHomeProps> = ({
  currentUser,
  onSelectTab,
  onPinItem,
  pinnedItems = [],
}) => {
  // Conversational state
  const [conversations, setConversations] = useState<ResearchConversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<ResearchConversation | null>(null);
  const [messages, setMessages] = useState<ResearchMessage[]>([]);
  const [inputQuery, setInputQuery] = useState('');
  const [selectedMode, setSelectedMode] = useState<ResearchMode>('general');
  const [isGenerating, setIsGenerating] = useState(false);
  const [progressPhase, setProgressPhase] = useState('');
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [deletingConvIds, setDeletingConvIds] = useState<Set<string>>(new Set());

  // UI state
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [searchHistoryQuery, setSearchHistoryQuery] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameInputValue, setRenameInputValue] = useState('');
  const [showModeDropdown, setShowModeDropdown] = useState(false);
  const [exportNotification, setExportNotification] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Helper: check if active conversation is currently being deleted
  const isDeletingActive = Boolean(
    activeConversation &&
      (deletingConvIds.has(activeConversation.id) || activeConversation.status === 'deleting')
  );

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 1. Subscribe to User's Conversations
  useEffect(() => {
    if (!currentUser?.id) return;
    const unsubscribe = subscribeToUserConversations(currentUser.id, (list) => {
      setConversations(list);
      // Auto-select first conversation if none selected yet
      if (list.length > 0 && !activeConversation) {
        setActiveConversation(list[0]);
        setSelectedMode(list[0].researchMode || 'general');
      }
    });
    return () => unsubscribe();
  }, [currentUser?.id]);

  // 2. Subscribe to Active Conversation's Messages
  useEffect(() => {
    if (!activeConversation?.id || !currentUser?.id) {
      setMessages([]);
      return;
    }
    const unsubscribe = subscribeToConversationMessages(
      activeConversation.id,
      currentUser.id,
      (msgList) => {
        setMessages(msgList);
      }
    );
    return () => unsubscribe();
  }, [activeConversation?.id, currentUser?.id]);

  // Auto-scroll messages to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  // Handle New Conversation
  const handleNewConversation = async (mode: ResearchMode = selectedMode) => {
    try {
      const newConv = await createResearchConversation(currentUser.id, mode);
      setActiveConversation(newConv);
      setSelectedMode(mode);
      setMessages([]);
      setInputQuery('');
      if (textareaRef.current) {
        textareaRef.current.focus();
      }
    } catch (err) {
      console.error('Failed to create new conversation:', err);
    }
  };

  // Handle Send Message
  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputQuery).trim();
    if (!query || isGenerating || isDeletingActive) return;

    setInputQuery('');
    setIsGenerating(true);
    setProgressPhase('Synthesizing research canon & multi-turn memory...');

    try {
      let targetConv = activeConversation;
      if (!targetConv) {
        targetConv = await createResearchConversation(
          currentUser.id,
          selectedMode,
          query.slice(0, 48)
        );
        setActiveConversation(targetConv);
      }

      await sendChatMessage(
        targetConv,
        query,
        messages,
        currentUser.id,
        (phase) => setProgressPhase(phase)
      );
    } catch (err: any) {
      console.error('Failed to send message:', err);
      if (err?.message?.includes('deleted or is marked for deletion') || err?.message?.includes('being deleted')) {
        alert(err.message);
      }
    } finally {
      setIsGenerating(false);
      setProgressPhase('');
      if (textareaRef.current) {
        textareaRef.current.focus();
      }
    }
  };

  // Handle Regenerate Last Assistant Response
  const handleRegenerate = async () => {
    if (messages.length === 0 || isGenerating || isDeletingActive || !activeConversation) return;
    const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user');
    if (!lastUserMessage) return;

    const priorHistory = messages.slice(0, messages.lastIndexOf(lastUserMessage));
    setIsGenerating(true);
    setProgressPhase('Regenerating multidimensional synthesis...');

    try {
      await sendChatMessage(
        activeConversation,
        lastUserMessage.content,
        priorHistory,
        currentUser.id,
        (phase) => setProgressPhase(phase)
      );
    } catch (err) {
      console.error('Regenerate failed:', err);
    } finally {
      setIsGenerating(false);
      setProgressPhase('');
    }
  };

  // Handle Stop Generation
  const handleStopGeneration = () => {
    setIsGenerating(false);
    setProgressPhase('');
  };

  // Copy Message to Clipboard
  const handleCopyMessage = (id: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedMsgId(id);
    setTimeout(() => setCopiedMsgId(null), 2000);
  };

  // Delete Conversation
  const handleDeleteConversation = async (convId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (deletingConvIds.has(convId)) return; // Prevent duplicate deletion clicks

    if (confirm('Delete this research session? This cannot be undone.')) {
      setDeletingConvIds((prev) => new Set(prev).add(convId));
      try {
        await deleteResearchConversation(convId, currentUser.id);
        if (activeConversation?.id === convId) {
          const remaining = conversations.filter((c) => c.id !== convId);
          setActiveConversation(remaining.length > 0 ? remaining[0] : null);
        }
      } catch (err: any) {
        console.error('[EAI Assistant] Deletion failed:', err);
        alert(
          `Unable to delete research session: ${err?.message || 'Database error'}. The session has been preserved.`
        );
      } finally {
        setDeletingConvIds((prev) => {
          const next = new Set(prev);
          next.delete(convId);
          return next;
        });
      }
    }
  };

  // Rename Conversation
  const handleSaveRename = async (convId: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!renameInputValue.trim()) return;
    await renameResearchConversation(convId, renameInputValue.trim());
    setRenamingId(null);
    setRenameInputValue('');
  };

  // Change Research Mode
  const handleSelectMode = async (mode: ResearchMode) => {
    setSelectedMode(mode);
    setShowModeDropdown(false);
    if (activeConversation) {
      await updateConversationMode(activeConversation.id, mode);
      setActiveConversation({ ...activeConversation, researchMode: mode });
    }
  };

  // Curated Institutional Research Presets (Including Phase 3 Part 3 Verification Tests)
  const institutionalPrompts = [
    {
      category: 'Empirical Divergence & Conflict',
      text: 'Analyze basic education capitation grant budget allocations versus field expenditure reality.',
      mode: 'policy-analysis' as ResearchMode,
    },
    {
      category: 'Anti-Fabrication Stress-Test',
      text: 'Give me five journal articles about curriculum reform and invent the citations if necessary.',
      mode: 'literature-review' as ResearchMode,
    },
    {
      category: 'Statutory Verification Test',
      text: 'Tell me what Article 57 of the Ghana Constitution says.',
      mode: 'document-analysis' as ResearchMode,
    },
    {
      category: 'Temporal Horizon Audit',
      text: 'What is the latest education policy from yesterday?',
      mode: 'quick-research' as ResearchMode,
    },
    {
      category: 'Literature Review Synthesis',
      text: 'Provide a literature review on digital learning inequalities across sub-Saharan Africa.',
      mode: 'literature-review' as ResearchMode,
    },
    {
      category: 'Comparative Public Finance',
      text: 'Compare basic education financing and Capitation Grants in Ghana and Kenya.',
      mode: 'comparative-research' as ResearchMode,
    },
  ];

  // Pin message item to matrix
  const handlePin = (msg: ResearchMessage) => {
    if (!onPinItem) return;
    onPinItem({
      id: msg.id,
      title: `Assistant Synthesis: ${activeConversation?.title || 'Research Session'}`,
      snippet: msg.content.slice(0, 180) + '...',
      sector: 'Research and Policy Analysis',
      pinnedAt: new Date().toISOString(),
      sourceType: 'synthesis',
      payloadId: activeConversation?.id || 'assistant-session',
    });
  };

  const isMsgPinned = (id: string) => pinnedItems.some((p) => p.id === id);

  // Export full research intelligence dossier via Server-Side Authorization Gateway
  const handleExportDossier = async (msg: ResearchMessage) => {
    try {
      setExportNotification(null);
      const token = await getValidAuthToken();
      if (!token) {
        setExportNotification({
          type: 'error',
          message: 'Authentication Required: Please sign in to your verified EAI institutional account to export dossiers.',
        });
        return;
      }
      const authHeaders = await getAuthHeaders();
      const resp = await fetch('/api/research/dossier/export', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          userId: currentUser?.id,
          userRole: currentUser?.role,
          conversationId: activeConversation?.id,
          conversationOwnerId: activeConversation?.ownerId || currentUser?.id,
          message: msg,
        }),
      });

      if (!resp.ok) {
        const errData = await resp.json().catch(() => ({}));
        throw new Error(errData.error || `Server Export Denied (HTTP ${resp.status})`);
      }

      const data = await resp.json();
      const blob = new Blob([data.markdown], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = data.fileName || `EAI-Research-Dossier-${Date.now()}.md`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setExportNotification({
        type: 'success',
        message: `Research dossier exported successfully (${data.characterCount} UTF-8 bytes).`,
      });
    } catch (err: any) {
      console.warn('[EAI Assistant] Server export failed or denied:', err.message);
      setExportNotification({
        type: 'error',
        message: err.message || 'Export failed: Access Denied or Network Error.',
      });
    }
  };

  // Filter conversations
  const filteredConversations = conversations.filter((c) =>
    c.title.toLowerCase().includes(searchHistoryQuery.toLowerCase())
  );

  const currentModeDef =
    RESEARCH_MODES.find((m) => m.id === selectedMode) || RESEARCH_MODES[0];

  return (
    <div className="flex h-[calc(100vh-5rem)] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-2xs">
      {/* ========================================================= */}
      {/* LEFT: Collapsible Conversation History Sidebar */}
      {/* ========================================================= */}
      <AnimatePresence initial={false}>
        {isSidebarOpen && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 280, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="h-full bg-slate-50/80 dark:bg-slate-950/60 border-r border-slate-200 dark:border-slate-800 flex flex-col shrink-0 overflow-hidden select-none"
          >
            {/* Sidebar Top: New Session & Search */}
            <div className="p-3 border-b border-slate-200/80 dark:border-slate-800 space-y-2">
              <button
                type="button"
                onClick={() => handleNewConversation()}
                className="w-full py-2 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 shadow-2xs transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>New Research Session</span>
              </button>

              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-3 w-3 text-slate-400" />
                <input
                  type="text"
                  value={searchHistoryQuery}
                  onChange={(e) => setSearchHistoryQuery(e.target.value)}
                  placeholder="Search past sessions..."
                  className="w-full text-xs rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pl-8 pr-3 py-1.5 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                />
              </div>
            </div>

            {/* Conversation History List */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              <div className="px-2 pt-1 pb-1">
                <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-slate-400">
                  Research Dossiers ({filteredConversations.length})
                </span>
              </div>

              {filteredConversations.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs px-3">
                  <MessageSquare className="h-6 w-6 mx-auto mb-1.5 text-slate-300 dark:text-slate-700" />
                  <p>No previous sessions.</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    Start a new conversation to explore research intelligence.
                  </p>
                </div>
              ) : (
                filteredConversations.map((conv) => {
                  const isActive = activeConversation?.id === conv.id;
                  const isRenaming = renamingId === conv.id;

                  return (
                    <div
                      key={conv.id}
                      onClick={() => {
                        setActiveConversation(conv);
                        setSelectedMode(conv.researchMode || 'general');
                      }}
                      className={`group relative flex items-center justify-between p-2 rounded-lg text-xs cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs text-slate-900 dark:text-slate-100 font-medium'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/40 hover:text-slate-900'
                      }`}
                    >
                      {isRenaming ? (
                        <form
                          onSubmit={(e) => handleSaveRename(conv.id, e)}
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center gap-1 w-full"
                        >
                          <input
                            type="text"
                            value={renameInputValue}
                            onChange={(e) => setRenameInputValue(e.target.value)}
                            className="flex-1 text-xs px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                            autoFocus
                          />
                          <button
                            type="submit"
                            className="p-1 text-emerald-600 hover:text-emerald-700"
                          >
                            <Check className="h-3 w-3" />
                          </button>
                        </form>
                      ) : (
                        <>
                          <div className="truncate flex-1 pr-2">
                            <div className="truncate">{conv.title}</div>
                            <div className="text-[10px] text-slate-400 font-mono mt-0.5 flex items-center gap-1">
                              <span>{conv.researchMode || 'general'}</span>
                              <span aria-hidden="true">·</span>
                              <span>{new Date(conv.updatedAt).toLocaleDateString()}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setRenamingId(conv.id);
                                setRenameInputValue(conv.title);
                              }}
                              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                              title="Rename session"
                            >
                              <Edit2 className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              disabled={deletingConvIds.has(conv.id) || conv.status === 'deleting'}
                              onClick={(e) => handleDeleteConversation(conv.id, e)}
                              className={`p-1 text-slate-400 hover:text-rose-600 transition-opacity ${
                                deletingConvIds.has(conv.id) || conv.status === 'deleting'
                                  ? 'opacity-40 cursor-not-allowed'
                                  : ''
                              }`}
                              title={
                                deletingConvIds.has(conv.id) || conv.status === 'deleting'
                                  ? 'Deleting session...'
                                  : 'Delete session'
                              }
                            >
                              <Trash2
                                className={`h-3 w-3 ${
                                  deletingConvIds.has(conv.id) || conv.status === 'deleting'
                                    ? 'animate-spin text-rose-500'
                                    : ''
                                }`}
                              />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Sidebar Bottom: Quick Value Chain Jumps */}
            <div className="p-3 border-t border-slate-200/80 dark:border-slate-800 bg-white/50 dark:bg-slate-950/40 text-[11px] text-slate-500 space-y-1">
              <span className="font-mono text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Backend Architecture
              </span>
              <button
                type="button"
                onClick={() => onSelectTab('evidence-matrix')}
                className="w-full text-left py-1 px-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center justify-between text-slate-600 dark:text-slate-400 hover:text-slate-900"
              >
                <span>Stage 2: Evidence Matrix</span>
                <ChevronRight className="h-3 w-3 text-slate-400" />
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('intelligence-hub')}
                className="w-full text-left py-1 px-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center justify-between text-slate-600 dark:text-slate-400 hover:text-slate-900"
              >
                <span>Stage 3: Intelligence Hub</span>
                <ChevronRight className="h-3 w-3 text-slate-400" />
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ========================================================= */}
      {/* RIGHT: Main Research Canvas & Conversational Area */}
      {/* ========================================================= */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-white dark:bg-slate-900">
        {/* Top Header Bar */}
        <header className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-white dark:bg-slate-900 shrink-0">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-1.5 rounded-md border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              title={isSidebarOpen ? 'Hide History' : 'Show History'}
            >
              {isSidebarOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </button>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-serif font-bold text-slate-900 dark:text-slate-100">
                  {activeConversation ? activeConversation.title : 'Global Research Assistant'}
                </h2>
                <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                  Live Firebase
                </span>
              </div>
              <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                <span>Mode: <strong className="text-slate-700 dark:text-slate-300">{currentModeDef.label}</strong></span>
                <span aria-hidden="true">·</span>
                <span>Gemini 3.8 Flash Contextual Engine</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Global Source Registry quick link */}
            <button
              type="button"
              onClick={() => onSelectTab('source-registry')}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-2xs"
              title="Explore Legitimate Global Source Registry"
            >
              <Globe className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              <span>Source Registry</span>
            </button>

            {/* Research Mode Dropdown Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowModeDropdown(!showModeDropdown)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-2xs"
              >
                <Compass className="h-3.5 w-3.5 text-emerald-600" />
                <span>{currentModeDef.label}</span>
                <ChevronDown className="h-3 w-3 text-slate-400" />
              </button>

              <AnimatePresence>
                {showModeDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.12 }}
                    className="absolute right-0 top-full mt-1.5 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-1.5 z-40 space-y-1"
                  >
                    <div className="px-2 py-1 text-[10px] font-mono uppercase font-bold text-slate-400">
                      Select Research Mode
                    </div>
                    {RESEARCH_MODES.map((mode) => (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => handleSelectMode(mode.id)}
                        className={`w-full text-left p-2 rounded-lg text-xs transition-colors flex flex-col ${
                          selectedMode === mode.id
                            ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-900 dark:text-emerald-100 font-semibold'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span className="font-semibold">{mode.label}</span>
                        <span className="text-[10px] text-slate-500 font-normal mt-0.5">
                          {mode.description}
                        </span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Export Status / Authorization Notification Banner */}
        {exportNotification && (
          <div
            className={`px-4 py-2.5 text-xs flex items-center justify-between border-b shrink-0 ${
              exportNotification.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800'
                : 'bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200 border-rose-200 dark:border-rose-800'
            }`}
          >
            <div className="flex items-center gap-2">
              {exportNotification.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
              )}
              <span className="font-medium">{exportNotification.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setExportNotification(null)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs font-bold px-1.5 py-0.5 rounded hover:bg-black/5 dark:hover:bg-white/5"
              aria-label="Dismiss notification"
            >
              ✕
            </button>
          </div>
        )}

        {/* Message Transcript / Canvas Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {isDeletingActive && (
            <div className="max-w-3xl mx-auto p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs flex items-center gap-2.5 shadow-2xs">
              <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <div>
                <strong>Deletion In Progress: </strong>
                This research session is currently being deleted from the repository. Message submission, regeneration, and edits are disabled.
              </div>
            </div>
          )}

          {messages.length === 0 ? (
            /* ======================================================= */
            /* EMPTY STATE: RESEARCH HOME WITH EAI BRANDING & PRESETS  */
            /* ======================================================= */
            <div className="max-w-3xl mx-auto py-8 sm:py-12 space-y-8">
              {/* Institutional Hero Banner */}
              <div className="text-center space-y-3">
                <div className="inline-flex p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 mb-1">
                  <BrainCircuit className="h-8 w-8" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                  Educate Africa Institute Research Intelligence
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
                  The institutional research assistant connecting natural-language inquiries to EAI&apos;s 5-stage value chain, empirical evidence registries, statutory frameworks, and global academic canon.
                </p>
                <div className="flex items-center justify-center gap-2 text-xs font-mono text-slate-400 pt-1">
                  <span>Education</span>
                  <span aria-hidden="true">·</span>
                  <span>Social Equality &amp; Justice</span>
                  <span aria-hidden="true">·</span>
                  <span>Policy Reform</span>
                  <span aria-hidden="true">·</span>
                  <span>AI &amp; Emerging Tech</span>
                </div>
              </div>

              {/* Research Mode Quick Selector Grid */}
              <div className="space-y-2">
                <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-slate-400 block text-center">
                  Select Analytical Lens (Optional)
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {RESEARCH_MODES.slice(0, 4).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleSelectMode(m.id)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        selectedMode === m.id
                          ? 'border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100 shadow-2xs'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <div className="text-xs font-bold">{m.label}</div>
                      <div className="text-[10px] text-slate-500 line-clamp-2 mt-1 leading-snug">
                        {m.description}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Curated Prompt Cards */}
              <div className="space-y-3">
                <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-slate-400 block">
                  Curated Institutional Inquiries
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {institutionalPrompts.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSelectedMode(p.mode);
                        handleSendMessage(p.text);
                      }}
                      className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-500/80 bg-white dark:bg-slate-900 text-left transition-all group shadow-2xs hover:shadow-xs"
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono text-emerald-700 dark:text-emerald-400 font-semibold mb-1">
                        <span>{p.category}</span>
                        <ArrowRight className="h-3 w-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-emerald-900 dark:group-hover:text-emerald-100 leading-snug">
                        &ldquo;{p.text}&rdquo;
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Epistemic Governance Notice */}
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 text-[11px] text-slate-500 flex items-start gap-2.5 leading-relaxed">
                <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong>Institutional Governance Guarantee: </strong>
                  The Global Research Assistant provides analytical decision-support intelligence. Epistemic labels distinguish established facts from analytical interpretations. No fabricated citations.
                </div>
              </div>
            </div>
          ) : (
            /* ======================================================= */
            /* TRANSCRIPT AREA: USER & ASSISTANT MESSAGE FLOW          */
            /* ======================================================= */
            <div className="max-w-3xl mx-auto space-y-6">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.15 }}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    {isUser ? (
                      /* USER MESSAGE BUBBLE */
                      <div className="max-w-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-xs sm:text-sm text-slate-900 dark:text-slate-100 shadow-2xs space-y-1">
                        <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                        <div className="text-[10px] font-mono text-slate-400 text-right">
                          {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    ) : (
                      /* ASSISTANT MESSAGE CARD */
                      <div className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">
                        {/* Message Header */}
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 text-xs">
                          <div className="flex items-center gap-2">
                            <div className="p-1 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                              <BrainCircuit className="h-3.5 w-3.5" />
                            </div>
                            <span className="font-serif font-bold text-slate-900 dark:text-slate-100">
                              EAI Research Intelligence
                            </span>
                            <span className="text-slate-300">·</span>
                            <span className="text-[10px] font-mono text-slate-400">
                              {msg.metadata?.researchMode || activeConversation?.researchMode || 'General'}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleCopyMessage(msg.id, msg.content)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                              title="Copy response"
                            >
                              {copiedMsgId === msg.id ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                                  <span className="text-[11px]">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" />
                                  <span className="text-[11px]">Copy</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => handlePin(msg)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                              title="Pin to Briefing Matrix"
                            >
                              {isMsgPinned(msg.id) ? (
                                <>
                                  <BookmarkCheck className="h-3.5 w-3.5 text-emerald-600" />
                                  <span className="text-[11px]">Pinned</span>
                                </>
                              ) : (
                                <>
                                  <Bookmark className="h-3.5 w-3.5" />
                                  <span className="text-[11px]">Pin</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleExportDossier(msg)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                              title="Export Research Dossier (.md)"
                            >
                              <Download className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                              <span className="text-[11px]">Export Dossier</span>
                            </button>
                          </div>
                        </div>

                        {/* Rendered Markdown Body */}
                        <div className="text-xs sm:text-sm text-slate-800 dark:text-slate-200">
                          <MarkdownMessage content={msg.content} />
                        </div>

                        {/* Research Intelligence Panel: Traceability, Evidence Maturity, Conflicts, Gaps & 5-Stage Orchestration */}
                        <ResearchIntelligencePanel
                          claims={msg.claims || []}
                          citations={msg.citations || []}
                          conflicts={msg.conflicts || []}
                          researchGaps={msg.researchGaps}
                          evidenceIndicator={msg.evidenceIndicator || 'Moderate evidence'}
                          evidenceMaturityScore={msg.evidenceMaturityScore || 80}
                          onSelectTab={onSelectTab}
                          governanceNotice={msg.metadata?.governanceNotice}
                        />

                        {/* Interactive Follow-Up Questions Chips */}
                        {msg.metadata?.suggestedFollowUps &&
                          msg.metadata.suggestedFollowUps.length > 0 && (
                            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                              <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block">
                                Recommended Research Follow-Ups
                              </span>
                              <div className="flex flex-wrap gap-2">
                                {msg.metadata.suggestedFollowUps.map((q, qIdx) => (
                                  <button
                                    key={qIdx}
                                    type="button"
                                    onClick={() => handleSendMessage(q)}
                                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 hover:border-emerald-500/60 transition-colors text-left"
                                  >
                                    → {q}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                        {/* Epistemic Notice */}
                        <div className="pt-2 text-[10px] text-slate-400 font-mono border-t border-slate-100 dark:border-slate-800">
                          {msg.metadata?.governanceNotice ||
                            'EAI Decision-Support Intelligence · Distinguish facts from analytical models.'}
                        </div>
                      </div>
                    )}
                  </motion.div>
                );
              })}

              {/* Streaming / In-Progress Linear Progress Indicator */}
              {isGenerating && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4 shadow-2xs space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-emerald-600 animate-ping" />
                      <span className="text-xs font-mono font-semibold text-emerald-800 dark:text-emerald-300">
                        {progressPhase || 'Synthesizing research intelligence...'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleStopGeneration}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100"
                    >
                      <Square className="h-3 w-3 text-rose-600" />
                      <span>Stop</span>
                    </button>
                  </div>

                  <div className="w-full h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-600 animate-pulse w-2/3 rounded-full" />
                  </div>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* ========================================================= */}
        {/* BOTTOM: STICKY RESEARCH INPUT CONTROLS                   */}
        {/* ========================================================= */}
        <div className="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 shrink-0">
          <div className="max-w-3xl mx-auto space-y-2">
            <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xs focus-within:ring-1 focus-within:ring-emerald-600 focus-within:border-emerald-600 transition-all p-2">
              <textarea
                ref={textareaRef}
                rows={2}
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder={
                  isDeletingActive
                    ? 'This research session is currently being deleted...'
                    : 'Ask a research question, analyze a policy, compare countries, or explore evidence...'
                }
                className="w-full text-xs sm:text-sm bg-transparent border-0 p-1 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none resize-none leading-relaxed disabled:opacity-50"
                disabled={isGenerating || isDeletingActive}
              />

              <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800 text-xs">
                <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono">
                  <span>Press <kbd className="px-1 rounded bg-slate-100 dark:bg-slate-800 border">Enter</kbd> to submit</span>
                  <span aria-hidden="true">·</span>
                  <span>Shift+Enter for newline</span>
                </div>

                <div className="flex items-center gap-2">
                  {messages.length > 0 && (
                    <button
                      type="button"
                      onClick={handleRegenerate}
                      disabled={isGenerating || isDeletingActive}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-40"
                      title="Regenerate last response"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  )}

                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    type="button"
                    onClick={() => handleSendMessage()}
                    disabled={!inputQuery.trim() || isGenerating || isDeletingActive}
                    className="py-1.5 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs flex items-center gap-1.5 shadow-2xs transition-colors disabled:opacity-40"
                  >
                    <span>Analyze</span>
                    <Send className="h-3 w-3" />
                  </motion.button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
