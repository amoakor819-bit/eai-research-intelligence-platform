// Deterministic Policy Monitoring & Change Analysis Engine
// Educate Africa Institute (EAI): Phase 2 Step 6 Part 2
//
// Core rules enforced:
// 1. Deterministic field-by-field comparison between two PolicyMonitoringItem observations.
// 2. Never uses Gemini/AI to determine whether database fields changed.
// 3. Distinguishes: new information, changed information, unchanged information, unresolved information.
// 4. Reuses existing evaluateEvidenceMaturity() from intelligenceAnalysis.ts.
// 5. All signals are explicitly labeled as Monitoring Signals only: never official EAI positions.

import {
  PolicyMonitoringItem,
  PolicyMonitoringStatus,
  PolicyMonitoringPriority,
  StrategicPillar,
  EvidenceItem,
  ResearchItem,
  InstitutionalIssue,
  ProjectItem,
  ReportItem,
  KnowledgeItem,
  DocumentItem,
  DatasetItem,
} from '../types';
import {
  evaluateEvidenceMaturity,
  EvidenceMaturityBreakdown,
} from './intelligenceAnalysis';

export type FieldChangeClassification =
  | 'new'
  | 'changed'
  | 'unchanged'
  | 'unresolved';

export interface PolicyFieldComparison {
  field: string;
  label: string;
  category: string;
  classification: FieldChangeClassification;
  previousValue: string;
  currentValue: string;
  summary: string;
}

export interface PolicyChangeAnalysis {
  hasChange: boolean;
  changedFields: string[];
  previousObservationId?: string;
  currentObservationId: string;
  changeCategories: string[];
  confidence: 'Deterministic';
  newInformation: string[];
  changedInformation: string[];
  unchangedInformation: string[];
  unresolvedInformation: string[];
  fieldComparisons: PolicyFieldComparison[];
  hasSubstantiveChange: boolean;
}

export interface MonitoringSignalItem {
  type:
    | 'Evidence Gap'
    | 'Research Gap'
    | 'Implementation Uncertainty'
    | 'Escalation Signal';
  label: string;
  triggered: boolean;
  severity: 'info' | 'warning' | 'critical';
  reasons: string[];
  governanceNote: string;
}

export interface PolicyMonitoringSignalReport {
  policyId: string;
  evidenceMaturity: EvidenceMaturityBreakdown;
  changeAnalysis: PolicyChangeAnalysis;
  evidenceGap: MonitoringSignalItem;
  researchGap: MonitoringSignalItem;
  implementationUncertainty: MonitoringSignalItem;
  escalationSignal: MonitoringSignalItem;
  activeSignalsCount: number;
}

export interface PolicyMonitoringDashboardStats {
  activity: {
    total: number;
    Draft: number;
    'Active Monitoring': number;
    'Under Review': number;
    Verified: number;
    Escalated: number;
    Archived: number;
  };
  priority: {
    Low: number;
    Medium: number;
    High: number;
    Critical: number;
  };
  pillars: Record<StrategicPillar, number>;
  evidence: {
    recordsWithEvidence: number;
    recordsWithoutEvidence: number;
    verifiedEvidenceRelationships: number;
    evidenceGapsCount: number;
  };
  research: {
    recordsLinkedToResearch: number;
    recordsWithoutResearch: number;
    researchGapSignalsCount: number;
  };
}

export interface ResearchMonitoringSummary {
  researchLinkedToPolicies: Array<{
    research: ResearchItem;
    linkedPolicies: PolicyMonitoringItem[];
  }>;
  monitoredPoliciesWithoutResearch: PolicyMonitoringItem[];
  researchWithEvidenceGaps: Array<{
    research: ResearchItem;
    linkedEvidenceCount: number;
    verifiedEvidenceCount: number;
    gapReason: string;
  }>;
  researchConnectedToIssues: Array<{
    research: ResearchItem;
    linkedIssues: InstitutionalIssue[];
  }>;
  researchRelevantToPolicyMonitoring: Array<{
    research: ResearchItem;
    matchingPolicies: PolicyMonitoringItem[];
    relevanceBasis: string;
  }>;
}

