import React, { useState, useMemo } from 'react';
import {
  PolicyMonitoringItem,
  PolicyMonitoringStatus,
  PolicyMonitoringPriority,
  PolicyMonitoringType,
  StrategicPillar,
  UserProfile,
  InstitutionalIssue,
  ResearchItem,
  EvidenceItem,
  ProjectItem,
  ReportItem,
  KnowledgeItem,
  DocumentItem,
  DatasetItem,
  PolicyMonitoringBrief,
} from '../types';
import {
  PolicyMonitoringDossierIntelligence,
  PolicyMonitoringAnalyticsView,
} from './PolicyMonitoringIntelligencePanels';
import {
  STRATEGIC_PILLARS,
  getPillarDefinition,
} from '../data/strategicPillars';
import {
  Scale,
  Plus,
  Search,
  Filter,
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Clock,
  FileText,
  Building2,
  MapPin,
  Users,
  Calendar,
  ExternalLink,
  Edit3,
  Trash2,
  X,
  Check,
  BookOpen,
  Microscope,
  FolderKanban,
  BrainCircuit,
  FileCheck,
  Archive,
  ArrowUpRight,
} from 'lucide-react';

interface PolicyMonitoringWorkspaceProps {
  currentUser: UserProfile;
  policyMonitoringItems: PolicyMonitoringItem[];
  institutionalIssues: InstitutionalIssue[];
  researchItems: ResearchItem[];
  evidenceItems: EvidenceItem[];
  projects: ProjectItem[];
  reports: ReportItem[];
  knowledgeItems: KnowledgeItem[];
  documents: DocumentItem[];
  datasets?: DatasetItem[];
  onAddPolicyItem: (
    item: Omit<PolicyMonitoringItem, 'id' | 'createdAt' | 'updatedAt'>
  ) => Promise<PolicyMonitoringItem>;
  onUpdatePolicyItem: (
    id: string,
    updates: Partial<PolicyMonitoringItem>
  ) => Promise<void>;
  onVerifyPolicyItem: (id: string, verificationNotes?: string) => Promise<void>;
  onEscalatePolicyItem: (id: string, escalationReason: string) => Promise<void>;
  onDeletePolicyItem: (id: string) => Promise<void>;
  onLinkEntityToPolicy?: (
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
  onUnlinkEntityFromPolicy?: (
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
  onSavePolicyMonitoringBrief?: (
    policyId: string,
    brief: PolicyMonitoringBrief
  ) => Promise<void>;
  onDrillDownIssue?: (id: string) => void;
  onDrillDownResearch?: (id: string) => void;
  onDrillDownProject?: (id: string) => void;
  onDrillDownReport?: (id: string) => void;
  onDrillDownKnowledge?: (id: string) => void;
  onDrillDownDoc?: (id: string) => void;
  onDrillDownDataset?: (id: string) => void;
  initialSelectedPolicyId?: string;
}

const MONITORING_TYPES: PolicyMonitoringType[] = [
  'Legislative Bill / Act',
  'Ministerial Policy / Directive',
  'Budgetary / Fiscal Allocation',
  'Regulatory Standard / Framework',
  'Public Program Implementation',
  'Judicial / Constitutional Matter',
  'Continental / Regional Framework',
];

const MONITORING_STATUSES: PolicyMonitoringStatus[] = [
  'Draft',
  'Active Monitoring',
  'Under Review',
  'Verified',
  'Escalated',
  'Archived',
];

const MONITORING_PRIORITIES: PolicyMonitoringPriority[] = [
  'Low',
  'Medium',
  'High',
  'Critical',
];

export const PolicyMonitoringWorkspace: React.FC<PolicyMonitoringWorkspaceProps> = ({
  currentUser,
  policyMonitoringItems,
  institutionalIssues,
  researchItems,
  evidenceItems,
  projects,
  reports,
  knowledgeItems,
  documents,
  datasets = [],
  onAddPolicyItem,
  onUpdatePolicyItem,
  onVerifyPolicyItem,
  onEscalatePolicyItem,
  onDeletePolicyItem,
  onLinkEntityToPolicy,
  onUnlinkEntityFromPolicy,
  onSavePolicyMonitoringBrief,
  onDrillDownIssue,
  onDrillDownResearch,
  onDrillDownProject,
  onDrillDownReport,
  onDrillDownKnowledge,
  onDrillDownDoc,
  onDrillDownDataset,
  initialSelectedPolicyId,
}) => {
  // Workspace Sub-View Mode
  const [workspaceView, setWorkspaceView] = useState<'registry' | 'analytics'>('registry');
  // Role checks
  const isAdmin = currentUser.role === 'administrator';
  const isSupervisor = currentUser.role === 'supervisor';
  const isResearcher = currentUser.role === 'researcher';
  const isStaff = currentUser.role === 'staff';
  const canVerifyOrEscalate = isAdmin || isSupervisor;
  const canEditActive = isAdmin || isSupervisor || isResearcher;

  // Filters & search state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPillar, setSelectedPillar] = useState<StrategicPillar | 'ALL'>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<PolicyMonitoringStatus | 'ALL'>('ALL');
  const [selectedPriority, setSelectedPriority] = useState<PolicyMonitoringPriority | 'ALL'>('ALL');
  const [selectedType, setSelectedType] = useState<PolicyMonitoringType | 'ALL'>('ALL');

  // Selected item for inspection
  const [selectedId, setSelectedId] = useState<string>(() => {
    if (
      initialSelectedPolicyId &&
      policyMonitoringItems.some((p) => p.id === initialSelectedPolicyId)
    ) {
      return initialSelectedPolicyId;
    }
    return policyMonitoringItems[0]?.id || '';
  });

  // Create / Edit Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PolicyMonitoringItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Governance Modals (Verify & Escalate)
  const [verifyModalItem, setVerifyModalItem] = useState<PolicyMonitoringItem | null>(null);
  const [verificationNotesInput, setVerificationNotesInput] = useState('');
  const [escalateModalItem, setEscalateModalItem] = useState<PolicyMonitoringItem | null>(null);
  const [escalationReasonInput, setEscalationReasonInput] = useState('');

  // Form fields
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPillar, setFormPillar] = useState<StrategicPillar>('Policy Reform & Advocacy');
  const [formPolicyArea, setFormPolicyArea] = useState('');
  const [formMonitoringType, setFormMonitoringType] = useState<PolicyMonitoringType>(
    'Ministerial Policy / Directive'
  );
  const [formStatus, setFormStatus] = useState<PolicyMonitoringStatus>('Draft');
  const [formPriority, setFormPriority] = useState<PolicyMonitoringPriority>('Medium');
  const [formInstitution, setFormInstitution] = useState('');
  const [formGeoScope, setFormGeoScope] = useState('National (Ghana)');
  const [formAffectedPop, setFormAffectedPop] = useState('');
  const [formRefCode, setFormRefCode] = useState('');
  const [formSourceUrl, setFormSourceUrl] = useState('');
  const [formEffectiveDate, setFormEffectiveDate] = useState('');
  const [formNextReviewDate, setFormNextReviewDate] = useState('');
  const [formKeyDevelopmentsText, setFormKeyDevelopmentsText] = useState('');
  const [formPolicyImplications, setFormPolicyImplications] = useState('');
  const [formAdvocacyPosition, setFormAdvocacyPosition] = useState('');
  const [formImplementationInfo, setFormImplementationInfo] = useState('');
  const [formPreviousObsId, setFormPreviousObsId] = useState('');

  // Filtered list
  const filteredItems = useMemo(() => {
    return policyMonitoringItems.filter((item) => {
      if (selectedPillar !== 'ALL' && item.strategicPillar !== selectedPillar) return false;
      if (selectedStatus !== 'ALL' && item.status !== selectedStatus) return false;
      if (selectedPriority !== 'ALL' && item.priority !== selectedPriority) return false;
      if (selectedType !== 'ALL' && item.monitoringType !== selectedType) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = item.title.toLowerCase().includes(q);
        const matchDesc = item.description.toLowerCase().includes(q);
        const matchArea = item.policyArea.toLowerCase().includes(q);
        const matchInst = item.institutionOrBody.toLowerCase().includes(q);
        const matchRef = (item.referenceNumberOrCode || '').toLowerCase().includes(q);
        if (!matchTitle && !matchDesc && !matchArea && !matchInst && !matchRef) {
          return false;
        }
      }
      return true;
    });
  }, [
    policyMonitoringItems,
    selectedPillar,
    selectedStatus,
    selectedPriority,
    selectedType,
    searchQuery,
  ]);

