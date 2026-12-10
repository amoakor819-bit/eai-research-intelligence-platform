// Deterministic Institutional Intelligence & Decision Support Engine
// Educate Africa Institute (EAI) - Phase 2 Step 5
//
// Rules enforced:
// 1. Raw institutional data → deterministic calculation → visualization → AI interpretation
// 2. AI is NOT responsible for calculating underlying numbers
// 3. Clear distinction between Confirmed Gap, Potential Gap, and Conflict
// 4. Comparability safety warnings prior to any indicator comparison
// 5. Strict preservation of Evidence maturity (Verified, Extracted, Draft, Superseded)

import {
  EvidenceItem,
  ResearchItem,
  ProjectItem,
  KnowledgeItem,
  DocumentItem,
  ReportItem,
  InstitutionalIssue,
} from '../types';

export interface EvidenceMaturityBreakdown {
  total: number;
  verified: number;
  extracted: number;
  draft: number;
  superseded: number;
  maturityScorePercent: number;
}

export interface IssueGapAnalysisResult {
  hasGaps: boolean;
  confirmedGaps: string[];
  potentialGaps: string[];
  conflicts: string[];
}

export interface IndicatorMetricSummary {
  hasComparableMetrics: boolean;
  indicatorName?: string;
  unit?: string;
  sampleCount: number;
  meanValue?: number;
  minValue?: number;
  maxValue?: number;
  summaryText: string;
  dataPoints: Array<{
    evidenceId: string;
    evidenceTitle: string;
    value: number;
    unit: string;
    geographicScope?: string;
    populationScope?: string;
    status: string;
  }>;
}

export interface ComparabilitySafetyAssessment {
  isComparable: boolean;
  warnings: string[];
  checkedPairsCount: number;
}

// 1. Evidence Maturity Evaluation
export function evaluateEvidenceMaturity(evidenceItems: EvidenceItem[]): EvidenceMaturityBreakdown {
  const total = evidenceItems.length;
  if (total === 0) {
    return {
      total: 0,
      verified: 0,
      extracted: 0,
      draft: 0,
      superseded: 0,
      maturityScorePercent: 0,
    };
  }

  const verified = evidenceItems.filter((e) => e.evidenceStatus === 'Verified').length;
  const extracted = evidenceItems.filter((e) => e.evidenceStatus === 'Extracted').length;
  const draft = evidenceItems.filter((e) => e.evidenceStatus === 'Draft').length;
  const superseded = evidenceItems.filter((e) => e.evidenceStatus === 'Superseded').length;

  // Verified = 1.0, Extracted = 0.6, Draft = 0.25, Superseded = 0
  const weightedSum = verified * 1.0 + extracted * 0.6 + draft * 0.25;
  const maxPossible = total * 1.0;
  const maturityScorePercent = Math.round((weightedSum / maxPossible) * 100);

  return {
    total,
    verified,
    extracted,
    draft,
    superseded,
    maturityScorePercent,
  };
}

