// Educate Africa Institute (EAI) - Evidence, Citation & Research Intelligence Contracts
// Phase 3 Part 3: Claim-Evidence-Source Model, Evidence Maturity & Gap Intelligence

import { StrategicPillar } from '../data/strategicPillars';
import { EvidenceStatus } from '../types';
import { GlobalSourceCategory, SourceQualityTier } from './sourceRegistry';

/**
 * Deterministic Evidence Indicator level based on evidence maturity, coverage and agreement.
 */
export type EvidenceIndicatorLevel =
  | 'Strong evidence'
  | 'Moderate evidence'
  | 'Limited evidence'
  | 'Conflicting evidence'
  | 'Insufficient evidence';

/**
 * Claim-Evidence-Source Traceability Link.
 * Enables verifying exactly what passage, source, document, date, and status supports a given claim.
 */
export interface TraceableClaim {
  claimId: string;
  claimText: string;
  epistemicType: 'FACT' | 'ANALYSIS' | 'UNCERTAINTY' | 'DRAFT RESEARCH INTERPRETATION';
  /**
   * Deterministic heuristic rating based on source tier (Tier 1 Statutory/Census = 98, Tier 2 Scholarly = 90, Tier 3 Institutional = 80).
   * Note: This is an institutional heuristic score, NOT an empirically calibrated posterior probability.
   */
  confidenceScore: number; // 0 - 100
  confidenceScoreType?: 'heuristic_tier_score' | 'calibrated_probability';
  confidenceScoreLabel?: string;
  confidenceScoreRationale?: string;
  supportingEvidenceIds: string[];
  primarySourceId?: string;
  primarySourceTitle?: string;
  sourcePassageOrData?: string;
  publicationDate?: string;
  sourceType?: string;
  sourceTier?: SourceQualityTier;
  verificationStatus: EvidenceStatus | 'Authoritative Legal Canon' | 'Peer-Reviewed Verified';
  isDirectQuote?: boolean;
}

/**
 * Grounded Research Citation item.
 * Strictly non-fabricated: every record references an existing verified source.
 */
export interface GroundedCitationItem {
  citationId: string;
  sourceId: string;
  title: string;
  authors: string[];
  organization: string;
  category: GlobalSourceCategory;
  sourceType: string;
  sourceTier: SourceQualityTier;
  tierScore: number;
  year: number;
  publicationDate: string;
  url?: string;
  doi?: string;
  isbn?: string;
  referenceCode?: string;
  passageSnippet: string;
  jurisdiction?: string;
  openAccess: boolean;
  inlineMarker: string; // e.g. "[1]" or "[GH-CONST-1992]"
}

/**
 * Identified Empirical Disagreement / Contradiction between Sources.
 */
export interface SourceConflictDetail {
  conflictId: string;
  topicOrIndicator: string;
  sourceA: {
    sourceId: string;
    title: string;
    organization: string;
    year: number;
    authorityTier: SourceQualityTier;
    claimOrFinding: string;
    methodology?: string;
  };
  sourceB: {
    sourceId: string;
    title: string;
    organization: string;
    year: number;
    authorityTier: SourceQualityTier;
    claimOrFinding: string;
    methodology?: string;
  };
  divergenceReason: string;
  unresolvedUncertainty: string;
}

/**
 * Objective Research Gap Breakdown.
 */
export interface ResearchGapReport {
  missingEvidenceGaps: string[];
  outdatedEvidenceGaps: string[];
  geographicGaps: string[];
  populationGaps: string[];
  methodologicalGaps: string[];
  conflictingEvidenceGaps: string[];
  insufficientPrimaryGaps: string[];
}

/**
 * Synthesized Research Dossier Output.
 * Standard structured answer for comprehensive research queries.
 */
export interface StructuredResearchIntelligence {
  query: string;
  mode: string;
  executiveAnswer: string;
  keyFindings: string[];
  groundedClaims: TraceableClaim[];
  evidenceIndicator: EvidenceIndicatorLevel;
  evidenceMaturityScore: number; // 0 - 100 based on Verified=1.0, Extracted=0.6, Draft=0.25, Superseded=0
  conflicts: SourceConflictDetail[];
  researchGaps: ResearchGapReport;
  analysisSynthesis: string;
  uncertainties: string[];
  citations: GroundedCitationItem[];
  fiveStagePipelineStep: 'DATA_HUB' | 'EVIDENCE_MATRIX' | 'INTELLIGENCE_HUB' | 'DECISION_SUPPORT' | 'POLICY_ADVOCACY';
  governanceNotice: string;
}
