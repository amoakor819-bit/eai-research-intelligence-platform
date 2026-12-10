// Educate Africa Institute (EAI) - Global Research Assistant
// Types & Contracts for Conversational Foundation (Phase 3 Part 1 & Part 3)

import {
  TraceableClaim,
  SourceConflictDetail,
  ResearchGapReport,
  EvidenceIndicatorLevel,
  GroundedCitationItem,
} from './researchIntelligence';
import { ValueChainStage } from './intelligencePlatform';

export type ResearchMode =
  | 'general'
  | 'quick-research'
  | 'deep-research'
  | 'literature-review'
  | 'policy-analysis'
  | 'comparative-research'
  | 'document-analysis'
  | 'data-analysis';

export interface ResearchModeDef {
  id: ResearchMode;
  label: string;
  description: string;
  iconName: string;
}

export const RESEARCH_MODES: ResearchModeDef[] = [
  {
    id: 'general',
    label: 'General Research',
    description: 'Comprehensive research and inquiry across any subject or question',
    iconName: 'Compass',
  },
  {
    id: 'quick-research',
    label: 'Quick Research',
    description: 'Fast, concise answers with essential facts and immediate context',
    iconName: 'Zap',
  },
  {
    id: 'deep-research',
    label: 'Deep Research',
    description: 'Exhaustive multidimensional synthesis with structural nuances',
    iconName: 'Layers',
  },
  {
    id: 'literature-review',
    label: 'Literature Review',
    description: 'Academic and canonical synthesis of existing bodies of work',
    iconName: 'BookOpen',
  },
  {
    id: 'policy-analysis',
    label: 'Policy Analysis',
    description: 'Statutory examination, governance impact, and policy frameworks',
    iconName: 'Scale',
  },
  {
    id: 'comparative-research',
    label: 'Comparative Research',
    description: 'Side-by-side jurisdictional and cross-country analytical matrix',
    iconName: 'GitCompare',
  },
  {
    id: 'document-analysis',
    label: 'Document Analysis',
    description: 'Structural deconstruction of legal, statutory, or archival texts',
    iconName: 'FileText',
  },
  {
    id: 'data-analysis',
    label: 'Data Analysis',
    description: 'Quantitative interpretation, empirical trends, and statistical insights',
    iconName: 'BarChart3',
  },
];

export type EpistemicLabel =
  | 'FACT'
  | 'ANALYSIS'
  | 'UNCERTAINTY'
  | 'DRAFT RESEARCH INTERPRETATION';

export interface ResearchCitation {
  id: string;
  title: string;
  sourceType:
    | 'archive_document'
    | 'empirical_evidence'
    | 'policy_registry'
    | 'academic_dossier'
    | 'external_verified'
    | 'general_canon';
  referenceCode?: string;
  urlOrAnchor?: string;
  snippet?: string;
  confidenceScore?: number;
  publishedYear?: string | number;
  authorOrInstitution?: string;
  doi?: string;
  isbn?: string;
  sourceTier?: string;
  openAccess?: boolean;
  jurisdiction?: string;
  inlineMarker?: string;
}

export interface ResearchConversation {
  id: string;
  ownerId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  researchMode: ResearchMode;
  status: 'active' | 'archived' | 'deleting';
  summary?: string;
  sourceIds?: string[];
  visibility: 'private' | 'shared';
  messageCount?: number;
}

export interface ResearchMessage {
  id: string;
  conversationId: string;
  ownerId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  citations?: ResearchCitation[];
  sourceIds?: string[];
  epistemicTags?: EpistemicLabel[];
  claims?: TraceableClaim[];
  conflicts?: SourceConflictDetail[];
  researchGaps?: ResearchGapReport;
  evidenceIndicator?: EvidenceIndicatorLevel;
  evidenceMaturityScore?: number;
  fiveStageRecommendations?: Array<{
    stage: ValueChainStage;
    label: string;
    rationale: string;
  }>;
  createdAt: string;
  metadata?: {
    model?: string;
    tokens?: number;
    latencyMs?: number;
    researchMode?: ResearchMode;
    isFollowUpSuggestion?: boolean;
    suggestedFollowUps?: string[];
    governanceNotice?: string;
    isStreaming?: boolean;
    synthesisType?: 'literature_review' | 'policy_analysis' | 'comparative' | 'situation_analysis' | 'timeline' | 'general';
    [key: string]: any;
  };
}

export interface AssistantChatRequest {
  conversationId: string;
  currentMessage: string;
  history: Array<{
    role: 'user' | 'assistant';
    content: string;
  }>;
  researchMode: ResearchMode;
  userId: string;
}

export interface AssistantChatResponse {
  success: boolean;
  content: string;
  source: string;
  suggestedFollowUps?: string[];
  citations?: ResearchCitation[];
  groundedCitations?: GroundedCitationItem[];
  epistemicTags?: EpistemicLabel[];
  claims?: TraceableClaim[];
  conflicts?: SourceConflictDetail[];
  researchGaps?: ResearchGapReport;
  evidenceIndicator?: EvidenceIndicatorLevel;
  evidenceMaturityScore?: number;
  latencyMs?: number;
  governanceNotice?: string;
  error?: string;
}
