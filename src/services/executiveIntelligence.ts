// Executive Intelligence & Strategic Dashboard Analytics Engine
// Educate Africa Institute (EAI) - Phase 2 Step 7 Part 1
//
// Rules strictly enforced:
// 1. Fully deterministic calculations from live Firestore collections (no AI for counters or percentages).
// 2. Strict adherence to EAI's four canonical strategic pillars (Education, Social Equality & Justice, Policy Reform & Advocacy, AI & Emerging Technology).
// 3. Clear distinction between FACT (direct database metrics), ANALYSIS (deterministic aggregations), and UNCERTAINTY (unresolved/missing items).
// 4. Reuse canonical evaluateEvidenceMaturity() from intelligenceAnalysis.ts.
// 5. Executive Attention surfaces documented items needing human review (escalations, gaps, deadlines).
// 6. Descriptive narratives: Describes activity neutrally without ranking pillars or declaring winners.

import {
  ProjectItem,
  ResearchItem,
  EvidenceItem,
  InstitutionalIssue,
  PolicyMonitoringItem,
  ReportItem,
  KnowledgeItem,
  DocumentItem,
  DatasetItem,
  AuditLogEntry,
  StrategicPillar,
  ExecutiveDashboardSnapshot,
  ExecutiveAttentionItem,
  PillarActivityBreakdown,
  IntelligenceHealthSnapshot,
  RecentInstitutionalActivityItem,
  ExecutivePeriodComparison,
  PeriodComparisonMetric,
  ComparisonTrendDirection,
  AdvancedActivityTrends,
  HistoricalActivityBucket,
  PolicyMonitoringTrendAnalytics,
  ExecutiveGapsSummary,
  ExecutiveGapDocketItem,
} from '../types';
import { STRATEGIC_PILLARS } from '../data/strategicPillars';
import { evaluateEvidenceMaturity } from './intelligenceAnalysis';
import { comparePolicyObservations } from './policyMonitoringAnalysis';

export interface ExecutiveFilterOptions {
  pillar?: StrategicPillar | 'ALL';
  priority?: 'ALL' | 'Critical' | 'High' | 'Medium' | 'Low';
  sourceModule?:
    | 'ALL'
    | 'projects'
    | 'research'
    | 'evidence'
    | 'issues'
    | 'policy_monitoring'
    | 'reports'
    | 'documents'
    | 'knowledge';
  timeHorizon?: 'ALL' | '7d' | '30d' | '90d';
}

function parseIsoTimestamp(val?: string | null): number | null {
  if (!val) return null;
  const time = new Date(val).getTime();
  return isNaN(time) ? null : time;
}

function isWithinTimeHorizon(val?: string | null, horizon?: 'ALL' | '7d' | '30d' | '90d'): boolean {
  if (!horizon || horizon === 'ALL') return true;
  const t = parseIsoTimestamp(val);
  if (!t) return true; // keep if timestamp missing rather than dropping legitimate record
  const now = Date.now();
  const diffDays = (now - t) / (1000 * 60 * 60 * 24);
  if (horizon === '7d') return diffDays <= 7;
  if (horizon === '30d') return diffDays <= 30;
  if (horizon === '90d') return diffDays <= 90;
  return true;
}

/**
 * Descriptive narrative generator for a strategic pillar
 * Explains active institutional operations neutrally without competitive rankings.
 */
export function getPillarDescriptiveNarrative(
  pillar: StrategicPillar,
  total: number,
  active: number,
  counts: PillarActivityBreakdown['counts']
): string {
  if (total === 0) {
    return `No active institutional records are currently logged under ${pillar}.`;
  }

  const parts: string[] = [];
  if (counts.policyMonitoring > 0) {
    parts.push(`${counts.policyMonitoring} monitored policy instrument(s)`);
  }
  if (counts.research > 0) {
    parts.push(`${counts.research} research dossier(s)`);
  }
  if (counts.evidence > 0) {
    parts.push(`${counts.evidence} empirical evidence record(s)`);
  }
  if (counts.projects > 0) {
    parts.push(`${counts.projects} advocacy or field project(s)`);
  }
  if (counts.issues > 0) {
    parts.push(`${counts.issues} institutional issue(s)`);
  }
  if (counts.reports > 0) {
    parts.push(`${counts.reports} published report(s)`);
  }

  return `${pillar} currently encompasses ${total} recorded institutional artifact(s) (${active} active) spanning ${parts.join(', ')}.`;
}

/**
 * Deterministic Executive Attention Engine
 * Evaluates live institutional state and identifies documented items requiring human review.
 */