function normalizeString(val: unknown): string {
  if (val === undefined || val === null) return '';
  if (Array.isArray(val)) {
    return val
      .map((v) => String(v).trim())
      .filter(Boolean)
      .join(' | ');
  }
  return String(val).trim();
}

function isUnresolvedText(val: string): boolean {
  if (!val) return true;
  const lower = val.toLowerCase();
  return (
    lower === 'unknown' ||
    lower === 'tbd' ||
    lower === 'pending' ||
    lower === 'unresolved' ||
    lower.includes('conflicting') ||
    lower.includes('cannot be established') ||
    lower.includes('insufficient')
  );
}

/**
 * 1. Deterministic Policy Change Analysis
 * Compares two PolicyMonitoringItem observations strictly using stored database values.
 */
export function comparePolicyObservations(
  current: PolicyMonitoringItem,
  previous?: PolicyMonitoringItem | null
): PolicyChangeAnalysis {
  const fieldsToCompare: Array<{
    field: string;
    label: string;
    category: string;
    substantive: boolean;
    extract: (item: PolicyMonitoringItem) => string;
  }> = [
    {
      field: 'title',
      label: 'Title',
      category: 'Instrument Identity',
      substantive: false,
      extract: (i) => normalizeString(i.title),
    },
    {
      field: 'description',
      label: 'Summary / Description',
      category: 'Policy Scope & Content',
      substantive: true,
      extract: (i) => normalizeString(i.description),
    },
    {
      field: 'status',
      label: 'Monitoring Status',
      category: 'Lifecycle & Governance Status',
      substantive: true,
      extract: (i) => normalizeString(i.status),
    },
    {
      field: 'priority',
      label: 'Priority / Significance',
      category: 'Priority & Urgency',
      substantive: true,
      extract: (i) => normalizeString(i.priority),
    },
    {
      field: 'monitoringType',
      label: 'Instrument Type',
      category: 'Instrument Classification',
      substantive: true,
      extract: (i) => normalizeString(i.monitoringType),
    },
    {
      field: 'effectiveOrObservedDate',
      label: 'Effective / Observed Date',
      category: 'Timeline & Effective Date',
      substantive: true,
      extract: (i) => normalizeString(i.effectiveOrObservedDate),
    },
    {
      field: 'implementationInfo',
      label: 'Implementation Information',
      category: 'Implementation Execution',
      substantive: true,
      extract: (i) =>
        normalizeString(
          i.implementationInfo ||
            (i.keyDevelopments && i.keyDevelopments.length > 0
              ? i.keyDevelopments.join('; ')
              : i.policyImplications || '')
        ),
    },
    {
      field: 'geographicScope',
      label: 'Jurisdiction / Geographic Scope',
      category: 'Jurisdictional Scope',
      substantive: true,
      extract: (i) => normalizeString(i.geographicScope),
    },
    {
      field: 'policyArea',
      label: 'Policy Area',
      category: 'Policy Domain',
      substantive: true,
      extract: (i) => normalizeString(i.policyArea),
    },
    {
      field: 'affectedPopulation',
      label: 'Affected Population',
      category: 'Demographic Scope',
      substantive: true,
      extract: (i) => normalizeString(i.affectedPopulation),
    },
    {
      field: 'institutionOrBody',
      label: 'Source Organization / Issuing Body',
      category: 'Institutional Attribution',
      substantive: true,
      extract: (i) => normalizeString(i.institutionOrBody),
    },
  ];

  const changedFields: string[] = [];
  const changeCategoriesSet = new Set<string>();
  const newInformation: string[] = [];
  const changedInformation: string[] = [];
  const unchangedInformation: string[] = [];
  const unresolvedInformation: string[] = [];
  const fieldComparisons: PolicyFieldComparison[] = [];
  let hasSubstantiveChange = false;

  for (const def of fieldsToCompare) {
    const currVal = def.extract(current);
    const prevVal = previous ? def.extract(previous) : '';

    if (!previous) {
      // Single observation baseline: classify populated fields as new information and missing/unknown fields as unresolved
      if (!currVal || isUnresolvedText(currVal)) {
        const summary = `${def.label}: Unresolved or not yet documented in current observation.`;
        unresolvedInformation.push(summary);
        fieldComparisons.push({
          field: def.field,
          label: def.label,
          category: def.category,
          classification: 'unresolved',
          previousValue: '',
          currentValue: currVal,
          summary,
        });
      } else {
        const summary = `${def.label}: Initial baseline recorded ("${currVal}").`;
        newInformation.push(summary);
        fieldComparisons.push({
          field: def.field,
          label: def.label,
          category: def.category,
          classification: 'new',
          previousValue: '',
          currentValue: currVal,
          summary,
        });
      }
      continue;
    }

    // Comparing two actual observations:
    // 1. Both empty or unresolved
    if ((!prevVal && !currVal) || (isUnresolvedText(prevVal) && isUnresolvedText(currVal))) {
      const summary = `${def.label} remains unresolved across both observations.`;
      unresolvedInformation.push(summary);
      fieldComparisons.push({
        field: def.field,
        label: def.label,
        category: def.category,
        classification: 'unresolved',
        previousValue: prevVal,
        currentValue: currVal,
        summary,
      });
    }
    // 2. Previously empty/unresolved, now populated with concrete value -> New Information
    else if ((!prevVal || isUnresolvedText(prevVal)) && currVal && !isUnresolvedText(currVal)) {
      const summary = `${def.label} newly documented: "${currVal}".`;
      newInformation.push(summary);
      changedFields.push(def.field);
      changeCategoriesSet.add(def.category);
      if (def.substantive) hasSubstantiveChange = true;
      fieldComparisons.push({
        field: def.field,
        label: def.label,
        category: def.category,
        classification: 'new',
        previousValue: prevVal,
        currentValue: currVal,
        summary,
      });
    }
    // 3. Previously populated, now empty or unresolved -> Unresolved Information (and changed)
    else if (prevVal && (!currVal || isUnresolvedText(currVal))) {
      const summary = `${def.label} transitioned from "${prevVal}" to unresolved/unspecified ("${currVal || 'empty'}").`;
      unresolvedInformation.push(summary);
      changedFields.push(def.field);
      changeCategoriesSet.add(def.category);
      if (def.substantive) hasSubstantiveChange = true;
      fieldComparisons.push({
        field: def.field,
        label: def.label,
        category: def.category,
        classification: 'unresolved',
        previousValue: prevVal,
        currentValue: currVal,
        summary,
      });
    }
    // 4. Both populated and identical -> Unchanged Information
    else if (prevVal === currVal) {
      const summary = `${def.label} unchanged ("${currVal}").`;
      unchangedInformation.push(summary);
      fieldComparisons.push({
        field: def.field,
        label: def.label,
        category: def.category,
        classification: 'unchanged',
        previousValue: prevVal,
        currentValue: currVal,
        summary,
      });
    }
    // 5. Both populated and different -> Changed Information
    else {
      const summary = `${def.label} changed from "${prevVal}" to "${currVal}".`;
      changedInformation.push(summary);
      changedFields.push(def.field);
      changeCategoriesSet.add(def.category);
      if (def.substantive) hasSubstantiveChange = true;
      fieldComparisons.push({
        field: def.field,
        label: def.label,
        category: def.category,
        classification: 'changed',
        previousValue: prevVal,
        currentValue: currVal,
        summary,
      });
    }
  }

  return {
    hasChange: Boolean(previous && changedFields.length > 0),
    changedFields,
    previousObservationId: previous?.id,
    currentObservationId: current.id,
    changeCategories: Array.from(changeCategoriesSet),
    confidence: 'Deterministic',
    newInformation,
    changedInformation,
    unchangedInformation,
    unresolvedInformation,
    fieldComparisons,
    hasSubstantiveChange,
  };
}

