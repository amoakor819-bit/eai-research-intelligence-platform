import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  ProjectItem,
  UserProfile,
} from '../types';
import {
  ImpactMilestone,
  MilestoneStatus,
  StrategicPillar,
  getPillarDefinition,
} from '../data/strategicPillars';
import {
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Filter,
  Layers,
  Sparkles,
  Plus,
  Compass,
  ZoomIn,
  ZoomOut,
  Target,
  ArrowRight,
  Users,
  Flag,
  FileCheck,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  X,
  Info,
} from 'lucide-react';

interface ProjectGanttTimelineProps {
  project?: ProjectItem | null;
  allProjects?: ProjectItem[];
  currentUser: UserProfile;
  canEdit?: boolean;
  onUpdateMilestoneStatus?: (milestoneId: string, status: MilestoneStatus) => void;
  onSelectProject?: (projectId: string) => void;
  onOpenAddMilestone?: () => void;
}

type TimeScale = 'months' | 'quarters';
type GanttFilter = 'all' | 'achieved' | 'in-progress' | 'planned' | 'overdue';

export const ProjectGanttTimeline: React.FC<ProjectGanttTimelineProps> = ({
  project,
  allProjects = [],
  currentUser,
  canEdit = false,
  onUpdateMilestoneStatus,
  onSelectProject,
  onOpenAddMilestone,
}) => {
  const [timeScale, setTimeScale] = useState<TimeScale>('months');
  const [statusFilter, setStatusFilter] = useState<GanttFilter>('all');
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<string | null>(null);
  const [portfolioMode, setPortfolioMode] = useState<boolean>(!project && allProjects.length > 0);
  const [pillarFilter, setPillarFilter] = useState<string>('All');
  const [expandedPhases, setExpandedPhases] = useState<boolean>(true);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Synchronize portfolio mode if project changes
  useEffect(() => {
    if (project) {
      setPortfolioMode(false);
    }
  }, [project?.id]);

  // Determine active project or list of projects
  const activeProjects = useMemo(() => {
    if (portfolioMode) {
      let list = allProjects;
      if (pillarFilter !== 'All') {
        list = list.filter((p) => p.strategicPillar === pillarFilter);
      }
      return list;
    }
    return project ? [project] : [];
  }, [portfolioMode, allProjects, project, pillarFilter]);

  // Helper date parsing (safely handling YYYY-MM-DD or standard strings)
  const parseDateSafe = (dStr?: string): Date => {
    if (!dStr) return new Date();
    const parts = dStr.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      return new Date(year, month, day);
    }
    const d = new Date(dStr);
    return isNaN(d.getTime()) ? new Date() : d;
  };

  const today = useMemo(() => new Date(), []);

  // Compute Overall Timeline Boundary
  const { minDate, maxDate, totalMonths } = useMemo(() => {
    let earliest = new Date(today.getFullYear(), today.getMonth() - 3, 1);
    let latest = new Date(today.getFullYear(), today.getMonth() + 9, 1);

    const checkAndExpand = (d: Date) => {
      if (d < earliest) earliest = new Date(d.getFullYear(), d.getMonth() - 1, 1);
      if (d > latest) latest = new Date(d.getFullYear(), d.getMonth() + 2, 1);
    };

    activeProjects.forEach((p) => {
      if (p.startDate) checkAndExpand(parseDateSafe(p.startDate));
      if (p.endDate) checkAndExpand(parseDateSafe(p.endDate));

      p.impactMilestones?.forEach((m) => {
        if (m.targetDate) checkAndExpand(parseDateSafe(m.targetDate));
      });

      p.tasks?.forEach((t) => {
        if (t.dueDate) checkAndExpand(parseDateSafe(t.dueDate));
      });
    });

    // Normalize to first day of starting month, and last day of ending month
    earliest = new Date(earliest.getFullYear(), earliest.getMonth(), 1);
    latest = new Date(latest.getFullYear(), latest.getMonth() + 1, 0);

    const mCount =
      (latest.getFullYear() - earliest.getFullYear()) * 12 +
      (latest.getMonth() - earliest.getMonth()) +
      1;

    return {
      minDate: earliest,
      maxDate: latest,
      totalMonths: Math.max(6, mCount),
    };
  }, [activeProjects, today]);

  // Calculate percentage along timeline
  const getPositionPercent = (date: Date): number => {
    const minMs = minDate.getTime();
    const maxMs = maxDate.getTime();
    const currentMs = date.getTime();
    if (maxMs <= minMs) return 0;
    const pct = ((currentMs - minMs) / (maxMs - minMs)) * 100;
    return Math.max(0, Math.min(100, pct));
  };

  const todayPercent = useMemo(() => {
    return getPositionPercent(today);
  }, [minDate, maxDate, today]);

  // Generate Calendar Intervals (Months or Quarters)
  const timelineIntervals = useMemo(() => {
    const intervals: Array<{
      key: string;
      label: string;
      subLabel?: string;
      year: number;
      startPercent: number;
      widthPercent: number;
    }> = [];

    const totalDays = (maxDate.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24);

    if (timeScale === 'quarters') {
      let curr = new Date(minDate);
      while (curr <= maxDate) {
        const qYear = curr.getFullYear();
        const qMonth = curr.getMonth();
        const qNum = Math.floor(qMonth / 3) + 1;
        const qStart = new Date(qYear, (qNum - 1) * 3, 1);
        const qEnd = new Date(qYear, qNum * 3, 0);

        const effStart = qStart < minDate ? minDate : qStart;
        const effEnd = qEnd > maxDate ? maxDate : qEnd;

        const startPct = getPositionPercent(effStart);
        const endPct = getPositionPercent(effEnd);

        intervals.push({
          key: `Q${qNum}-${qYear}`,
          label: `Q${qNum} ${qYear}`,
          year: qYear,
          startPercent: startPct,
          widthPercent: Math.max(2, endPct - startPct),
        });

        // Advance to next quarter
        curr = new Date(qYear, qNum * 3, 1);
      }
    } else {
      // Month scale
      let curr = new Date(minDate);
      while (curr <= maxDate) {
        const mYear = curr.getFullYear();
        const mMonth = curr.getMonth();
        const mStart = new Date(mYear, mMonth, 1);
        const mEnd = new Date(mYear, mMonth + 1, 0);

        const effStart = mStart < minDate ? minDate : mStart;
        const effEnd = mEnd > maxDate ? maxDate : mEnd;

        const startPct = getPositionPercent(effStart);
        const endPct = getPositionPercent(effEnd);

        const monthName = mStart.toLocaleString('default', { month: 'short' });

        intervals.push({
          key: `${mYear}-${mMonth}`,
          label: monthName,
          subLabel: `${mYear}`,
          year: mYear,
          startPercent: startPct,
          widthPercent: Math.max(1, endPct - startPct),
        });

        // Advance month
        curr = new Date(mYear, mMonth + 1, 1);
      }
    }

    return intervals;
  }, [minDate, maxDate, timeScale]);

  // Jump to Today
  const handleScrollToToday = () => {
    if (!scrollContainerRef.current) return;
    const container = scrollContainerRef.current;
    const scrollWidth = container.scrollWidth;
    const targetScroll = (todayPercent / 100) * scrollWidth - container.clientWidth / 2;
    container.scrollTo({
      left: Math.max(0, targetScroll),
      behavior: 'smooth',
    });
  };

  // Filtered milestones for selected project
  const currentProjectMilestones = useMemo(() => {
    if (!project?.impactMilestones) return [];
    let list = [...project.impactMilestones];

    // Sort chronologically
    list.sort((a, b) => {
      const da = parseDateSafe(a.targetDate).getTime();
      const db = parseDateSafe(b.targetDate).getTime();
      return da - db;
    });

    if (statusFilter === 'achieved') {
      list = list.filter((m) => m.status === 'Achieved');
    } else if (statusFilter === 'in-progress') {
      list = list.filter((m) => m.status === 'In Progress');
    } else if (statusFilter === 'planned') {
      list = list.filter((m) => m.status === 'Planned');
    } else if (statusFilter === 'overdue') {
      list = list.filter(
        (m) => m.status !== 'Achieved' && parseDateSafe(m.targetDate) < today
      );
    }

    return list;
  }, [project, statusFilter, today]);

  // Selected Milestone Data for Inspector
  const selectedMilestone = useMemo(() => {
    if (!selectedMilestoneId) return null;
    for (const p of activeProjects) {
      const found = p.impactMilestones?.find((m) => m.id === selectedMilestoneId);
      if (found) return { milestone: found, project: p };
    }
    return null;
  }, [selectedMilestoneId, activeProjects]);

  // Metrics summary
  const stats = useMemo(() => {
    const allMils = activeProjects.flatMap((p) => p.impactMilestones || []);
    const achieved = allMils.filter((m) => m.status === 'Achieved').length;
    const inProgress = allMils.filter((m) => m.status === 'In Progress').length;
    const planned = allMils.filter((m) => m.status === 'Planned').length;
    const overdue = allMils.filter(
      (m) => m.status !== 'Achieved' && parseDateSafe(m.targetDate) < today
    ).length;
    const completionRate =
      allMils.length > 0 ? Math.round((achieved / allMils.length) * 100) : 0;

    // Upcoming nearest milestone
    const upcoming = allMils
      .filter((m) => m.status !== 'Achieved' && parseDateSafe(m.targetDate) >= today)
      .sort((a, b) => parseDateSafe(a.targetDate).getTime() - parseDateSafe(b.targetDate).getTime())[0];

    let upcomingDays: number | null = null;
    if (upcoming) {
      const diffMs = parseDateSafe(upcoming.targetDate).getTime() - today.getTime();
      upcomingDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    }

    return {
      total: allMils.length,
      achieved,
      inProgress,
      planned,
      overdue,
      completionRate,
      upcoming,
      upcomingDays,
    };
  }, [activeProjects, today]);

  // Helper for milestone status styling
  const getMilestoneStatusStyle = (status: MilestoneStatus, targetDate: string) => {
    const isOverdue = status !== 'Achieved' && parseDateSafe(targetDate) < today;
    if (status === 'Achieved') {
      return {
        bg: 'bg-emerald-600',
        border: 'border-emerald-700 dark:border-emerald-500',
        text: 'text-emerald-700 dark:text-emerald-400',
        lightBg: 'bg-emerald-50 dark:bg-emerald-950/60',
        badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
        label: 'Achieved',
      };
    }
    if (isOverdue) {
      return {
        bg: 'bg-rose-600 animate-pulse',
        border: 'border-rose-700 dark:border-rose-500',
        text: 'text-rose-700 dark:text-rose-400',
        lightBg: 'bg-rose-50 dark:bg-rose-950/60',
        badge: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
        label: 'Overdue',
      };
    }
    if (status === 'In Progress') {
      return {
        bg: 'bg-amber-500',
        border: 'border-amber-600 dark:border-amber-400',
        text: 'text-amber-700 dark:text-amber-400',
        lightBg: 'bg-amber-50 dark:bg-amber-950/60',
        badge: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
        label: 'In Progress',
      };
    }
    return {
      bg: 'bg-slate-400 dark:bg-slate-600',
      border: 'border-slate-500 dark:border-slate-400',
      text: 'text-slate-600 dark:text-slate-400',
      lightBg: 'bg-slate-50 dark:bg-slate-900',
      badge: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
      label: 'Planned',
    };
  };

  return (
    <div className="space-y-4" id="project-gantt-timeline-root">
      {/* ========================================================= */}
      {/* 1. TOP CONTROLS & STATS BAR                               */}
      {/* ========================================================= */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
        {/* Top Header / Mode Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#0F2137] text-[#D49A3D] dark:bg-slate-800">
              <Calendar className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
                  {portfolioMode ? 'EAI Research Portfolio Roadmap' : 'Project Milestone Gantt'}
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 font-semibold border border-amber-200 dark:border-amber-800">
                  {portfolioMode ? `${activeProjects.length} Initiatives` : project?.name || 'Selected Project'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Horizontal timeline visualization with target deadlines, verification milestones, and critical progress markers.
              </p>
            </div>
          </div>

          {/* Action & View Toggles */}
          <div className="flex items-center flex-wrap gap-2">
            {/* View Mode Toggle (Project vs Portfolio) */}
            {allProjects.length > 1 && (
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-800 text-[11px]">
                <button
                  type="button"
                  onClick={() => setPortfolioMode(false)}
                  disabled={!project}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                    !portfolioMode
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xs font-bold'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 disabled:opacity-40'
                  }`}
                  title={project ? 'Focus on selected initiative' : 'Select a project first'}
                >
                  Single Project
                </button>
                <button
                  type="button"
                  onClick={() => setPortfolioMode(true)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                    portfolioMode
                      ? 'bg-white dark:bg-slate-900 text-[#D49A3D] shadow-2xs font-bold'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Portfolio Roadmap
                </button>
              </div>
            )}

            {/* Time Scale (Months vs Quarters) */}
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-50 dark:bg-slate-800 text-[11px]">
              <button
                type="button"
                onClick={() => setTimeScale('months')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  timeScale === 'months'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xs font-bold'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Months
              </button>
              <button
                type="button"
                onClick={() => setTimeScale('quarters')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  timeScale === 'quarters'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xs font-bold'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Quarters
              </button>
            </div>

            {/* Jump to Today Button */}
            <button
              type="button"
              onClick={handleScrollToToday}
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1 shadow-2xs"
            >
              <Clock className="h-3 w-3 text-amber-500" />
              <span>Today</span>
            </button>

            {/* Add Milestone Shortcut */}
            {canEdit && onOpenAddMilestone && !portfolioMode && (
              <button
                type="button"
                onClick={onOpenAddMilestone}
                className="px-3 py-1 rounded-lg bg-[#0F2137] hover:bg-[#1E293B] text-white text-[11px] font-semibold flex items-center gap-1.5 shadow-2xs"
              >
                <Plus className="h-3 w-3 text-[#D49A3D]" />
                <span>Add Milestone</span>
              </button>
            )}
          </div>
        </div>

        {/* Quick Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <span className="text-[10px] text-slate-400 font-semibold uppercase">Total Milestones</span>
            <div className="flex items-center justify-between mt-1">
              <span className="text-base font-bold text-slate-900 dark:text-slate-100">
                {stats.total}
              </span>
              <span className="text-[10px] font-mono text-slate-500">
                {stats.completionRate}% Done
              </span>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/50">
            <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold uppercase">Achieved</span>
            <div className="flex items-center gap-1.5 mt-1">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span className="text-base font-bold text-emerald-800 dark:text-emerald-300">
                {stats.achieved}
              </span>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-800/50">
            <span className="text-[10px] text-amber-700 dark:text-amber-400 font-semibold uppercase">In Progress</span>
            <div className="flex items-center gap-1.5 mt-1">
              <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <span className="text-base font-bold text-amber-800 dark:text-amber-300">
                {stats.inProgress}
              </span>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold uppercase">Planned / Future</span>
            <div className="flex items-center gap-1.5 mt-1">
              <Target className="h-4 w-4 text-slate-500" />
              <span className="text-base font-bold text-slate-700 dark:text-slate-300">
                {stats.planned}
              </span>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200/60 dark:border-rose-800/50">
            <span className="text-[10px] text-rose-700 dark:text-rose-400 font-semibold uppercase">Overdue Markers</span>
            <div className="flex items-center gap-1.5 mt-1">
              <AlertCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
              <span className="text-base font-bold text-rose-800 dark:text-rose-300">
                {stats.overdue}
              </span>
            </div>
          </div>
        </div>

        {/* Filter Chips Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-mono uppercase font-bold text-slate-400 mr-1 flex items-center gap-1">
              <Filter className="h-3 w-3" />
              <span>Milestone Filter:</span>
            </span>
            {(
              [
                { id: 'all', label: 'All Markers' },
                { id: 'achieved', label: 'Achieved' },
                { id: 'in-progress', label: 'In Progress' },
                { id: 'planned', label: 'Planned' },
                { id: 'overdue', label: 'Overdue' },
              ] as const
            ).map((flt) => (
              <button
                key={flt.id}
                type="button"
                onClick={() => setStatusFilter(flt.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                  statusFilter === flt.id
                    ? 'bg-[#0F2137] text-white dark:bg-slate-800 dark:text-[#D49A3D] font-bold shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                {flt.label}
              </button>
            ))}
          </div>

          {/* Strategic Pillar filter for portfolio roadmap mode */}
          {portfolioMode && (
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-[10px] text-slate-400 font-mono">Pillar:</span>
              <select
                value={pillarFilter}
                onChange={(e) => setPillarFilter(e.target.value)}
                className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] text-slate-700 dark:text-slate-300"
              >
                <option value="All">All Strategic Pillars</option>
                <option value="Education">Education</option>
                <option value="Research and Policy Analysis">Research & Policy</option>
                <option value="Program Development and Implementation">Programs & Implementation</option>
                <option value="Advocacy and Community Engagement">Advocacy & Engagement</option>
                <option value="Capacity Building and Collaborations">Capacity Building</option>
                <option value="Monitoring, Evaluation, and Learning">MEL & Learning</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. THE GANTT TIMELINE CANVAS                               */}
      {/* ========================================================= */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs overflow-hidden">
        {/* Scrollable Viewport */}
        <div
          ref={scrollContainerRef}
          className="overflow-x-auto overflow-y-visible select-none min-h-[380px] relative scrollbar-thin"
        >
          {/* Internal Canvas: fixed minimum width ensures comfortable spacing for months/quarters */}
          <div className="min-w-[950px] relative pb-8">
            {/* Header: Calendar Column Markers */}
            <div className="sticky top-0 z-20 bg-slate-50/95 dark:bg-slate-950/95 backdrop-blur-xs border-b border-slate-200 dark:border-slate-800 flex h-11 text-xs">
              {/* Left sticky column label: Project / Milestone Name */}
              <div className="w-64 sm:w-72 shrink-0 px-4 py-2.5 font-bold uppercase tracking-wider text-[10px] text-slate-500 dark:text-slate-400 border-r border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span>{portfolioMode ? 'Research Initiative / Milestone' : 'Initiative Workstream & Milestones'}</span>
                <span className="text-[9px] font-mono font-normal">Timeline</span>
              </div>

              {/* Time grid columns header */}
              <div className="flex-1 relative h-full">
                {timelineIntervals.map((interval) => (
                  <div
                    key={interval.key}
                    style={{
                      left: `${interval.startPercent}%`,
                      width: `${interval.widthPercent}%`,
                    }}
                    className="absolute top-0 bottom-0 border-r border-slate-200/70 dark:border-slate-800/80 flex flex-col justify-center px-2"
                  >
                    <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 truncate">
                      {interval.label}
                    </span>
                    {interval.subLabel && (
                      <span className="text-[9px] font-mono text-slate-400 -mt-0.5">
                        {interval.subLabel}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Vertical "Today" Marker Line */}
            {todayPercent >= 0 && todayPercent <= 100 && (
              <div
                style={{ left: `calc(16rem + (100% - 16rem) * ${todayPercent / 100})` }}
                className="absolute top-0 bottom-0 z-10 w-0.5 bg-rose-500 pointer-events-none sm:left-[calc(18rem+(100%-18rem)*var(--pct))]"
              >
                <div className="sticky top-11 -ml-7 px-1.5 py-0.5 rounded bg-rose-600 text-white font-mono text-[9px] font-bold shadow-xs whitespace-nowrap">
                  Today ({today.toISOString().slice(0, 10)})
                </div>
              </div>
            )}

            {/* ======================================================= */}
            {/* ROWS: PORTFOLIO ROADMAP VIEW (Across All Initiatives)    */}
            {/* ======================================================= */}
            {portfolioMode ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {activeProjects.map((p) => {
                  const pDef = getPillarDefinition(p.strategicPillar);
                  const pStart = p.startDate ? parseDateSafe(p.startDate) : minDate;
                  const pEnd = p.endDate ? parseDateSafe(p.endDate) : maxDate;
                  const startPct = getPositionPercent(pStart);
                  const endPct = getPositionPercent(pEnd);
                  const barWidth = Math.max(3, endPct - startPct);
                  const isSelected = project?.id === p.id;

                  return (
                    <div
                      key={p.id}
                      className={`flex group hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors ${
                        isSelected ? 'bg-amber-50/30 dark:bg-amber-950/20' : ''
                      }`}
                    >
                      {/* Left Column: Project Identity */}
                      <div className="w-64 sm:w-72 shrink-0 p-3.5 border-r border-slate-200 dark:border-slate-800 space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded border ${
                              pDef?.colorClass?.badge || 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {p.strategicPillar || 'EAI Project'}
                          </span>
                          <span
                            className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold ${
                              p.status === 'Active'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                : p.status === 'Planning'
                                ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                            }`}
                          >
                            {p.status}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelectProject && onSelectProject(p.id)}
                          className="font-bold text-xs text-left text-slate-900 dark:text-slate-100 hover:text-[#D49A3D] transition-colors line-clamp-1 block w-full"
                        >
                          {p.name}
                        </button>

                        <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5">
                          <span className="truncate">Lead: {p.researchLead}</span>
                          <span className="font-mono">{p.progressPercent || 0}%</span>
                        </div>
                      </div>

                      {/* Right Timeline Canvas: Project Lifespan Bar & Milestone Markers */}
                      <div className="flex-1 relative py-4 px-2 min-h-[72px] flex items-center">
                        {/* Background column guides */}
                        {timelineIntervals.map((interval) => (
                          <div
                            key={interval.key}
                            style={{
                              left: `${interval.startPercent}%`,
                              width: `${interval.widthPercent}%`,
                            }}
                            className="absolute top-0 bottom-0 border-r border-slate-100 dark:border-slate-800/50 pointer-events-none"
                          />
                        ))}

                        {/* Project Overall Lifespan Bar */}
                        <div
                          style={{
                            left: `${startPct}%`,
                            width: `${barWidth}%`,
                          }}
                          className="absolute h-6 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 shadow-2xs overflow-hidden flex items-center px-2 group/bar cursor-pointer"
                          onClick={() => onSelectProject && onSelectProject(p.id)}
                          title={`${p.name} (${p.startDate || 'N/A'} to ${p.endDate || 'N/A'}) - Progress: ${p.progressPercent || 0}%`}
                        >
                          {/* Progress fill */}
                          <div
                            style={{ width: `${p.progressPercent || 0}%` }}
                            className="absolute left-0 top-0 bottom-0 bg-[#0F2137]/15 dark:bg-[#D49A3D]/25 rounded-l-lg transition-all"
                          />

                          <span className="relative z-1 text-[10px] font-bold text-slate-700 dark:text-slate-300 truncate pointer-events-none">
                            {p.name}
                          </span>
                        </div>

                        {/* Impact Milestone Diamond Markers Plotted Along Row */}
                        {p.impactMilestones?.map((m, mIdx) => {
                          const mDate = parseDateSafe(m.targetDate);
                          const mPosPct = getPositionPercent(mDate);
                          const style = getMilestoneStatusStyle(m.status, m.targetDate);
                          const isSelectedM = selectedMilestoneId === m.id;

                          return (
                            <div
                              key={m.id}
                              style={{ left: `${mPosPct}%` }}
                              className="absolute z-10 -ml-3.5 group/marker"
                            >
                              <button
                                type="button"
                                onClick={() => setSelectedMilestoneId(isSelectedM ? null : m.id)}
                                className={`h-7 w-7 rounded-md rotate-45 flex items-center justify-center border-2 transition-transform shadow-xs hover:scale-125 ${
                                  style.bg
                                } ${style.border} ${isSelectedM ? 'ring-2 ring-amber-400 scale-125' : ''}`}
                                title={`${m.title} (${m.targetDate}) - ${m.status}`}
                              >
                                <span className="-rotate-45 text-[10px] text-white font-bold">
                                  {mIdx + 1}
                                </span>
                              </button>

                              {/* Hover Tooltip Card */}
                              <div className="opacity-0 group-hover/marker:opacity-100 pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 z-30 transition-opacity w-56 p-2 rounded-lg bg-slate-900 text-white text-[11px] shadow-lg border border-slate-700">
                                <div className="font-bold line-clamp-1">{m.title}</div>
                                <div className="text-[10px] text-slate-300 mt-0.5 flex items-center justify-between">
                                  <span>{m.targetDate}</span>
                                  <span className="font-semibold text-amber-300">{m.status}</span>
                                </div>
                                {m.evidence && (
                                  <div className="text-[9px] text-emerald-300 mt-1 truncate">
                                    Evidence: {m.evidence}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* ======================================================= */
              /* ROWS: SINGLE PROJECT WORKSTREAM & MILESTONES VIEW       */
              /* ======================================================= */
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {/* Row 1: Primary Project Lifecycle Baseline Bar */}
                {project && (
                  <div className="flex bg-slate-50/50 dark:bg-slate-900/40">
                    <div className="w-64 sm:w-72 shrink-0 p-3.5 border-r border-slate-200 dark:border-slate-800 space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                        <Flag className="h-3.5 w-3.5 text-[#D49A3D]" />
                        <span>Project Lifecycle Span</span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {project.startDate} → {project.endDate}
                      </div>
                    </div>

                    <div className="flex-1 relative py-3 px-2 min-h-[56px] flex items-center">
                      {/* Grid background markers */}
                      {timelineIntervals.map((interval) => (
                        <div
                          key={interval.key}
                          style={{
                            left: `${interval.startPercent}%`,
                            width: `${interval.widthPercent}%`,
                          }}
                          className="absolute top-0 bottom-0 border-r border-slate-100 dark:border-slate-800/40 pointer-events-none"
                        />
                      ))}

                      {/* Main Lifespan Span Bar */}
                      {(() => {
                        const pStart = project.startDate ? parseDateSafe(project.startDate) : minDate;
                        const pEnd = project.endDate ? parseDateSafe(project.endDate) : maxDate;
                        const startPct = getPositionPercent(pStart);
                        const endPct = getPositionPercent(pEnd);
                        const barWidth = Math.max(4, endPct - startPct);

                        return (
                          <div
                            style={{
                              left: `${startPct}%`,
                              width: `${barWidth}%`,
                            }}
                            className="absolute h-7 rounded-xl bg-gradient-to-r from-[#0F2137] to-[#1E3A8A] text-white shadow-xs flex items-center justify-between px-3"
                          >
                            <span className="text-[10px] font-bold truncate">
                              {project.name}
                            </span>
                            <span className="text-[10px] font-mono text-amber-300 font-bold shrink-0 ml-2">
                              {project.progressPercent || 0}%
                            </span>
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                )}

                {/* Section Header: Impact Milestones */}
                <div className="px-4 py-2 bg-slate-100/60 dark:bg-slate-800/50 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Target className="h-3.5 w-3.5 text-[#D49A3D]" />
                    <span>Impact Milestones Track ({currentProjectMilestones.length})</span>
                  </div>
                  <span>Chronological Sequence</span>
                </div>

                {/* Milestones Rows */}
                {currentProjectMilestones.length === 0 ? (
                  <div className="p-8 text-center text-xs text-slate-400">
                    No milestones matching current filter criteria.
                  </div>
                ) : (
                  currentProjectMilestones.map((m, idx) => {
                    const mDate = parseDateSafe(m.targetDate);
                    const posPct = getPositionPercent(mDate);
                    const style = getMilestoneStatusStyle(m.status, m.targetDate);
                    const isSelected = selectedMilestoneId === m.id;

                    // Compute phase span to previous milestone or project start
                    const prevDate =
                      idx === 0
                        ? project?.startDate
                          ? parseDateSafe(project.startDate)
                          : minDate
                        : parseDateSafe(currentProjectMilestones[idx - 1].targetDate);

                    const prevPosPct = getPositionPercent(prevDate);
                    const phaseWidth = Math.max(1, posPct - prevPosPct);

                    return (
                      <div
                        key={m.id}
                        className={`flex group hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors ${
                          isSelected ? 'bg-amber-50/40 dark:bg-amber-950/20' : ''
                        }`}
                      >
                        {/* Left Details Column */}
                        <div className="w-64 sm:w-72 shrink-0 p-3 border-r border-slate-200 dark:border-slate-800 space-y-1">
                          <div className="flex items-center justify-between gap-1">
                            <span
                              className={`text-[9px] font-mono uppercase px-1.5 py-0.2 rounded font-bold ${style.badge}`}
                            >
                              {style.label}
                            </span>
                            <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              <span>{m.targetDate}</span>
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => setSelectedMilestoneId(isSelected ? null : m.id)}
                            className="font-bold text-xs text-left text-slate-900 dark:text-slate-100 hover:text-[#D49A3D] transition-colors line-clamp-1 block w-full"
                          >
                            {idx + 1}. {m.title}
                          </button>

                          {m.description && (
                            <p className="text-[10px] text-slate-500 line-clamp-1">
                              {m.description}
                            </p>
                          )}
                        </div>

                        {/* Right Gantt Canvas: Phase Bracket & Milestone Diamond Marker */}
                        <div className="flex-1 relative py-3 px-2 min-h-[64px] flex items-center">
                          {/* Background Grid Lines */}
                          {timelineIntervals.map((interval) => (
                            <div
                              key={interval.key}
                              style={{
                                left: `${interval.startPercent}%`,
                                width: `${interval.widthPercent}%`,
                              }}
                              className="absolute top-0 bottom-0 border-r border-slate-100 dark:border-slate-800/40 pointer-events-none"
                            />
                          ))}

                          {/* Phase Track (Connective Lead-up Band) */}
                          {posPct > prevPosPct && (
                            <div
                              style={{
                                left: `${prevPosPct}%`,
                                width: `${phaseWidth}%`,
                              }}
                              className="absolute h-2.5 rounded-full bg-slate-200/80 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700"
                              title={`Phase ${idx + 1} Lead-up`}
                            />
                          )}

                          {/* Interactive Milestone Marker Diamond */}
                          <div
                            style={{ left: `${posPct}%` }}
                            className="absolute z-10 -ml-4"
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedMilestoneId(isSelected ? null : m.id)}
                              className={`h-8 w-8 rounded-lg rotate-45 flex items-center justify-center border-2 shadow-xs transition-all hover:scale-110 ${
                                style.bg
                              } ${style.border} ${
                                isSelected ? 'ring-4 ring-amber-400 scale-110' : ''
                              }`}
                            >
                              <span className="-rotate-45 text-[11px] text-white font-bold">
                                {m.status === 'Achieved' ? (
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                ) : (
                                  idx + 1
                                )}
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}

                {/* Section Header: Associated Tasks Sub-track */}
                {project?.tasks && project.tasks.length > 0 && (
                  <>
                    <div className="px-4 py-2 bg-slate-100/60 dark:bg-slate-800/50 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Layers className="h-3.5 w-3.5 text-blue-600" />
                        <span>Execution Task Schedules ({project.tasks.length})</span>
                      </div>
                      <span>Operational Sprints</span>
                    </div>

                    {project.tasks.map((task) => {
                      const tDate = parseDateSafe(task.dueDate);
                      const tPosPct = getPositionPercent(tDate);
                      // Inferred task duration of ~3 weeks prior to due date
                      const tStartPct = Math.max(0, tPosPct - 6);

                      return (
                        <div
                          key={task.id}
                          className="flex hover:bg-slate-50/50 dark:hover:bg-slate-800/30 text-xs"
                        >
                          <div className="w-64 sm:w-72 shrink-0 p-2.5 border-r border-slate-200 dark:border-slate-800">
                            <div className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                              {task.title}
                            </div>
                            <div className="flex items-center justify-between text-[10px] text-slate-400 mt-0.5">
                              <span>Due: {task.dueDate}</span>
                              <span className="capitalize text-slate-500">
                                {task.assignedTo}
                              </span>
                            </div>
                          </div>

                          <div className="flex-1 relative py-2 px-2 min-h-[44px] flex items-center">
                            {/* Grid marks */}
                            {timelineIntervals.map((interval) => (
                              <div
                                key={interval.key}
                                style={{
                                  left: `${interval.startPercent}%`,
                                  width: `${interval.widthPercent}%`,
                                }}
                                className="absolute top-0 bottom-0 border-r border-slate-100 dark:border-slate-800/30 pointer-events-none"
                              />
                            ))}

                            {/* Task Bar */}
                            <div
                              style={{
                                left: `${tStartPct}%`,
                                width: `${Math.max(2, tPosPct - tStartPct)}%`,
                              }}
                              className={`absolute h-4 rounded-md border text-[9px] font-medium px-1.5 flex items-center truncate ${
                                task.status === 'completed'
                                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300'
                                  : task.status === 'in-progress'
                                  ? 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950 dark:text-blue-300'
                                  : 'bg-slate-100 text-slate-600 border-slate-300 dark:bg-slate-800 dark:text-slate-400'
                              }`}
                            >
                              <span className="truncate">{task.title}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Legend Footer */}
        <div className="p-3 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600 dark:text-slate-400">
            <span className="font-bold text-slate-700 dark:text-slate-300">Gantt Legend:</span>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-xs rotate-45 bg-emerald-600 inline-block" />
              <span>Achieved Milestone</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-xs rotate-45 bg-amber-500 inline-block" />
              <span>In Progress Milestone</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-xs rotate-45 bg-slate-400 dark:bg-slate-600 inline-block" />
              <span>Planned Milestone</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-xs rotate-45 bg-rose-600 inline-block" />
              <span>Overdue Marker</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-rose-500 inline-block" />
              <span>Today's Date</span>
            </div>
          </div>

          <div className="text-[10px] font-mono text-slate-400">
            Horizon: {minDate.toISOString().slice(0, 7)} — {maxDate.toISOString().slice(0, 7)} ({totalMonths} months)
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. SELECTED MILESTONE INSPECTION DRAWER / CARD            */}
      {/* ========================================================= */}
      {selectedMilestone && (
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border-2 border-[#D49A3D]/40 dark:border-[#D49A3D]/30 shadow-xs space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-start justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#D49A3D]">
                  Milestone Inspector
                </span>
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                    getMilestoneStatusStyle(
                      selectedMilestone.milestone.status,
                      selectedMilestone.milestone.targetDate
                    ).badge
                  }`}
                >
                  {selectedMilestone.milestone.status}
                </span>
              </div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-1">
                {selectedMilestone.milestone.title}
              </h4>
            </div>

            <button
              type="button"
              onClick={() => setSelectedMilestoneId(null)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="space-y-1">
              <span className="text-[10px] font-semibold text-slate-400 uppercase">Target Date</span>
              <p className="font-mono text-slate-800 dark:text-slate-200 font-bold flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                <span>{selectedMilestone.milestone.targetDate}</span>
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-semibold text-slate-400 uppercase">Parent Initiative</span>
              <p className="font-bold text-slate-800 dark:text-slate-200 truncate">
                {selectedMilestone.project.name}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-semibold text-slate-400 uppercase">Lead Investigator</span>
              <p className="text-slate-700 dark:text-slate-300 font-medium">
                {selectedMilestone.project.researchLead}
              </p>
            </div>
          </div>

          {selectedMilestone.milestone.description && (
            <div className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200/60 dark:border-slate-700/60 leading-relaxed">
              {selectedMilestone.milestone.description}
            </div>
          )}

          {/* Verification Evidence */}
          {selectedMilestone.milestone.evidence ? (
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>
                <strong>Documented Verification Evidence:</strong> {selectedMilestone.milestone.evidence}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-[11px] text-slate-400 italic">
              <Info className="h-3.5 w-3.5" />
              <span>No verification evidence or gazette reference attached yet.</span>
            </div>
          )}

          {/* Status Updater Buttons (If User has Edit Permissions) */}
          {canEdit && onUpdateMilestoneStatus && (
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[11px] font-semibold text-slate-500">
                Update Milestone Status:
              </span>
              <div className="flex items-center gap-1.5">
                {(['Planned', 'In Progress', 'Achieved'] as MilestoneStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      onUpdateMilestoneStatus(selectedMilestone.milestone.id, st);
                      // Update local view
                      selectedMilestone.milestone.status = st;
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      selectedMilestone.milestone.status === st
                        ? 'bg-[#0F2137] text-white dark:bg-slate-800 dark:text-[#D49A3D]'
                        : 'border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {st === 'Achieved' && <CheckCircle2 className="h-3 w-3 inline mr-1 text-emerald-400" />}
                    {st}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