export function evaluateExecutiveAttentionItems(
  policyItems: PolicyMonitoringItem[],
  issues: InstitutionalIssue[],
  research: ResearchItem[],
  projects: ProjectItem[],
  evidence: EvidenceItem[],
  reports: ReportItem[]
): ExecutiveAttentionItem[] {
  const items: ExecutiveAttentionItem[] = [];
  const now = Date.now();

  // 1. Policy Monitoring: Escalated records (Critical priority)
  for (const pol of policyItems) {
    if (pol.status === 'Escalated' || pol.priority === 'Critical') {
      items.push({
        id: `att-pol-esc-${pol.id}`,
        sourceModule: 'policy_monitoring',
        sourceRecordId: pol.id,
        title: pol.title,
        category: 'Escalated Item',
        severity: 'critical',
        status: pol.status,
        strategicPillar: pol.strategicPillar,
        reasonForAttention: pol.escalationReason
          ? `Escalated to leadership: ${pol.escalationReason}`
          : `Critical priority policy monitoring record under active institutional oversight.`,
        relevantDate: pol.effectiveOrObservedDate || pol.updatedAt,
        linkTab: 'policy-monitoring',
        linkId: pol.id,
      });
    } else if (pol.status === 'Active Monitoring' && (!pol.relatedEvidenceIds || pol.relatedEvidenceIds.length === 0)) {
      items.push({
        id: `att-pol-gap-${pol.id}`,
        sourceModule: 'policy_monitoring',
        sourceRecordId: pol.id,
        title: pol.title,
        category: 'Documented Gap',
        severity: 'high',
        status: pol.status,
        strategicPillar: pol.strategicPillar,
        reasonForAttention: 'Active policy monitoring item has zero linked empirical evidence records to corroborate ground execution.',
        relevantDate: pol.effectiveOrObservedDate || pol.updatedAt,
        linkTab: 'policy-monitoring',
        linkId: pol.id,
      });
    }

    // Upcoming effective or review date (within 30 days)
    if (pol.effectiveOrObservedDate) {
      const effTime = parseIsoTimestamp(pol.effectiveOrObservedDate);
      if (effTime) {
        const diffDays = (effTime - now) / (1000 * 60 * 60 * 24);
        if (diffDays >= -1 && diffDays <= 30 && pol.status !== 'Archived') {
          items.push({
            id: `att-pol-eff-${pol.id}`,
            sourceModule: 'policy_monitoring',
            sourceRecordId: pol.id,
            title: pol.title,
            category: 'Review Required',
            severity: diffDays <= 7 ? 'high' : 'medium',
            status: pol.status,
            strategicPillar: pol.strategicPillar,
            reasonForAttention: `Effective or review date approaching (${pol.effectiveOrObservedDate}, ~${Math.max(0, Math.round(diffDays))} days remaining).`,
            relevantDate: pol.effectiveOrObservedDate,
            linkTab: 'policy-monitoring',
            linkId: pol.id,
          });
        }
      }
    }
  }

  // 2. Institutional Issues: Unresolved Evidence Gaps
  for (const iss of issues) {
    if (iss.status === 'Evidence Gap' || (!iss.relatedEvidenceIds || iss.relatedEvidenceIds.length === 0)) {
      items.push({
        id: `att-iss-gap-${iss.id}`,
        sourceModule: 'institutional_issues',
        sourceRecordId: iss.id,
        title: iss.title,
        category: 'Documented Gap',
        severity: 'high',
        status: iss.status,
        strategicPillar: iss.strategicPillar,
        reasonForAttention: iss.evidenceGapNotes || 'Institutional issue is flagged with an empirical evidence gap requiring investigation.',
        relevantDate: iss.updatedAt || iss.createdAt,
        linkTab: 'decision-support',
        linkId: iss.id,
      });
    }
  }

  // 3. Research: In-review manuscripts or dossiers requiring supervisory certification
  for (const res of research) {
    if (res.status === 'in_review') {
      items.push({
        id: `att-res-rev-${res.id}`,
        sourceModule: 'research',
        sourceRecordId: res.id,
        title: res.title,
        category: 'Review Required',
        severity: 'medium',
        status: 'In Review',
        strategicPillar: res.strategicPillar,
        reasonForAttention: `Research dossier submitted by ${res.authorName} is pending supervisory review and verification.`,
        relevantDate: res.updatedAt || res.createdAt,
        linkTab: 'research',
        linkId: res.id,
      });
    }
  }

  // 4. Projects: Active initiatives with overdue impact milestones or on-hold status
  for (const prj of projects) {
    if (prj.status === 'On Hold') {
      items.push({
        id: `att-prj-hold-${prj.id}`,
        sourceModule: 'projects',
        sourceRecordId: prj.id,
        title: prj.name,
        category: 'Monitoring Required',
        severity: 'medium',
        status: 'On Hold',
        strategicPillar: prj.strategicPillar,
        reasonForAttention: 'Project operations paused / on hold. Requires leadership review to resume milestones.',
        relevantDate: prj.startDate,
        linkTab: 'projects',
        linkId: prj.id,
      });
    }
  }

  // Sort: Critical -> High -> Medium -> Info
  const severityRank: Record<string, number> = { critical: 0, high: 1, medium: 2, info: 3 };
  items.sort((a, b) => severityRank[a.severity] - severityRank[b.severity]);

  return items;
}

/**
 * Deterministic Recent Institutional Activity Feed
 * Extracts authentic timestamped activity from live collections without inventing dates.
 */
