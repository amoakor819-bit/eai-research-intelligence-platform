import type {
  StrategicPillar,
  NGOProjectType,
  PublicAdvocacyStatus,
  ImpactMilestone,
} from './data/strategicPillars';

export type {
  StrategicPillar,
  NGOProjectType,
  PublicAdvocacyStatus,
  ImpactMilestone,
};

export type UserRole =
  | 'administrator'
  | 'supervisor'
  | 'researcher'
  | 'staff'
  | 'executive_director';

export type ResearchWorkflow =
  | 'research-brief'
  | 'literature-review'
  | 'research-question'
  | 'research-objectives'
  | 'conceptual-framework'
  | 'methodology-support'
  | 'policy-analysis'
  | 'comparative-analysis'
  | 'executive-summary';

export type ResearchWorkflowType = ResearchWorkflow;

export interface UserPermissions {
  canCreateResearch: boolean;
  canUploadDocuments: boolean;
  canDeleteDocuments: boolean;
  canCreateProjects: boolean;
  canEditProjects: boolean;
  canDeleteProjects: boolean;
  canGenerateReports: boolean;
  canAnalyzeData: boolean;
  canManageUsers: boolean;
  canManagePermissions: boolean;
  canViewAuditLogs: boolean;
  canManageKnowledge: boolean;
  canCreateEvidence?: boolean;
  canVerifyEvidence?: boolean;
  canManageIssues?: boolean;
  canGenerateBriefs?: boolean;
  canCreatePolicyMonitoring?: boolean;
  canVerifyPolicyMonitoring?: boolean;
  canEscalatePolicyMonitoring?: boolean;
  canViewExecutiveDashboard?: boolean;
  canExportExecutiveBrief?: boolean;
  canSendInstitutionalEmail?: boolean;
  canGenerateInstitutionalPdf?: boolean;
  canSendAsExecutiveDirector?: boolean;
  canManageEmailTemplates?: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  title: string;
  email: string;
  role: UserRole;
  department: string;
  organization: string;
  avatarUrl?: string;
  orcid?: string;
  permissions: UserPermissions;
}

export * from './types/intelligencePlatform';
export * from './types/assistant';
export * from './types/sourceRegistry';
export * from './types/researchIntelligence';

export type PrimaryTab =
  | 'research-assistant'
  | 'source-registry'
  | 'data-hub'
  | 'evidence-matrix'
  | 'intelligence-hub'
  | 'decision-support'
  | 'policy-advocacy'
  | 'overview'
  | 'policy-monitoring'
  | 'research'
  | 'documents'
  | 'knowledge'
  | 'projects'
  | 'reports'
  | 'data-analysis'
  | 'research-library'
  | 'institutional-messaging';

export type SecondaryTab = 'notifications' | 'settings' | 'profile';

export type NavigationTab = PrimaryTab | SecondaryTab;

// Executive Activation Types
export interface ExecutiveActivationDocket {
  id: string;
  codeHash: string;
  recipientEmail: string;
  targetRole: 'executive_director';
  expiresAt: string;
  isRedeemed: boolean;
  redeemedByUid?: string;
  redeemedAt?: string;
  isRevoked: boolean;
  revokedAt?: string;
  createdByUid: string;
  createdAt: string;
}

// Institutional Email Messaging Types
export type EmailDeliveryStatus =
  | 'draft'
  | 'queued'
  | 'sent'
  | 'failed'
  | 'delivery_status_unknown';

export type EmailTemplateCategory =
  | 'official_correspondence'
  | 'research_update'
  | 'meeting_invitation'
  | 'policy_submission'
  | 'executive_briefing'
  | 'institutional_announcement';

export interface EmailTemplate {
  id: string;
  name: string;
  category: EmailTemplateCategory;
  subject: string;
  bodyTemplate: string;
  description: string;
  allowedRoles?: UserRole[];
}

export interface InstitutionalEmailMessage {
  id: string;
  senderEmail: string;
  senderName: string;
  senderRole: UserRole;
  senderUid: string;
  recipients: string[];
  ccRecipients?: string[];
  subject: string;
  body: string;
  templateId?: string;
  attachmentName?: string;
  attachmentType?: string;
  attachmentBase64?: string;
  status: EmailDeliveryStatus;
  providerStatus?: string;
  providerMessageId?: string;
  createdAt: string;
  sentAt?: string;
  error?: string;
  confidentialityLevel?: 'Public' | 'Internal' | 'Confidential' | 'Strictly Confidential';
}

