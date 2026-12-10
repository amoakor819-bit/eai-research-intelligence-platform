import React, { useState, useEffect } from 'react';
import {
  KnowledgeItem,
  KnowledgeCategory,
  KnowledgeStatus,
  KnowledgeSourceType,
  UserProfile,
  ProjectItem,
  ResearchItem,
  ReportItem,
} from '../../types';
import {
  StrategicPillar,
  STRATEGIC_PILLARS,
  getPillarDefinition,
} from '../../data/strategicPillars';
import {
  X,
  BookOpen,
  Building2,
  Calendar,
  Globe,
  Lock,
  Tag,
  Plus,
  Trash2,
  ShieldCheck,
  FileText,
  Clock,
  Layers,
  ExternalLink,
  FolderKanban,
  Microscope,
  FileCheck,
} from 'lucide-react';

interface KnowledgeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<KnowledgeItem>) => void;
  initialItem?: KnowledgeItem | null;
  currentUser: UserProfile;
  totalExistingCount: number;
  projects?: ProjectItem[];
  researchItems?: ResearchItem[];
  reports?: ReportItem[];
}

export const KNOWLEDGE_CATEGORIES: KnowledgeCategory[] = [
  'Research',
  'Education',
  'Policy',
  'Development',
  'Projects',
  'Publications',
  'Institutional Documents',
  'Ghana',
  'Africa',
  'International',
];

export const SOURCE_TYPES: KnowledgeSourceType[] = [
  'EAI Research',
  'Government Publication',
  'Legislation / Regulation',
  'International Organization',
  'Academic / Scholarly Source',
  'NGO / Civil Society Publication',
  'Dataset / Statistical Source',
  'Policy Document',
  'Community / Field Evidence',
  'Other',
];