// 2. Deterministic Evidence Gap Intelligence
export function analyzeEvidenceGaps(
  issue: InstitutionalIssue,
  linkedEvidence: EvidenceItem[],
  linkedResearch: ResearchItem[]
): IssueGapAnalysisResult {
  const confirmedGaps: string[] = [];
  const potentialGaps: string[] = [];
  const conflicts: string[] = [];

  // A. Confirmed Gaps (Objectively missing records or required empirical fields)
  if (linkedEvidence.length === 0) {
    confirmedGaps.push('Zero linked evidence records exist in the institutional repository for this issue.');
  }

  if (linkedResearch.length > 0 && linkedEvidence.length === 0) {
    confirmedGaps.push(
      `Issue possesses ${linkedResearch.length} active research dossier(s) but has zero extracted or verified empirical evidence items.`
    );
  }

  // Check research questions lacking corresponding evidence
  linkedResearch.forEach((r) => {
    if (r.researchQuestion && linkedEvidence.length === 0) {
      confirmedGaps.push(`Research inquiry "${r.researchQuestion}" lacks any grounded evidence attachment.`);
    }
  });

  // Check missing geographic or demographic scopes
  if (issue.geographicScope && linkedEvidence.length > 0) {
    const hasMatchingGeo = linkedEvidence.some(
      (e) => e.geographicScope && e.geographicScope.toLowerCase().includes(issue.geographicScope!.toLowerCase().slice(0, 7))
    );
    if (!hasMatchingGeo) {
      potentialGaps.push(
        `Geographic coverage gap: Issue specifies "${issue.geographicScope}", but linked evidence does not explicitly document this region.`
      );
    }
  }

  if (issue.affectedPopulation && linkedEvidence.length > 0) {
    const hasMatchingPop = linkedEvidence.some(
      (e) => e.populationScope && e.populationScope.toLowerCase().includes(issue.affectedPopulation!.toLowerCase().slice(0, 7))
    );
    if (!hasMatchingPop) {
      potentialGaps.push(
        `Target population coverage gap: Issue identifies "${issue.affectedPopulation}", but linked evidence lacks corresponding demographic cohort data.`
      );
    }
  }

  // B. Potential Gaps (Available records suggest insufficient empirical depth)
  if (linkedEvidence.length > 0) {
    const verifiedCount = linkedEvidence.filter((e) => e.evidenceStatus === 'Verified').length;
    const extractedCount = linkedEvidence.filter((e) => e.evidenceStatus === 'Extracted').length;
    const draftCount = linkedEvidence.filter((e) => e.evidenceStatus === 'Draft').length;

    if (verifiedCount === 0 && extractedCount > 0) {
      potentialGaps.push(
        `Verification gap: Current evidence base relies solely on ${extractedCount} Extracted record(s). Official supervisory verification has not been certified.`
      );
    } else if (verifiedCount === 0 && draftCount > 0) {
      potentialGaps.push(
        `Preliminary data gap: Supported exclusively by ${draftCount} Draft evidence record(s). Requires formal research extraction and validation.`
      );
    }

    if (linkedEvidence.length === 1 && verifiedCount === 1) {
      potentialGaps.push(
        'Single-source vulnerability: Issue relies on a single empirical observation. Cross-source corroboration recommended.'
      );
    }
  }

  // C. Conflicts (Existing evidence records disagree or demonstrate methodological divergence)
  if (linkedEvidence.length > 1) {
    for (let i = 0; i < linkedEvidence.length; i++) {
      for (let j = i + 1; j < linkedEvidence.length; j++) {
        const a = linkedEvidence[i];
        const b = linkedEvidence[j];

        // Check if same indicator has conflicting units
        if (
          a.indicator &&
          b.indicator &&
          a.indicator.toLowerCase() === b.indicator.toLowerCase() &&
          a.unit &&
          b.unit &&
          a.unit.toLowerCase() !== b.unit.toLowerCase()
        ) {
          conflicts.push(
            `Unit discrepancy on indicator "${a.indicator}": Record "${a.title}" uses '${a.unit}', whereas "${b.title}" uses '${b.unit}'. Direct aggregation is mathematically invalid.`
          );
        }

        // Check methodology incompatibility
        if (
          a.methodology &&
          b.methodology &&
          a.methodology.toLowerCase().includes('qualitative') &&
          b.methodology.toLowerCase().includes('quantitative') &&
          a.indicator &&
          b.indicator
        ) {
          conflicts.push(
            `Methodological divergence between "${a.title}" (${a.methodology}) and "${b.title}" (${b.methodology}). Must be presented as mixed-methods triangulation rather than direct comparison.`
          );
        }
      }
    }
  }

  return {
    hasGaps: confirmedGaps.length > 0 || potentialGaps.length > 0 || conflicts.length > 0,
    confirmedGaps,
    potentialGaps,
    conflicts,
  };
}

// 3. Deterministic Trend & Indicator Intelligence
export function computeIndicatorIntelligence(linkedEvidence: EvidenceItem[]): IndicatorMetricSummary {
  // Filter items with valid numeric values
  const numericItems = linkedEvidence.filter((e) => {
    if (e.value === undefined || e.value === null || e.value === '') return false;
    const num = Number(e.value);
    return !isNaN(num) && isFinite(num);
  });

  if (numericItems.length === 0) {
    return {
      hasComparableMetrics: false,
      sampleCount: 0,
      summaryText: 'Insufficient comparable data. No quantitative numerical indicators are currently linked to this issue.',
      dataPoints: [],
    };
  }

  // Group by normalized indicator name
  const groups: Record<string, EvidenceItem[]> = {};
  numericItems.forEach((item) => {
    const key = (item.indicator || item.unit || 'Standard Metric').trim().toLowerCase();
    if (!groups[key]) groups[key] = [];
    groups[key].push(item);
  });

  // Find the largest coherent group
  let bestGroupKey = '';
  let maxCount = 0;
  for (const [key, items] of Object.entries(groups)) {
    if (items.length > maxCount) {
      maxCount = items.length;
      bestGroupKey = key;
    }
  }

  const selectedItems = groups[bestGroupKey] || [];
  const primaryItem = selectedItems[0];
  const unit = primaryItem?.unit || '';
  const indicatorName = primaryItem?.indicator || 'Empirical Indicator';

  // Check unit consistency
  const inconsistentUnit = selectedItems.some(
    (item) => (item.unit || '').trim().toLowerCase() !== unit.trim().toLowerCase()
  );

  if (inconsistentUnit) {
    return {
      hasComparableMetrics: false,
      indicatorName,
      unit,
      sampleCount: selectedItems.length,
      summaryText: 'Insufficient comparable data: Linked indicators measure related concepts using incompatible units.',
      dataPoints: [],
    };
  }

  const values = selectedItems.map((item) => Number(item.value));
  const sum = values.reduce((acc, v) => acc + v, 0);
  const meanValue = Math.round((sum / values.length) * 100) / 100;
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);

  const dataPoints = selectedItems.map((e) => ({
    evidenceId: e.id,
    evidenceTitle: e.title,
    value: Number(e.value),
    unit: e.unit || '',
    geographicScope: e.geographicScope,
    populationScope: e.populationScope,
    status: e.evidenceStatus,
  }));

  const rangeSpan = maxValue - minValue;
  const summaryText =
    selectedItems.length === 1
      ? `Observed baseline value of ${values[0]} ${unit} documented under "${selectedItems[0].title}".`
      : `Determined across ${values.length} observation points: Mean of ${meanValue} ${unit} (Range: ${minValue} to ${maxValue} ${unit}, Δ = ${Math.round(rangeSpan * 100) / 100}).`;

  return {
    hasComparableMetrics: true,
    indicatorName,
    unit,
    sampleCount: selectedItems.length,
    meanValue,
    minValue,
    maxValue,
    summaryText,
    dataPoints,
  };
}

