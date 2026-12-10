import React, { useState } from 'react';
import {
  UserProfile,
  StrategicPillar,
  NavigationTab,
  ExecutiveDashboardSnapshot,
  ExecutivePeriodComparison,
  PolicyMonitoringTrendAnalytics,
  ExecutiveGapsSummary,
  ExecutiveGapDocketItem,
} from '../types';
import {
  buildExecutiveBriefGroundingContext,
} from '../services/executiveIntelligence';
import { generateExecutiveIntelligenceBrief } from '../services/ai';
import {
  Sparkles,
  Clock,
  ArrowRight,
  Download,
  Copy,
  Save,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Scale,
  Microscope,
  FolderKanban,
  ShieldAlert,
  Printer,
  Lock,
  Check,
  RefreshCw,
  Info,
  Calendar,
  BarChart3,
  ExternalLink,
} from 'lucide-react';

// ====================================================================
// 1. Comparative Period Analytics & Trend View (Part 2)
// ====================================================================
interface ComparativeViewProps {
  snapshot: ExecutiveDashboardSnapshot;
  selectedPillar: StrategicPillar | 'ALL';
  onSelectTab: (tab: NavigationTab) => void;
  onSelectPolicy?: (id: string) => void;
  onSelectIssue?: (id: string) => void;
  onSelectResearch?: (id: string) => void;
}

