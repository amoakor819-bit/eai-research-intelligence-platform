import React, { useState, useMemo } from 'react';
import {
  PolicyMonitoringItem,
  PolicyMonitoringBrief,
  InstitutionalIssue,
  ResearchItem,
  EvidenceItem,
  ProjectItem,
  ReportItem,
  KnowledgeItem,
  DocumentItem,
  DatasetItem,
  UserProfile,
  StrategicPillar,
} from '../types';
import {
  comparePolicyObservations,
  evaluatePolicyMonitoringSignals,
  computePolicyMonitoringDashboardStats,
  buildGroundingContextForPolicyMonitoring,
} from '../services/policyMonitoringAnalysis';
import { requestResearchIntelligence } from '../services/ai';
import {
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Link2,
  Unlink,
  ArrowUpRight,
  GitCompare,
  BarChart3,
  Clock,
  FileText,
  Microscope,
  FolderKanban,
  BookOpen,
  Database,
  Scale,
  Save,
  Copy,
  Download,
  Info,
  HelpCircle,
} from 'lucide-react';

const PILLAR_COLORS: Record<string, string> = {
  Education: '#2563EB',
  'Social Equality & Justice': '#059669',
  'Policy Reform & Advocacy': '#D97706',
  'AI & Emerging Technology': '#7C3AED',
};

const PRIORITY_COLORS: Record<string, string> = {
  Critical: '#E11D48',
  High: '#F59E0B',
  Medium: '#3B82F6',
  Low: '#64748B',
};

interface DossierIntelligenceProps {
  activeItem: PolicyMonitoringItem;
  allPolicyItems: PolicyMonitoringItem[];
  currentUser: UserProfile;
  evidenceItems: EvidenceItem[];
  researchItems: ResearchItem[];
  institutionalIssues: InstitutionalIssue[];
  projects: ProjectItem[];
  reports: ReportItem[];
  knowledgeItems: KnowledgeItem[];
  documents: DocumentItem[];
  datasets: DatasetItem[];
  onLinkEntity: (
    policyId: string,
    entityType:
      | 'issue'
      | 'research'
      | 'evidence'
      | 'project'
      | 'report'
      | 'knowledge'
      | 'document'
      | 'dataset',
    entityId: string
  ) => Promise<void>;
  onUnlinkEntity: (
    policyId: string,
    entityType:
      | 'issue'
      | 'research'
      | 'evidence'
      | 'project'
      | 'report'
      | 'knowledge'
      | 'document'
      | 'dataset',
    entityId: string
  ) => Promise<void>;
  onSaveBrief: (policyId: string, brief: PolicyMonitoringBrief) => Promise<void>;
  onDrillDownIssue?: (id: string) => void;
  onDrillDownResearch?: (id: string) => void;
  onDrillDownProject?: (id: string) => void;
  onDrillDownReport?: (id: string) => void;
  onDrillDownKnowledge?: (id: string) => void;
  onDrillDownDoc?: (id: string) => void;
  onDrillDownDataset?: (id: string) => void;
}

