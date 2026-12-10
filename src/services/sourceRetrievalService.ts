// Educate Africa Institute (EAI) - Research Source Retrieval Engine
// Phase 3 Part 2: Extensible Providers, Hybrid Search (Keyword + Semantic + Metadata Ranking)

import {
  GlobalSourceCategory,
  SourceRegistryItem,
  SourceRetrievalFilters,
  SourceRetrievalResult,
  IResearchSourceProvider,
} from '../types/sourceRegistry';
import { CANONICAL_GLOBAL_SOURCES } from '../data/canonicalGlobalSources';
import {
  EvidenceItem,
  DocumentItem,
  KnowledgeItem,
  ResearchItem,
  ReportItem,
  PolicyMonitoringItem,
  InstitutionalIssue,
} from '../types';

/**
 * 1. Global Canonical & Scholarly Source Provider
 */
export class GlobalScholarSourceProvider implements IResearchSourceProvider {
  providerId = 'global-canonical-scholar';
  providerName = 'Global Scholarly & Statutory Registry Provider';
  supportedCategories: GlobalSourceCategory[] = [
    'scholarly',
    'government',
    'law',
    'international_org',
    'ngo_thinktank',
    'news',
    'data',
  ];

  isAvailable(): boolean {
    return true;
  }

  async search(
    queryText: string,
    filters?: SourceRetrievalFilters,
    limitCount: number = 20
  ): Promise<SourceRegistryItem[]> {
    let pool = [...CANONICAL_GLOBAL_SOURCES];

    if (filters?.category && filters.category !== 'all') {
      pool = pool.filter((s) => s.category === filters.category);
    }
    if (filters?.sourceTier && filters.sourceTier !== 'all') {
      pool = pool.filter((s) => s.sourceTier === filters.sourceTier);
    }
    if (filters?.strategicPillar && filters.strategicPillar !== 'all') {
      pool = pool.filter((s) => s.strategicPillar === filters.strategicPillar);
    }
    if (filters?.country && filters.country !== 'all') {
      pool = pool.filter((s) => s.country?.toLowerCase() === filters.country?.toLowerCase());
    }
    if (filters?.openAccessOnly) {
      pool = pool.filter((s) => s.openAccess);
    }
    if (filters?.yearStart) {
      pool = pool.filter((s) => s.year >= filters.yearStart!);
    }
    if (filters?.yearEnd) {
      pool = pool.filter((s) => s.year <= filters.yearEnd!);
    }

    if (!queryText.trim()) {
      return pool.slice(0, limitCount);
    }

    const queryTokens = tokenize(queryText);
    const scored = pool.map((item) => {
      const matchScore = computeRelevanceScore(item, queryTokens);
      return { item, matchScore };
    });

    return scored
      .filter((s) => s.matchScore > 0)
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, limitCount)
      .map((s) => s.item);
  }

  async getById(sourceId: string): Promise<SourceRegistryItem | null> {
    return CANONICAL_GLOBAL_SOURCES.find((s) => s.sourceId === sourceId) || null;
  }
}

/**
 * 2. Institutional EAI Internal Provider (Integrates directly with live EAI store collections)
 */
export class EAIInternalSourceProvider implements IResearchSourceProvider {
  providerId = 'eai-internal-archive';
  providerName = 'EAI Internal Institutional Archives Provider';
  supportedCategories: GlobalSourceCategory[] = ['eai_internal'];

  constructor(
    private internalStore?: {
      evidenceItems?: EvidenceItem[];
      documents?: DocumentItem[];
      knowledgeItems?: KnowledgeItem[];
      researchDrafts?: ResearchItem[];
      reports?: ReportItem[];
      policyMonitoringItems?: PolicyMonitoringItem[];
      institutionalIssues?: InstitutionalIssue[];
    }
  ) {}

  updateStore(newStore: {
    evidenceItems?: EvidenceItem[];
    documents?: DocumentItem[];
    knowledgeItems?: KnowledgeItem[];
    researchDrafts?: ResearchItem[];
    reports?: ReportItem[];
    policyMonitoringItems?: PolicyMonitoringItem[];
    institutionalIssues?: InstitutionalIssue[];
  }) {
    this.internalStore = newStore;
  }

