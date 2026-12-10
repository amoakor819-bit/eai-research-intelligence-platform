import React, { useState, useMemo } from 'react';
import {
  ReportItem,
  ReportType,
  InstitutionalPositionStatus,
  UserProfile,
  DocumentItem,
  ProjectItem,
  ResearchItem,
  KnowledgeItem,
  DatasetItem,
  EvidenceItem,
} from '../types';
import { STRATEGIC_PILLARS, StrategicPillar } from '../data/strategicPillars';
import {
  REPORT_TEMPLATES,
  ReportTemplateDefinition,
  generateScaffoldForTemplate,
  isAdvocacyReportType,
  ADVOCACY_REPORT_TYPES,
} from '../data/advocacyTemplates';
import { requestResearchIntelligence } from '../services/ai';
import {
  Sparkles,
  Save,
  Download,
  Copy,
  RotateCw,
  Plus,
  Trash2,
  CheckCircle2,
  FileText,
  Clock,
  Printer,
  Scale,
  Building2,
  Users,
  Search,
  Filter,
  AlertCircle,
  Layers,
  ChevronRight,
  Info,
  ShieldCheck,
  Award,
  Eye,
  Edit3,
  BookOpen,
  Send,
  Database,
} from 'lucide-react';
import { InstitutionalPdfExportModal } from './common/InstitutionalPdfExportModal';
import { InstitutionalPdfDocument, InstitutionalPdfType } from '../types';

interface ReportsWorkspaceProps {
  currentUser: UserProfile;
  reports: ReportItem[];
  documents: DocumentItem[];
  projects?: ProjectItem[];
  researchItems?: ResearchItem[];
  knowledgeItems?: KnowledgeItem[];
  datasets?: DatasetItem[];
  evidenceItems?: EvidenceItem[];
  onAddReport: (report: Omit<ReportItem, 'id' | 'createdAt' | 'updatedAt'>) => ReportItem;
  onUpdateReport: (id: string, updates: Partial<ReportItem>) => void;
  onDeleteReport: (id: string) => void;
  initialSelectedReportId?: string;
}