  // Active item
  const activeItem = useMemo(() => {
    return (
      policyMonitoringItems.find((p) => p.id === selectedId) ||
      filteredItems[0] ||
      policyMonitoringItems[0] ||
      null
    );
  }, [policyMonitoringItems, filteredItems, selectedId]);

  // Summary statistics
  const stats = useMemo(() => {
    const total = policyMonitoringItems.length;
    const activeMonitoring = policyMonitoringItems.filter(
      (i) => i.status === 'Active Monitoring' || i.status === 'Under Review'
    ).length;
    const verified = policyMonitoringItems.filter((i) => i.status === 'Verified').length;
    const escalatedOrCritical = policyMonitoringItems.filter(
      (i) => i.status === 'Escalated' || i.priority === 'Critical'
    ).length;

    const byPillar: Record<StrategicPillar, number> = {
      'Research and Policy Analysis': 0,
      'Program Development and Implementation': 0,
      'Advocacy and Community Engagement': 0,
      'Capacity Building and Collaborations': 0,
      'Monitoring, Evaluation, and Learning': 0,
      'AI & Emerging Technologies': 0,
      Education: 0,
      'Social Equality & Justice': 0,
      'Policy Reform & Advocacy': 0,
      'AI & Emerging Technology': 0,
    };

    policyMonitoringItems.forEach((item) => {
      if (byPillar[item.strategicPillar] !== undefined) {
        byPillar[item.strategicPillar]++;
      }
    });

    return {
      total,
      activeMonitoring,
      verified,
      escalatedOrCritical,
      byPillar,
    };
  }, [policyMonitoringItems]);