export function extractRecentInstitutionalActivity(
  projects: ProjectItem[],
  research: ResearchItem[],
  evidence: EvidenceItem[],
  issues: InstitutionalIssue[],
  policyItems: PolicyMonitoringItem[],
  reports: ReportItem[],
  documents: DocumentItem[],
  knowledge: KnowledgeItem[],
  auditLogs: AuditLogEntry[] = []
): RecentInstitutionalActivityItem[] {
  const feed: RecentInstitutionalActivityItem[] = [];

  // Policy Monitoring
  for (const pol of policyItems) {
    const ts = pol.updatedAt || pol.createdAt;
    if (ts) {
      feed.push({
        id: `act-pol-${pol.id}`,
        sourceModule: 'policy_monitoring',
        sourceRecordId: pol.id,
        title: pol.title,
        action: pol.status === 'Verified' ? 'Policy Monitoring Certified' : `Policy Observation (${pol.status})`,
        actorName: pol.createdByName || pol.verifiedBy,
        strategicPillar: pol.strategicPillar,
        timestamp: ts,
        linkTab: 'policy-monitoring',
        linkId: pol.id,
      });
    }
  }

  // Institutional Issues
  for (const iss of issues) {
    const ts = iss.updatedAt || iss.createdAt;
    if (ts) {
      feed.push({
        id: `act-iss-${iss.id}`,
        sourceModule: 'institutional_issues',
        sourceRecordId: iss.id,
        title: iss.title,
        action: `Issue Logged (${iss.status})`,
        actorName: iss.createdByName,
        strategicPillar: iss.strategicPillar,
        timestamp: ts,
        linkTab: 'decision-support',
        linkId: iss.id,
      });
    }
  }

  // Evidence
  for (const ev of evidence) {
    const ts = ev.updatedAt || ev.createdAt;
    if (ts) {
      feed.push({
        id: `act-ev-${ev.id}`,
        sourceModule: 'evidence',
        sourceRecordId: ev.id,
        title: ev.title,
        action: `Evidence Recorded (${ev.evidenceStatus})`,
        strategicPillar: ev.strategicPillar,
        timestamp: ts,
        linkTab: 'decision-support',
      });
    }
  }

  // Research
  for (const r of research) {
    const ts = r.updatedAt || r.createdAt;
    if (ts) {
      feed.push({
        id: `act-res-${r.id}`,
        sourceModule: 'research',
        sourceRecordId: r.id,
        title: r.title,
        action: `Research Dossier (${r.status})`,
        actorName: r.authorName,
        strategicPillar: r.strategicPillar,
        timestamp: ts,
        linkTab: 'research',
        linkId: r.id,
      });
    }
  }

  // Projects
  for (const p of projects) {
    const latestAct = p.activity && p.activity.length > 0 ? p.activity[0] : null;
    const ts = latestAct?.timestamp || p.startDate;
    if (ts) {
      feed.push({
        id: `act-prj-${p.id}`,
        sourceModule: 'projects',
        sourceRecordId: p.id,
        title: p.name,
        action: latestAct?.description || `Project Active (${p.status})`,
        actorName: latestAct?.user || p.researchLead,
        strategicPillar: p.strategicPillar,
        timestamp: ts,
        linkTab: 'projects',
        linkId: p.id,
      });
    }
  }

  // Reports
  for (const rep of reports) {
    const ts = rep.updatedAt || rep.createdAt;
    if (ts) {
      feed.push({
        id: `act-rep-${rep.id}`,
        sourceModule: 'reports',
        sourceRecordId: rep.id,
        title: rep.title,
        action: `Policy Brief / Report (${rep.status})`,
        actorName: rep.author,
        timestamp: ts,
        linkTab: 'reports',
        linkId: rep.id,
      });
    }
  }

  // Documents
  for (const docItem of documents) {
    if (docItem.dateAdded) {
      feed.push({
        id: `act-doc-${docItem.id}`,
        sourceModule: 'documents',
        sourceRecordId: docItem.id,
        title: docItem.name,
        action: `Document Indexed (${docItem.type})`,
        actorName: docItem.owner,
        timestamp: docItem.dateAdded,
        linkTab: 'documents',
        linkId: docItem.id,
      });
    }
  }

  // Audit Logs (recent 10 entries)
  for (const log of auditLogs.slice(0, 10)) {
    feed.push({
      id: `act-aud-${log.id}`,
      sourceModule: 'audit_logs',
      sourceRecordId: log.id,
      title: log.details || log.action,
      action: log.action,
      actorName: log.actorName,
      timestamp: log.timestamp,
      linkTab: 'overview',
    });
  }

  // Sort descending by timestamp
  feed.sort((a, b) => {
    const ta = parseIsoTimestamp(a.timestamp) || 0;
    const tb = parseIsoTimestamp(b.timestamp) || 0;
    return tb - ta;
  });

  return feed.slice(0, 20);
}

/**
 * Core Executive Dashboard Snapshot Computation
 * Purely deterministic calculation aggregating live Firestore records in memory.
 */