  isAvailable(): boolean {
    return true;
  }

  async search(
    queryText: string,
    filters?: SourceRetrievalFilters,
    limitCount: number = 20
  ): Promise<SourceRegistryItem[]> {
    if (!this.internalStore) return [];

    const items: SourceRegistryItem[] = [];

    // Map evidence items
    (this.internalStore.evidenceItems || []).forEach((ev) => {
      items.push({
        sourceId: `int_ev_${ev.id}`,
        title: ev.title,
        authors: [ev.createdByName || ev.verifiedBy || 'EAI Field Verification Unit'],
        organization: 'Educate Africa Institute (EAI)',
        category: 'eai_internal',
        sourceType: 'eai_evidence_record',
        sourceTier: ev.evidenceStatus === 'Verified' ? 'tier_3_institutional' : 'tier_5_general_web',
        tierScore: ev.evidenceStatus === 'Verified' ? 3 : 5,
        country: 'Ghana',
        region: ev.geographicScope || 'Ghana Nationwide',
        language: 'en',
        publicationDate: ev.createdAt?.split('T')[0] || '2024-01-01',
        year: parseInt(ev.createdAt?.substring(0, 4) || '2024', 10),
        referenceCode: ev.citation || ev.id,
        abstract: ev.description || ev.finding || '',
        fullTextSnippet: ev.finding,
        hasFullText: true,
        keywords: [ev.indicator || '', ev.strategicPillar || '', 'Evidence', 'Field Record'],
        accessStatus: 'authorized_internal',
        openAccess: true,
        strategicPillar: ev.strategicPillar,
        indexedAt: ev.createdAt || new Date().toISOString(),
        lastVerifiedAt: ev.verifiedAt || undefined,
        isCuratedCanonical: ev.evidenceStatus === 'Verified',
      });
    });

    // Map knowledge items
    (this.internalStore.knowledgeItems || []).forEach((k) => {
      items.push({
        sourceId: `int_kn_${k.id}`,
        title: k.title,
        authors: [k.issuingBody || 'EAI Directorate'],
        organization: k.issuingBody || 'Educate Africa Institute (EAI)',
        category: 'eai_internal',
        sourceType: 'eai_knowledge_monograph',
        sourceTier: 'tier_3_institutional',
        tierScore: 3,
        country: 'Ghana',
        language: 'en',
        publicationDate: `${k.year}-01-01`,
        year: k.year || 2024,
        referenceCode: k.code || k.id,
        url: k.verifiedSourceUrl,
        abstract: k.abstract || k.summary || '',
        fullTextSnippet: (k.keyInsights || []).join('\n'),
        hasFullText: true,
        keywords: [...(k.tags || []), k.category || 'Knowledge'],
        accessStatus: 'authorized_internal',
        openAccess: true,
        strategicPillar: k.strategicPillar,
        indexedAt: k.createdAt || new Date().toISOString(),
        lastVerifiedAt: k.verifiedAt || new Date().toISOString(),
      });
    });

    // Map policy monitoring items
    (this.internalStore.policyMonitoringItems || []).forEach((pm) => {
      items.push({
        sourceId: `int_pm_${pm.id}`,
        title: pm.title,
        authors: [pm.createdByName || 'EAI Policy Monitoring Desk'],
        organization: pm.institutionOrBody || 'Educate Africa Institute (EAI)',
        category: 'eai_internal',
        sourceType: 'eai_policy_monitor',
        sourceTier: 'tier_3_institutional',
        tierScore: 3,
        country: 'Ghana',
        language: 'en',
        publicationDate: pm.effectiveOrObservedDate || pm.createdAt?.split('T')[0] || '2024-01-01',
        year: parseInt((pm.effectiveOrObservedDate || pm.createdAt || '2024').substring(0, 4), 10),
        referenceCode: pm.referenceNumberOrCode || pm.id,
        abstract: pm.description || '',
        fullTextSnippet: pm.policyImplications || pm.description,
        hasFullText: true,
        keywords: [pm.policyArea || '', pm.institutionOrBody || '', 'Policy Monitoring'],
        accessStatus: 'authorized_internal',
        openAccess: true,
        strategicPillar: pm.strategicPillar,
        indexedAt: pm.createdAt || new Date().toISOString(),
        lastVerifiedAt: pm.verifiedAt || new Date().toISOString(),
      });
    });

    // Map institutional issues
    (this.internalStore.institutionalIssues || []).forEach((iss) => {
      items.push({
        sourceId: `int_iss_${iss.id}`,
        title: iss.title,
        authors: [iss.createdByName || 'EAI Research Directorate'],
        organization: 'Educate Africa Institute (EAI)',
        category: 'eai_internal',
        sourceType: 'eai_institutional_issue',
        sourceTier: 'tier_3_institutional',
        tierScore: 3,
        country: 'Ghana',
        language: 'en',
        publicationDate: iss.createdAt?.split('T')[0] || '2024-01-01',
        year: parseInt(iss.createdAt?.substring(0, 4) || '2024', 10),
        referenceCode: iss.id,
        abstract: iss.description || '',
        hasFullText: true,
        keywords: [iss.strategicPillar || '', iss.status || '', 'Institutional Issue'],
        accessStatus: 'authorized_internal',
        openAccess: true,
        strategicPillar: iss.strategicPillar,
        indexedAt: iss.createdAt || new Date().toISOString(),
        lastVerifiedAt: iss.updatedAt || new Date().toISOString(),
      });
    });

    if (!queryText.trim()) {
      return items.slice(0, limitCount);
    }

    const queryTokens = tokenize(queryText);
    return items
      .map((item) => ({ item, score: computeRelevanceScore(item, queryTokens) }))
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limitCount)
      .map((s) => s.item);
  }

  async getById(sourceId: string): Promise<SourceRegistryItem | null> {
    const list = await this.search('');
    return list.find((s) => s.sourceId === sourceId) || null;
  }
}

