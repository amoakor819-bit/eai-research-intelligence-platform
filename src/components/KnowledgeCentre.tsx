import React, { useState, useMemo, useEffect } from 'react';
import {
  KnowledgeItem,
  KnowledgeCategory,
  KnowledgeStatus,
  KnowledgeSourceType,
  UserProfile,
  ProjectItem,
  ResearchItem,
  ReportItem,
} from '../types';
import { requestResearchIntelligence } from '../services/ai';
import {
  StrategicPillar,
  STRATEGIC_PILLARS,
  getPillarDefinition,
} from '../data/strategicPillars';
import { KnowledgeDetailModal } from './knowledge/KnowledgeDetailModal';
import {
  KnowledgeFormModal,
  KNOWLEDGE_CATEGORIES,
  SOURCE_TYPES,
} from './knowledge/KnowledgeFormModal';
import {
  BookOpen,
  Search,
  Sparkles,
  ShieldCheck,
  RotateCw,
  Plus,
  Clock,
  Archive,
  FileText,
  ExternalLink,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Calendar,
  Lock,
  Globe,
  SlidersHorizontal,
  ChevronDown,
  X,
  Layers,
} from 'lucide-react';

interface KnowledgeCentreProps {
  currentUser: UserProfile;
  knowledgeItems: KnowledgeItem[];
  onAddKnowledgeItem: (
    item: Omit<KnowledgeItem, 'id' | 'code'> & { id?: string; code?: string }
  ) => Promise<KnowledgeItem> | KnowledgeItem;
  onUpdateKnowledgeItem?: (id: string, updates: Partial<KnowledgeItem>) => Promise<void> | void;
  onDeleteKnowledgeItem?: (id: string) => Promise<void> | void;
  projects?: ProjectItem[];
  researchItems?: ResearchItem[];
  reports?: ReportItem[];
  initialSelectedKnowledgeId?: string;
}