export function computeExecutiveDashboardSnapshot(
  projects: ProjectItem[],
  researchItems: ResearchItem[],
  evidenceItems: EvidenceItem[],
  institutionalIssues: InstitutionalIssue[],
  policyMonitoringItems: PolicyMonitoringItem[],
  reports: ReportItem[],
  knowledgeItems: KnowledgeItem[],
  documents: DocumentItem[],
  datasets: DatasetItem[] = [],
  auditLogs: AuditLogEntry[] = [],
  filters: ExecutiveFilterOptions = {}
): ExecutiveDashboardSnapshot {
  // Apply filters
  const filteredProjects = projects.filter((p) => {
    if (filters.pillar && filters.pillar !== 'ALL' && p.strategicPillar !== filters.pillar) return false;
    if (filters.timeHorizon && !isWithinTimeHorizon(p.startDate, filters.timeHorizon)) return false;
    return true;
  });

  const filteredResearch = researchItems.filter((r) => {
    if (filters.pillar && filters.pillar !== 'ALL' && r.strategicPillar !== filters.pillar) return false;
    if (filters.timeHorizon && !isWithinTimeHorizon(r.updatedAt || r.createdAt, filters.timeHorizon)) return false;
    return true;
  });

  const filteredEvidence = evidenceItems.filter((e) => {
    if (filters.pillar && filters.pillar !== 'ALL' && e.strategicPillar !== filters.pillar) return false;
    if (filters.timeHorizon && !isWithinTimeHorizon(e.updatedAt || e.createdAt, filters.timeHorizon)) return false;
    return true;
  });

  const filteredIssues = institutionalIssues.filter((i) => {
    if (filters.pillar && filters.pillar !== 'ALL' && i.strategicPillar !== filters.pillar) return false;
    if (filters.timeHorizon && !isWithinTimeHorizon(i.updatedAt || i.createdAt, filters.timeHorizon)) return false;
    return true;
  });

  const filteredPolicyItems = policyMonitoringItems.filter((p) => {
    if (filters.pillar && filters.pillar !== 'ALL' && p.strategicPillar !== filters.pillar) return false;
    if (filters.priority && filters.priority !== 'ALL' && p.priority !== filters.priority) return false;
    if (filters.timeHorizon && !isWithinTimeHorizon(p.updatedAt || p.createdAt, filters.timeHorizon)) return false;
    return true;
  });

  const filteredReports = reports.filter((r) => {
    if (filters.timeHorizon && !isWithinTimeHorizon(r.updatedAt || r.createdAt, filters.timeHorizon)) return false;
    return true;
  });

  // Evidence maturity reuse
  const evidenceMaturity = evaluateEvidenceMaturity(filteredEvidence);

  // Strategic Pillar Breakdown (4 canonical pillars strictly)
  const canonicalPillars: StrategicPillar[] = [
    'Education',
    'Social Equality & Justice',
    'Policy Reform & Advocacy',
    'AI & Emerging Technology',
  ];

  let totalActive = 0;
  const pillarBreakdown = {} as Record<StrategicPillar, PillarActivityBreakdown>;

  for (const pillar of canonicalPillars) {
    const prjCount = filteredProjects.filter((p) => p.strategicPillar === pillar).length;
    const resCount = filteredResearch.filter((r) => r.strategicPillar === pillar).length;
    const eviCount = filteredEvidence.filter((e) => e.strategicPillar === pillar).length;
    const issCount = filteredIssues.filter((i) => i.strategicPillar === pillar).length;
    const polCount = filteredPolicyItems.filter((p) => p.strategicPillar === pillar).length;
    const repCount = filteredReports.filter((r) => (r as any).strategicPillar === pillar).length;

    const totalPillarRecords = prjCount + resCount + eviCount + issCount + polCount + repCount;

    // Active counts
    const activePrj = filteredProjects.filter((p) => p.strategicPillar === pillar && p.status === 'Active').length;
    const activeRes = filteredResearch.filter((r) => r.strategicPillar === pillar && (r.status === 'draft' || r.status === 'in_review')).length;
    const activeEvi = filteredEvidence.filter((e) => e.strategicPillar === pillar && e.evidenceStatus !== 'Superseded').length;
    const activeIss = filteredIssues.filter((i) => i.strategicPillar === pillar && i.status !== 'Closed').length;
    const activePol = filteredPolicyItems.filter((p) => p.strategicPillar === pillar && p.status !== 'Archived').length;
    const activePillarRecords = activePrj + activeRes + activeEvi + activeIss + activePol;

    totalActive += activePillarRecords;

    pillarBreakdown[pillar] = {
      pillar,
      totalRecords: totalPillarRecords,
      activeRecords: activePillarRecords,
      percentageOfActivity: 0, // calculated below once grand total is known
      descriptiveNarrative: getPillarDescriptiveNarrative(pillar, totalPillarRecords, activePillarRecords, {
        projects: prjCount,
        research: resCount,
        evidence: eviCount,
        issues: issCount,
        policyMonitoring: polCount,
        reports: repCount,
      }),
      counts: {
        projects: prjCount,
        research: resCount,
        evidence: eviCount,
        issues: issCount,
        policyMonitoring: polCount,
        reports: repCount,
      },
    };
  }

  // Calculate percentages transparently based on total activity
  const grandTotal = Object.values(pillarBreakdown).reduce((acc, curr) => acc + curr.totalRecords, 0);
  for (const pillar of canonicalPillars) {
    pillarBreakdown[pillar].percentageOfActivity =
      grandTotal > 0 ? Math.round((pillarBreakdown[pillar].totalRecords / grandTotal) * 100) : 0;
  }

  // Institutional Health Snapshot
  const evidenceGapsCount = filteredIssues.filter(
    (i) => i.status === 'Evidence Gap' || (!i.relatedEvidenceIds || i.relatedEvidenceIds.length === 0)
  ).length;

  const researchGapsCount = filteredPolicyItems.filter(
    (p) => p.status === 'Active Monitoring' && (!p.relatedResearchIds || p.relatedResearchIds.length === 0)
  ).length;

  const activeResearchCount = filteredResearch.filter((r) => r.status === 'draft' || r.status === 'in_review').length;
  const openIssuesCount = filteredIssues.filter((i) => i.status === 'Open' || i.status === 'Under Investigation').length;
  const monitoredPoliciesCount = filteredPolicyItems.filter((p) => p.status === 'Active Monitoring' || p.status === 'Under Review').length;
  const escalatedPoliciesCount = filteredPolicyItems.filter((p) => p.status === 'Escalated' || p.priority === 'Critical').length;
  const activeProjectsCount = filteredProjects.filter((p) => p.status === 'Active').length;

  const health: IntelligenceHealthSnapshot = {
    evidenceMaturityScore: evidenceMaturity.maturityScorePercent,
    verifiedEvidenceCount: evidenceMaturity.verified,
    totalEvidenceCount: filteredEvidence.length,
    evidenceGapsCount,
    researchGapsCount,
    activeResearchCount,
    totalResearchCount: filteredResearch.length,
    openIssuesCount,
    totalIssuesCount: filteredIssues.length,
    monitoredPoliciesCount,
    escalatedPoliciesCount,
    totalPoliciesCount: filteredPolicyItems.length,
    totalProjectsCount: filteredProjects.length,
    activeProjectsCount,
    totalReportsCount: filteredReports.length,
    totalKnowledgeCount: knowledgeItems.length,
    totalDocumentsCount: documents.length,
  };

  // Executive Attention Items
  const attentionItems = evaluateExecutiveAttentionItems(
    filteredPolicyItems,
    filteredIssues,
    filteredResearch,
    filteredProjects,
    filteredEvidence,
    filteredReports
  );

  // Recent Activity Feed
  const recentActivity = extractRecentInstitutionalActivity(
    filteredProjects,
    filteredResearch,
    filteredEvidence,
    filteredIssues,
    filteredPolicyItems,
    filteredReports,
    documents,
    knowledgeItems,
    auditLogs
  );

  const totalInstitutionalRecords =
    filteredProjects.length +
    filteredResearch.length +
    filteredEvidence.length +
    filteredIssues.length +
    filteredPolicyItems.length +
    filteredReports.length +
    knowledgeItems.length +
    documents.length +
    datasets.length;

  // Phase 2 Step 7 Part 2 Extensions
  const periodComparison = computePeriodComparison(
    filters.timeHorizon === '7d' ? '7d' : filters.timeHorizon === '90d' ? '90d' : '30d',
    filteredProjects,
    filteredResearch,
    filteredEvidence,
    filteredIssues,
    filteredPolicyItems,
    filteredReports
  );

  const trends = computeAdvancedActivityTrends(
    filteredProjects,
    filteredResearch,
    filteredEvidence,
    filteredIssues,
    filteredPolicyItems,
    filteredReports,
    documents,
    knowledgeItems,
    datasets,
    filters.timeHorizon || '30d'
  );

  const policyAnalytics = computePolicyMonitoringTrendAnalytics(filteredPolicyItems);

  const gapsSummary = computeExecutiveGapsSummary(
    filteredIssues,
    filteredPolicyItems,
    filteredEvidence,
    filteredResearch
  );

  return {
    generatedAt: new Date().toISOString(),
    totalInstitutionalRecords,
    activeInitiativesCount: totalActive,
    pillarBreakdown,
    health,
    attentionItems,
    recentActivity,
    periodComparison,
    trends,
    policyAnalytics,
    gapsSummary,
  };
}