// 4. Comparability Safety Assessment
export function assessComparabilitySafety(evidenceList: EvidenceItem[]): ComparabilitySafetyAssessment {
  const warnings: string[] = [];
  let checkedPairsCount = 0;

  if (evidenceList.length <= 1) {
    return {
      isComparable: true,
      warnings: [],
      checkedPairsCount: 0,
    };
  }

  for (let i = 0; i < evidenceList.length; i++) {
    for (let j = i + 1; j < evidenceList.length; j++) {
      checkedPairsCount++;
      const a = evidenceList[i];
      const b = evidenceList[j];

      // Population mismatch check
      if (a.populationScope && b.populationScope && a.populationScope.toLowerCase() !== b.populationScope.toLowerCase()) {
        warnings.push(
          `Population Comparability Boundary: "${a.title}" (${a.populationScope}) and "${b.title}" (${b.populationScope}) sample distinct target populations. These indicators should not be directly aggregated.`
        );
      }

      // Geographic mismatch check
      if (a.geographicScope && b.geographicScope && a.geographicScope.toLowerCase() !== b.geographicScope.toLowerCase()) {
        warnings.push(
          `Geographic Scope Variance: "${a.title}" observes [${a.geographicScope}], whereas "${b.title}" observes [${b.geographicScope}]. Cross-regional comparison requires territorial normalization.`
        );
      }

      // Methodology divergence check
      if (a.methodology && b.methodology && a.methodology.toLowerCase() !== b.methodology.toLowerCase()) {
        warnings.push(
          `Methodology Discrepancy: Data collection methods differ ("${a.methodology}" vs. "${b.methodology}"). Analytical findings reflect differing empirical instruments.`
        );
      }
    }
  }

  return {
    isComparable: warnings.length === 0,
    warnings,
    checkedPairsCount,
  };
}

// 5. Grounding Context Assembler for /api/research-ai/assist
export function buildGroundingContextForIssue(
  issue: InstitutionalIssue,
  evidence: EvidenceItem[],
  research: ResearchItem[],
  projects: ProjectItem[],
  knowledge: KnowledgeItem[],
  documents: DocumentItem[],
  reports: ReportItem[]
) {
  const maturity = evaluateEvidenceMaturity(evidence);
  const gapAnalysis = analyzeEvidenceGaps(issue, evidence, research);
  const metricIntelligence = computeIndicatorIntelligence(evidence);
  const comparability = assessComparabilitySafety(evidence);

  return {
    issue: {
      id: issue.id,
      title: issue.title,
      description: issue.description,
      strategicPillar: issue.strategicPillar,
      policyArea: issue.policyArea,
      geographicScope: issue.geographicScope,
      affectedPopulation: issue.affectedPopulation,
      status: issue.status,
      evidenceGapNotes: issue.evidenceGapNotes,
    },
    evidence: evidence.map((e) => ({
      id: e.id,
      title: e.title,
      finding: e.finding,
      indicator: e.indicator,
      value: e.value,
      unit: e.unit,
      sourceType: e.sourceType,
      sourceTitle: e.sourceTitle,
      evidenceStatus: e.evidenceStatus,
      geographicScope: e.geographicScope,
      populationScope: e.populationScope,
      methodology: e.methodology,
      citation: e.citation,
    })),
    evidenceMaturity: maturity,
    evidenceGaps: gapAnalysis,
    indicatorIntelligence: metricIntelligence,
    comparabilityWarnings: comparability.warnings,
    research: research.map((r) => ({
      id: r.id,
      title: r.title,
      topic: r.topic,
      workflowType: r.workflowType,
      researchQuestion: r.researchQuestion,
      objectives: r.objectives,
      status: r.status,
      methodology: r.methodology,
      authorName: r.authorName,
    })),
    projects: projects.map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      status: p.status,
      researchLead: p.researchLead,
      grantAmountGHS: p.grantAmountGHS,
      progressPercent: p.progressPercent,
    })),
    knowledge: knowledge.map((k) => ({
      id: k.id,
      code: k.code,
      title: k.title,
      issuingBody: k.issuingBody,
      year: k.year,
      abstract: k.abstract,
    })),
    documents: documents.map((d) => ({
      id: d.id,
      name: d.name,
      type: d.type,
      accessLevel: d.accessLevel,
    })),
    reports: reports.map((rep) => ({
      id: rep.id,
      title: rep.title,
      status: rep.status,
      author: rep.author,
    })),
  };
}