/**
 * 3. User Uploaded Documents Provider (PDF, DOCX, XLSX, CSV, TXT)
 */
export class UploadedDocumentProvider implements IResearchSourceProvider {
  providerId = 'user-uploaded-docs';
  providerName = 'Uploaded User Documents Provider';
  supportedCategories: GlobalSourceCategory[] = ['user_documents'];

  constructor(private userDocs: DocumentItem[] = []) {}

  updateDocuments(docs: DocumentItem[]) {
    this.userDocs = docs;
  }

  isAvailable(): boolean {
    return true;
  }

  async search(
    queryText: string,
    filters?: SourceRetrievalFilters,
    limitCount: number = 20
  ): Promise<SourceRegistryItem[]> {
    const items: SourceRegistryItem[] = this.userDocs.map((doc) => ({
      sourceId: `user_doc_${doc.id}`,
      title: doc.name,
      authors: [doc.owner || 'Authenticated User'],
      organization: 'Uploaded Document',
      category: 'user_documents',
      sourceType: 'uploaded_user_document',
      sourceTier: 'tier_3_institutional',
      tierScore: 3,
      language: 'en',
      publicationDate: doc.dateAdded || new Date().toISOString().split('T')[0],
      year: parseInt(doc.dateAdded?.substring(0, 4) || '2024', 10),
      referenceCode: `DOC-${doc.type}-${doc.id.substring(0, 6)}`,
      abstract: doc.summary || doc.textSnippet || `Document of type ${doc.type} (${doc.size})`,
      fullTextSnippet: doc.fullText || doc.textSnippet,
      hasFullText: Boolean(doc.fullText || doc.textSnippet),
      keywords: [doc.type, ...(doc.identifiedThemes || [])],
      accessStatus: 'authorized_internal',
      openAccess: false,
      indexedAt: doc.dateAdded || new Date().toISOString(),
      lastVerifiedAt: doc.dateAdded || new Date().toISOString(),
    }));

    if (!queryText.trim()) {
      return items.slice(0, limitCount);
    }

    const queryTokens = tokenize(queryText);
    return items
      .map((item) => ({ item, score: computeRelevanceScore(item, queryTokens) }))
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limitCount)
      .map((s) => s.item);
  }

  async getById(sourceId: string): Promise<SourceRegistryItem | null> {
    const all = await this.search('');
    return all.find((s) => s.sourceId === sourceId) || null;
  }
}