export const KnowledgeCentre: React.FC<KnowledgeCentreProps> = ({
  currentUser,
  knowledgeItems,
  onAddKnowledgeItem,
  onUpdateKnowledgeItem,
  onDeleteKnowledgeItem,
  projects = [],
  researchItems = [],
  reports = [],
  initialSelectedKnowledgeId,
}) => {
  const isSupervisorOrAdmin =
    currentUser.role === 'supervisor' || currentUser.role === 'administrator';
  const isAdmin = currentUser.role === 'administrator';

  // Filters State
  const [selectedPillar, setSelectedPillar] = useState<StrategicPillar | 'ALL' | 'UNASSIGNED'>(
    'ALL'
  );
  const [selectedStatus, setSelectedStatus] = useState<
    'ALL_ACTIVE' | 'ALL' | KnowledgeStatus
  >('ALL_ACTIVE');
  const [selectedCategory, setSelectedCategory] = useState<KnowledgeCategory | 'ALL'>('ALL');
  const [selectedSourceType, setSelectedSourceType] = useState<KnowledgeSourceType | 'ALL'>('ALL');
  const [selectedYear, setSelectedYear] = useState<number | 'ALL'>('ALL');
  const [selectedAccessTier, setSelectedAccessTier] = useState<
    'ALL' | 'Public' | 'Internal' | 'Restricted'
  >('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Modals State
  const [activeDossierItem, setActiveDossierItem] = useState<KnowledgeItem | null>(null);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [formModalItem, setFormModalItem] = useState<KnowledgeItem | null>(null);

  // RAG Intelligence State
  const [ragQuery, setRagQuery] = useState('');
  const [isRagSearching, setIsRagSearching] = useState(false);
  const [ragSynthesizedAnswer, setRagSynthesizedAnswer] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  // Handle deep link / command palette initial selection
  useEffect(() => {
    if (initialSelectedKnowledgeId) {
      const found = knowledgeItems.find((k) => k.id === initialSelectedKnowledgeId);
      if (found) {
        setActiveDossierItem(found);
      }
    }
  }, [initialSelectedKnowledgeId, knowledgeItems]);

  // Derive available publication years
  const availableYears = useMemo<number[]>(() => {
    const rawYears = knowledgeItems
      .map((k) => k.year)
      .filter((y): y is number => typeof y === 'number');
    const uniqueYears = Array.from(new Set<number>(rawYears));
    return uniqueYears.sort((a: number, b: number) => b - a);
  }, [knowledgeItems]);

  // Pillar counts calculated dynamically from actual loaded records
  const pillarCounts = useMemo(() => {
    const counts: Record<string, number> = {
      ALL: knowledgeItems.length,
      UNASSIGNED: 0,
      Education: 0,
      'Social Equality & Justice': 0,
      'Policy Reform & Advocacy': 0,
      'AI & Emerging Technology': 0,
    };

    knowledgeItems.forEach((k) => {
      if (k.strategicPillar && counts[k.strategicPillar] !== undefined) {
        counts[k.strategicPillar]++;
      } else {
        counts.UNASSIGNED++;
      }
    });

    return counts;
  }, [knowledgeItems]);

  // Status Summary Metrics calculated from actual loaded records
  const statusMetrics = useMemo(() => {
    let verified = 0;
    let underReview = 0;
    let drafts = 0;
    let archived = 0;

    knowledgeItems.forEach((k) => {
      if (k.status === 'Verified') verified++;
      else if (k.status === 'Under Review') underReview++;
      else if (k.status === 'Archived') archived++;
      else drafts++; // Default status if undefined
    });

    return {
      total: knowledgeItems.length,
      verified,
      underReview,
      drafts,
      archived,
      active: verified + underReview + drafts,
    };
  }, [knowledgeItems]);

  // Filter items matching all faceted criteria
  const filteredItems = useMemo(() => {
    return knowledgeItems.filter((item) => {
      // 1. Strategic Pillar Filter
      if (selectedPillar === 'UNASSIGNED') {
        if (item.strategicPillar) return false;
      } else if (selectedPillar !== 'ALL') {
        if (item.strategicPillar !== selectedPillar) return false;
      }

      // 2. Status Filter
      if (selectedStatus === 'ALL_ACTIVE') {
        if (item.status === 'Archived') return false;
      } else if (selectedStatus !== 'ALL') {
        const itemStatus = item.status || 'Draft';
        if (itemStatus !== selectedStatus) return false;
      }

      // 3. Category Filter
      if (selectedCategory !== 'ALL') {
        if (item.category !== selectedCategory) return false;
      }

      // 4. Source Type Filter
      if (selectedSourceType !== 'ALL') {
        if (item.sourceType !== selectedSourceType) return false;
      }

      // 5. Year Filter
      if (selectedYear !== 'ALL') {
        if (item.year !== selectedYear) return false;
      }

      // 6. Access Tier Filter
      if (selectedAccessTier !== 'ALL') {
        if (item.accessTier !== selectedAccessTier) return false;
      }

      // 7. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesTitle = item.title?.toLowerCase().includes(q);
        const matchesCode = item.code?.toLowerCase().includes(q);
        const matchesAbstract = item.abstract?.toLowerCase().includes(q);
        const matchesSummary = item.summary?.toLowerCase().includes(q);
        const matchesIssuing = item.issuingBody?.toLowerCase().includes(q);
        const matchesTags = item.tags?.some((t) => t.toLowerCase().includes(q));
        const matchesInsights = item.keyInsights?.some((i) => i.toLowerCase().includes(q));

        if (
          !matchesTitle &&
          !matchesCode &&
          !matchesAbstract &&
          !matchesSummary &&
          !matchesIssuing &&
          !matchesTags &&
          !matchesInsights
        ) {
          return false;
        }
      }

      return true;
    });
  }, [
    knowledgeItems,
    selectedPillar,
    selectedStatus,
    selectedCategory,
    selectedSourceType,
    selectedYear,
    selectedAccessTier,
    searchQuery,
  ]);

  // Reset Filters
  const handleResetFilters = () => {
    setSelectedPillar('ALL');
    setSelectedStatus('ALL_ACTIVE');
    setSelectedCategory('ALL');
    setSelectedSourceType('ALL');
    setSelectedYear('ALL');
    setSelectedAccessTier('ALL');
    setSearchQuery('');
  };

  const hasActiveFilters =
    selectedPillar !== 'ALL' ||
    selectedStatus !== 'ALL_ACTIVE' ||
    selectedCategory !== 'ALL' ||
    selectedSourceType !== 'ALL' ||
    selectedYear !== 'ALL' ||
    selectedAccessTier !== 'ALL' ||
    searchQuery !== '';

  // CRUD Actions
  const handleCreateNew = () => {
    setFormModalItem(null);
    setIsFormModalOpen(true);
  };

  const handleEditItem = (item: KnowledgeItem) => {
    setFormModalItem(item);
    setIsFormModalOpen(true);
  };

  const handleSaveItem = async (data: Partial<KnowledgeItem>) => {
    try {
      if (formModalItem) {
        if (onUpdateKnowledgeItem) {
          await onUpdateKnowledgeItem(formModalItem.id, data);
          setActionFeedback(`Successfully updated record "${data.title || formModalItem.title}".`);
          // Update active dossier if open
          if (activeDossierItem?.id === formModalItem.id) {
            setActiveDossierItem({ ...formModalItem, ...data } as KnowledgeItem);
          }
        }
      } else {
        const newItem = await onAddKnowledgeItem(data as Omit<KnowledgeItem, 'id' | 'code'>);
        setActionFeedback(`Indexed new record "${newItem.title}".`);
      }
    } catch (err: any) {
      console.error('Error saving knowledge item:', err);
      setActionFeedback(`Error saving record: ${err?.message || 'Operation failed'}`);
    } finally {
      setIsFormModalOpen(false);
      setTimeout(() => setActionFeedback(null), 5000);
    }
  };

  const handleVerifyItem = async (item: KnowledgeItem, notes: string) => {
    if (!onUpdateKnowledgeItem) return;
    try {
      const now = new Date().toISOString();
      await onUpdateKnowledgeItem(item.id, {
        status: 'Verified',
        verifiedBy: currentUser.name,
        verifiedAt: now,
        verificationNotes: notes || item.verificationNotes || 'Verified by EAI Directorate',
      });
      setActionFeedback(`Record "${item.code}" marked as Institutionally Verified.`);
      if (activeDossierItem?.id === item.id) {
        setActiveDossierItem({
          ...item,
          status: 'Verified',
          verifiedBy: currentUser.name,
          verifiedAt: now,
          verificationNotes: notes || item.verificationNotes || 'Verified by EAI Directorate',
        });
      }
    } catch (err: any) {
      console.error('Verification error:', err);
      setActionFeedback(`Verification error: ${err?.message || 'Failed'}`);
    } finally {
      setTimeout(() => setActionFeedback(null), 5000);
    }
  };

  const handleArchiveItem = async (item: KnowledgeItem) => {
    if (!onUpdateKnowledgeItem) return;
    try {
      const now = new Date().toISOString();
      await onUpdateKnowledgeItem(item.id, {
        status: 'Archived',
        archivedBy: currentUser.name,
        archivedAt: now,
      });
      setActionFeedback(`Record "${item.code}" moved to Institutional Archive.`);
      if (activeDossierItem?.id === item.id) {
        setActiveDossierItem({
          ...item,
          status: 'Archived',
          archivedBy: currentUser.name,
          archivedAt: now,
        });
      }
    } catch (err: any) {
      console.error('Archive error:', err);
      setActionFeedback(`Archive error: ${err?.message || 'Failed'}`);
    } finally {
      setTimeout(() => setActionFeedback(null), 5000);
    }
  };

  const handleRestoreItem = async (item: KnowledgeItem) => {
    if (!onUpdateKnowledgeItem) return;
    try {
      await onUpdateKnowledgeItem(item.id, {
        status: 'Under Review',
      });
      setActionFeedback(`Record "${item.code}" restored from archive to Under Review.`);
      if (activeDossierItem?.id === item.id) {
        setActiveDossierItem({
          ...item,
          status: 'Under Review',
        });
      }
    } catch (err: any) {
      console.error('Restore error:', err);
      setActionFeedback(`Restore error: ${err?.message || 'Failed'}`);
    } finally {
      setTimeout(() => setActionFeedback(null), 5000);
    }
  };

  const handleSubmitForReview = async (item: KnowledgeItem) => {
    if (!onUpdateKnowledgeItem) return;
    try {
      await onUpdateKnowledgeItem(item.id, {
        status: 'Under Review',
      });
      setActionFeedback(`Record "${item.code}" submitted for institutional review.`);
      if (activeDossierItem?.id === item.id) {
        setActiveDossierItem({
          ...item,
          status: 'Under Review',
        });
      }
    } catch (err: any) {
      console.error('Submit review error:', err);
      setActionFeedback(`Error submitting review: ${err?.message || 'Failed'}`);
    } finally {
      setTimeout(() => setActionFeedback(null), 5000);
    }
  };

  const handleDeleteItem = async (id: string, title: string) => {
    if (!onDeleteKnowledgeItem) return;
    try {
      await onDeleteKnowledgeItem(id);
      setActionFeedback(`Permanently deleted record "${title}".`);
      if (activeDossierItem?.id === id) {
        setActiveDossierItem(null);
      }
    } catch (err: any) {
      console.error('Delete error:', err);
      setActionFeedback(`Delete error: ${err?.message || 'Failed'}`);
    } finally {
      setTimeout(() => setActionFeedback(null), 5000);
    }
  };

  // RAG Natural Language Handler
  const handleRagSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ragQuery.trim()) return;

    setIsRagSearching(true);
    setRagSynthesizedAnswer(null);

    try {
      const response = await requestResearchIntelligence(
        'knowledge-search-rag',
        {
          indexedDocuments: knowledgeItems.map((k) => ({
            code: k.code,
            title: k.title,
            category: k.category,
            strategicPillar: k.strategicPillar,
            status: k.status,
            sourceType: k.sourceType,
            abstract: k.abstract,
            year: k.year,
            keyInsights: k.keyInsights,
          })),
        },
        ragQuery
      );

      if (response.result) {
        setRagSynthesizedAnswer(response.result);
      }
    } catch (err) {
      console.error('RAG synthesis error:', err);
      setRagSynthesizedAnswer(
        'Intelligence query temporarily unavailable. Please verify API configuration.'
      );
    } finally {
      setIsRagSearching(false);
    }
  };

  const presetQueries = [
    'What research has EAI conducted on youth employment and TVET?',
    'What are the statutory guidelines under the Ghana Data Protection Act 843?',
    'How does mother-tongue bilingual education impact primary literacy in Ghana?',
    'What continental benchmarks exist for AU Agenda 2063 and CESA 16-25?',
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300" id="knowledge-centre-view">
      {/* Action Notification Banner */}
      {actionFeedback && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700 text-xs font-semibold text-emerald-800 dark:text-emerald-200 flex items-center justify-between shadow-xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{actionFeedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionFeedback(null)}
            className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Top Header & Repository Identity */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#D49A3D]">
              Educate Africa Institute
            </span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="text-xs text-slate-500">
              Institutional Evidence Repository & Knowledge Governance
            </span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F2137] dark:text-slate-100">
            Knowledge Centre
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
            Controlled repository for verified empirical monographs, educational policy briefs,
            statutory frameworks, and institutional knowledge aligned with EAI strategic pillars.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {isSupervisorOrAdmin ? (
            <button
              type="button"
              onClick={handleCreateNew}
              className="px-4 py-2.5 rounded-xl bg-[#0F2137] hover:bg-[#1A365D] dark:bg-[#D49A3D] dark:hover:bg-[#c38930] dark:text-[#0F2137] text-white font-bold text-xs flex items-center gap-2 shadow-md transition-colors"
              id="btn-index-evidence"
            >
              <Plus className="h-4 w-4" />
              <span>Index Evidence Record</span>
            </button>
          ) : (
            <div
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 bg-slate-50 dark:bg-slate-900/50 flex items-center gap-1.5"
              title="Supervisor or Administrator privileges required to index or verify evidence"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
              <span>Read & Inquire Access ({currentUser.role})</span>
            </div>
          )}
        </div>
      </div>

      {/* Institutional Evidence Governance Summary Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div
          onClick={() => setSelectedStatus('ALL')}
          className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
            selectedStatus === 'ALL'
              ? 'border-[#0F2137] dark:border-slate-400 bg-slate-100 dark:bg-slate-800'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
          }`}
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
            Total Records
          </span>
          <span className="text-xl font-bold font-mono text-[#0F2137] dark:text-slate-100">
            {statusMetrics.total}
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">In repository</span>
        </div>

        <div
          onClick={() => setSelectedStatus('Verified')}
          className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
            selectedStatus === 'Verified'
              ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-300'
          }`}
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
            <ShieldCheck className="h-3 w-3" />
            Verified
          </span>
          <span className="text-xl font-bold font-mono text-emerald-800 dark:text-emerald-300">
            {statusMetrics.verified}
          </span>
          <span className="text-[10px] text-emerald-600/80 dark:text-emerald-400/70 block mt-0.5">
            Peer/Statutory vetted
          </span>
        </div>

        <div
          onClick={() => setSelectedStatus('Under Review')}
          className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
            selectedStatus === 'Under Review'
              ? 'border-amber-500 bg-amber-50/60 dark:bg-amber-950/30'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-amber-300'
          }`}
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1">
            <Clock className="h-3 w-3" />
            Under Review
          </span>
          <span className="text-xl font-bold font-mono text-amber-800 dark:text-amber-300">
            {statusMetrics.underReview}
          </span>
          <span className="text-[10px] text-amber-600/80 dark:text-amber-400/70 block mt-0.5">
            Awaiting verification
          </span>
        </div>

        <div
          onClick={() => setSelectedStatus('Draft')}
          className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
            selectedStatus === 'Draft'
              ? 'border-slate-400 bg-slate-100 dark:bg-slate-800'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
          }`}
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center gap-1">
            <FileText className="h-3 w-3" />
            Drafts
          </span>
          <span className="text-xl font-bold font-mono text-slate-800 dark:text-slate-200">
            {statusMetrics.drafts}
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">Unreviewed</span>
        </div>

        <div
          onClick={() => setSelectedStatus('Archived')}
          className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
            selectedStatus === 'Archived'
              ? 'border-purple-500 bg-purple-50/60 dark:bg-purple-950/30'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-purple-300'
          }`}
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-400 flex items-center gap-1">
            <Archive className="h-3 w-3" />
            Archived
          </span>
          <span className="text-xl font-bold font-mono text-purple-800 dark:text-purple-300">
            {statusMetrics.archived}
          </span>
          <span className="text-[10px] text-purple-600/80 dark:text-purple-400/70 block mt-0.5">
            Historical records
          </span>
        </div>
      </div>

      {/* STRATEGIC PILLAR FILTER BAR */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-[#D49A3D]" />
            EAI Strategic Pillars Filter
          </span>
          <span className="text-[11px] text-slate-400">
            4 Core Institutional Priorities + Cross-Cutting
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          {/* ALL PILLARS */}
          <button
            type="button"
            onClick={() => setSelectedPillar('ALL')}
            className={`px-3 py-2 rounded-xl font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
              selectedPillar === 'ALL'
                ? 'bg-[#0F2137] text-white dark:bg-slate-700 shadow-xs'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100'
            }`}
          >
            <span>All Pillars</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                selectedPillar === 'ALL'
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              {pillarCounts.ALL}
            </span>
          </button>

          {/* 4 STRATEGIC PILLARS */}
          {STRATEGIC_PILLARS.map((p) => {
            const isSelected = selectedPillar === p.id;
            const count = pillarCounts[p.id] || 0;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPillar(p.id)}
                className={`px-3 py-2 rounded-xl font-semibold whitespace-nowrap transition-all flex items-center gap-2 border ${
                  isSelected
                    ? `${p.colorClass.bg} border-[#D49A3D] ${p.colorClass.text} shadow-xs`
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                }`}
              >
                <span>{p.displayName}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                    isSelected ? 'bg-black/10 dark:bg-white/20' : 'bg-slate-100 dark:bg-slate-800'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}

          {/* UNASSIGNED PILLAR */}
          {pillarCounts.UNASSIGNED > 0 && (
            <button
              type="button"
              onClick={() => setSelectedPillar('UNASSIGNED')}
              className={`px-3 py-2 rounded-xl font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
                selectedPillar === 'UNASSIGNED'
                  ? 'bg-slate-800 text-white dark:bg-slate-700 shadow-xs'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-100'
              }`}
            >
              <span>Unassigned</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                {pillarCounts.UNASSIGNED}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* FILTER CONTROLS & SEARCH BAR */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search evidence by title, abstract, insights, issuing body, code, tags..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:border-[#D49A3D]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-slate-600"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAdvancedFilters((prev) => !prev)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-colors ${
                showAdvancedFilters || hasActiveFilters
                  ? 'border-[#D49A3D] text-[#0F2137] dark:text-[#D49A3D] bg-amber-50/50 dark:bg-amber-950/20'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Faceted Filters</span>
              {hasActiveFilters && (
                <span className="h-2 w-2 rounded-full bg-[#D49A3D]"></span>
              )}
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-3 py-2 rounded-xl text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Reset All
              </button>
            )}
          </div>
        </div>

        {/* Faceted Dropdowns (Expanded or Visible) */}
        {showAdvancedFilters && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-3 animate-in fade-in">
            {/* Status Filter */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Evidence Status
              </label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as any)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden"
              >
                <option value="ALL_ACTIVE">Active Records (Excl. Archived)</option>
                <option value="ALL">All Statuses (Incl. Archived)</option>
                <option value="Verified">Verified Only</option>
                <option value="Under Review">Under Review Only</option>
                <option value="Draft">Drafts Only</option>
                <option value="Archived">Archived Only</option>
              </select>
            </div>

            {/* Source Type Filter */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Source Type
              </label>
              <select
                value={selectedSourceType}
                onChange={(e) => setSelectedSourceType(e.target.value as any)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden"
              >
                <option value="ALL">All Source Types</option>
                {SOURCE_TYPES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            {/* Institutional Category Filter */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                Institutional Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as any)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden"
              >
                <option value="ALL">All 10 Categories</option>
                {KNOWLEDGE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Publication Year & Access Tier */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Year
                </label>
                <select
                  value={selectedYear}
                  onChange={(e) =>
                    setSelectedYear(e.target.value === 'ALL' ? 'ALL' : Number(e.target.value))
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden"
                >
                  <option value="ALL">All Years</option>
                  {availableYears.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Access
                </label>
                <select
                  value={selectedAccessTier}
                  onChange={(e) => setSelectedAccessTier(e.target.value as any)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden"
                >
                  <option value="ALL">All Tiers</option>
                  <option value="Public">Public</option>
                  <option value="Internal">Internal</option>
                  <option value="Restricted">Restricted</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* 10 Institutional Categories Navigation Strip */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto text-[11px]">
          <span className="text-slate-400 uppercase font-bold shrink-0 mr-1">Domains:</span>
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={`px-2.5 py-1 rounded-lg whitespace-nowrap font-medium transition-all ${
              selectedCategory === 'ALL'
                ? 'bg-[#0F2137] text-white dark:bg-slate-700'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            All Domains
          </button>
          {KNOWLEDGE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-lg whitespace-nowrap font-medium transition-all ${
                selectedCategory === cat
                  ? 'bg-[#0F2137] text-white dark:bg-slate-700'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* RAG INTELLIGENCE INQUIRY PANEL */}
      <div className="bg-gradient-to-br from-[#0F2137] to-[#1A365D] rounded-2xl p-6 text-white shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#D49A3D]" />
            <h2 className="font-serif font-bold text-base text-white">
              Institutional RAG Research Intelligence
            </h2>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-slate-300">
            {knowledgeItems.length} Records Indexed
          </span>
        </div>

        <p className="text-xs text-slate-300">
          Inquire into institutional research evidence. The synthesis engine searches across
          indexed abstracts, policy findings, and citations to produce strictly grounded answers.
        </p>

        <form onSubmit={handleRagSearch} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={ragQuery}
              onChange={(e) => setRagQuery(e.target.value)}
              placeholder="e.g. How does mother-tongue bilingual education impact primary literacy in Ghana?"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-slate-400 text-xs sm:text-sm focus:outline-hidden focus:border-[#D49A3D]"
            />
          </div>
          <button
            type="submit"
            disabled={isRagSearching || !ragQuery.trim()}
            className="px-5 py-2.5 rounded-xl bg-[#D49A3D] hover:bg-[#c38930] text-[#0F2137] font-bold text-xs shadow-md transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            {isRagSearching ? (
              <>
                <RotateCw className="h-4 w-4 animate-spin" />
                <span>Synthesizing...</span>
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                <span>Synthesize</span>
              </>
            )}
          </button>
        </form>

        {/* Preset Queries */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] text-slate-400">Institutional inquiries:</span>
          {presetQueries.map((pq, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setRagQuery(pq)}
              className="text-[11px] px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-slate-200 transition-colors text-left"
            >
              {pq}
            </button>
          ))}
        </div>

        {/* Synthesized Output */}
        {ragSynthesizedAnswer && (
          <div className="mt-4 p-5 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 animate-in fade-in space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="text-xs font-bold text-[#D49A3D] uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4" />
                Institutional Evidence Synthesis
              </span>
              <span className="text-[10px] text-amber-300 font-mono">
                Institutional Synthesis: Cross-referenced against indexed documents
              </span>
            </div>
            <div className="text-xs sm:text-sm font-serif leading-relaxed text-slate-100 whitespace-pre-wrap">
              {ragSynthesizedAnswer}
            </div>
          </div>
        )}
      </div>

      {/* REPOSITORY CARD DIRECTORY */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Institutional Evidence Directory ({filteredItems.length}{' '}
            {filteredItems.length === 1 ? 'record' : 'records'})
          </div>

          {selectedStatus === 'ALL_ACTIVE' && (
            <span className="text-[11px] text-slate-400">
              Archived items hidden. Select "All Statuses" or "Archived" to inspect.
            </span>
          )}
        </div>

        {filteredItems.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-slate-500 space-y-3">
            <BookOpen className="h-8 w-8 mx-auto text-slate-400 opacity-60" />
            <p className="font-semibold text-slate-700 dark:text-slate-300">
              No institutional evidence records match the selected filters.
            </p>
            <p className="text-slate-400 max-w-md mx-auto">
              Try resetting your strategic pillar or status filters, or clear your search keyword.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-4 py-2 rounded-xl bg-[#0F2137] dark:bg-slate-700 text-white font-semibold text-xs shadow-xs"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredItems.map((item) => {
              const pillarDef = getPillarDefinition(item.strategicPillar);

              return (
                <div
                  key={item.id}
                  onClick={() => setActiveDossierItem(item)}
                  className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#D49A3D]/80 rounded-2xl p-5 transition-all shadow-2xs hover:shadow-md flex flex-col justify-between cursor-pointer space-y-4"
                  id={`knowledge-card-${item.id}`}
                >
                  <div className="space-y-2.5">
                    {/* Top Badges Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[#0F2137] dark:text-[#D49A3D] font-bold border border-slate-200 dark:border-slate-700">
                          {item.code}
                        </span>

                        {/* Status Badge */}
                        {item.status === 'Verified' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">
                            <ShieldCheck className="h-3 w-3" />
                            Verified
                          </span>
                        ) : item.status === 'Under Review' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
                            <Clock className="h-3 w-3" />
                            Under Review
                          </span>
                        ) : item.status === 'Archived' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300 border border-purple-300 dark:border-purple-700">
                            <Archive className="h-3 w-3" />
                            Archived
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700">
                            <FileText className="h-3 w-3" />
                            Draft
                          </span>
                        )}

                        {/* Pillar Badge */}
                        {pillarDef && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${pillarDef.colorClass.badge}`}
                          >
                            {pillarDef.displayName}
                          </span>
                        )}
                      </div>

                      <span className="text-[11px] font-mono text-slate-400">
                        {item.year}
                      </span>
                    </div>

                    {/* Title */}
                    <h3 className="text-sm sm:text-base font-serif font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#D49A3D] transition-colors leading-snug">
                      {item.title}
                    </h3>

                    {/* Metadata Sub-line */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <span>Authority: <strong className="text-slate-700 dark:text-slate-300">{item.issuingBody}</strong></span>
                      {item.sourceType && (
                        <span>• Type: <span className="text-slate-700 dark:text-slate-300 font-medium">{item.sourceType}</span></span>
                      )}
                      <span>• Domain: <span className="text-slate-700 dark:text-slate-300">{item.category}</span></span>
                    </div>

                    {/* Abstract Preview */}
                    <p className="text-xs text-slate-600 dark:text-slate-300 font-serif leading-relaxed line-clamp-3">
                      {item.abstract}
                    </p>

                    {/* Primary Insight Preview */}
                    {item.keyInsights && item.keyInsights.length > 0 && (
                      <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                          Key Institutional Finding:
                        </span>
                        <p className="text-[11px] text-slate-700 dark:text-slate-300 line-clamp-2">
                          "{item.keyInsights[0]}"
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Card Footer */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {item.tags?.slice(0, 3).map((tag, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-3 text-slate-400">
                      {item.verifiedSourceUrl && (
                        <span
                          className="flex items-center gap-1 text-blue-600 dark:text-blue-400 font-medium"
                          title="Verified external URL attached"
                        >
                          <ExternalLink className="h-3 w-3" />
                          <span className="text-[10px]">Source Attached</span>
                        </span>
                      )}
                      <span className="font-mono text-[10px]">
                        {item.citationsCount || 0} citations
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* DETAIL DOSSIER MODAL */}
      <KnowledgeDetailModal
        item={activeDossierItem}
        isOpen={Boolean(activeDossierItem)}
        onClose={() => setActiveDossierItem(null)}
        currentUser={currentUser}
        onEdit={(item) => {
          setActiveDossierItem(null);
          handleEditItem(item);
        }}
        onVerify={handleVerifyItem}
        onArchive={handleArchiveItem}
        onRestore={handleRestoreItem}
        onSubmitForReview={handleSubmitForReview}
        onDelete={handleDeleteItem}
        projects={projects}
        researchItems={researchItems}
        reports={reports}
      />

      {/* CREATE / EDIT FORM MODAL */}
      <KnowledgeFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSave={handleSaveItem}
        initialItem={formModalItem}
        currentUser={currentUser}
        totalExistingCount={knowledgeItems.length}
        projects={projects}
        researchItems={researchItems}
        reports={reports}
      />
    </div>
  );
};