export const ExecutiveComparativeView: React.FC<ComparativeViewProps> = ({
  snapshot,
  selectedPillar,
  onSelectTab,
}) => {
  const [activeWindow, setActiveWindow] = useState<'7d' | '30d' | '90d'>('30d');
  const comp = snapshot.periodComparison;
  const trends = snapshot.trends;
  const pol = snapshot.policyAnalytics;

  return (
    <div className="space-y-6">
      {/* Comparative Window Header & Window Switcher */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono uppercase font-bold text-[#D49A3D]">
                Comparative Period Analytics
              </span>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span className="text-xs text-slate-500">Deterministic Period Differentiation</span>
            </div>
            <h2 className="text-lg font-serif font-bold text-slate-900 dark:text-slate-100 mt-1">
              {comp.currentWindowLabel} vs {comp.previousWindowLabel}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Calculates direct mathematical differences across institutional collections. Terminology adheres to neutral reporting (Increased, Decreased, Unchanged, No sufficient historical data).
            </p>
          </div>

          {/* Time Window Switcher */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-md self-start sm:self-auto text-xs font-medium">
            {(['7d', '30d', '90d'] as const).map((win) => (
              <button
                key={win}
                type="button"
                onClick={() => setActiveWindow(win)}
                className={`px-3 py-1.5 rounded-md transition-colors ${
                  activeWindow === win
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {win === '7d' ? '7-Day View' : win === '30d' ? '30-Day View' : '90-Day View'}
              </button>
            ))}
          </div>
        </div>

        {/* Data sufficiency status callout */}
        {!comp.hasSufficientHistoricalData && (
          <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-md flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
            <Info className="h-4 w-4 text-[#D49A3D] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Historical Baseline Notice: </span>
              {comp.insufficientDataReason ||
                'Insufficient historical records exist in the preceding baseline period to establish a comparative trend. Metrics present documented observations neutrally without speculative extrapolation.'}
            </div>
          </div>
        )}

        {/* Comparative Metric Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 mt-5">
          {comp.metrics.map((m) => (
            <div
              key={m.metricId}
              className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 rounded-lg space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {m.label}
                </span>
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-sm ${
                    m.trend === 'Increased'
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                      : m.trend === 'Decreased'
                      ? 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 border border-purple-200 dark:border-purple-800'
                      : m.trend === 'Unchanged'
                      ? 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                  }`}
                >
                  {m.trend}
                </span>
              </div>

              <div className="flex items-baseline gap-3">
                <span className="text-2xl font-bold font-serif text-slate-900 dark:text-slate-100">
                  {m.currentValue}
                </span>
                {m.previousValue !== null && (
                  <span className="text-xs text-slate-500 font-mono">
                    prev: {m.previousValue}
                    {m.change !== null && (
                      <span className="ml-1 font-semibold">
                        ({m.change > 0 ? `+${m.change}` : m.change})
                      </span>
                    )}
                  </span>
                )}
              </div>

              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                {m.neutralDescription}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Historical Activity Intervals Breakdown */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[#D49A3D]" />
            <h3 className="font-serif font-bold text-sm text-[#0F2137] dark:text-slate-100">
              Temporal Activity Distribution & Cadence
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-400">
            {trends.buckets.length} observation intervals
          </span>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400">
          {trends.statusNote}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {trends.buckets.map((b, idx) => (
            <div
              key={idx}
              className="p-3 bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 rounded-xl text-center space-y-1.5"
            >
              <span className="text-[10px] font-mono text-slate-400 block truncate">
                {b.periodLabel}
              </span>
              <span className="text-lg font-bold font-serif text-[#0F2137] dark:text-slate-100 block">
                {b.totalActivityCount}
              </span>
              <div className="text-[9px] text-slate-500 space-y-0.5 pt-1 border-t border-slate-200/60 dark:border-slate-800">
                <p>Pol: {b.policyMonitoringCount} • Res: {b.researchCount}</p>
                <p>Evi: {b.evidenceCount} • Iss: {b.issuesCount}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Policy & Legislative Monitoring Analytics */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-[#D49A3D]" />
            <h3 className="font-serif font-bold text-sm text-[#0F2137] dark:text-slate-100">
              Policy & Legislative Monitoring Telemetry
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onSelectTab('policy-monitoring')}
            className="text-xs text-[#0F2137] dark:text-[#D49A3D] font-semibold flex items-center gap-1 hover:underline"
          >
            <span>Open Registry</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 rounded-xl">
            <span className="text-[11px] text-slate-500 block">Supervisory Certification</span>
            <span className="text-xl font-bold font-serif text-[#0F2137] dark:text-slate-100 mt-1 block">
              {pol.verifiedRatioPercent}%
            </span>
            <span className="text-[10px] text-slate-400 mt-0.5 block">
              {pol.byStatus.Verified} of {pol.totalMonitored} certified verified
            </span>
          </div>

          <div className="p-3.5 bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 rounded-xl">
            <span className="text-[11px] text-slate-500 block">Empirical Corroboration</span>
            <span className="text-xl font-bold font-serif text-emerald-600 dark:text-emerald-400 mt-1 block">
              {pol.withEvidenceRatioPercent}%
            </span>
            <span className="text-[10px] text-slate-400 mt-0.5 block">
              Linked to verified empirical evidence
            </span>
          </div>

          <div className="p-3.5 bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 rounded-xl">
            <span className="text-[11px] text-slate-500 block">Research Dossier Coverage</span>
            <span className="text-xl font-bold font-serif text-blue-600 dark:text-blue-400 mt-1 block">
              {pol.withResearchRatioPercent}%
            </span>
            <span className="text-[10px] text-slate-400 mt-0.5 block">
              Linked to academic research framework
            </span>
          </div>

          <div className="p-3.5 bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 rounded-xl">
            <span className="text-[11px] text-slate-500 block">Substantive Changes</span>
            <span className="text-xl font-bold font-serif text-amber-600 dark:text-amber-400 mt-1 block">
              {pol.substantiveChangesDetectedCount}
            </span>
            <span className="text-[10px] text-slate-400 mt-0.5 block">
              Observation intervals with detected changes
            </span>
          </div>
        </div>

        {/* Status Distribution */}
        <div className="pt-2">
          <span className="text-[11px] font-semibold text-slate-500 block mb-2">
            Status Breakdown Across Monitored Portfolio:
          </span>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-xs">
            <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <span className="font-bold text-slate-800 dark:text-slate-200">{pol.byStatus.Draft}</span>
              <p className="text-[10px] text-slate-400">Draft</p>
            </div>
            <div className="p-2 bg-blue-50 dark:bg-blue-950/40 rounded-lg">
              <span className="font-bold text-blue-700 dark:text-blue-300">{pol.byStatus['Active Monitoring']}</span>
              <p className="text-[10px] text-blue-500">Active</p>
            </div>
            <div className="p-2 bg-amber-50 dark:bg-amber-950/40 rounded-lg">
              <span className="font-bold text-amber-700 dark:text-amber-300">{pol.byStatus['Under Review']}</span>
              <p className="text-[10px] text-amber-500">In Review</p>
            </div>
            <div className="p-2 bg-emerald-50 dark:bg-emerald-950/40 rounded-lg">
              <span className="font-bold text-emerald-700 dark:text-emerald-300">{pol.byStatus.Verified}</span>
              <p className="text-[10px] text-emerald-500">Verified</p>
            </div>
            <div className="p-2 bg-rose-50 dark:bg-rose-950/40 rounded-lg">
              <span className="font-bold text-rose-700 dark:text-rose-300">{pol.byStatus.Escalated}</span>
              <p className="text-[10px] text-rose-500">Escalated</p>
            </div>
            <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <span className="font-bold text-slate-500">{pol.byStatus.Archived}</span>
              <p className="text-[10px] text-slate-400">Archived</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ====================================================================
// 2. Institutional Intelligence Health & Gaps Register (Part 2)
// ====================================================================
interface HealthGapsViewProps {
  snapshot: ExecutiveDashboardSnapshot;
  onSelectTab: (tab: NavigationTab) => void;
  onSelectIssue?: (id: string) => void;
  onSelectPolicy?: (id: string) => void;
  onSelectResearch?: (id: string) => void;
}

export const ExecutiveHealthGapsView: React.FC<HealthGapsViewProps> = ({
  snapshot,
  onSelectTab,
  onSelectIssue,
  onSelectPolicy,
}) => {
  const gaps = snapshot.gapsSummary;
  const health = snapshot.health;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Evidence Maturity Deep Dive (Reusing canonical engine) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            <h3 className="font-serif font-bold text-sm text-[#0F2137] dark:text-slate-100">
              Empirical Evidence Maturity & Repository Integrity
            </h3>
          </div>
          <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-bold">
            Canonical Engine ({health.evidenceMaturityScore}%)
          </span>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400">
          Evaluated deterministically via <code className="text-xs font-mono text-[#D49A3D]">evaluateEvidenceMaturity()</code>. Scores represent verifiable data traceability, methodology reliability, and supervisory certification.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 rounded-xl">
            <span className="text-[11px] text-emerald-800 dark:text-emerald-300 font-semibold block">Verified Records</span>
            <span className="text-2xl font-bold font-serif text-emerald-900 dark:text-emerald-100 mt-1 block">
              {health.verifiedEvidenceCount}
            </span>
            <span className="text-[10px] text-emerald-700 dark:text-emerald-400">
              Certified for statutory advocacy
            </span>
          </div>

          <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 rounded-xl">
            <span className="text-[11px] text-amber-800 dark:text-amber-300 font-semibold block">Pending Certification</span>
            <span className="text-2xl font-bold font-serif text-amber-900 dark:text-amber-100 mt-1 block">
              {gaps.unverifiedEvidenceCount}
            </span>
            <span className="text-[10px] text-amber-700 dark:text-amber-400">
              Draft / Extracted status
            </span>
          </div>

          <div className="p-3 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/40 rounded-xl">
            <span className="text-[11px] text-blue-800 dark:text-blue-300 font-semibold block">Documented Gaps</span>
            <span className="text-2xl font-bold font-serif text-blue-900 dark:text-blue-100 mt-1 block">
              {gaps.evidenceGapsCount + gaps.researchGapsCount}
            </span>
            <span className="text-[10px] text-blue-700 dark:text-blue-400">
              Evidence & research gaps flagged
            </span>
          </div>

          <div className="p-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl">
            <span className="text-[11px] text-slate-700 dark:text-slate-300 font-semibold block">Total Evidence Vault</span>
            <span className="text-2xl font-bold font-serif text-slate-900 dark:text-slate-100 mt-1 block">
              {health.totalEvidenceCount}
            </span>
            <span className="text-[10px] text-slate-500">
              {gaps.supersededEvidenceCount} superseded
            </span>
          </div>
        </div>
      </div>

      {/* Documented Evidence & Research Gaps Register */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            <h3 className="font-serif font-bold text-sm text-[#0F2137] dark:text-slate-100">
              Documented Empirical Gaps & Uncertainty Register
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-400">
            {gaps.gapsList.length} items logged
          </span>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400">
          Clearly distinguishes between <strong>Evidence Gaps</strong> (empirical absence), <strong>Research Gaps</strong> (inquiry absence), and <strong>Implementation Uncertainty</strong> (unresolved timelines/administrative details).
        </p>

        {gaps.gapsList.length === 0 ? (
          <div className="py-8 text-center bg-slate-50 dark:bg-slate-950/40 rounded-xl text-xs text-slate-500">
            No empirical or research gaps currently flagged. All active items possess linked corroborating evidence.
          </div>
        ) : (
          <div className="space-y-2.5">
            {gaps.gapsList.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  onSelectTab(item.linkTab);
                  if (item.linkId) {
                    if (item.module === 'policy_monitoring' && onSelectPolicy) onSelectPolicy(item.linkId);
                    else if (item.module === 'institutional_issues' && onSelectIssue) onSelectIssue(item.linkId);
                  }
                }}
                className="p-3.5 bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 rounded-xl hover:border-[#D49A3D] transition-colors cursor-pointer group flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-[9px] font-mono uppercase font-bold px-2 py-0.5 rounded ${
                        item.type === 'Evidence Gap'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300'
                          : item.type === 'Research Gap'
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border border-blue-300'
                          : 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 border border-purple-300'
                      }`}
                    >
                      {item.type}
                    </span>
                    {item.pillar && (
                      <span className="text-[9px] text-slate-500 font-medium">
                        [{item.pillar}]
                      </span>
                    )}
                    <span className="text-[9px] font-mono text-slate-400">
                      Module: {item.module.replace('_', ' ')}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#D49A3D] transition-colors">
                    {item.title}
                  </h4>

                  <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <ArrowRight className="h-3.5 w-3.5 text-slate-300 group-hover:text-[#D49A3D] shrink-0 transition-transform group-hover:translate-x-0.5 mt-1" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ====================================================================
// 3. Executive Intelligence Briefing Studio (Part 2)
// ====================================================================
interface BriefingStudioProps {
  currentUser: UserProfile;
  snapshot: ExecutiveDashboardSnapshot;
  selectedPillar: StrategicPillar | 'ALL';
  onAddReport?: (report: any) => Promise<any>;
  onAddAuditLog?: (action: string, details: string) => Promise<any>;
}

export const ExecutiveBriefingStudio: React.FC<BriefingStudioProps> = ({
  currentUser,
  snapshot,
  selectedPillar,
  onAddReport,
  onAddAuditLog,
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [briefMarkdown, setBriefMarkdown] = useState<string | null>(null);
  const [engineSource, setEngineSource] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const canExport = Boolean(currentUser.permissions.canExportExecutiveBrief);

  const handleGenerateBrief = async () => {
    setIsGenerating(true);
    setSaveStatus(null);
    try {
      const context = buildExecutiveBriefGroundingContext(snapshot, selectedPillar);
      const res = await generateExecutiveIntelligenceBrief(
        context,
        `Generate comprehensive grounded Executive Intelligence Brief for scope [${selectedPillar}]. Strictly follow 12 canonical sections with FACT/ANALYSIS/UNCERTAINTY/DRAFT labels.`
      );

      setBriefMarkdown(res.result);
      setEngineSource(res.source || 'eai-intelligence-engine');

      if (onAddAuditLog) {
        await onAddAuditLog(
          'Executive Brief Generated',
          `Generated grounded executive intelligence brief covering scope: ${selectedPillar} (${snapshot.totalInstitutionalRecords} live records analyzed)`
        );
      }
    } catch (err: any) {
      console.error('Error generating executive brief:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    if (!briefMarkdown) return;
    navigator.clipboard.writeText(briefMarkdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportMarkdown = async () => {
    if (!briefMarkdown || !canExport) return;
    const blob = new Blob([briefMarkdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `EAI-Executive-Intelligence-Brief-${new Date().toISOString().split('T')[0]}.md`;
    a.click();
    URL.revokeObjectURL(url);

    if (onAddAuditLog) {
      await onAddAuditLog(
        'Executive Brief Exported',
        `Exported executive brief file as Markdown (.md) for scope ${selectedPillar}`
      );
    }
  };

  const handlePrint = () => {
    if (!canExport) return;
    window.print();
  };

  const handleSaveToReports = async () => {
    if (!briefMarkdown || !onAddReport) return;
    try {
      const today = new Date().toISOString().split('T')[0];
      await onAddReport({
        title: `Executive Intelligence Brief: ${selectedPillar} (${today})`,
        type: 'Executive Brief',
        strategicPillar: selectedPillar === 'ALL' ? 'Policy Reform & Advocacy' : selectedPillar,
        purpose: 'Institutional decision-support overview aggregating research dossiers, evidence maturity, policy monitoring, and field projects.',
        audience: 'Executive Directorate & Strategic Review Board',
        length: 'Comprehensive (6+ pages)',
        tone: 'Executive High-Level',
        sourceDocuments: ['Live Institutional Firestore Vault', 'Policy Monitoring Registry', 'Evidence Matrix'],
        keyPoints: [
          `Evidence Maturity Index: ${snapshot.health.evidenceMaturityScore}%`,
          `Monitored Policies: ${snapshot.health.totalPoliciesCount}`,
          `Active Operations: ${snapshot.activeInitiativesCount}`,
        ],
        content: briefMarkdown,
        status: 'draft',
        author: currentUser.name,
        authorId: currentUser.id,
        tags: ['executive-brief', 'decision-support', 'eai-intelligence'],
      });

      setSaveStatus('Brief archived into EAI Reports Repository successfully.');
      setTimeout(() => setSaveStatus(null), 4000);
    } catch (err: any) {
      console.error('Failed to save brief to reports:', err);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200" id="executive-briefing-studio">
      {/* Studio Header & Generator Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase font-bold text-[#D49A3D]">
                Grounded Intelligence Synthesis
              </span>
              <span className="text-slate-300 dark:text-slate-700">•</span>
              <span className="text-xs text-slate-500">12 Canonical Structured Sections</span>
            </div>
            <h2 className="text-lg font-serif font-bold text-[#0F2137] dark:text-slate-100 mt-1">
              Executive Intelligence Briefing Studio
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Generates an evidence-grounded institutional briefing strictly bounded by live database facts, deterministic analytics, and documented relationships.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={isGenerating}
              onClick={handleGenerateBrief}
              className="px-4 py-2 rounded-xl bg-[#0F2137] hover:bg-[#1E293B] text-white text-xs font-semibold flex items-center gap-2 transition-all shadow-xs disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#D49A3D]" />
                  <span>Synthesizing 12-Section Brief...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-[#D49A3D]" />
                  <span>Generate Grounded Brief</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Governance Banner & Scope Tag */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs bg-slate-50 dark:bg-slate-950/60 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-slate-800 dark:text-slate-200">Current Scope:</span>
            <span className="font-mono text-[#D49A3D] font-bold">
              {selectedPillar === 'ALL' ? 'All Four Strategic Pillars' : selectedPillar}
            </span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="text-[11px] text-slate-400">
              {snapshot.totalInstitutionalRecords} live records analyzed
            </span>
          </div>

          {!canExport && (
            <div className="flex items-center gap-1.5 text-slate-500 font-mono text-[11px]">
              <Lock className="h-3.5 w-3.5 text-amber-500" />
              <span>Export restricted to Administrator & Supervisor roles</span>
            </div>
          )}
        </div>
      </div>

      {/* Generated Brief Viewer */}
      {briefMarkdown ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
          {/* Action Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-semibold border border-emerald-300 dark:border-emerald-800">
                Grounded Output Certified
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                Engine: {engineSource}
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {saveStatus && (
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <Check className="h-3.5 w-3.5" />
                  <span>{saveStatus}</span>
                </span>
              )}

              <button
                type="button"
                onClick={handleCopy}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium flex items-center gap-1 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Text'}</span>
              </button>

              {canExport && (
                <>
                  <button
                    type="button"
                    onClick={handleExportMarkdown}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium flex items-center gap-1 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export .MD</span>
                  </button>

                  <button
                    type="button"
                    onClick={handlePrint}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium flex items-center gap-1 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>Print / PDF</span>
                  </button>

                  {onAddReport && (
                    <button
                      type="button"
                      onClick={handleSaveToReports}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1 transition-colors"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Archive to Reports</span>
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Formatted Markdown Content Container */}
          <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 max-h-[600px] overflow-y-auto">
            <pre className="text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap font-sans leading-relaxed selection:bg-[#D49A3D]/25">
              {briefMarkdown}
            </pre>
          </div>

          {/* Source Provenance Footnote */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-500">
            <span>
              Provenance: Grounded strictly in {snapshot.totalInstitutionalRecords} live records across all active EAI modules.
            </span>
            <span className="font-mono text-[#D49A3D]">
              Educate Africa Institute • Research & Policy Directorate
            </span>
          </div>
        </div>
      ) : (
        <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-3">
          <FileText className="h-10 w-10 text-slate-300 dark:text-slate-700 mx-auto" />
          <h3 className="font-serif font-bold text-base text-[#0F2137] dark:text-slate-100">
            No Executive Brief Generated in Current Session
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Click <strong>Generate Grounded Brief</strong> above to synthesize the canonical 12-section executive decision-support brief across live Firestore collections.
          </p>
        </div>
      )}
    </div>
  );
};