/**
 * Extracts a valid epoch timestamp from any institutional record.
 */
export function getRecordTimestamp(item: any): number | null {
  if (!item) return null;
  const ts =
    item.updatedAt ||
    item.createdAt ||
    item.startDate ||
    item.dateAdded ||
    item.uploadedAt ||
    item.timestamp;
  return parseIsoTimestamp(ts);
}

/**
 * Deterministic Comparative Period Analysis (Part 2)
 * Compares current period (7d, 30d, 90d) vs immediately preceding period.
 * Strict neutral terminology: 'Increased' | 'Decreased' | 'Unchanged' | 'No sufficient historical data'
 */
export function computePeriodComparison(
  periodType: '7d' | '30d' | '90d',
  projects: ProjectItem[],
  research: ResearchItem[],
  evidence: EvidenceItem[],
  issues: InstitutionalIssue[],
  policyItems: PolicyMonitoringItem[],
  reports: ReportItem[]
): ExecutivePeriodComparison {
  const now = Date.now();
  const days = periodType === '7d' ? 7 : periodType === '30d' ? 30 : 90;
  const msInDay = 86400000;
  const currentWindowStart = now - days * msInDay;
  const previousWindowStart = now - 2 * days * msInDay;

  const inCurrent = (item: any) => {
    const t = getRecordTimestamp(item);
    return t !== null && t >= currentWindowStart && t <= now;
  };

  const inPrevious = (item: any) => {
    const t = getRecordTimestamp(item);
    return t !== null && t >= previousWindowStart && t < currentWindowStart;
  };

  const currProjects = projects.filter(inCurrent).length;
  const prevProjects = projects.filter(inPrevious).length;

  const currResearch = research.filter(inCurrent).length;
  const prevResearch = research.filter(inPrevious).length;

  const currEvidence = evidence.filter(inCurrent);
  const prevEvidence = evidence.filter(inPrevious);

  const currIssues = issues.filter(inCurrent).length;
  const prevIssues = issues.filter(inPrevious).length;

  const currPolicies = policyItems.filter(inCurrent);
  const prevPolicies = policyItems.filter(inPrevious);

  const currReports = reports.filter(inCurrent).length;
  const prevReports = reports.filter(inPrevious).length;

  const currTotal =
    currProjects + currResearch + currEvidence.length + currIssues + currPolicies.length + currReports;
  const prevTotal =
    prevProjects + prevResearch + prevEvidence.length + prevIssues + prevPolicies.length + prevReports;

  // Check if historical data exists prior to current window
  const allTimestamps = [
    ...projects.map(getRecordTimestamp),
    ...research.map(getRecordTimestamp),
    ...evidence.map(getRecordTimestamp),
    ...issues.map(getRecordTimestamp),
    ...policyItems.map(getRecordTimestamp),
    ...reports.map(getRecordTimestamp),
  ].filter((t): t is number => t !== null);

  const oldestTimestamp = allTimestamps.length > 0 ? Math.min(...allTimestamps) : null;
  const hasHistoryInPreviousWindow =
    oldestTimestamp !== null && oldestTimestamp < currentWindowStart;
  const hasSufficientHistoricalData = hasHistoryInPreviousWindow && prevTotal > 0;

  const buildMetric = (
    metricId: string,
    label: string,
    currVal: number,
    prevVal: number,
    category: PeriodComparisonMetric['category'],
    unitName: string
  ): PeriodComparisonMetric => {
    if (!hasSufficientHistoricalData && prevVal === 0 && !hasHistoryInPreviousWindow) {
      return {
        metricId,
        label,
        currentValue: currVal,
        previousValue: null,
        change: null,
        percentageChange: null,
        trend: 'No sufficient historical data',
        neutralDescription: `Current period records ${currVal} ${unitName}. Insufficient historical baseline data in the preceding ${days}-day window to establish trend direction.`,
        category,
      };
    }

    const change = currVal - prevVal;
    const percentageChange = prevVal > 0 ? Math.round((change / prevVal) * 100) : null;
    let trend: ComparisonTrendDirection = 'Unchanged';
    if (change > 0) trend = 'Increased';
    else if (change < 0) trend = 'Decreased';

    let neutralDescription = '';
    if (trend === 'Increased') {
      neutralDescription = `Recorded volume increased by ${change} ${unitName} (${prevVal} to ${currVal}${
        percentageChange !== null ? `, +${percentageChange}%` : ''
      }) relative to preceding ${days}-day window.`;
    } else if (trend === 'Decreased') {
      neutralDescription = `Recorded volume decreased by ${Math.abs(change)} ${unitName} (${prevVal} to ${currVal}${
        percentageChange !== null ? `, ${percentageChange}%` : ''
      }) relative to preceding ${days}-day window.`;
    } else {
      neutralDescription = `Recorded volume remained unchanged at ${currVal} ${unitName} between compared ${days}-day windows.`;
    }

    return {
      metricId,
      label,
      currentValue: currVal,
      previousValue: prevVal,
      change,
      percentageChange,
      trend,
      neutralDescription,
      category,
    };
  };

  const metrics: PeriodComparisonMetric[] = [
    buildMetric('rec-total', 'Overall Institutional Artifacts', currTotal, prevTotal, 'records', 'artifacts'),
    buildMetric('rec-research', 'Research Dossiers Logged', currResearch, prevResearch, 'research', 'dossiers'),
    buildMetric('rec-evidence', 'Empirical Evidence Recorded', currEvidence.length, prevEvidence.length, 'evidence', 'evidence items'),
    buildMetric('rec-policies', 'Policy Monitoring Observations', currPolicies.length, prevPolicies.length, 'policy', 'policy records'),
    buildMetric('rec-issues', 'Institutional Issues Filed', currIssues, prevIssues, 'issues', 'dockets'),
    buildMetric('rec-reports', 'Policy Briefs & Reports', currReports, prevReports, 'records', 'briefs/reports'),
  ];

  return {
    periodType,
    currentWindowLabel: `Current ${days} Days`,
    previousWindowLabel: `Prior ${days} Days (${days * 2}d–${days}d ago)`,
    hasSufficientHistoricalData,
    insufficientDataReason: !hasSufficientHistoricalData
      ? `Insufficient historical data logged in the preceding ${days}-day baseline period. Neutral reporting maintained without speculative extrapolations.`
      : undefined,
    metrics,
  };
}