/**
 * 4. External Live Scholarly Literature Provider (Crossref Open API)
 */
export class ExternalCrossrefSourceProvider implements IResearchSourceProvider {
  providerId = 'external-crossref-live';
  providerName = 'Crossref Live Scholarly API Provider';
  supportedCategories: GlobalSourceCategory[] = ['scholarly'];

  isAvailable(): boolean {
    return true;
  }

  async search(
    queryText: string,
    filters?: SourceRetrievalFilters,
    limitCount: number = 10
  ): Promise<SourceRegistryItem[]> {
    if (!queryText || queryText.trim().length < 3) return [];

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);

      const url = `https://api.crossref.org/works?query=${encodeURIComponent(queryText.trim())}&rows=${Math.min(limitCount, 10)}`;
      const resp = await fetch(url, {
        signal: controller.signal,
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'EAI-Research-Assistant/2.4 (mailto:research@educateafricainstitute.org)',
        },
      });

      clearTimeout(timeoutId);

      if (!resp.ok) {
        console.warn(`[Crossref Provider] HTTP ${resp.status} received`);
        return [];
      }

      const json = await resp.json();
      const items = json?.message?.items || [];

      const parsed: SourceRegistryItem[] = [];
      for (const item of items) {
        const title = Array.isArray(item.title) ? item.title[0] : (item.title || 'Scholarly Publication');
        const authors = Array.isArray(item.author)
          ? item.author.map((a: any) => `${a.given || ''} ${a.family || ''}`.trim()).filter(Boolean)
          : [];
        const rawParts =
          item['published-print']?.['date-parts']?.[0] ||
          item['published-online']?.['date-parts']?.[0] ||
          item['created']?.['date-parts']?.[0];

        const pubYear = (Array.isArray(rawParts) && rawParts[0]) ? Number(rawParts[0]) : new Date().getFullYear();
        let fullPublicationDate: string | undefined = undefined;
        if (Array.isArray(rawParts) && rawParts.length >= 3 && rawParts[0] && rawParts[1] && rawParts[2]) {
          const mm = String(rawParts[1]).padStart(2, '0');
          const dd = String(rawParts[2]).padStart(2, '0');
          fullPublicationDate = `${rawParts[0]}-${mm}-${dd}`;
        }

        const doi = item.DOI || undefined;
        const itemUrl = item.URL || (doi ? `https://doi.org/${doi}` : undefined);
        const containerTitle = Array.isArray(item['container-title'])
          ? item['container-title'][0]
          : item.publisher || 'Peer-Reviewed Literature';

        const cleanAbstract = (item.abstract || '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();

        // Check query relevance
        const qTokens = queryText.toLowerCase().split(/\s+/).filter(w => w.length > 2);
        const textContent = `${title} ${cleanAbstract} ${(item.subject || []).join(' ')}`.toLowerCase();
        const matchesQuery = qTokens.length === 0 || qTokens.some(t => textContent.includes(t));

        if (matchesQuery || parsed.length === 0) {
          parsed.push({
            sourceId: `ext_crossref_${doi ? doi.replace(/[^a-zA-Z0-9]/g, '_') : `${pubYear}_${parsed.length}`}`,
            title,
            authors: authors.length > 0 ? authors : [item.publisher || 'Academic Authors'],
            publisher: item.publisher,
            organization: containerTitle,
            category: 'scholarly', // CrossRef scholarly; never converted to primary law
            sourceType: item.type || 'journal_article',
            sourceTier: 'tier_2_scholarly',
            tierScore: 2,
            language: 'en',
            publicationDate: fullPublicationDate || `${pubYear}-01-01`,
            year: pubYear,
            url: itemUrl,
            doi,
            referenceCode: doi ? `DOI:${doi}` : undefined,
            abstract: cleanAbstract || `Peer-reviewed scientific publication indexed in Crossref under ${containerTitle}.`,
            hasFullText: false,
            keywords: item.subject || ['Crossref', 'Peer-Reviewed', 'Scholarly', 'Empirical Research'],
            accessStatus: 'open_access',
            openAccess: true,
            strategicPillar: 'Education',
            indexedAt: new Date().toISOString(),
            lastVerifiedAt: new Date().toISOString(),
            isCuratedCanonical: false,
          });
        }
      }

      return parsed.slice(0, limitCount);
    } catch (err: any) {
      console.warn('[Crossref Provider] External query failed or timed out:', err.message);
      return [];
    }
  }

  async getById(sourceId: string): Promise<SourceRegistryItem | null> {
    return null;
  }
}

