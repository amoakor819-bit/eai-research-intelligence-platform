// Educate Africa Institute (EAI) - Research Intelligence Panel
// Phase 3 Part 3: Claim-Evidence-Source Inspector, Evidence Maturity Engine, Conflict Detection & Gaps

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  Shield,
  Layers,
  AlertTriangle,
  AlertCircle,
  HelpCircle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  FileText,
  Database,
  BrainCircuit,
  TrendingUp,
  CheckCircle2,
  Clock,
  BookOpen,
  Scale,
  GitCompare,
  ArrowRight,
  Info,
  BadgeAlert,
  Search,
} from 'lucide-react';
import {
  EvidenceIndicatorLevel,
  GroundedCitationItem,
  ResearchGapReport,
  SourceConflictDetail,
  TraceableClaim,
} from '../../types/researchIntelligence';
import { ResearchCitation } from '../../types/assistant';
import { ValueChainStage } from '../../types/intelligencePlatform';
import { NavigationTab } from '../../types';

interface ResearchIntelligencePanelProps {
  claims?: TraceableClaim[];
  citations?: ResearchCitation[];
  groundedCitations?: GroundedCitationItem[];
  conflicts?: SourceConflictDetail[];
  researchGaps?: ResearchGapReport;
  evidenceIndicator?: EvidenceIndicatorLevel;
  evidenceMaturityScore?: number;
  onSelectTab?: (tab: NavigationTab) => void;
  governanceNotice?: string;
}