/**
 * Deterministic Advanced Activity Trends (Part 2)
 * Categorizes activity timestamps into interval buckets without fabricating historical data.
 */
export function computeAdvancedActivityTrends(
  projects: ProjectItem[],
  research: ResearchItem[],
  evidence: EvidenceItem[],
  issues: InstitutionalIssue[],
  policyItems: PolicyMonitoringItem[],
  reports: ReportItem[],
  documents: DocumentItem[],
  knowledge: KnowledgeItem[],
  datasets: DatasetItem[],
  timeHorizon: '7d' | '30d' | '90d' | 'ALL' = '30d'
): AdvancedActivityTrends {
  const now = Date.now();
  const msInDay = 86400000;
  let numBuckets = 5;
  let bucketDurationMs = (30 * msInDay) / numBuckets;

  if (timeHorizon === '7d') {
    numBuckets = 7;
    bucketDurationMs = msInDay;
  } else if (timeHorizon === '30d') {
    numBuckets = 6;
    bucketDurationMs = 5 * msInDay;
  } else if (timeHorizon === '90d') {
    numBuckets = 6;
    bucketDurationMs = 15 * msInDay;
  } else {
    numBuckets = 6;
    bucketDurationMs = 30 * msInDay;
  }

  const buckets: HistoricalActivityBucket[] = [];
  for (let i = numBuckets - 1; i >= 0; i--) {
    const end = now - i * bucketDurationMs;
    const start = end - bucketDurationMs;
    const startDateStr = new Date(start).toISOString().split('T')[0];
    const endDateStr = new Date(end).toISOString().split('T')[0];

    const inBucket = (item: any) => {
      const t = getRecordTimestamp(item);
      return t !== null && t >= start && t < end;
    };

    const pCount = projects.filter(inBucket).length;
    const rCount = research.filter(inBucket).length;
    const eCount = evidence.filter(inBucket).length;
    const iCount = issues.filter(inBucket).length;
    const polCount = policyItems.filter(inBucket).length;
    const repCount = reports.filter(inBucket).length;
    const dCount = documents.filter(inBucket).length;
    const kCount = knowledge.filter(inBucket).length;
    const dsCount = datasets.filter(inBucket).length;
    const total =
      pCount + rCount + eCount + iCount + polCount + repCount + dCount + kCount + dsCount;

    buckets.push({
      periodLabel:
        timeHorizon === '7d' ? startDateStr.slice(5) : `${startDateStr.slice(5)} to ${endDateStr.slice(5)}`,
      startDate: startDateStr,
      endDate: endDateStr,
      projectsCount: pCount,
      researchCount: rCount,
      evidenceCount: eCount,
      issuesCount: iCount,
      policyMonitoringCount: polCount,
      reportsCount: repCount,
      documentsCount: dCount,
      knowledgeCount: kCount,
      datasetsCount: dsCount,
      totalActivityCount: total,
    });
  }

  const totalBucketActivity = buckets.reduce((acc, b) => acc + b.totalActivityCount, 0);
  const hasSufficientData = totalBucketActivity >= 3;

  return {
    timeHorizon,
    hasSufficientData,
    statusNote: hasSufficientData
      ? `Deterministic temporal distribution across ${numBuckets} observation intervals.`
      : 'Insufficient historical data logged across historical intervals to construct a reliable temporal trend. Neutral baseline maintained.',
    buckets,
    moduleBreakdown: {
      projects: projects.length,
      research: research.length,
      evidence: evidence.length,
      issues: issues.length,
      policyMonitoring: policyItems.length,
      reports: reports.length,
      documents: documents.length,
      knowledge: knowledge.length,
      datasets: datasets.length,
    },
  };
}

