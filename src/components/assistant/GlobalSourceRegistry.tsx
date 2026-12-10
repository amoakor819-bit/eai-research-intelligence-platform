import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Globe,
  BookOpen,
  Scale,
  Building2,
  FileText,
  Shield,
  Layers,
  ExternalLink,
  CheckCircle2,
  Lock,
  ChevronRight,
  Database,
  ArrowUpRight,
  Sparkles,
  Info,
} from 'lucide-react';
import {
  GlobalSourceCategory,
  SourceQualityTier,
  SourceRegistryItem,
  SourceRetrievalResult,
} from '../../types/sourceRegistry';
import { globalRetrievalService } from '../../services/sourceRetrievalService';
import { CANONICAL_GLOBAL_SOURCES } from '../../data/canonicalGlobalSources';
import { CANONICAL_STRATEGIC_PILLARS, StrategicPillar } from '../../data/strategicPillars';

interface GlobalSourceRegistryProps {
  onSelectSource?: (source: SourceRegistryItem) => void;
  onAskAssistantAboutSource?: (source: SourceRegistryItem) => void;
}

export const GlobalSourceRegistry: React.FC<GlobalSourceRegistryProps> = ({
  onSelectSource,
  onAskAssistantAboutSource,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<GlobalSourceCategory | 'all'>('all');
  const [selectedTier, setSelectedTier] = useState<SourceQualityTier | 'all'>('all');
  const [selectedPillar, setSelectedPillar] = useState<StrategicPillar | 'all'>('all');
  const [selectedJurisdiction, setSelectedJurisdiction] = useState<string>('all');
  const [openAccessOnly, setOpenAccessOnly] = useState(false);

  const [results, setResults] = useState<SourceRetrievalResult[]>([]);
  const [selectedSource, setSelectedSource] = useState<SourceRegistryItem | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  // Run retrieval pipeline
  useEffect(() => {
    let active = true;
    const fetchSources = async () => {
      setIsSearching(true);
      try {
        const fetched = await globalRetrievalService.retrieveSources(
          searchQuery,
          {
            category: selectedCategory,
            sourceTier: selectedTier,
            strategicPillar: selectedPillar,
            country: selectedJurisdiction === 'all' ? undefined : selectedJurisdiction,
            openAccessOnly,
          },
          50
        );
        if (active) {
          setResults(fetched);
          if (fetched.length > 0 && !selectedSource) {
            setSelectedSource(fetched[0].source);
          } else if (fetched.length > 0 && selectedSource) {
            const stillExists = fetched.find((f) => f.source.sourceId === selectedSource.sourceId);
            if (!stillExists) {
              setSelectedSource(fetched[0].source);
            }
          }
        }
      } catch (err) {
        console.error('Source search error:', err);
      } finally {
        if (active) setIsSearching(false);
      }
    };

    const timer = setTimeout(fetchSources, 150);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [
    searchQuery,
    selectedCategory,
    selectedTier,
    selectedPillar,
    selectedJurisdiction,
    openAccessOnly,
  ]);

  const getTierBadge = (tier: SourceQualityTier) => {
    switch (tier) {
      case 'tier_1_primary_authoritative':
        return {
          label: 'Tier 1 Primary Authority',
          className: 'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-800',
        };
      case 'tier_2_scholarly':
        return {
          label: 'Tier 2 Peer-Reviewed Scholarly',
          className: 'bg-blue-100 text-blue-900 border-blue-300 dark:bg-blue-950/80 dark:text-blue-300 dark:border-blue-800',
        };
      case 'tier_3_institutional':
        return {
          label: 'Tier 3 Institutional Research',
          className: 'bg-purple-100 text-purple-900 border-purple-300 dark:bg-purple-950/80 dark:text-purple-300 dark:border-purple-800',
        };
      case 'tier_4_reputable_reporting':
        return {
          label: 'Tier 4 Investigative Reporting',
          className: 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/80 dark:text-amber-300 dark:border-amber-800',
        };
      case 'tier_5_general_web':
      default:
        return {
          label: 'Tier 5 Open Repository',
          className: 'bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
        };
    }
  };

  const getCategoryIcon = (cat: GlobalSourceCategory) => {
    switch (cat) {
      case 'law':
        return <Scale className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />;
      case 'scholarly':
        return <BookOpen className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case 'government':
        return <Building2 className="h-4 w-4 text-amber-600 dark:text-amber-400" />;
      case 'international_org':
        return <Globe className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />;
      case 'data':
        return <Database className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />;
      case 'eai_internal':
        return <Shield className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />;
      default:
        return <FileText className="h-4 w-4 text-slate-500" />;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300" id="global-source-registry-view">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              EAI Retrieval Infrastructure • Phase 3 Part 2
            </span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="text-xs text-slate-500 font-mono">5-Tier Authority Taxonomy</span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#0F2137] dark:text-slate-100">
            Global Research Source Registry
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 max-w-3xl">
            Authoritative source discovery powering the Global Research Assistant. Grounded across primary statutory acts, peer-reviewed journals, national statistical censuses, multilateral briefs, and internal EAI dossiers.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="px-3 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs font-mono text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
            <Shield className="h-4 w-4 text-emerald-600" />
            <span>{results.length} Indexed Sources Grounded</span>
          </div>
        </div>
      </div>

      {/* Filter and Query Control Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3.5 shadow-2xs">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Natural Language / Keyword Search */}
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search across title, keywords, statutory acts, authors, or concepts (e.g. 'capitation grant', 'Act 778', 'AI ethics')..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          {/* Category Dropdown */}
          <div className="w-full md:w-52">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as any)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden"
            >
              <option value="all">All Categories</option>
              <option value="law">Law &amp; Constitution</option>
              <option value="government">Government &amp; Census</option>
              <option value="scholarly">Scholarly &amp; Journals</option>
              <option value="international_org">International Orgs (UN, AU)</option>
              <option value="ngo_thinktank">NGO &amp; Think Tanks</option>
              <option value="eai_internal">EAI Internal Archives</option>
              <option value="news">Reputable Journalism</option>
              <option value="data">Public Datasets</option>
            </select>
          </div>

          {/* Quality Tier Dropdown */}
          <div className="w-full md:w-52">
            <select
              value={selectedTier}
              onChange={(e) => setSelectedTier(e.target.value as any)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden"
            >
              <option value="all">All Authority Tiers</option>
              <option value="tier_1_primary_authoritative">Tier 1: Primary / Authoritative</option>
              <option value="tier_2_scholarly">Tier 2: Peer-Reviewed Scholarly</option>
              <option value="tier_3_institutional">Tier 3: Institutional Research</option>
              <option value="tier_4_reputable_reporting">Tier 4: Investigative Reporting</option>
              <option value="tier_5_general_web">Tier 5: Open Civic Web</option>
            </select>
          </div>
        </div>

        {/* Secondary Filter Chips */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono text-slate-400 uppercase font-semibold">
              Strategic Pillar:
            </span>
            <button
              type="button"
              onClick={() => setSelectedPillar('all')}
              className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                selectedPillar === 'all'
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
              }`}
            >
              All Pillars
            </button>
            {CANONICAL_STRATEGIC_PILLARS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPillar(p.id)}
                className={`px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                  selectedPillar === p.id
                    ? 'bg-emerald-700 text-white dark:bg-emerald-600'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                }`}
              >
                {p.shortName}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-1.5 cursor-pointer text-[11px] text-slate-600 dark:text-slate-400">
              <input
                type="checkbox"
                checked={openAccessOnly}
                onChange={(e) => setOpenAccessOnly(e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span>Open Access / Public Domain Only</span>
            </label>

            <span className="text-slate-300 dark:text-slate-700">•</span>

            <div className="flex items-center gap-1 text-[11px] font-mono text-slate-500">
              <span>Jurisdiction:</span>
              <select
                value={selectedJurisdiction}
                onChange={(e) => setSelectedJurisdiction(e.target.value)}
                className="bg-transparent border-none text-xs text-slate-700 dark:text-slate-300 focus:outline-hidden cursor-pointer"
              >
                <option value="all">All Jurisdictions</option>
                <option value="Ghana">Ghana</option>
                <option value="Pan-African">Pan-African</option>
                <option value="Global">Global</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Interface: Left = Ranked Results, Right = Deep Dossier Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Result List (7 cols) */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between px-1 text-xs text-slate-500">
            <span>
              Showing {results.length} {results.length === 1 ? 'match' : 'matches'} (Multi-Attribute Ranked)
            </span>
            <span className="font-mono text-[11px]">
              Weights: 50% Relevance • 35% Authority • 15% Recency
            </span>
          </div>

          {results.length === 0 ? (
            <div className="p-12 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 space-y-2">
              <Info className="h-8 w-8 text-slate-400 mx-auto" />
              <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                No matching sources found
              </div>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Try widening your query terms or resetting category and jurisdiction filters.
              </p>
            </div>
          ) : (
            results.map((res) => {
              const item = res.source;
              const isSelected = selectedSource?.sourceId === item.sourceId;
              const tierBadge = getTierBadge(item.sourceTier);

              return (
                <div
                  key={item.sourceId}
                  onClick={() => {
                    setSelectedSource(item);
                    if (onSelectSource) onSelectSource(item);
                  }}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'border-emerald-600 bg-emerald-50/40 dark:bg-emerald-950/30 dark:border-emerald-600 shadow-xs'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0 mt-0.5">
                        {getCategoryIcon(item.category)}
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`text-[9px] font-mono px-1.5 py-0.5 rounded border uppercase font-semibold ${tierBadge.className}`}
                          >
                            {tierBadge.label}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {item.year}
                          </span>
                          {item.country && (
                            <span className="text-[10px] text-slate-400 font-mono">
                              • {item.country}
                            </span>
                          )}
                        </div>

                        <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                          {item.title}
                        </h3>

                        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                          {item.abstract}
                        </p>

                        <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-slate-500 font-mono">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            {item.organization}
                          </span>
                          {item.referenceCode && (
                            <>
                              <span>•</span>
                              <span>Ref: {item.referenceCode}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Rank Badge */}
                    <div className="shrink-0 text-right space-y-1">
                      <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-mono font-bold text-slate-700 dark:text-slate-300">
                        <span>Rank: {res.combinedRankScore}%</span>
                      </div>
                      <div className="text-[9px] text-emerald-600 dark:text-emerald-400 font-mono">
                        Rel: {res.relevanceScore}%
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Column: Source Dossier & Metadata Inspection (5 cols) */}
        <div className="lg:col-span-5">
          {selectedSource ? (
            <div className="sticky top-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-5 shadow-sm">
              <div className="space-y-2 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[9px] font-mono px-2 py-0.5 rounded border uppercase font-bold ${
                      getTierBadge(selectedSource.sourceTier).className
                    }`}
                  >
                    {getTierBadge(selectedSource.sourceTier).label}
                  </span>

                  <span className="text-[10px] font-mono text-slate-400">
                    ID: {selectedSource.sourceId}
                  </span>
                </div>

                <h2 className="font-serif text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 leading-snug">
                  {selectedSource.title}
                </h2>

                <div className="text-xs text-slate-600 dark:text-slate-400">
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {selectedSource.authors.join(', ')}
                  </span>
                  <div>
                    {selectedSource.organization} • {selectedSource.publicationDate}
                  </div>
                </div>
              </div>

              {/* Provenance & Citation Metadata Box */}
              <div className="space-y-3 text-xs">
                <div className="text-[11px] font-mono uppercase font-bold text-slate-400">
                  Authority &amp; Verification Register
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                  <div className="p-2.5 rounded bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                    <span className="text-slate-400 block text-[9px]">JURISDICTION</span>
                    <span className="text-slate-800 dark:text-slate-200 font-semibold">
                      {selectedSource.jurisdiction || selectedSource.country || 'Global'}
                    </span>
                  </div>

                  <div className="p-2.5 rounded bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                    <span className="text-slate-400 block text-[9px]">ACCESS STATUS</span>
                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold capitalize">
                      {selectedSource.accessStatus.replace(/_/g, ' ')}
                    </span>
                  </div>

                  {selectedSource.referenceCode && (
                    <div className="p-2.5 rounded bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 col-span-2">
                      <span className="text-slate-400 block text-[9px]">CANONICAL REFERENCE</span>
                      <span className="text-slate-800 dark:text-slate-200 font-semibold">
                        {selectedSource.referenceCode}
                      </span>
                    </div>
                  )}

                  {selectedSource.doi && (
                    <div className="p-2.5 rounded bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 col-span-2">
                      <span className="text-slate-400 block text-[9px]">DOI IDENTIFIER</span>
                      <span className="text-blue-600 dark:text-blue-400 font-semibold">
                        {selectedSource.doi}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Abstract / Full Text Passage */}
              <div className="space-y-2 text-xs">
                <div className="text-[11px] font-mono uppercase font-bold text-slate-400">
                  Source Abstract &amp; Grounding Excerpt
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 leading-relaxed text-xs max-h-48 overflow-y-auto border border-slate-100 dark:border-slate-700">
                  {selectedSource.fullTextSnippet || selectedSource.abstract}
                </div>
              </div>

              {/* Keywords */}
              {selectedSource.keywords.length > 0 && (
                <div className="space-y-1.5 text-xs">
                  <div className="text-[11px] font-mono uppercase font-bold text-slate-400">
                    Indexed Topical Tags
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {selectedSource.keywords.map((k) => (
                      <span
                        key={k}
                        className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-mono"
                      >
                        #{k}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                {selectedSource.url && (
                  <a
                    href={selectedSource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <span>Inspect Authoritative Source</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}

                {onAskAssistantAboutSource && (
                  <button
                    type="button"
                    onClick={() => onAskAssistantAboutSource(selectedSource)}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors shadow-2xs"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Inquire with Research Assistant</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="p-8 text-center border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-xs text-slate-400">
              Select a source from the list to view its complete provenance and citation metadata.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
