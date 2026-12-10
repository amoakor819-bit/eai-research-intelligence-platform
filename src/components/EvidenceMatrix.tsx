import React, { useState, useMemo } from 'react';
import {
  EvidenceItem,
  EvidenceSourceType,
  EvidenceStatus,
  UserProfile,
  ProjectItem,
  ResearchItem,
  DocumentItem,
  KnowledgeItem,
  DatasetItem,
} from '../types';
import { CANONICAL_STRATEGIC_PILLARS, StrategicPillar } from '../data/strategicPillars';
import { requestResearchIntelligence } from '../services/ai';
import {
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  BookOpen,
  FileText,
  Briefcase,
  Layers,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  Plus,
  ArrowUpDown,
  Compass,
  Calendar,
  Eye,
  Trash2,
  Edit3,
  Archive,
  Award,
  Link as LinkIcon,
  HelpCircle,
  RotateCw,
  Copy,
  Check,
} from 'lucide-react';

interface EvidenceMatrixProps {
  currentUser: UserProfile;
  evidenceItems: EvidenceItem[];
  onAddEvidenceItem: (item: Omit<EvidenceItem, 'id' | 'createdAt' | 'updatedAt'>) => Promise<EvidenceItem>;
  onUpdateEvidenceItem: (id: string, updates: Partial<EvidenceItem>) => Promise<void>;
  onVerifyEvidenceItem: (id: string, verifiedBy: string, status?: EvidenceStatus) => Promise<void>;
  onDeleteEvidenceItem: (id: string) => Promise<void>;
  projects: ProjectItem[];
  researchItems: ResearchItem[];
  documents: DocumentItem[];
  knowledgeItems: KnowledgeItem[];
  datasets: DatasetItem[];
  onCompareSelected?: (items: EvidenceItem[]) => void;
  onInspectSource?: (sourceType: EvidenceSourceType, sourceId: string) => void;
}

