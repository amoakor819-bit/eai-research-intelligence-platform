import React, { useState } from 'react';
import {
  ProjectItem,
  ProjectTask,
  UserProfile,
  DocumentItem,
  ReportItem,
  ResearchItem,
} from '../types';
import {
  STRATEGIC_PILLARS,
  StrategicPillar,
  NGO_PROJECT_TYPES,
  NGOProjectType,
  PUBLIC_ADVOCACY_STATUSES,
  PublicAdvocacyStatus,
  MilestoneStatus,
  ImpactMilestone,
  getPillarDefinition,
} from '../data/strategicPillars';
import {
  FolderKanban,
  Plus,
  Calendar,
  User,
  Users,
  CheckCircle2,
  Clock,
  FileText,
  FileCheck,
  Microscope,
  Activity,
  Trash2,
  Edit2,
  X,
  ArrowRight,
  Filter,
  Search,
  Target,
  Compass,
  ShieldCheck,
  Award,
  Building2,
  Globe2,
  Tag,
  ChevronRight,
  AlertCircle,
  MapPin,
  Layers,
  Sparkles,
  ExternalLink,
  Check,
} from 'lucide-react';
import { ProjectGanttTimeline } from './ProjectGanttTimeline';

interface ProjectsWorkspaceProps {
  currentUser: UserProfile;
  projects: ProjectItem[];
  allUsers: UserProfile[];
  documents: DocumentItem[];
  reports: ReportItem[];
  researchItems: ResearchItem[];
  onAddProject: (project: Omit<ProjectItem, 'id' | 'activity'>) => ProjectItem;
  onUpdateProject: (id: string, updates: Partial<ProjectItem>) => void;
  onDeleteProject: (id: string) => void;
  initialSelectedProjectId?: string;
}