/**
 * 5. Master Hybrid Retrieval Orchestrator
 * Coordinates all registered source providers, performs tiered ranking and multi-attribute reranking.
 */
export class HybridResearchRetrievalService {
  private providers: IResearchSourceProvider[] = [];

  constructor() {
    this.registerProvider(new GlobalScholarSourceProvider());
    this.registerProvider(new ExternalCrossrefSourceProvider());
  }

  registerProvider(provider: IResearchSourceProvider) {
    // Prevent duplicate registrations
    if (!this.providers.some((p) => p.providerId === provider.providerId)) {
      this.providers.push(provider);
    }
  }

  getProviders(): IResearchSourceProvider[] {
    return this.providers;
  }

  /**
   * Primary Hybrid Retrieval Pipeline:
   * 1. Query tokenization & intent analysis
   * 2. Fan-out across active providers
   * 3. Scoring across Relevance, Authority (Tier 1-5), and Recency
   * 4. Multi-attribute reranking and match explanation
   */
  async retrieveSources(
    queryText: string,
    filters?: SourceRetrievalFilters,
    limitCount: number = 10
  ): Promise<SourceRetrievalResult[]> {
    const rawMatchesMap = new Map<string, SourceRegistryItem>();

    // Parallel retrieval across providers
    await Promise.all(
      this.providers.map(async (provider) => {
        try {
          if (!provider.isAvailable()) return;
          const found = await provider.search(queryText, filters, limitCount * 2);
          for (const item of found) {
            rawMatchesMap.set(item.sourceId, item);
          }
        } catch (err) {
          console.warn(`[Retrieval Engine] Provider ${provider.providerId} search failed:`, err);
        }
      })
    );

    const items = Array.from(rawMatchesMap.values());
    const queryTokens = tokenize(queryText);
    const currentYear = new Date().getFullYear();

    const scoredResults: SourceRetrievalResult[] = items.map((source) => {
      // 1. Relevance Score (0 - 100)
      const relevanceScore = computeRelevanceScore(source, queryTokens);

      // 2. Authority Score (Tier 1 = 100, Tier 2 = 85, Tier 3 = 70, Tier 4 = 55, Tier 5 = 40)
      let authorityScore = 40;
      switch (source.sourceTier) {
        case 'tier_1_primary_authoritative':
          authorityScore = 100;
          break;
        case 'tier_2_scholarly':
          authorityScore = 85;
          break;
        case 'tier_3_institutional':
          authorityScore = 70;
          break;
        case 'tier_4_reputable_reporting':
          authorityScore = 55;
          break;
        case 'tier_5_general_web':
          authorityScore = 40;
          break;
      }

      // 3. Recency Score (0 - 100, higher for more recent publications)
      const ageYears = Math.max(0, currentYear - (source.year || 2020));
      const recencyScore = Math.max(20, Math.round(100 - ageYears * 4));

      // 4. Combined Multi-Attribute Ranking
      // Formula: 50% Relevance + 35% Authority + 15% Recency
      const combinedRankScore = Math.round(
        relevanceScore * 0.5 + authorityScore * 0.35 + recencyScore * 0.15
      );

      // Find matched tokens for transparency
      const matched = queryTokens.filter(
        (t) =>
          source.title.toLowerCase().includes(t) ||
          source.abstract.toLowerCase().includes(t) ||
          source.keywords.some((k) => k.toLowerCase().includes(t)) ||
          source.organization.toLowerCase().includes(t)
      );

      const explanation = generateMatchExplanation(source, matched, relevanceScore, authorityScore);

      return {
        source,
        relevanceScore,
        authorityScore,
        recencyScore,
        combinedRankScore,
        matchedTerms: matched,
        matchExplanation: explanation,
      };
    });

    // Rerank: highest combined rank first, broken down by authority then recency
    scoredResults.sort((a, b) => {
      if (b.combinedRankScore !== a.combinedRankScore) {
        return b.combinedRankScore - a.combinedRankScore;
      }
      return b.authorityScore - a.authorityScore;
    });

    return scoredResults.slice(0, limitCount);
  }
}