/**
 * Deterministic Policy Monitoring Trend Analytics (Part 2)
 * Reuses comparePolicyObservations from policyMonitoringAnalysis.ts.
 */
export function computePolicyMonitoringTrendAnalytics(
  policyItems: PolicyMonitoringItem[]
): PolicyMonitoringTrendAnalytics {
  const byStatus = {
    Draft: 0,
    'Active Monitoring': 0,
    'Under Review': 0,
    Verified: 0,
    Escalated: 0,
    Archived: 0,
  };

  const byPriority = {
    Critical: 0,
    High: 0,
    Medium: 0,
    Low: 0,
  };

  const byMonitoringType: Record<string, number> = {};
  const byGeographicScope: Record<string, number> = {};

  let withEvidenceCount = 0;
  let withResearchCount = 0;
  let substantiveChangesDetectedCount = 0;

  for (const pol of policyItems) {
    if (pol.status in byStatus) byStatus[pol.status as keyof typeof byStatus]++;
    if (pol.priority in byPriority) byPriority[pol.priority as keyof typeof byPriority]++;

    const mType = pol.monitoringType || 'Unclassified';
    byMonitoringType[mType] = (byMonitoringType[mType] || 0) + 1;

    const gScope = pol.geographicScope || 'National';
    byGeographicScope[gScope] = (byGeographicScope[gScope] || 0) + 1;

    if (pol.relatedEvidenceIds && pol.relatedEvidenceIds.length > 0) withEvidenceCount++;
    if (pol.relatedResearchIds && pol.relatedResearchIds.length > 0) withResearchCount++;

    // Reusing deterministic policy comparison engine
    const chg = comparePolicyObservations(pol, null);
    if (chg.hasSubstantiveChange) substantiveChangesDetectedCount++;
  }

  const total = policyItems.length;
  const verifiedRatioPercent = total > 0 ? Math.round((byStatus.Verified / total) * 100) : 0;
  const withEvidenceRatioPercent = total > 0 ? Math.round((withEvidenceCount / total) * 100) : 0;
  const withResearchRatioPercent = total > 0 ? Math.round((withResearchCount / total) * 100) : 0;

  return {
    totalMonitored: total,
    byStatus,
    byPriority,
    byMonitoringType,
    byGeographicScope,
    verifiedRatioPercent,
    withEvidenceRatioPercent,
    withResearchRatioPercent,
    documentedObservationsCount: total,
    substantiveChangesDetectedCount,
  };
}

/**
 * Deterministic Executive Gaps Summary (Part 2)
 * Aggregates empirical gaps, research gaps, unverified evidence, and implementation uncertainties.
 */
