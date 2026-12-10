import React, { useState, useMemo } from 'react';
import {
  UserProfile,
  ProjectItem,
  DocumentItem,
  ResearchItem,
  ReportItem,
  EvidenceItem,
  InstitutionalIssue,
  PolicyMonitoringItem,
  KnowledgeItem,
  DatasetItem,
  AuditLogEntry,
  NavigationTab,
  StrategicPillar,
} from '../types';
import { STRATEGIC_PILLARS, getPillarDefinition } from '../data/strategicPillars';
import {
  computeExecutiveDashboardSnapshot,
  ExecutiveFilterOptions,
} from '../services/executiveIntelligence';
import {
  Microscope,
  FileText,
  FolderKanban,
  FileCheck,
  Activity,
  ArrowRight,
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  BookOpen,
  Sparkles,
  Layers,
  Scale,
  ShieldAlert,
  AlertTriangle,
  Filter,
  ArrowUpRight,
  Database,
  Building2,
  Users,
  Check,
  X,
  Info,
  Globe,
} from 'lucide-react';
import { LazyResearchGlobe } from './spatial/LazyResearchGlobe';
import {
  ExecutiveComparativeView,
  ExecutiveHealthGapsView,
  ExecutiveBriefingStudio,
} from './ExecutiveAnalyticsPanels';

