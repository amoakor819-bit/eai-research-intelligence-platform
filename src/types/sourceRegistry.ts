// Educate Africa Institute (EAI) - Global Research Retrieval & Source Registry
// Phase 3 Part 2: Source Taxonomy, Canonical Providers, Quality Tiers & Hybrid Retrieval

import { StrategicPillar } from '../data/strategicPillars';

/**
 * Legitimate source categories across the global research ecosystem.
 */
export type GlobalSourceCategory =
  | 'scholarly'
  | 'government'
  | 'law'
  | 'international_org'
  | 'ngo_thinktank'
  | 'news'
  | 'data'
  | 'eai_internal'
  | 'user_documents';

/**
 * Specific granular document and publication types.
 */
export type GlobalSourceType =
  // Scholarly
  | 'journal_article'
  | 'research_paper'
  | 'working_paper'
  | 'preprint'
  | 'conference_paper'
  | 'thesis_dissertation'
  | 'open_access_repository'
  // Government
  | 'government_publication'
  | 'national_statistics'
  | 'development_plan'
  | 'parliamentary_act'
  | 'official_gazette'
  | 'ministerial_report'
  // Law
  | 'constitution'
  | 'statute_act'
  | 'legislative_instrument'
  | 'court_judgment'
  | 'regulatory_code'
  // International Organizations
  | 'un_report'
  | 'unesco_monograph'
  | 'unicef_assessment'
  | 'world_bank_economic_review'
  | 'imf_country_report'
  | 'oecd_review'
  | 'au_agenda_framework'
  | 'afdb_outlook'
  | 'who_technical_report'
  | 'ilo_convention'
  | 'undp_hdr'
  // NGO / Think Tank
  | 'ngo_advocacy_report'
  | 'thinktank_policy_brief'
  | 'research_institute_monograph'
  // News / Current Events
  | 'reputable_journalism'
  | 'investigative_dispatch'
  // Data
  | 'public_dataset'
  | 'survey_microdata'
  | 'economic_indicator_series'
  // EAI Internal
  | 'eai_evidence_record'
  | 'eai_research_dossier'
  | 'eai_policy_monitor'
  | 'eai_institutional_issue'
  | 'eai_published_report'
  | 'eai_knowledge_monograph'
  // User Documents
  | 'uploaded_user_document';

/**
 * 5-tier source authority taxonomy.
 */
export type SourceQualityTier =
  | 'tier_1_primary_authoritative' // Constitutions, Acts, gazettes, Supreme Court judgments, census
  | 'tier_2_scholarly'            // Peer-reviewed journals, university presses, canonical working papers
  | 'tier_3_institutional'        // World Bank, UN, AU, EAI vetted dossiers, recognized think tanks
  | 'tier_4_reputable_reporting'  // Verified reputable investigative journalism, official press statements
  | 'tier_5_general_web';         // Public web documentation, verified civic repositories

export type SourceAccessStatus =
  | 'open_access'
  | 'public_domain'
  | 'metadata_and_abstract_only'
  | 'restricted_institutional'
  | 'authorized_internal';

/**
 * Comprehensive Source Registry record representing legitimate sources in the ecosystem.
 * Strict integrity rule: only real metadata, never fake citations or fabricated URLs.
 */
export interface SourceRegistryItem {
  sourceId: string;
  title: string;
  author?: string;
  authors: string[];
  publisher?: string;
  organization: string;
  category: GlobalSourceCategory;
  sourceType: GlobalSourceType;
  sourceTier: SourceQualityTier;
  tierScore: number; // 1 to 5 (1 = highest authority)
  
  country?: string;
  region?: string;
  jurisdiction?: string;
  language: string;
  
  publicationDate: string; // ISO date or YYYY
  updatedDate?: string;
  year: number;
  
  url?: string;
  doi?: string;
  isbn?: string;
  referenceCode?: string;
  
  abstract: string;
  fullTextSnippet?: string;
  hasFullText: boolean;
  keywords: string[];
  
  accessStatus: SourceAccessStatus;
  openAccess: boolean;
  
  policyArea?: string;
  strategicPillar?: StrategicPillar;
  
  indexedAt: string;
  lastVerifiedAt: string;
  isCuratedCanonical?: boolean;
}

/**
 * Retrieval search filters.
 */
export interface SourceRetrievalFilters {
  query?: string;
  category?: GlobalSourceCategory | 'all';
  sourceTier?: SourceQualityTier | 'all';
  country?: string | 'all';
  region?: string | 'all';
  strategicPillar?: StrategicPillar | 'all';
  policyArea?: string;
  jurisdiction?: string;
  yearStart?: number;
  yearEnd?: number;
  openAccessOnly?: boolean;
  minTierScore?: number;
}

/**
 * Scored retrieval search result.
 */
export interface SourceRetrievalResult {
  source: SourceRegistryItem;
  relevanceScore: number; // 0 to 100
  authorityScore: number; // 0 to 100
  recencyScore: number;   // 0 to 100
  combinedRankScore: number; // Final weighted ranking
  matchedTerms: string[];
  matchExplanation: string;
}

/**
 * Extensible Provider Interface.
 * Allows pluggable providers (e.g. Scholarly, Government, Legal, Datasets, Internal EAI, Uploads).
 */
export interface IResearchSourceProvider {
  providerId: string;
  providerName: string;
  supportedCategories: GlobalSourceCategory[];
  isAvailable: () => boolean;
  search: (
    queryText: string,
    filters?: SourceRetrievalFilters,
    limit?: number
  ) => Promise<SourceRegistryItem[]>;
  getById: (sourceId: string) => Promise<SourceRegistryItem | null>;
}