// Professional PDF Generation Types
export type InstitutionalPdfType =
  | 'research_report'
  | 'policy_brief'
  | 'executive_briefing'
  | 'advocacy_memo'
  | 'community_briefing'
  | 'data_summary'
  | 'meeting_report';

export interface InstitutionalPdfSection {
  heading: string;
  content: string;
  subsections?: Array<{ title: string; body: string }>;
}

export interface InstitutionalPdfMetric {
  indicator: string;
  value: string;
  unit: string;
  methodology?: string;
}

export interface InstitutionalPdfDocument {
  documentType: InstitutionalPdfType;
  title: string;
  subtitle?: string;
  referenceNumber?: string;
  author: string;
  authorRole?: string;
  responsibleUnit: string;
  organization?: string;
  version: string;
  date: string;
  strategicPillar: StrategicPillar | string;
  confidentiality: 'Public' | 'Internal' | 'Confidential' | 'Strictly Confidential';
  summary: string;
  sections: InstitutionalPdfSection[];
  keyMetrics?: InstitutionalPdfMetric[];
  references?: string[];
  isVerified?: boolean;
  verifiedBy?: string;
  verificationDate?: string;
  verificationNotes?: string;
}

export interface ResearchItem {
  id: string;
  title: string;
  topic: string;
  researchQuestion: string;
  objectives: string;
  targetPopulation: string;
  geographicalFocus: string;
  methodology: string;
  desiredOutput: string;
  workflowType: ResearchWorkflow;
  strategicPillar?: StrategicPillar;
  content: string;
  verifiedSources: string[];
  citations: string[];
  status: 'draft' | 'in_review' | 'completed';
  authorId: string;
  authorName: string;
  createdAt: string;
  updatedAt: string;
  tags: string[];
  isAiGenerated: boolean;
  projectId?: string;
}

// Document Management
export type DocumentFileType = 'PDF' | 'DOCX' | 'TXT' | 'CSV' | 'XLSX';
export type AccessLevel = 'Public' | 'Internal' | 'Restricted';

export interface DocumentItem {
  id: string;
  name: string;
  type: DocumentFileType;
  dateAdded: string;
  owner: string;
  ownerId: string;
  project?: string;
  projectId?: string;
  accessLevel: AccessLevel;
  size: string;
  textSnippet?: string;
  fullText?: string;
  summary?: string;
  keyFindings?: string[];
  recommendations?: string[];
  identifiedThemes?: string[];
  researchQuestions?: string[];
}

// Knowledge Centre
export type KnowledgeCategory =
  | 'Research'
  | 'Education'
  | 'Policy'
  | 'Development'
  | 'Projects'
  | 'Publications'
  | 'Institutional Documents'
  | 'Ghana'
  | 'Africa'
  | 'International';

export type KnowledgeStatus = 'Draft' | 'Under Review' | 'Verified' | 'Archived';

export type KnowledgeSourceType =
  | 'EAI Research'
  | 'Government Publication'
  | 'Legislation / Regulation'
  | 'International Organization'
  | 'Academic / Scholarly Source'
  | 'NGO / Civil Society Publication'
  | 'Dataset / Statistical Source'
  | 'Policy Document'
  | 'Community / Field Evidence'
  | 'Other';

export interface KnowledgeItem {
  id: string;
  code: string;
  title: string;
  category: KnowledgeCategory;
  issuingBody: string;
  year: number;
  abstract: string;
  keyInsights: string[];
  tags: string[];
  citationsCount: number;
  accessTier: 'Public' | 'Internal' | 'Restricted';
  verifiedSourceUrl?: string;
  summary: string;

  // EAI Phase 2 - Step 2 Institutional Knowledge & Evidence Curation
  strategicPillar?: StrategicPillar;
  status?: KnowledgeStatus;
  sourceType?: KnowledgeSourceType;
  verificationNotes?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  archivedAt?: string;
  archivedBy?: string;

  // Cross-entity references (optional & non-fabricated)
  relatedProjectIds?: string[];
  relatedResearchIds?: string[];
  relatedReportIds?: string[];