export const ResearchIntelligencePanel: React.FC<ResearchIntelligencePanelProps> = ({
  claims = [],
  citations = [],
  groundedCitations = [],
  conflicts = [],
  researchGaps,
  evidenceIndicator = 'Moderate evidence',
  evidenceMaturityScore = 75,
  onSelectTab,
  governanceNotice,
}) => {
  const [activeTab, setActiveTab] = useState<'claims' | 'conflicts' | 'gaps' | 'five-stage' | 'citations'>('claims');
  const [selectedClaimId, setSelectedClaimId] = useState<string | null>(
    claims.length > 0 ? claims[0].claimId : null
  );
  const [epistemicFilter, setEpistemicFilter] = useState<'ALL' | 'FACT' | 'ANALYSIS' | 'UNCERTAINTY'>('ALL');

  const filteredClaims = claims.filter((c) => {
    if (epistemicFilter === 'ALL') return true;
    return c.epistemicType === epistemicFilter;
  });

  // Evidence Indicator styling
  const indicatorColor =
    evidenceIndicator === 'Strong evidence'
      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
      : evidenceIndicator === 'Moderate evidence'
      ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border-blue-300 dark:border-blue-800'
      : evidenceIndicator === 'Conflicting evidence'
      ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border-rose-300 dark:border-rose-800'
      : evidenceIndicator === 'Limited evidence'
      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-300 dark:border-amber-800'
      : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700';

  const selectedClaim = claims.find((c) => c.claimId === selectedClaimId);

  // Calculate gaps count
  const totalGapsCount = researchGaps
    ? researchGaps.missingEvidenceGaps.length +
      researchGaps.outdatedEvidenceGaps.length +
      researchGaps.geographicGaps.length +
      researchGaps.populationGaps.length +
      researchGaps.methodologicalGaps.length +
      researchGaps.insufficientPrimaryGaps.length
    : 0;

  return (
    <div className="mt-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/90 shadow-2xs overflow-hidden">
      {/* ========================================================= */}
      {/* HEADER: EVIDENCE MATURITY & DETERMINISTIC INDICATOR       */}
      {/* ========================================================= */}
      <div className="p-3 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-emerald-600/10 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                EAI Research Intelligence
              </span>
              <span
                className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border ${indicatorColor}`}
              >
                {evidenceIndicator}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Claim-Evidence-Source Provenance & Maturity Engine
            </div>
          </div>
        </div>

        {/* Maturity Score Metric Bar (Verified=1.0, Extracted=0.6, Draft=0.25, Superseded=0) */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-[10px] font-mono uppercase text-slate-400">
              Evidence Maturity
            </div>
            <div className="text-xs font-mono font-bold text-slate-800 dark:text-slate-200">
              {evidenceMaturityScore}% <span className="text-[10px] font-normal text-slate-500">(1.0 scale)</span>
            </div>
          </div>
          <div className="w-20 sm:w-24 h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                evidenceMaturityScore >= 80
                  ? 'bg-emerald-600'
                  : evidenceMaturityScore >= 50
                  ? 'bg-blue-600'
                  : 'bg-amber-500'
              }`}
              style={{ width: `${Math.max(5, Math.min(100, evidenceMaturityScore))}%` }}
            />
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* TABS NAVIGATION                                           */}
      {/* ========================================================= */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 text-xs overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('claims')}
          className={`px-3 py-2 font-medium flex items-center gap-1.5 border-b-2 whitespace-nowrap transition-colors ${
            activeTab === 'claims'
              ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400 font-semibold bg-white dark:bg-slate-900'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>Claim Traceability ({claims.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('citations')}
          className={`px-3 py-2 font-medium flex items-center gap-1.5 border-b-2 whitespace-nowrap transition-colors ${
            activeTab === 'citations'
              ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400 font-semibold bg-white dark:bg-slate-900'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>Grounded Sources ({citations.length || groundedCitations.length})</span>
        </button>

        {conflicts.length > 0 && (
          <button
            type="button"
            onClick={() => setActiveTab('conflicts')}
            className={`px-3 py-2 font-medium flex items-center gap-1.5 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'conflicts'
                ? 'border-rose-600 text-rose-700 dark:text-rose-400 font-semibold bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-rose-600'
            }`}
          >
            <GitCompare className="h-3.5 w-3.5 text-rose-600" />
            <span>Divergence & Conflicts ({conflicts.length})</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setActiveTab('gaps')}
          className={`px-3 py-2 font-medium flex items-center gap-1.5 border-b-2 whitespace-nowrap transition-colors ${
            activeTab === 'gaps'
              ? 'border-amber-600 text-amber-700 dark:text-amber-400 font-semibold bg-white dark:bg-slate-900'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <AlertCircle className="h-3.5 w-3.5 text-amber-500" />
          <span>Research Gaps ({totalGapsCount})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('five-stage')}
          className={`px-3 py-2 font-medium flex items-center gap-1.5 border-b-2 whitespace-nowrap transition-colors ${
            activeTab === 'five-stage'
              ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400 font-semibold bg-white dark:bg-slate-900'
              : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <BrainCircuit className="h-3.5 w-3.5 text-emerald-600" />
          <span>5-Stage EAI Pipeline</span>
        </button>
      </div>

      {/* ========================================================= */}
      {/* TAB CONTENT: 1. CLAIM-EVIDENCE-SOURCE MODEL               */}
      {/* ========================================================= */}
      {activeTab === 'claims' && (
        <div className="p-3 space-y-3">
          {/* Provenance Flow Banner */}
          <div className="p-2.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40 text-[11px] text-emerald-900 dark:text-emerald-300">
            <div className="font-bold font-mono text-[10px] uppercase text-emerald-700 dark:text-emerald-400 mb-1 flex items-center gap-1.5">
              <span>Traceability Chain</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] text-slate-700 dark:text-slate-300">
              <span className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border">CLAIM</span>
              <span>→</span>
              <span className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border">EVIDENCE</span>
              <span>→</span>
              <span className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border">SOURCE</span>
              <span>→</span>
              <span className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border">DOCUMENT</span>
              <span>→</span>
              <span className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border">PASSAGE / DATA</span>
              <span>→</span>
              <span className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border">DATE</span>
              <span>→</span>
              <span className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border">STATUS</span>
            </div>
          </div>

          {claims.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500">
              No individual claim records extracted for this general inquiry.
            </div>
          ) : (
            <div className="space-y-3">
              {/* Epistemic Filter Chips */}
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="text-[10px] font-mono text-slate-400 font-semibold uppercase mr-1">
                  Epistemic Filter:
                </span>
                {(['ALL', 'FACT', 'ANALYSIS', 'UNCERTAINTY'] as const).map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setEpistemicFilter(tag)}
                    className={`px-2.5 py-0.5 rounded-md font-mono text-[10px] font-semibold transition-colors ${
                      epistemicFilter === tag
                        ? 'bg-[#0F2137] text-white dark:bg-slate-800 dark:text-[#D49A3D]'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {tag}
                    {tag !== 'ALL' && ` (${claims.filter((c) => c.epistemicType === tag).length})`}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Claims List */}
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {filteredClaims.length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-400">
                      No claims matching the {epistemicFilter} filter.
                    </div>
                  ) : (
                    filteredClaims.map((claim, idx) => {
                      const isSelected = claim.claimId === selectedClaimId;
                  const epistemicBadge =
                    claim.epistemicType === 'FACT'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : claim.epistemicType === 'ANALYSIS'
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                      : claim.epistemicType === 'UNCERTAINTY'
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                      : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300';

                  return (
                    <button
                      key={claim.claimId}
                      type="button"
                      onClick={() => setSelectedClaimId(claim.claimId)}
                      className={`w-full text-left p-2.5 rounded-lg border text-xs transition-all space-y-1 ${
                        isSelected
                          ? 'border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/20 shadow-2xs'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 bg-white dark:bg-slate-900'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className={`text-[9px] font-mono uppercase font-bold px-1.5 py-0.5 rounded ${epistemicBadge}`}>
                          {claim.epistemicType}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          {claim.confidenceScore}% confidence
                        </span>
                      </div>
                      <div className="font-medium text-slate-800 dark:text-slate-200 line-clamp-2">
                        {claim.claimText}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate flex items-center gap-1">
                        <span>Source:</span>
                        <span className="font-semibold">{claim.primarySourceTitle || 'Canonical Registry'}</span>
                      </div>
                    </button>
                  );
                }))}
              </div>

              {/* Claim Traceability Details Inspector */}
              <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 text-xs space-y-2.5">
                {selectedClaim ? (
                  <>
                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                      <span className="text-[11px] font-bold text-slate-900 dark:text-slate-100">
                        Claim Provenance Dossier
                      </span>
                      <span className="text-[10px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                        {selectedClaim.verificationStatus}
                      </span>
                    </div>

                    <div>
                      <div className="text-[10px] font-mono uppercase text-slate-400">Claim Statement</div>
                      <div className="text-xs text-slate-800 dark:text-slate-200 font-medium mt-0.5">
                        {selectedClaim.claimText}
                      </div>
                    </div>

                    <div>
                      <div className="text-[10px] font-mono uppercase text-slate-400">
                        Supporting Passage / Empirical Data
                      </div>
                      <blockquote className="mt-1 p-2 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-700 dark:text-slate-300 italic">
                        &ldquo;{selectedClaim.sourcePassageOrData}&rdquo;
                      </blockquote>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-200 dark:border-slate-800 text-[11px]">
                      <div>
                        <span className="text-[10px] text-slate-400 block">Source Document:</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">
                          {selectedClaim.primarySourceTitle}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Publication Date:</span>
                        <span className="font-mono text-slate-700 dark:text-slate-300">
                          {selectedClaim.publicationDate || 'Gazetted Record'}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Authority Tier:</span>
                        <span className="font-medium text-slate-700 dark:text-slate-300 capitalize">
                          {selectedClaim.sourceTier?.replace(/_/g, ' ') || 'Primary Authoritative'}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Source Type:</span>
                        <span className="font-medium text-slate-700 dark:text-slate-300 capitalize">
                          {selectedClaim.sourceType?.replace(/_/g, ' ') || 'Statutory Instrument'}
                        </span>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="py-12 text-center text-slate-400">
                    Select a claim to inspect its full provenance chain.
                  </div>
                )}
              </div>
            </div>
          </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB CONTENT: 2. GROUNDED SOURCES & CITATIONS              */}
      {/* ========================================================= */}
      {activeTab === 'citations' && (
        <div className="p-3 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Verified retrieved sources backing this research synthesis</span>
            <span className="font-mono text-[11px] text-emerald-600 font-medium">
              Zero-Fabrication Enforcement
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {citations.map((c, idx) => (
              <div
                key={c.id || idx}
                className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs space-y-2 hover:border-emerald-500/40 transition-colors"
              >
                <div className="flex items-start justify-between gap-1.5">
                  <div className="font-bold text-slate-900 dark:text-slate-100 line-clamp-2">
                    <span className="text-emerald-600 dark:text-emerald-400 mr-1 font-mono">
                      [{idx + 1}]
                    </span>
                    {c.title}
                  </div>
                  {c.urlOrAnchor && (
                    <a
                      href={c.urlOrAnchor}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-400 hover:text-emerald-600 transition-colors shrink-0 p-0.5"
                      title="Open source URL"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>

                {c.snippet && (
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2 italic">
                    &ldquo;{c.snippet}&rdquo;
                  </p>
                )}

                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-1.5 border-t border-slate-100 dark:border-slate-800">
                  <span className="truncate font-semibold text-slate-700 dark:text-slate-300">
                    {c.authorOrInstitution || 'Educate Africa Institute'}
                  </span>
                  <span>
                    {c.publishedYear ? `${c.publishedYear} • ` : ''}
                    {c.referenceCode || (c.confidenceScore ? `${c.confidenceScore}% confidence` : 'Indexed')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB CONTENT: 3. CONFLICTING SOURCES & DIVERGENCE          */}
      {/* ========================================================= */}
      {activeTab === 'conflicts' && (
        <div className="p-3 space-y-3">
          <div className="p-2.5 rounded-lg bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 text-xs text-rose-900 dark:text-rose-300 flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">Empirical Divergence & Methodological Disagreement Detected</div>
              <div className="text-[11px] text-rose-700 dark:text-rose-400 mt-0.5">
                EAI research integrity requires transparently documenting conflicting empirical findings rather than artificially harmonizing disparate sources.
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {conflicts.map((conf) => (
              <div
                key={conf.conflictId}
                className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs space-y-2.5"
              >
                <div className="font-bold text-slate-900 dark:text-slate-100 flex items-center justify-between">
                  <span>Topic: {conf.topicOrIndicator}</span>
                  <span className="text-[10px] font-mono text-rose-600 font-semibold uppercase">
                    Active Divergence
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {/* Source A */}
                  <div className="p-2.5 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 space-y-1">
                    <div className="text-[10px] font-mono uppercase font-bold text-slate-500">
                      Perspective A: {conf.sourceA.organization} ({conf.sourceA.year})
                    </div>
                    <div className="font-medium text-slate-800 dark:text-slate-200 text-[11px]">
                      {conf.sourceA.title}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 italic">
                      &ldquo;{conf.sourceA.claimOrFinding}&rdquo;
                    </div>
                    {conf.sourceA.methodology && (
                      <div className="text-[10px] text-slate-400 pt-1">
                        Methodology: {conf.sourceA.methodology}
                      </div>
                    )}
                  </div>

                  {/* Source B */}
                  <div className="p-2.5 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 space-y-1">
                    <div className="text-[10px] font-mono uppercase font-bold text-slate-500">
                      Perspective B: {conf.sourceB.organization} ({conf.sourceB.year})
                    </div>
                    <div className="font-medium text-slate-800 dark:text-slate-200 text-[11px]">
                      {conf.sourceB.title}
                    </div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 italic">
                      &ldquo;{conf.sourceB.claimOrFinding}&rdquo;
                    </div>
                    {conf.sourceB.methodology && (
                      <div className="text-[10px] text-slate-400 pt-1">
                        Methodology: {conf.sourceB.methodology}
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-2 rounded bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 text-[11px] text-amber-900 dark:text-amber-300 space-y-1">
                  <div>
                    <span className="font-bold">Identified Reason for Divergence: </span>
                    {conf.divergenceReason}
                  </div>
                  <div>
                    <span className="font-bold">Unresolved Uncertainty: </span>
                    {conf.unresolvedUncertainty}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB CONTENT: 4. EMPIRICAL RESEARCH GAP ENGINE             */}
      {/* ========================================================= */}
      {activeTab === 'gaps' && (
        <div className="p-3 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-600 dark:text-slate-400">
              Objective Empirical Gaps Identified Across Retrieved Research
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              No Invented Gaps · Evidence-Derived
            </span>
          </div>

          {totalGapsCount === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500">
              High comprehensive coverage; no critical empirical gaps flagged for this dossier.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {/* Primary Legal Gaps */}
              {researchGaps?.insufficientPrimaryGaps.map((g, idx) => (
                <div
                  key={`prim_${idx}`}
                  className="p-2.5 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20 text-xs space-y-1"
                >
                  <div className="text-[10px] font-mono uppercase font-bold text-amber-800 dark:text-amber-400 flex items-center gap-1">
                    <Scale className="h-3 w-3" />
                    <span>Insufficient Primary Authority</span>
                  </div>
                  <div className="text-slate-700 dark:text-slate-300 text-[11px]">{g}</div>
                </div>
              ))}

              {/* Geographic Gaps */}
              {researchGaps?.geographicGaps.map((g, idx) => (
                <div
                  key={`geo_${idx}`}
                  className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs space-y-1"
                >
                  <div className="text-[10px] font-mono uppercase font-bold text-slate-600 dark:text-slate-400 flex items-center gap-1">
                    <Info className="h-3 w-3" />
                    <span>Geographic Concentration Gap</span>
                  </div>
                  <div className="text-slate-700 dark:text-slate-300 text-[11px]">{g}</div>
                </div>
              ))}

              {/* Population / Demographic Gaps */}
              {researchGaps?.populationGaps.map((g, idx) => (
                <div
                  key={`pop_${idx}`}
                  className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs space-y-1"
                >
                  <div className="text-[10px] font-mono uppercase font-bold text-slate-600 dark:text-slate-400 flex items-center gap-1">
                    <Info className="h-3 w-3" />
                    <span>Demographic Disaggregation Gap</span>
                  </div>
                  <div className="text-slate-700 dark:text-slate-300 text-[11px]">{g}</div>
                </div>
              ))}

              {/* Outdated Evidence Gaps */}
              {researchGaps?.outdatedEvidenceGaps.map((g, idx) => (
                <div
                  key={`time_${idx}`}
                  className="p-2.5 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/20 text-xs space-y-1"
                >
                  <div className="text-[10px] font-mono uppercase font-bold text-amber-800 dark:text-amber-400 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>Temporal Recency Gap</span>
                  </div>
                  <div className="text-slate-700 dark:text-slate-300 text-[11px]">{g}</div>
                </div>
              ))}

              {/* Methodological Gaps */}
              {researchGaps?.methodologicalGaps.map((g, idx) => (
                <div
                  key={`meth_${idx}`}
                  className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-xs space-y-1"
                >
                  <div className="text-[10px] font-mono uppercase font-bold text-slate-600 dark:text-slate-400 flex items-center gap-1">
                    <Info className="h-3 w-3" />
                    <span>Methodological Architecture Gap</span>
                  </div>
                  <div className="text-slate-700 dark:text-slate-300 text-[11px]">{g}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB CONTENT: 5. FIVE-STAGE EAI VALUE CHAIN ORCHESTRATION   */}
      {/* ========================================================= */}
      {activeTab === 'five-stage' && (
        <div className="p-3 space-y-3">
          <div className="text-xs text-slate-500">
            Orchestrate inquiry across the 5 integrated stages of the EAI Research Intelligence Platform:
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
            {/* Stage 1: Data Hub */}
            <button
              type="button"
              onClick={() => onSelectTab && onSelectTab('data-hub')}
              className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-500 text-left transition-all group space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <Database className="h-4 w-4 text-emerald-600" />
                <span className="text-[10px] font-mono font-bold text-slate-400">STAGE 1</span>
              </div>
              <div className="font-bold text-slate-900 dark:text-slate-100 text-xs group-hover:text-emerald-600 transition-colors">
                Data Hub
              </div>
              <div className="text-[11px] text-slate-500 line-clamp-2">
                Inspect raw telemetry, EMIS surveys, and census indicators.
              </div>
              <div className="text-[10px] font-semibold text-emerald-600 flex items-center gap-1 pt-1">
                <span>Open Data Hub</span>
                <ArrowRight className="h-3 w-3" />
              </div>
            </button>

            {/* Stage 2: Evidence Matrix */}
            <button
              type="button"
              onClick={() => onSelectTab && onSelectTab('evidence-matrix')}
              className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-500 text-left transition-all group space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span className="text-[10px] font-mono font-bold text-slate-400">STAGE 2</span>
              </div>
              <div className="font-bold text-slate-900 dark:text-slate-100 text-xs group-hover:text-emerald-600 transition-colors">
                Evidence Matrix
              </div>
              <div className="text-[11px] text-slate-500 line-clamp-2">
                Audit evidence maturity ({evidenceMaturityScore}%) & certification seals.
              </div>
              <div className="text-[10px] font-semibold text-emerald-600 flex items-center gap-1 pt-1">
                <span>Inspect Seals</span>
                <ArrowRight className="h-3 w-3" />
              </div>
            </button>

            {/* Stage 3: Intelligence Hub */}
            <button
              type="button"
              onClick={() => onSelectTab && onSelectTab('intelligence-hub')}
              className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-500 text-left transition-all group space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <BrainCircuit className="h-4 w-4 text-emerald-600" />
                <span className="text-[10px] font-mono font-bold text-slate-400">STAGE 3</span>
              </div>
              <div className="font-bold text-slate-900 dark:text-slate-100 text-xs group-hover:text-emerald-600 transition-colors">
                Intelligence Hub
              </div>
              <div className="text-[11px] text-slate-500 line-clamp-2">
                Deep analytical matrix with longitudinal policy projections.
              </div>
              <div className="text-[10px] font-semibold text-emerald-600 flex items-center gap-1 pt-1">
                <span>View Analytics</span>
                <ArrowRight className="h-3 w-3" />
              </div>
            </button>

            {/* Stage 4: Decision Support */}
            <button
              type="button"
              onClick={() => onSelectTab && onSelectTab('decision-support')}
              className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-500 text-left transition-all group space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <TrendingUp className="h-4 w-4 text-emerald-600" />
                <span className="text-[10px] font-mono font-bold text-slate-400">STAGE 4</span>
              </div>
              <div className="font-bold text-slate-900 dark:text-slate-100 text-xs group-hover:text-emerald-600 transition-colors">
                Decision Support
              </div>
              <div className="text-[11px] text-slate-500 line-clamp-2">
                Simulate strategic policy trade-offs and resource models.
              </div>
              <div className="text-[10px] font-semibold text-emerald-600 flex items-center gap-1 pt-1">
                <span>Run Simulator</span>
                <ArrowRight className="h-3 w-3" />
              </div>
            </button>

            {/* Stage 5: Policy & Advocacy */}
            <button
              type="button"
              onClick={() => onSelectTab && onSelectTab('policy-advocacy')}
              className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-500 text-left transition-all group space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <FileText className="h-4 w-4 text-emerald-600" />
                <span className="text-[10px] font-mono font-bold text-slate-400">STAGE 5</span>
              </div>
              <div className="font-bold text-slate-900 dark:text-slate-100 text-xs group-hover:text-emerald-600 transition-colors">
                Policy & Advocacy
              </div>
              <div className="text-[11px] text-slate-500 line-clamp-2">
                Draft evidence-backed statutory petitions & reform briefs.
              </div>
              <div className="text-[10px] font-semibold text-emerald-600 flex items-center gap-1 pt-1">
                <span>Draft Brief</span>
                <ArrowRight className="h-3 w-3" />
              </div>
            </button>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* FOOTER: EAI RESEARCH GOVERNANCE DIRECTIVE                 */}
      {/* ========================================================= */}
      <div className="p-2.5 bg-slate-50/80 dark:bg-slate-950/70 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[10px] font-mono text-slate-400">
        <div className="flex items-center gap-1.5 truncate">
          <Shield className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
          <span className="truncate">
            {governanceNotice ||
              'EAI Institutional Governance: AI provides research synthesis. Official positions require Executive Directorate sign-off.'}
          </span>
        </div>
        <span className="shrink-0 text-slate-400 font-bold ml-2">Human Review Authoritative</span>
      </div>
    </div>
  );
};