export const ProjectsWorkspace: React.FC<ProjectsWorkspaceProps> = ({
  currentUser,
  projects,
  allUsers,
  documents,
  reports,
  researchItems,
  onAddProject,
  onUpdateProject,
  onDeleteProject,
  initialSelectedProjectId,
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    initialSelectedProjectId || (projects[0] ? projects[0].id : null)
  );
  const [activeTab, setActiveTab] = useState<
    'Overview' | 'Timeline' | 'Milestones' | 'Tasks' | 'Documents' | 'Research' | 'Reports' | 'Activity'
  >('Overview');
  const [workspaceViewMode, setWorkspaceViewMode] = useState<'split' | 'portfolio-gantt'>('split');
  const [milestoneViewMode, setMilestoneViewMode] = useState<'cards' | 'gantt'>('cards');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [pillarFilter, setPillarFilter] = useState<string>('All');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [modalSection, setModalSection] = useState<'classification' | 'advocacy' | 'stakeholders' | 'admin' | 'milestones'>('classification');

  // RBAC Permission Guards based on existing Firestore rules
  const canCreateProject = currentUser.role !== 'staff';
  const canDeleteProject = currentUser.role === 'administrator';

  // New Project Form State
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');
  const [newPillar, setNewPillar] = useState<StrategicPillar>('Education');
  const [newProjectType, setNewProjectType] = useState<NGOProjectType>('Education Program');
  const [newAdvocacyStatus, setNewAdvocacyStatus] = useState<PublicAdvocacyStatus>('Internal Development');
  const [newTargetCommunities, setNewTargetCommunities] = useState('');
  const [newTargetBeneficiaries, setNewTargetBeneficiaries] = useState('');
  const [newGeographicalFocus, setNewGeographicalFocus] = useState('Ashanti & Greater Accra Regions, Ghana');
  const [newAdvocacyObjective, setNewAdvocacyObjective] = useState('');
  const [newPolicyIssue, setNewPolicyIssue] = useState('');
  const [newStakeholders, setNewStakeholders] = useState('');
  const [newCoalitionPartners, setNewCoalitionPartners] = useState('');
  const [newGovernmentInstitutions, setNewGovernmentInstitutions] = useState('');
  const [newLead, setNewLead] = useState(currentUser.name);
  const [newTeam, setNewTeam] = useState<string[]>([currentUser.name]);
  const [newStatus, setNewStatus] = useState<'Planning' | 'Active' | 'On Hold' | 'Completed'>('Planning');
  const [newStartDate, setNewStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [newEndDate, setNewEndDate] = useState('2026-12-31');
  const [newGrantAmount, setNewGrantAmount] = useState<number>(150000);

  // Initial Impact Milestones state in creation modal
  const [newMilestones, setNewMilestones] = useState<ImpactMilestone[]>([]);
  const [modalMilestoneTitle, setModalMilestoneTitle] = useState('');
  const [modalMilestoneDesc, setModalMilestoneDesc] = useState('');
  const [modalMilestoneTargetDate, setModalMilestoneTargetDate] = useState('2026-06-30');
  const [modalMilestoneStatus, setModalMilestoneStatus] = useState<MilestoneStatus>('Planned');
  const [modalMilestoneEvidence, setModalMilestoneEvidence] = useState('');

  // Task creation state in project detail
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskAssignee, setNewTaskAssignee] = useState(currentUser.name);
  const [newTaskDueDate, setNewTaskDueDate] = useState('2026-06-30');
  const [newTaskPriority, setNewTaskPriority] = useState<'low' | 'medium' | 'high'>('medium');

  // New Milestone in detail view state
  const [detailMilestoneTitle, setDetailMilestoneTitle] = useState('');
  const [detailMilestoneDesc, setDetailMilestoneDesc] = useState('');
  const [detailMilestoneTargetDate, setDetailMilestoneTargetDate] = useState('2026-09-30');
  const [detailMilestoneStatus, setDetailMilestoneStatus] = useState<MilestoneStatus>('Planned');
  const [detailMilestoneEvidence, setDetailMilestoneEvidence] = useState('');
  const [showAddMilestoneForm, setShowAddMilestoneForm] = useState(false);

  const selectedProject = projects.find((p) => p.id === selectedProjectId);

  // Can the current user edit the selected project based on Firestore authorization rules?
  const canEditProject =
    currentUser.role === 'administrator' ||
    currentUser.role === 'supervisor' ||
    (currentUser.role === 'researcher' &&
      (selectedProject?.leadInvestigatorId === currentUser.id ||
        (selectedProject?.teamMemberIds && selectedProject.teamMemberIds.includes(currentUser.id)) ||
        (selectedProject?.teamMembers && selectedProject.teamMembers.includes(currentUser.name))));

  // Filter projects by search query, status, and strategic pillar
  const filteredProjects = projects.filter((p) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.researchLead.toLowerCase().includes(q) ||
      (p.strategicPillar && p.strategicPillar.toLowerCase().includes(q)) ||
      (p.projectType && p.projectType.toLowerCase().includes(q)) ||
      (p.publicAdvocacyStatus && p.publicAdvocacyStatus.toLowerCase().includes(q)) ||
      (p.geographicalFocus && p.geographicalFocus.toLowerCase().includes(q)) ||
      (p.targetCommunities && p.targetCommunities.some((c) => c.toLowerCase().includes(q))) ||
      (p.coalitionPartners && p.coalitionPartners.some((c) => c.toLowerCase().includes(q)));

    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    const matchesPillar = pillarFilter === 'All' || p.strategicPillar === pillarFilter;

    return matchesSearch && matchesStatus && matchesPillar;
  });

  // Calculate pillar counts across actual loaded projects
  const pillarCounts = {
    All: projects.length,
    Education: projects.filter((p) => p.strategicPillar === 'Education').length,
    'Social Equality & Justice': projects.filter((p) => p.strategicPillar === 'Social Equality & Justice').length,
    'Policy Reform & Advocacy': projects.filter((p) => p.strategicPillar === 'Policy Reform & Advocacy').length,
    'AI & Emerging Technology': projects.filter((p) => p.strategicPillar === 'AI & Emerging Technology').length,
  };

  // Helper to parse comma-separated strings to clean string arrays
  const parseCommaList = (str: string): string[] =>
    str
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

  // Add initial milestone in creation modal
  const handleAddModalMilestone = () => {
    if (!modalMilestoneTitle.trim()) return;
    const newM: ImpactMilestone = {
      id: 'mls-' + Math.random().toString(36).substring(2, 9),
      title: modalMilestoneTitle.trim(),
      description: modalMilestoneDesc.trim(),
      targetDate: modalMilestoneTargetDate,
      status: modalMilestoneStatus,
      evidence: modalMilestoneEvidence.trim() || undefined,
    };
    setNewMilestones((prev) => [...prev, newM]);
    setModalMilestoneTitle('');
    setModalMilestoneDesc('');
    setModalMilestoneEvidence('');
  };

  const handleRemoveModalMilestone = (id: string) => {
    setNewMilestones((prev) => prev.filter((m) => m.id !== id));
  };

  // Project creation submission
  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;

    const targetCommunities = parseCommaList(newTargetCommunities);
    const stakeholders = parseCommaList(newStakeholders);
    const coalitionPartners = parseCommaList(newCoalitionPartners);
    const governmentInstitutions = parseCommaList(newGovernmentInstitutions);

    // Reconcile user identity and team member IDs for Firestore authorization
    const leadUser = allUsers.find((u) => u.name === newLead);
    const leadInvestigatorId = leadUser ? leadUser.id : currentUser.id;
    const teamMemberIds = Array.from(
      new Set([
        leadInvestigatorId,
        currentUser.id,
        ...allUsers.filter((u) => newTeam.includes(u.name)).map((u) => u.id),
      ])
    );

    // Ensure milestones do not write undefined fields
    const sanitizedMilestones: ImpactMilestone[] = newMilestones.map((m) => ({
      id: m.id,
      title: m.title.trim(),
      description: m.description.trim(),
      targetDate: m.targetDate,
      status: m.status,
      evidence: m.evidence?.trim() || undefined,
    }));

    const created = onAddProject({
      name: newProjectName.trim(),
      description: newProjectDesc.trim(),
      strategicPillar: newPillar,
      projectType: newProjectType,
      publicAdvocacyStatus: newAdvocacyStatus,
      targetCommunities: targetCommunities.length > 0 ? targetCommunities : undefined,
      targetBeneficiaries: newTargetBeneficiaries.trim() || undefined,
      geographicalFocus: newGeographicalFocus.trim() || undefined,
      advocacyObjective: newAdvocacyObjective.trim() || undefined,
      policyIssue: newPolicyIssue.trim() || undefined,
      stakeholders: stakeholders.length > 0 ? stakeholders : undefined,
      coalitionPartners: coalitionPartners.length > 0 ? coalitionPartners : undefined,
      governmentInstitutions: governmentInstitutions.length > 0 ? governmentInstitutions : undefined,
      impactMilestones: sanitizedMilestones.length > 0 ? sanitizedMilestones : undefined,
      researchLead: newLead,
      leadInvestigatorId,
      teamMembers: newTeam,
      teamMemberIds,
      status: newStatus,
      startDate: newStartDate,
      endDate: newEndDate,
      grantAmountGHS: Number(newGrantAmount) || undefined,
      progressPercent: 10,
      tasks: [],
      documentsCount: 0,
      reportsCount: 0,
      notes: newAdvocacyObjective
        ? `Advocacy Objective: ${newAdvocacyObjective.trim()}`
        : 'Project chartered in EAI institutional workspace.',
    });

    setSelectedProjectId(created.id);
    setShowCreateModal(false);

    // Reset modal form
    setNewProjectName('');
    setNewProjectDesc('');
    setNewTargetCommunities('');
    setNewTargetBeneficiaries('');
    setNewGeographicalFocus('Ashanti & Greater Accra Regions, Ghana');
    setNewAdvocacyObjective('');
    setNewPolicyIssue('');
    setNewStakeholders('');
    setNewCoalitionPartners('');
    setNewGovernmentInstitutions('');
    setNewMilestones([]);
    setModalSection('classification');
  };

  // Milestone management in project detail view
  const handleAddDetailMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !detailMilestoneTitle.trim() || !canEditProject) return;

    const newM: ImpactMilestone = {
      id: 'mls-' + Math.random().toString(36).substring(2, 9),
      title: detailMilestoneTitle.trim(),
      description: detailMilestoneDesc.trim(),
      targetDate: detailMilestoneTargetDate,
      status: detailMilestoneStatus,
      evidence: detailMilestoneEvidence.trim() || undefined,
    };

    const updated = [...(selectedProject.impactMilestones || []), newM];
    onUpdateProject(selectedProject.id, { impactMilestones: updated });

    setDetailMilestoneTitle('');
    setDetailMilestoneDesc('');
    setDetailMilestoneEvidence('');
    setShowAddMilestoneForm(false);
  };

  const handleUpdateMilestoneStatus = (milestoneId: string, nextStatus: MilestoneStatus) => {
    if (!canEditProject) return;

    const targetProject =
      selectedProject?.impactMilestones?.some((m) => m.id === milestoneId)
        ? selectedProject
        : projects.find((p) => p.impactMilestones?.some((m) => m.id === milestoneId));

    if (!targetProject) return;

    const updated = (targetProject.impactMilestones || []).map((m) =>
      m.id === milestoneId ? { ...m, status: nextStatus } : m
    );

    onUpdateProject(targetProject.id, { impactMilestones: updated });
  };

  const handleUpdateMilestoneEvidence = (milestoneId: string, evidenceText: string) => {
    if (!selectedProject || !canEditProject) return;

    const updated = (selectedProject.impactMilestones || []).map((m) =>
      m.id === milestoneId ? { ...m, evidence: evidenceText.trim() || undefined } : m
    );

    onUpdateProject(selectedProject.id, { impactMilestones: updated });
  };

  // Task management
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !newTaskTitle.trim() || !canEditProject) return;

    const newTask: ProjectTask = {
      id: 'tsk-' + Math.random().toString(36).substring(2, 9),
      title: newTaskTitle.trim(),
      assignedTo: newTaskAssignee,
      dueDate: newTaskDueDate,
      status: 'todo',
      priority: newTaskPriority,
    };

    const updatedTasks = [...(selectedProject.tasks || []), newTask];
    onUpdateProject(selectedProject.id, { tasks: updatedTasks });
    setNewTaskTitle('');
  };

  const handleToggleTaskStatus = (taskId: string) => {
    if (!selectedProject || !canEditProject) return;
    const updatedTasks = (selectedProject.tasks || []).map((t) => {
      if (t.id === taskId) {
        const nextStatus: 'todo' | 'in-progress' | 'completed' =
          t.status === 'completed' ? 'todo' : t.status === 'todo' ? 'in-progress' : 'completed';
        return { ...t, status: nextStatus };
      }
      return t;
    });

    const completedCount = updatedTasks.filter((t) => t.status === 'completed').length;
    const progress = updatedTasks.length > 0 ? Math.round((completedCount / updatedTasks.length) * 100) : 0;

    onUpdateProject(selectedProject.id, { tasks: updatedTasks, progressPercent: progress });
  };

  // Associated project artifacts
  const projectDocs = documents.filter(
    (d) => selectedProject && (d.project === selectedProject.name || d.project.includes(selectedProject.name.slice(0, 15)))
  );
  const projectResearch = researchItems.filter(
    (r) => selectedProject && (r.projectId === selectedProject.id || r.title.includes(selectedProject.name.slice(0, 15)))
  );
  const projectReports = reports.filter(
    (rep) => selectedProject && rep.title.includes(selectedProject.name.slice(0, 15))
  );

  const selectedPillarDef = getPillarDefinition(selectedProject?.strategicPillar);

  return (
    <div className="space-y-6 animate-in fade-in duration-300" id="projects-workspace-view">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#D49A3D]">
              Advocacy & Field Projects
            </span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="text-xs text-slate-500">Educate Africa Institute Operations</span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#0F2137] dark:text-slate-100">
            Projects Workspace
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Coordinate strategic pillars, advocacy campaigns, coalition partners, field milestones, and community impact.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {/* Workspace View Mode Switcher */}
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-100 dark:bg-slate-800 text-xs">
            <button
              type="button"
              id="workspace-view-split-btn"
              onClick={() => setWorkspaceViewMode('split')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 text-[11px] ${
                workspaceViewMode === 'split'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <FolderKanban className="h-3.5 w-3.5 text-slate-500" />
              <span>Initiatives View</span>
            </button>
            <button
              type="button"
              id="workspace-view-gantt-btn"
              onClick={() => setWorkspaceViewMode('portfolio-gantt')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 text-[11px] ${
                workspaceViewMode === 'portfolio-gantt'
                  ? 'bg-white dark:bg-slate-900 text-[#D49A3D] shadow-2xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Calendar className="h-3.5 w-3.5 text-[#D49A3D]" />
              <span>Portfolio Gantt Roadmap</span>
            </button>
          </div>

          {/* RBAC Guard: Staff cannot create projects per Firestore security rules */}
          {canCreateProject ? (
            <button
              type="button"
              id="charter-project-button"
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 rounded-xl bg-[#0F2137] hover:bg-[#1E293B] text-white text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
            >
              <Plus className="h-4 w-4 text-[#D49A3D]" />
              <span>Charter New Project</span>
            </button>
          ) : (
            <div className="text-[11px] text-slate-400 italic bg-slate-100 dark:bg-slate-800/60 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
              Staff role: read & field execution access
            </div>
          )}
        </div>
      </div>

      {/* View Content: Portfolio Gantt Roadmap vs Split Initiatives Workspace */}
      {workspaceViewMode === 'portfolio-gantt' ? (
        <div className="space-y-4">
          <ProjectGanttTimeline
            project={selectedProject}
            allProjects={projects}
            currentUser={currentUser}
            canEdit={canEditProject}
            onUpdateMilestoneStatus={handleUpdateMilestoneStatus}
            onSelectProject={(projId) => {
              setSelectedProjectId(projId);
              setWorkspaceViewMode('split');
            }}
            onOpenAddMilestone={() => {
              setWorkspaceViewMode('split');
              setActiveTab('Milestones');
              setShowAddMilestoneForm(true);
            }}
          />
        </div>
      ) : (
        /* Two-Column Project Directory and Detailed Project Workspace */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 4 Columns: Projects Directory List */}
        <div className="lg:col-span-4 space-y-4">
          {/* Search & Status Filter */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 flex items-center justify-between gap-2 shadow-2xs">
            <div className="relative flex-1">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                id="search-projects-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects, pillars, partners..."
                className="w-full pl-8 pr-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden"
              />
            </div>
            <select
              id="status-filter-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px] text-slate-700 dark:text-slate-300"
            >
              <option value="All">All Statuses</option>
              <option value="Planning">Planning</option>
              <option value="Active">Active</option>
              <option value="On Hold">On Hold</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {/* Strategic Pillar Quick Filter Bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 shadow-2xs space-y-1.5">
            <div className="flex items-center justify-between px-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1">
                <Layers className="h-3 w-3 text-[#D49A3D]" />
                Filter by Strategic Pillar
              </span>
              {pillarFilter !== 'All' && (
                <button
                  type="button"
                  onClick={() => setPillarFilter('All')}
                  className="text-[10px] text-[#D49A3D] hover:underline"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1">
              <button
                type="button"
                id="filter-pillar-all"
                onClick={() => setPillarFilter('All')}
                className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors flex items-center gap-1.5 ${
                  pillarFilter === 'All'
                    ? 'bg-[#0F2137] text-white dark:bg-slate-800 dark:text-[#D49A3D]'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span>All Pillars</span>
                <span className="text-[9px] font-mono px-1 rounded bg-black/10 dark:bg-white/10">
                  {pillarCounts.All}
                </span>
              </button>
              {STRATEGIC_PILLARS.map((sp) => {
                const count = (pillarCounts as any)[sp.id] || 0;
                const isSelected = pillarFilter === sp.id;
                return (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => setPillarFilter(sp.id)}
                    className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors flex items-center gap-1.5 border ${
                      isSelected
                        ? 'border-[#D49A3D] bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 font-semibold'
                        : 'border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <span>{sp.shortName}</span>
                    <span className="text-[9px] font-mono px-1 rounded bg-black/5 dark:bg-white/5">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Directory Cards */}
          <div className="space-y-2.5 max-h-[calc(100vh-280px)] overflow-y-auto pr-1">
            {filteredProjects.length === 0 ? (
              <div className="p-8 text-center bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-500">
                No initiatives match the selected criteria.
              </div>
            ) : (
              filteredProjects.map((p) => {
                const isSelected = p.id === selectedProjectId;
                const pDef = getPillarDefinition(p.strategicPillar);
                return (
                  <div
                    key={p.id}
                    id={`project-card-${p.id}`}
                    onClick={() => setSelectedProjectId(p.id)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'border-[#D49A3D] bg-amber-50/40 dark:bg-slate-800/80 shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1.5">
                      <span
                        className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded font-bold ${
                          p.status === 'Active'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : p.status === 'Planning'
                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {p.status}
                      </span>
                      {p.grantAmountGHS && (
                        <span className="text-[10px] font-mono font-semibold text-slate-600 dark:text-slate-400">
                          GH₵ {p.grantAmountGHS.toLocaleString()}
                        </span>
                      )}
                    </div>

                    {/* Strategic Pillar & Type Badges */}
                    <div className="flex flex-wrap items-center gap-1 mb-1.5">
                      {p.strategicPillar && (
                        <span
                          className={`text-[9px] font-semibold px-1.5 py-0.5 rounded border ${
                            pDef?.colorClass?.badge || 'bg-amber-100 text-amber-800 border-amber-200'
                          }`}
                        >
                          {p.strategicPillar}
                        </span>
                      )}
                      {p.projectType && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                          {p.projectType}
                        </span>
                      )}
                    </div>

                    <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-snug line-clamp-2">
                      {p.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                      {p.description}
                    </p>

                    {/* Advocacy Status Indicator */}
                    {p.publicAdvocacyStatus && (
                      <div className="mt-2 flex items-center gap-1 text-[10px] text-blue-700 dark:text-blue-400 font-medium">
                        <Compass className="h-3 w-3" />
                        <span>{p.publicAdvocacyStatus}</span>
                      </div>
                    )}

                    <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
                      <span>Lead: {p.researchLead}</span>
                      <span>
                        {p.impactMilestones && p.impactMilestones.length > 0
                          ? `${p.impactMilestones.filter((m) => m.status === 'Achieved').length}/${p.impactMilestones.length} Milestones`
                          : `Progress: ${p.progressPercent || 0}%`}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right 8 Columns: Project Detail Workspace Tabs */}
        <div className="lg:col-span-8 space-y-4">
          {selectedProject ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-6">
              {/* Project Header Banner */}
              <div className="border-b border-slate-100 dark:border-slate-800 pb-5">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div className="space-y-1.5">
                    {/* Pillar & Status Meta Badges */}
                    <div className="flex flex-wrap items-center gap-2">
                      {selectedProject.strategicPillar ? (
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                            selectedPillarDef?.colorClass?.badge ||
                            'bg-amber-100 text-amber-800 border-amber-200'
                          }`}
                        >
                          {selectedProject.strategicPillar}
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400 italic">
                          Pillar: Unassigned
                        </span>
                      )}
                      {selectedProject.projectType && (
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {selectedProject.projectType}
                        </span>
                      )}
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                        {selectedProject.status}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">
                        {selectedProject.startDate} to {selectedProject.endDate}
                      </span>
                    </div>

                    <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 font-serif">
                      {selectedProject.name}
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {selectedProject.description}
                    </p>
                  </div>

                  {/* RBAC Guard: Delete action is visible ONLY to administrator */}
                  <div className="flex items-center gap-2 shrink-0">
                    {canDeleteProject && (
                      <button
                        type="button"
                        id="delete-project-button"
                        onClick={() => onDeleteProject(selectedProject.id)}
                        title="Delete Project (Administrator only)"
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Team roster & Geographical context */}
                <div className="mt-4 flex flex-wrap items-center gap-4 text-xs">
                  <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                    <User className="h-3.5 w-3.5 text-[#D49A3D]" />
                    <span>
                      Lead: <strong>{selectedProject.researchLead}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                    <Users className="h-3.5 w-3.5 text-slate-400" />
                    <span>Team: {selectedProject.teamMembers?.join(', ') || 'Lead Investigator'}</span>
                  </div>
                  {selectedProject.geographicalFocus && (
                    <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                      <MapPin className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>{selectedProject.geographicalFocus}</span>
                    </div>
                  )}
                  {selectedProject.publicAdvocacyStatus && (
                    <div className="flex items-center gap-1.5 text-blue-700 dark:text-blue-400 font-medium">
                      <Compass className="h-3.5 w-3.5" />
                      <span>Advocacy: {selectedProject.publicAdvocacyStatus}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Workspace Navigation Tabs */}
              <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 overflow-x-auto text-xs pb-1">
                {(
                  [
                    'Overview',
                    'Timeline',
                    'Milestones',
                    'Tasks',
                    'Documents',
                    'Research',
                    'Reports',
                    'Activity',
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap flex items-center gap-1.5 ${
                      activeTab === tab
                        ? 'bg-[#0F2137] text-white dark:bg-slate-800 dark:text-[#D49A3D]'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    {tab === 'Timeline' && <Calendar className="h-3 w-3 text-[#D49A3D]" />}
                    <span>{tab}</span>
                    {tab === 'Timeline' && (
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-amber-500/20 text-[#D49A3D] font-bold">
                        Gantt
                      </span>
                    )}
                    {tab === 'Milestones' &&
                      ` (${selectedProject.impactMilestones?.length || 0})`}
                    {tab === 'Tasks' && ` (${selectedProject.tasks?.length || 0})`}
                    {tab === 'Documents' && ` (${projectDocs.length})`}
                  </button>
                ))}
              </div>

              {/* Tab 1: Overview */}
              {activeTab === 'Overview' && (
                <div className="space-y-5">
                  {/* Top Metric Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                      <span className="text-[10px] text-slate-400 font-semibold uppercase">Overall Progress</span>
                      <p className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                        {selectedProject.progressPercent || 0}%
                      </p>
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                      <span className="text-[10px] text-slate-400 font-semibold uppercase">Grant Allocation</span>
                      <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5 font-mono">
                        GH₵ {(selectedProject.grantAmountGHS || 0).toLocaleString()}
                      </p>
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                      <span className="text-[10px] text-slate-400 font-semibold uppercase">Impact Milestones</span>
                      <p className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                        {selectedProject.impactMilestones?.filter((m) => m.status === 'Achieved').length || 0} /{' '}
                        {selectedProject.impactMilestones?.length || 0}
                      </p>
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                      <span className="text-[10px] text-slate-400 font-semibold uppercase">Advocacy Status</span>
                      <p className="text-xs font-bold text-slate-900 dark:text-slate-100 mt-1 truncate">
                        {selectedProject.publicAdvocacyStatus || selectedProject.status}
                      </p>
                    </div>
                  </div>

                  {/* NGO Advocacy Architecture Panel */}
                  <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-4">
                    <div className="flex items-center gap-2 border-b border-slate-200/80 dark:border-slate-700/80 pb-2.5">
                      <Compass className="h-4 w-4 text-[#D49A3D]" />
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
                        Advocacy Campaign & Institutional Architecture
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      {/* Left side: Policy Issue & Advocacy Objective */}
                      <div className="space-y-3">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                            Policy Issue
                          </span>
                          <p className="text-slate-800 dark:text-slate-200 leading-relaxed font-serif bg-white dark:bg-slate-800/70 p-3 rounded-lg border border-slate-200/60 dark:border-slate-700/60">
                            {selectedProject.policyIssue || (
                              <span className="text-slate-400 italic">No specific policy issue documented.</span>
                            )}
                          </p>
                        </div>

                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                            Advocacy Objective
                          </span>
                          <p className="text-slate-800 dark:text-slate-200 leading-relaxed font-serif bg-white dark:bg-slate-800/70 p-3 rounded-lg border border-slate-200/60 dark:border-slate-700/60">
                            {selectedProject.advocacyObjective || (
                              <span className="text-slate-400 italic">No formal advocacy objective specified.</span>
                            )}
                          </p>
                        </div>
                      </div>

                      {/* Right side: Target Groups & Stakeholders */}
                      <div className="space-y-3">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                            Target Beneficiaries & Communities
                          </span>
                          <div className="bg-white dark:bg-slate-800/70 p-3 rounded-lg border border-slate-200/60 dark:border-slate-700/60 space-y-2">
                            {selectedProject.targetBeneficiaries && (
                              <p className="text-slate-700 dark:text-slate-300">
                                <strong>Beneficiaries:</strong> {selectedProject.targetBeneficiaries}
                              </p>
                            )}
                            {selectedProject.targetCommunities && selectedProject.targetCommunities.length > 0 ? (
                              <div className="flex flex-wrap gap-1 items-center pt-1">
                                <span className="text-[10px] text-slate-400 mr-1">Communities:</span>
                                {selectedProject.targetCommunities.map((comm, idx) => (
                                  <span
                                    key={idx}
                                    className="text-[10px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                                  >
                                    {comm}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              !selectedProject.targetBeneficiaries && (
                                <span className="text-slate-400 italic">Target populations not specified.</span>
                              )
                            )}
                          </div>
                        </div>

                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                            Coalition Partners & Government Institutions
                          </span>
                          <div className="bg-white dark:bg-slate-800/70 p-3 rounded-lg border border-slate-200/60 dark:border-slate-700/60 space-y-2">
                            {selectedProject.coalitionPartners && selectedProject.coalitionPartners.length > 0 && (
                              <div>
                                <span className="text-[10px] text-slate-400 block mb-1">Coalition Partners:</span>
                                <div className="flex flex-wrap gap-1">
                                  {selectedProject.coalitionPartners.map((ptn, idx) => (
                                    <span
                                      key={idx}
                                      className="text-[10px] px-2 py-0.5 rounded bg-blue-50 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800"
                                    >
                                      {ptn}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {selectedProject.governmentInstitutions && selectedProject.governmentInstitutions.length > 0 && (
                              <div className="pt-1">
                                <span className="text-[10px] text-slate-400 block mb-1">Government Institutions:</span>
                                <div className="flex flex-wrap gap-1">
                                  {selectedProject.governmentInstitutions.map((gov, idx) => (
                                    <span
                                      key={idx}
                                      className="text-[10px] px-2 py-0.5 rounded bg-purple-50 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border border-purple-200 dark:border-purple-800"
                                    >
                                      {gov}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {(!selectedProject.coalitionPartners || selectedProject.coalitionPartners.length === 0) &&
                              (!selectedProject.governmentInstitutions || selectedProject.governmentInstitutions.length === 0) && (
                                <span className="text-slate-400 italic">No external institutional partners registered yet.</span>
                              )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Notes & Field Directives */}
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 mb-1.5">
                      Project Notes & Field Directives
                    </h4>
                    <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-serif">
                      {selectedProject.notes || 'No specific field directives recorded yet.'}
                    </div>
                  </div>
                </div>
              )}

              {/* Tab: Timeline (Gantt Visualization) */}
              {activeTab === 'Timeline' && (
                <div className="space-y-4">
                  <ProjectGanttTimeline
                    project={selectedProject}
                    allProjects={projects}
                    currentUser={currentUser}
                    canEdit={canEditProject}
                    onUpdateMilestoneStatus={handleUpdateMilestoneStatus}
                    onSelectProject={(projId) => setSelectedProjectId(projId)}
                    onOpenAddMilestone={() => {
                      setActiveTab('Milestones');
                      setShowAddMilestoneForm(true);
                    }}
                  />
                </div>
              )}

              {/* Tab 3: Milestones */}
              {activeTab === 'Milestones' && (
                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        Impact Milestones & Verification Track
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Document policy reform markers, legislative submissions, community townhalls, and empirical milestones.
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* View Switcher: Cards vs Gantt */}
                      <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5 bg-slate-100 dark:bg-slate-800 text-[11px]">
                        <button
                          type="button"
                          onClick={() => setMilestoneViewMode('cards')}
                          className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                            milestoneViewMode === 'cards'
                              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xs font-bold'
                              : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                          }`}
                        >
                          Cards
                        </button>
                        <button
                          type="button"
                          onClick={() => setMilestoneViewMode('gantt')}
                          className={`px-2.5 py-1 rounded-md font-medium transition-colors flex items-center gap-1 ${
                            milestoneViewMode === 'gantt'
                              ? 'bg-white dark:bg-slate-900 text-[#D49A3D] shadow-2xs font-bold'
                              : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                          }`}
                        >
                          <Calendar className="h-3 w-3 text-[#D49A3D]" />
                          <span>Gantt</span>
                        </button>
                      </div>

                      {canEditProject && (
                        <button
                          type="button"
                          onClick={() => setShowAddMilestoneForm(!showAddMilestoneForm)}
                          className="px-3 py-1.5 rounded-lg bg-[#0F2137] hover:bg-[#1E293B] text-white text-xs font-semibold flex items-center gap-1.5"
                        >
                          <Plus className="h-3.5 w-3.5 text-[#D49A3D]" />
                          <span>{showAddMilestoneForm ? 'Close Form' : 'Add Milestone'}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Add Milestone Form */}
                  {showAddMilestoneForm && canEditProject && (
                    <form
                      onSubmit={handleAddDetailMilestone}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3"
                    >
                      <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        Register New Impact Milestone
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Milestone Title *
                          </label>
                          <input
                            type="text"
                            required
                            value={detailMilestoneTitle}
                            onChange={(e) => setDetailMilestoneTitle(e.target.value)}
                            placeholder="e.g. Parliamentary Select Committee Presentation on STEM Curriculum"
                            className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Description & Expected Impact
                          </label>
                          <textarea
                            rows={2}
                            value={detailMilestoneDesc}
                            onChange={(e) => setDetailMilestoneDesc(e.target.value)}
                            placeholder="Detail the milestone scope, key participants, and verification standards..."
                            className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Target Verification Date
                          </label>
                          <input
                            type="date"
                            value={detailMilestoneTargetDate}
                            onChange={(e) => setDetailMilestoneTargetDate(e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Status
                          </label>
                          <select
                            value={detailMilestoneStatus}
                            onChange={(e) => setDetailMilestoneStatus(e.target.value as MilestoneStatus)}
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                          >
                            <option value="Planned">Planned</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Achieved">Achieved</option>
                          </select>
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Verification Evidence / Document Reference (Optional)
                          </label>
                          <input
                            type="text"
                            value={detailMilestoneEvidence}
                            onChange={(e) => setDetailMilestoneEvidence(e.target.value)}
                            placeholder="e.g. Hansard Report Ref #2026/04, Ministry of Education Acknowledgment Letter"
                            className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setShowAddMilestoneForm(false)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-1.5 rounded-lg bg-[#0F2137] text-white text-xs font-semibold hover:bg-[#1E293B]"
                        >
                          Save Milestone
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Render based on milestoneViewMode */}
                  {milestoneViewMode === 'gantt' ? (
                    <ProjectGanttTimeline
                      project={selectedProject}
                      allProjects={projects}
                      currentUser={currentUser}
                      canEdit={canEditProject}
                      onUpdateMilestoneStatus={handleUpdateMilestoneStatus}
                      onSelectProject={(projId) => setSelectedProjectId(projId)}
                      onOpenAddMilestone={() => setShowAddMilestoneForm(true)}
                    />
                  ) : (
                    /* Milestone List */
                    <div className="space-y-3">
                      {!selectedProject.impactMilestones || selectedProject.impactMilestones.length === 0 ? (
                        <div className="p-8 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-400">
                          No impact milestones established yet. Track verified legislative changes, policy adoptions, and community outcomes.
                        </div>
                      ) : (
                        selectedProject.impactMilestones.map((m) => (
                          <div
                            key={m.id}
                            className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs space-y-2.5"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold ${
                                    m.status === 'Achieved'
                                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                      : m.status === 'In Progress'
                                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                                  }`}
                                >
                                  {m.status}
                                </span>
                                <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                  {m.title}
                                </h5>
                              </div>

                              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                                <Calendar className="h-3.5 w-3.5" />
                                <span>Target: {m.targetDate}</span>
                              </div>
                            </div>

                            {m.description && (
                              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                                {m.description}
                              </p>
                            )}

                            {m.evidence && (
                              <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800/80">
                                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                                <span>
                                  <strong>Evidence:</strong> {m.evidence}
                                </span>
                              </div>
                            )}

                            {/* Status transition controls for authorized users */}
                            {canEditProject && (
                              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                                <span className="text-[10px] text-slate-400">Update Status:</span>
                                <div className="flex items-center gap-1">
                                  {(['Planned', 'In Progress', 'Achieved'] as MilestoneStatus[]).map((st) => (
                                    <button
                                      key={st}
                                      type="button"
                                      onClick={() => handleUpdateMilestoneStatus(m.id, st)}
                                      className={`px-2 py-1 rounded text-[10px] font-medium transition-colors ${
                                        m.status === st
                                          ? 'bg-[#0F2137] text-white dark:bg-slate-800 dark:text-[#D49A3D] font-bold'
                                          : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                                      }`}
                                    >
                                      {st}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Tab 3: Tasks */}
              {activeTab === 'Tasks' && (
                <div className="space-y-5">
                  {canEditProject && (
                    <form
                      onSubmit={handleAddTask}
                      className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3"
                    >
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">
                        Assign New Project Task
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          required
                          value={newTaskTitle}
                          onChange={(e) => setNewTaskTitle(e.target.value)}
                          placeholder="Task description e.g. Audit school cluster..."
                          className="sm:col-span-3 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                        />
                        <select
                          value={newTaskAssignee}
                          onChange={(e) => setNewTaskAssignee(e.target.value)}
                          className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                        >
                          {selectedProject.teamMembers?.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                        <input
                          type="date"
                          value={newTaskDueDate}
                          onChange={(e) => setNewTaskDueDate(e.target.value)}
                          className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                        />
                        <select
                          value={newTaskPriority}
                          onChange={(e) => setNewTaskPriority(e.target.value as any)}
                          className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                        >
                          <option value="low">Low Priority</option>
                          <option value="medium">Medium Priority</option>
                          <option value="high">High Priority</option>
                        </select>
                      </div>
                      <button
                        type="submit"
                        className="px-3 py-1.5 rounded-lg bg-[#0F2137] text-white text-xs font-semibold hover:bg-[#1E293B]"
                      >
                        Add Task
                      </button>
                    </form>
                  )}

                  {/* Tasks List */}
                  <div className="space-y-2">
                    {!selectedProject.tasks || selectedProject.tasks.length === 0 ? (
                      <p className="text-xs text-slate-500 text-center py-6">No tasks assigned yet.</p>
                    ) : (
                      selectedProject.tasks.map((task) => (
                        <div
                          key={task.id}
                          className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 truncate">
                            <button
                              type="button"
                              disabled={!canEditProject}
                              onClick={() => handleToggleTaskStatus(task.id)}
                              className="text-slate-400 hover:text-emerald-600 shrink-0"
                            >
                              <CheckCircle2
                                className={`h-4 w-4 ${
                                  task.status === 'completed'
                                    ? 'text-emerald-600 fill-emerald-100 dark:fill-emerald-950'
                                    : 'text-slate-300'
                                }`}
                              />
                            </button>
                            <div className="truncate">
                              <p
                                className={`text-xs font-medium truncate ${
                                  task.status === 'completed'
                                    ? 'line-through text-slate-400'
                                    : 'text-slate-900 dark:text-slate-100'
                                }`}
                              >
                                {task.title}
                              </p>
                              <p className="text-[10px] text-slate-400 mt-0.5">
                                Assigned to {task.assignedTo} • Due: {task.dueDate}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`text-[9px] uppercase px-1.5 py-0.5 rounded font-bold shrink-0 ${
                              task.priority === 'high'
                                ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                                : task.priority === 'medium'
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                            }`}
                          >
                            {task.priority}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* Tab 4: Documents */}
              {activeTab === 'Documents' && (
                <div className="space-y-3">
                  {projectDocs.length === 0 ? (
                    <div className="p-8 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-400">
                      No linked policy briefs or research reports in this repository.
                    </div>
                  ) : (
                    projectDocs.map((doc) => (
                      <div
                        key={doc.id}
                        className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2.5">
                          <FileText className="h-4 w-4 text-[#D49A3D]" />
                          <div>
                            <p className="text-xs font-bold text-slate-900 dark:text-slate-100">{doc.name}</p>
                            <span className="text-[10px] text-slate-400">
                              {doc.size} • Added {doc.dateAdded} by {doc.owner}
                            </span>
                          </div>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-mono">
                          {doc.accessLevel}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Tab 5: Research */}
              {activeTab === 'Research' && (
                <div className="space-y-3">
                  {projectResearch.length === 0 ? (
                    <div className="p-8 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-400">
                      No research dossiers or literature reviews linked yet.
                    </div>
                  ) : (
                    projectResearch.map((res) => (
                      <div
                        key={res.id}
                        className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] font-mono uppercase text-[#D49A3D] font-bold">
                            {res.workflowType}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">{res.status}</span>
                        </div>
                        <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">{res.title}</h4>
                        <p className="text-[11px] text-slate-500 mt-0.5">{res.topic}</p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Tab 6: Reports */}
              {activeTab === 'Reports' && (
                <div className="space-y-3">
                  {projectReports.length === 0 ? (
                    <div className="p-8 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-400">
                      Your saved reports will appear here. Create a project report in the Reports Workspace.
                    </div>
                  ) : (
                    projectReports.map((rep) => (
                      <div key={rep.id} className="p-3 rounded-lg border border-slate-200 dark:border-slate-800">
                        <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">{rep.title}</h4>
                        <p className="text-[11px] text-slate-500 mt-0.5">{rep.purpose}</p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Tab 7: Activity */}
              {activeTab === 'Activity' && (
                <div className="space-y-3">
                  {!selectedProject.activity || selectedProject.activity.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-6">No activity recorded yet.</p>
                  ) : (
                    selectedProject.activity.map((act) => (
                      <div
                        key={act.id}
                        className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 flex items-start gap-3"
                      >
                        <Activity className="h-4 w-4 text-[#D49A3D] mt-0.5" />
                        <div>
                          <p className="text-xs text-slate-800 dark:text-slate-200">{act.description}</p>
                          <span className="text-[10px] text-slate-400 mt-0.5 block">
                            {act.user} • {act.timestamp}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-slate-500">
              Select or charter a project to open the management workspace.
            </div>
          )}
        </div>
      </div>
      )}

      {/* Project Chartering Modal */}
      {showCreateModal && canCreateProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs" onClick={() => setShowCreateModal(false)} />
          <div className="relative z-10 w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 p-5 bg-slate-50/50 dark:bg-slate-800/40">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#D49A3D] font-bold">
                    Charter Initiative
                  </span>
                  <span className="text-slate-300 dark:text-slate-700">•</span>
                  <span className="text-xs text-slate-500">NGO Strategic Alignment</span>
                </div>
                <h3 className="font-serif font-bold text-base text-slate-900 dark:text-slate-100 mt-0.5">
                  Charter New Advocacy & Field Initiative
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Section Tabs */}
            <div className="flex items-center gap-1 border-b border-slate-200 dark:border-slate-800 px-5 pt-2 bg-slate-50/30 dark:bg-slate-800/20 overflow-x-auto text-xs">
              {(
                [
                  { id: 'classification', label: '1. Classification & Scope' },
                  { id: 'advocacy', label: '2. Advocacy Context' },
                  { id: 'stakeholders', label: '3. Stakeholders & Partners' },
                  { id: 'admin', label: '4. Administration' },
                  { id: 'milestones', label: `5. Milestones (${newMilestones.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setModalSection(tab.id)}
                  className={`px-3 py-2 border-b-2 font-medium transition-colors whitespace-nowrap text-xs ${
                    modalSection === tab.id
                      ? 'border-[#D49A3D] text-[#0F2137] dark:text-[#D49A3D] font-bold'
                      : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Modal Form Content */}
            <form onSubmit={handleCreateProject} className="p-6 overflow-y-auto space-y-4 flex-1">
              {/* Section 1: Classification & Scope */}
              {modalSection === 'classification' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Project Initiative Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={newProjectName}
                      onChange={(e) => setNewProjectName(e.target.value)}
                      placeholder="e.g. Suame Vocational Hub Curriculum Modernization & Apprenticeship Standards"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Strategic Pillar *
                      </label>
                      <select
                        value={newPillar}
                        onChange={(e) => setNewPillar(e.target.value as StrategicPillar)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium"
                      >
                        {STRATEGIC_PILLARS.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.displayName}
                          </option>
                        ))}
                      </select>
                      <p className="text-[10px] text-slate-400 mt-1">
                        {getPillarDefinition(newPillar)?.description}
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Project Type *
                      </label>
                      <select
                        value={newProjectType}
                        onChange={(e) => setNewProjectType(e.target.value as NGOProjectType)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                      >
                        {NGO_PROJECT_TYPES.map((pt) => (
                          <option key={pt} value={pt}>
                            {pt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Description & Empirical Scope
                    </label>
                    <textarea
                      rows={3}
                      value={newProjectDesc}
                      onChange={(e) => setNewProjectDesc(e.target.value)}
                      placeholder="Outline the field research questions, baseline assessments, target districts, and overarching institutional justification..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                    />
                  </div>
                </div>
              )}

              {/* Section 2: Advocacy Context */}
              {modalSection === 'advocacy' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Public Advocacy Status
                      </label>
                      <select
                        value={newAdvocacyStatus}
                        onChange={(e) => setNewAdvocacyStatus(e.target.value as PublicAdvocacyStatus)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                      >
                        {PUBLIC_ADVOCACY_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Geographical Focus
                      </label>
                      <input
                        type="text"
                        value={newGeographicalFocus}
                        onChange={(e) => setNewGeographicalFocus(e.target.value)}
                        placeholder="e.g. Ashanti Region, Suame Cluster, Ghana"
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Policy Issue & Systemic Problem
                    </label>
                    <textarea
                      rows={2}
                      value={newPolicyIssue}
                      onChange={(e) => setNewPolicyIssue(e.target.value)}
                      placeholder="What legislative barrier, regulatory deficit, or institutional inequality is being addressed?"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Advocacy Objective
                    </label>
                    <textarea
                      rows={2}
                      value={newAdvocacyObjective}
                      onChange={(e) => setNewAdvocacyObjective(e.target.value)}
                      placeholder="What institutional reform, policy adoption, or community outcome does EAI aim to achieve?"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Target Communities (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={newTargetCommunities}
                        onChange={(e) => setNewTargetCommunities(e.target.value)}
                        placeholder="Suame Magazine, Adansi North, Kumasi Urban"
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Target Beneficiaries
                      </label>
                      <input
                        type="text"
                        value={newTargetBeneficiaries}
                        onChange={(e) => setNewTargetBeneficiaries(e.target.value)}
                        placeholder="e.g. Master craftspeople, vocational apprentices, STEM teachers"
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Section 3: Stakeholders & Coalition Partners */}
              {modalSection === 'stakeholders' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Coalition Partners (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={newCoalitionPartners}
                      onChange={(e) => setNewCoalitionPartners(e.target.value)}
                      placeholder="Africa Education Watch, Ghana CSOs Coalition on Education (GNECC)"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">
                      Allied civil society organizations, academic faculties, and NGO networks co-advocating this initiative.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Government Institutions (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={newGovernmentInstitutions}
                      onChange={(e) => setNewGovernmentInstitutions(e.target.value)}
                      placeholder="Ministry of Education (MoE), CTVET, Ghana Education Service (GES)"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Local Stakeholders & Community Councils (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={newStakeholders}
                      onChange={(e) => setNewStakeholders(e.target.value)}
                      placeholder="Suame Artisans Association, Traditional Councils, District Assemblies"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                    />
                  </div>
                </div>
              )}

              {/* Section 4: Administration & Grant Allocation */}
              {modalSection === 'admin' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Research Lead
                      </label>
                      <select
                        value={newLead}
                        onChange={(e) => setNewLead(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                      >
                        {allUsers.map((u) => (
                          <option key={u.id} value={u.name}>
                            {u.name} ({u.role})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Initial Project Status
                      </label>
                      <select
                        value={newStatus}
                        onChange={(e) => setNewStatus(e.target.value as any)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                      >
                        <option value="Planning">Planning</option>
                        <option value="Active">Active</option>
                        <option value="On Hold">On Hold</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Start Date
                      </label>
                      <input
                        type="date"
                        value={newStartDate}
                        onChange={(e) => setNewStartDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Target End Date
                      </label>
                      <input
                        type="date"
                        value={newEndDate}
                        onChange={(e) => setNewEndDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Grant Allocation (GH₵)
                    </label>
                    <input
                      type="number"
                      value={newGrantAmount}
                      onChange={(e) => setNewGrantAmount(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono"
                    />
                  </div>
                </div>
              )}

              {/* Section 5: Initial Impact Milestones */}
              {modalSection === 'milestones' && (
                <div className="space-y-4">
                  <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">
                      Add Initial Impact Milestone
                    </span>
                    <div className="space-y-2 text-xs">
                      <input
                        type="text"
                        value={modalMilestoneTitle}
                        onChange={(e) => setModalMilestoneTitle(e.target.value)}
                        placeholder="Milestone title e.g. Community Validation Townhall"
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                      />
                      <textarea
                        rows={2}
                        value={modalMilestoneDesc}
                        onChange={(e) => setModalMilestoneDesc(e.target.value)}
                        placeholder="Brief description of verified result..."
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="date"
                          value={modalMilestoneTargetDate}
                          onChange={(e) => setModalMilestoneTargetDate(e.target.value)}
                          className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                        />
                        <select
                          value={modalMilestoneStatus}
                          onChange={(e) => setModalMilestoneStatus(e.target.value as MilestoneStatus)}
                          className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                        >
                          <option value="Planned">Planned</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Achieved">Achieved</option>
                        </select>
                      </div>
                      <input
                        type="text"
                        value={modalMilestoneEvidence}
                        onChange={(e) => setModalMilestoneEvidence(e.target.value)}
                        placeholder="Verification evidence / memo ref (optional)"
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleAddModalMilestone}
                      className="px-3 py-1.5 rounded-lg bg-[#0F2137] text-white text-xs font-semibold hover:bg-[#1E293B]"
                    >
                      + Add to Milestone Plan
                    </button>
                  </div>

                  {/* List of Milestones added to this initiative */}
                  <div className="space-y-2">
                    {newMilestones.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-4">
                        No initial milestones added yet. You can also establish milestones after chartering.
                      </p>
                    ) : (
                      newMilestones.map((m) => (
                        <div
                          key={m.id}
                          className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex items-center justify-between gap-3 text-xs"
                        >
                          <div>
                            <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold mr-2">
                              {m.status}
                            </span>
                            <span className="font-bold text-slate-900 dark:text-slate-100">{m.title}</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5">Target: {m.targetDate}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveModalMilestone(m.id)}
                            className="text-slate-400 hover:text-rose-600 p-1"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* Modal Footer Controls */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>

                <div className="flex items-center gap-2">
                  {modalSection !== 'milestones' ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (modalSection === 'classification') setModalSection('advocacy');
                        else if (modalSection === 'advocacy') setModalSection('stakeholders');
                        else if (modalSection === 'stakeholders') setModalSection('admin');
                        else if (modalSection === 'admin') setModalSection('milestones');
                      }}
                      className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1"
                    >
                      <span>Next</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  ) : null}

                  <button
                    type="submit"
                    id="submit-charter-project"
                    className="px-5 py-2 rounded-lg bg-[#0F2137] hover:bg-[#1E293B] text-white text-xs font-bold shadow-xs transition-colors"
                  >
                    Charter & Register Initiative
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