  // Author & Audit metadata
  createdById?: string;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Project Workspace
export type ProjectStatus = 'Planning' | 'Active' | 'On Hold' | 'Completed';

export interface ProjectTask {
  id: string;
  title: string;
  assignedTo: string;
  dueDate: string;
  status: 'todo' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
}

export interface ProjectActivity {
  id: string;
  timestamp: string;
  user: string;
  description: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  description: string;
  strategicPillar?: StrategicPillar;
  projectType?: NGOProjectType;
  researchLead: string;
  leadInvestigatorId?: string;
  teamMembers: string[];
  teamMemberIds?: string[];
  status: ProjectStatus;
  startDate: string;
  endDate: string;
  documentsCount: number;
  reportsCount: number;
  tasks: ProjectTask[];
  notes?: string;
  activity: ProjectActivity[];
  grantAmountGHS?: number;
  progressPercent?: number;

  // NGO-Specific Advocacy Fields
  targetCommunities?: string[];
  targetBeneficiaries?: string;
  geographicalFocus?: string;
  advocacyObjective?: string;
  policyIssue?: string;
  stakeholders?: string[];
  coalitionPartners?: string[];
  governmentInstitutions?: string[];
  publicAdvocacyStatus?: PublicAdvocacyStatus;
  impactMilestones?: ImpactMilestone[];
}

// Reports & NGO Advocacy Documents
export type ReportType =
  | 'Research Report'
  | 'Project Report'
  | 'Executive Brief'
  | 'Policy Brief'
  | 'Meeting Report'
  | 'Progress Report'
  | 'Executive Summary'
  | 'Legislative Petition'
  | 'Ministerial Memorandum'
  | 'Community Briefing'
  | 'Policy Position Paper';

export type InstitutionalPositionStatus =
  | 'Draft / Working Document'
  | 'Approved Institutional Position';

export interface ReportItem {
  id: string;
  title: string;
  type: ReportType;
  strategicPillar?: StrategicPillar;
  purpose: string;
  audience: string;
  length: 'Brief (1-2 pages)' | 'Standard (3-5 pages)' | 'Comprehensive (6+ pages)' | string;
  tone: 'Academic Rigorous' | 'Policy Action-Oriented' | 'Executive High-Level' | 'Institutional Formal' | 'Community Accessible' | string;
  sourceDocuments: string[];
  keyPoints: string[];
  content: string;
  status: 'draft' | 'finalized';
  author: string;
  authorId: string;
  createdAt: string;
  updatedAt: string;
  tags: string[];
  projectId?: string;