export const EvidenceMatrix: React.FC<EvidenceMatrixProps> = ({
  currentUser,
  evidenceItems,
  onAddEvidenceItem,
  onUpdateEvidenceItem,
  onVerifyEvidenceItem,
  onDeleteEvidenceItem,
  projects,
  researchItems,
  documents,
  knowledgeItems,
  datasets,
  onCompareSelected,
  onInspectSource,
}) => {
  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPillar, setSelectedPillar] = useState<string>('all');
  const [selectedSourceType, setSelectedSourceType] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedProjectId, setSelectedProjectId] = useState<string>('all');

  // Multi-select for comparison
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Modals
  const [detailItem, setDetailItem] = useState<EvidenceItem | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isExtractModalOpen, setIsExtractModalOpen] = useState(false);
  const [selectedResearchForExtraction, setSelectedResearchForExtraction] = useState<ResearchItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // AI Synthesis Modal
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiMode, setAiMode] = useState<'evidence-summary' | 'evidence-gap-analysis' | 'evidence-report-section' | 'evidence-compare'>('evidence-summary');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<string>('');

  // Form State for manual creation / edit
  const [editingItem, setEditingItem] = useState<EvidenceItem | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formFinding, setFormFinding] = useState('');
  const [formIndicator, setFormIndicator] = useState('');
  const [formValue, setFormValue] = useState<string>('');
  const [formUnit, setFormUnit] = useState('');
  const [formPillar, setFormPillar] = useState<StrategicPillar>('Education');
  const [formSourceType, setFormSourceType] = useState<EvidenceSourceType>('Dataset');
  const [formSourceId, setFormSourceId] = useState('');
  const [formSourceTitle, setFormSourceTitle] = useState('');
  const [formGeographicScope, setFormGeographicScope] = useState('Western Region, Ghana');
  const [formPopulationScope, setFormPopulationScope] = useState('Basic School Educators');
  const [formMethodology, setFormMethodology] = useState('');
  const [formLimitations, setFormLimitations] = useState('');
  const [formCitation, setFormCitation] = useState('');
  const [formProjectId, setFormProjectId] = useState('');
  const [formStatus, setFormStatus] = useState<EvidenceStatus>('Draft');

  const canVerify = currentUser.role === 'administrator' || currentUser.role === 'supervisor';
  const canCreate = currentUser.permissions.canCreateEvidence ?? true;

  const canEditItem = (item: EvidenceItem) => {
    if (currentUser.role === 'administrator' || currentUser.role === 'supervisor') return true;
    if (currentUser.role === 'researcher') {
      return item.evidenceStatus !== 'Verified' && item.evidenceStatus !== 'Superseded';
    }
    return false;
  };

  // Filtered Evidence
  const filteredEvidence = useMemo(() => {
    return evidenceItems.filter((item) => {
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = item.title.toLowerCase().includes(q);
        const matchFinding = item.finding.toLowerCase().includes(q);
        const matchIndicator = (item.indicator || '').toLowerCase().includes(q);
        const matchSource = (item.sourceTitle || '').toLowerCase().includes(q);
        const matchGeo = (item.geographicScope || '').toLowerCase().includes(q);
        if (!matchTitle && !matchFinding && !matchIndicator && !matchSource && !matchGeo) {
          return false;
        }
      }

      // Pillar
      if (selectedPillar !== 'all' && item.strategicPillar !== selectedPillar) {
        return false;
      }

      // Source Type
      if (selectedSourceType !== 'all' && item.sourceType !== selectedSourceType) {
        return false;
      }

      // Status
      if (selectedStatus !== 'all' && item.evidenceStatus !== selectedStatus) {
        return false;
      }

      // Project
      if (selectedProjectId !== 'all' && item.projectId !== selectedProjectId) {
        return false;
      }

      return true;
    });
  }, [evidenceItems, searchQuery, selectedPillar, selectedSourceType, selectedStatus, selectedProjectId]);

  // Metric counts
  const verifiedCount = evidenceItems.filter((e) => e.evidenceStatus === 'Verified').length;
  const extractedCount = evidenceItems.filter((e) => e.evidenceStatus === 'Extracted').length;
  const draftCount = evidenceItems.filter((e) => e.evidenceStatus === 'Draft').length;

  // Multi-select toggle
  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredEvidence.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredEvidence.map((e) => e.id));
    }
  };

  const handleLaunchComparison = () => {
    const items = evidenceItems.filter((e) => selectedIds.includes(e.id));
    if (onCompareSelected && items.length > 0) {
      onCompareSelected(items);
    }
  };

  const handleOpenAiSynthesis = (mode: 'evidence-summary' | 'evidence-gap-analysis' | 'evidence-report-section' | 'evidence-compare') => {
    setAiMode(mode);
    setIsAiModalOpen(true);
    setAiResult('');
    handleRunAiSynthesis(mode);
  };

  const handleRunAiSynthesis = async (mode: 'evidence-summary' | 'evidence-gap-analysis' | 'evidence-report-section' | 'evidence-compare') => {
    setAiLoading(true);
    const targetItems = selectedIds.length > 0
      ? evidenceItems.filter((e) => selectedIds.includes(e.id))
      : filteredEvidence;

    try {
      const resp = await requestResearchIntelligence(
        mode,
        {
          evidenceItems: targetItems,
          totalCount: targetItems.length,
          pillars: Array.from(new Set(targetItems.map((e) => e.strategicPillar))),
        },
        `Conduct rigorous institutional evidence synthesis strictly grounded on the supplied ${targetItems.length} records.`
      );
      setAiResult(resp.result);
    } catch (err: any) {
      setAiResult(`Error executing evidence synthesis: ${err.message}`);
    } finally {
      setAiLoading(false);
    }
  };

  const handleCopyCitation = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Open Create Modal
  const handleOpenCreateModal = () => {
    setEditingItem(null);
    setFormTitle('');
    setFormFinding('');
    setFormIndicator('');
    setFormValue('');
    setFormUnit('');
    setFormPillar('Education');
    setFormSourceType('Dataset');
    setFormSourceId(datasets[0]?.id || 'ds-01');
    setFormSourceTitle(datasets[0]?.name || 'Baseline Dataset');
    setFormGeographicScope('Western Region, Ghana');
    setFormPopulationScope('Basic School Educators');
    setFormMethodology('Quantitative survey microdata');
    setFormLimitations('Sample restricted to selected regional circuits.');
    setFormCitation('Educate Africa Institute Research Repository (2026).');
    setFormProjectId(projects[0]?.id || '');
    setFormStatus(canVerify ? 'Verified' : 'Draft');
    setIsCreateModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (item: EvidenceItem) => {
    setEditingItem(item);
    setFormTitle(item.title);
    setFormFinding(item.finding);
    setFormIndicator(item.indicator || '');
    setFormValue(item.value !== undefined ? String(item.value) : '');
    setFormUnit(item.unit || '');
    setFormPillar(item.strategicPillar);
    setFormSourceType(item.sourceType);
    setFormSourceId(item.sourceId);
    setFormSourceTitle(item.sourceTitle);
    setFormGeographicScope(item.geographicScope || '');
    setFormPopulationScope(item.populationScope || '');
    setFormMethodology(item.methodology || '');
    setFormLimitations(item.limitations || '');
    setFormCitation(item.citation || '');
    setFormProjectId(item.projectId || '');
    setFormStatus(item.evidenceStatus);
    setIsCreateModalOpen(true);
  };

  const handleSaveEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formFinding.trim()) return;

    const payload = {
      title: formTitle.trim(),
      finding: formFinding.trim(),
      indicator: formIndicator.trim() || undefined,
      value: formValue ? Number(formValue) || formValue : undefined,
      unit: formUnit.trim() || undefined,
      strategicPillar: formPillar,
      sourceType: formSourceType,
      sourceId: formSourceId || 'src-manual',
      sourceTitle: formSourceTitle || 'Institutional Record',
      geographicScope: formGeographicScope.trim() || undefined,
      populationScope: formPopulationScope.trim() || undefined,
      methodology: formMethodology.trim() || undefined,
      limitations: formLimitations.trim() || undefined,
      citation: formCitation.trim() || undefined,
      projectId: formProjectId || undefined,
      evidenceStatus: formStatus,
      verifiedBy: formStatus === 'Verified' ? (editingItem?.verifiedBy || currentUser.name) : undefined,
      verifiedAt: formStatus === 'Verified' ? (editingItem?.verifiedAt || new Date().toISOString()) : undefined,
    };

    if (editingItem) {
      await onUpdateEvidenceItem(editingItem.id, payload);
      if (detailItem && detailItem.id === editingItem.id) {
        setDetailItem({ ...detailItem, ...payload });
      }
    } else {
      await onAddEvidenceItem(payload);
    }

    setIsCreateModalOpen(false);
    setEditingItem(null);
  };

  // Extract from Research Dossier
  const handleOpenExtractModal = () => {
    if (researchItems.length > 0) {
      setSelectedResearchForExtraction(researchItems[0]);
    }
    setIsExtractModalOpen(true);
  };

  const handleExecuteExtraction = async () => {
    if (!selectedResearchForExtraction) return;

    const res = selectedResearchForExtraction;
    const keyFinding = res.findings && res.findings.length > 0
      ? res.findings[0]
      : (res.summary || res.objectives || 'Empirical research observation documented.');

    await onAddEvidenceItem({
      title: `Finding from: ${res.title}`,
      finding: keyFinding,
      indicator: res.researchQuestion || 'Pedagogical & Policy Delivery Indicator',
      strategicPillar: res.strategicPillar,
      sourceType: 'Research Dossier',
      sourceId: res.id,
      sourceTitle: res.title,
      researchId: res.id,
      projectId: res.projectId,
      geographicScope: res.geographicalFocus || 'Ghanaian Educational Clusters',
      populationScope: res.targetPopulation || 'Pre-Tertiary School Cohorts',
      methodology: res.methodology || 'Convergent Mixed-Methods Research',
      limitations: res.limitations || 'Findings bounded by sampled district parameters.',
      citation: `EAI Research Dossier ${res.code || res.id}: "${res.title}" (${new Date(res.createdAt).getFullYear()}).`,
      evidenceStatus: 'Extracted',
    });

    setIsExtractModalOpen(false);
  };

  const getSourceIcon = (sourceType: EvidenceSourceType) => {
    switch (sourceType) {
      case 'Dataset':
        return <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />;
      case 'Research Dossier':
        return <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />;
      case 'Institutional Knowledge':
        return <Award className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
      case 'Document':
        return <FileText className="w-4 h-4 text-purple-600 dark:text-purple-400" />;
      case 'Project Evidence':
        return <Briefcase className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />;
      default:
        return <Layers className="w-4 h-4 text-slate-500" />;
    }
  };

  const getStatusBadge = (status: EvidenceStatus) => {
    switch (status) {
      case 'Verified':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
            <ShieldCheck className="w-3.5 h-3.5" />
            Verified
          </span>
        );
      case 'Extracted':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-300 dark:border-blue-800">
            <Sparkles className="w-3.5 h-3.5" />
            Extracted
          </span>
        );
      case 'Draft':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
            <AlertCircle className="w-3.5 h-3.5" />
            Draft
          </span>
        );
      case 'Superseded':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-slate-700">
            Superseded
          </span>
        );
    }
  };

  return (
    <div className="space-y-6" id="evidence-matrix-container">
      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                EAI Phase 2 • Step 4
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Institutional Evidence & Data Intelligence Foundation
              </span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Evidence Matrix & Provenance Registry
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-3xl mt-1">
              Traceable, empirical findings grounded in primary microdata datasets, research dossiers, statutory documents, and verified institutional knowledge. Rigorously separated from ungrounded claims.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => handleOpenAiSynthesis('evidence-summary')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800 rounded-lg transition-colors"
              title="AI Evidence Synthesis"
            >
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Evidence Synthesis
            </button>

            <button
              onClick={handleOpenExtractModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg transition-colors"
            >
              <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Extract from Dossier
            </button>

            {canCreate && (
              <button
                onClick={handleOpenCreateModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors"
              >
                <Plus className="w-4 h-4" />
                Register Evidence
              </button>
            )}
          </div>
        </div>

        {/* Analytical Metric Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-slate-200 dark:border-slate-800">
          <div className="bg-slate-50 dark:bg-slate-800/60 rounded-lg p-3 border border-slate-200/80 dark:border-slate-700/60">
            <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Evidence Records</div>
            <div className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">{evidenceItems.length}</div>
          </div>
          <div className="bg-emerald-50/60 dark:bg-emerald-950/30 rounded-lg p-3 border border-emerald-200/60 dark:border-emerald-800/40">
            <div className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">Verified Records</div>
            <div className="text-xl font-bold text-emerald-800 dark:text-emerald-200 mt-0.5">{verifiedCount}</div>
          </div>
          <div className="bg-blue-50/60 dark:bg-blue-950/30 rounded-lg p-3 border border-blue-200/60 dark:border-blue-800/40">
            <div className="text-xs text-blue-700 dark:text-blue-400 font-medium">Extracted Records</div>
            <div className="text-xl font-bold text-blue-800 dark:text-blue-200 mt-0.5">{extractedCount}</div>
          </div>
          <div className="bg-amber-50/60 dark:bg-amber-950/30 rounded-lg p-3 border border-amber-200/60 dark:border-amber-800/40">
            <div className="text-xs text-amber-700 dark:text-amber-400 font-medium">Draft Extractions</div>
            <div className="text-xl font-bold text-amber-800 dark:text-amber-200 mt-0.5">{draftCount}</div>
          </div>
        </div>
      </div>

      {/* Multi-Select Floating Bar */}
      {selectedIds.length > 0 && (
        <div className="bg-indigo-900 text-white rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-md animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span className="text-sm font-medium">
              <strong className="font-semibold">{selectedIds.length}</strong> evidence record{selectedIds.length > 1 ? 's' : ''} selected
            </span>
          </div>

          <div className="flex items-center gap-2">
            {selectedIds.length >= 2 && onCompareSelected && (
              <button
                onClick={handleLaunchComparison}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white text-indigo-950 rounded-lg hover:bg-indigo-50 transition-colors shadow-sm"
              >
                <ArrowUpDown className="w-3.5 h-3.5 text-indigo-700" />
                Compare Selected Side-by-Side
              </button>
            )}

            <button
              onClick={() => handleOpenAiSynthesis('evidence-compare')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-indigo-800 hover:bg-indigo-700 text-white rounded-lg transition-colors border border-indigo-700"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
              Cross-Source Synthesis
            </button>

            <button
              onClick={() => setSelectedIds([])}
              className="text-xs text-indigo-200 hover:text-white px-2 py-1"
            >
              Deselect All
            </button>
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search evidence by finding, indicator, research question, keyword, or geography..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Strategic Pillar Filter (Canonical 4 Pillars) */}
          <div className="flex items-center gap-1.5 min-w-[200px]">
            <Compass className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={selectedPillar}
              onChange={(e) => setSelectedPillar(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg py-2 px-2.5 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Strategic Pillars</option>
              {CANONICAL_STRATEGIC_PILLARS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.displayName}
                </option>
              ))}
            </select>
          </div>

          {/* Source Type Filter */}
          <div className="flex items-center gap-1.5 min-w-[170px]">
            <Layers className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={selectedSourceType}
              onChange={(e) => setSelectedSourceType(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg py-2 px-2.5 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Source Types</option>
              <option value="Dataset">Dataset</option>
              <option value="Research Dossier">Research Dossier</option>
              <option value="Institutional Knowledge">Institutional Knowledge</option>
              <option value="Document">Document</option>
              <option value="Project Evidence">Project Evidence</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5 min-w-[140px]">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full text-xs font-medium bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg py-2 px-2.5 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Statuses</option>
              <option value="Verified">Verified</option>
              <option value="Extracted">Extracted</option>
              <option value="Draft">Draft</option>
              <option value="Superseded">Superseded</option>
            </select>
          </div>
        </div>
      </div>

      {/* Evidence Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/75 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <th className="p-3.5 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={filteredEvidence.length > 0 && selectedIds.length === filteredEvidence.length}
                    onChange={toggleSelectAll}
                    className="rounded text-indigo-600 focus:ring-indigo-500"
                    aria-label="Select all evidence"
                  />
                </th>
                <th className="p-3.5 min-w-[240px]">Evidence Title & Finding</th>
                <th className="p-3.5 min-w-[170px]">Indicator & Metric</th>
                <th className="p-3.5 min-w-[150px]">Strategic Pillar</th>
                <th className="p-3.5 min-w-[190px]">Original Source Reference</th>
                <th className="p-3.5 min-w-[120px]">Status</th>
                <th className="p-3.5 text-right min-w-[130px]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredEvidence.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500 dark:text-slate-400">
                    <Layers className="w-8 h-8 text-slate-400 mx-auto mb-2 opacity-50" />
                    <p className="font-medium">No institutional evidence records match the current filters.</p>
                    <p className="text-xs mt-1 text-slate-400">Adjust your search parameters or register a new empirical finding.</p>
                  </td>
                </tr>
              ) : (
                filteredEvidence.map((item) => {
                  const isSelected = selectedIds.includes(item.id);
                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors ${
                        isSelected ? 'bg-indigo-50/50 dark:bg-indigo-950/20' : ''
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="p-3.5 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelect(item.id)}
                          className="rounded text-indigo-600 focus:ring-indigo-500"
                          aria-label={`Select evidence ${item.title}`}
                        />
                      </td>

                      {/* Title & Finding */}
                      <td className="p-3.5">
                        <div className="font-semibold text-slate-900 dark:text-white leading-snug">
                          {item.title}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
                          {item.finding}
                        </div>
                        {item.geographicScope && (
                          <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                            <span className="font-medium text-slate-500 dark:text-slate-400">Scope:</span> {item.geographicScope}
                            {item.populationScope && ` • ${item.populationScope}`}
                          </div>
                        )}
                      </td>

                      {/* Indicator & Metric */}
                      <td className="p-3.5">
                        {item.indicator ? (
                          <div className="text-xs font-medium text-slate-800 dark:text-slate-200">
                            {item.indicator}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 italic">Descriptive Finding</span>
                        )}
                        {item.value !== undefined && (
                          <div className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded font-mono text-xs font-semibold border border-slate-200 dark:border-slate-700">
                            {item.value} {item.unit || ''}
                          </div>
                        )}
                      </td>

                      {/* Pillar */}
                      <td className="p-3.5">
                        <span className="inline-block text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800/80 px-2 py-1 rounded border border-slate-200 dark:border-slate-700">
                          {item.strategicPillar}
                        </span>
                      </td>

                      {/* Original Source Reference */}
                      <td className="p-3.5">
                        <div className="flex items-start gap-1.5">
                          {getSourceIcon(item.sourceType)}
                          <div>
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 block">
                              {item.sourceType}
                            </span>
                            <span className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1" title={item.sourceTitle}>
                              {item.sourceTitle}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              Ref: {item.sourceId}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="p-3.5 whitespace-nowrap">
                        {getStatusBadge(item.evidenceStatus)}
                        {item.verifiedBy && (
                          <div className="text-[10px] text-slate-400 mt-1">
                            By {item.verifiedBy.split(' ')[0]}
                          </div>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="p-3.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setDetailItem(item)}
                            className="p-1.5 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors"
                            title="Inspect Details & Traceability"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {canEditItem(item) && (
                            <button
                              onClick={() => handleOpenEditModal(item)}
                              className="p-1.5 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors"
                              title="Edit Evidence Record"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                          )}

                          {canVerify && item.evidenceStatus !== 'Verified' && (
                            <button
                              onClick={() => onVerifyEvidenceItem(item.id, currentUser.name, 'Verified')}
                              className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 rounded transition-colors"
                              title="Certify as Verified Institutional Evidence"
                            >
                              <ShieldCheck className="w-4 h-4" />
                            </button>
                          )}

                          {canVerify && item.evidenceStatus === 'Verified' && (
                            <button
                              onClick={() => onVerifyEvidenceItem(item.id, currentUser.name, 'Superseded')}
                              className="p-1.5 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/60 rounded transition-colors"
                              title="Supersede Evidence Record"
                            >
                              <Archive className="w-4 h-4" />
                            </button>
                          )}

                          {currentUser.role === 'administrator' && (
                            <button
                              onClick={() => onDeleteEvidenceItem(item.id)}
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded transition-colors"
                              title="Remove Evidence Record"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail & Provenance Inspector Modal */}
      {detailItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  {getStatusBadge(detailItem.evidenceStatus)}
                  <span className="text-xs text-slate-500 font-mono">ID: {detailItem.id}</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {detailItem.title}
                </h3>
              </div>
              <button
                onClick={() => setDetailItem(null)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-5 text-sm">
              {/* Finding */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1">
                  Documented Empirical Finding
                </label>
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                  {detailItem.finding}
                </div>
              </div>

              {/* Indicator & Metric */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1">
                    Measured Indicator
                  </label>
                  <p className="text-slate-900 dark:text-white font-medium">
                    {detailItem.indicator || 'Descriptive qualitative finding'}
                  </p>
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-1">
                    Measured Value & Unit
                  </label>
                  <p className="text-slate-900 dark:text-white font-mono font-semibold">
                    {detailItem.value !== undefined ? `${detailItem.value} ${detailItem.unit || ''}` : 'N/A'}
                  </p>
                </div>
              </div>

              {/* Provenance Box */}
              <div className="p-4 bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/60 rounded-xl space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-300">
                  <LinkIcon className="w-3.5 h-3.5 text-indigo-600" />
                  Originating Source Provenance
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white text-sm block">
                      {detailItem.sourceTitle}
                    </span>
                    <span className="text-xs text-slate-600 dark:text-slate-400">
                      Type: <strong>{detailItem.sourceType}</strong> | Reference ID: <code className="text-xs font-mono">{detailItem.sourceId}</code>
                    </span>
                  </div>
                  {onInspectSource && (
                    <button
                      onClick={() => {
                        onInspectSource(detailItem.sourceType, detailItem.sourceId);
                        setDetailItem(null);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      View Source
                    </button>
                  )}
                </div>
              </div>

              {/* Methodology & Limitations */}
              <div className="space-y-3">
                {detailItem.methodology && (
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                      Methodological Framework
                    </span>
                    <p className="text-slate-700 dark:text-slate-300 text-xs mt-0.5">
                      {detailItem.methodology}
                    </p>
                  </div>
                )}
                {detailItem.limitations && (
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                      Stated Limitations & Boundary Conditions
                    </span>
                    <p className="text-slate-700 dark:text-slate-300 text-xs mt-0.5 italic">
                      {detailItem.limitations}
                    </p>
                  </div>
                )}
                {detailItem.citation && (
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Formal Institutional Citation
                      </span>
                      <button
                        onClick={() => handleCopyCitation(detailItem.citation!, detailItem.id)}
                        className="inline-flex items-center gap-1 text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        {copiedId === detailItem.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copiedId === detailItem.id ? 'Copied' : 'Copy Citation'}
                      </button>
                    </div>
                    <div className="text-xs font-mono bg-slate-100 dark:bg-slate-800 p-2 rounded mt-1 text-slate-700 dark:text-slate-300">
                      {detailItem.citation}
                    </div>
                  </div>
                )}
              </div>

              {/* Verification Audit */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                <span>Created: {new Date(detailItem.createdAt).toLocaleDateString()}</span>
                {detailItem.verifiedBy && (
                  <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                    Certified by {detailItem.verifiedBy} on {new Date(detailItem.verifiedAt || detailItem.updatedAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {canVerify && detailItem.evidenceStatus !== 'Verified' && (
                  <button
                    onClick={() => {
                      onVerifyEvidenceItem(detailItem.id, currentUser.name, 'Verified');
                      setDetailItem({ ...detailItem, evidenceStatus: 'Verified', verifiedBy: currentUser.name, verifiedAt: new Date().toISOString() });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Certify as Verified Evidence
                  </button>
                )}
                {canVerify && detailItem.evidenceStatus !== 'Superseded' && (
                  <button
                    onClick={() => {
                      onVerifyEvidenceItem(detailItem.id, currentUser.name, 'Superseded');
                      setDetailItem({ ...detailItem, evidenceStatus: 'Superseded', verifiedBy: currentUser.name, verifiedAt: new Date().toISOString() });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 border border-amber-300 dark:border-amber-800 rounded-lg transition-colors"
                  >
                    <Archive className="w-4 h-4" />
                    Mark as Superseded
                  </button>
                )}
                {canEditItem(detailItem) && (
                  <button
                    onClick={() => {
                      handleOpenEditModal(detailItem);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 rounded-lg transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                    Edit Record
                  </button>
                )}
              </div>
              <button
                onClick={() => setDetailItem(null)}
                className="px-4 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg ml-auto"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manual Registration Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingItem ? 'Edit Institutional Evidence Record' : 'Register Institutional Evidence Record'}
              </h3>
              <button onClick={() => { setIsCreateModalOpen(false); setEditingItem(null); }} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleSaveEvidence} className="p-6 overflow-y-auto space-y-4 text-sm flex-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Evidence Record Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Science Mini-Kit Impact on Rural Basic School Instruction"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Documented Finding (Empirical Fact) *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="State the exact factual finding without speculative interpretation..."
                  value={formFinding}
                  onChange={(e) => setFormFinding(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Measured Indicator (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Weekly Hands-On Science Hours"
                    value={formIndicator}
                    onChange={(e) => setFormIndicator(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Value & Unit
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      placeholder="3.5"
                      value={formValue}
                      onChange={(e) => setFormValue(e.target.value)}
                      className="w-1/2 px-2 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-mono"
                    />
                    <input
                      type="text"
                      placeholder="hrs/wk"
                      value={formUnit}
                      onChange={(e) => setFormUnit(e.target.value)}
                      className="w-1/2 px-2 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Canonical Strategic Pillar *
                  </label>
                  <select
                    value={formPillar}
                    onChange={(e) => setFormPillar(e.target.value as StrategicPillar)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  >
                    {CANONICAL_STRATEGIC_PILLARS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.displayName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Originating Source Type *
                  </label>
                  <select
                    value={formSourceType}
                    onChange={(e) => setFormSourceType(e.target.value as EvidenceSourceType)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  >
                    <option value="Dataset">Dataset</option>
                    <option value="Research Dossier">Research Dossier</option>
                    <option value="Institutional Knowledge">Institutional Knowledge</option>
                    <option value="Document">Document</option>
                    <option value="Project Evidence">Project Evidence</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Source Document / Dataset Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Baseline Rural Basic School Teacher Survey 2026"
                    value={formSourceTitle}
                    onChange={(e) => setFormSourceTitle(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Source Reference ID *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. doc-03 or ds-stem-01"
                    value={formSourceId}
                    onChange={(e) => setFormSourceId(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Geographic Scope
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Western & Central Regions, Ghana"
                    value={formGeographicScope}
                    onChange={(e) => setFormGeographicScope(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Population / Sample Scope
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 384 primary school educators"
                    value={formPopulationScope}
                    onChange={(e) => setFormPopulationScope(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Methodology & Limitations
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Methodology (e.g. Cross-sectional survey microdata)"
                    value={formMethodology}
                    onChange={(e) => setFormMethodology(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    placeholder="Limitations (e.g. Sample restricted to 3 regions)"
                    value={formLimitations}
                    onChange={(e) => setFormLimitations(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 -mx-6 -mb-6 mt-4 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => { setIsCreateModalOpen(false); setEditingItem(null); }}
                  className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm"
                >
                  {editingItem ? 'Save Changes' : 'Register Evidence Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Extraction from Research Dossier Modal */}
      {isExtractModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-xl w-full border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Extract Evidence from Research Dossier
                </h3>
              </div>
              <button onClick={() => setIsExtractModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <div className="p-6 space-y-4 text-sm">
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Select an institutional Research Dossier to inspect its verified empirical questions, sample parameters, and findings, then extract them into the Evidence Matrix without speculative conversions.
              </p>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Select Source Research Dossier
                </label>
                <select
                  value={selectedResearchForExtraction?.id || ''}
                  onChange={(e) => {
                    const item = researchItems.find((r) => r.id === e.target.value);
                    if (item) setSelectedResearchForExtraction(item);
                  }}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                >
                  {researchItems.map((r) => (
                    <option key={r.id} value={r.id}>
                      [{r.strategicPillar}] {r.title}
                    </option>
                  ))}
                </select>
              </div>

              {selectedResearchForExtraction && (
                <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl space-y-2 text-xs">
                  <div>
                    <span className="font-bold text-slate-500 uppercase">Research Question:</span>
                    <p className="text-slate-900 dark:text-white font-medium mt-0.5">
                      {selectedResearchForExtraction.researchQuestion || 'General empirical investigation'}
                    </p>
                  </div>
                  <div>
                    <span className="font-bold text-slate-500 uppercase">Target Population / Scope:</span>
                    <p className="text-slate-700 dark:text-slate-300 mt-0.5">
                      {selectedResearchForExtraction.targetPopulation || 'Cohorts unspecified'} ({selectedResearchForExtraction.geographicalFocus || 'Ghana'})
                    </p>
                  </div>
                  <div>
                    <span className="font-bold text-slate-500 uppercase">Methodology:</span>
                    <p className="text-slate-700 dark:text-slate-300 mt-0.5">
                      {selectedResearchForExtraction.methodology || 'Mixed-Methods Study'}
                    </p>
                  </div>
                  <div>
                    <span className="font-bold text-slate-500 uppercase">Documented Key Finding:</span>
                    <p className="text-slate-800 dark:text-slate-200 mt-0.5 font-medium">
                      {selectedResearchForExtraction.findings?.[0] || selectedResearchForExtraction.summary || 'Empirical findings documented.'}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsExtractModalOpen(false)}
                className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecuteExtraction}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm"
              >
                Extract as Evidence Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Evidence Synthesis Modal */}
      {isAiModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-3xl w-full border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Grounded AI Evidence Intelligence
                </h3>
              </div>
              <button onClick={() => setIsAiModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
              <button
                onClick={() => {
                  setAiMode('evidence-summary');
                  handleRunAiSynthesis('evidence-summary');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  aiMode === 'evidence-summary'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700'
                }`}
              >
                Synthesize Records
              </button>
              <button
                onClick={() => {
                  setAiMode('evidence-gap-analysis');
                  handleRunAiSynthesis('evidence-gap-analysis');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  aiMode === 'evidence-gap-analysis'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700'
                }`}
              >
                Evidence Gap Analysis
              </button>
              <button
                onClick={() => {
                  setAiMode('evidence-report-section');
                  handleRunAiSynthesis('evidence-report-section');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  aiMode === 'evidence-report-section'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700'
                }`}
              >
                Format for Report
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 font-mono text-xs leading-relaxed space-y-4">
              {aiLoading ? (
                <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-500">
                  <RotateCw className="w-6 h-6 animate-spin text-indigo-600" />
                  <p className="text-sm font-sans font-medium">Synthesizing grounded institutional evidence...</p>
                  <p className="text-xs font-sans text-slate-400">Strictly grounded on supplied repository records (no hallucinated citations).</p>
                </div>
              ) : (
                <div className="prose dark:prose-invert max-w-none whitespace-pre-wrap font-sans text-sm">
                  {aiResult}
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Grounding: {selectedIds.length > 0 ? `${selectedIds.length} selected items` : `${filteredEvidence.length} filtered items`}
              </span>
              <button
                onClick={() => setIsAiModalOpen(false)}
                className="px-4 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg"
              >
                Close Synthesis
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