/**
 * 2. Deterministic Monitoring Signals
 * Evaluates Evidence Gap, Research Gap, Implementation Uncertainty, and Escalation Signal.
 */
export function evaluatePolicyMonitoringSignals(
  item: PolicyMonitoringItem,
  linkedEvidence: EvidenceItem[],
  linkedResearch: ResearchItem[],
  previousObservation?: PolicyMonitoringItem | null
): PolicyMonitoringSignalReport {
  // Reuse the canonical evidence maturity evaluator from intelligenceAnalysis.ts
  const evidenceMaturity = evaluateEvidenceMaturity(linkedEvidence);
  const changeAnalysis = comparePolicyObservations(item, previousObservation);

  // Signal 1: Evidence Gap
  const evidenceGapReasons: string[] = [];
  if (linkedEvidence.length === 0) {
    evidenceGapReasons.push(
      'No related empirical evidence records are linked to this monitored policy item.'
    );
  } else if (evidenceMaturity.verified === 0) {
    evidenceGapReasons.push(
      `Related evidence exists (${linkedEvidence.length} record(s): ${evidenceMaturity.extracted} Extracted, ${evidenceMaturity.draft} Draft), but zero records are supervisory-certified as Verified.`
    );
  }

  const evidenceGap: MonitoringSignalItem = {
    type: 'Evidence Gap',
    label: 'Monitoring Signal: Evidence Gap',
    triggered: evidenceGapReasons.length > 0,
    severity: linkedEvidence.length === 0 ? 'warning' : 'info',
    reasons: evidenceGapReasons,
    governanceNote:
      'Monitoring signal only. Indicates empirical verification is needed before policy impact claims can be substantiated.',
  };

  // Signal 2: Research Gap
  const researchGapReasons: string[] = [];
  const policyAreaKeywords = item.policyArea
    .toLowerCase()
    .split(/[\s,&/-]+/)
    .filter((w) => w.length >= 4);

  if (linkedResearch.length === 0) {
    researchGapReasons.push(
      'No institutional research dossiers are currently linked to this policy monitoring record.'
    );
  } else {
    // Check whether existing linked research adequately covers the documented policyArea based on metadata
    const coversPolicyArea = linkedResearch.some((r) => {
      const combinedMeta = `${r.title} ${r.topic} ${r.researchQuestion} ${r.objectives} ${
        r.strategicPillar || ''
      }`.toLowerCase();
      if (policyAreaKeywords.length === 0) return true;
      return policyAreaKeywords.some((kw) => combinedMeta.includes(kw));
    });

    if (!coversPolicyArea) {
      researchGapReasons.push(
        `Linked research (${linkedResearch.length} dossier(s)) does not explicitly cover the documented policy area ("${item.policyArea}") in its topic, research question, or objectives metadata.`
      );
    }
  }

  const researchGap: MonitoringSignalItem = {
    type: 'Research Gap',
    label: 'Monitoring Signal: Research Gap',
    triggered: researchGapReasons.length > 0,
    severity: 'warning',
    reasons: researchGapReasons,
    governanceNote:
      'Monitoring Signal: Research Gap. Analytical indicator only; not a definitive institutional conclusion.',
  };

  // Signal 3: Implementation Uncertainty
  const implReasons: string[] = [];
  const implText = normalizeString(item.implementationInfo);
  const hasDevelopments = Array.isArray(item.keyDevelopments) && item.keyDevelopments.length > 0;

  if (!implText && !hasDevelopments) {
    implReasons.push(
      'Implementation information is unknown or undocumented in the current monitoring record.'
    );
  } else if (isUnresolvedText(implText)) {
    implReasons.push(
      `Implementation information is flagged as uncertain or conflicting ("${implText}").`
    );
  }

  if (
    item.keyDevelopments?.some(
      (d) =>
        d.toLowerCase().includes('conflict') ||
        d.toLowerCase().includes('unclear') ||
        d.toLowerCase().includes('unconfirmed') ||
        d.toLowerCase().includes('disputed')
    )
  ) {
    implReasons.push(
      'Documented key developments note conflicting or unconfirmed field observations.'
    );
  }

  if (evidenceMaturity.verified === 0) {
    implReasons.push(
      'Implementation status on the ground cannot be independently established from verified institutional evidence.'
    );
  }

  const implementationUncertainty: MonitoringSignalItem = {
    type: 'Implementation Uncertainty',
    label: 'Monitoring Signal: Implementation Uncertainty',
    triggered: implReasons.length > 0,
    severity: 'info',
    reasons: implReasons,
    governanceNote:
      'Monitoring signal only. Highlights implementation details requiring field verification.',
  };

  // Signal 4: Escalation Signal
  // Flag when priority/significance is High or Critical AND a substantive documented change has occurred
  const isHighOrCritical = item.priority === 'High' || item.priority === 'Critical';
  const hasDocumentedSubstantiveChange =
    changeAnalysis.hasSubstantiveChange ||
    (previousObservation === undefined &&
      hasDevelopments &&
      Boolean(item.escalationReason || item.status === 'Escalated'));

  const escalationReasons: string[] = [];
  if (isHighOrCritical && hasDocumentedSubstantiveChange) {
    escalationReasons.push(
      `Priority is ${item.priority} and substantive documented change has occurred (${
        changeAnalysis.changedFields.length > 0
          ? `Changed fields: ${changeAnalysis.changedFields.join(', ')}`
          : 'Documented escalation / material development logged'
      }).`
    );
  }

  const escalationSignal: MonitoringSignalItem = {
    type: 'Escalation Signal',
    label: 'Monitoring Signal: Escalation Signal',
    triggered: escalationReasons.length > 0,
    severity: 'critical',
    reasons: escalationReasons,
    governanceNote:
      'Monitoring signal only. Does NOT constitute an institutional decision, official EAI position, or approved advocacy action.',
  };

  const activeSignalsCount = [
    evidenceGap.triggered,
    researchGap.triggered,
    implementationUncertainty.triggered,
    escalationSignal.triggered,
  ].filter(Boolean).length;

  return {
    policyId: item.id,
    evidenceMaturity,
    changeAnalysis,
    evidenceGap,
    researchGap,
    implementationUncertainty,
    escalationSignal,
    activeSignalsCount,
  };
}