  // NGO Advocacy & Institutional Position Extensions (Optional)
  policyIssue?: string;
  targetEntity?: string;
  geographicalFocus?: string;
  institutionalPositionStatus?: InstitutionalPositionStatus;
  templateId?: string;
  selectedKnowledgeIds?: string[];
  selectedResearchIds?: string[];
  selectedDatasetIds?: string[];
  selectedEvidenceIds?: string[];
  approvedBy?: string;
  approvedAt?: string;
  approvalNotes?: string;
}

// EAI Phase 2 - Step 4: Evidence & Data Intelligence Foundation
export type EvidenceSourceType =
  | 'Dataset'
  | 'Research Dossier'
  | 'Institutional Knowledge'
  | 'Document'
  | 'Project Evidence';

export type EvidenceStatus =
  | 'Draft'
  | 'Extracted'
  | 'Verified'
  | 'Superseded';

export interface EvidenceItem {
  id: string;
  title: string;
  sourceType: EvidenceSourceType;
  sourceId: string;
  sourceTitle: string;
  description?: string;
  finding: string;
  indicator?: string;
  value?: string | number;
  unit?: string;
  geographicScope?: string;
  populationScope?: string;
  strategicPillar: StrategicPillar;
  projectId?: string;
  researchId?: string;
  datasetId?: string;
  documentId?: string;
  knowledgeId?: string;
  methodology?: string;
  evidenceStatus: EvidenceStatus;
  limitations?: string;
  citation?: string;
  createdAt: string;
  updatedAt: string;
  createdById?: string;
  createdByName?: string;
  verifiedBy?: string;
  verifiedAt?: string;
}

export interface CrossTabResult {
  datasetId: string;
  datasetName: string;
  rowField: string;
  colField: string;
  rowCategories: string[];
  colCategories: string[];
  matrix: Record<string, Record<string, number>>;
  rowTotals: Record<string, number>;
  colTotals: Record<string, number>;
  grandTotal: number;
  summaryNote: string;
}

export interface EvidenceComparisonSynthesis {
  evidenceIds: string[];
  evidenceItems: EvidenceItem[];
  agreements: string[];
  disagreements: string[];
  populationDifferences: string[];
  geographicDifferences: string[];
  methodologicalDifferences: string[];
  measurementComparability: {
    comparable: boolean;
    notes: string;
  };
  evidenceGaps: string[];
  synthesisMarkdown?: string;
}

// Phase 2 Step 5: Institutional Intelligence & Decision Support
export type InstitutionalIssueStatus =
  | 'Open'
  | 'Under Investigation'
  | 'Evidence Sufficient'
  | 'Evidence Gap'
  | 'Monitoring'
  | 'Closed';

export interface InstitutionalIntelligenceBrief {
  id: string;
  issueId: string;
  issueTitle: string;
  strategicPillar: StrategicPillar;
  policyArea: string;
  generatedAt: string;
  generatedBy: string;
  status: InstitutionalIssueStatus;
  executiveSummary: string;
  evidenceFindings: string;
  researchFindings: string;
  projectActivities: string;
  uncertaintiesAndConflicts: string;
  evidenceGaps: {
    confirmedGaps: string[];
    potentialGaps: string[];
    conflicts: string[];
  };
  institutionalConsiderations: string;
  provenanceRegister: Array<{
    type: 'Evidence' | 'Research' | 'Project' | 'Document' | 'Knowledge' | 'Dataset' | 'Report';
    id: string;
    title: string;
    status?: string;
    citation?: string;
    provenanceNote?: string;
  }>;
}

export interface InstitutionalIssue {
  id: string;
  title: string;
  description: string;
  strategicPillar: StrategicPillar;
  policyArea: string;
  geographicScope?: string;
  affectedPopulation?: string;
  status: InstitutionalIssueStatus;
  relatedProjectIds: string[];
  relatedResearchIds: string[];
  relatedEvidenceIds: string[];
  relatedReportIds: string[];
  relatedKnowledgeIds: string[];
  relatedDocumentIds?: string[];
  relatedDatasetIds?: string[];
  createdById?: string;
  createdByName?: string;
  createdAt: string;
  updatedAt: string;
  evidenceGapNotes?: string;
  latestBrief?: InstitutionalIntelligenceBrief;
}

// Phase 2 Step 6: Institutional Research & Policy Monitoring
export type PolicyMonitoringStatus =
  | 'Draft'
  | 'Active Monitoring'
  | 'Under Review'
  | 'Verified'
  | 'Escalated'
  | 'Archived';

export type PolicyMonitoringPriority =
  | 'Low'
  | 'Medium'
  | 'High'
  | 'Critical';

export type PolicyMonitoringType =
  | 'Legislative Bill / Act'
  | 'Ministerial Policy / Directive'
  | 'Budgetary / Fiscal Allocation'
  | 'Regulatory Standard / Framework'
  | 'Public Program Implementation'
  | 'Judicial / Constitutional Matter'
  | 'Continental / Regional Framework';

export interface PolicyMonitoringBrief {
  id: string;
  policyId: string;
  policyTitle: string;
  strategicPillar: StrategicPillar;
  policyArea: string;
  generatedAt: string;
  generatedBy: string;
  sourceEngine: string;
  contentMarkdown: string;
  provenanceRegister: Array<{
    type: 'PolicyObservation' | 'Evidence' | 'Research' | 'Issue' | 'Project' | 'Report' | 'Knowledge' | 'Document' | 'Dataset';
    id: string;
    title: string;
    status?: string;
    note?: string;
  }>;
}

export interface PolicyMonitoringItem {
  id: string;
  title: string;
  description: string;
  strategicPillar: StrategicPillar;
  policyArea: string;
  monitoringType: PolicyMonitoringType;
  status: PolicyMonitoringStatus;
  priority: PolicyMonitoringPriority;
  institutionOrBody: string;
  geographicScope: string;
  affectedPopulation?: string;
  referenceNumberOrCode?: string;
  sourceUrl?: string;
  keyDevelopments: string[];
  implementationInfo?: string;
  policyImplications?: string;
  advocacyPosition?: string;
  effectiveOrObservedDate?: string;
  nextReviewDate?: string;
  previousObservationId?: string;

  // Verification & Escalation Governance
  verificationNotes?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  escalatedBy?: string;
  escalatedAt?: string;
  escalationReason?: string;

  // Cross-entity Institutional Traceability Links
  relatedIssueIds: string[];
  relatedResearchIds: string[];
  relatedEvidenceIds: string[];
  relatedProjectIds: string[];
  relatedReportIds: string[];
  relatedKnowledgeIds: string[];
  relatedDocumentIds: string[];
  relatedDatasetIds?: string[];