interface OverviewDashboardProps {
  currentUser: UserProfile;
  projects: ProjectItem[];
  documents: DocumentItem[];
  researchItems: ResearchItem[];
  reports: ReportItem[];
  evidenceItems?: EvidenceItem[];
  institutionalIssues?: InstitutionalIssue[];
  policyMonitoringItems?: PolicyMonitoringItem[];
  knowledgeItems?: KnowledgeItem[];
  datasets?: DatasetItem[];
  auditLogs?: AuditLogEntry[];
  onSelectTab: (tab: NavigationTab) => void;
  onSelectDocument?: (id: string) => void;
  onSelectResearch?: (id: string) => void;
  onSelectProject?: (id: string) => void;
  onSelectReport?: (id: string) => void;
  onSelectIssue?: (id: string) => void;
  onSelectPolicy?: (id: string) => void;
  onSelectKnowledge?: (id: string) => void;
  onAddReport?: (report: any) => Promise<any>;
  onAddAuditLog?: (action: string, details: string) => Promise<any>;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  currentUser,
  projects = [],
  documents = [],
  researchItems = [],
  reports = [],
  evidenceItems = [],
  institutionalIssues = [],
  policyMonitoringItems = [],
  knowledgeItems = [],
  datasets = [],
  auditLogs = [],
  onSelectTab,
  onSelectDocument,
  onSelectResearch,
  onSelectProject,
  onSelectReport,
  onSelectIssue,
  onSelectPolicy,
  onSelectKnowledge,
  onAddReport,
  onAddAuditLog,
}) => {
  // Executive tab state
  const [activeExecutiveTab, setActiveExecutiveTab] = useState<
    'overview' | 'spatial-3d' | 'comparative' | 'health-gaps' | 'briefing'
  >('overview');

  // Filter states
  const [selectedPillar, setSelectedPillar] = useState<StrategicPillar | 'ALL'>('ALL');
  const [selectedPriority, setSelectedPriority] = useState<'ALL' | 'Critical' | 'High' | 'Medium' | 'Low'>('ALL');
  const [selectedModule, setSelectedModule] = useState<ExecutiveFilterOptions['sourceModule']>('ALL');
  const [selectedTimeHorizon, setSelectedTimeHorizon] = useState<'ALL' | '7d' | '30d' | '90d'>('ALL');

  const filterOptions: ExecutiveFilterOptions = useMemo(
    () => ({
      pillar: selectedPillar,
      priority: selectedPriority,
      sourceModule: selectedModule,
      timeHorizon: selectedTimeHorizon,
    }),
    [selectedPillar, selectedPriority, selectedModule, selectedTimeHorizon]
  );

  // Compute live deterministic snapshot from current props
  const snapshot = useMemo(
    () =>
      computeExecutiveDashboardSnapshot(
        projects,
        researchItems,
        evidenceItems,
        institutionalIssues,
        policyMonitoringItems,
        reports,
        knowledgeItems,
        documents,
        datasets,
        auditLogs,
        filterOptions
      ),
    [
      projects,
      researchItems,
      evidenceItems,
      institutionalIssues,
      policyMonitoringItems,
      reports,
      knowledgeItems,
      documents,
      datasets,
      auditLogs,
      filterOptions,
    ]
  );

  const getGreetingTime = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const hasActiveFilters =
    selectedPillar !== 'ALL' ||
    selectedPriority !== 'ALL' ||
    selectedModule !== 'ALL' ||
    selectedTimeHorizon !== 'ALL';

  const resetFilters = () => {
    setSelectedPillar('ALL');
    setSelectedPriority('ALL');
    setSelectedModule('ALL');
    setSelectedTimeHorizon('ALL');
  };

  const handleNavigateToAttentionItem = (item: { linkTab: NavigationTab; linkId?: string; sourceModule: string }) => {
    onSelectTab(item.linkTab);
    if (item.linkId) {
      if (item.sourceModule === 'policy_monitoring' && onSelectPolicy) {
        onSelectPolicy(item.linkId);
      } else if (item.sourceModule === 'institutional_issues' && onSelectIssue) {
        onSelectIssue(item.linkId);
      } else if (item.sourceModule === 'research' && onSelectResearch) {
        onSelectResearch(item.linkId);
      } else if (item.sourceModule === 'projects' && onSelectProject) {
        onSelectProject(item.linkId);
      }
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300" id="executive-dashboard-view">
      {/* 1. Executive Header & Institutional Credentials Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#D49A3D]">
              Educate Africa Institute (EAI) - Ghana
            </span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Executive Intelligence & Strategic Analytics
            </span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F2137] dark:text-slate-100 tracking-tight">
            {getGreetingTime()}, {currentUser.name.split(' ')[0]}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Institutional decision-support overview aggregating active research dossiers, policy monitoring telemetry, evidence maturity, and advocacy projects.
          </p>
        </div>

        {/* Live Firebase Status & Fact/Analysis Badges */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-xl px-3.5 py-2">
            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <div className="text-left">
              <p className="text-[11px] font-bold text-emerald-900 dark:text-emerald-300 leading-tight">
                Live Cloud Mode Active
              </p>
              <p className="text-[10px] text-emerald-700 dark:text-emerald-400 font-mono">
                Project: eai-ai (default)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2">
            <Activity className="h-4 w-4 text-[#D49A3D]" />
            <div className="text-left">
              <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200 leading-tight">
                Role: <span className="capitalize">{currentUser.role}</span>
              </p>
              <p className="text-[10px] text-slate-400">
                {snapshot.totalInstitutionalRecords} total live records
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Institutional Governance Notice & Epistemic Legend */}
      <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs text-slate-700 dark:text-slate-300">
        <div className="flex items-start gap-2.5">
          <Info className="h-4 w-4 text-[#D49A3D] shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-slate-900 dark:text-slate-100">Institutional Governance Notice: </span>
            Executive intelligence metrics are deterministic analytical aggregations designed for institutional decision support. They reflect documented records and do not constitute official EAI public policy positions or approved advocacy actions unless formally authorized by the Executive Directorate.
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0 text-[11px] font-mono text-slate-500 dark:text-slate-400">
          <span>FACT: Stored Records</span>
          <span aria-hidden="true">·</span>
          <span>ANALYSIS: Deterministic</span>
        </div>
      </div>

      {/* 3. Executive Filters Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            <Filter className="h-3.5 w-3.5 text-[#D49A3D]" />
            <span>Strategic Dashboard Filters</span>
            {hasActiveFilters && (
              <span className="text-[11px] text-amber-700 dark:text-amber-400 font-medium normal-case">
                (Filtered view active)
              </span>
            )}
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 flex items-center gap-1 font-medium transition-colors"
            >
              <X className="h-3.5 w-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {/* Pillar Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Strategic Pillar
            </label>
            <select
              value={selectedPillar}
              onChange={(e) => setSelectedPillar(e.target.value as any)}
              className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-[#D49A3D]"
            >
              <option value="ALL">All Strategic Pillars</option>
              {STRATEGIC_PILLARS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.displayName}
                </option>
              ))}
            </select>
          </div>

          {/* Priority Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Priority Filter
            </label>
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value as any)}
              className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-[#D49A3D]"
            >
              <option value="ALL">All Priorities</option>
              <option value="Critical">Critical Priority</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>
          </div>

          {/* Source Module Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Source Module
            </label>
            <select
              value={selectedModule}
              onChange={(e) => setSelectedModule(e.target.value as any)}
              className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-[#D49A3D]"
            >
              <option value="ALL">All Institutional Modules</option>
              <option value="policy_monitoring">Policy Monitoring Registry</option>
              <option value="research">Research & Frameworks</option>
              <option value="evidence">Evidence & Indicators</option>
              <option value="issues">Institutional Issues (Decision Support)</option>
              <option value="projects">Advocacy & Field Projects</option>
              <option value="reports">Policy Reports & Briefs</option>
              <option value="documents">Institutional Documents</option>
            </select>
          </div>

          {/* Time Horizon Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              Time Horizon
            </label>
            <select
              value={selectedTimeHorizon}
              onChange={(e) => setSelectedTimeHorizon(e.target.value as any)}
              className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-[#D49A3D]"
            >
              <option value="ALL">All Historical Records</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
            </select>
          </div>
        </div>
      </div>

      {/* 3b. Executive Sub-Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setActiveExecutiveTab('overview')}
          className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${
            activeExecutiveTab === 'overview'
              ? 'bg-[#0F2137] text-white dark:bg-slate-800 dark:text-[#D49A3D] font-bold shadow-xs'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <BarChart3 className="h-3.5 w-3.5" />
          <span>Executive Overview &amp; Pillars</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveExecutiveTab('spatial-3d')}
          className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${
            activeExecutiveTab === 'spatial-3d'
              ? 'bg-[#0F2137] text-white dark:bg-slate-800 dark:text-[#D49A3D] font-bold shadow-xs'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Globe className="h-3.5 w-3.5 text-[#D49A3D]" />
          <span>Spatial Research 3D Sphere</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveExecutiveTab('comparative')}
          className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${
            activeExecutiveTab === 'comparative'
              ? 'bg-[#0F2137] text-white dark:bg-slate-800 dark:text-[#D49A3D] font-bold shadow-xs'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Activity className="h-3.5 w-3.5" />
          <span>Comparative Analytics & Trends</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveExecutiveTab('health-gaps')}
          className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${
            activeExecutiveTab === 'health-gaps'
              ? 'bg-[#0F2137] text-white dark:bg-slate-800 dark:text-[#D49A3D] font-bold shadow-xs'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <ShieldAlert className="h-3.5 w-3.5" />
          <span>Intelligence Health & Gaps Register</span>
          {snapshot.gapsSummary.gapsList.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-sm text-[10px] font-mono bg-amber-500 text-slate-950 font-bold">
              {snapshot.gapsSummary.gapsList.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveExecutiveTab('briefing')}
          className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${
            activeExecutiveTab === 'briefing'
              ? 'bg-[#0F2137] text-white dark:bg-slate-800 dark:text-[#D49A3D] font-bold shadow-xs'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <FileText className="h-3.5 w-3.5 text-[#D49A3D]" />
          <span>Executive Briefing Studio</span>
        </button>
      </div>

      {activeExecutiveTab === 'overview' && (
        <div className="space-y-6">
          {/* 4. Live Executive Institutional KPI Tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Monitored Policy Instruments */}
            <div
              onClick={() => onSelectTab('policy-monitoring')}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs transition-colors cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Policy Monitoring
                </span>
                <div className="p-2 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  <Scale className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3">
                <span className="text-2xl sm:text-3xl font-bold font-serif text-slate-900 dark:text-slate-100">
                  {snapshot.health.totalPoliciesCount}
                </span>
                <span className="text-xs text-slate-500 ml-1.5 font-medium">instruments</span>
              </div>
              <div className="mt-2 text-[11px] text-slate-500 flex items-center justify-between">
                <span>{snapshot.health.monitoredPoliciesCount} active monitoring</span>
                {snapshot.health.escalatedPoliciesCount > 0 && (
                  <span className="font-semibold text-rose-600 dark:text-rose-400">
                    {snapshot.health.escalatedPoliciesCount} escalated
                  </span>
                )}
              </div>
              <div className="mt-3 flex items-center text-xs text-[#0F2137] dark:text-[#D49A3D] font-medium group-hover:translate-x-0.5 transition-transform">
                <span>Open policy registry</span>
                <ArrowRight className="h-3 w-3 ml-1" />
              </div>
            </div>

            {/* Research & Policy Dossiers */}
            <div
              onClick={() => onSelectTab('research')}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs transition-colors cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Research Dossiers
                </span>
                <div className="p-2 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  <Microscope className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3">
                <span className="text-2xl sm:text-3xl font-bold font-serif text-slate-900 dark:text-slate-100">
                  {snapshot.health.totalResearchCount}
                </span>
                <span className="text-xs text-slate-500 ml-1.5 font-medium">frameworks</span>
              </div>
              <div className="mt-2 text-[11px] text-slate-500 flex items-center justify-between">
                <span>{snapshot.health.activeResearchCount} in progress</span>
                <span>{snapshot.health.totalResearchCount - snapshot.health.activeResearchCount} completed</span>
              </div>
              <div className="mt-3 flex items-center text-xs text-[#0F2137] dark:text-[#D49A3D] font-medium group-hover:translate-x-0.5 transition-transform">
                <span>Access research workspace</span>
                <ArrowRight className="h-3 w-3 ml-1" />
              </div>
            </div>

            {/* Evidence Maturity & Empirical Repository */}
            <div
              onClick={() => onSelectTab('decision-support')}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs transition-colors cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Evidence Maturity Score
                </span>
                <div className="p-2 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-bold font-serif text-slate-900 dark:text-slate-100">
                  {snapshot.health.evidenceMaturityScore}%
                </span>
                <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                  Certified Index
                </span>
              </div>
              <div className="mt-2 text-[11px] text-slate-500 flex items-center justify-between">
                <span>{snapshot.health.verifiedEvidenceCount} verified</span>
                <span>{snapshot.health.totalEvidenceCount} total evidence</span>
              </div>
              <div className="mt-3 flex items-center text-xs text-emerald-700 dark:text-emerald-400 font-medium group-hover:translate-x-0.5 transition-transform">
                <span>Review empirical evidence</span>
                <ArrowRight className="h-3 w-3 ml-1" />
              </div>
            </div>

            {/* Institutional Issues & Decision Support */}
            <div
              onClick={() => onSelectTab('decision-support')}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs transition-colors cursor-pointer group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Institutional Issues
                </span>
                <div className="p-2 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  <Layers className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3">
                <span className="text-2xl sm:text-3xl font-bold font-serif text-slate-900 dark:text-slate-100">
                  {snapshot.health.totalIssuesCount}
                </span>
                <span className="text-xs text-slate-500 ml-1.5 font-medium">dockets</span>
              </div>
              <div className="mt-2 text-[11px] text-slate-500 flex items-center justify-between">
                <span>{snapshot.health.openIssuesCount} active investigation</span>
                {snapshot.health.evidenceGapsCount > 0 && (
                  <span className="text-amber-700 dark:text-amber-400 font-medium">
                    {snapshot.health.evidenceGapsCount} evidence gaps
                  </span>
                )}
              </div>
              <div className="mt-3 flex items-center text-xs text-blue-700 dark:text-blue-400 font-medium group-hover:translate-x-0.5 transition-transform">
                <span>Open decision support</span>
                <ArrowRight className="h-3 w-3 ml-1" />
              </div>
            </div>
          </div>

          {/* 5. Strategic Pillar Overview (Four Canonical EAI Pillars Strictly) */}
          <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-lg p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono uppercase tracking-widest text-[#D49A3D] font-bold">
                    Strategic Operations
                  </span>
                  <span className="text-slate-300 dark:text-slate-700">·</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Four Canonical NGO Pillars
                  </span>
                </div>
                <h2 className="text-lg font-serif font-bold text-slate-900 dark:text-slate-100 mt-1">
                  EAI Strategic Pillar Operations & Distribution
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Descriptive institutional aggregation across education, social equality, policy reform, and emerging technology.
                </p>
              </div>
              <div className="text-left md:text-right shrink-0">
                <span className="text-xs font-mono text-slate-600 dark:text-slate-300">
                  {snapshot.activeInitiativesCount} Active Operations Across All Pillars
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {STRATEGIC_PILLARS.map((pDef) => {
                const data = snapshot.pillarBreakdown[pDef.id];
                if (!data) return null;
                return (
                  <div
                    key={pDef.id}
                    onClick={() => setSelectedPillar(pDef.id)}
                    className={`p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border transition-all cursor-pointer ${
                      selectedPillar === pDef.id
                        ? 'border-[#D49A3D] bg-white dark:bg-slate-900 shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {pDef.displayName}
                        </h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {pDef.description}
                        </p>
                      </div>
                      <span className="text-xs font-mono font-semibold text-slate-700 dark:text-slate-300 shrink-0">
                        {data.percentageOfActivity}% activity
                      </span>
                    </div>

                    {/* Activity Progress Bar */}
                    <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden my-3">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.max(data.percentageOfActivity, data.totalRecords > 0 ? 8 : 0)}%`,
                          backgroundColor: pDef.colorClass.accent,
                        }}
                      />
                    </div>

                    {/* Sub-counts row */}
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-[10px] pt-1 border-t border-slate-200/60 dark:border-slate-800">
                      <div className="p-1 rounded bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                        <p className="font-bold text-slate-900 dark:text-slate-100 font-mono">{data.counts.policyMonitoring}</p>
                        <p className="text-slate-500 text-[9px]">Policy</p>
                      </div>
                      <div className="p-1 rounded bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                        <p className="font-bold text-slate-900 dark:text-slate-100 font-mono">{data.counts.research}</p>
                        <p className="text-slate-500 text-[9px]">Research</p>
                      </div>
                      <div className="p-1 rounded bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                        <p className="font-bold text-slate-900 dark:text-slate-100 font-mono">{data.counts.evidence}</p>
                        <p className="text-slate-500 text-[9px]">Evidence</p>
                      </div>
                      <div className="p-1 rounded bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                        <p className="font-bold text-slate-900 dark:text-slate-100 font-mono">{data.counts.issues}</p>
                        <p className="text-slate-500 text-[9px]">Issues</p>
                      </div>
                      <div className="p-1 rounded bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                        <p className="font-bold text-slate-900 dark:text-slate-100 font-mono">{data.counts.projects}</p>
                        <p className="text-slate-500 text-[9px]">Projects</p>
                      </div>
                      <div className="p-1 rounded bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                        <p className="font-bold text-slate-900 dark:text-slate-100 font-mono">{data.counts.reports}</p>
                        <p className="text-slate-500 text-[9px]">Reports</p>
                      </div>
                    </div>

                    {/* Descriptive narrative */}
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 italic mt-2.5 pt-2 border-t border-slate-200/60 dark:border-slate-800 leading-relaxed">
                      "{data.descriptiveNarrative}"
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

      {/* 6. Institutional Intelligence Health & Executive Attention Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2 Cols): Executive Attention Items */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-amber-500" />
              <h2 className="font-serif font-bold text-base text-[#0F2137] dark:text-slate-100">
                Executive Attention & Governance Review
              </h2>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              {snapshot.attentionItems.length} items flagged for leadership review
            </span>
          </div>

          {snapshot.attentionItems.length === 0 ? (
            <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
              <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto mb-2" />
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Zero Documented Critical Gaps or Escalations Flagged
              </p>
              <p className="text-[11px] text-slate-400 mt-1 max-w-md mx-auto">
                All monitored policies, research dossiers, and institutional issues currently satisfy baseline empirical documentation and verification milestones.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {snapshot.attentionItems.slice(0, 6).map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleNavigateToAttentionItem(item)}
                  className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-[#D49A3D]/70 transition-all cursor-pointer group shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded ${
                            item.severity === 'critical'
                              ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
                              : item.severity === 'high'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                              : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border border-blue-300 dark:border-blue-800'
                          }`}
                        >
                          {item.category}
                        </span>

                        {item.strategicPillar && (
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                            {item.strategicPillar}
                          </span>
                        )}

                        <span className="text-[10px] font-mono text-slate-400">
                          Module: {item.sourceModule.replace('_', ' ')}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#D49A3D] transition-colors leading-snug">
                        {item.title}
                      </h3>

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.reasonForAttention}
                      </p>
                    </div>

                    <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-[#D49A3D] shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>

                  {item.relevantDate && (
                    <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <Clock className="h-3 w-3" />
                        <span>Target / Effective Date: {item.relevantDate}</span>
                      </span>
                      <span className="text-[#0F2137] dark:text-[#D49A3D] font-medium group-hover:underline">
                        Investigate record &rarr;
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column (1 Col): Institutional Intelligence Health Summary */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h2 className="font-serif font-bold text-sm text-[#0F2137] dark:text-slate-100 flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[#D49A3D]" />
                <span>Intelligence Health Index</span>
              </h2>
              <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                EAI Canon
              </span>
            </div>

            <div className="space-y-3.5 text-xs">
              {/* Evidence Maturity Health */}
              <div>
                <div className="flex items-center justify-between text-slate-600 dark:text-slate-400 mb-1">
                  <span>Evidence Maturity</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100 font-mono">
                    {snapshot.health.evidenceMaturityScore}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all"
                    style={{ width: `${snapshot.health.evidenceMaturityScore}%` }}
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  {snapshot.health.verifiedEvidenceCount} of {snapshot.health.totalEvidenceCount} evidence certified as Verified
                </p>
              </div>

              {/* Research Coverage */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between text-slate-600 dark:text-slate-400 mb-1">
                  <span>Research & Inquiries</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100 font-mono">
                    {snapshot.health.totalResearchCount}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                  <span className="h-2 w-2 rounded-full bg-amber-400" />
                  <span>{snapshot.health.activeResearchCount} actively in draft / review</span>
                </div>
              </div>

              {/* Policy Monitoring Coverage */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between text-slate-600 dark:text-slate-400 mb-1">
                  <span>Monitored Policies</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100 font-mono">
                    {snapshot.health.totalPoliciesCount}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                  <span>{snapshot.health.monitoredPoliciesCount} under continuous surveillance</span>
                </div>
              </div>

              {/* Documented Gaps */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between text-slate-600 dark:text-slate-400 mb-1">
                  <span>Documented Empirical Gaps</span>
                  <span className="font-bold text-amber-600 dark:text-amber-400 font-mono">
                    {snapshot.health.evidenceGapsCount + snapshot.health.researchGapsCount}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400">
                  {snapshot.health.evidenceGapsCount} evidence gap dockets • {snapshot.health.researchGapsCount} policy research gaps
                </p>
              </div>
            </div>
          </div>

          {/* Quick Institutional Actions */}
          <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Institutional Action Launchers
            </h3>
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => onSelectTab('policy-monitoring')}
                className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-[#D49A3D] text-left text-xs transition-all group"
              >
                <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-medium">
                  <Scale className="h-4 w-4 text-[#D49A3D]" />
                  <span>Policy Monitoring Registry</span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() => onSelectTab('research')}
                className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-amber-500 text-left text-xs transition-all group"
              >
                <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-medium">
                  <Microscope className="h-4 w-4 text-amber-600" />
                  <span>Draft Research Brief</span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() => onSelectTab('decision-support')}
                className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-500 text-left text-xs transition-all group"
              >
                <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-medium">
                  <Layers className="h-4 w-4 text-blue-600" />
                  <span>Decision Support Dockets</span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() => onSelectTab('projects')}
                className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 text-left text-xs transition-all group"
              >
                <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-medium">
                  <FolderKanban className="h-4 w-4 text-indigo-600" />
                  <span>Advocacy & Field Projects</span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 7. Recent Institutional Activity Feed (Deterministic Timestamps) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#D49A3D]" />
            <h2 className="font-serif font-bold text-base text-[#0F2137] dark:text-slate-100">
              Live Recent Institutional Activity Feed
            </h2>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            Directly logged from live Firestore collections
          </span>
        </div>

        {snapshot.recentActivity.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            No institutional activity recorded yet in current scope.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {snapshot.recentActivity.slice(0, 10).map((act) => (
              <div
                key={act.id}
                onClick={() => {
                  onSelectTab(act.linkTab);
                  if (act.linkId) {
                    if (act.sourceModule === 'policy_monitoring' && onSelectPolicy) onSelectPolicy(act.linkId);
                    else if (act.sourceModule === 'institutional_issues' && onSelectIssue) onSelectIssue(act.linkId);
                    else if (act.sourceModule === 'research' && onSelectResearch) onSelectResearch(act.linkId);
                    else if (act.sourceModule === 'projects' && onSelectProject) onSelectProject(act.linkId);
                    else if (act.sourceModule === 'documents' && onSelectDocument) onSelectDocument(act.linkId);
                  }
                }}
                className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 px-2 rounded-lg cursor-pointer transition-colors group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 shrink-0">
                    {act.sourceModule === 'policy_monitoring' && <Scale className="h-3.5 w-3.5 text-[#D49A3D]" />}
                    {act.sourceModule === 'research' && <Microscope className="h-3.5 w-3.5 text-amber-500" />}
                    {act.sourceModule === 'evidence' && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
                    {act.sourceModule === 'institutional_issues' && <Layers className="h-3.5 w-3.5 text-blue-500" />}
                    {act.sourceModule === 'projects' && <FolderKanban className="h-3.5 w-3.5 text-indigo-500" />}
                    {act.sourceModule === 'reports' && <FileCheck className="h-3.5 w-3.5 text-teal-500" />}
                    {act.sourceModule === 'documents' && <FileText className="h-3.5 w-3.5 text-slate-400" />}
                    {act.sourceModule === 'audit_logs' && <Activity className="h-3.5 w-3.5 text-purple-500" />}
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate group-hover:text-[#D49A3D] transition-colors">
                      {act.title}
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      {act.action} {act.actorName ? `• ${act.actorName}` : ''} {act.strategicPillar ? `[${act.strategicPillar}]` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 text-right">
                  <span className="text-[10px] font-mono text-slate-400">
                    {act.timestamp.split('T')[0]}
                  </span>
                  <ArrowRight className="h-3 w-3 text-slate-300 group-hover:text-[#D49A3D] group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )}

  {activeExecutiveTab === 'spatial-3d' && (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-slate-600 dark:text-slate-300 shadow-2xs">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-[#D49A3D]" />
          <span className="font-bold text-[#0F2137] dark:text-white">EAI Executive Spatial Intelligence Hub</span>
          <span className="text-[10px] font-mono text-[#D49A3D] bg-[#D49A3D]/10 px-2 py-0.5 rounded border border-[#D49A3D]/30">
            Interactive 3D WebGL
          </span>
        </div>
        <div className="text-[11px] text-slate-500 dark:text-slate-400">
          National HQ (Accra) • 8 Monitored Regional Clusters • Pan-African Partnerships (Dakar, Addis Ababa, Nairobi)
        </div>
      </div>

      <LazyResearchGlobe
        onNavigateToEvidence={(node) => {
          onSelectTab('intelligence-hub');
        }}
      />
    </div>
  )}

  {activeExecutiveTab === 'comparative' && (
    <ExecutiveComparativeView
      snapshot={snapshot}
      selectedPillar={selectedPillar}
      onSelectTab={onSelectTab}
      onSelectPolicy={onSelectPolicy}
      onSelectIssue={onSelectIssue}
      onSelectResearch={onSelectResearch}
    />
  )}

  {activeExecutiveTab === 'health-gaps' && (
    <ExecutiveHealthGapsView
      snapshot={snapshot}
      onSelectTab={onSelectTab}
      onSelectIssue={onSelectIssue}
      onSelectPolicy={onSelectPolicy}
      onSelectResearch={onSelectResearch}
    />
  )}

  {activeExecutiveTab === 'briefing' && (
    <ExecutiveBriefingStudio
      currentUser={currentUser}
      snapshot={snapshot}
      selectedPillar={selectedPillar}
      onAddReport={onAddReport}
      onAddAuditLog={onAddAuditLog}
    />
  )}
</div>
);
};