export const ReportsWorkspace: React.FC<ReportsWorkspaceProps> = ({
  currentUser,
  reports,
  documents,
  projects = [],
  researchItems = [],
  knowledgeItems = [],
  datasets = [],
  evidenceItems = [],
  onAddReport,
  onUpdateReport,
  onDeleteReport,
  initialSelectedReportId,
}) => {
  // Find initial report or fall back to first report
  const initialReport = reports.find((r) => r.id === initialSelectedReportId) || reports[0] || null;

  const [activeReportId, setActiveReportId] = useState<string | null>(initialReport?.id || null);

  // Filter Bar State
  const [filterCategory, setFilterCategory] = useState<'all' | 'advocacy' | 'research'>('all');
  const [filterPillar, setFilterPillar] = useState<string>('All');
  const [filterPosition, setFilterPosition] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Form Parameters for Report Generator
  const [title, setTitle] = useState(initialReport?.title || '');
  const [reportType, setReportType] = useState<ReportType>(initialReport?.type || 'Policy Position Paper');
  const [strategicPillar, setStrategicPillar] = useState<StrategicPillar>(
    (initialReport?.strategicPillar as StrategicPillar) || 'Policy Reform & Advocacy'
  );
  const [policyIssue, setPolicyIssue] = useState(
    initialReport?.policyIssue ||
      'Equitable resource allocation and statutory ring-fencing for basic education capitation grants'
  );
  const [targetEntity, setTargetEntity] = useState(
    initialReport?.targetEntity || 'Parliamentary Select Committee on Education & Ministry of Education'
  );
  const [geographicalFocus, setGeographicalFocus] = useState(
    initialReport?.geographicalFocus || 'Selected Educational Clusters, Ghana'
  );
  const [linkedProjectId, setLinkedProjectId] = useState<string>(initialReport?.projectId || '');
  const [purpose, setPurpose] = useState(
    initialReport?.purpose || 'Advance evidence-grounded institutional policy reform and statutory oversight.'
  );
  const [audience, setAudience] = useState(
    initialReport?.audience || 'Legislators, Sector Regulators, and Civil Society Coalitions'
  );
  const [length, setLength] = useState(initialReport?.length || 'Standard (3-5 pages)');
  const [tone, setTone] = useState(initialReport?.tone || 'Policy Action-Oriented');
  const [selectedSourceDocs, setSelectedSourceDocs] = useState<string[]>(
    initialReport?.sourceDocuments || (documents.length > 0 ? [documents[0].name] : [])
  );
  const [selectedResearchIds, setSelectedResearchIds] = useState<string[]>(
    initialReport?.selectedResearchIds || []
  );
  const [selectedKnowledgeIds, setSelectedKnowledgeIds] = useState<string[]>(
    initialReport?.selectedKnowledgeIds || []
  );
  const [selectedDatasetIds, setSelectedDatasetIds] = useState<string[]>(
    initialReport?.selectedDatasetIds || []
  );
  const [selectedEvidenceIds, setSelectedEvidenceIds] = useState<string[]>(
    initialReport?.selectedEvidenceIds || []
  );
  const [evidenceSourceTab, setEvidenceSourceTab] = useState<'evidence' | 'docs' | 'research' | 'knowledge' | 'datasets'>('evidence');
  const [keyPoints, setKeyPoints] = useState<string>(
    initialReport?.keyPoints?.join('\n') || ''
  );

  // Institutional Position Safeguard
  const [positionStatus, setPositionStatus] = useState<InstitutionalPositionStatus>(
    initialReport?.institutionalPositionStatus || 'Draft / Working Document'
  );
  const [approvedBy, setApprovedBy] = useState<string>(initialReport?.approvedBy || '');
  const [approvedAt, setApprovedAt] = useState<string>(initialReport?.approvedAt || '');
  const [approvalNotes, setApprovalNotes] = useState<string>(initialReport?.approvalNotes || '');

  // Manuscript State
  const [content, setContent] = useState<string>(initialReport?.content || '');
  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');
  const [isGenerating, setIsGenerating] = useState(false);
  const [saveNotice, setSaveNotice] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);

  // Active Report Item Resolution
  const activeReport = useMemo(
    () => reports.find((r) => r.id === activeReportId) || null,
    [reports, activeReportId]
  );

  // Template Definition
  const currentTemplate = useMemo<ReportTemplateDefinition | undefined>(() => {
    return REPORT_TEMPLATES.find((t) => t.documentType === reportType);
  }, [reportType]);

  const isAdvocacy = isAdvocacyReportType(reportType);

  const mapReportTypeToPdfType = (type: ReportType): InstitutionalPdfType => {
    switch (type) {
      case 'Policy Brief':
      case 'Policy Position Paper':
        return 'policy_brief';
      case 'Research Report':
      case 'Project Report':
        return 'research_report';
      case 'Executive Brief':
      case 'Executive Summary':
        return 'executive_briefing';
      case 'Legislative Petition':
      case 'Ministerial Memorandum':
        return 'advocacy_memo';
      case 'Community Briefing':
        return 'community_briefing';
      case 'Meeting Report':
      case 'Progress Report':
        return 'meeting_report';
      default:
        return 'policy_brief';
    }
  };

  const pdfDocumentData: Partial<InstitutionalPdfDocument> = useMemo(() => {
    return {
      title: title || activeReport?.title || 'EAI Institutional Report',
      subtitle: `Strategic Pillar: ${strategicPillar}`,
      documentType: mapReportTypeToPdfType(reportType),
      author: currentUser.name,
      authorRole: currentUser.role === 'executive_director' ? 'Executive Director' : currentUser.role,
      responsibleUnit: currentUser.department || 'Directorate of Policy Reform & Advocacy',
      organization: 'Educate Africa Institute (EAI)',
      version: '1.0',
      date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
      strategicPillar: strategicPillar,
      confidentiality: 'Internal',
      summary: policyIssue || 'Advancing evidence-grounded institutional policy reform across African educational ecosystems.',
      sections: [
        {
          heading: 'Strategic Policy Context & Target Framework',
          content: `Target Entity: ${targetEntity}\nGeographical Focus: ${geographicalFocus}\nInstitutional Purpose: ${purpose}\nAudience: ${audience}`,
        },
        {
          heading: 'Substantive Empirical Analysis & Manuscript',
          content: content || 'Manuscript under active drafting.',
        },
      ],
      isVerified: positionStatus === 'Approved Institutional Position',
      verifiedBy: approvedBy || (currentUser.role === 'executive_director' ? currentUser.name : undefined),
      verificationDate: approvedAt || (positionStatus === 'Approved Institutional Position' ? new Date().toISOString() : undefined),
      verificationNotes: approvalNotes || undefined,
    };
  }, [
    title,
    activeReport,
    reportType,
    strategicPillar,
    currentUser,
    positionStatus,
    policyIssue,
    targetEntity,
    geographicalFocus,
    purpose,
    audience,
    content,
    approvedBy,
    approvedAt,
    approvalNotes,
  ]);

  // Canonical EAI RBAC Authorization Checks
  // Executive Director, Administrator, Supervisor, and Researcher hold publication/approval authority. Staff has view/learn mode.
  const canApprovePosition =
    currentUser.role === 'executive_director' ||
    currentUser.role === 'administrator' ||
    currentUser.role === 'supervisor' ||
    currentUser.role === 'researcher';

  const canCreateReport = currentUser.role !== 'staff';

  const canEditCurrentReport =
    !activeReportId ||
    currentUser.role === 'administrator' ||
    currentUser.role === 'supervisor' ||
    (currentUser.role === 'researcher' &&
      (!activeReport?.authorId ||
        activeReport.authorId === currentUser.id ||
        activeReport.author === currentUser.name));

  const canDeleteReport = (rep: ReportItem) =>
    currentUser.role === 'administrator' ||
    (currentUser.role !== 'staff' &&
      (!rep.authorId || rep.authorId === currentUser.id || rep.author === currentUser.name));

  // Apply Scaffold logic
  const handleApplyTemplateScaffold = () => {
    if (!currentTemplate) return;
    const scaffold = generateScaffoldForTemplate(currentTemplate, {
      title: title || `Untitled ${reportType}`,
      strategicPillar,
      policyIssue,
      targetEntity,
      geographicalFocus,
      authorName: currentUser.name,
      purpose,
      audience,
      institutionalPositionStatus: positionStatus,
    });
    setContent(scaffold);
  };

  // AI Generation with Anti-Fabrication Safeguards
  const handleGenerateReport = async () => {
    setIsGenerating(true);
    try {
      const linkedProject = projects.find((p) => p.id === linkedProjectId);
      const response = await requestResearchIntelligence(
        'generate-report',
        {
          title: title.trim() || `EAI ${reportType}`,
          reportType,
          type: reportType,
          strategicPillar,
          policyIssue,
          targetEntity,
          geographicalFocus,
          projectId: linkedProjectId || undefined,
          linkedProjectName: linkedProject?.title || undefined,
          purpose,
          audience,
          length,
          tone,
          sourceDocuments: selectedSourceDocs,
          selectedEvidence: evidenceItems
            .filter((e) => selectedEvidenceIds.includes(e.id))
            .map((e) => ({
              id: e.id,
              title: e.title,
              indicator: e.indicator,
              value: e.value,
              unit: e.unit,
              finding: e.finding,
              strategicPillar: e.strategicPillar,
              citation: e.citation,
              methodology: e.methodology,
              status: e.evidenceStatus,
            })),
          keyPoints: keyPoints.split('\n').filter(Boolean),
          author: currentUser.name,
        },
        `Draft authoritative EAI ${reportType} strictly adhering to institutional anti-fabrication guidelines.`
      );

      if (response.result) {
        setContent(response.result);
        setActiveTab('preview');
      }
    } catch (err) {
      console.error('Report generation error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  // Save report
  const handleSave = () => {
    if (!canEditCurrentReport) {
      alert('Your account role does not have permission to modify this document.');
      return;
    }

    const reportPayload: Omit<ReportItem, 'id' | 'createdAt' | 'updatedAt'> = {
      title: title.trim() || `Untitled ${reportType}`,
      type: reportType,
      strategicPillar,
      policyIssue: isAdvocacy ? policyIssue : undefined,
      targetEntity: isAdvocacy ? targetEntity : undefined,
      geographicalFocus: isAdvocacy ? geographicalFocus : undefined,
      projectId: linkedProjectId || undefined,
      purpose,
      audience,
      length,
      tone,
      sourceDocuments: selectedSourceDocs,
      selectedResearchIds: selectedResearchIds.length > 0 ? selectedResearchIds : undefined,
      selectedKnowledgeIds: selectedKnowledgeIds.length > 0 ? selectedKnowledgeIds : undefined,
      selectedDatasetIds: selectedDatasetIds.length > 0 ? selectedDatasetIds : undefined,
      selectedEvidenceIds: selectedEvidenceIds.length > 0 ? selectedEvidenceIds : undefined,
      keyPoints: keyPoints.split('\n').filter(Boolean),
      content,
      status: positionStatus === 'Approved Institutional Position' ? 'finalized' : 'draft',
      institutionalPositionStatus: isAdvocacy ? positionStatus : undefined,
      approvedBy: positionStatus === 'Approved Institutional Position' ? approvedBy || currentUser.name : undefined,
      approvedAt:
        positionStatus === 'Approved Institutional Position'
          ? approvedAt || new Date().toISOString()
          : undefined,
      approvalNotes: positionStatus === 'Approved Institutional Position' ? approvalNotes : undefined,
      author: activeReport?.author || currentUser.name,
      authorId: activeReport?.authorId || currentUser.id,
      tags: [reportType, 'EAI Publication', strategicPillar],
    };

    if (activeReportId && reports.some((r) => r.id === activeReportId)) {
      onUpdateReport(activeReportId, reportPayload);
    } else {
      const created = onAddReport(reportPayload);
      if (created && 'id' in created) {
        setActiveReportId(created.id);
      }
    }

    setSaveNotice(true);
    setTimeout(() => setSaveNotice(false), 2500);
  };

  // Switch to an existing report
  const handleLoadReport = (rep: ReportItem) => {
    setActiveReportId(rep.id);
    setTitle(rep.title);
    setReportType(rep.type);
    setStrategicPillar((rep.strategicPillar as StrategicPillar) || 'Policy Reform & Advocacy');
    setPolicyIssue(rep.policyIssue || '');
    setTargetEntity(rep.targetEntity || '');
    setGeographicalFocus(rep.geographicalFocus || '');
    setLinkedProjectId(rep.projectId || '');
    setPurpose(rep.purpose || '');
    setAudience(rep.audience || '');
    setLength(rep.length || 'Standard (3-5 pages)');
    setTone(rep.tone || 'Policy Action-Oriented');
    setSelectedSourceDocs(rep.sourceDocuments || []);
    setSelectedResearchIds(rep.selectedResearchIds || []);
    setSelectedKnowledgeIds(rep.selectedKnowledgeIds || []);
    setSelectedDatasetIds(rep.selectedDatasetIds || []);
    setSelectedEvidenceIds(rep.selectedEvidenceIds || []);
    setKeyPoints(rep.keyPoints?.join('\n') || '');
    setPositionStatus(rep.institutionalPositionStatus || 'Draft / Working Document');
    setApprovedBy(rep.approvedBy || '');
    setApprovedAt(rep.approvedAt || '');
    setApprovalNotes(rep.approvalNotes || '');
    setContent(rep.content || '');
    setDeleteConfirmId(null);
  };

  // Start fresh report
  const handleNewReport = (type: ReportType = 'Policy Position Paper') => {
    setActiveReportId(null);
    setTitle('');
    setReportType(type);
    setStrategicPillar('Policy Reform & Advocacy');
    setPolicyIssue('');
    setTargetEntity('');
    setGeographicalFocus('Ghana');
    setLinkedProjectId('');
    setPurpose('');
    setAudience('');
    setSelectedSourceDocs([]);
    setSelectedResearchIds([]);
    setSelectedKnowledgeIds([]);
    setSelectedDatasetIds([]);
    setSelectedEvidenceIds([]);
    setKeyPoints('');
    setPositionStatus('Draft / Working Document');
    setApprovedBy('');
    setApprovedAt('');
    setApprovalNotes('');
    setContent('');
    setDeleteConfirmId(null);

    const tmpl = REPORT_TEMPLATES.find((t) => t.documentType === type);
    if (tmpl) {
      setPurpose(tmpl.purpose);
      setAudience(tmpl.intendedAudience);
      setLength(tmpl.defaultLength);
      setTone(tmpl.recommendedTone);
      setKeyPoints(tmpl.requiredSections.map((s, i) => `${i + 1}. Address ${s}`).join('\n'));
    }
  };

  // Delete
  const handleDelete = (id: string) => {
    const rep = reports.find((r) => r.id === id);
    if (rep && !canDeleteReport(rep)) {
      alert('Your account role does not have permission to delete this document.');
      return;
    }
    onDeleteReport(id);
    setDeleteConfirmId(null);
    if (activeReportId === id) {
      const remaining = reports.filter((r) => r.id !== id);
      if (remaining.length > 0) {
        handleLoadReport(remaining[0]);
      } else {
        handleNewReport();
      }
    }
  };

  // Approval Toggle
  const handleToggleApproval = (status: InstitutionalPositionStatus) => {
    if (!canApprovePosition) return;
    setPositionStatus(status);
    if (status === 'Approved Institutional Position') {
      setApprovedBy(currentUser.name);
      setApprovedAt(new Date().toISOString());
      if (!approvalNotes) {
        setApprovalNotes(`Authorized under EAI institutional review procedures by ${currentUser.name}.`);
      }
    }
  };

  // Copy & Export
  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopiedNotice(true);
    setTimeout(() => setCopiedNotice(false), 2000);
  };

  const handleExportMarkdown = () => {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(title || 'EAI_Report').replace(/\s+/g, '_')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  const toggleSourceDoc = (docName: string) => {
    if (selectedSourceDocs.includes(docName)) {
      setSelectedSourceDocs(selectedSourceDocs.filter((d) => d !== docName));
    } else {
      setSelectedSourceDocs([...selectedSourceDocs, docName]);
    }
  };

  const toggleResearchDossier = (resId: string) => {
    if (selectedResearchIds.includes(resId)) {
      setSelectedResearchIds(selectedResearchIds.filter((id) => id !== resId));
    } else {
      setSelectedResearchIds([...selectedResearchIds, resId]);
    }
  };

  const toggleKnowledgeItem = (knId: string) => {
    if (selectedKnowledgeIds.includes(knId)) {
      setSelectedKnowledgeIds(selectedKnowledgeIds.filter((id) => id !== knId));
    } else {
      setSelectedKnowledgeIds([...selectedKnowledgeIds, knId]);
    }
  };

  const toggleDataset = (dsId: string) => {
    if (selectedDatasetIds.includes(dsId)) {
      setSelectedDatasetIds(selectedDatasetIds.filter((id) => id !== dsId));
    } else {
      setSelectedDatasetIds([...selectedDatasetIds, dsId]);
    }
  };

  const toggleEvidenceItem = (eviId: string) => {
    if (selectedEvidenceIds.includes(eviId)) {
      setSelectedEvidenceIds(selectedEvidenceIds.filter((id) => id !== eviId));
    } else {
      setSelectedEvidenceIds([...selectedEvidenceIds, eviId]);
    }
  };

  // Filtered reports
  const filteredReports = useMemo(() => {
    return reports.filter((rep) => {
      // Category filter
      if (filterCategory === 'advocacy' && !isAdvocacyReportType(rep.type)) return false;
      if (filterCategory === 'research' && isAdvocacyReportType(rep.type)) return false;

      // Pillar filter
      if (filterPillar !== 'All' && rep.strategicPillar !== filterPillar) return false;

      // Institutional Position filter
      if (filterPosition !== 'all') {
        if (filterPosition === 'Approved Institutional Position') {
          if (rep.institutionalPositionStatus !== 'Approved Institutional Position') return false;
        } else if (filterPosition === 'Draft / Working Document') {
          if (rep.institutionalPositionStatus === 'Approved Institutional Position') return false;
        }
      }

      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = rep.title.toLowerCase().includes(q);
        const matchIssue = rep.policyIssue?.toLowerCase().includes(q);
        const matchTarget = rep.targetEntity?.toLowerCase().includes(q);
        const matchType = rep.type.toLowerCase().includes(q);
        const matchPillar = rep.strategicPillar?.toLowerCase().includes(q);
        if (!matchTitle && !matchIssue && !matchTarget && !matchType && !matchPillar) return false;
      }

      return true;
    });
  }, [reports, filterCategory, filterPillar, filterPosition, searchQuery]);

  return (
    <div className="space-y-6 animate-in fade-in duration-300" id="reports-workspace-view">
      {/* Print-Only Header */}
      <div className="hidden print:block mb-6 pb-4 border-b border-slate-300">
        <h1 className="text-xl font-bold text-slate-900">EDUCATE AFRICA INSTITUTE (EAI)</h1>
        <p className="text-xs text-slate-600">Directorate of Policy Reform, Research & Advocacy | Accra, Ghana</p>
        <p className="text-xs text-slate-500 mt-1">Official Institutional Document Submission</p>
      </div>

      {/* Top Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5 print:hidden">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#D49A3D]">
              NGO Advocacy & Institutional Policy
            </span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="text-xs text-slate-500 font-medium">11 Institutional Formats</span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
              <ShieldCheck className="h-3 w-3" /> Anti-Fabrication Safeguard Active
            </span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#0F2137] dark:text-slate-100">
            Advocacy & Policy Reports
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 max-w-3xl">
            Produce authoritative legislative petitions, ministerial memoranda, community briefings, and institutional
            position papers grounded in verified empirical research across EAI’s strategic pillars.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {canCreateReport ? (
            <button
              type="button"
              onClick={() => handleNewReport('Policy Position Paper')}
              id="btn-new-report"
              className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Document</span>
            </button>
          ) : (
            <span
              title="Staff role is restricted to document viewing and learning mode"
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/60 text-slate-400 text-xs font-medium flex items-center gap-1.5 cursor-not-allowed border border-slate-200 dark:border-slate-800"
            >
              <Info className="h-3.5 w-3.5 text-slate-400" />
              <span>Viewer Mode (Staff)</span>
            </span>
          )}

          <button
            type="button"
            onClick={handleSave}
            disabled={!canEditCurrentReport}
            id="btn-save-report"
            title={
              !canEditCurrentReport
                ? 'Your account does not have permission to edit or save changes to this report'
                : 'Save document to EAI repository'
            }
            className={`px-4 py-2 rounded-xl text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5 ${
              canEditCurrentReport
                ? 'bg-[#0F2137] hover:bg-[#1E293B] text-white'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
            }`}
          >
            <Save className="h-3.5 w-3.5 text-[#D49A3D]" />
            <span>Save Document</span>
          </button>
        </div>
      </div>

      {/* Directory Filter Bar & Metrics */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs space-y-3 print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Category Tabs */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-lg">
            <button
              type="button"
              onClick={() => setFilterCategory('all')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                filterCategory === 'all'
                  ? 'bg-white dark:bg-slate-700 text-[#0F2137] dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              All Documents ({reports.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterCategory('advocacy')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-1.5 ${
                filterCategory === 'advocacy'
                  ? 'bg-white dark:bg-slate-700 text-[#0F2137] dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Scale className="h-3 w-3 text-[#D49A3D]" />
              <span>Advocacy & Policy ({reports.filter((r) => isAdvocacyReportType(r.type)).length})</span>
            </button>
            <button
              type="button"
              onClick={() => setFilterCategory('research')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-1.5 ${
                filterCategory === 'research'
                  ? 'bg-white dark:bg-slate-700 text-[#0F2137] dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <FileText className="h-3 w-3 text-slate-400" />
              <span>Research & Field ({reports.filter((r) => !isAdvocacyReportType(r.type)).length})</span>
            </button>
          </div>

          {/* Quick Search */}
          <div className="relative min-w-[240px]">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, policy issue, target..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#D49A3D]"
            />
          </div>
        </div>

        {/* Second Row: Pillar and Position Status Filters */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          <span className="text-slate-500 font-medium flex items-center gap-1 mr-1">
            <Filter className="h-3 w-3" /> Filters:
          </span>

          {/* Pillar Dropdown */}
          <select
            value={filterPillar}
            onChange={(e) => setFilterPillar(e.target.value)}
            className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200"
          >
            <option value="All">All Strategic Pillars</option>
            {STRATEGIC_PILLARS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.displayName}
              </option>
            ))}
          </select>

          {/* Institutional Position Filter */}
          <select
            value={filterPosition}
            onChange={(e) => setFilterPosition(e.target.value)}
            className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200"
          >
            <option value="all">All Institutional Statuses</option>
            <option value="Approved Institutional Position">Approved Institutional Position Only</option>
            <option value="Draft / Working Document">Draft / Working Document Only</option>
          </select>

          {(filterPillar !== 'All' || filterPosition !== 'all' || searchQuery || filterCategory !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setFilterPillar('All');
                setFilterPosition('all');
                setSearchQuery('');
                setFilterCategory('all');
              }}
              className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 underline ml-auto"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Main Two-Panel Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 5 Columns: Directory List & Document Configuration */}
        <div className="lg:col-span-5 space-y-4 print:hidden">
          {/* Filtered Reports Directory Drawer */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Document Repository ({filteredReports.length})
              </label>
              <span className="text-[10px] text-slate-400">Click to load into editor</span>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {filteredReports.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-400">
                  No documents match the selected filters.
                </div>
              ) : (
                filteredReports.map((rep) => {
                  const isRepAdvocacy = isAdvocacyReportType(rep.type);
                  const isApproved = rep.institutionalPositionStatus === 'Approved Institutional Position';
                  const isSelected = activeReportId === rep.id;

                  return (
                    <div
                      key={rep.id}
                      className={`w-full text-left p-2.5 rounded-lg text-xs transition-all border ${
                        isSelected
                          ? 'bg-[#0F2137] text-white dark:bg-[#1E293B] border-[#0F2137] dark:border-slate-700 shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700/60 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => handleLoadReport(rep)}
                          className="flex-1 text-left"
                        >
                          <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                            <span
                              className={`text-[9px] px-1.5 py-0.5 rounded font-semibold ${
                                isRepAdvocacy
                                  ? 'bg-[#D49A3D]/20 text-[#D49A3D]'
                                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {rep.type}
                            </span>
                            {rep.strategicPillar && (
                              <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 font-medium">
                                {rep.strategicPillar}
                              </span>
                            )}
                            {isApproved ? (
                              <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-0.5">
                                <Award className="h-2.5 w-2.5" /> Approved
                              </span>
                            ) : (
                              <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 font-medium">
                                Draft
                              </span>
                            )}
                          </div>
                          <p
                            className={`font-medium line-clamp-1 ${
                              isSelected ? 'text-white' : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {rep.title}
                          </p>
                          {rep.policyIssue && (
                            <p
                              className={`text-[10px] line-clamp-1 mt-0.5 ${
                                isSelected ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              Issue: {rep.policyIssue}
                            </p>
                          )}
                        </button>

                        {/* Quick Delete Action */}
                        {canDeleteReport(rep) && (
                          <div className="shrink-0 flex items-center">
                            {deleteConfirmId === rep.id ? (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => handleDelete(rep.id)}
                                  className="px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-bold"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteConfirmId(null)}
                                  className="px-1.5 py-0.5 rounded bg-slate-400 text-white text-[10px]"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setDeleteConfirmId(rep.id)}
                                className={`p-1 rounded hover:bg-red-500/20 text-slate-400 hover:text-red-500 transition-colors ${
                                  isSelected ? 'text-slate-300' : ''
                                }`}
                                title="Delete report"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Form Parameters Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4 shadow-xs">
            {/* Header with Scaffold Quick Trigger */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 text-[#D49A3D]" />
                <span>Document Specifications</span>
              </span>

              {currentTemplate && (
                <button
                  type="button"
                  onClick={handleApplyTemplateScaffold}
                  title="Populate editor with standard institutional outline and section headings"
                  className="px-2 py-1 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[11px] font-semibold flex items-center gap-1 transition-colors"
                >
                  <Layers className="h-3 w-3 text-[#D49A3D]" />
                  <span>Insert Structure Scaffold</span>
                </button>
              )}
            </div>

            {/* Document Type Selector (11 Types grouped) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Document Architecture *
                </label>
                <select
                  value={reportType}
                  onChange={(e) => {
                    const newType = e.target.value as ReportType;
                    setReportType(newType);
                    const tmpl = REPORT_TEMPLATES.find((t) => t.documentType === newType);
                    if (tmpl) {
                      if (!purpose) setPurpose(tmpl.purpose);
                      if (!audience) setAudience(tmpl.intendedAudience);
                      if (!keyPoints) setKeyPoints(tmpl.requiredSections.map((s, i) => `${i + 1}. Address ${s}`).join('\n'));
                    }
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 font-medium focus:outline-hidden focus:border-[#D49A3D]"
                >
                  <optgroup label="Advocacy & Policy Documents (EAI NGO Focus)">
                    <option value="Legislative Petition">Legislative Petition</option>
                    <option value="Ministerial Memorandum">Ministerial Memorandum</option>
                    <option value="Community Briefing">Community Briefing</option>
                    <option value="Policy Position Paper">Policy Position Paper</option>
                  </optgroup>
                  <optgroup label="Research & Strategic Formats">
                    <option value="Policy Brief">Policy Brief</option>
                    <option value="Research Report">Research Report</option>
                    <option value="Project Report">Project Report</option>
                    <option value="Executive Brief">Executive Brief</option>
                    <option value="Executive Summary">Executive Summary</option>
                    <option value="Meeting Report">Meeting Report</option>
                    <option value="Progress Report">Progress Report</option>
                  </optgroup>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Strategic Pillar Alignment *
                </label>
                <select
                  value={strategicPillar}
                  onChange={(e) => setStrategicPillar(e.target.value as StrategicPillar)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 font-medium focus:outline-hidden focus:border-[#D49A3D]"
                >
                  {STRATEGIC_PILLARS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.displayName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Document Title */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Document Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Parliamentary Petition on Ring-Fencing Basic Education Capitation Grants"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#D49A3D]"
              />
            </div>

            {/* Advocacy-Specific Fields */}
            {isAdvocacy && (
              <div className="p-3 rounded-lg border border-amber-500/20 bg-amber-500/5 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
                  <Scale className="h-3.5 w-3.5" />
                  <span>Advocacy & Statutory Parameters</span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Primary Statutory or Policy Issue *
                  </label>
                  <input
                    type="text"
                    value={policyIssue}
                    onChange={(e) => setPolicyIssue(e.target.value)}
                    placeholder="e.g. Chronic delay in capitation grant transfers to basic schools"
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#D49A3D]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Target Authority / Stakeholder *
                    </label>
                    <input
                      type="text"
                      value={targetEntity}
                      onChange={(e) => setTargetEntity(e.target.value)}
                      placeholder="e.g. Parliamentary Select Committee on Education"
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#D49A3D]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Geographical & Jurisdictional Focus *
                    </label>
                    <input
                      type="text"
                      value={geographicalFocus}
                      onChange={(e) => setGeographicalFocus(e.target.value)}
                      placeholder="e.g. Western & Northern Regions, Ghana"
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#D49A3D]"
                    />
                  </div>
                </div>

                {/* Link to EAI Project */}
                {projects.length > 0 && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Link to EAI Project / Initiative (Optional)
                    </label>
                    <select
                      value={linkedProjectId}
                      onChange={(e) => setLinkedProjectId(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100"
                    >
                      <option value="">No Direct Project Link</option>
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title} {p.strategicPillar ? `(${p.strategicPillar})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            )}

            {/* Purpose & Audience */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Purpose & Institutional Mandate *
              </label>
              <textarea
                rows={2}
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="What formal oversight, administrative action, or community mobilization should this document achieve?"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#D49A3D]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Primary Audience
                </label>
                <input
                  type="text"
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  placeholder="e.g. Parliamentary Committee, GES"
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Target Length
                </label>
                <select
                  value={length}
                  onChange={(e) => setLength(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                >
                  <option value="Brief (1-2 pages)">Brief (1-2 pages)</option>
                  <option value="Standard (3-5 pages)">Standard (3-5 pages)</option>
                  <option value="Comprehensive (6-10 pages)">Comprehensive (6-10 pages)</option>
                  <option value="Monograph Dossier (10+ pages)">Monograph Dossier (10+ pages)</option>
                </select>
              </div>
            </div>

            {/* Key Points */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Key Evidentiary Points & Action Proposals
              </label>
              <textarea
                rows={3}
                value={keyPoints}
                onChange={(e) => setKeyPoints(e.target.value)}
                placeholder="1. Ground findings in baseline telemetry...&#10;2. Specific statutory prayers...&#10;3. Implementation timelines..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#D49A3D]"
              />
            </div>

            {/* Grounded Institutional Evidence Sources */}
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-[#D49A3D]" />
                  <span>Grounding Sources & Evidence Linking</span>
                </label>
                <span className="text-[10px] text-slate-400">
                  {selectedSourceDocs.length + selectedResearchIds.length + selectedKnowledgeIds.length + selectedDatasetIds.length > 0
                    ? `${selectedSourceDocs.length + selectedResearchIds.length + selectedKnowledgeIds.length + selectedDatasetIds.length} attached`
                    : 'Unlinked'}
                </span>
              </div>

              {/* Source Category Switcher */}
              <div className="grid grid-cols-5 gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-[10px]">
                <button
                  type="button"
                  onClick={() => setEvidenceSourceTab('evidence')}
                  className={`py-1 px-1 rounded font-medium truncate ${
                    evidenceSourceTab === 'evidence'
                      ? 'bg-white dark:bg-slate-700 text-[#0F2137] dark:text-slate-100 font-bold shadow-xs'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Evidence ({selectedEvidenceIds.length}/{evidenceItems.length})
                </button>
                <button
                  type="button"
                  onClick={() => setEvidenceSourceTab('docs')}
                  className={`py-1 px-1.5 rounded font-medium truncate ${
                    evidenceSourceTab === 'docs'
                      ? 'bg-white dark:bg-slate-700 text-[#0F2137] dark:text-slate-100 font-bold shadow-xs'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Docs ({selectedSourceDocs.length}/{documents.length})
                </button>
                <button
                  type="button"
                  onClick={() => setEvidenceSourceTab('research')}
                  className={`py-1 px-1.5 rounded font-medium truncate ${
                    evidenceSourceTab === 'research'
                      ? 'bg-white dark:bg-slate-700 text-[#0F2137] dark:text-slate-100 font-bold shadow-xs'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Dossiers ({selectedResearchIds.length}/{researchItems.length})
                </button>
                <button
                  type="button"
                  onClick={() => setEvidenceSourceTab('knowledge')}
                  className={`py-1 px-1.5 rounded font-medium truncate ${
                    evidenceSourceTab === 'knowledge'
                      ? 'bg-white dark:bg-slate-700 text-[#0F2137] dark:text-slate-100 font-bold shadow-xs'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Knowledge ({selectedKnowledgeIds.length}/{knowledgeItems.length})
                </button>
                <button
                  type="button"
                  onClick={() => setEvidenceSourceTab('datasets')}
                  className={`py-1 px-1.5 rounded font-medium truncate ${
                    evidenceSourceTab === 'datasets'
                      ? 'bg-white dark:bg-slate-700 text-[#0F2137] dark:text-slate-100 font-bold shadow-xs'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Data ({selectedDatasetIds.length}/{datasets.length})
                </button>
              </div>

              {/* Source Items Checklist */}
              <div className="space-y-1 max-h-36 overflow-y-auto p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-xs">
                {evidenceSourceTab === 'evidence' && (
                  evidenceItems.length === 0 ? (
                    <p className="text-[11px] text-slate-400 py-1">No evidence items in institutional repository.</p>
                  ) : (
                    evidenceItems.map((evi) => {
                      const isChecked = selectedEvidenceIds.includes(evi.id);
                      return (
                        <label
                          key={evi.id}
                          className="flex items-start gap-2 py-1 text-slate-700 dark:text-slate-300 cursor-pointer hover:text-[#0F2137] border-b border-slate-100 dark:border-slate-800/50 last:border-0"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleEvidenceItem(evi.id)}
                            className="mt-0.5 rounded text-[#0F2137] focus:ring-[#D49A3D]"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="truncate text-[11px] font-semibold text-slate-900 dark:text-white">
                                {evi.title}
                              </span>
                              <span
                                className={`text-[9px] px-1.5 py-0.2 rounded font-semibold ${
                                  evi.evidenceStatus === 'Verified'
                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                    : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                }`}
                              >
                                {evi.evidenceStatus}
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-500 truncate">
                              {evi.indicator}
                              {evi.value !== undefined ? `: ${evi.value} ${evi.unit || ''}` : ''} | Source: {evi.sourceTitle}
                            </p>
                          </div>
                        </label>
                      );
                    })
                  )
                )}
                {evidenceSourceTab === 'docs' && (
                  documents.length === 0 ? (
                    <p className="text-[11px] text-slate-400 py-1">No documents in institutional library.</p>
                  ) : (
                    documents.map((doc) => {
                      const isChecked = selectedSourceDocs.includes(doc.name);
                      return (
                        <label
                          key={doc.id}
                          className="flex items-center gap-2 py-0.5 text-slate-700 dark:text-slate-300 cursor-pointer hover:text-[#0F2137]"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSourceDoc(doc.name)}
                            className="rounded text-[#0F2137] focus:ring-[#D49A3D]"
                          />
                          <span className="truncate text-[11px]">{doc.name}</span>
                        </label>
                      );
                    })
                  )
                )}

                {evidenceSourceTab === 'research' && (
                  researchItems.length === 0 ? (
                    <p className="text-[11px] text-slate-400 py-1">No research dossiers registered.</p>
                  ) : (
                    researchItems.map((res) => {
                      const isChecked = selectedResearchIds.includes(res.id);
                      return (
                        <label
                          key={res.id}
                          className="flex items-center gap-2 py-0.5 text-slate-700 dark:text-slate-300 cursor-pointer hover:text-[#0F2137]"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleResearchDossier(res.id)}
                            className="rounded text-[#0F2137] focus:ring-[#D49A3D]"
                          />
                          <span className="truncate text-[11px] font-medium">{res.title}</span>
                          <span className="text-[9px] text-slate-400 shrink-0">[{res.status}]</span>
                        </label>
                      );
                    })
                  )
                )}

                {evidenceSourceTab === 'knowledge' && (
                  knowledgeItems.length === 0 ? (
                    <p className="text-[11px] text-slate-400 py-1">No knowledge items registered.</p>
                  ) : (
                    knowledgeItems.map((kn) => {
                      const isChecked = selectedKnowledgeIds.includes(kn.id);
                      return (
                        <label
                          key={kn.id}
                          className="flex items-center gap-2 py-0.5 text-slate-700 dark:text-slate-300 cursor-pointer hover:text-[#0F2137]"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleKnowledgeItem(kn.id)}
                            className="rounded text-[#0F2137] focus:ring-[#D49A3D]"
                          />
                          <span className="truncate text-[11px] font-medium">{kn.title}</span>
                          <span className="text-[9px] text-slate-400 shrink-0">[{kn.category}]</span>
                        </label>
                      );
                    })
                  )
                )}

                {evidenceSourceTab === 'datasets' && (
                  datasets.length === 0 ? (
                    <p className="text-[11px] text-slate-400 py-1">No datasets loaded in platform.</p>
                  ) : (
                    datasets.map((ds) => {
                      const isChecked = selectedDatasetIds.includes(ds.id);
                      return (
                        <label
                          key={ds.id}
                          className="flex items-center gap-2 py-0.5 text-slate-700 dark:text-slate-300 cursor-pointer hover:text-[#0F2137]"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleDataset(ds.id)}
                            className="rounded text-[#0F2137] focus:ring-[#D49A3D]"
                          />
                          <span className="truncate text-[11px] font-medium">{ds.name}</span>
                          <span className="text-[9px] text-slate-400 shrink-0">({ds.rowCount} rows)</span>
                        </label>
                      );
                    })
                  )
                )}
              </div>
            </div>

            {/* Institutional Position Status Controller */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                  <Award className="h-3.5 w-3.5 text-[#D49A3D]" />
                  <span>Institutional Position Status</span>
                </label>
                <span className="text-[10px] text-slate-400">
                  {canApprovePosition ? 'Authorized to approve' : 'Viewer mode'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleApproval('Draft / Working Document')}
                  className={`p-2 rounded-lg text-xs font-semibold border transition-all text-left ${
                    positionStatus === 'Draft / Working Document'
                      ? 'bg-amber-500/10 border-amber-500/40 text-amber-800 dark:text-amber-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <span className="block font-bold">Draft / Working</span>
                  <span className="text-[10px] font-normal opacity-80">Preliminary research</span>
                </button>

                <button
                  type="button"
                  disabled={!canApprovePosition}
                  onClick={() => handleToggleApproval('Approved Institutional Position')}
                  title={
                    canApprovePosition
                      ? 'Mark as official approved EAI policy'
                      : 'Requires Administrator or Researcher permissions'
                  }
                  className={`p-2 rounded-lg text-xs font-semibold border transition-all text-left disabled:opacity-50 ${
                    positionStatus === 'Approved Institutional Position'
                      ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-800 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <span className="block font-bold flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3" /> Approved Position
                  </span>
                  <span className="text-[10px] font-normal opacity-80">Official EAI stance</span>
                </button>
              </div>

              {positionStatus === 'Approved Institutional Position' && approvedBy && (
                <div className="p-2 rounded bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 text-[11px]">
                  <p className="font-semibold">Approved by: {approvedBy}</p>
                  {approvedAt && (
                    <p className="text-[10px] opacity-80">
                      Date: {new Date(approvedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  )}
                  {approvalNotes && <p className="text-[10px] italic mt-0.5">{approvalNotes}</p>}
                </div>
              )}
            </div>

            {/* AI Generation Action */}
            <button
              type="button"
              onClick={handleGenerateReport}
              disabled={isGenerating || !title.trim()}
              id="btn-generate-report"
              className="w-full py-3 rounded-xl bg-[#0F2137] hover:bg-[#1E293B] text-white text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <RotateCw className="h-4 w-4 animate-spin text-[#D49A3D]" />
                  <span>Drafting Institutional Document...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-[#D49A3D]" />
                  <span>Generate Complete {reportType}</span>
                </>
              )}
            </button>

            {/* Anti-Fabrication Notice */}
            <div className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-[11px] text-slate-500 dark:text-slate-400 leading-normal flex items-start gap-2">
              <ShieldCheck className="h-4 w-4 text-[#D49A3D] shrink-0 mt-0.5" />
              <span>
                <strong>EAI Anti-Fabrication Mandate:</strong> AI generation strictly avoids inventing statutes, unverified statistics, artificial legislative sections, or imaginary authors.
              </span>
            </div>
          </div>
        </div>

        {/* Right 7 Columns: Manuscript Viewer & Editor */}
        <div className="lg:col-span-7 flex flex-col space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex-1 flex flex-col shadow-xs">
            {/* Top Toolbar */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 flex-wrap gap-2 print:hidden">
              <div className="flex items-center gap-2">
                <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setActiveTab('editor')}
                    className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-all ${
                      activeTab === 'editor'
                        ? 'bg-white dark:bg-slate-700 text-[#0F2137] dark:text-slate-100 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <Edit3 className="h-3 w-3" /> Edit Manuscript
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('preview')}
                    className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-all ${
                      activeTab === 'preview'
                        ? 'bg-white dark:bg-slate-700 text-[#0F2137] dark:text-slate-100 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <Eye className="h-3 w-3" /> Formatted Preview
                  </button>
                </div>

                {saveNotice && (
                  <span className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Saved
                  </span>
                )}
                {copiedNotice && (
                  <span className="text-[11px] font-semibold text-[#D49A3D] flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Copied
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleGenerateReport}
                  disabled={isGenerating || !title}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  title="Regenerate from parameters"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={!content}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  title="Copy document text"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleExportMarkdown}
                  disabled={!content}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  title="Export Markdown file"
                >
                  <Download className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  disabled={!content}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  title="Print or Save to PDF"
                >
                  <Printer className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsPdfModalOpen(true)}
                  disabled={!content}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#D49A3D]/60 bg-amber-50/60 dark:bg-amber-950/30 text-[#0F2137] dark:text-[#D49A3D] hover:bg-amber-100/70 transition-colors text-xs font-semibold shadow-xs"
                  title="Export official EAI Vector PDF document"
                >
                  <FileText className="h-3.5 w-3.5 text-[#D49A3D]" />
                  <span>Vector PDF</span>
                </button>
              </div>
            </div>

            {/* Institutional Position Status Banner on Document */}
            <div className="my-3">
              {positionStatus === 'Approved Institutional Position' ? (
                <div className="p-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200 flex items-start justify-between gap-3 text-xs">
                  <div className="flex items-start gap-2">
                    <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold uppercase tracking-wider block text-[11px]">
                        Approved Institutional Position
                      </span>
                      <p className="text-[11px] opacity-90 mt-0.5">
                        Authorized as the official institutional stance of Educate Africa Institute (EAI).
                        {approvedBy && ` Validated by ${approvedBy}.`}
                      </p>
                    </div>
                  </div>
                  {canApprovePosition && (
                    <button
                      type="button"
                      onClick={() => handleToggleApproval('Draft / Working Document')}
                      className="text-[10px] underline text-emerald-700 dark:text-emerald-300 hover:text-emerald-900 print:hidden"
                    >
                      Revert to Draft
                    </button>
                  )}
                </div>
              ) : (
                <div className="p-3 rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-200 flex items-start justify-between gap-3 text-xs">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold uppercase tracking-wider block text-[11px]">
                        Draft / Working Document
                      </span>
                      <p className="text-[11px] opacity-90 mt-0.5">
                        Preliminary research findings under development. Does not yet represent an approved institutional position of EAI.
                      </p>
                    </div>
                  </div>
                  {canApprovePosition && (
                    <button
                      type="button"
                      onClick={() => handleToggleApproval('Approved Institutional Position')}
                      className="px-2 py-1 rounded bg-amber-600 text-white font-semibold text-[10px] hover:bg-amber-700 shrink-0 print:hidden"
                    >
                      Approve Position
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Content View: Editor or Formatted Preview */}
            <div className="flex-1 flex flex-col min-h-[520px]">
              {activeTab === 'editor' ? (
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="The structured report text will appear here. You can directly edit the Markdown at any time, or click 'Insert Structure Scaffold' to begin from an approved EAI outline..."
                  className="w-full flex-1 p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:border-[#D49A3D] resize-none"
                />
              ) : (
                <div className="w-full flex-1 p-6 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 overflow-y-auto max-h-[640px] text-slate-800 dark:text-slate-200 text-xs sm:text-sm font-serif leading-relaxed">
                  {content ? (
                    <div className="space-y-3 prose dark:prose-invert max-w-none">
                      {/* EAI Institutional Header & Strategic Pillar Classification */}
                      <div className="not-prose font-sans pb-4 mb-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div>
                          <div className="font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider text-[11px]">
                            Educate Africa Institute (EAI)
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {reportType} • {positionStatus}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] uppercase font-bold text-slate-400">Strategic Pillar:</span>
                          <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                            {strategicPillar}
                          </span>
                        </div>
                      </div>

                      {content.split('\n\n').map((block, idx) => {
                        if (block.startsWith('# ')) {
                          return (
                            <h1 key={idx} className="text-xl font-serif font-bold text-[#0F2137] dark:text-slate-100 border-b pb-2">
                              {block.replace('# ', '')}
                            </h1>
                          );
                        }
                        if (block.startsWith('## ')) {
                          return (
                            <h2 key={idx} className="text-lg font-serif font-bold text-[#0F2137] dark:text-slate-100 mt-4">
                              {block.replace('## ', '')}
                            </h2>
                          );
                        }
                        if (block.startsWith('### ')) {
                          return (
                            <h3 key={idx} className="text-sm font-sans font-bold uppercase tracking-wider text-[#D49A3D] mt-3">
                              {block.replace('### ', '')}
                            </h3>
                          );
                        }
                        if (block.startsWith('#### ')) {
                          return (
                            <h4 key={idx} className="text-xs font-sans font-semibold text-slate-700 dark:text-slate-300">
                              {block.replace('#### ', '')}
                            </h4>
                          );
                        }
                        if (block.startsWith('> ')) {
                          return (
                            <blockquote key={idx} className="border-l-4 border-[#D49A3D] pl-3 py-1 bg-amber-50/50 dark:bg-slate-800/50 italic text-xs">
                              {block.replace('> ', '')}
                            </blockquote>
                          );
                        }
                        if (block.startsWith('- ') || block.startsWith('* ')) {
                          return (
                            <ul key={idx} className="list-disc pl-5 space-y-1 text-xs">
                              {block.split('\n').map((item, itemIdx) => (
                                <li key={itemIdx}>{item.replace(/^[-*]\s+/, '')}</li>
                              ))}
                            </ul>
                          );
                        }
                        if (/^\d+\.\s/.test(block)) {
                          return (
                            <ol key={idx} className="list-decimal pl-5 space-y-1 text-xs">
                              {block.split('\n').map((item, itemIdx) => (
                                <li key={itemIdx}>{item.replace(/^\d+\.\s+/, '')}</li>
                              ))}
                            </ol>
                          );
                        }
                        return (
                          <p key={idx} className="text-xs leading-relaxed whitespace-pre-line">
                            {block}
                          </p>
                        );
                      })}

                      {/* Institutional Evidence & Grounding Provenance Footer */}
                      <div className="mt-8 pt-6 border-t-2 border-slate-200 dark:border-slate-700/80 font-sans space-y-3">
                        <div className="flex items-center gap-2">
                          <Layers className="h-4 w-4 text-[#D49A3D]" />
                          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
                            Institutional Evidence & Provenance Grounding
                          </h4>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 text-[11px]">
                          <div>
                            <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-0.5">
                              Associated EAI Project:
                            </span>
                            <span className="text-slate-600 dark:text-slate-400">
                              {linkedProjectId
                                ? projects.find((p) => p.id === linkedProjectId)?.title || linkedProjectId
                                : 'None (Self-standing submission)'}
                            </span>
                          </div>

                          <div>
                            <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-0.5">
                              Grounded Source Documents:
                            </span>
                            <span className="text-slate-600 dark:text-slate-400">
                              {selectedSourceDocs.length > 0
                                ? selectedSourceDocs.join(', ')
                                : 'None (Drafted from baseline parameters)'}
                            </span>
                          </div>

                          <div>
                            <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-0.5">
                              Connected Research Dossiers:
                            </span>
                            <span className="text-slate-600 dark:text-slate-400">
                              {selectedResearchIds.length > 0
                                ? selectedResearchIds
                                    .map((id) => researchItems.find((r) => r.id === id)?.title || id)
                                    .join('; ')
                                : 'None linked'}
                            </span>
                          </div>

                          <div>
                            <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-0.5">
                              Empirical Datasets & Telemetry:
                            </span>
                            <span className="text-slate-600 dark:text-slate-400">
                              {selectedDatasetIds.length > 0
                                ? selectedDatasetIds
                                    .map((id) => datasets.find((d) => d.id === id)?.name || id)
                                    .join('; ')
                                : 'None linked'}
                            </span>
                          </div>

                          {selectedEvidenceIds.length > 0 && (
                            <div className="sm:col-span-2 pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
                              <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-0.5">
                                Attached Institutional Evidence Records ({selectedEvidenceIds.length}):
                              </span>
                              <div className="flex flex-wrap gap-1.5 mt-1">
                                {selectedEvidenceIds.map((id) => {
                                  const evi = evidenceItems.find((e) => e.id === id);
                                  return (
                                    <span
                                      key={id}
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                                    >
                                      <ShieldCheck className="w-3 h-3 text-emerald-600" />
                                      {evi ? `${evi.title} (${evi.evidenceStatus})` : id}
                                    </span>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-16 text-slate-400">
                      <BookOpen className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="font-sans text-xs">No content drafted yet.</p>
                      <p className="font-sans text-[11px] opacity-75 mt-1">
                        Use "Insert Structure Scaffold" or "Generate Complete {reportType}" to begin.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Document Footer Metrics */}
            <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400 flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <span>Length: {content ? content.split(/\s+/).filter(Boolean).length : 0} words</span>
                <span>•</span>
                <span>Type: {reportType}</span>
                <span>•</span>
                <span>Pillar: {strategicPillar}</span>
              </div>
              <div className="flex items-center gap-2">
                <span>Author: {currentUser.name}</span>
                {currentUser.role && (
                  <span className="px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-[10px] uppercase font-mono">
                    {currentUser.role}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Official EAI Vector PDF Export Modal */}
      <InstitutionalPdfExportModal
        isOpen={isPdfModalOpen}
        onClose={() => setIsPdfModalOpen(false)}
        initialDocument={pdfDocumentData}
      />
    </div>
  );
};
