// Educate Africa Institute (EAI) - Research Intelligence Platform
// Type-safe contracts for the 5-Stage Value Chain & Structured Gemini JSON Output

import { StrategicPillar } from '../data/strategicPillars';

export type ValueChainStage =
  | 'data-hub'
  | 'evidence-matrix'
  | 'intelligence-hub'
  | 'decision-support'
  | 'policy-advocacy';

export interface ValueChainStageDef {
  id: ValueChainStage;
  stageNumber: number;
  label: string;
  sublabel: string;
  iconName: 'Database' | 'ShieldCheck' | 'BrainCircuit' | 'TrendingUp' | 'FileText';
  description: string;
  accentColor: string;
}

export type AnalyticalRigor =
  | 'empirical-deep-scan'
  | 'rapid-executive-synthesis'
  | 'statutory-policy-audit'
  | 'comparative-longitudinal';

export type GeographicScope =
  | 'ghana-nationwide'
  | 'greater-accra'
  | 'ashanti-region'
  | 'western-resource-corridor'
  | 'northern-savannah'
  | 'pan-african-comparative';

export interface IntelligenceHubFormInput {
  sector: StrategicPillar;
  mandateQuery: string;
  rigorLevel: AnalyticalRigor;
  geographicScope: GeographicScope;
  confidenceThreshold: number; // 60 - 100
  timeHorizonYears: number; // 1 - 5
  includeScenarios: boolean;
  targetInstitutions: string[];
}

export interface IntelligenceMetricItem {
  id: string;
  label: string;
  value: string;
  unit?: string;
  changeDirection: 'up' | 'down' | 'neutral';
  changePct: string;
  baselineReference: string;
  verificationLevel: 'VERIFIED' | 'PROVISIONAL' | 'STATISTICAL_MODEL';
  provenanceSource: string;
  extendedNotes: string;
}

export interface EmpiricalEvidenceRow {
  id: string;
  registryCode: string;
  indicatorName: string;
  documentedValue: string;
  sampleScope: string;
  sourceType: 'National Census' | 'Field Survey' | 'Statutory Audit' | 'Empirical Study';
  verificationStatus: 'VERIFIED' | 'EXTRACTED' | 'PROVISIONAL';
  citationReference: string;
  confidencePct: number;
  geography: string;
}

export interface ThematicSynthesisItem {
  id: string;
  themeTitle: string;
  executiveSynthesis: string;
  counterArguments: string[];
  statutoryPrecedent: string;
  policyRelevanceScore: number; // 1 - 100
  methodologyNotes: string;
}

export interface ScenarioPredictionItem {
  id: string;
  scenarioName: string;
  probabilityPct: number;
  projectedOutcome: string;
  roiAssessment: string;
  implementationCostGHS: string;
  timelineMonths: number;
  recommendedIntervention: string;
  riskFactor: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
}

export interface ActionableDirectiveItem {
  id: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  targetBody: string;
  directiveStatement: string;
  statutoryInstrument: string;
  deliverableDeadline: string;
  responsiblePillarLead: string;
}

export interface StructuredIntelligencePayload {
  reportId: string;
  generatedAt: string;
  sector: StrategicPillar;
  queryMandate: string;
  rigorLevel: AnalyticalRigor;
  confidenceScore: number;
  totalDataPointsAnalyzed: number;
  processingDurationMs: number;
  classification: string;
  executiveSummary: {
    coreFinding: string;
    strategicImplication: string;
    dataConfidenceNarrative: string;
    governanceDisclaimer: string;
  };
  metrics: IntelligenceMetricItem[];
  evidenceRows: EmpiricalEvidenceRow[];
  thematicSyntheses: ThematicSynthesisItem[];
  scenarios: ScenarioPredictionItem[];
  directives: ActionableDirectiveItem[];
  provenanceLog: {
    primarySourcesCount: number;
    auditVerificationHash: string;
    leadAnalystSignature: string;
  };
}

export interface PinnedBriefingItem {
  id: string;
  sourceType: 'metric' | 'evidence_row' | 'synthesis' | 'scenario' | 'directive' | 'entire_payload';
  title: string;
  snippet: string;
  sector: StrategicPillar;
  pinnedAt: string;
  payloadId: string;
}

// Policy & Advocacy Structured Types
export type AdvocacyDocType =
  | 'Legislative Petition'
  | 'Ministerial Memorandum'
  | 'Plain-Language Community Briefing'
  | 'Policy Position Paper';

export interface PolicyAdvocacyFormInput {
  documentType: AdvocacyDocType;
  sector: StrategicPillar;
  targetMinistry: string;
  title: string;
  primaryPetitionClause: string;
  urgencyLevel: 'Emergency Docket' | 'Statutory Cycle' | 'General Advocacy';
  statutoryBasis: string;
}

export interface StructuredPolicyBriefPayload {
  documentId: string;
  documentType: AdvocacyDocType;
  title: string;
  sector: StrategicPillar;
  targetMinistry: string;
  dateGenerated: string;
  classification: string;
  statutoryAuthority: string;
  executiveSummary: string;
  groundsForAction: string[];
  empiricalFindingsCited: Array<{
    finding: string;
    source: string;
    evidenceCode: string;
  }>;
  policyRemedies: Array<{
    remedy: string;
    targetEntity: string;
    timeline: string;
    budgetImpact: string;
  }>;
  communityImpactClause: string;
  signoffAuthority: {
    signatory: string;
    role: string;
    institution: string;
    verificationSeal: string;
  };
}
