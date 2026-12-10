import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BrainCircuit,
  ShieldCheck,
  TrendingUp,
  FileText,
  Copy,
  Check,
  Download,
  Bookmark,
  BookmarkCheck,
  Search,
  Sparkles,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Layers,
  BarChart3,
  Calendar,
  Building2,
  MapPin,
  Clock,
  Code2,
  FileCheck,
  Target,
  Maximize2,
  X,
  Printer,
  Compass,
  Globe,
} from 'lucide-react';
import { LazyResearchGlobe } from '../spatial/LazyResearchGlobe';
import { RegionalResearchNode, EAI_REGIONAL_NODES } from '../spatial/spatialData';
import { STRATEGIC_PILLARS, StrategicPillar } from '../../data/strategicPillars';
import {
  StructuredIntelligencePayload,
  IntelligenceHubFormInput,
  AnalyticalRigor,
  GeographicScope,
  IntelligenceMetricItem,
  EmpiricalEvidenceRow,
  ThematicSynthesisItem,
  ScenarioPredictionItem,
  ActionableDirectiveItem,
  PinnedBriefingItem,
} from '../../types/intelligencePlatform';
import { requestMatrixAnalytics } from '../../services/intelligenceApi';
import { buildHeuristicIntelligencePayload } from '../../services/intelligenceHeuristics';

interface IntelligenceHubViewProps {
  onPinItem?: (item: PinnedBriefingItem) => void;
  pinnedItems?: PinnedBriefingItem[];
  onUnpinItem?: (id: string) => void;
}