export const KnowledgeFormModal: React.FC<KnowledgeFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialItem,
  currentUser,
  totalExistingCount,
  projects = [],
  researchItems = [],
  reports = [],
}) => {
  const isEditing = Boolean(initialItem);
  const isSupervisorOrAdmin =
    currentUser.role === 'supervisor' || currentUser.role === 'administrator';

  const [activeTab, setActiveTab] = useState<'identity' | 'source' | 'evidence' | 'governance'>(
    'identity'
  );

  // Form State
  const [title, setTitle] = useState('');
  const [code, setCode] = useState('');
  const [category, setCategory] = useState<KnowledgeCategory>('Research');
  const [strategicPillar, setStrategicPillar] = useState<StrategicPillar | ''>('');
  const [sourceType, setSourceType] = useState<KnowledgeSourceType>('EAI Research');
  const [issuingBody, setIssuingBody] = useState('');
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [verifiedSourceUrl, setVerifiedSourceUrl] = useState('');
  const [abstract, setAbstract] = useState('');
  const [summary, setSummary] = useState('');
  const [keyInsights, setKeyInsights] = useState<string[]>(['']);
  const [tagsInput, setTagsInput] = useState('');
  const [citationsCount, setCitationsCount] = useState<number>(0);
  const [accessTier, setAccessTier] = useState<'Public' | 'Internal' | 'Restricted'>('Public');
  const [status, setStatus] = useState<KnowledgeStatus>('Draft');
  const [verificationNotes, setVerificationNotes] = useState('');
  const [relatedProjectIds, setRelatedProjectIds] = useState<string[]>([]);
  const [relatedResearchIds, setRelatedResearchIds] = useState<string[]>([]);
  const [relatedReportIds, setRelatedReportIds] = useState<string[]>([]);

  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (initialItem) {
      setTitle(initialItem.title || '');
      setCode(initialItem.code || '');
      setCategory(initialItem.category || 'Research');
      setStrategicPillar(initialItem.strategicPillar || '');
      setSourceType(initialItem.sourceType || 'EAI Research');
      setIssuingBody(initialItem.issuingBody || '');
      setYear(initialItem.year || new Date().getFullYear());
      setVerifiedSourceUrl(initialItem.verifiedSourceUrl || '');
      setAbstract(initialItem.abstract || '');
      setSummary(initialItem.summary || '');
      setKeyInsights(
        initialItem.keyInsights && initialItem.keyInsights.length > 0
          ? initialItem.keyInsights
          : ['']
      );
      setTagsInput(initialItem.tags ? initialItem.tags.join(', ') : '');
      setCitationsCount(initialItem.citationsCount || 0);
      setAccessTier(initialItem.accessTier || 'Public');
      setStatus(initialItem.status || 'Draft');
      setVerificationNotes(initialItem.verificationNotes || '');
      setRelatedProjectIds(initialItem.relatedProjectIds || []);
      setRelatedResearchIds(initialItem.relatedResearchIds || []);
      setRelatedReportIds(initialItem.relatedReportIds || []);
    } else {
      setTitle('');
      setCode(`EAI-KNO-${(totalExistingCount + 1).toString().padStart(3, '0')}`);
      setCategory('Research');
      setStrategicPillar('');
      setSourceType('EAI Research');
      setIssuingBody('Educate Africa Institute Research Directorate');
      setYear(new Date().getFullYear());
      setVerifiedSourceUrl('');
      setAbstract('');
      setSummary('');
      setKeyInsights(['']);
      setTagsInput('');
      setCitationsCount(0);
      setAccessTier('Public');
      setStatus('Draft');
      setVerificationNotes('');
      setRelatedProjectIds([]);
      setRelatedResearchIds([]);
      setRelatedReportIds([]);
    }
    setFormError(null);
    setActiveTab('identity');
  }, [initialItem, isOpen, totalExistingCount]);

  if (!isOpen) return null;

  // Dynamic Key Insights handlers
  const handleAddInsight = () => {
    setKeyInsights((prev) => [...prev, '']);
  };

  const handleUpdateInsight = (index: number, val: string) => {
    setKeyInsights((prev) => {
      const next = [...prev];
      next[index] = val;
      return next;
    });
  };

  const handleRemoveInsight = (index: number) => {
    setKeyInsights((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Knowledge record title is required.');
      setActiveTab('identity');
      return;
    }
    if (!issuingBody.trim()) {
      setFormError('Issuing authority or body is required.');
      setActiveTab('source');
      return;
    }
    if (!abstract.trim()) {
      setFormError('Abstract is required for institutional evidence curation.');
      setActiveTab('evidence');
      return;
    }

    const cleanedInsights = keyInsights.map((k) => k.trim()).filter(Boolean);
    const cleanedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const now = new Date().toISOString();

    const payload: Partial<KnowledgeItem> = {
      title: title.trim(),
      code: code.trim(),
      category,
      strategicPillar: strategicPillar ? (strategicPillar as StrategicPillar) : undefined,
      sourceType,
      issuingBody: issuingBody.trim(),
      year: Number(year) || new Date().getFullYear(),
      verifiedSourceUrl: verifiedSourceUrl.trim() || undefined,
      abstract: abstract.trim(),
      summary: summary.trim() || abstract.trim().slice(0, 200),
      keyInsights: cleanedInsights,
      tags: cleanedTags,
      citationsCount: Number(citationsCount) || 0,
      accessTier,
      status,
      verificationNotes: verificationNotes.trim() || undefined,
      relatedProjectIds: relatedProjectIds.length > 0 ? relatedProjectIds : undefined,
      relatedResearchIds: relatedResearchIds.length > 0 ? relatedResearchIds : undefined,
      relatedReportIds: relatedReportIds.length > 0 ? relatedReportIds : undefined,
    };

    // Institutional verification sign-off tracking
    if (status === 'Verified') {
      payload.verifiedBy = initialItem?.verifiedBy || currentUser.name;
      payload.verifiedAt = initialItem?.verifiedAt || now;
    } else if (initialItem?.status === 'Verified' && status !== 'Verified') {
      // If downgraded from verified, clear verified timestamp
      payload.verifiedBy = undefined;
      payload.verifiedAt = undefined;
    }

    if (status === 'Archived') {
      payload.archivedBy = initialItem?.archivedBy || currentUser.name;
      payload.archivedAt = initialItem?.archivedAt || now;
    }

    onSave(payload);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div
        className="relative w-full max-w-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        id="knowledge-form-modal"
      >
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-900/70">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-semibold uppercase text-[#D49A3D]">
                Institutional Knowledge Curation
              </span>
              <span className="text-slate-300 dark:text-slate-700">•</span>
              <span className="text-xs text-slate-500">
                {isEditing ? 'Update Repository Record' : 'Index New Evidence Record'}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-serif font-bold text-[#0F2137] dark:text-slate-100">
              {isEditing ? `Edit Record: ${initialItem?.code}` : 'Index New Institutional Evidence'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Section Navigation Tabs */}
        <div className="flex items-center border-b border-slate-200 dark:border-slate-800 px-5 bg-white dark:bg-slate-900 text-xs overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('identity')}
            className={`py-3 px-3 font-semibold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === 'identity'
                ? 'border-[#D49A3D] text-[#0F2137] dark:text-[#D49A3D]'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>1. Identity & Pillar</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('source')}
            className={`py-3 px-3 font-semibold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === 'source'
                ? 'border-[#D49A3D] text-[#0F2137] dark:text-[#D49A3D]'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            <Building2 className="h-3.5 w-3.5" />
            <span>2. Source & Authority</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('evidence')}
            className={`py-3 px-3 font-semibold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === 'evidence'
                ? 'border-[#D49A3D] text-[#0F2137] dark:text-[#D49A3D]'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>3. Evidence & Insights</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('governance')}
            className={`py-3 px-3 font-semibold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeTab === 'governance'
                ? 'border-[#D49A3D] text-[#0F2137] dark:text-[#D49A3D]'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>4. Governance & Verification</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1">
          {formError && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300">
              {formError}
            </div>
          )}

          {/* TAB 1: IDENTITY & PILLAR */}
          {activeTab === 'identity' && (
            <div className="space-y-4 animate-in fade-in">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                  Publication or Document Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Transforming Foundational Literacy Through Bilingual Pedagogy: The Ghanaian Experience"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:border-[#D49A3D]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Knowledge Identification Code
                  </label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="e.g. EAI-KNO-008"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Institutional Category (10 Domains) *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as KnowledgeCategory)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden"
                  >
                    {KNOWLEDGE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                  Strategic Pillar Alignment (Optional)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div
                    onClick={() => setStrategicPillar('')}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      strategicPillar === ''
                        ? 'border-[#D49A3D] bg-amber-50/40 dark:bg-amber-950/20'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <div className="font-semibold text-xs text-slate-800 dark:text-slate-200">
                      Unassigned Pillar
                    </div>
                    <div className="text-[11px] text-slate-500">
                      General institutional or cross-cutting document.
                    </div>
                  </div>

                  {STRATEGIC_PILLARS.map((p) => {
                    const isSelected = strategicPillar === p.id;
                    return (
                      <div
                        key={p.id}
                        onClick={() => setStrategicPillar(p.id)}
                        className={`p-3 rounded-xl border cursor-pointer transition-all ${
                          isSelected
                            ? `border-[#D49A3D] ${p.colorClass.bg}`
                            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className={`font-semibold text-xs ${p.colorClass.text}`}>
                            {p.displayName}
                          </span>
                          {isSelected && (
                            <span className="h-2 w-2 rounded-full bg-[#D49A3D]"></span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                          {p.description}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SOURCE & AUTHORITY */}
          {activeTab === 'source' && (
            <div className="space-y-4 animate-in fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Canonical Source Type *
                  </label>
                  <select
                    value={sourceType}
                    onChange={(e) => setSourceType(e.target.value as KnowledgeSourceType)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden"
                  >
                    {SOURCE_TYPES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Publication / Issuing Year *
                  </label>
                  <input
                    type="number"
                    min="1960"
                    max="2035"
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                  Issuing Authority / Publishing Body *
                </label>
                <input
                  type="text"
                  required
                  value={issuingBody}
                  onChange={(e) => setIssuingBody(e.target.value)}
                  placeholder="e.g. Educate Africa Institute Research Directorate, Ministry of Education, or African Union"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                  Verified Source URL (Optional)
                </label>
                <input
                  type="url"
                  value={verifiedSourceUrl}
                  onChange={(e) => setVerifiedSourceUrl(e.target.value)}
                  placeholder="https://educateafrica.org/publications/sample-report.pdf"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Provide an authentic statutory, institutional, or scholarly repository link. Do
                  not invent fictitious URLs.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                  Formal Citations Count (Tracked)
                </label>
                <input
                  type="number"
                  min="0"
                  value={citationsCount}
                  onChange={(e) => setCitationsCount(Number(e.target.value))}
                  className="w-full sm:w-48 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden"
                />
              </div>
            </div>
          )}

          {/* TAB 3: EVIDENCE & INSIGHTS */}
          {activeTab === 'evidence' && (
            <div className="space-y-4 animate-in fade-in">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                  Document Abstract *
                </label>
                <textarea
                  required
                  rows={4}
                  value={abstract}
                  onChange={(e) => setAbstract(e.target.value)}
                  placeholder="State the methodology, scope, and evidentiary context..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden font-serif"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                  Executive Synthesis (Optional)
                </label>
                <textarea
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="High-level institutional synthesis..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden font-serif"
                />
              </div>

              {/* Dynamic Key Insights */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                    Primary Institutional Insights & Key Findings
                  </label>
                  <button
                    type="button"
                    onClick={handleAddInsight}
                    className="text-xs font-semibold text-[#D49A3D] hover:underline flex items-center gap-1"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Insight</span>
                  </button>
                </div>

                {keyInsights.map((ins, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="text-xs font-mono text-slate-400 w-5 text-right">
                      {idx + 1}.
                    </span>
                    <input
                      type="text"
                      value={ins}
                      onChange={(e) => handleUpdateInsight(idx, e.target.value)}
                      placeholder="e.g. Bilingual scaffolding accelerates second-language literacy acquisition by 34%."
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden"
                    />
                    {keyInsights.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveInsight(idx)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                  Taxonomic Tags (Comma-separated)
                </label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="e.g. Bilingual Education, Foundational Literacy, NaCCA, Mother-Tongue"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden"
                />
              </div>
            </div>
          )}

          {/* TAB 4: GOVERNANCE & VERIFICATION */}
          {activeTab === 'governance' && (
            <div className="space-y-4 animate-in fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Institutional Access Classification
                  </label>
                  <select
                    value={accessTier}
                    onChange={(e) =>
                      setAccessTier(e.target.value as 'Public' | 'Internal' | 'Restricted')
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden"
                  >
                    <option value="Public">Public (Unrestricted Civic Repository)</option>
                    <option value="Internal">Internal (EAI Institutional Staff Only)</option>
                    <option value="Restricted">Restricted (Directorate & Governance Only)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Evidence Status Lifecycle
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as KnowledgeStatus)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden"
                  >
                    <option value="Draft">Draft (Unreviewed Working Draft)</option>
                    <option value="Under Review">Under Review (Awaiting Evidentiary Audit)</option>
                    {isSupervisorOrAdmin && (
                      <option value="Verified">Verified (Institutionally Verified Evidence)</option>
                    )}
                    {isSupervisorOrAdmin && (
                      <option value="Archived">Archived (Institutional Archive)</option>
                    )}
                  </select>
                  {!isSupervisorOrAdmin && (
                    <p className="text-[11px] text-slate-400 mt-1">
                      Staff & Researcher roles can prepare drafts and submit for review.
                      Institutional verification requires Supervisor/Admin sign-off.
                    </p>
                  )}
                </div>
              </div>

              {(status === 'Verified' || status === 'Under Review') && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                    Institutional Verification & Review Notes
                  </label>
                  <textarea
                    rows={2}
                    value={verificationNotes}
                    onChange={(e) => setVerificationNotes(e.target.value)}
                    placeholder="e.g. Confirmed against statutory standards and audited against regional data..."
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden"
                  />
                </div>
              )}

              {/* Cross-Entity References (Optional) */}
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                  <FolderKanban className="h-3.5 w-3.5 text-[#D49A3D]" />
                  <span>Cross-Entity Linkages (Optional: Strict Non-Fabrication)</span>
                </div>

                {projects.length > 0 && (
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                      Link Related Empirical Project(s):
                    </label>
                    <select
                      multiple
                      value={relatedProjectIds}
                      onChange={(e) => {
                        const selected = Array.from(
                          e.target.selectedOptions,
                          (option: HTMLOptionElement) => option.value
                        );
                        setRelatedProjectIds(selected);
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden"
                    >
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.status})
                        </option>
                      ))}
                    </select>
                    <span className="text-[10px] text-slate-400">
                      Hold Ctrl (Cmd) to select multiple projects.
                    </span>
                  </div>
                )}

                {researchItems.length > 0 && (
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                      Link Related Research Dossier(s):
                    </label>
                    <select
                      multiple
                      value={relatedResearchIds}
                      onChange={(e) => {
                        const selected = Array.from(
                          e.target.selectedOptions,
                          (option: HTMLOptionElement) => option.value
                        );
                        setRelatedResearchIds(selected);
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden"
                    >
                      {researchItems.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.title} ({r.stage})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {reports.length > 0 && (
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                      Link Related Policy Brief / Report(s):
                    </label>
                    <select
                      multiple
                      value={relatedReportIds}
                      onChange={(e) => {
                        const selected = Array.from(
                          e.target.selectedOptions,
                          (option: HTMLOptionElement) => option.value
                        );
                        setRelatedReportIds(selected);
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden"
                    >
                      {reports.map((rep) => (
                        <option key={rep.id} value={rep.id}>
                          {rep.title} ({rep.type})
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Footer Controls */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>

            <div className="flex items-center gap-2">
              {activeTab !== 'governance' && (
                <button
                  type="button"
                  onClick={() => {
                    if (activeTab === 'identity') setActiveTab('source');
                    else if (activeTab === 'source') setActiveTab('evidence');
                    else if (activeTab === 'evidence') setActiveTab('governance');
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Next Section &rarr;
                </button>
              )}

              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#0F2137] hover:bg-[#1A365D] text-white font-bold text-xs shadow-md transition-colors"
              >
                {isEditing ? 'Save Changes' : 'Index Record in Repository'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
