import React, { useState, useMemo } from 'react';
import {
  InstitutionalIssue,
  InstitutionalIssueStatus,
  InstitutionalIntelligenceBrief,
  EvidenceItem,
  ResearchItem,
  ProjectItem,
  KnowledgeItem,
  DocumentItem,
  ReportItem,
  UserProfile,
  StrategicPillar,
} from '../types';
import {
  STRATEGIC_PILLARS,
  StrategicPillarDefinition,
  getPillarDefinition,
} from '../data/strategicPillars';
import {
  evaluateEvidenceMaturity,
  analyzeEvidenceGaps,
  computeIndicatorIntelligence,
  assessComparabilitySafety,
  buildGroundingContextForIssue,
} from '../services/intelligenceAnalysis';
import {
  BrainCircuit,
  Sparkles,
  Scale,
  FileText,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Filter,
  Plus,
  Search,
  Building2,
  Users,
  MapPin,
  TrendingUp,
  ExternalLink,
  ShieldCheck,
  ShieldAlert,
  Trash2,
  Edit3,
  Link2,
  Unlink2,
  BookOpen,
  Layers,
  Printer,
  Download,
  RefreshCw,
  Info,
  ChevronRight,
  ArrowRight,
  Database,
  Calendar,
  Check,
  X,
} from 'lucide-react';

interface DecisionSupportWorkspaceProps {
  currentUser: UserProfile | null;
  institutionalIssues: InstitutionalIssue[];
  evidenceItems: EvidenceItem[];
  researchItems: ResearchItem[];
  projects: ProjectItem[];
  knowledgeItems: KnowledgeItem[];
  documents: DocumentItem[];
  reports: ReportItem[];
  onAddIssue: (issue: Omit<InstitutionalIssue, 'id' | 'createdAt' | 'updatedAt'>) => Promise<InstitutionalIssue>;
  onUpdateIssue: (id: string, updates: Partial<InstitutionalIssue>) => Promise<void>;
  onDeleteIssue: (id: string) => Promise<void>;
  onLinkEntity: (
    issueId: string,
    entityType: 'project' | 'research' | 'evidence' | 'report' | 'knowledge' | 'document' | 'dataset',
    entityId: string
  ) => Promise<void>;
  onUnlinkEntity: (issueId: string, entityType: string, entityId: string) => Promise<void>;
  onSaveBrief: (issueId: string, brief: InstitutionalIntelligenceBrief) => Promise<void>;
  onDrillDownResearch?: (id: string) => void;
  onDrillDownProject?: (id: string) => void;
  onDrillDownDoc?: (id: string) => void;
  onDrillDownReport?: (id: string) => void;
  initialSelectedIssueId?: string;
}