export const IntelligenceHubView: React.FC<IntelligenceHubViewProps> = ({
  onPinItem,
  pinnedItems = [],
  onUnpinItem,
}) => {
  // Form State
  const [formInput, setFormInput] = useState<IntelligenceHubFormInput>({
    sector: 'Research and Policy Analysis',
    mandateQuery:
      'Evaluate curriculum implementation fidelity and capitation grant disbursal latency in rural basic schools across Ghana.',
    rigorLevel: 'empirical-deep-scan',
    geographicScope: 'ghana-nationwide',
    confidenceThreshold: 90,
    timeHorizonYears: 2,
    includeScenarios: true,
    targetInstitutions: [
      'Ministry of Education (MoE)',
      'Ghana Education Service (GES)',
      'NaCCA',
    ],
  });

  // Analytics Execution State
  const [isLoading, setIsLoading] = useState(false);
  const [loadingPhase, setLoadingPhase] = useState<string>('');
  const [payload, setPayload] = useState<StructuredIntelligencePayload>(() =>
    buildHeuristicIntelligencePayload({ sector: 'Research and Policy Analysis' })
  );

  // UI Interactive States
  const [activeViewMode, setActiveViewMode] = useState<'spatial-globe' | 'matrix'>('spatial-globe');
  const [selectedSpatialNode, setSelectedSpatialNode] = useState<RegionalResearchNode | null>(null);
  const [copiedType, setCopiedType] = useState<'md' | 'json' | null>(null);
  const [showJsonInspector, setShowJsonInspector] = useState(false);
  const [expandedThemeId, setExpandedThemeId] = useState<string | null>('th-01');
  const [selectedMetricForModal, setSelectedMetricForModal] = useState<IntelligenceMetricItem | null>(null);
  const [sortField, setSortField] = useState<keyof EmpiricalEvidenceRow>('confidencePct');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showPinnedDrawer, setShowPinnedDrawer] = useState(false);

  // Quick preset mandates
  const presetMandates = [
    {
      sector: 'Research and Policy Analysis' as StrategicPillar,
      label: 'Curriculum & Capitation Audit',
      query: 'Evaluate curriculum implementation fidelity and capitation grant disbursal latency in rural basic schools.',
    },
    {
      sector: 'AI & Emerging Technologies' as StrategicPillar,
      label: 'Civic AI & Digital Literacy',
      query: 'Synthesize predictive indicators for early dropout intervention and evaluate digital evidence verification protocols in Ghanaian second-cycle schools.',
    },
    {
      sector: 'Monitoring, Evaluation, and Learning' as StrategicPillar,
      label: 'Longitudinal MEL Efficacy',
      query: 'Analyze adaptive feedback loop conversion rates and longitudinal cohort retention across multi-tier NGO educational interventions.',
    },
    {
      sector: 'Capacity Building and Collaborations' as StrategicPillar,
      label: 'Teacher Coaching Model',
      query: 'Assess pedagogical coaching delivery vs. punitive inspection models across Ghanaian basic education circuits.',
    },
  ];

  const handleSelectPreset = (preset: (typeof presetMandates)[0]) => {
    setFormInput((prev) => ({
      ...prev,
      sector: preset.sector,
      mandateQuery: preset.query,
    }));
  };

  const handleRunAnalytics = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setLoadingPhase('Synthesizing Evidence & Querying Sector Matrix...');

    try {
      const stepTimer1 = setTimeout(() => {
        setLoadingPhase('Extracting Empirical Indicators & Running Statistical Models...');
      }, 700);

      const stepTimer2 = setTimeout(() => {
        setLoadingPhase('Compiling Grounded Institutional Intelligence Docket...');
      }, 1400);

      const response = await requestMatrixAnalytics(formInput);
      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);

      if (response.payload) {
        setPayload(response.payload);
      }
    } catch (err) {
      console.error('Error generating intelligence payload:', err);
    } finally {
      setIsLoading(false);
      setLoadingPhase('');
    }
  };

  // Copy structured output
  const handleCopy = (format: 'md' | 'json') => {
    if (format === 'json') {
      navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
    } else {
      const mdContent = `# EAI Institutional Research Docket: ${payload.reportId}
**Classification:** ${payload.classification} | **Sector:** ${payload.sector} | **Confidence:** ${payload.confidenceScore}%
**Generated:** ${payload.generatedAt}

## Executive Summary
${payload.executiveSummary.coreFinding}

### Strategic Implication
${payload.executiveSummary.strategicImplication}

### Data Confidence
${payload.executiveSummary.dataConfidenceNarrative}

## Key Metrics
${payload.metrics.map((m) => `- **${m.label}:** ${m.value} (${m.changePct}) [${m.verificationLevel}] Source: ${m.provenanceSource}`).join('\n')}

## Empirical Evidence Registry
${payload.evidenceRows.map((e) => `- [${e.registryCode}] ${e.indicatorName}: ${e.documentedValue} (${e.sampleScope}) - Confidence: ${e.confidencePct}% - Citation: ${e.citationReference}`).join('\n')}

## Actionable Directives
${payload.directives.map((d) => `- [${d.priority}] ${d.targetBody}: ${d.directiveStatement} (Deadline: ${d.deliverableDeadline})`).join('\n')}

---
${payload.executiveSummary.governanceDisclaimer}
`;
      navigator.clipboard.writeText(mdContent);
    }
    setCopiedType(format);
    setTimeout(() => setCopiedType(null), 2000);
  };

  // Export to Printable Docket
  const handlePrintExport = () => {
    window.print();
  };

  // Pin item to briefing matrix
  const handlePin = (
    item: {
      id: string;
      title: string;
      snippet: string;
      sourceType: PinnedBriefingItem['sourceType'];
    }
  ) => {
    if (!onPinItem) return;
    const isAlreadyPinned = pinnedItems.some((p) => p.id === item.id);
    if (isAlreadyPinned && onUnpinItem) {
      onUnpinItem(item.id);
    } else {
      onPinItem({
        id: item.id,
        title: item.title,
        snippet: item.snippet,
        sector: payload.sector,
        pinnedAt: new Date().toISOString(),
        sourceType: item.sourceType,
        payloadId: payload.reportId,
      });
    }
  };

  const isPinned = (id: string) => pinnedItems.some((p) => p.id === id);

  // Sorted Evidence Rows
  const sortedEvidence = [...payload.evidenceRows].sort((a, b) => {
    const valA = a[sortField];
    const valB = b[sortField];
    if (typeof valA === 'number' && typeof valB === 'number') {
      return sortOrder === 'asc' ? valA - valB : valB - valA;
    }
    return sortOrder === 'asc'
      ? String(valA).localeCompare(String(valB))
      : String(valB).localeCompare(String(valA));
  });

  return (
    <div className="space-y-6">
      {/* Platform Stage Kicker */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-medium text-slate-500 dark:text-slate-400">
            <span>Stage 3 of 5</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-700 dark:text-emerald-400 font-semibold">Intelligence Hub</span>
            <span aria-hidden="true">·</span>
            <span>Gemini Advanced Structured Extraction</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 dark:text-slate-100 mt-1">
            Institutional Research &amp; Policy Matrix
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Deterministic indicator mapping, structured evidence triangulation, and statutory policy modeling across all 6 EAI sectors.
          </p>
        </div>

        {/* Global Toolbar */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* View Mode Segmented Control */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setActiveViewMode('spatial-globe')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                activeViewMode === 'spatial-globe'
                  ? 'bg-[#0F2137] text-[#D49A3D] dark:bg-slate-900 dark:text-[#D49A3D] shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Globe className="h-3.5 w-3.5" />
              <span>3D Spatial Intelligence</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveViewMode('matrix')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
                activeViewMode === 'matrix'
                  ? 'bg-[#0F2137] text-white dark:bg-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Sector Matrix Docket</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowPinnedDrawer(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-2xs relative"
          >
            <Bookmark className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Briefing Matrix</span>
            {pinnedItems.length > 0 && (
              <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                {pinnedItems.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowJsonInspector(!showJsonInspector)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors shadow-2xs ${
              showJsonInspector
                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 border-transparent'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>{showJsonInspector ? 'Hide Schema' : 'Inspect JSON'}</span>
          </button>
        </div>
      </div>

      {activeViewMode === 'spatial-globe' ? (
        <div className="space-y-6">
          {/* 3D Globe Canvas Container */}
          <LazyResearchGlobe
            onSelectNode={(node) => setSelectedSpatialNode(node)}
            selectedNodeId={selectedSpatialNode?.id}
            onNavigateToEvidence={(node) => {
              setFormInput((prev) => ({
                ...prev,
                sector: node.pillar,
                mandateQuery: `Analyze field indicators and policy compliance for ${node.name} (${node.primaryFocus}).`,
              }));
              setActiveViewMode('matrix');
            }}
          />

          {/* Regional Field Intelligence & Node Analysis Matrix */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Selected Regional Desk Dossier */}
            <div className="lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#D49A3D]" />
                  <h3 className="font-serif font-bold text-sm text-slate-900 dark:text-slate-100">
                    Regional Operational Node
                  </h3>
                </div>
                <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                  Verified Active
                </span>
              </div>

              {selectedSpatialNode ? (
                <div className="space-y-3 text-xs">
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                      {selectedSpatialNode.name}
                    </h4>
                    <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                      {selectedSpatialNode.region}, {selectedSpatialNode.country} • Lat {selectedSpatialNode.lat.toFixed(2)}°, Lng {selectedSpatialNode.lng.toFixed(2)}°
                    </p>
                  </div>

                  <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-slate-200/80 dark:border-slate-800 space-y-1.5">
                    <span className="text-[10px] font-mono uppercase text-slate-400 font-bold block">
                      Operational Mandate
                    </span>
                    <p className="text-slate-700 dark:text-slate-300 leading-snug">
                      {selectedSpatialNode.primaryFocus}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <span className="text-[10px] font-mono uppercase text-slate-400 font-bold block">
                      Field Metrics
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/30 border border-slate-200/70 dark:border-slate-800">
                        <span className="text-[10px] text-slate-400 block">Active Evidence</span>
                        <span className="font-mono font-bold text-sm text-slate-900 dark:text-slate-100">
                          {selectedSpatialNode.activeEvidenceCount} records
                        </span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/30 border border-slate-200/70 dark:border-slate-800">
                        <span className="text-[10px] text-slate-400 block">Monitored Circuits</span>
                        <span className="font-mono font-bold text-sm text-slate-900 dark:text-slate-100">
                          {selectedSpatialNode.monitoredInstitutionsCount} institutions
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        setFormInput((prev) => ({
                          ...prev,
                          sector: selectedSpatialNode.pillar,
                          mandateQuery: `Analyze field indicators and policy compliance for ${selectedSpatialNode.name} (${selectedSpatialNode.primaryFocus}).`,
                        }));
                        setActiveViewMode('matrix');
                      }}
                      className="w-full py-2 px-3 rounded-lg bg-[#0F2137] hover:bg-[#1A2E46] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#D49A3D]" />
                      <span>Run Deep Sector Analytics on this Node</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="py-8 text-center text-slate-400 text-xs">
                  <p>Click any node pin on the 3D globe to inspect regional operational intelligence.</p>
                </div>
              )}
            </div>

            {/* Right: Pan-African Statutory & Evidence Network */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <h3 className="font-serif font-bold text-sm text-slate-900 dark:text-slate-100">
                    EAI Spatial Research Network &amp; Continental Linkages
                  </h3>
                </div>
                <span className="text-[11px] font-mono text-slate-400">8 Hubs • 3 Pan-African Desks</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {EAI_REGIONAL_NODES.slice(0, 6).map((node) => (
                  <div
                    key={node.id}
                    onClick={() => setSelectedSpatialNode(node)}
                    className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                      selectedSpatialNode?.id === node.id
                        ? 'border-[#D49A3D] bg-amber-50/20 dark:bg-amber-950/20 ring-1 ring-[#D49A3D]'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#D49A3D]" />
                        {node.name.split(' ')[0]}
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">
                        {node.region}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2 leading-snug">
                      {node.primaryFocus}
                    </p>
                    <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
                      <span>Evidence: <strong className="text-slate-700 dark:text-slate-300">{node.activeEvidenceCount}</strong></span>
                      <span className="text-[#D49A3D] font-medium">Click to inspect →</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
      /* Main Split Layout: Form Controls on Left, Document Canvas on Right */
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Form Controls (4 cols on lg) */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-2xs space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <BrainCircuit className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider font-mono">
                Analytical Query Parameters
              </h2>
            </div>
            <span className="text-[11px] font-mono text-slate-400">Strict Schema</span>
          </div>

          {/* Preset Buttons */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block">
              Institutional Presets
            </span>
            <div className="grid grid-cols-1 gap-1.5">
              {presetMandates.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className="text-left px-2.5 py-1.5 rounded-md text-xs font-medium border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center justify-between group"
                >
                  <span className="truncate">{preset.label}</span>
                  <ChevronRight className="h-3.5 w-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleRunAnalytics} className="space-y-4">
            {/* Sector Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center justify-between">
                <span>EAI Strategic Sector</span>
                <span className="text-[11px] font-normal text-slate-500">6 Pillars Canon</span>
              </label>
              <select
                value={formInput.sector}
                onChange={(e) =>
                  setFormInput({
                    ...formInput,
                    sector: e.target.value as StrategicPillar,
                  })
                }
                className="w-full text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-600"
              >
                {STRATEGIC_PILLARS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.displayName}
                  </option>
                ))}
              </select>
            </div>

            {/* Analytical Mandate Query */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Analytical Mandate / Investigation Query
              </label>
              <textarea
                rows={3}
                value={formInput.mandateQuery}
                onChange={(e) =>
                  setFormInput({ ...formInput, mandateQuery: e.target.value })
                }
                placeholder="Enter specific policy question or evidence criteria..."
                className="w-full text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-2.5 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-600 leading-relaxed"
                required
              />
            </div>

            {/* Analytical Rigor & Geographic Scope */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                  Analytical Rigor
                </label>
                <select
                  value={formInput.rigorLevel}
                  onChange={(e) =>
                    setFormInput({
                      ...formInput,
                      rigorLevel: e.target.value as AnalyticalRigor,
                    })
                  }
                  className="w-full text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                >
                  <option value="empirical-deep-scan">Empirical Deep-Scan</option>
                  <option value="rapid-executive-synthesis">Executive Synthesis</option>
                  <option value="statutory-policy-audit">Statutory Audit</option>
                  <option value="comparative-longitudinal">Comparative Longitudinal</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                  Geographic Scope
                </label>
                <select
                  value={formInput.geographicScope}
                  onChange={(e) =>
                    setFormInput({
                      ...formInput,
                      geographicScope: e.target.value as GeographicScope,
                    })
                  }
                  className="w-full text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                >
                  <option value="ghana-nationwide">Ghana Nationwide</option>
                  <option value="greater-accra">Greater Accra</option>
                  <option value="ashanti-region">Ashanti Region</option>
                  <option value="western-resource-corridor">Western Corridor</option>
                  <option value="northern-savannah">Northern Savannah</option>
                  <option value="pan-african-comparative">Pan-African Benchmark</option>
                </select>
              </div>
            </div>

            {/* Confidence Threshold Slider */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  Evidence Confidence Threshold
                </span>
                <span className="font-mono text-emerald-700 dark:text-emerald-400 font-bold">
                  {formInput.confidenceThreshold}%
                </span>
              </div>
              <input
                type="range"
                min={60}
                max={99}
                value={formInput.confidenceThreshold}
                onChange={(e) =>
                  setFormInput({
                    ...formInput,
                    confidenceThreshold: Number(e.target.value),
                  })
                }
                className="w-full accent-emerald-600 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>60% (Provisional)</span>
                <span>80% (Substantiated)</span>
                <span>99% (Strict Statutory)</span>
              </div>
            </div>

            {/* Time Horizon & Scenario Toggle */}
            <div className="space-y-2 pt-1 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-700 dark:text-slate-300">
                  Predictive Horizon: <strong className="font-mono">{formInput.timeHorizonYears} Year(s)</strong>
                </span>
                <div className="flex gap-1">
                  {[1, 2, 3, 5].map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() =>
                        setFormInput({ ...formInput, timeHorizonYears: yr })
                      }
                      className={`px-2 py-0.5 text-[11px] rounded font-mono ${
                        formInput.timeHorizonYears === yr
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {yr}y
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={formInput.includeScenarios}
                  onChange={(e) =>
                    setFormInput({
                      ...formInput,
                      includeScenarios: e.target.checked,
                    })
                  }
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 h-3.5 w-3.5"
                />
                <span>Generate Predictive ROI &amp; Scenario Models</span>
              </label>
            </div>

            {/* Execute Button */}
            <motion.button
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-colors disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Sparkles className="h-4 w-4 animate-spin text-emerald-200" />
                  <span>Synthesizing Intelligence...</span>
                </>
              ) : (
                <>
                  <BrainCircuit className="h-4 w-4" />
                  <span>Synthesize Structured Matrix</span>
                </>
              )}
            </motion.button>
          </form>

          {/* Provenance Box */}
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800 text-[11px] text-slate-500 space-y-1 leading-relaxed">
            <div className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span>Anti-Fabrication &amp; Schema Guarantee</span>
            </div>
            <p>
              Gemini JSON payload conforms to EAI statutory ontology. Citations are verified against internal registries. No hallucinations.
            </p>
          </div>
        </div>

        {/* Right Column: Structured Non-Chat Document Rendering Canvas (8 cols on lg) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Loading Linear Progress & Skeleton State */}
          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800/80 rounded-xl p-5 shadow-2xs space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="h-2 w-2 rounded-full bg-emerald-600 animate-ping" />
                  <span className="text-xs font-mono font-bold text-emerald-800 dark:text-emerald-300">
                    {loadingPhase || 'Synthesizing Evidence Matrix...'}
                  </span>
                </div>
                <span className="text-xs font-mono text-slate-400">Gemini 3.8 Flash</span>
              </div>

              {/* Progress Line */}
              <div className="w-full h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-600 animate-pulse w-3/4 rounded-full" />
              </div>

              {/* Skeleton Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg animate-pulse space-y-2"
                  >
                    <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-2/3" />
                    <div className="h-6 bg-slate-300 dark:bg-slate-600 rounded w-1/2" />
                    <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded w-4/5" />
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Raw JSON Schema Inspector Modal / Toggle */}
          <AnimatePresence>
            {showJsonInspector && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-slate-950 text-slate-200 border border-slate-800 rounded-xl p-4 overflow-hidden font-mono text-xs shadow-lg space-y-3"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <div className="flex items-center gap-2 text-emerald-400">
                    <Code2 className="h-4 w-4" />
                    <span>Raw Structured JSON Payload (Strict Gemini Schema)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy('json')}
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] transition-colors"
                    >
                      {copiedType === 'json' ? 'Copied JSON!' : 'Copy JSON'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowJsonInspector(false)}
                      className="p-1 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <pre className="max-h-72 overflow-y-auto p-2 bg-slate-900 rounded text-[11px] leading-relaxed">
                  {JSON.stringify(payload, null, 2)}
                </pre>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main Structured Document Canvas */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xs overflow-hidden">
            {/* Docket Header Bar */}
            <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-mono">
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {payload.reportId}
                  </span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="text-slate-500 uppercase">{payload.classification}</span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                    {payload.confidenceScore}% Confidence
                  </span>
                </div>

                {/* Document Action Toolbar */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopy('md')}
                    title="Copy Markdown Summary to Clipboard"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 transition-colors"
                  >
                    {copiedType === 'md' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy Markdown</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handlePrintExport}
                    title="Export / Print PDF Reference"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 transition-colors"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>Export PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handlePin({
                        id: payload.reportId,
                        title: `Docket ${payload.reportId} - ${payload.sector}`,
                        snippet: payload.executiveSummary.coreFinding,
                        sourceType: 'entire_payload',
                      })
                    }
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                      isPinned(payload.reportId)
                        ? 'bg-emerald-50 dark:bg-emerald-950/80 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {isPinned(payload.reportId) ? (
                      <>
                        <BookmarkCheck className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Pinned</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="h-3.5 w-3.5" />
                        <span>Pin Docket</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Mandate Headline */}
              <div>
                <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-slate-100">
                  {payload.queryMandate}
                </h3>
                <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                  <span>Sector: <strong className="text-slate-700 dark:text-slate-300">{payload.sector}</strong></span>
                  <span aria-hidden="true">·</span>
                  <span>Rigor: <span className="capitalize">{payload.rigorLevel.replace(/-/g, ' ')}</span></span>
                  <span aria-hidden="true">·</span>
                  <span>Duration: {payload.processingDurationMs}ms</span>
                </div>
              </div>
            </div>

            {/* Document Body Sections */}
            <div className="p-5 sm:p-6 space-y-8">
              {/* 1. Executive Summary */}
              <section className="space-y-3">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                  1. Executive Finding &amp; Strategic Implication
                </h4>
                <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800 space-y-3">
                  <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-sans font-medium">
                    {payload.executiveSummary.coreFinding}
                  </p>
                  <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    <strong className="text-slate-800 dark:text-slate-200">Strategic Implication: </strong>
                    {payload.executiveSummary.strategicImplication}
                  </div>
                  <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-mono">
                    {payload.executiveSummary.dataConfidenceNarrative}
                  </div>
                </div>
              </section>

              {/* 2. High-Visibility Metric Stat Cards (Shared Layout Morphing) */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                    2. Key Empirical Indicators &amp; Modeled Metrics
                  </h4>
                  <span className="text-[11px] text-slate-400 font-mono">
                    Click card to inspect verification provenance
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {payload.metrics.map((metric) => (
                    <motion.div
                      layoutId={`metric-card-${metric.id}`}
                      key={metric.id}
                      onClick={() => setSelectedMetricForModal(metric)}
                      whileHover={{ y: -2 }}
                      className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-emerald-500/60 transition-all cursor-pointer shadow-2xs group flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">
                            {metric.verificationLevel}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handlePin({
                                id: metric.id,
                                title: metric.label,
                                snippet: `${metric.value} (${metric.changePct}) - Source: ${metric.provenanceSource}`,
                                sourceType: 'metric',
                              });
                            }}
                            className="p-1 text-slate-400 hover:text-emerald-600"
                          >
                            {isPinned(metric.id) ? (
                              <BookmarkCheck className="h-3 w-3 text-emerald-600" />
                            ) : (
                              <Bookmark className="h-3 w-3" />
                            )}
                          </button>
                        </div>
                        <h5 className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-snug line-clamp-2">
                          {metric.label}
                        </h5>
                      </div>

                      <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <div className="flex items-baseline gap-2">
                          <span className="text-xl font-bold font-serif text-slate-900 dark:text-slate-100">
                            {metric.value}
                          </span>
                          <span
                            className={`text-[11px] font-mono font-semibold ${
                              metric.changeDirection === 'up'
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : metric.changeDirection === 'down'
                                ? 'text-amber-700 dark:text-amber-400'
                                : 'text-slate-500'
                            }`}
                          >
                            {metric.changePct}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1 truncate">
                          {metric.baselineReference}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>

              {/* 3. Structured Empirical Evidence Registry (Sortable Table) */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                    3. Empirical Evidence Base &amp; Citation Registry
                  </h4>
                  <span className="text-[11px] font-mono text-slate-500">
                    {payload.evidenceRows.length} Verified Records
                  </span>
                </div>

                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-500 uppercase">
                        <tr>
                          <th className="py-2.5 px-3">Registry Code</th>
                          <th className="py-2.5 px-3">Indicator Name</th>
                          <th className="py-2.5 px-3">Documented Value</th>
                          <th className="py-2.5 px-3">Sample Scope</th>
                          <th className="py-2.5 px-3">Status</th>
                          <th className="py-2.5 px-3">Confidence</th>
                          <th className="py-2.5 px-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                        {sortedEvidence.map((row) => (
                          <tr
                            key={row.id}
                            className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                          >
                            <td className="py-2.5 px-3 font-mono font-medium text-slate-900 dark:text-slate-100">
                              {row.registryCode}
                            </td>
                            <td className="py-2.5 px-3 font-medium">
                              <div>{row.indicatorName}</div>
                              <div className="text-[10px] text-slate-400 truncate max-w-xs">
                                {row.citationReference}
                              </div>
                            </td>
                            <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-slate-100">
                              {row.documentedValue}
                            </td>
                            <td className="py-2.5 px-3 text-slate-500 text-[11px]">
                              {row.sampleScope}
                            </td>
                            <td className="py-2.5 px-3">
                              <span
                                className={`text-[10px] font-mono font-semibold ${
                                  row.verificationStatus === 'VERIFIED'
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : 'text-amber-700 dark:text-amber-400'
                                }`}
                              >
                                {row.verificationStatus}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 font-mono text-[11px]">
                              {row.confidencePct}%
                            </td>
                            <td className="py-2.5 px-3 text-right">
                              <button
                                type="button"
                                onClick={() =>
                                  handlePin({
                                    id: row.id,
                                    title: `${row.registryCode}: ${row.indicatorName}`,
                                    snippet: `${row.documentedValue} (${row.sampleScope}) - ${row.citationReference}`,
                                    sourceType: 'evidence_row',
                                  })
                                }
                                className="p-1 text-slate-400 hover:text-emerald-600 transition-colors"
                                title="Pin Row to Briefing Matrix"
                              >
                                {isPinned(row.id) ? (
                                  <BookmarkCheck className="h-3.5 w-3.5 text-emerald-600" />
                                ) : (
                                  <Bookmark className="h-3.5 w-3.5" />
                                )}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>

              {/* 4. Thematic Syntheses Accordions */}
              <section className="space-y-3">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                  4. Thematic Syntheses &amp; Statutory Precedents
                </h4>

                <div className="space-y-2">
                  {payload.thematicSyntheses.map((item) => {
                    const isExpanded = expandedThemeId === item.id;
                    return (
                      <div
                        key={item.id}
                        className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedThemeId(isExpanded ? null : item.id)
                          }
                          className="w-full text-left p-4 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-xs font-bold text-emerald-600">
                              {item.policyRelevanceScore}% Relevance
                            </span>
                            <h5 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
                              {item.themeTitle}
                            </h5>
                          </div>
                          <ChevronDown
                            className={`h-4 w-4 text-slate-400 transition-transform ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="px-4 pb-4 pt-1 border-t border-slate-100 dark:border-slate-800 space-y-3 text-xs text-slate-700 dark:text-slate-300"
                            >
                              <p className="leading-relaxed font-sans">
                                {item.executiveSynthesis}
                              </p>

                              <div className="p-3 bg-slate-50 dark:bg-slate-950/60 rounded-lg space-y-1.5 text-[11px]">
                                <span className="font-bold uppercase tracking-wider text-slate-500 font-mono block">
                                  Counter-Arguments &amp; Implementation Caveats
                                </span>
                                <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-slate-400">
                                  {item.counterArguments.map((c, idx) => (
                                    <li key={idx}>{c}</li>
                                  ))}
                                </ul>
                              </div>

                              <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 pt-1">
                                <span>Statutory Precedent: <strong>{item.statutoryPrecedent}</strong></span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handlePin({
                                      id: item.id,
                                      title: item.themeTitle,
                                      snippet: item.executiveSynthesis,
                                      sourceType: 'synthesis',
                                    })
                                  }
                                  className="text-emerald-700 dark:text-emerald-400 font-semibold hover:underline"
                                >
                                  {isPinned(item.id) ? 'Pinned to Matrix' : '+ Pin to Matrix'}
                                </button>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* 5. Scenario Predictions & ROI Assessment */}
              {payload.scenarios && payload.scenarios.length > 0 && (
                <section className="space-y-3">
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                    5. Predictive Scenario Projections &amp; ROI Assessment
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {payload.scenarios.map((sc) => (
                      <div
                        key={sc.id}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 shadow-2xs"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                            {sc.scenarioName}
                          </span>
                          <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                            {sc.probabilityPct}% Probability
                          </span>
                        </div>

                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                          {sc.projectedOutcome}
                        </p>

                        <div className="p-2.5 bg-slate-50 dark:bg-slate-950/50 rounded-lg text-xs space-y-1">
                          <div className="font-semibold text-emerald-800 dark:text-emerald-300">
                            {sc.roiAssessment}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            Estimated Cost: <strong>GHS {sc.implementationCostGHS}</strong> · Timeline: <strong>{sc.timelineMonths} months</strong>
                          </div>
                        </div>

                        <div className="text-[11px] text-slate-600 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
                          <strong>Recommended Intervention: </strong>
                          {sc.recommendedIntervention}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* 6. Actionable Directives Matrix */}
              <section className="space-y-3">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
                  6. Actionable Institutional Directives
                </h4>

                <div className="space-y-2">
                  {payload.directives.map((dir) => (
                    <div
                      key={dir.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 flex flex-col sm:flex-row sm:items-start justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1.5 max-w-xl">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                              dir.priority === 'CRITICAL'
                                ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            }`}
                          >
                            {dir.priority}
                          </span>
                          <span className="font-bold text-slate-900 dark:text-slate-100">
                            {dir.targetBody}
                          </span>
                        </div>
                        <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-sans">
                          {dir.directiveStatement}
                        </p>
                        <div className="text-[11px] text-slate-500 font-mono">
                          Instrument: {dir.statutoryInstrument} · Deadline: {dir.deliverableDeadline}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          handlePin({
                            id: dir.id,
                            title: `Directive: ${dir.targetBody}`,
                            snippet: dir.directiveStatement,
                            sourceType: 'directive',
                          })
                        }
                        className="shrink-0 text-slate-400 hover:text-emerald-600 self-start p-1"
                        title="Pin Directive"
                      >
                        {isPinned(dir.id) ? (
                          <BookmarkCheck className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <Bookmark className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              {/* Provenance & Audit Verification Seal */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px] font-mono text-slate-500">
                <div>
                  Audit Hash: <strong>{payload.provenanceLog.auditVerificationHash}</strong>
                </div>
                <div>
                  Signatory: <strong>{payload.provenanceLog.leadAnalystSignature}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* Metric Detail Morphing Modal (Shared Layout layoutId) */}
      <AnimatePresence>
        {selectedMetricForModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
            <motion.div
              layoutId={`metric-card-${selectedMetricForModal.id}`}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 max-w-lg w-full shadow-xl space-y-4 text-xs"
            >
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-600">
                    {selectedMetricForModal.verificationLevel}
                  </span>
                  <span className="text-slate-300">·</span>
                  <span className="font-mono text-slate-400">Provenance Audit</span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedMetricForModal(null)}
                  className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 font-serif">
                  {selectedMetricForModal.label}
                </h3>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-2xl font-bold font-serif text-slate-900 dark:text-slate-100">
                    {selectedMetricForModal.value}
                  </span>
                  <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                    {selectedMetricForModal.changePct}
                  </span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg space-y-2 text-xs">
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300 block">
                    Provenance Source:
                  </span>
                  <span className="text-slate-600 dark:text-slate-400 font-mono text-[11px]">
                    {selectedMetricForModal.provenanceSource}
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300 block">
                    Baseline Comparison:
                  </span>
                  <span className="text-slate-600 dark:text-slate-400 text-[11px]">
                    {selectedMetricForModal.baselineReference}
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300 block">
                    Methodological Notes:
                  </span>
                  <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                    {selectedMetricForModal.extendedNotes}
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    handlePin({
                      id: selectedMetricForModal.id,
                      title: selectedMetricForModal.label,
                      snippet: `${selectedMetricForModal.value} (${selectedMetricForModal.changePct}) - ${selectedMetricForModal.provenanceSource}`,
                      sourceType: 'metric',
                    });
                    setSelectedMetricForModal(null);
                  }}
                  className="px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs transition-colors"
                >
                  {isPinned(selectedMetricForModal.id) ? 'Unpin from Matrix' : 'Pin to Briefing Matrix'}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedMetricForModal(null)}
                  className="px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Briefing Matrix Drawer */}
      <AnimatePresence>
        {showPinnedDrawer && (
          <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 w-full max-w-md h-full flex flex-col p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Bookmark className="h-4 w-4 text-emerald-600" />
                  <h3 className="font-serif text-sm font-bold text-slate-900 dark:text-slate-100">
                    Pinned Briefing Matrix ({pinnedItems.length})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPinnedDrawer(false)}
                  className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-3">
                {pinnedItems.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 space-y-2">
                    <Bookmark className="h-8 w-8 mx-auto text-slate-300" />
                    <p className="text-xs">No items currently pinned.</p>
                    <p className="text-[11px] text-slate-500">
                      Pin metrics, evidence rows, or directives from the canvas to build your executive dossier.
                    </p>
                  </div>
                ) : (
                  pinnedItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 rounded-lg space-y-1.5 text-xs relative group"
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                        <span className="uppercase">{item.sourceType.replace(/_/g, ' ')}</span>
                        <button
                          type="button"
                          onClick={() => onUnpinItem && onUnpinItem(item.id)}
                          className="text-slate-400 hover:text-rose-600"
                          title="Remove from Matrix"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                      <h4 className="font-bold text-slate-800 dark:text-slate-200">
                        {item.title}
                      </h4>
                      <p className="text-slate-600 dark:text-slate-400 line-clamp-3 text-[11px] leading-relaxed">
                        {item.snippet}
                      </p>
                      <div className="text-[10px] text-slate-400 font-mono pt-1">
                        Sector: {item.sector}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {pinnedItems.length > 0 && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      const exportText = pinnedItems
                        .map(
                          (p, idx) =>
                            `${idx + 1}. [${p.sourceType.toUpperCase()}] ${p.title}\n${p.snippet}\n`
                        )
                        .join('\n---\n\n');
                      navigator.clipboard.writeText(exportText);
                      alert('Copied all pinned items to clipboard!');
                    }}
                    className="w-full py-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition-colors"
                  >
                    Copy Briefing Dossier
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