  // AI-Assisted Monitoring Brief (Analytical Support Only)
  latestMonitoringBrief?: PolicyMonitoringBrief;

  // Audit & Author Metadata
  createdById?: string;
  createdByName?: string;
  createdAt: string;
  updatedAt: string;
}

// Data Analysis
export interface ColumnMetadata {
  name: string;
  type: 'numeric' | 'categorical' | 'date' | 'text';
  missingCount: number;
  uniqueCount: number;
  mean?: number;
  median?: number;
  min?: number;
  max?: number;
  stdDev?: number;
  stats?: {
    mean?: number;
    median?: number;
    min?: number;
    max?: number;
    stdDev?: number;
    mode?: string;
    frequentValues?: { val: string; count: number }[];
  };
}

export interface DatasetItem {
  id: string;
  name: string;
  uploadedAt: string;
  uploadedBy: string;
  rowCount: number;
  columnCount: number;
  missingCells?: number;
  columns: ColumnMetadata[];
  rawData: Record<string, any>[];
  rawRows?: Record<string, any>[];
  fileName: string;
  fileSize: string;
  summaryObservations: string[];
  aiInterpretations: {
    query: string;
    interpretation: string;
    timestamp: string;
  }[];
}

// Notifications
export type NotificationCategory = 'research' | 'report' | 'document' | 'project' | 'team' | 'system';

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  timestamp: string;
  read: boolean;
  linkTab?: PrimaryTab | SecondaryTab;
  userId?: string;
}

// Audit Log
export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorEmail: string;
  actorRole: UserRole;
  action: string;
  details: string;
}

// Specialized AI Assistants
export type SpecializedAssistant =
  | 'Research Assistant'
  | 'Document Analyst'
  | 'Report Assistant'
  | 'Knowledge Assistant'
  | 'Data Analyst'
  | 'Project Assistant';

// Compatibility aliases
export type ColumnAnalysis = ColumnMetadata;
export type ResearchProject = ProjectItem;
export type WorkingPaper = ResearchItem;
export type KnowledgeDocument = KnowledgeItem;
export type ManuscriptStage = 'draft' | 'in_review' | 'completed';
export interface ReviewTask {
  id: string;
  paperId: string;
  paperTitle: string;
  authorName: string;
  reviewerId: string;
  reviewerName: string;
  status: 'pending' | 'in-review' | 'approved' | 'revision-requested' | 'completed';
  dueDate: string;
  submittedDate: string;
  methodologyScore?: number;
  integrityScore?: number;
  comments?: string;
}

// Phase 2 Step 7: Executive Intelligence & Strategic Dashboard
export interface ExecutiveAttentionItem {
  id: string;
  sourceModule: 'policy_monitoring' | 'institutional_issues' | 'research' | 'evidence' | 'projects' | 'reports';
  sourceRecordId: string;
  title: string;
  category: 'Escalated Item' | 'Review Required' | 'Monitoring Required' | 'Documented Gap';
  severity: 'critical' | 'high' | 'medium' | 'info';
  status: string;
  strategicPillar?: StrategicPillar;
  reasonForAttention: string;
  relevantDate?: string;
  linkTab: NavigationTab;
  linkId?: string;
}

export interface PillarActivityBreakdown {
  pillar: StrategicPillar;
  totalRecords: number;
  activeRecords: number;
  percentageOfActivity: number;
  descriptiveNarrative: string;
  counts: {
    projects: number;
    research: number;
    evidence: number;
    issues: number;
    policyMonitoring: number;
    reports: number;
  };
}

export interface IntelligenceHealthSnapshot {
  evidenceMaturityScore: number;
  verifiedEvidenceCount: number;
  totalEvidenceCount: number;
  evidenceGapsCount: number;
  researchGapsCount: number;
  activeResearchCount: number;
  totalResearchCount: number;
  openIssuesCount: number;
  totalIssuesCount: number;
  monitoredPoliciesCount: number;
  escalatedPoliciesCount: number;
  totalPoliciesCount: number;
  totalProjectsCount: number;
  activeProjectsCount: number;
  totalReportsCount: number;
  totalKnowledgeCount: number;
  totalDocumentsCount: number;
}