export const DecisionSupportWorkspace: React.FC<DecisionSupportWorkspaceProps> = ({
  currentUser,
  institutionalIssues,
  evidenceItems,
  researchItems,
  projects,
  knowledgeItems,
  documents,
  reports,
  onAddIssue,
  onUpdateIssue,
  onDeleteIssue,
  onLinkEntity,
  onUnlinkEntity,
  onSaveBrief,
  onDrillDownResearch,
  onDrillDownProject,
  onDrillDownDoc,
  onDrillDownReport,
  initialSelectedIssueId,
}) => {
  // Navigation & selection
  const [selectedIssueId, setSelectedIssueId] = useState<string>(() => {
    if (initialSelectedIssueId && institutionalIssues.some((i) => i.id === initialSelectedIssueId)) {
      return initialSelectedIssueId;
    }
    return institutionalIssues[0]?.id || '';
  });

  const [activeSubTab, setActiveSubTab] = useState<'synthesis' | 'evidence' | 'gaps' | 'relationships' | 'brief'>('synthesis');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPillar, setFilterPillar] = useState<StrategicPillar | 'ALL'>('ALL');
  const [filterStatus, setFilterStatus] = useState<InstitutionalIssueStatus | 'ALL'>('ALL');

  // Modals & inspectors
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [linkModalCategory, setLinkModalCategory] = useState<'evidence' | 'research' | 'project' | 'report' | 'knowledge' | 'document'>('evidence');
  const [inspectEvidenceItem, setInspectEvidenceItem] = useState<EvidenceItem | null>(null);
  const [isBriefModalOpen, setIsBriefModalOpen] = useState(false);

  // AI Synthesis Loading
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [synthesisOutput, setSynthesisOutput] = useState<string | null>(null);
  const [synthesisSource, setSynthesisSource] = useState<string | null>(null);
  const [isGeneratingBrief, setIsGeneratingBrief] = useState(false);

  // New Issue Form State
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPillar, setFormPillar] = useState<StrategicPillar>('Education');
  const [formPolicyArea, setFormPolicyArea] = useState('');
  const [formGeographicScope, setFormGeographicScope] = useState('');
  const [formAffectedPopulation, setFormAffectedPopulation] = useState('');
  const [formStatus, setFormStatus] = useState<InstitutionalIssueStatus>('Open');
  const [formGapNotes, setFormGapNotes] = useState('');

  // RBAC checks
  const isAdmin = currentUser?.role === 'administrator';
  const isSupervisor = currentUser?.role === 'supervisor';
  const isResearcher = currentUser?.role === 'researcher';
  const isStaff = currentUser?.role === 'staff';
  const canManageStatus = isAdmin || isSupervisor;
  const canCreateIssues = isAdmin || isSupervisor || isResearcher || isStaff; // Staff creates 'Open'

  // Filtered issues
  const filteredIssues = useMemo(() => {
    return institutionalIssues.filter((issue) => {
      if (filterPillar !== 'ALL' && issue.strategicPillar !== filterPillar) return false;
      if (filterStatus !== 'ALL' && issue.status !== filterStatus) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = issue.title.toLowerCase().includes(q);
        const matchesDesc = issue.description.toLowerCase().includes(q);
        const matchesArea = issue.policyArea.toLowerCase().includes(q);
        if (!matchesTitle && !matchesDesc && !matchesArea) return false;
      }
      return true;
    });
  }, [institutionalIssues, filterPillar, filterStatus, searchQuery]);

  // Selected issue
  const activeIssue = useMemo(() => {
    return institutionalIssues.find((i) => i.id === selectedIssueId) || institutionalIssues[0] || null;
  }, [institutionalIssues, selectedIssueId]);

  // Linked records
  const linkedEvidence = useMemo(() => {
    if (!activeIssue) return [];
    return evidenceItems.filter((e) => activeIssue.relatedEvidenceIds?.includes(e.id));
  }, [activeIssue, evidenceItems]);

  const linkedResearch = useMemo(() => {
    if (!activeIssue) return [];
    return researchItems.filter((r) => activeIssue.relatedResearchIds?.includes(r.id));
  }, [activeIssue, researchItems]);

  const linkedProjects = useMemo(() => {
    if (!activeIssue) return [];
    return projects.filter((p) => activeIssue.relatedProjectIds?.includes(p.id));
  }, [activeIssue, projects]);

  const linkedReports = useMemo(() => {
    if (!activeIssue) return [];
    return reports.filter((rep) => activeIssue.relatedReportIds?.includes(rep.id));
  }, [activeIssue, reports]);

  const linkedKnowledge = useMemo(() => {
    if (!activeIssue) return [];
    return knowledgeItems.filter((k) => activeIssue.relatedKnowledgeIds?.includes(k.id));
  }, [activeIssue, knowledgeItems]);

  const linkedDocuments = useMemo(() => {
    if (!activeIssue) return [];
    return documents.filter((d) => activeIssue.relatedDocumentIds?.includes(d.id));
  }, [activeIssue, documents]);

  // Intelligence evaluations
  const evidenceMaturity = useMemo(() => evaluateEvidenceMaturity(linkedEvidence), [linkedEvidence]);
  const gapAnalysis = useMemo(() => {
    if (!activeIssue) return { hasGaps: false, confirmedGaps: [], potentialGaps: [], conflicts: [] };
    return analyzeEvidenceGaps(activeIssue, linkedEvidence, linkedResearch);
  }, [activeIssue, linkedEvidence, linkedResearch]);
  const indicatorMetrics = useMemo(() => computeIndicatorIntelligence(linkedEvidence), [linkedEvidence]);
  const comparability = useMemo(() => assessComparabilitySafety(linkedEvidence), [linkedEvidence]);

  // Unlinked items for AI Suggestion & Manual Linking
  const unlinkedEvidence = useMemo(() => {
    if (!activeIssue) return [];
    return evidenceItems.filter((e) => !activeIssue.relatedEvidenceIds?.includes(e.id));
  }, [activeIssue, evidenceItems]);

  const unlinkedResearch = useMemo(() => {
    if (!activeIssue) return [];
    return researchItems.filter((r) => !activeIssue.relatedResearchIds?.includes(r.id));
  }, [activeIssue, researchItems]);

  const unlinkedProjects = useMemo(() => {
    if (!activeIssue) return [];
    return projects.filter((p) => !activeIssue.relatedProjectIds?.includes(p.id));
  }, [activeIssue, projects]);

  const unlinkedReports = useMemo(() => {
    if (!activeIssue) return [];
    return reports.filter((rep) => !activeIssue.relatedReportIds?.includes(rep.id));
  }, [activeIssue, reports]);

  const unlinkedKnowledge = useMemo(() => {
    if (!activeIssue) return [];
    return knowledgeItems.filter((k) => !activeIssue.relatedKnowledgeIds?.includes(k.id));
  }, [activeIssue, knowledgeItems]);

  const unlinkedDocuments = useMemo(() => {
    if (!activeIssue) return [];
    return documents.filter((d) => !(activeIssue.relatedDocumentIds || []).includes(d.id));
  }, [activeIssue, documents]);

  // AI Suggested Relationships (Unlinked items sharing the same pillar or keywords)
  const aiSuggestedRelationships = useMemo(() => {
    if (!activeIssue) return [];
    const suggestions: Array<{
      type: 'evidence' | 'research' | 'project' | 'report';
      id: string;
      title: string;
      reason: string;
      confidence: 'High' | 'Medium';
    }> = [];

    // Check evidence with matching pillar
    unlinkedEvidence.forEach((e) => {
      if (e.strategicPillar === activeIssue.strategicPillar) {
        suggestions.push({
          type: 'evidence',
          id: e.id,
          title: e.title,
          reason: `Shares strategic pillar "${activeIssue.strategicPillar}" and documents ${e.indicator || 'empirical metrics'}`,
          confidence: e.evidenceStatus === 'Verified' ? 'High' : 'Medium',
        });
      }
    });

    // Check research with matching pillar
    unlinkedResearch.forEach((r) => {
      if (r.strategicPillar === activeIssue.strategicPillar) {
        suggestions.push({
          type: 'research',
          id: r.id,
          title: r.title,
          reason: `Research dossier aligns under ${activeIssue.strategicPillar} framework`,
          confidence: 'Medium',
        });
      }
    });

    return suggestions.slice(0, 4); // Limit to top 4 suggestions
  }, [activeIssue, unlinkedEvidence, unlinkedResearch]);

  // Quick Stats
  const stats = useMemo(() => {
    const totalIssues = institutionalIssues.length;
    const sufficient = institutionalIssues.filter((i) => i.status === 'Evidence Sufficient').length;
    const gaps = institutionalIssues.filter((i) => i.status === 'Evidence Gap').length;
    const monitoring = institutionalIssues.filter((i) => i.status === 'Monitoring').length;
    return { totalIssues, sufficient, gaps, monitoring };
  }, [institutionalIssues]);

  // Handle Lifecycle Status Change
  const handleStatusChange = async (newStatus: InstitutionalIssueStatus) => {
    if (!activeIssue) return;
    if (!canManageStatus) {
      alert('Official issue status transitions are restricted to Supervisor and Administrator roles.');
      return;
    }
    await onUpdateIssue(activeIssue.id, { status: newStatus });
  };

  // Trigger Grounded AI Synthesis via /api/research-ai/assist
  const handleGenerateSynthesis = async () => {
    if (!activeIssue) return;
    setIsSynthesizing(true);
    setSynthesisOutput(null);

    const contextPayload = buildGroundingContextForIssue(
      activeIssue,
      linkedEvidence,
      linkedResearch,
      linkedProjects,
      linkedKnowledge,
      linkedDocuments,
      linkedReports
    );

    try {
      const res = await fetch('/api/research-ai/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'institutional-intelligence-summary',
          context: contextPayload,
          query: `Synthesize grounded institutional intelligence for "${activeIssue.title}" according to EAI decision support directives.`,
        }),
      });

      const data = await res.json();
      if (data.success && data.result) {
        setSynthesisOutput(data.result);
        setSynthesisSource(data.source || 'Institutional Intelligence Engine');
      } else {
        setSynthesisOutput('Unable to synthesize intelligence at this time. Underlying records remain available for direct review.');
      }
    } catch (err: any) {
      console.error(err);
      setSynthesisOutput('Network or service exception occurred. Retaining grounded offline state.');
    } finally {
      setIsSynthesizing(false);
    }
  };

  // Generate Institutional Intelligence Brief
  const handleGenerateBrief = async () => {
    if (!activeIssue) return;
    setIsGeneratingBrief(true);

    const contextPayload = buildGroundingContextForIssue(
      activeIssue,
      linkedEvidence,
      linkedResearch,
      linkedProjects,
      linkedKnowledge,
      linkedDocuments,
      linkedReports
    );

    try {
      const res = await fetch('/api/research-ai/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'institutional-intelligence-brief',
          context: contextPayload,
          query: `Generate a complete 13-section Institutional Intelligence Brief for issue "${activeIssue.title}" strictly grounded in the provided archive records.`,
        }),
      });

      const data = await res.json();
      const rawText = data.result || '';

      // Build structured brief object
      const provenanceRegister: InstitutionalIntelligenceBrief['provenanceRegister'] = [
        ...linkedEvidence.map((e) => ({
          type: 'Evidence' as const,
          id: e.id,
          title: e.title,
          status: e.evidenceStatus,
          citation: e.citation || e.sourceTitle,
          provenanceNote: `${e.sourceType} ("${e.sourceTitle}")`,
        })),
        ...linkedResearch.map((r) => ({
          type: 'Research' as const,
          id: r.id,
          title: r.title,
          status: r.status,
          citation: `Author: ${r.authorName}`,
          provenanceNote: `Dossier: ${r.workflowType}`,
        })),
        ...linkedProjects.map((p) => ({
          type: 'Project' as const,
          id: p.id,
          title: p.name,
          status: p.status,
          provenanceNote: `Lead: ${p.researchLead}`,
        })),
        ...linkedKnowledge.map((k) => ({
          type: 'Knowledge' as const,
          id: k.id,
          title: k.title,
          citation: `${k.issuingBody} (${k.year})`,
          provenanceNote: `Code: ${k.code}`,
        })),
        ...linkedDocuments.map((d) => ({
          type: 'Document' as const,
          id: d.id,
          title: d.name,
          provenanceNote: `Type: ${d.type}`,
        })),
        ...linkedReports.map((rep) => ({
          type: 'Report' as const,
          id: rep.id,
          title: rep.title,
          status: rep.status,
          citation: `Author: ${rep.author}`,
        })),
      ];

      const newBrief: InstitutionalIntelligenceBrief = {
        id: 'brief-' + Math.random().toString(36).substring(2, 9),
        issueId: activeIssue.id,
        issueTitle: activeIssue.title,
        strategicPillar: activeIssue.strategicPillar,
        policyArea: activeIssue.policyArea,
        generatedAt: new Date().toISOString(),
        generatedBy: currentUser?.name || 'EAI Intelligence Directorate',
        status: activeIssue.status,
        executiveSummary: rawText.slice(0, 400) + '...',
        evidenceFindings: linkedEvidence.map((e) => `${e.title}: ${e.finding}`).join('\n'),
        researchFindings: linkedResearch.map((r) => `${r.title}: ${r.objectives}`).join('\n'),
        projectActivities: linkedProjects.map((p) => `${p.name} (${p.status})`).join('\n'),
        uncertaintiesAndConflicts: gapAnalysis.conflicts.join('\n') || 'Standard sampling boundaries observed.',
        evidenceGaps: {
          confirmedGaps: gapAnalysis.confirmedGaps,
          potentialGaps: gapAnalysis.potentialGaps,
          conflicts: gapAnalysis.conflicts,
        },
        institutionalConsiderations: 'Retain strict auditability and coordinate with national education authorities prior to statutory submission.',
        provenanceRegister,
      };

      await onSaveBrief(activeIssue.id, newBrief);
      setIsBriefModalOpen(true);
    } catch (err: any) {
      console.error(err);
      alert('Failed to generate Institutional Intelligence Brief.');
    } finally {
      setIsGeneratingBrief(false);
    }
  };

  // Create Issue Submit
  const handleCreateIssueSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formPolicyArea.trim()) {
      alert('Please fill out the Issue Title and Policy Area.');
      return;
    }

    const newIssue = await onAddIssue({
      title: formTitle.trim(),
      description: formDescription.trim(),
      strategicPillar: formPillar,
      policyArea: formPolicyArea.trim(),
      geographicScope: formGeographicScope.trim() || undefined,
      affectedPopulation: formAffectedPopulation.trim() || undefined,
      status: isStaff ? 'Open' : formStatus,
      relatedProjectIds: [],
      relatedResearchIds: [],
      relatedEvidenceIds: [],
      relatedReportIds: [],
      relatedKnowledgeIds: [],
      relatedDocumentIds: [],
      evidenceGapNotes: formGapNotes.trim() || undefined,
    });

    setSelectedIssueId(newIssue.id);
    setIsCreateModalOpen(false);
    // Reset form
    setFormTitle('');
    setFormDescription('');
    setFormPillar('Education');
    setFormPolicyArea('');
    setFormGeographicScope('');
    setFormAffectedPopulation('');
    setFormStatus('Open');
    setFormGapNotes('');
  };

  // Helper for Status Badge
  const renderStatusBadge = (status: InstitutionalIssueStatus) => {
    switch (status) {
      case 'Evidence Sufficient':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
            <CheckCircle2 className="w-3 h-3" /> Evidence Sufficient
          </span>
        );
      case 'Evidence Gap':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 border border-rose-300 dark:border-rose-800">
            <AlertCircle className="w-3 h-3" /> Evidence Gap
          </span>
        );
      case 'Under Investigation':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
            <Search className="w-3 h-3" /> Under Investigation
          </span>
        );
      case 'Monitoring':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 border border-blue-300 dark:border-blue-800">
            <TrendingUp className="w-3 h-3" /> Monitoring
          </span>
        );
      case 'Closed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700">
            <Check className="w-3 h-3" /> Closed
          </span>
        );
      case 'Open':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300 border border-purple-300 dark:border-purple-800">
            <Info className="w-3 h-3" /> Open
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header & Stats Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 bg-amber-500/10 rounded-lg text-amber-700 dark:text-amber-400">
                <BrainCircuit className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                  Institutional Intelligence & Decision Support
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Traceable institutional synthesis: Data → Evidence → Intelligence → Decision Support
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {canCreateIssues && (
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="inline-flex items-center gap-2 px-3.5 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-lg text-xs font-medium transition shadow-sm"
              >
                <Plus className="w-4 h-4" /> New Institutional Issue
              </button>
            )}
          </div>
        </div>

        {/* Institutional Metrics Overview */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
          <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border border-slate-200/60 dark:border-slate-700/60">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Institutional Issues
            </span>
            <div className="text-xl font-bold text-slate-900 dark:text-white mt-1">
              {stats.totalIssues}
            </div>
          </div>
          <div className="bg-emerald-50/50 dark:bg-emerald-950/20 p-3 rounded-lg border border-emerald-200/60 dark:border-emerald-800/40">
            <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
              Evidence Sufficient
            </span>
            <div className="text-xl font-bold text-emerald-800 dark:text-emerald-300 mt-1">
              {stats.sufficient}
            </div>
          </div>
          <div className="bg-rose-50/50 dark:bg-rose-950/20 p-3 rounded-lg border border-rose-200/60 dark:border-rose-800/40">
            <span className="text-[11px] font-medium text-rose-700 dark:text-rose-400 uppercase tracking-wider">
              Evidence Gaps
            </span>
            <div className="text-xl font-bold text-rose-800 dark:text-rose-300 mt-1">
              {stats.gaps}
            </div>
          </div>
          <div className="bg-blue-50/50 dark:bg-blue-950/20 p-3 rounded-lg border border-blue-200/60 dark:border-blue-800/40">
            <span className="text-[11px] font-medium text-blue-700 dark:text-blue-400 uppercase tracking-wider">
              Active Monitoring
            </span>
            <div className="text-xl font-bold text-blue-800 dark:text-blue-300 mt-1">
              {stats.monitoring}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Workspace Layout: Left Issues Selector & Right Decision Support Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Issue Catalog & Filtering (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                Institutional Issues Archive
              </h2>
              <span className="text-xs text-slate-500">{filteredIssues.length} found</span>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search issues, policy areas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>

            {/* Pillar Filter */}
            <div>
              <label className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                Strategic Pillar
              </label>
              <select
                value={filterPillar}
                onChange={(e) => setFilterPillar(e.target.value as any)}
                className="mt-1 w-full text-xs p-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              >
                <option value="ALL">All Strategic Pillars</option>
                {STRATEGIC_PILLARS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.displayName}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div>
              <label className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                Lifecycle Status
              </label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
                className="mt-1 w-full text-xs p-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              >
                <option value="ALL">All Lifecycle Statuses</option>
                <option value="Evidence Sufficient">Evidence Sufficient</option>
                <option value="Evidence Gap">Evidence Gap</option>
                <option value="Under Investigation">Under Investigation</option>
                <option value="Monitoring">Monitoring</option>
                <option value="Open">Open</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          </div>

          {/* Issues List */}
          <div className="space-y-2 max-h-[640px] overflow-y-auto pr-1">
            {filteredIssues.length === 0 ? (
              <div className="p-6 text-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                No institutional issues match the selected filters.
              </div>
            ) : (
              filteredIssues.map((issue) => {
                const isSelected = activeIssue?.id === issue.id;
                const pillarDef = getPillarDefinition(issue.strategicPillar);
                const linkedEvCount = issue.relatedEvidenceIds?.length || 0;

                return (
                  <div
                    key={issue.id}
                    onClick={() => {
                      setSelectedIssueId(issue.id);
                      setSynthesisOutput(null);
                    }}
                    className={`cursor-pointer p-3.5 rounded-xl border transition ${
                      isSelected
                        ? 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-500 shadow-sm'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-amber-300 dark:hover:border-amber-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded border ${pillarDef?.colorClass.badge || ''}`}>
                        {issue.strategicPillar}
                      </span>
                      {renderStatusBadge(issue.status)}
                    </div>

                    <h3 className="mt-2 text-xs font-semibold text-slate-900 dark:text-white line-clamp-2">
                      {issue.title}
                    </h3>

                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                      {issue.description}
                    </p>

                    <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500">
                      <span className="flex items-center gap-1 truncate max-w-[140px]">
                        <Building2 className="w-3 h-3 text-slate-400" />
                        {issue.policyArea}
                      </span>
                      <span className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
                        <Scale className="w-3 h-3 text-amber-600" />
                        {linkedEvCount} evidence
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Issue Profile, Decision Support & Grounded Intelligence (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {activeIssue ? (
            <>
              {/* Issue Overview Card */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-4">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-xs font-medium px-2.5 py-0.5 rounded border ${getPillarDefinition(activeIssue.strategicPillar)?.colorClass.badge}`}>
                        {activeIssue.strategicPillar}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        ID: <code className="font-mono text-[11px]">{activeIssue.id}</code>
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      {activeIssue.title}
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {activeIssue.description}
                    </p>
                  </div>

                  {/* Status & Lifecycle Management */}
                  <div className="bg-slate-50 dark:bg-slate-800/60 p-3 rounded-lg border border-slate-200 dark:border-slate-700 min-w-[200px] space-y-1.5">
                    <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                      Institutional Status
                    </span>
                    {canManageStatus ? (
                      <select
                        value={activeIssue.status}
                        onChange={(e) => handleStatusChange(e.target.value as InstitutionalIssueStatus)}
                        className="w-full text-xs font-semibold p-1.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded text-slate-900 dark:text-white"
                      >
                        <option value="Open">Open</option>
                        <option value="Under Investigation">Under Investigation</option>
                        <option value="Evidence Sufficient">Evidence Sufficient</option>
                        <option value="Evidence Gap">Evidence Gap</option>
                        <option value="Monitoring">Monitoring</option>
                        <option value="Closed">Closed</option>
                      </select>
                    ) : (
                      <div className="mt-1">
                        {renderStatusBadge(activeIssue.status)}
                        <p className="text-[10px] text-slate-400 mt-1 italic">
                          Status transition restricted to Supervisor / Admin.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Scope & Metadata Chips */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                  <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>Area: <strong className="text-slate-800 dark:text-slate-200">{activeIssue.policyArea}</strong></span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>Geo: <strong className="text-slate-800 dark:text-slate-200">{activeIssue.geographicScope || 'National'}</strong></span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    <span>Target: <strong className="text-slate-800 dark:text-slate-200">{activeIssue.affectedPopulation || 'General Public'}</strong></span>
                  </div>
                </div>

                {/* Action Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={handleGenerateSynthesis}
                      disabled={isSynthesizing}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white rounded-lg text-xs font-medium transition"
                    >
                      {isSynthesizing ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Synthesizing...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" /> Synthesize Grounded Intelligence
                        </>
                      )}
                    </button>

                    <button
                      onClick={handleGenerateBrief}
                      disabled={isGeneratingBrief}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 text-white rounded-lg text-xs font-medium transition"
                    >
                      {isGeneratingBrief ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Compiling...
                        </>
                      ) : (
                        <>
                          <FileText className="w-3.5 h-3.5" /> Generate Intelligence Brief
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => setIsLinkModalOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg text-xs font-medium transition border border-slate-200 dark:border-slate-700"
                    >
                      <Link2 className="w-3.5 h-3.5" /> Link Records
                    </button>
                  </div>

                  {isAdmin && (
                    <button
                      onClick={async () => {
                        if (confirm(`Permanently remove institutional issue "${activeIssue.title}"?`)) {
                          await onDeleteIssue(activeIssue.id);
                        }
                      }}
                      className="text-xs text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete Issue
                    </button>
                  )}
                </div>
              </div>

              {/* Navigation Tabs for Issue Deep-Dive */}
              <div className="border-b border-slate-200 dark:border-slate-800 flex gap-2 overflow-x-auto text-xs font-medium">
                <button
                  onClick={() => setActiveSubTab('synthesis')}
                  className={`pb-2.5 px-3 border-b-2 flex items-center gap-1.5 transition ${
                    activeSubTab === 'synthesis'
                      ? 'border-amber-600 text-amber-700 dark:text-amber-400 font-semibold'
                      : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  <BrainCircuit className="w-4 h-4" /> Intelligence Synthesis
                </button>

                <button
                  onClick={() => setActiveSubTab('evidence')}
                  className={`pb-2.5 px-3 border-b-2 flex items-center gap-1.5 transition ${
                    activeSubTab === 'evidence'
                      ? 'border-amber-600 text-amber-700 dark:text-amber-400 font-semibold'
                      : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  <Scale className="w-4 h-4" /> Evidence Base ({linkedEvidence.length})
                </button>

                <button
                  onClick={() => setActiveSubTab('gaps')}
                  className={`pb-2.5 px-3 border-b-2 flex items-center gap-1.5 transition ${
                    activeSubTab === 'gaps'
                      ? 'border-amber-600 text-amber-700 dark:text-amber-400 font-semibold'
                      : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  <AlertCircle className="w-4 h-4" /> Gap Intelligence
                  {gapAnalysis.hasGaps && (
                    <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                  )}
                </button>

                <button
                  onClick={() => setActiveSubTab('relationships')}
                  className={`pb-2.5 px-3 border-b-2 flex items-center gap-1.5 transition ${
                    activeSubTab === 'relationships'
                      ? 'border-amber-600 text-amber-700 dark:text-amber-400 font-semibold'
                      : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  <Layers className="w-4 h-4" /> Traceable Relationships
                </button>

                {activeIssue.latestBrief && (
                  <button
                    onClick={() => setActiveSubTab('brief')}
                    className={`pb-2.5 px-3 border-b-2 flex items-center gap-1.5 transition ${
                      activeSubTab === 'brief'
                        ? 'border-amber-600 text-amber-700 dark:text-amber-400 font-semibold'
                        : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                    }`}
                  >
                    <FileText className="w-4 h-4" /> Official Brief
                  </button>
                )}
              </div>

              {/* Sub-tab 1: Grounded Intelligence Synthesis */}
              {activeSubTab === 'synthesis' && (
                <div className="space-y-4">
                  {/* Evidence Maturity Score Banner */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <span className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-emerald-600" />
                          Evidence Base Maturity Score
                        </span>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Calculated deterministically from Verified (1.0), Extracted (0.6), Draft (0.25), and Superseded (0)
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-slate-900 dark:text-white">
                          {evidenceMaturity.maturityScorePercent}%
                        </span>
                        <div className="w-24 bg-slate-100 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
                          <div
                            className={`h-full ${
                              evidenceMaturity.maturityScorePercent >= 70
                                ? 'bg-emerald-500'
                                : evidenceMaturity.maturityScorePercent >= 40
                                ? 'bg-amber-500'
                                : 'bg-rose-500'
                            }`}
                            style={{ width: `${evidenceMaturity.maturityScorePercent}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-2 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-center">
                      <div className="p-1.5 bg-emerald-50 dark:bg-emerald-950/30 rounded border border-emerald-200 dark:border-emerald-800/40">
                        <strong className="text-emerald-800 dark:text-emerald-300">{evidenceMaturity.verified}</strong> Verified
                      </div>
                      <div className="p-1.5 bg-blue-50 dark:bg-blue-950/30 rounded border border-blue-200 dark:border-blue-800/40">
                        <strong className="text-blue-800 dark:text-blue-300">{evidenceMaturity.extracted}</strong> Extracted
                      </div>
                      <div className="p-1.5 bg-amber-50 dark:bg-amber-950/30 rounded border border-amber-200 dark:border-amber-800/40">
                        <strong className="text-amber-800 dark:text-amber-300">{evidenceMaturity.draft}</strong> Draft
                      </div>
                      <div className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700">
                        <strong className="text-slate-800 dark:text-slate-300">{evidenceMaturity.superseded}</strong> Superseded
                      </div>
                    </div>
                  </div>

                  {/* Deterministic Indicator Intelligence Summary */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-amber-600" />
                      Deterministic Indicator Intelligence
                    </h3>
                    <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                      {indicatorMetrics.summaryText}
                    </p>

                    {indicatorMetrics.hasComparableMetrics && (
                      <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                        <div className="bg-slate-50 dark:bg-slate-800/50 p-2 rounded border border-slate-200 dark:border-slate-700">
                          <span className="text-[10px] text-slate-500 uppercase">Mean Value</span>
                          <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                            {indicatorMetrics.meanValue} {indicatorMetrics.unit}
                          </div>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-800/50 p-2 rounded border border-slate-200 dark:border-slate-700">
                          <span className="text-[10px] text-slate-500 uppercase">Min Observed</span>
                          <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                            {indicatorMetrics.minValue} {indicatorMetrics.unit}
                          </div>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-800/50 p-2 rounded border border-slate-200 dark:border-slate-700">
                          <span className="text-[10px] text-slate-500 uppercase">Max Observed</span>
                          <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                            {indicatorMetrics.maxValue} {indicatorMetrics.unit}
                          </div>
                        </div>
                      </div>
                    )}

                    {comparability.warnings.length > 0 && (
                      <div className="mt-3 p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-300 dark:border-amber-800 rounded-lg text-xs space-y-1">
                        <span className="font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" /> Comparability Safety Warning:
                        </span>
                        {comparability.warnings.map((w, idx) => (
                          <p key={idx} className="text-amber-900 dark:text-amber-200 text-[11px]">
                            • {w}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Grounded AI Institutional Synthesis Box */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-amber-600" />
                        <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                          Grounded AI Institutional Synthesis
                        </h3>
                      </div>
                      {synthesisSource && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                          Source: {synthesisSource}
                        </span>
                      )}
                    </div>

                    {isSynthesizing ? (
                      <div className="py-8 text-center text-xs text-slate-500 space-y-2">
                        <RefreshCw className="w-5 h-5 animate-spin mx-auto text-amber-600" />
                        <p>Constructing grounded context across {linkedEvidence.length} evidence items and {linkedResearch.length} research dossiers...</p>
                      </div>
                    ) : synthesisOutput ? (
                      <div className="prose prose-sm dark:prose-invert max-w-none text-xs text-slate-800 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                        {synthesisOutput}
                      </div>
                    ) : (
                      <div className="py-8 text-center space-y-2">
                        <p className="text-xs text-slate-500">
                          No synthesis has been run for this active issue during the current session.
                        </p>
                        <button
                          onClick={handleGenerateSynthesis}
                          className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-medium transition shadow-sm"
                        >
                          Generate Grounded Synthesis
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Sub-tab 2: Evidence Base & Indicator Table */}
              {activeSubTab === 'evidence' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                      Linked Empirical Evidence ({linkedEvidence.length})
                    </h3>
                    <button
                      onClick={() => {
                        setLinkModalCategory('evidence');
                        setIsLinkModalOpen(true);
                      }}
                      className="text-xs text-amber-700 dark:text-amber-400 hover:underline flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Attach Existing Evidence
                    </button>
                  </div>

                  {linkedEvidence.length === 0 ? (
                    <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-500 space-y-2">
                      <Scale className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
                      <p className="font-semibold text-slate-700 dark:text-slate-300">
                        No institutional evidence is currently linked to this issue.
                      </p>
                      <p className="text-[11px] text-slate-400">
                        This issue represents a Confirmed Evidence Gap until empirical records are attached.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {linkedEvidence.map((ev) => (
                        <div
                          key={ev.id}
                          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm hover:border-slate-300 dark:hover:border-slate-700 transition space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2">
                                <span
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                                    ev.evidenceStatus === 'Verified'
                                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300'
                                      : ev.evidenceStatus === 'Extracted'
                                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 border border-blue-300'
                                      : ev.evidenceStatus === 'Superseded'
                                      ? 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-400 line-through'
                                      : 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-300'
                                  }`}
                                >
                                  {ev.evidenceStatus}
                                </span>
                                <span className="text-[11px] font-mono text-slate-400">{ev.id}</span>
                              </div>
                              <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-1">
                                {ev.title}
                              </h4>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => setInspectEvidenceItem(ev)}
                                className="px-2 py-1 text-[11px] bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded transition"
                              >
                                Provenance
                              </button>
                              {isAdmin && (
                                <button
                                  onClick={() => onUnlinkEntity(activeIssue.id, 'evidence', ev.id)}
                                  title="Unlink evidence"
                                  className="text-slate-400 hover:text-rose-600 transition"
                                >
                                  <Unlink2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>

                          <p className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/40 p-2 rounded border border-slate-100 dark:border-slate-800">
                            {ev.finding}
                          </p>

                          {ev.value !== undefined && (
                            <div className="flex items-center gap-2 text-xs">
                              <span className="text-slate-500">Indicator Metric:</span>
                              <strong className="text-slate-900 dark:text-white font-mono">
                                {ev.value} {ev.unit || ''}
                              </strong>
                              {ev.indicator && (
                                <span className="text-[11px] text-slate-500">({ev.indicator})</span>
                              )}
                            </div>
                          )}

                          <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
                            <span className="flex items-center gap-1">
                              <Database className="w-3 h-3 text-slate-400" />
                              Source: <strong>{ev.sourceType}</strong>: <em>"{ev.sourceTitle}"</em>
                            </span>
                            {ev.geographicScope && (
                              <span className="flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-slate-400" /> {ev.geographicScope}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Sub-tab 3: Evidence Gap Intelligence */}
              {activeSubTab === 'gaps' && (
                <div className="space-y-4">
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 text-amber-600" />
                      Deterministic Gap Analysis
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Explicit taxonomy distinguishing Confirmed Gaps, Potential Gaps, and Methodological Conflicts
                    </p>
                  </div>

                  {/* Confirmed Gaps */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 border border-rose-300">
                        Confirmed Gap ({gapAnalysis.confirmedGaps.length})
                      </span>
                      <span className="text-xs text-slate-500">Objectively missing records or required empirical fields</span>
                    </div>

                    {gapAnalysis.confirmedGaps.length === 0 ? (
                      <p className="text-xs text-emerald-700 dark:text-emerald-400 italic pt-1">
                        ✓ No confirmed missing records. Baseline empirical linkage is established.
                      </p>
                    ) : (
                      <ul className="space-y-1.5 pt-1">
                        {gapAnalysis.confirmedGaps.map((gap, idx) => (
                          <li key={idx} className="text-xs text-rose-900 dark:text-rose-200 flex items-start gap-1.5">
                            <span className="text-rose-500 font-bold">•</span>
                            <span>{gap}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Potential Gaps */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-300">
                        Potential Gap ({gapAnalysis.potentialGaps.length})
                      </span>
                      <span className="text-xs text-slate-500">Available records suggest insufficient depth or scope disparity</span>
                    </div>

                    {gapAnalysis.potentialGaps.length === 0 ? (
                      <p className="text-xs text-slate-500 italic pt-1">
                        No potential coverage bottlenecks identified.
                      </p>
                    ) : (
                      <ul className="space-y-1.5 pt-1">
                        {gapAnalysis.potentialGaps.map((gap, idx) => (
                          <li key={idx} className="text-xs text-amber-900 dark:text-amber-200 flex items-start gap-1.5">
                            <span className="text-amber-500 font-bold">•</span>
                            <span>{gap}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Conflicts */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300 border border-purple-300">
                        Methodological Conflicts ({gapAnalysis.conflicts.length})
                      </span>
                      <span className="text-xs text-slate-500">Incompatible measurement units or opposing empirical findings</span>
                    </div>

                    {gapAnalysis.conflicts.length === 0 ? (
                      <p className="text-xs text-emerald-700 dark:text-emerald-400 italic pt-1">
                        ✓ No methodological divergence or indicator conflicts identified.
                      </p>
                    ) : (
                      <ul className="space-y-1.5 pt-1">
                        {gapAnalysis.conflicts.map((conf, idx) => (
                          <li key={idx} className="text-xs text-purple-900 dark:text-purple-200 flex items-start gap-1.5">
                            <span className="text-purple-500 font-bold">•</span>
                            <span>{conf}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}

              {/* Sub-tab 4: Traceable Relationships Graph & Cross-Entity Explorer */}
              {activeSubTab === 'relationships' && (
                <div className="space-y-5">
                  {/* Visual Relationship Chain */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3">
                      Traceable Institutional Relationship Chain
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700">
                        <strong className="block text-[10px] text-slate-500">1. PRIMARY SOURCES</strong>
                        <span>{linkedDocuments.length} Docs, {linkedResearch.length} Research</span>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                      <div className="p-2 bg-amber-50 dark:bg-amber-950/20 rounded border border-amber-300 dark:border-amber-800">
                        <strong className="block text-[10px] text-amber-700 dark:text-amber-400">2. EMPIRICAL EVIDENCE</strong>
                        <span>{linkedEvidence.length} Traceable Items</span>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                      <div className="p-2 bg-purple-50 dark:bg-purple-950/20 rounded border border-purple-300 dark:border-purple-800">
                        <strong className="block text-[10px] text-purple-700 dark:text-purple-400">3. POLICY ISSUE</strong>
                        <span className="font-semibold text-slate-900 dark:text-white truncate max-w-[120px] block">{activeIssue.title}</span>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                      <div className="p-2 bg-blue-50 dark:bg-blue-950/20 rounded border border-blue-300 dark:border-blue-800">
                        <strong className="block text-[10px] text-blue-700 dark:text-blue-400">4. IMPACT & REPORTS</strong>
                        <span>{linkedProjects.length} Projects, {linkedReports.length} Reports</span>
                      </div>
                    </div>
                  </div>

                  {/* AI Suggested Relationships Panel */}
                  {aiSuggestedRelationships.length > 0 && (
                    <div className="bg-amber-50/50 dark:bg-amber-950/10 border border-amber-200 dark:border-amber-800/40 rounded-xl p-4 shadow-sm space-y-2.5">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-amber-600" />
                          AI Suggested Relationships (Requires Human Confirmation)
                        </h4>
                        <span className="text-[10px] text-amber-700 dark:text-amber-400 italic">
                          Not persisted until explicitly confirmed by authorized user
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {aiSuggestedRelationships.map((sug) => (
                          <div
                            key={sug.id}
                            className="bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-amber-200 dark:border-amber-800/60 flex items-center justify-between gap-2"
                          >
                            <div className="truncate">
                              <span className="text-[9px] uppercase font-bold text-slate-400">{sug.type}</span>
                              <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                                {sug.title}
                              </div>
                              <p className="text-[10px] text-slate-500 truncate">{sug.reason}</p>
                            </div>
                            <button
                              onClick={async () => {
                                await onLinkEntity(activeIssue.id, sug.type as any, sug.id);
                              }}
                              className="px-2 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded text-[10px] font-medium transition shrink-0"
                            >
                              Confirm & Link
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Related Entities Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Related Research Dossiers */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm space-y-2">
                      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          Related Research ({linkedResearch.length})
                        </span>
                        <button
                          onClick={() => {
                            setLinkModalCategory('research');
                            setIsLinkModalOpen(true);
                          }}
                          className="text-[11px] text-amber-600 hover:underline"
                        >
                          + Link Research
                        </button>
                      </div>
                      {linkedResearch.length === 0 ? (
                        <p className="text-xs text-slate-400 italic">No research dossiers linked.</p>
                      ) : (
                        <div className="space-y-1.5">
                          {linkedResearch.map((r) => (
                            <div key={r.id} className="p-2 bg-slate-50 dark:bg-slate-800/50 rounded border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                              <span className="truncate max-w-[200px] font-medium text-slate-800 dark:text-slate-200">
                                {r.title}
                              </span>
                              <div className="flex items-center gap-1.5">
                                {onDrillDownResearch && (
                                  <button
                                    onClick={() => onDrillDownResearch(r.id)}
                                    className="text-slate-500 hover:text-amber-600 text-[11px]"
                                  >
                                    View
                                  </button>
                                )}
                                {isAdmin && (
                                  <button
                                    onClick={() => onUnlinkEntity(activeIssue.id, 'research', r.id)}
                                    className="text-slate-400 hover:text-rose-600"
                                  >
                                    <Unlink2 className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Related Programmatic Projects */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm space-y-2">
                      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          Related Projects ({linkedProjects.length})
                        </span>
                        <button
                          onClick={() => {
                            setLinkModalCategory('project');
                            setIsLinkModalOpen(true);
                          }}
                          className="text-[11px] text-amber-600 hover:underline"
                        >
                          + Link Project
                        </button>
                      </div>
                      {linkedProjects.length === 0 ? (
                        <p className="text-xs text-slate-400 italic">No projects linked.</p>
                      ) : (
                        <div className="space-y-1.5">
                          {linkedProjects.map((p) => (
                            <div key={p.id} className="p-2 bg-slate-50 dark:bg-slate-800/50 rounded border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                              <span className="truncate max-w-[200px] font-medium text-slate-800 dark:text-slate-200">
                                {p.name}
                              </span>
                              <div className="flex items-center gap-1.5">
                                {onDrillDownProject && (
                                  <button
                                    onClick={() => onDrillDownProject(p.id)}
                                    className="text-slate-500 hover:text-amber-600 text-[11px]"
                                  >
                                    View
                                  </button>
                                )}
                                {isAdmin && (
                                  <button
                                    onClick={() => onUnlinkEntity(activeIssue.id, 'project', p.id)}
                                    className="text-slate-400 hover:text-rose-600"
                                  >
                                    <Unlink2 className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Related Policy Reports */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm space-y-2">
                      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          Related Reports ({linkedReports.length})
                        </span>
                        <button
                          onClick={() => {
                            setLinkModalCategory('report');
                            setIsLinkModalOpen(true);
                          }}
                          className="text-[11px] text-amber-600 hover:underline"
                        >
                          + Link Report
                        </button>
                      </div>
                      {linkedReports.length === 0 ? (
                        <p className="text-xs text-slate-400 italic">No reports linked.</p>
                      ) : (
                        <div className="space-y-1.5">
                          {linkedReports.map((rep) => (
                            <div key={rep.id} className="p-2 bg-slate-50 dark:bg-slate-800/50 rounded border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                              <span className="truncate max-w-[200px] font-medium text-slate-800 dark:text-slate-200">
                                {rep.title}
                              </span>
                              <div className="flex items-center gap-1.5">
                                {onDrillDownReport && (
                                  <button
                                    onClick={() => onDrillDownReport(rep.id)}
                                    className="text-slate-500 hover:text-amber-600 text-[11px]"
                                  >
                                    View
                                  </button>
                                )}
                                {isAdmin && (
                                  <button
                                    onClick={() => onUnlinkEntity(activeIssue.id, 'report', rep.id)}
                                    className="text-slate-400 hover:text-rose-600"
                                  >
                                    <Unlink2 className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Related Knowledge Centre Entries */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-sm space-y-2">
                      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          Knowledge Base ({linkedKnowledge.length})
                        </span>
                        <button
                          onClick={() => {
                            setLinkModalCategory('knowledge');
                            setIsLinkModalOpen(true);
                          }}
                          className="text-[11px] text-amber-600 hover:underline"
                        >
                          + Link Knowledge
                        </button>
                      </div>
                      {linkedKnowledge.length === 0 ? (
                        <p className="text-xs text-slate-400 italic">No knowledge items linked.</p>
                      ) : (
                        <div className="space-y-1.5">
                          {linkedKnowledge.map((k) => (
                            <div key={k.id} className="p-2 bg-slate-50 dark:bg-slate-800/50 rounded border border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                              <span className="truncate max-w-[200px] font-medium text-slate-800 dark:text-slate-200">
                                [{k.code}] {k.title}
                              </span>
                              {isAdmin && (
                                <button
                                  onClick={() => onUnlinkEntity(activeIssue.id, 'knowledge', k.id)}
                                  className="text-slate-400 hover:text-rose-600"
                                >
                                  <Unlink2 className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Sub-tab 5: Official Intelligence Brief */}
              {activeSubTab === 'brief' && activeIssue.latestBrief && (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-5">
                  <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
                    <div>
                      <span className="text-[10px] font-mono uppercase bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-600 dark:text-slate-400">
                        OFFICIAL EAI INSTITUTIONAL INTELLIGENCE BRIEF
                      </span>
                      <h2 className="text-base font-bold text-slate-900 dark:text-white mt-1">
                        {activeIssue.latestBrief.issueTitle}
                      </h2>
                      <p className="text-xs text-slate-500">
                        Generated by {activeIssue.latestBrief.generatedBy} on{' '}
                        {new Date(activeIssue.latestBrief.generatedAt).toLocaleString('en-GB')}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => window.print()}
                        className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 rounded text-xs font-medium flex items-center gap-1.5"
                      >
                        <Printer className="w-3.5 h-3.5" /> Print / Export
                      </button>
                    </div>
                  </div>

                  {/* Institutional Classification & Governance Standard Banner */}
                  <div className="p-3.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-700/60 rounded-lg text-xs text-amber-900 dark:text-amber-200 space-y-1.5">
                    <div className="font-bold flex items-center gap-1.5 text-amber-800 dark:text-amber-300">
                      <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                      Institutional Classification & Governance Notice:
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px] leading-relaxed">
                      <div>• <strong>Evidence:</strong> Facts directly supported by institutional records</div>
                      <div>• <strong>Analysis:</strong> Interpretation of those records</div>
                      <div>• <strong>Uncertainty / Gaps:</strong> Limitations & uncorroborated areas</div>
                      <div>• <strong>Institutional Considerations:</strong> Analytical options for EAI review</div>
                    </div>
                    <p className="text-[10px] text-amber-800 dark:text-amber-300 pt-1 border-t border-amber-200 dark:border-amber-800 italic">
                      * Official Institutional Position: Must NOT be automatically generated or implied. Formal advocacy stances require explicit Directorate ratification.
                    </p>
                  </div>

                  {/* 13-Section Structured Display */}
                  <div className="space-y-4 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
                        1. Issue Overview
                      </h4>
                      <p className="mt-1">{activeIssue.description}</p>
                    </div>

                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
                        2. Strategic Pillar Alignment
                      </h4>
                      <p className="mt-1">
                        Mandated under EAI Strategic Pillar: <strong>{activeIssue.strategicPillar}</strong>
                      </p>
                    </div>

                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
                        3. Current Evidence Base (Facts Directly Supported by Institutional Records)
                      </h4>
                      <p className="mt-1 whitespace-pre-line">{activeIssue.latestBrief.evidenceFindings || 'No empirical findings linked.'}</p>
                    </div>

                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
                        4. Research Findings
                      </h4>
                      <p className="mt-1 whitespace-pre-line">{activeIssue.latestBrief.researchFindings || 'No research findings attached.'}</p>
                    </div>

                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
                        5. Related Projects & Field Telemetry
                      </h4>
                      <p className="mt-1 whitespace-pre-line">{activeIssue.latestBrief.projectActivities || 'No programmatic activities.'}</p>
                    </div>

                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
                        6. Evidence Gaps & Methodological Conflicts
                      </h4>
                      <div className="mt-1 space-y-1">
                        {activeIssue.latestBrief.evidenceGaps.confirmedGaps.map((g, i) => (
                          <p key={i} className="text-rose-700 dark:text-rose-300">• Confirmed Gap: {g}</p>
                        ))}
                        {activeIssue.latestBrief.evidenceGaps.potentialGaps.map((g, i) => (
                          <p key={i} className="text-amber-700 dark:text-amber-300">• Potential Gap: {g}</p>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
                        7. Institutional Considerations (Analytical Options: Not an Official EAI Position)
                      </h4>
                      <p className="mt-1">{activeIssue.latestBrief.institutionalConsiderations}</p>
                    </div>

                    {/* Source & Provenance Register */}
                    <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                      <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[11px]">
                        Source & Provenance Register
                      </h4>
                      <div className="mt-2 space-y-1 font-mono text-[11px] bg-slate-50 dark:bg-slate-800/40 p-3 rounded border border-slate-200 dark:border-slate-700">
                        {activeIssue.latestBrief.provenanceRegister.map((p, i) => (
                          <div key={i} className="truncate">
                            [{p.type}] {p.id}: "{p.title}" {p.status ? `(${p.status})` : ''} - {p.citation || p.provenanceNote || ''}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-500">
              Select an institutional issue on the left to examine intelligence, evidence gaps, and decision support analytics.
            </div>
          )}
        </div>
      </div>

      {/* 3. Modal: Create Institutional Issue */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Register New Institutional Issue
              </h3>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateIssueSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Issue Title *
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Basic School Science Equipment Disparities in Rural Districts"
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Problem Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Detailed description of the institutional challenge, bottleneck, or policy problem..."
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Strategic Pillar *
                  </label>
                  <select
                    value={formPillar}
                    onChange={(e) => setFormPillar(e.target.value as StrategicPillar)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  >
                    {STRATEGIC_PILLARS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.displayName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Policy Area *
                  </label>
                  <input
                    type="text"
                    required
                    value={formPolicyArea}
                    onChange={(e) => setFormPolicyArea(e.target.value)}
                    placeholder="e.g. STEM Infrastructure"
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Geographic Scope
                  </label>
                  <input
                    type="text"
                    value={formGeographicScope}
                    onChange={(e) => setFormGeographicScope(e.target.value)}
                    placeholder="e.g. Western and Northern Regions"
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Affected Population
                  </label>
                  <input
                    type="text"
                    value={formAffectedPopulation}
                    onChange={(e) => setFormAffectedPopulation(e.target.value)}
                    placeholder="e.g. Basic School Teachers & Pupils"
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {!isStaff && (
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Initial Lifecycle Status
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as InstitutionalIssueStatus)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                  >
                    <option value="Open">Open</option>
                    <option value="Under Investigation">Under Investigation</option>
                    <option value="Evidence Sufficient">Evidence Sufficient</option>
                    <option value="Evidence Gap">Evidence Gap</option>
                    <option value="Monitoring">Monitoring</option>
                  </select>
                </div>
              )}

              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Evidence Gap Notes
                </label>
                <textarea
                  rows={2}
                  value={formGapNotes}
                  onChange={(e) => setFormGapNotes(e.target.value)}
                  placeholder="Known empirical gaps or required validation..."
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-3.5 py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs bg-amber-700 hover:bg-amber-800 text-white font-medium rounded-lg shadow-sm transition"
                >
                  Register Issue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. Modal: Link Existing Institutional Entities */}
      {isLinkModalOpen && activeIssue && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Link2 className="w-4 h-4 text-amber-600" />
                Attach Records to "{activeIssue.title}"
              </h3>
              <button onClick={() => setIsLinkModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Category tabs */}
            <div className="flex gap-2 border-b border-slate-100 dark:border-slate-800 pb-2 text-xs">
              <button
                onClick={() => setLinkModalCategory('evidence')}
                className={`px-2 py-1 rounded font-medium ${
                  linkModalCategory === 'evidence' ? 'bg-amber-600 text-white' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                Evidence ({unlinkedEvidence.length})
              </button>
              <button
                onClick={() => setLinkModalCategory('research')}
                className={`px-2 py-1 rounded font-medium ${
                  linkModalCategory === 'research' ? 'bg-amber-600 text-white' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                Research ({unlinkedResearch.length})
              </button>
              <button
                onClick={() => setLinkModalCategory('project')}
                className={`px-2 py-1 rounded font-medium ${
                  linkModalCategory === 'project' ? 'bg-amber-600 text-white' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                Projects ({unlinkedProjects.length})
              </button>
              <button
                onClick={() => setLinkModalCategory('report')}
                className={`px-2 py-1 rounded font-medium ${
                  linkModalCategory === 'report' ? 'bg-amber-600 text-white' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                Reports ({unlinkedReports.length})
              </button>
            </div>

            {/* Entity Selection List */}
            <div className="space-y-2 max-h-[300px] overflow-y-auto text-xs">
              {linkModalCategory === 'evidence' && (
                unlinkedEvidence.length === 0 ? (
                  <p className="text-slate-400 italic py-4 text-center">All existing evidence is already attached.</p>
                ) : (
                  unlinkedEvidence.map((ev) => (
                    <div key={ev.id} className="p-2.5 bg-slate-50 dark:bg-slate-800/50 rounded border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
                      <div className="truncate">
                        <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-400">{ev.evidenceStatus}</span>
                        <div className="font-semibold text-slate-900 dark:text-white truncate">{ev.title}</div>
                        <div className="text-[10px] text-slate-500 truncate">{ev.finding}</div>
                      </div>
                      <button
                        onClick={async () => {
                          await onLinkEntity(activeIssue.id, 'evidence', ev.id);
                        }}
                        className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded text-[11px] font-medium shrink-0"
                      >
                        Attach
                      </button>
                    </div>
                  ))
                )
              )}

              {linkModalCategory === 'research' && (
                unlinkedResearch.length === 0 ? (
                  <p className="text-slate-400 italic py-4 text-center">All research dossiers are attached.</p>
                ) : (
                  unlinkedResearch.map((r) => (
                    <div key={r.id} className="p-2.5 bg-slate-50 dark:bg-slate-800/50 rounded border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
                      <div className="truncate">
                        <span className="text-[10px] font-semibold text-blue-700 dark:text-blue-400">{r.workflowType}</span>
                        <div className="font-semibold text-slate-900 dark:text-white truncate">{r.title}</div>
                      </div>
                      <button
                        onClick={async () => {
                          await onLinkEntity(activeIssue.id, 'research', r.id);
                        }}
                        className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded text-[11px] font-medium shrink-0"
                      >
                        Attach
                      </button>
                    </div>
                  ))
                )
              )}

              {linkModalCategory === 'project' && (
                unlinkedProjects.length === 0 ? (
                  <p className="text-slate-400 italic py-4 text-center">All projects are attached.</p>
                ) : (
                  unlinkedProjects.map((p) => (
                    <div key={p.id} className="p-2.5 bg-slate-50 dark:bg-slate-800/50 rounded border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
                      <div className="truncate">
                        <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">{p.status}</span>
                        <div className="font-semibold text-slate-900 dark:text-white truncate">{p.name}</div>
                      </div>
                      <button
                        onClick={async () => {
                          await onLinkEntity(activeIssue.id, 'project', p.id);
                        }}
                        className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded text-[11px] font-medium shrink-0"
                      >
                        Attach
                      </button>
                    </div>
                  ))
                )
              )}

              {linkModalCategory === 'report' && (
                unlinkedReports.length === 0 ? (
                  <p className="text-slate-400 italic py-4 text-center">All reports are attached.</p>
                ) : (
                  unlinkedReports.map((rep) => (
                    <div key={rep.id} className="p-2.5 bg-slate-50 dark:bg-slate-800/50 rounded border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
                      <div className="truncate">
                        <span className="text-[10px] font-semibold text-purple-700 dark:text-purple-400">{rep.status}</span>
                        <div className="font-semibold text-slate-900 dark:text-white truncate">{rep.title}</div>
                      </div>
                      <button
                        onClick={async () => {
                          await onLinkEntity(activeIssue.id, 'report', rep.id);
                        }}
                        className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded text-[11px] font-medium shrink-0"
                      >
                        Attach
                      </button>
                    </div>
                  ))
                )
              )}
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setIsLinkModalOpen(false)}
                className="px-3.5 py-1.5 text-xs bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 text-slate-800 dark:text-slate-200 rounded-lg transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Modal: Provenance Inspector */}
      {inspectEvidenceItem && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-lg w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Database className="w-4 h-4 text-amber-600" />
                Evidence Provenance Inspector
              </h3>
              <button onClick={() => setInspectEvidenceItem(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Title</span>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">{inspectEvidenceItem.title}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded border border-slate-100 dark:border-slate-800">
                <div>
                  <span className="text-[10px] font-semibold text-slate-400 uppercase">Source Type</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">{inspectEvidenceItem.sourceType}</p>
                </div>
                <div>
                  <span className="text-[10px] font-semibold text-slate-400 uppercase">Source ID</span>
                  <p className="font-mono text-slate-800 dark:text-slate-200">{inspectEvidenceItem.sourceId}</p>
                </div>
              </div>

              <div>
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Originating Source Document / Asset</span>
                <p className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">{inspectEvidenceItem.sourceTitle}</p>
              </div>

              {inspectEvidenceItem.citation && (
                <div>
                  <span className="text-[10px] font-semibold text-slate-400 uppercase">Official Citation</span>
                  <p className="italic text-slate-700 dark:text-slate-300 mt-0.5">{inspectEvidenceItem.citation}</p>
                </div>
              )}

              {inspectEvidenceItem.methodology && (
                <div>
                  <span className="text-[10px] font-semibold text-slate-400 uppercase">Methodology</span>
                  <p className="text-slate-700 dark:text-slate-300 mt-0.5">{inspectEvidenceItem.methodology}</p>
                </div>
              )}

              {inspectEvidenceItem.verifiedBy && (
                <div className="p-2 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 rounded text-[11px] text-emerald-800 dark:text-emerald-300">
                  Certified as Verified by <strong>{inspectEvidenceItem.verifiedBy}</strong> on{' '}
                  {new Date(inspectEvidenceItem.verifiedAt || '').toLocaleDateString('en-GB')}
                </div>
              )}
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setInspectEvidenceItem(null)}
                className="px-3.5 py-1.5 text-xs bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 text-slate-800 dark:text-slate-200 rounded-lg transition"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