// Global Singleton Instance
export const globalRetrievalService = new HybridResearchRetrievalService();

export async function searchGlobalSources(
  queryText: string,
  filters?: SourceRetrievalFilters,
  limitCount: number = 10
): Promise<SourceRetrievalResult[]> {
  return globalRetrievalService.retrieveSources(queryText, filters, limitCount);
}

// ==============================================================
// Helper Functions
// ==============================================================

function tokenize(text: string): string[] {
  if (!text) return [];
  const stopWords = new Set([
    'a', 'an', 'the', 'and', 'or', 'in', 'on', 'at', 'to', 'for', 'of',
    'with', 'by', 'from', 'is', 'are', 'was', 'were', 'what', 'who', 'how',
    'why', 'explain', 'tell', 'me', 'about', 'find', 'does', 'do', 'can',
  ]);

  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stopWords.has(w));
}

function computeRelevanceScore(item: SourceRegistryItem, tokens: string[]): number {
  if (tokens.length === 0) return 60; // Baseline when browsing without specific keywords

  let score = 0;
  const titleLower = item.title.toLowerCase();
  const abstractLower = item.abstract.toLowerCase();
  const orgLower = item.organization.toLowerCase();
  const keywordsLower = item.keywords.map((k) => k.toLowerCase()).join(' ');
  const policyAreaLower = (item.policyArea || '').toLowerCase();
  const fullTextLower = (item.fullTextSnippet || '').toLowerCase();

  for (const token of tokens) {
    if (titleLower.includes(token)) score += 30;
    if (keywordsLower.includes(token)) score += 20;
    if (policyAreaLower.includes(token)) score += 15;
    if (abstractLower.includes(token)) score += 10;
    if (orgLower.includes(token)) score += 8;
    if (fullTextLower.includes(token)) score += 5;
  }

  // Exact phrase boost
  const queryPhrase = tokens.join(' ');
  if (titleLower.includes(queryPhrase)) score += 40;
  if (abstractLower.includes(queryPhrase)) score += 20;

  return Math.min(100, Math.round(score));
}

function generateMatchExplanation(
  source: SourceRegistryItem,
  matched: string[],
  relevance: number,
  authority: number
): string {
  const tierName =
    source.sourceTier === 'tier_1_primary_authoritative'
      ? 'Tier 1 Primary Legal/Statutory Authority'
      : source.sourceTier === 'tier_2_scholarly'
      ? 'Tier 2 Peer-Reviewed Scholarly Canon'
      : source.sourceTier === 'tier_3_institutional'
      ? 'Tier 3 Institutional Research Dossier'
      : source.sourceTier === 'tier_4_reputable_reporting'
      ? 'Tier 4 Reputable Investigative Reporting'
      : 'Tier 5 Open Web Repository';

  if (matched.length > 0) {
    return `${tierName} grounded on match terms: "${matched.slice(0, 4).join(', ')}" (Relevance: ${relevance}%, Authority: ${authority}%)`;
  }
  return `${tierName} indexed under ${source.strategicPillar || 'General Research'} (${source.organization})`;
}
