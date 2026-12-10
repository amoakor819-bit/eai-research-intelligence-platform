import { StrategicPillar } from '../data/strategicPillars';

export type IntelligenceAnalysisType =
  | 'policy_impact'
  | 'comparative_synthesis'
  | 'resource_equity'
  | 'pedagogy_reform'
  | 'intervention_feasibility';

export type GroundingScope =
  | 'institutional_archive'
  | 'statutory_framework'
  | 'empirical_field_data'
  | 'comprehensive';

export interface IntelligenceAnalysisRequest {
  sector: StrategicPillar;
  analysisType: IntelligenceAnalysisType;
  groundingScope: GroundingScope;
  researchQuestion: string;
  targetGeographies: string[];
  confidenceThreshold: number; // e.g. 80-99
  includeStatutoryActs: boolean;
  benchmarkHorizon: 'Current Cycle' | 'Multi-Year Longitudinal' | 'Projections to 2030';
}

export interface IntelligenceMetricCard {
  id: string;
  label: string;
  value: string;
  changeIndicator: 'positive' | 'negative' | 'neutral' | 'watch';
  benchmarkComparison: string;
  sampleSizeN: number;
  provenanceRef: string;
  methodologyNotes?: string;
  varianceRange?: string;
}

export interface EvidenceSynthesisRow {
  id: string;
  indicatorName: string;
  baselineValue: string;
  currentEvidenceValue: string;
  statutoryThreshold: string;
  status: 'Compliant' | 'Sub-Threshold' | 'Disparity Detected' | 'Insufficient Data';
  sourceDocument: string;
  verificationDate: string;
  targetPillar: StrategicPillar;
}

export interface ThematicFindingItem {
  id: string;
  pillarTheme: string;
  empiricalFinding: string;
  legalStatutoryContext: string;
  actionablePolicyImplications: string[];
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
}

export interface StatutoryUncertaintyItem {
  uncertaintyId: string;
  area: string;
  dataDeficitDescription: string;
  recommendedMethodology: string;
  impactOnPolicy: string;
}

export interface ActionRecommendationItem {
  id: string;
  priority: 'Immediate (0-30d)' | 'Mid-Term (30-90d)' | 'Strategic (1-2y)';
  targetEntity: string;
  statutoryInstrument: string;
  operationalRecommendation: string;
  resourceRequirementEstimate: string;
}

export interface StructuredIntelligenceOutput {
  id: string;
  docketId: string;
  generatedAt: string;
  modelExecutionTimeMs: number;
  sector: StrategicPillar;
  analysisType: IntelligenceAnalysisType;
  confidenceScore: number;
  executiveSummary: {
    headline: string;
    institutionalStance: string;
    statutoryGrounding: string;
    evidenceMaturityLevel: 'Verified Gold' | 'Empirical Peer' | 'Field Monitored';
  };
  highImpactMetrics: IntelligenceMetricCard[];
  evidenceSynthesisTable: EvidenceSynthesisRow[];
  thematicFindingsAccordion: ThematicFindingItem[];
  statutoryUncertaintyLog: StatutoryUncertaintyItem[];
  actionRecommendations: ActionRecommendationItem[];
  provenanceLedger: {
    archiveSourcesCount: number;
    primaryFieldSurveysCount: number;
    statutoryActsCited: string[];
    nonFabricationChecksum: string;
    signOffAuthority: string;
  };
}

// Policy & Advocacy Structured Types
export type AdvocacyDocumentFormat =
  | 'legislative_petition'
  | 'ministerial_memorandum'
  | 'community_briefing'
  | 'policy_position_paper';

export interface PolicyAdvocacyRequest {
  format: AdvocacyDocumentFormat;
  sector: StrategicPillar;
  title: string;
  drafter: string;
  sponsoringCoalition: string;
  targetBody: string;
  statutoryAnchor: string;
  focalCommunities?: string[];
  urgencyLevel: 'Standard Institutional Review' | 'High Statutory Priority' | 'Urgent Parliamentary Docket';
}

export interface StructuredAdvocacySection {
  id: string;
  sectionNumber: string;
  title: string;
  content: string;
  statutoryCitations: string[];
  evidencePointers: string[];
}

export interface StructuredPolicyAdvocacyDocument {
  id: string;
  referenceNumber: string;
  format: AdvocacyDocumentFormat;
  formatLabel: string;
  title: string;
  sector: StrategicPillar;
  classification: 'OFFICIAL PUBLIC ADVOCACY' | 'PARLIAMENTARY SUBMISSION' | 'MINISTERIAL MEMORANDUM' | 'COMMUNITY CIVIC BRIEF';
  issuedAt: string;
  headquarters: string;
  hotline: string;
  email: string;
  drafter: string;
  sponsoringCoalition: string;
  targetBody: string;
  statutoryAnchor: string;
  executiveStatement: string;
  sections: StructuredAdvocacySection[];
  signOffBlock: {
    authorizedBy: string;
    designation: string;
    place: string;
    date: string;
    verificationHash: string;
  };
  citationLedger: Array<{
    citationId: string;
    source: string;
    year: string;
    authorityLevel: 'Statutory Law' | 'Ministry Directive' | 'Empirical Survey' | 'Institutional Audit';
  }>;
}