export interface RecentInstitutionalActivityItem {
  id: string;
  sourceModule:
    | 'projects'
    | 'research'
    | 'evidence'
    | 'institutional_issues'
    | 'policy_monitoring'
    | 'reports'
    | 'documents'
    | 'knowledge'
    | 'audit_logs';
  sourceRecordId: string;
  title: string;
  action: string;
  actorName?: string;
  strategicPillar?: StrategicPillar;
  timestamp: string;
  linkTab: NavigationTab;
  linkId?: string;
}

export interface ExecutiveDashboardSnapshot {
  generatedAt: string;
  totalInstitutionalRecords: number;
  activeInitiativesCount: number;
  pillarBreakdown: Record<StrategicPillar, PillarActivityBreakdown>;
  health: IntelligenceHealthSnapshot;
  attentionItems: ExecutiveAttentionItem[];
  recentActivity: RecentInstitutionalActivityItem[];
  // Phase 2 Step 7 Part 2 Extensions
  periodComparison: ExecutivePeriodComparison;
  trends: AdvancedActivityTrends;
  policyAnalytics: PolicyMonitoringTrendAnalytics;
  gapsSummary: ExecutiveGapsSummary;
}

// Phase 2 Step 7 Part 2: Comparative Period & Trend Types
export type ComparisonTrendDirection =
  | 'Increased'
  | 'Decreased'
  | 'Unchanged'
  | 'No sufficient historical data';

export interface PeriodComparisonMetric {
  metricId: string;
  label: string;
  currentValue: number;
  previousValue: number | null;
  change: number | null;
  percentageChange: number | null;
  trend: ComparisonTrendDirection;
  neutralDescription: string;
  category: 'records' | 'evidence' | 'policy' | 'issues' | 'research' | 'attention';
}

export interface ExecutivePeriodComparison {
  periodType: '7d' | '30d' | '90d';
  currentWindowLabel: string;
  previousWindowLabel: string;
  hasSufficientHistoricalData: boolean;
  insufficientDataReason?: string;
  metrics: PeriodComparisonMetric[];
}

export interface HistoricalActivityBucket {
  periodLabel: string;
  startDate: string;
  endDate: string;
  projectsCount: number;
  researchCount: number;
  evidenceCount: number;
  issuesCount: number;
  policyMonitoringCount: number;
  reportsCount: number;
  documentsCount: number;
  knowledgeCount: number;
  datasetsCount: number;
  totalActivityCount: number;
}

export interface AdvancedActivityTrends {
  timeHorizon: '7d' | '30d' | '90d' | 'ALL';
  hasSufficientData: boolean;
  statusNote: string;
  buckets: HistoricalActivityBucket[];
  moduleBreakdown: Record<string, number>;
}

export interface PolicyMonitoringTrendAnalytics {
  totalMonitored: number;
  byStatus: {
    Draft: number;
    'Active Monitoring': number;
    'Under Review': number;
    Verified: number;
    Escalated: number;
    Archived: number;
  };
  byPriority: {
    Critical: number;
    High: number;
    Medium: number;
    Low: number;
  };
  byMonitoringType: Record<string, number>;
  byGeographicScope: Record<string, number>;
  verifiedRatioPercent: number;
  withEvidenceRatioPercent: number;
  withResearchRatioPercent: number;
  documentedObservationsCount: number;
  substantiveChangesDetectedCount: number;
}

export interface ExecutiveGapDocketItem {
  id: string;
  title: string;
  module: string;
  type: 'Evidence Gap' | 'Research Gap' | 'Implementation Uncertainty' | 'Monitoring Uncertainty';
  pillar?: StrategicPillar;
  description: string;
  linkTab: NavigationTab;
  linkId?: string;
}

export interface ExecutiveGapsSummary {
  evidenceGapsCount: number;
  researchGapsCount: number;
  unverifiedEvidenceCount: number;
  supersededEvidenceCount: number;
  escalatedPoliciesCount: number;
  unresolvedIssuesCount: number;
  gapsList: ExecutiveGapDocketItem[];
}

export interface ExecutiveIntelligenceBrief {
  id: string;
  generatedAt: string;
  title: string;
  periodLabel: string;
  selectedPillar?: StrategicPillar | 'ALL';
  generatedByRole: UserRole;
  generatedByName: string;
  governanceNotice: string;
  contentMarkdown: string;
  provenanceRecordsCount: number;
  provenanceSummary: {
    projects: number;
    research: number;
    evidence: number;
    issues: number;
    policies: number;
    reports: number;
    documents: number;
    knowledge: number;
    datasets: number;
  };
}