export const PolicyMonitoringDossierIntelligence: React.FC<DossierIntelligenceProps> = ({
  activeItem,
  allPolicyItems,
  currentUser,
  evidenceItems,
  researchItems,
  institutionalIssues,
  projects,
  reports,
  knowledgeItems,
  documents,
  datasets,
  onLinkEntity,
  onUnlinkEntity,
  onSaveBrief,
  onDrillDownIssue,
  onDrillDownResearch,
  onDrillDownProject,
  onDrillDownReport,
  onDrillDownKnowledge,
  onDrillDownDoc,
  onDrillDownDataset,
}) => {
  const canManageLinksAndAi =
    currentUser.role === 'administrator' ||
    currentUser.role === 'supervisor' ||
    currentUser.role === 'researcher';

  // Linked entities resolved
  const linkedEvidence = useMemo(
    () => evidenceItems.filter((e) => (activeItem.relatedEvidenceIds || []).includes(e.id)),
    [evidenceItems, activeItem.relatedEvidenceIds]
  );
  const linkedResearch = useMemo(
    () => researchItems.filter((r) => (activeItem.relatedResearchIds || []).includes(r.id)),
    [researchItems, activeItem.relatedResearchIds]
  );
  const linkedIssues = useMemo(
    () => institutionalIssues.filter((i) => (activeItem.relatedIssueIds || []).includes(i.id)),
    [institutionalIssues, activeItem.relatedIssueIds]
  );
  const linkedProjects = useMemo(
    () => projects.filter((p) => (activeItem.relatedProjectIds || []).includes(p.id)),
    [projects, activeItem.relatedProjectIds]
  );
  const linkedReports = useMemo(
    () => reports.filter((r) => (activeItem.relatedReportIds || []).includes(r.id)),
    [reports, activeItem.relatedReportIds]
  );
  const linkedKnowledge = useMemo(
    () => knowledgeItems.filter((k) => (activeItem.relatedKnowledgeIds || []).includes(k.id)),
    [knowledgeItems, activeItem.relatedKnowledgeIds]
  );
  const linkedDocuments = useMemo(
    () => documents.filter((d) => (activeItem.relatedDocumentIds || []).includes(d.id)),
    [documents, activeItem.relatedDocumentIds]
  );
  const linkedDatasets = useMemo(
    () => datasets.filter((ds) => (activeItem.relatedDatasetIds || []).includes(ds.id)),
    [datasets, activeItem.relatedDatasetIds]
  );

  // Previous observation selection for deterministic diff
  const [compareTargetId, setCompareTargetId] = useState<string>(
    activeItem.previousObservationId || ''
  );

  const comparedObservation = useMemo(() => {
    const targetId = compareTargetId || activeItem.previousObservationId;
    if (!targetId) return null;
    return allPolicyItems.find((p) => p.id === targetId) || null;
  }, [allPolicyItems, compareTargetId, activeItem.previousObservationId]);

  const signalReport = useMemo(
    () =>
      evaluatePolicyMonitoringSignals(
        activeItem,
        linkedEvidence,
        linkedResearch,
        comparedObservation
      ),
    [activeItem, linkedEvidence, linkedResearch, comparedObservation]
  );

  const changeAnalysis = useMemo(
    () => comparePolicyObservations(activeItem, comparedObservation),
    [activeItem, comparedObservation]
  );

  // Entity linking state
  const [linkEntityType, setLinkEntityType] = useState<
    | 'evidence'
    | 'research'
    | 'issue'
    | 'project'
    | 'report'
    | 'knowledge'
    | 'document'
    | 'dataset'
  >('evidence');
  const [selectedEntityIdToLink, setSelectedEntityIdToLink] = useState<string>('');
  const [isLinking, setIsLinking] = useState(false);

  // AI Brief & Summary state
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiMode, setAiMode] = useState<'brief' | 'summary'>('brief');
  const [generatedBriefContent, setGeneratedBriefContent] = useState<string>(
    activeItem.latestMonitoringBrief?.contentMarkdown || ''
  );
  const [generatedEngine, setGeneratedEngine] = useState<string>(
    activeItem.latestMonitoringBrief?.sourceEngine || 'gemini-2.5-flash'
  );
  const [saveNotice, setSaveNotice] = useState(false);

  React.useEffect(() => {
    setGeneratedBriefContent(activeItem.latestMonitoringBrief?.contentMarkdown || '');
    setGeneratedEngine(activeItem.latestMonitoringBrief?.sourceEngine || 'gemini-2.5-flash');
    setCompareTargetId(activeItem.previousObservationId || '');
  }, [activeItem.id, activeItem.latestMonitoringBrief, activeItem.previousObservationId]);

  // Available candidates to link
  const linkableCandidates = useMemo(() => {
    switch (linkEntityType) {
      case 'evidence':
        return evidenceItems
          .filter((e) => !(activeItem.relatedEvidenceIds || []).includes(e.id))
          .map((e) => ({ id: e.id, label: `[${e.evidenceStatus}] ${e.title}` }));
      case 'research':
        return researchItems
          .filter((r) => !(activeItem.relatedResearchIds || []).includes(r.id))
          .map((r) => ({ id: r.id, label: `[${r.strategicPillar || 'Research'}] ${r.title}` }));
      case 'issue':
        return institutionalIssues
          .filter((i) => !(activeItem.relatedIssueIds || []).includes(i.id))
          .map((i) => ({ id: i.id, label: `[${i.status}] ${i.title}` }));
      case 'project':
        return projects
          .filter((p) => !(activeItem.relatedProjectIds || []).includes(p.id))
          .map((p) => ({ id: p.id, label: `[${p.status}] ${p.name}` }));
      case 'report':
        return reports
          .filter((r) => !(activeItem.relatedReportIds || []).includes(r.id))
          .map((r) => ({ id: r.id, label: `[${r.status}] ${r.title}` }));
      case 'knowledge':
        return knowledgeItems
          .filter((k) => !(activeItem.relatedKnowledgeIds || []).includes(k.id))
          .map((k) => ({ id: k.id, label: `[${k.category}] ${k.title}` }));
      case 'document':
        return documents
          .filter((d) => !(activeItem.relatedDocumentIds || []).includes(d.id))
          .map((d) => ({ id: d.id, label: `[${d.category}] ${d.name}` }));
      case 'dataset':
        return datasets
          .filter((ds) => !(activeItem.relatedDatasetIds || []).includes(ds.id))
          .map((ds) => ({ id: ds.id, label: `[${ds.category}] ${ds.name}` }));
      default:
        return [];
    }
  }, [
    linkEntityType,
    activeItem,
    evidenceItems,
    researchItems,
    institutionalIssues,
    projects,
    reports,
    knowledgeItems,
    documents,
    datasets,
  ]);

  const handleLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEntityIdToLink) return;
    setIsLinking(true);
    try {
      await onLinkEntity(activeItem.id, linkEntityType, selectedEntityIdToLink);
      setSelectedEntityIdToLink('');
    } finally {
      setIsLinking(false);
    }
  };

  const handleGenerateAi = async (mode: 'brief' | 'summary') => {
    if (!canManageLinksAndAi) return;
    setAiMode(mode);
    setIsGeneratingAi(true);
    try {
      const payload = buildGroundingContextForPolicyMonitoring(
        activeItem,
        comparedObservation,
        linkedEvidence,
        linkedResearch,
        linkedIssues,
        linkedProjects,
        linkedReports,
        linkedKnowledge,
        linkedDocuments,
        linkedDatasets
      );

      const action = mode === 'brief' ? 'policy-monitoring-brief' : 'policy-monitoring-summary';
      const response = await requestResearchIntelligence(
        action,
        {
          ...payload,
          title: activeItem.title,
          topic: activeItem.policyArea,
          geographicalFocus: activeItem.geographicScope,
          targetPopulation: activeItem.affectedPopulation,
        },
        mode === 'brief'
          ? `Generate a 10-section grounded Policy Monitoring Brief for ${activeItem.title}`
          : `Generate a concise grounded Policy Monitoring Summary for ${activeItem.title}`
      );

      if (response.result) {
        setGeneratedBriefContent(response.result);
        setGeneratedEngine(response.source || 'gemini-3.8-flash');
      }
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handlePersistBrief = async () => {
    if (!generatedBriefContent.trim() || !canManageLinksAndAi) return;
    const provenanceRegister: PolicyMonitoringBrief['provenanceRegister'] = [
      {
        type: 'PolicyObservation',
        id: activeItem.id,
        title: activeItem.title,
        status: activeItem.status,
      },
      ...linkedEvidence.map((e) => ({
        type: 'Evidence' as const,
        id: e.id,
        title: e.title,
        status: e.evidenceStatus,
      })),
      ...linkedResearch.map((r) => ({
        type: 'Research' as const,
        id: r.id,
        title: r.title,
        status: r.status,
      })),
      ...linkedIssues.map((i) => ({
        type: 'Issue' as const,
        id: i.id,
        title: i.title,
        status: i.status,
      })),
      ...linkedProjects.map((p) => ({
        type: 'Project' as const,
        id: p.id,
        title: p.name,
        status: p.status,
      })),
      ...linkedReports.map((rp) => ({
        type: 'Report' as const,
        id: rp.id,
        title: rp.title,
        status: rp.status,
      })),
      ...linkedKnowledge.map((k) => ({
        type: 'Knowledge' as const,
        id: k.id,
        title: k.title,
        status: k.code,
      })),
      ...linkedDocuments.map((d) => ({
        type: 'Document' as const,
        id: d.id,
        title: d.name,
        status: d.type,
      })),
      ...linkedDatasets.map((ds) => ({
        type: 'Dataset' as const,
        id: ds.id,
        title: ds.name,
        status: `${ds.rowCount} rows`,
      })),
    ];

    const briefObj: PolicyMonitoringBrief = {
      id: `pmb-${Date.now()}`,
      policyId: activeItem.id,
      policyTitle: activeItem.title,
      strategicPillar: activeItem.strategicPillar,
      policyArea: activeItem.policyArea,
      generatedAt: new Date().toISOString(),
      generatedBy: currentUser.name,
      sourceEngine: generatedEngine,
      contentMarkdown: generatedBriefContent,
      provenanceRegister,
    };
    await onSaveBrief(activeItem.id, briefObj);
    setSaveNotice(true);
    setTimeout(() => setSaveNotice(false), 3000);
  };

  const totalLinkedCount =
    linkedEvidence.length +
    linkedResearch.length +
    linkedIssues.length +
    linkedProjects.length +
    linkedReports.length +
    linkedKnowledge.length +
    linkedDocuments.length +
    linkedDatasets.length;

  return (
    <div className="space-y-6 pt-4 border-t border-slate-200 dark:border-slate-800">
      {/* 1. Deterministic Monitoring Signals Panel */}
      <div className="space-y-2.5" id="policy-monitoring-signals-panel">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <ShieldAlert className="h-3.5 w-3.5 text-[#D49A3D]" />
            <span>Deterministic Monitoring & Readiness Signals</span>
          </h3>
          <span className="text-[11px] font-mono text-slate-400">
            Verified Evidence: {signalReport.evidenceMaturity.verifiedCount} • Total Linked:{' '}
            {signalReport.evidenceMaturity.totalCount}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {/* Evidence Gap Signal */}
          <div
            className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
              signalReport.evidenceGap.triggered
                ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/70 text-amber-900 dark:text-amber-200'
                : 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200'
            }`}
          >
            {signalReport.evidenceGap.triggered ? (
              <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
            )}
            <div>
              <div className="font-bold">{signalReport.evidenceGap.label}</div>
              <p className="text-[11px] opacity-90 mt-0.5">
                {signalReport.evidenceGap.reasons[0]}
              </p>
            </div>
          </div>

          {/* Research Gap Signal */}
          <div
            className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
              signalReport.researchGap.triggered
                ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/70 text-amber-900 dark:text-amber-200'
                : 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200'
            }`}
          >
            {signalReport.researchGap.triggered ? (
              <HelpCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
            )}
            <div>
              <div className="font-bold">{signalReport.researchGap.label}</div>
              <p className="text-[11px] opacity-90 mt-0.5">
                {signalReport.researchGap.reasons[0]}
              </p>
            </div>
          </div>

          {/* Implementation Uncertainty Signal */}
          <div
            className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
              signalReport.implementationUncertainty.triggered
                ? 'bg-slate-100 dark:bg-slate-800/70 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                : 'bg-blue-50/60 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800/60 text-blue-900 dark:text-blue-200'
            }`}
          >
            <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">{signalReport.implementationUncertainty.label}</div>
              <p className="text-[11px] opacity-90 mt-0.5">
                {signalReport.implementationUncertainty.reasons[0]}
              </p>
            </div>
          </div>

          {/* Escalation Signal */}
          <div
            className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
              signalReport.escalationSignal.triggered
                ? 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/70 text-rose-900 dark:text-rose-200'
                : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            <ShieldAlert
              className={`h-4 w-4 shrink-0 mt-0.5 ${
                signalReport.escalationSignal.triggered ? 'text-rose-600' : 'text-slate-400'
              }`}
            />
            <div>
              <div className="font-bold">{signalReport.escalationSignal.label}</div>
              <p className="text-[11px] opacity-90 mt-0.5">
                {signalReport.escalationSignal.reasons[0]}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Deterministic Policy Change Analysis */}
      <div
        className="bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3"
        id="policy-change-analysis-panel"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
            <GitCompare className="h-4 w-4 text-[#D49A3D]" />
            <span>Deterministic Policy Change Analysis</span>
          </h3>

          <div className="flex items-center gap-2">
            <label className="text-[11px] text-slate-500">Compare against observation:</label>
            <select
              value={compareTargetId}
              onChange={(e) => setCompareTargetId(e.target.value)}
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-200"
            >
              <option value="">Baseline (Initial Registration)</option>
              {allPolicyItems
                .filter((p) => p.id !== activeItem.id)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title.slice(0, 42)} ({p.status})
                  </option>
                ))}
            </select>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-2 text-xs">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {changeAnalysis.hasChange
                ? `${changeAnalysis.changedFields.length} field(s) changed across ${changeAnalysis.changeCategories.join(', ') || 'policy parameters'}`
                : 'No field changes detected relative to selected baseline.'}
            </span>
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
              Confidence: {changeAnalysis.confidence}
            </span>
          </div>

          {changeAnalysis.changedFields.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap pt-1">
              <span className="text-[10px] font-mono text-slate-400">Changed Fields:</span>
              {changeAnalysis.changedFields.map((field) => (
                <span
                  key={field}
                  className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                >
                  {field}
                </span>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-2">
            <div>
              <span className="text-[10px] font-mono uppercase text-slate-400 block mb-1">
                New & Changed Information
              </span>
              <ul className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300 list-disc list-inside">
                {changeAnalysis.changedInformation.slice(0, 3).map((info, idx) => (
                  <li key={idx}>{info}</li>
                ))}
                {changeAnalysis.newInformation.slice(0, 2).map((info, idx) => (
                  <li key={`new-${idx}`}>{info}</li>
                ))}
              </ul>
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase text-slate-400 block mb-1">
                Unresolved / Missing Information
              </span>
              <ul className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300 list-disc list-inside">
                {changeAnalysis.unresolvedInformation.length === 0 ? (
                  <li>All core tracking fields populated.</li>
                ) : (
                  changeAnalysis.unresolvedInformation.slice(0, 3).map((unres, idx) => (
                    <li key={`unres-${idx}`}>{unres}</li>
                  ))
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Cross-Entity Institutional Relationships */}
      <div className="space-y-3" id="policy-relationships-panel">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Link2 className="h-3.5 w-3.5 text-[#D49A3D]" />
            <span>Linked Institutional Records & Provenance Chain</span>
          </h3>
          <span className="text-[11px] text-slate-400">
            {totalLinkedCount} connected records across EAI workspaces
          </span>
        </div>

        {canManageLinksAndAi && (
          <form
            onSubmit={handleLinkSubmit}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800"
          >
            <select
              value={linkEntityType}
              onChange={(e) => {
                setLinkEntityType(e.target.value as typeof linkEntityType);
                setSelectedEntityIdToLink('');
              }}
              aria-label="Entity Type to Link"
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-200"
            >
              <option value="evidence">Evidence Record</option>
              <option value="research">Research Dossier</option>
              <option value="issue">Institutional Issue</option>
              <option value="project">Advocacy / Field Project</option>
              <option value="report">Institutional Report</option>
              <option value="knowledge">Knowledge / Policy Brief</option>
              <option value="document">Source Document</option>
              <option value="dataset">Dataset</option>
            </select>

            <select
              value={selectedEntityIdToLink}
              onChange={(e) => setSelectedEntityIdToLink(e.target.value)}
              aria-label="Select Record to Link"
              className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-200"
            >
              <option value="">
                {linkableCandidates.length === 0
                  ? `No unlinked ${linkEntityType} records available`
                  : `Select ${linkEntityType} record to link...`}
              </option>
              {linkableCandidates.map((cand) => (
                <option key={cand.id} value={cand.id}>
                  {cand.label}
                </option>
              ))}
            </select>

            <button
              type="submit"
              disabled={!selectedEntityIdToLink || isLinking}
              className="px-3 py-1.5 rounded-lg bg-[#0F2137] hover:bg-[#1E293B] text-white text-xs font-semibold disabled:opacity-40 flex items-center justify-center gap-1.5 shrink-0"
            >
              <Link2 className="h-3.5 w-3.5 text-[#D49A3D]" />
              <span>Link Record</span>
            </button>
          </form>
        )}

        {/* Linked Records Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {linkedEvidence.map((ev) => (
            <div
              key={ev.id}
              className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 flex items-center justify-between gap-2 text-xs"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.2 rounded font-semibold ${
                      ev.evidenceStatus === 'Verified'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                    }`}
                  >
                    Evidence • {ev.evidenceStatus}
                  </span>
                </div>
                <p className="font-semibold text-slate-800 dark:text-slate-200 truncate mt-0.5">
                  {ev.title}
                </p>
              </div>
              {canManageLinksAndAi && (
                <button
                  type="button"
                  onClick={() => onUnlinkEntity(activeItem.id, 'evidence', ev.id)}
                  className="text-slate-400 hover:text-rose-500 p-1"
                  title="Unlink Evidence"
                >
                  <Unlink className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}

          {linkedResearch.map((res) => (
            <div
              key={res.id}
              className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 flex items-center justify-between gap-2 text-xs"
            >
              <div className="min-w-0">
                <span className="text-[10px] font-mono text-blue-600 dark:text-blue-400 flex items-center gap-1">
                  <Microscope className="h-3 w-3" /> Research Dossier
                </span>
                <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                  {res.title}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {onDrillDownResearch && (
                  <button
                    type="button"
                    onClick={() => onDrillDownResearch(res.id)}
                    className="p-1 text-slate-500 hover:text-[#D49A3D]"
                    title="Open in Research Workspace"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                )}
                {canManageLinksAndAi && (
                  <button
                    type="button"
                    onClick={() => onUnlinkEntity(activeItem.id, 'research', res.id)}
                    className="text-slate-400 hover:text-rose-500 p-1"
                    title="Unlink Research"
                  >
                    <Unlink className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}

          {linkedIssues.map((iss) => (
            <div
              key={iss.id}
              className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 flex items-center justify-between gap-2 text-xs"
            >
              <div className="min-w-0">
                <span className="text-[10px] font-mono text-rose-600 dark:text-rose-400">
                  Institutional Issue • {iss.status}
                </span>
                <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                  {iss.title}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {onDrillDownIssue && (
                  <button
                    type="button"
                    onClick={() => onDrillDownIssue(iss.id)}
                    className="p-1 text-slate-500 hover:text-[#D49A3D]"
                    title="Inspect Issue"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                )}
                {canManageLinksAndAi && (
                  <button
                    type="button"
                    onClick={() => onUnlinkEntity(activeItem.id, 'issue', iss.id)}
                    className="text-slate-400 hover:text-rose-500 p-1"
                  >
                    <Unlink className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}

          {linkedProjects.map((proj) => (
            <div
              key={proj.id}
              className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 flex items-center justify-between gap-2 text-xs"
            >
              <div className="min-w-0">
                <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 flex items-center gap-1">
                  <FolderKanban className="h-3 w-3" /> Project • {proj.status}
                </span>
                <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                  {proj.name}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {onDrillDownProject && (
                  <button
                    type="button"
                    onClick={() => onDrillDownProject(proj.id)}
                    className="p-1 text-slate-500 hover:text-[#D49A3D]"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                )}
                {canManageLinksAndAi && (
                  <button
                    type="button"
                    onClick={() => onUnlinkEntity(activeItem.id, 'project', proj.id)}
                    className="text-slate-400 hover:text-rose-500 p-1"
                  >
                    <Unlink className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}

          {linkedReports.map((rep) => (
            <div
              key={rep.id}
              className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 flex items-center justify-between gap-2 text-xs"
            >
              <div className="min-w-0">
                <span className="text-[10px] font-mono text-purple-600 dark:text-purple-400">
                  Report • {rep.status}
                </span>
                <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                  {rep.title}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {onDrillDownReport && (
                  <button
                    type="button"
                    onClick={() => onDrillDownReport(rep.id)}
                    className="p-1 text-slate-500 hover:text-[#D49A3D]"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                )}
                {canManageLinksAndAi && (
                  <button
                    type="button"
                    onClick={() => onUnlinkEntity(activeItem.id, 'report', rep.id)}
                    className="text-slate-400 hover:text-rose-500 p-1"
                  >
                    <Unlink className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}

          {linkedKnowledge.map((kn) => (
            <div
              key={kn.id}
              className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 flex items-center justify-between gap-2 text-xs"
            >
              <div className="min-w-0">
                <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <BookOpen className="h-3 w-3" /> Knowledge • {kn.category}
                </span>
                <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                  {kn.title}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {onDrillDownKnowledge && (
                  <button
                    type="button"
                    onClick={() => onDrillDownKnowledge(kn.id)}
                    className="p-1 text-slate-500 hover:text-[#D49A3D]"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                )}
                {canManageLinksAndAi && (
                  <button
                    type="button"
                    onClick={() => onUnlinkEntity(activeItem.id, 'knowledge', kn.id)}
                    className="text-slate-400 hover:text-rose-500 p-1"
                  >
                    <Unlink className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}

          {linkedDocuments.map((doc) => (
            <div
              key={doc.id}
              className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 flex items-center justify-between gap-2 text-xs"
            >
              <div className="min-w-0">
                <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1">
                  <FileText className="h-3 w-3" /> Document • {doc.category}
                </span>
                <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                  {doc.name}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {onDrillDownDoc && (
                  <button
                    type="button"
                    onClick={() => onDrillDownDoc(doc.id)}
                    className="p-1 text-slate-500 hover:text-[#D49A3D]"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                )}
                {canManageLinksAndAi && (
                  <button
                    type="button"
                    onClick={() => onUnlinkEntity(activeItem.id, 'document', doc.id)}
                    className="text-slate-400 hover:text-rose-500 p-1"
                  >
                    <Unlink className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}

          {linkedDatasets.map((ds) => (
            <div
              key={ds.id}
              className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 flex items-center justify-between gap-2 text-xs"
            >
              <div className="min-w-0">
                <span className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                  <Database className="h-3 w-3" /> Dataset • {ds.rowCount} rows
                </span>
                <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                  {ds.name}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {onDrillDownDataset && (
                  <button
                    type="button"
                    onClick={() => onDrillDownDataset(ds.id)}
                    className="p-1 text-slate-500 hover:text-[#D49A3D]"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                )}
                {canManageLinksAndAi && (
                  <button
                    type="button"
                    onClick={() => onUnlinkEntity(activeItem.id, 'dataset', ds.id)}
                    className="text-slate-400 hover:text-rose-500 p-1"
                  >
                    <Unlink className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Grounded AI Policy Monitoring Brief & Summary Studio */}
      <div
        className="bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-4"
        id="policy-ai-brief-studio"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-[#D49A3D]" />
              <span>Grounded AI Policy Monitoring Intelligence</span>
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Separates FACT, ANALYSIS, UNCERTAINTY, and DRAFT MONITORING OPTIONS strictly from live Firestore records.
            </p>
          </div>

          {canManageLinksAndAi ? (
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                disabled={isGeneratingAi}
                onClick={() => handleGenerateAi('summary')}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-50"
              >
                {isGeneratingAi && aiMode === 'summary' ? 'Synthesizing...' : 'Executive Summary'}
              </button>
              <button
                type="button"
                disabled={isGeneratingAi}
                onClick={() => handleGenerateAi('brief')}
                id="btn-generate-policy-brief"
                className="px-3.5 py-1.5 rounded-lg bg-[#0F2137] hover:bg-[#1E293B] text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#D49A3D]" />
                <span>
                  {isGeneratingAi && aiMode === 'brief'
                    ? 'Generating 10-Section Brief...'
                    : 'Generate Policy Monitoring Brief'}
                </span>
              </button>
            </div>
          ) : (
            <span className="text-[11px] font-mono text-slate-400">
              Read-Only Access (Researchers/Supervisors/Admins generate briefs)
            </span>
          )}
        </div>

        {generatedBriefContent ? (
          <div className="space-y-3">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 max-h-96 overflow-y-auto">
              <pre className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap font-sans leading-relaxed">
                {generatedBriefContent}
              </pre>
            </div>

            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-[10px] font-mono text-slate-400">
                Engine: {generatedEngine} • Draft Monitoring Options Only (Not Official EAI Position)
              </span>

              <div className="flex items-center gap-2">
                {saveNotice && (
                  <span className="text-xs font-semibold text-emerald-600">
                    Saved to live Firestore!
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => navigator.clipboard.writeText(generatedBriefContent)}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium flex items-center gap-1 text-slate-600 dark:text-slate-300"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const blob = new Blob([generatedBriefContent], {
                      type: 'text/markdown;charset=utf-8',
                    });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `EAI-Policy-Monitoring-Brief-${activeItem.id}.md`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium flex items-center gap-1 text-slate-600 dark:text-slate-300"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export .MD</span>
                </button>
                {canManageLinksAndAi && (
                  <button
                    type="button"
                    onClick={handlePersistBrief}
                    className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Save Brief to Record</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-6 text-xs text-slate-500">
            No AI Policy Monitoring Brief generated yet for this record. Click{' '}
            <strong>Generate Policy Monitoring Brief</strong> to synthesize a 10-section grounded brief.
          </div>
        )}
      </div>
    </div>
  );
};

interface AnalyticsViewProps {
  policyMonitoringItems: PolicyMonitoringItem[];
  evidenceItems: EvidenceItem[];
  researchItems: ResearchItem[];
  institutionalIssues: InstitutionalIssue[];
  projects: ProjectItem[];
  reports: ReportItem[];
  onSelectPolicyItem: (id: string) => void;
}

export const PolicyMonitoringAnalyticsView: React.FC<AnalyticsViewProps> = ({
  policyMonitoringItems,
  evidenceItems,
  researchItems,
  onSelectPolicyItem,
}) => {
  const stats = useMemo(
    () =>
      computePolicyMonitoringDashboardStats(
        policyMonitoringItems,
        evidenceItems,
        researchItems
      ),
    [policyMonitoringItems, evidenceItems, researchItems]
  );

  const pillarList: StrategicPillar[] = [
    'Education',
    'Social Equality & Justice',
    'Policy Reform & Advocacy',
    'AI & Emerging Technology',
  ];

  const evidenceCoverageRate =
    stats.activity.total > 0
      ? Math.round((stats.evidence.recordsWithEvidence / stats.activity.total) * 100)
      : 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-200" id="policy-monitoring-analytics-view">
      {/* Top Analytical Readiness Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <span className="text-[11px] font-mono uppercase text-slate-400">
            Evidence Coverage Rate
          </span>
          <p className="text-2xl font-serif font-bold text-emerald-600 mt-1">
            {evidenceCoverageRate}%
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {stats.evidence.recordsWithEvidence} of {stats.activity.total} policies linked to evidence ({stats.evidence.verifiedEvidenceRelationships} Verified links)
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <span className="text-[11px] font-mono uppercase text-slate-400">
            Evidence Gaps Flagged
          </span>
          <p className="text-2xl font-serif font-bold text-amber-600 mt-1">
            {stats.evidence.evidenceGapsCount}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Policies requiring primary empirical verification
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <span className="text-[11px] font-mono uppercase text-slate-400">
            Research Gaps Flagged
          </span>
          <p className="text-2xl font-serif font-bold text-blue-600 mt-1">
            {stats.research.researchGapSignalsCount}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {stats.research.recordsLinkedToResearch} linked • {stats.research.recordsWithoutResearch} without research
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <span className="text-[11px] font-mono uppercase text-slate-400">
            Critical & Escalated
          </span>
          <p className="text-2xl font-serif font-bold text-rose-600 mt-1">
            {stats.activity.Escalated + stats.priority.Critical}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {stats.activity.Escalated} Escalated • {stats.priority.Critical} Critical priority
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pillar Distribution Chart */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <BarChart3 className="h-4 w-4 text-[#D49A3D]" />
              <span>Policy Monitoring by Strategic Pillar</span>
            </h3>
            <span className="text-[11px] font-mono text-slate-400">4 Canonical NGO Pillars</span>
          </div>
          <div className="space-y-3.5 pt-1">
            {pillarList.map((pillar) => {
              const count = stats.pillars[pillar] || 0;
              const maxCount = Math.max(...(Object.values(stats.pillars) as number[]), 1);
              const pct = Math.round((count / maxCount) * 100);
              const barColor = PILLAR_COLORS[pillar] || '#D49A3D';
              return (
                <div key={pillar} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {pillar}
                    </span>
                    <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                      {count} Monitored
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.max(pct, count > 0 ? 8 : 0)}%`,
                        backgroundColor: barColor,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Priority & Status Distribution */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
              <Scale className="h-4 w-4 text-[#D49A3D]" />
              <span>Monitoring Priority & Lifecycle Breakdown</span>
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
            <div className="space-y-2.5">
              <span className="text-[11px] font-mono uppercase text-slate-400 block">
                By Priority Level
              </span>
              {(['Critical', 'High', 'Medium', 'Low'] as const).map((pKey) => {
                const count = stats.priority[pKey] || 0;
                const pct =
                  stats.activity.total > 0
                    ? Math.round((count / stats.activity.total) * 100)
                    : 0;
                return (
                  <div
                    key={pKey}
                    className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        {pKey}
                      </span>
                      <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: PRIORITY_COLORS[pKey] || '#64748B',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="space-y-2">
              <span className="text-[11px] font-mono uppercase text-slate-400 block">
                By Lifecycle Status
              </span>
              {(
                [
                  'Draft',
                  'Active Monitoring',
                  'Under Review',
                  'Verified',
                  'Escalated',
                  'Archived',
                ] as const
              ).map((st) => (
                <div
                  key={st}
                  className="flex items-center justify-between text-xs bg-slate-50 dark:bg-slate-800/50 px-3 py-1.5 rounded-lg"
                >
                  <span className="truncate text-slate-700 dark:text-slate-300">{st}</span>
                  <span className="font-mono font-bold text-[#D49A3D]">
                    {stats.activity[st] || 0}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Chronological Policy Observation Timeline */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-[#D49A3D]" />
            <span>Chronological Policy Observation & Review Timeline</span>
          </h3>
          <span className="text-[11px] font-mono text-slate-400">
            {policyMonitoringItems.length} tracked records
          </span>
        </div>

        {policyMonitoringItems.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            No policy observations recorded yet.
          </p>
        ) : (
          <div className="space-y-2.5">
            {policyMonitoringItems.map((entry) => (
              <div
                key={entry.id}
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[#D49A3D] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50/50 dark:bg-slate-800/30"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-mono font-bold text-[#D49A3D]">
                      {(entry.effectiveOrObservedDate || entry.updatedAt).split('T')[0]}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                      {entry.strategicPillar}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">
                      {entry.status} • {entry.priority} Priority
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    {entry.title}
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    {entry.institutionOrBody} • {entry.monitoringType}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPolicyItem(entry.id)}
                  className="px-3 py-1.5 rounded-lg bg-[#0F2137] text-white text-xs font-semibold shrink-0 self-start sm:self-center"
                >
                  Inspect Dossier
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