/**
 * 3. Live Policy Monitoring Dashboard Aggregator
 */
export function computePolicyMonitoringDashboardStats(
  policyItems: PolicyMonitoringItem[],
  evidenceItems: EvidenceItem[],
  researchItems: ResearchItem[]
): PolicyMonitoringDashboardStats {
  const activity = {
    total: policyItems.length,
    Draft: 0,
    'Active Monitoring': 0,
    'Under Review': 0,
    Verified: 0,
    Escalated: 0,
    Archived: 0,
  };

  const priority = {
    Low: 0,
    Medium: 0,
    High: 0,
    Critical: 0,
  };

  const pillars: Record<StrategicPillar, number> = {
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

  let recordsWithEvidence = 0;
  let recordsWithoutEvidence = 0;
  let verifiedEvidenceRelationships = 0;
  let evidenceGapsCount = 0;

  let recordsLinkedToResearch = 0;
  let recordsWithoutResearch = 0;
  let researchGapSignalsCount = 0;

  for (const item of policyItems) {
    if (activity[item.status] !== undefined) {
      activity[item.status]++;
    }
    if (priority[item.priority] !== undefined) {
      priority[item.priority]++;
    }
    if (pillars[item.strategicPillar] !== undefined) {
      pillars[item.strategicPillar]++;
    }

    const linkedEv = evidenceItems.filter((e) => item.relatedEvidenceIds?.includes(e.id));
    const linkedRes = researchItems.filter((r) => item.relatedResearchIds?.includes(r.id));

    if (linkedEv.length > 0) {
      recordsWithEvidence++;
    } else {
      recordsWithoutEvidence++;
    }

    const verifiedLinks = linkedEv.filter((e) => e.evidenceStatus === 'Verified').length;
    verifiedEvidenceRelationships += verifiedLinks;

    const signals = evaluatePolicyMonitoringSignals(item, linkedEv, linkedRes);
    if (signals.evidenceGap.triggered) {
      evidenceGapsCount++;
    }

    if (linkedRes.length > 0) {
      recordsLinkedToResearch++;
    } else {
      recordsWithoutResearch++;
    }

    if (signals.researchGap.triggered) {
      researchGapSignalsCount++;
    }
  }

  return {
    activity,
    priority,
    pillars,
    evidence: {
      recordsWithEvidence,
      recordsWithoutEvidence,
      verifiedEvidenceRelationships,
      evidenceGapsCount,
    },
    research: {
      recordsLinkedToResearch,
      recordsWithoutResearch,
      researchGapSignalsCount,
    },
  };
}

/**
 * 4. Research Monitoring Integration
 * Connects existing Research dossiers with Policy Monitoring records, Evidence, and Institutional Issues.
 */
export function computeResearchMonitoringIntegration(
  policyItems: PolicyMonitoringItem[],
  researchItems: ResearchItem[],
  evidenceItems: EvidenceItem[],
  institutionalIssues: InstitutionalIssue[]
): ResearchMonitoringSummary {
  const researchLinkedToPolicies = researchItems
    .map((research) => ({
      research,
      linkedPolicies: policyItems.filter((p) => p.relatedResearchIds?.includes(research.id)),
    }))
    .filter((entry) => entry.linkedPolicies.length > 0);

  const monitoredPoliciesWithoutResearch = policyItems.filter(
    (p) => !p.relatedResearchIds || p.relatedResearchIds.length === 0
  );

  const researchWithEvidenceGaps = researchItems
    .map((research) => {
      const linkedEv = evidenceItems.filter(
        (e) => e.researchId === research.id || e.sourceId === research.id
      );
      const verifiedCount = linkedEv.filter((e) => e.evidenceStatus === 'Verified').length;
      let gapReason = '';
      if (linkedEv.length === 0) {
        gapReason = 'No empirical evidence items extracted from or linked to this research dossier.';
      } else if (verifiedCount === 0) {
        gapReason = `Has ${linkedEv.length} linked evidence item(s), but none are Verified.`;
      }
      return {
        research,
        linkedEvidenceCount: linkedEv.length,
        verifiedEvidenceCount: verifiedCount,
        gapReason,
      };
    })
    .filter((entry) => entry.gapReason !== '');

  const researchConnectedToIssues = researchItems
    .map((research) => ({
      research,
      linkedIssues: institutionalIssues.filter((iss) =>
        iss.relatedResearchIds?.includes(research.id)
      ),
    }))
    .filter((entry) => entry.linkedIssues.length > 0);

  const researchRelevantToPolicyMonitoring = researchItems
    .map((research) => {
      const matchingPolicies = policyItems.filter((p) => {
        if (p.relatedResearchIds?.includes(research.id)) return true;
        if (research.strategicPillar && p.strategicPillar === research.strategicPillar) {
          return true;
        }
        const rText = `${research.title} ${research.topic}`.toLowerCase();
        const pArea = p.policyArea.toLowerCase();
        return pArea.split(/\s+/).some((w) => w.length > 4 && rText.includes(w));
      });
      return {
        research,
        matchingPolicies,
        relevanceBasis:
          matchingPolicies.length > 0
            ? `Aligned with ${matchingPolicies.length} monitored policy record(s) under ${
                research.strategicPillar || 'shared policy domain'
              }`
            : '',
      };
    })
    .filter((entry) => entry.matchingPolicies.length > 0);

  return {
    researchLinkedToPolicies,
    monitoredPoliciesWithoutResearch,
    researchWithEvidenceGaps,
    researchConnectedToIssues,
    researchRelevantToPolicyMonitoring,
  };
}

/**
 * 5. Grounding Context Builder for AI Policy Monitoring Assistance & Brief Generation
 */
export function buildGroundingContextForPolicyMonitoring(
  policy: PolicyMonitoringItem,
  previousObservation: PolicyMonitoringItem | null | undefined,
  linkedEvidence: EvidenceItem[],
  linkedResearch: ResearchItem[],
  linkedIssues: InstitutionalIssue[],
  linkedProjects: ProjectItem[],
  linkedReports: ReportItem[],
  linkedKnowledge: KnowledgeItem[],
  linkedDocuments: DocumentItem[],
  linkedDatasets: DatasetItem[]
) {
  const signalReport = evaluatePolicyMonitoringSignals(
    policy,
    linkedEvidence,
    linkedResearch,
    previousObservation
  );

  return {
    policyMonitoringItem: {
      id: policy.id,
      title: policy.title,
      description: policy.description,
      strategicPillar: policy.strategicPillar,
      policyArea: policy.policyArea,
      monitoringType: policy.monitoringType,
      status: policy.status,
      priority: policy.priority,
      institutionOrBody: policy.institutionOrBody,
      geographicScope: policy.geographicScope,
      affectedPopulation: policy.affectedPopulation,
      referenceNumberOrCode: policy.referenceNumberOrCode,
      effectiveOrObservedDate: policy.effectiveOrObservedDate,
      nextReviewDate: policy.nextReviewDate,
      keyDevelopments: policy.keyDevelopments,
      implementationInfo: policy.implementationInfo,
      policyImplications: policy.policyImplications,
      verificationNotes: policy.verificationNotes,
      verifiedBy: policy.verifiedBy,
      verifiedAt: policy.verifiedAt,
      escalationReason: policy.escalationReason,
    },
    previousObservation: previousObservation
      ? {
          id: previousObservation.id,
          title: previousObservation.title,
          status: previousObservation.status,
          priority: previousObservation.priority,
          effectiveOrObservedDate: previousObservation.effectiveOrObservedDate,
          implementationInfo: previousObservation.implementationInfo,
          updatedAt: previousObservation.updatedAt,
        }
      : null,
    deterministicChangeAnalysis: signalReport.changeAnalysis,
    monitoringSignals: {
      evidenceGap: signalReport.evidenceGap,
      researchGap: signalReport.researchGap,
      implementationUncertainty: signalReport.implementationUncertainty,
      escalationSignal: signalReport.escalationSignal,
    },
    evidenceMaturity: signalReport.evidenceMaturity,
    relatedEvidence: linkedEvidence.map((e) => ({
      id: e.id,
      title: e.title,
      finding: e.finding,
      indicator: e.indicator,
      value: e.value,
      unit: e.unit,
      evidenceStatus: e.evidenceStatus,
      sourceType: e.sourceType,
      sourceTitle: e.sourceTitle,
      geographicScope: e.geographicScope,
      populationScope: e.populationScope,
    })),
    relatedResearch: linkedResearch.map((r) => ({
      id: r.id,
      title: r.title,
      topic: r.topic,
      researchQuestion: r.researchQuestion,
      objectives: r.objectives,
      status: r.status,
      authorName: r.authorName,
    })),
    relatedIssues: linkedIssues.map((iss) => ({
      id: iss.id,
      title: iss.title,
      status: iss.status,
      policyArea: iss.policyArea,
    })),
    relatedProjects: linkedProjects.map((p) => ({
      id: p.id,
      name: p.name,
      status: p.status,
      description: p.description,
    })),
    relatedReports: linkedReports.map((rep) => ({
      id: rep.id,
      title: rep.title,
      type: rep.type,
      status: rep.status,
    })),
    relatedKnowledge: linkedKnowledge.map((k) => ({
      id: k.id,
      code: k.code,
      title: k.title,
      issuingBody: k.issuingBody,
      year: k.year,
    })),
    relatedDocuments: linkedDocuments.map((d) => ({
      id: d.id,
      name: d.name,
      type: d.type,
    })),
    relatedDatasets: linkedDatasets.map((ds) => ({
      id: ds.id,
      name: ds.name,
      rowCount: ds.rowCount,
    })),
  };
}