export function computeExecutiveGapsSummary(
  issues: InstitutionalIssue[],
  policyItems: PolicyMonitoringItem[],
  evidence: EvidenceItem[],
  research: ResearchItem[]
): ExecutiveGapsSummary {
  const gapsList: ExecutiveGapDocketItem[] = [];

  let evidenceGapsCount = 0;
  for (const iss of issues) {
    if (iss.status === 'Evidence Gap' || (!iss.relatedEvidenceIds || iss.relatedEvidenceIds.length === 0)) {
      evidenceGapsCount++;
      gapsList.push({
        id: `gap-iss-${iss.id}`,
        title: iss.title,
        module: 'institutional_issues',
        type: 'Evidence Gap',
        pillar: iss.strategicPillar,
        description: iss.evidenceGapNotes || 'Institutional issue lacks linked empirical evidence to corroborate findings.',
        linkTab: 'decision-support',
        linkId: iss.id,
      });
    }
  }

  let researchGapsCount = 0;
  let escalatedPoliciesCount = 0;
  for (const pol of policyItems) {
    if (pol.status === 'Active Monitoring' && (!pol.relatedResearchIds || pol.relatedResearchIds.length === 0)) {
      researchGapsCount++;
      gapsList.push({
        id: `gap-pol-res-${pol.id}`,
        title: pol.title,
        module: 'policy_monitoring',
        type: 'Research Gap',
        pillar: pol.strategicPillar,
        description: 'Active policy instrument has no linked EAI research dossiers providing conceptual or empirical framework.',
        linkTab: 'policy-monitoring',
        linkId: pol.id,
      });
    }
    if (pol.status === 'Escalated' || pol.priority === 'Critical') {
      escalatedPoliciesCount++;
      gapsList.push({
        id: `gap-pol-esc-${pol.id}`,
        title: pol.title,
        module: 'policy_monitoring',
        type: 'Implementation Uncertainty',
        pillar: pol.strategicPillar,
        description: pol.escalationReason || 'Policy instrument flagged with critical priority or leadership escalation.',
        linkTab: 'policy-monitoring',
        linkId: pol.id,
      });
    }
  }

  let unverifiedEvidenceCount = 0;
  let supersededEvidenceCount = 0;
  for (const ev of evidence) {
    if (ev.evidenceStatus === 'Extracted' || ev.evidenceStatus === 'Draft') {
      unverifiedEvidenceCount++;
      gapsList.push({
        id: `gap-ev-unv-${ev.id}`,
        title: ev.title,
        module: 'evidence',
        type: 'Monitoring Uncertainty',
        pillar: ev.strategicPillar,
        description: `Evidence record status is '${ev.evidenceStatus}' and requires supervisory certification.`,
        linkTab: 'decision-support',
      });
    } else if (ev.evidenceStatus === 'Superseded') {
      supersededEvidenceCount++;
    }
  }

  const unresolvedIssuesCount = issues.filter(
    (i) => i.status === 'Open' || i.status === 'Under Investigation'
  ).length;

  return {
    evidenceGapsCount,
    researchGapsCount,
    unverifiedEvidenceCount,
    supersededEvidenceCount,
    escalatedPoliciesCount,
    unresolvedIssuesCount,
    gapsList,
  };
}

/**
 * Builds grounded, bounded context for generating an Executive Intelligence Brief.
 * Exclusively uses live facts, deterministic aggregations, and documented relationships.
 */
export function buildExecutiveBriefGroundingContext(
  snapshot: ExecutiveDashboardSnapshot,
  pillarFilter?: StrategicPillar | 'ALL'
): Record<string, any> {
  return {
    institutionalEntity: 'Educate Africa Institute (EAI) - Ghana',
    mandate: 'Non-Governmental Organization (NGO) focused on Education, Social Equality, Policy Reform, and Emerging Tech',
    generatedAt: snapshot.generatedAt,
    targetPillarScope: pillarFilter || 'ALL',
    summaryFacts: {
      totalInstitutionalRecords: snapshot.totalInstitutionalRecords,
      activeInitiativesCount: snapshot.activeInitiativesCount,
      monitoredPoliciesCount: snapshot.health.totalPoliciesCount,
      activeResearchCount: snapshot.health.activeResearchCount,
      evidenceMaturityScore: snapshot.health.evidenceMaturityScore,
      verifiedEvidenceCount: snapshot.health.verifiedEvidenceCount,
      openIssuesCount: snapshot.health.openIssuesCount,
      totalProjectsCount: snapshot.health.totalProjectsCount,
      activeProjectsCount: snapshot.health.activeProjectsCount,
    },
    pillarBreakdown: snapshot.pillarBreakdown,
    periodComparison: snapshot.periodComparison,
    activityTrends: snapshot.trends,
    policyAnalytics: snapshot.policyAnalytics,
    gapsSummary: snapshot.gapsSummary,
    attentionItems: snapshot.attentionItems.map((a) => ({
      title: a.title,
      severity: a.severity,
      category: a.category,
      pillar: a.strategicPillar,
      reasonForAttention: a.reasonForAttention,
      module: a.sourceModule,
      relevantDate: a.relevantDate,
    })),
    recentActivity: snapshot.recentActivity.slice(0, 10).map((r) => ({
      title: r.title,
      action: r.action,
      timestamp: r.timestamp,
      pillar: r.strategicPillar,
      module: r.sourceModule,
    })),
    provenanceRegister: {
      modulesRepresented: [
        'policy_monitoring',
        'research',
        'evidence',
        'institutional_issues',
        'projects',
        'reports',
        'documents',
        'knowledge',
        'datasets',
      ],
      totalRecordsAnalyzed: snapshot.totalInstitutionalRecords,
    },
  };
}