  // Open Create Modal
  const handleOpenCreate = () => {
    setEditingItem(null);
    setFormTitle('');
    setFormDescription('');
    setFormPillar('Policy Reform & Advocacy');
    setFormPolicyArea('');
    setFormMonitoringType('Ministerial Policy / Directive');
    setFormStatus(isStaff ? 'Draft' : 'Active Monitoring');
    setFormPriority('Medium');
    setFormInstitution('');
    setFormGeoScope('National (Ghana)');
    setFormAffectedPop('');
    setFormRefCode('');
    setFormSourceUrl('');
    setFormEffectiveDate(new Date().toISOString().split('T')[0]);
    setFormNextReviewDate('');
    setFormKeyDevelopmentsText('');
    setFormPolicyImplications('');
    setFormAdvocacyPosition('');
    setFormImplementationInfo('');
    setFormPreviousObsId('');
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (item: PolicyMonitoringItem) => {
    setEditingItem(item);
    setFormTitle(item.title);
    setFormDescription(item.description);
    setFormPillar(item.strategicPillar);
    setFormPolicyArea(item.policyArea);
    setFormMonitoringType(item.monitoringType);
    setFormStatus(item.status);
    setFormPriority(item.priority);
    setFormInstitution(item.institutionOrBody);
    setFormGeoScope(item.geographicScope);
    setFormAffectedPop(item.affectedPopulation || '');
    setFormRefCode(item.referenceNumberOrCode || '');
    setFormSourceUrl(item.sourceUrl || '');
    setFormEffectiveDate(item.effectiveOrObservedDate || '');
    setFormNextReviewDate(item.nextReviewDate || '');
    setFormKeyDevelopmentsText((item.keyDevelopments || []).join('\n'));
    setFormPolicyImplications(item.policyImplications || '');
    setFormAdvocacyPosition(item.advocacyPosition || '');
    setFormImplementationInfo(item.implementationInfo || '');
    setFormPreviousObsId(item.previousObservationId || '');
    setIsModalOpen(true);
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formDescription.trim() || !formPolicyArea.trim() || !formInstitution.trim()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const parsedDevelopments = formKeyDevelopmentsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      const allowedStatus: PolicyMonitoringStatus = isStaff
        ? 'Draft'
        : !canVerifyOrEscalate &&
          (formStatus === 'Verified' || formStatus === 'Escalated' || formStatus === 'Archived')
        ? 'Under Review'
        : formStatus;

      if (editingItem) {
        await onUpdatePolicyItem(editingItem.id, {
          title: formTitle.trim(),
          description: formDescription.trim(),
          strategicPillar: formPillar,
          policyArea: formPolicyArea.trim(),
          monitoringType: formMonitoringType,
          status: allowedStatus,
          priority: formPriority,
          institutionOrBody: formInstitution.trim(),
          geographicScope: formGeoScope.trim() || 'National (Ghana)',
          affectedPopulation: formAffectedPop.trim() || undefined,
          referenceNumberOrCode: formRefCode.trim() || undefined,
          sourceUrl: formSourceUrl.trim() || undefined,
          effectiveOrObservedDate: formEffectiveDate || undefined,
          nextReviewDate: formNextReviewDate || undefined,
          keyDevelopments: parsedDevelopments,
          policyImplications: formPolicyImplications.trim() || undefined,
          advocacyPosition: formAdvocacyPosition.trim() || undefined,
          implementationInfo: formImplementationInfo.trim() || undefined,
          previousObservationId: formPreviousObsId || undefined,
        });
      } else {
        const created = await onAddPolicyItem({
          title: formTitle.trim(),
          description: formDescription.trim(),
          strategicPillar: formPillar,
          policyArea: formPolicyArea.trim(),
          monitoringType: formMonitoringType,
          status: allowedStatus,
          priority: formPriority,
          institutionOrBody: formInstitution.trim(),
          geographicScope: formGeoScope.trim() || 'National (Ghana)',
          affectedPopulation: formAffectedPop.trim() || undefined,
          referenceNumberOrCode: formRefCode.trim() || undefined,
          sourceUrl: formSourceUrl.trim() || undefined,
          effectiveOrObservedDate: formEffectiveDate || undefined,
          nextReviewDate: formNextReviewDate || undefined,
          keyDevelopments: parsedDevelopments,
          policyImplications: formPolicyImplications.trim() || undefined,
          advocacyPosition: formAdvocacyPosition.trim() || undefined,
          implementationInfo: formImplementationInfo.trim() || undefined,
          previousObservationId: formPreviousObsId || undefined,
          relatedIssueIds: [],
          relatedResearchIds: [],
          relatedEvidenceIds: [],
          relatedProjectIds: [],
          relatedReportIds: [],
          relatedKnowledgeIds: [],
          relatedDocumentIds: [],
          relatedDatasetIds: [],
        });
        setSelectedId(created.id);
      }
      setIsModalOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyModalItem) return;
    setIsSubmitting(true);
    try {
      await onVerifyPolicyItem(verifyModalItem.id, verificationNotesInput.trim() || undefined);
      setVerifyModalItem(null);
      setVerificationNotesInput('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmEscalate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!escalateModalItem || !escalationReasonInput.trim()) return;
    setIsSubmitting(true);
    try {
      await onEscalatePolicyItem(escalateModalItem.id, escalationReasonInput.trim());
      setEscalateModalItem(null);
      setEscalationReasonInput('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadgeStyle = (status: PolicyMonitoringStatus) => {
    switch (status) {
      case 'Verified':
        return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
      case 'Escalated':
        return 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 border-rose-200 dark:border-rose-800';
      case 'Active Monitoring':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      case 'Under Review':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      case 'Archived':
        return 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border-slate-300 dark:border-slate-700';
      default:
        return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    }
  };

  const getPriorityBadgeStyle = (priority: PolicyMonitoringPriority) => {
    switch (priority) {
      case 'Critical':
        return 'bg-rose-600 text-white';
      case 'High':
        return 'bg-amber-500 text-white';
      case 'Medium':
        return 'bg-blue-600/15 text-blue-700 dark:text-blue-300 border border-blue-500/30';
      default:
        return 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300" id="policy-monitoring-workspace">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#D49A3D]">
              Institutional Research & Policy Monitoring
            </span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="text-xs text-slate-500">
              Educate Africa Institute (NGO)
            </span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#0F2137] dark:text-slate-100 flex items-center gap-2.5">
            <Scale className="h-6 w-6 text-[#D49A3D]" />
            <span>Policy & Legislative Monitoring Registry</span>
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
            Track legislative bills, ministerial directives, budgetary allocations, and regulatory frameworks across EAI&apos;s four canonical strategic pillars in live Firestore.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1">
            <button
              type="button"
              onClick={() => setWorkspaceView('registry')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                workspaceView === 'registry'
                  ? 'bg-[#0F2137] text-white dark:bg-[#1E293B] dark:text-[#D49A3D]'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Registry & Dossier
            </button>
            <button
              type="button"
              onClick={() => setWorkspaceView('analytics')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                workspaceView === 'analytics'
                  ? 'bg-[#0F2137] text-white dark:bg-[#1E293B] dark:text-[#D49A3D]'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Analytics & Timeline
            </button>
          </div>

          <button
            type="button"
            onClick={handleOpenCreate}
            id="btn-new-policy-monitoring"
            className="px-4 py-2.5 rounded-xl bg-[#0F2137] hover:bg-[#1E293B] text-white text-xs font-semibold shadow-xs transition-colors flex items-center gap-2"
          >
            <Plus className="h-4 w-4 text-[#D49A3D]" />
            <span>Register Monitored Policy</span>
          </button>
        </div>
      </div>

      {/* Live Summary KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
              Total Monitored Policies
            </span>
            <Scale className="h-4 w-4 text-[#D49A3D]" />
          </div>
          <p className="text-2xl font-serif font-bold text-slate-900 dark:text-slate-100 mt-2">
            {stats.total}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Live records in <code className="font-mono text-[10px]">policy_monitoring</code>
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
              Active Monitoring & Review
            </span>
            <Clock className="h-4 w-4 text-blue-500" />
          </div>
          <p className="text-2xl font-serif font-bold text-slate-900 dark:text-slate-100 mt-2">
            {stats.activeMonitoring}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Ongoing legislative & ministerial tracking
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
              Verified Policy Records
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-serif font-bold text-emerald-700 dark:text-emerald-400 mt-2">
            {stats.verified}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Supervisory-certified policy records
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
              Escalated / Critical Alerts
            </span>
            <AlertTriangle className="h-4 w-4 text-rose-500" />
          </div>
          <p className="text-2xl font-serif font-bold text-rose-600 dark:text-rose-400 mt-2">
            {stats.escalatedOrCritical}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            High-urgency advocacy & reform priorities
          </p>
        </div>
      </div>

      {workspaceView === 'analytics' ? (
        <PolicyMonitoringAnalyticsView
          policyMonitoringItems={policyMonitoringItems}
          evidenceItems={evidenceItems}
          researchItems={researchItems}
          institutionalIssues={institutionalIssues}
          projects={projects}
          reports={reports}
          onSelectPolicyItem={(id) => {
            setSelectedId(id);
            setWorkspaceView('registry');
          }}
        />
      ) : (
        <>
      {/* 4 Canonical Strategic Pillars Filter Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[11px] font-mono uppercase tracking-wider font-semibold text-slate-400 pr-1">
            Strategic Pillars:
          </span>
          <button
            type="button"
            onClick={() => setSelectedPillar('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              selectedPillar === 'ALL'
                ? 'bg-[#0F2137] text-white dark:bg-[#1E293B] dark:text-[#D49A3D] font-semibold'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
            }`}
          >
            All Pillars ({stats.total})
          </button>
          {STRATEGIC_PILLARS.map((pillar) => {
            const count = stats.byPillar[pillar.id] || 0;
            const isActive = selectedPillar === pillar.id;
            return (
              <button
                key={pillar.id}
                type="button"
                onClick={() => setSelectedPillar(pillar.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all flex items-center gap-1.5 ${
                  isActive
                    ? `${pillar.colorClass.badge} font-bold shadow-2xs`
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <span>{pillar.displayName}</span>
                <span className="text-[10px] font-mono opacity-80">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search & Secondary Filters */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-5 relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search policy title, bill code, ministry, or policy area..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#D49A3D]"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as PolicyMonitoringType | 'ALL')}
            aria-label="Filter by Monitoring Type"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:border-[#D49A3D]"
          >
            <option value="ALL">All Policy / Instrument Types</option>
            {MONITORING_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as PolicyMonitoringStatus | 'ALL')}
            aria-label="Filter by Status"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:border-[#D49A3D]"
          >
            <option value="ALL">All Statuses</option>
            {MONITORING_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value as PolicyMonitoringPriority | 'ALL')}
            aria-label="Filter by Priority"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:border-[#D49A3D]"
          >
            <option value="ALL">All Priorities</option>
            {MONITORING_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                Priority: {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Split View: Policy Registry List (5 cols) + Dossier Inspector (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Monitored Policy List */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Monitored Policy Records ({filteredItems.length})
            </span>
          </div>

          {filteredItems.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center space-y-3">
              <Scale className="h-8 w-8 text-slate-400 mx-auto" />
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  No Monitored Policy Records Found
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                  {policyMonitoringItems.length === 0
                    ? 'The live policy_monitoring collection has no records matching your view. Register a policy, bill, or directive to begin institutional monitoring.'
                    : 'No records match your active search or filter criteria.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenCreate}
                className="px-3.5 py-2 rounded-lg bg-[#0F2137] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="h-3.5 w-3.5 text-[#D49A3D]" />
                <span>Register First Policy Record</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
              {filteredItems.map((item) => {
                const isSelected = activeItem?.id === item.id;
                const pillarDef = getPillarDefinition(item.strategicPillar);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-all ${
                      isSelected
                        ? 'bg-white dark:bg-slate-900 border-[#D49A3D] ring-1 ring-[#D49A3D]/40 shadow-sm'
                        : 'bg-white/80 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${
                          pillarDef?.colorClass.badge ||
                          'bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {item.strategicPillar}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded ${getPriorityBadgeStyle(
                            item.priority
                          )}`}
                        >
                          {item.priority}
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${getStatusBadgeStyle(
                            item.status
                          )}`}
                        >
                          {item.status}
                        </span>
                      </div>
                    </div>

                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                      {item.title}
                    </h3>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
                      {item.description}
                    </p>

                    <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500">
                      <span className="truncate max-w-[60%] font-medium flex items-center gap-1">
                        <Building2 className="h-3 w-3 text-slate-400 shrink-0" />
                        {item.institutionOrBody}
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">
                        {item.monitoringType.split('/')[0].trim()}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Detailed Policy Monitoring Dossier Inspector */}
        <div className="lg:col-span-7">
          {!activeItem ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center">
              <Scale className="h-10 w-10 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
              <p className="text-xs text-slate-500">
                Select a policy monitoring record on the left or register a new policy instrument to inspect its dossier.
              </p>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-6 shadow-xs">
              {/* Top Dossier Header & Actions */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded border ${
                        getPillarDefinition(activeItem.strategicPillar)?.colorClass.badge || ''
                      }`}
                    >
                      {activeItem.strategicPillar}
                    </span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {activeItem.monitoringType}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded border ${getStatusBadgeStyle(
                        activeItem.status
                      )}`}
                    >
                      {activeItem.status}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${getPriorityBadgeStyle(
                        activeItem.priority
                      )}`}
                    >
                      {activeItem.priority} Priority
                    </span>
                  </div>

                  <h2 className="font-serif text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                    {activeItem.title}
                  </h2>

                  {activeItem.referenceNumberOrCode && (
                    <p className="text-xs font-mono text-[#D49A3D]">
                      Instrument Ref: {activeItem.referenceNumberOrCode}
                    </p>
                  )}
                </div>

                {/* Role-based Action Toolbar */}
                <div className="flex items-center gap-2 flex-wrap shrink-0">
                  {canEditActive &&
                    (canVerifyOrEscalate ||
                      (activeItem.status !== 'Verified' && activeItem.status !== 'Archived')) && (
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(activeItem)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>
                    )}

                  {canVerifyOrEscalate && activeItem.status !== 'Verified' && (
                    <button
                      type="button"
                      onClick={() => {
                        setVerifyModalItem(activeItem);
                        setVerificationNotesInput(activeItem.verificationNotes || '');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Verify</span>
                    </button>
                  )}

                  {canVerifyOrEscalate && activeItem.status !== 'Escalated' && (
                    <button
                      type="button"
                      onClick={() => {
                        setEscalateModalItem(activeItem);
                        setEscalationReasonInput(activeItem.escalationReason || '');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1.5"
                    >
                      <AlertTriangle className="h-3.5 w-3.5" />
                      <span>Escalate</span>
                    </button>
                  )}

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => onDeletePolicyItem(activeItem.id)}
                      className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900/50 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      title="Delete Policy Monitoring Record"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Verification & Escalation Governance Banners */}
              {activeItem.status === 'Verified' && (
                <div className="bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 rounded-xl p-3.5 flex items-start gap-3">
                  <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div className="text-xs text-emerald-900 dark:text-emerald-200 space-y-1">
                    <div className="font-bold">
                      Supervisory Verification Certified by {activeItem.verifiedBy || 'Directorate'}
                      {activeItem.verifiedAt
                        ? ` on ${new Date(activeItem.verifiedAt).toLocaleDateString()}`
                        : ''}
                    </div>
                    {activeItem.verificationNotes && (
                      <p className="text-emerald-800 dark:text-emerald-300">
                        {activeItem.verificationNotes}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {activeItem.status === 'Escalated' && (
                <div className="bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/70 rounded-xl p-3.5 flex items-start gap-3">
                  <ShieldAlert className="h-5 w-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  <div className="text-xs text-rose-900 dark:text-rose-200 space-y-1">
                    <div className="font-bold">
                      Escalated Policy Alert by {activeItem.escalatedBy || 'Directorate'}
                      {activeItem.escalatedAt
                        ? ` on ${new Date(activeItem.escalatedAt).toLocaleDateString()}`
                        : ''}
                    </div>
                    {activeItem.escalationReason && (
                      <p className="text-rose-800 dark:text-rose-300">
                        Reason: {activeItem.escalationReason}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Core Institutional Metadata Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl p-4 border border-slate-200/70 dark:border-slate-800">
                <div>
                  <span className="text-[10px] font-mono uppercase text-slate-400 block">
                    Issuing Institution / Body
                  </span>
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 mt-0.5">
                    <Building2 className="h-3.5 w-3.5 text-[#D49A3D]" />
                    {activeItem.institutionOrBody}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] font-mono uppercase text-slate-400 block">
                    Policy Domain / Area
                  </span>
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-0.5 block">
                    {activeItem.policyArea}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] font-mono uppercase text-slate-400 block">
                    Geographic Scope
                  </span>
                  <span className="text-xs text-slate-700 dark:text-slate-300 flex items-center gap-1.5 mt-0.5">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {activeItem.geographicScope}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] font-mono uppercase text-slate-400 block">
                    Target / Affected Population
                  </span>
                  <span className="text-xs text-slate-700 dark:text-slate-300 flex items-center gap-1.5 mt-0.5">
                    <Users className="h-3.5 w-3.5 text-slate-400" />
                    {activeItem.affectedPopulation || 'General Public / Sector-wide'}
                  </span>
                </div>

                {activeItem.effectiveOrObservedDate && (
                  <div>
                    <span className="text-[10px] font-mono uppercase text-slate-400 block">
                      Observed / Effective Date
                    </span>
                    <span className="text-xs text-slate-700 dark:text-slate-300 flex items-center gap-1.5 mt-0.5">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      {activeItem.effectiveOrObservedDate}
                    </span>
                  </div>
                )}

                {activeItem.nextReviewDate && (
                  <div>
                    <span className="text-[10px] font-mono uppercase text-slate-400 block">
                      Next Scheduled Review
                    </span>
                    <span className="text-xs text-slate-700 dark:text-slate-300 flex items-center gap-1.5 mt-0.5">
                      <Clock className="h-3.5 w-3.5 text-[#D49A3D]" />
                      {activeItem.nextReviewDate}
                    </span>
                  </div>
                )}
              </div>

              {/* Policy Summary & Description */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Policy Overview & Scope
                </h3>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {activeItem.description}
                </p>
                {activeItem.sourceUrl && (
                  <a
                    href={activeItem.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D49A3D] hover:underline mt-1"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Inspect Primary Source / Gazette Reference</span>
                  </a>
                )}
              </div>

              {/* Key Developments */}
              {activeItem.keyDevelopments && activeItem.keyDevelopments.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Key Legislative / Policy Developments ({activeItem.keyDevelopments.length})
                  </h3>
                  <ul className="space-y-1.5">
                    {activeItem.keyDevelopments.map((dev, idx) => (
                      <li
                        key={idx}
                        className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2 bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-lg border border-slate-200/60 dark:border-slate-800"
                      >
                        <span className="font-mono font-bold text-[#D49A3D] shrink-0">
                          {idx + 1}.
                        </span>
                        <span>{dev}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Policy Implications & EAI Advocacy Position */}
              {(activeItem.policyImplications || activeItem.advocacyPosition) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeItem.policyImplications && (
                    <div className="p-3.5 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-800/50 space-y-1.5">
                      <h4 className="text-xs font-bold text-amber-900 dark:text-amber-300">
                        Institutional & Sectoral Implications
                      </h4>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                        {activeItem.policyImplications}
                      </p>
                    </div>
                  )}

                  {activeItem.advocacyPosition && (
                    <div className="p-3.5 rounded-xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200/70 dark:border-blue-800/50 space-y-1.5">
                      <h4 className="text-xs font-bold text-blue-900 dark:text-blue-300">
                        EAI Policy Reform & Advocacy Position
                      </h4>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                        {activeItem.advocacyPosition}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Quick Status Transition Bar for Researchers / Supervisors / Admins */}
              {canEditActive && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-slate-400">
                    Lifecycle Transition:
                  </span>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {(['Draft', 'Active Monitoring', 'Under Review'] as PolicyMonitoringStatus[]).map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          disabled={
                            activeItem.status === st ||
                            (!canVerifyOrEscalate &&
                              (activeItem.status === 'Verified' || activeItem.status === 'Archived'))
                          }
                          onClick={() => onUpdatePolicyItem(activeItem.id, { status: st })}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                            activeItem.status === st
                              ? 'bg-[#0F2137] text-white border-[#0F2137] dark:bg-[#1E293B] dark:text-[#D49A3D]'
                              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40'
                          }`}
                        >
                          {st}
                        </button>
                      )
                    )}
                    {canVerifyOrEscalate && (
                      <button
                        type="button"
                        disabled={activeItem.status === 'Archived'}
                        onClick={() => onUpdatePolicyItem(activeItem.id, { status: 'Archived' })}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-medium border border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 flex items-center gap-1"
                      >
                        <Archive className="h-3 w-3" />
                        <span>Archive</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Part 2: Deterministic Signals, Change Diff, Cross-Entity Links, & AI Brief Studio */}
              <PolicyMonitoringDossierIntelligence
                activeItem={activeItem}
                allPolicyItems={policyMonitoringItems}
                currentUser={currentUser}
                evidenceItems={evidenceItems}
                researchItems={researchItems}
                institutionalIssues={institutionalIssues}
                projects={projects}
                reports={reports}
                knowledgeItems={knowledgeItems}
                documents={documents}
                datasets={datasets}
                onLinkEntity={async (policyId, entityType, entityId) => {
                  if (onLinkEntityToPolicy) {
                    await onLinkEntityToPolicy(policyId, entityType, entityId);
                  }
                }}
                onUnlinkEntity={async (policyId, entityType, entityId) => {
                  if (onUnlinkEntityFromPolicy) {
                    await onUnlinkEntityFromPolicy(policyId, entityType, entityId);
                  }
                }}
                onSaveBrief={async (policyId, brief) => {
                  if (onSavePolicyMonitoringBrief) {
                    await onSavePolicyMonitoringBrief(policyId, brief);
                  }
                }}
                onDrillDownIssue={onDrillDownIssue}
                onDrillDownResearch={onDrillDownResearch}
                onDrillDownProject={onDrillDownProject}
                onDrillDownReport={onDrillDownReport}
                onDrillDownKnowledge={onDrillDownKnowledge}
                onDrillDownDoc={onDrillDownDoc}
                onDrillDownDataset={onDrillDownDataset}
              />

              {/* Provenance Footer */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                <span>
                  Record ID: <code className="font-mono">{activeItem.id}</code> • Created by{' '}
                  <span className="text-slate-600 dark:text-slate-300 font-medium">
                    {activeItem.createdByName || 'Institutional Officer'}
                  </span>
                </span>
                <span>
                  Updated: {new Date(activeItem.updatedAt).toLocaleString()}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
        </>
      )}

      {/* Create / Edit Policy Monitoring Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-slate-100">
                  {editingItem ? 'Edit Policy Monitoring Record' : 'Register Monitored Policy Instrument'}
                </h3>
                <p className="text-xs text-slate-500">
                  Persisted directly to live Firestore <code className="font-mono">policy_monitoring</code> collection
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Policy / Legislative Instrument Title *
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Ghana Education Service Capitation Grant Indexation Directive 2026"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Canonical Strategic Pillar *
                  </label>
                  <select
                    value={formPillar}
                    onChange={(e) => setFormPillar(e.target.value as StrategicPillar)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100"
                  >
                    {STRATEGIC_PILLARS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.displayName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Monitoring Type *
                  </label>
                  <select
                    value={formMonitoringType}
                    onChange={(e) => setFormMonitoringType(e.target.value as PolicyMonitoringType)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100"
                  >
                    {MONITORING_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Issuing Institution / Statutory Body *
                  </label>
                  <input
                    type="text"
                    required
                    value={formInstitution}
                    onChange={(e) => setFormInstitution(e.target.value)}
                    placeholder="e.g. Ministry of Education / Parliament of Ghana"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Policy Domain / Area *
                  </label>
                  <input
                    type="text"
                    required
                    value={formPolicyArea}
                    onChange={(e) => setFormPolicyArea(e.target.value)}
                    placeholder="e.g. Basic Education Financing & Equity"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Monitoring Status
                  </label>
                  <select
                    value={isStaff ? 'Draft' : formStatus}
                    disabled={isStaff}
                    onChange={(e) => setFormStatus(e.target.value as PolicyMonitoringStatus)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 disabled:opacity-60"
                  >
                    <option value="Draft">Draft</option>
                    <option value="Active Monitoring">Active Monitoring</option>
                    <option value="Under Review">Under Review</option>
                    {canVerifyOrEscalate && <option value="Verified">Verified</option>}
                    {canVerifyOrEscalate && <option value="Escalated">Escalated</option>}
                    {canVerifyOrEscalate && <option value="Archived">Archived</option>}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Priority Level
                  </label>
                  <select
                    value={formPriority}
                    onChange={(e) => setFormPriority(e.target.value as PolicyMonitoringPriority)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100"
                  >
                    {MONITORING_PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Reference Code / Bill #
                  </label>
                  <input
                    type="text"
                    value={formRefCode}
                    onChange={(e) => setFormRefCode(e.target.value)}
                    placeholder="e.g. MoE-DIR-2026-04"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Geographic Scope *
                  </label>
                  <input
                    type="text"
                    required
                    value={formGeoScope}
                    onChange={(e) => setFormGeoScope(e.target.value)}
                    placeholder="e.g. National (16 Administrative Regions, Ghana)"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Affected Population / Cohort
                  </label>
                  <input
                    type="text"
                    value={formAffectedPop}
                    onChange={(e) => setFormAffectedPop(e.target.value)}
                    placeholder="e.g. Public Basic Schools & Rural Learners"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Effective / Observed Date
                  </label>
                  <input
                    type="date"
                    value={formEffectiveDate}
                    onChange={(e) => setFormEffectiveDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Next Scheduled Review Date
                  </label>
                  <input
                    type="date"
                    value={formNextReviewDate}
                    onChange={(e) => setFormNextReviewDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Official Source URL
                  </label>
                  <input
                    type="url"
                    value={formSourceUrl}
                    onChange={(e) => setFormSourceUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Policy Description & Background *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Describe the legislative instrument, policy mandate, or fiscal allocation being monitored..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Key Developments (One per line)
                </label>
                <textarea
                  rows={3}
                  value={formKeyDevelopmentsText}
                  onChange={(e) => setFormKeyDevelopmentsText(e.target.value)}
                  placeholder="Committee hearing completed on 12 March 2026&#10;Revised capitation formula circulated to regional directorates"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Policy Implications
                  </label>
                  <textarea
                    rows={2}
                    value={formPolicyImplications}
                    onChange={(e) => setFormPolicyImplications(e.target.value)}
                    placeholder="Impact on schools, communities, or regulatory compliance..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    EAI Advocacy Position
                  </label>
                  <textarea
                    rows={2}
                    value={formAdvocacyPosition}
                    onChange={(e) => setFormAdvocacyPosition(e.target.value)}
                    placeholder="Recommended EAI policy reform stance or advocacy action..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Implementation Mechanics / Rollout Status
                  </label>
                  <input
                    type="text"
                    value={formImplementationInfo}
                    onChange={(e) => setFormImplementationInfo(e.target.value)}
                    placeholder="e.g. Regional directorate guidelines pending parliamentary gazette..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Previous Policy Observation (For Change Tracking)
                  </label>
                  <select
                    value={formPreviousObsId}
                    onChange={(e) => setFormPreviousObsId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100"
                  >
                    <option value="">None (Baseline Observation)</option>
                    {policyMonitoringItems
                      .filter((p) => p.id !== editingItem?.id)
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title.slice(0, 48)}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-[#0F2137] hover:bg-[#1E293B] text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Check className="h-3.5 w-3.5 text-[#D49A3D]" />
                  <span>{editingItem ? 'Save Changes' : 'Register Policy Record'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Supervisory Verification Modal */}
      {verifyModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-600" />
                <span>Certify Policy Monitoring Verification</span>
              </h3>
              <button
                type="button"
                onClick={() => setVerifyModalItem(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Certifying <strong>{verifyModalItem.title}</strong> as an officially verified EAI policy monitoring record.
            </p>
            <form onSubmit={handleConfirmVerify} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Supervisory Verification Notes
                </label>
                <textarea
                  rows={3}
                  value={verificationNotesInput}
                  onChange={(e) => setVerificationNotesInput(e.target.value)}
                  placeholder="Document source verification against official gazette, parliamentary hansard, or ministerial circular..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setVerifyModalItem(null)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                >
                  Confirm Verification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Supervisory Escalation Modal */}
      {escalateModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-rose-600" />
                <span>Escalate Policy Monitoring Alert</span>
              </h3>
              <button
                type="button"
                onClick={() => setEscalateModalItem(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Escalating <strong>{escalateModalItem.title}</strong> to Critical priority for immediate EAI advocacy leadership attention.
            </p>
            <form onSubmit={handleConfirmEscalate} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Escalation Justification *
                </label>
                <textarea
                  rows={3}
                  required
                  value={escalationReasonInput}
                  onChange={(e) => setEscalationReasonInput(e.target.value)}
                  placeholder="Specify why this policy development requires urgent institutional escalation..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEscalateModalItem(null)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !escalationReasonInput.trim()}
                  className="px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold disabled:opacity-50"
                >
                  Confirm Escalation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
