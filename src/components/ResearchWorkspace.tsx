import React, { useState } from 'react';
import {
  ResearchItem,
  ResearchWorkflowType,
  UserProfile,
  ProjectItem,
  PolicyMonitoringItem,
} from '../types';
import { STRATEGIC_PILLARS, StrategicPillar } from '../data/strategicPillars';
import { requestResearchIntelligence, AiResearchTaskType } from '../services/ai';
import {
  Microscope,
  Sparkles,
  Save,
  Copy,
  Download,
  RotateCw,
  Maximize2,
  Minimize2,
  FileCheck,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  HelpCircle,
  ShieldCheck,
  ChevronRight,
  Plus,
  Trash2,
  Edit3,
  Scale,
  ArrowUpRight,
} from 'lucide-react';

interface ResearchWorkspaceProps {
  currentUser: UserProfile;
  projects: ProjectItem[];
  researchItems: ResearchItem[];
  policyMonitoringItems?: PolicyMonitoringItem[];
  onSaveResearch: (item: Omit<ResearchItem, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) => string;
  onDeleteResearch: (id: string) => void;
  selectedResearchId?: string;
  onOpenPolicyMonitoring?: (policyId?: string) => void;
}

export const ResearchWorkspace: React.FC<ResearchWorkspaceProps> = ({
  currentUser,
  projects,
  researchItems,
  policyMonitoringItems = [],
  onSaveResearch,
  onDeleteResearch,
  selectedResearchId,
  onOpenPolicyMonitoring,
}) => {
  // Active editing item state
  const existingItem = researchItems.find((r) => r.id === selectedResearchId);

  const [activeId, setActiveId] = useState<string | undefined>(selectedResearchId);
  const [title, setTitle] = useState(existingItem?.title || '');
  const [topic, setTopic] = useState(existingItem?.topic || 'STEM Pedagogy and Hands-on Science Kits in Rural Basic Schools');
  const [researchQuestion, setResearchQuestion] = useState(
    existingItem?.researchQuestion ||
      'To what extent does the distribution of localized micro-science kits enhance teacher instructional confidence and pupil conceptual retention in basic science?'
  );
  const [objectives, setObjectives] = useState(
    existingItem?.objectives ||
      '1. Establish baseline science experiment frequency in rural basic schools.\n2. Measure changes in teacher pedagogical self-efficacy.\n3. Assess student practical test score differences.'
  );
  const [targetPopulation, setTargetPopulation] = useState(
    existingItem?.targetPopulation || 'Primary 5 and 6 teachers and pupils in 42 sampled schools across Western Region.'
  );
  const [geographicalFocus, setGeographicalFocus] = useState(
    existingItem?.geographicalFocus || 'Western Region (Ahanta West, Mpohor, Tarkwa-Nsuaem districts)'
  );
  const [methodology, setMethodology] = useState(
    existingItem?.methodology || 'Quasi-experimental pre-test/post-test control group design complemented by structured classroom observations.'
  );
  const [desiredOutput, setDesiredOutput] = useState(
    existingItem?.desiredOutput || 'Comprehensive Policy Research Brief and Advocacy Synthesis for Stakeholders.'
  );
  const [workflowType, setWorkflowType] = useState<ResearchWorkflowType>(
    (existingItem?.workflowType as ResearchWorkflowType) || 'research-brief'
  );
  const [projectId, setProjectId] = useState<string>(existingItem?.projectId || projects[0]?.id || '');
  const [strategicPillar, setStrategicPillar] = useState<StrategicPillar>(
    (existingItem?.strategicPillar as StrategicPillar) || 'Education'
  );

  // Content output
  const [content, setContent] = useState(existingItem?.content || '');
  const [verifiedSources, setVerifiedSources] = useState<string[]>(
    existingItem?.verifiedSources || [
      'Ghana Ministry of Education: Education Strategic Plan (ESP 2018–2030)',
      'NaCCA: National Pre-Tertiary Curriculum Framework',
      'NaSIA Inspection Evaluation Standards',
    ]
  );
  const [newSourceInput, setNewSourceInput] = useState('');

  // Execution states
  const [isGenerating, setIsGenerating] = useState(false);
  const [saveSuccessNotice, setSaveSuccessNotice] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);

  const workflows: { id: ResearchWorkflowType; label: string; desc: string }[] = [
    { id: 'research-brief', label: 'Research Brief', desc: 'Evidence synthesis supporting policy reform and advocacy' },
    { id: 'literature-review', label: 'Literature Review', desc: 'Thematic analysis of verifiable published evidence & data' },
    { id: 'research-question', label: 'Research Question Development', desc: 'Hone primary inquiries on education & social justice' },
    { id: 'research-objectives', label: 'Research Objectives', desc: 'Formulate SMART policy and advocacy targets' },
    { id: 'conceptual-framework', label: 'Conceptual Framework', desc: 'Structure variable relationships & causal paths' },
    { id: 'methodology-support', label: 'Methodology Support', desc: 'Sampling, instrumentation, & validity safeguards' },
    { id: 'policy-analysis', label: 'Policy Analysis', desc: 'Alignment with ESP 2018-2030 & national standards' },
    { id: 'comparative-analysis', label: 'Comparative Analysis', desc: 'Regional or demographic cross-benchmarking' },
    { id: 'executive-summary', label: 'Executive Summary', desc: 'Distilled synthesis for leadership & stakeholders' },
  ];

  const handleGenerate = async (refinementAction?: 'improve' | 'expand' | 'shorten') => {
    setIsGenerating(true);
    try {
      const taskAction: AiResearchTaskType = (refinementAction || workflowType) as AiResearchTaskType;
      const context = {
        title: title || topic,
        topic,
        researchQuestion,
        objectives,
        targetPopulation,
        geographicalFocus,
        methodology,
        desiredOutput,
        workflowType,
        verifiedSources,
        currentContent: content,
      };

      const response = await requestResearchIntelligence(
        taskAction,
        context,
        `Generate rigorous ${workflowType.replace('-', ' ')} for Educate Africa Institute`
      );

      if (response.result) {
        setContent(response.result);
      }
    } catch (err) {
      console.error('AI generation error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = () => {
    const finalTitle = title.trim() || topic || 'Untitled EAI Research Dossier';
    const savedId = onSaveResearch({
      id: activeId,
      title: finalTitle,
      topic,
      researchQuestion,
      objectives,
      targetPopulation,
      geographicalFocus,
      methodology,
      desiredOutput,
      workflowType,
      strategicPillar,
      content,
      verifiedSources,
      citations: verifiedSources.slice(0, 2),
      status: 'draft',
      authorId: currentUser.id,
      authorName: currentUser.name,
      tags: [workflowType, geographicalFocus.split(' ')[0] || 'Ghana'],
      isAiGenerated: true,
      projectId: projectId || undefined,
    });
    setActiveId(savedId);
    setSaveSuccessNotice(true);
    setTimeout(() => setSaveSuccessNotice(false), 3000);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopiedNotice(true);
    setTimeout(() => setCopiedNotice(false), 2000);
  };

  const handleExport = () => {
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(title || 'EAI-Research-Output').replace(/\s+/g, '_')}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleAddSource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSourceInput.trim()) return;
    setVerifiedSources([...verifiedSources, newSourceInput.trim()]);
    setNewSourceInput('');
  };

  const handleRemoveSource = (index: number) => {
    setVerifiedSources(verifiedSources.filter((_, i) => i !== index));
  };

  const handleLoadItem = (item: ResearchItem) => {
    setActiveId(item.id);
    setTitle(item.title);
    setTopic(item.topic);
    setResearchQuestion(item.researchQuestion);
    setObjectives(item.objectives);
    setTargetPopulation(item.targetPopulation);
    setGeographicalFocus(item.geographicalFocus);
    setMethodology(item.methodology);
    setDesiredOutput(item.desiredOutput);
    setWorkflowType(item.workflowType);
    setStrategicPillar((item.strategicPillar as StrategicPillar) || 'Education');
    setContent(item.content);
    setVerifiedSources(item.verifiedSources || []);
    setProjectId(item.projectId || '');
  };

  const handleNewBlank = () => {
    setActiveId(undefined);
    setTitle('');
    setTopic('');
    setResearchQuestion('');
    setObjectives('');
    setTargetPopulation('');
    setGeographicalFocus('Ghana');
    setMethodology('');
    setDesiredOutput('');
    setStrategicPillar('Education');
    setContent('');
    setVerifiedSources([]);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300" id="research-workspace-view">
      {/* Header with Title and Dossier Selector */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#D49A3D]">
              Research & Policy Intelligence Engine
            </span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="text-xs text-slate-500">Advocacy & Evidence Synthesis</span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#0F2137] dark:text-slate-100">
            Research & Policy Workspace
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Formulate policy questions, advocacy briefs, and social impact frameworks grounded strictly in verified evidence and civic data.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {onOpenPolicyMonitoring && (
            <button
              type="button"
              onClick={() => onOpenPolicyMonitoring()}
              className="px-3 py-2 rounded-xl border border-[#D49A3D]/50 bg-[#D49A3D]/10 hover:bg-[#D49A3D]/20 text-[#0F2137] dark:text-[#D49A3D] text-xs font-semibold transition-colors flex items-center gap-1.5"
            >
              <Scale className="h-3.5 w-3.5 text-[#D49A3D]" />
              <span>Policy Monitoring Registry ({policyMonitoringItems.length})</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={handleNewBlank}
            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Dossier</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            id="btn-save-research"
            className="px-4 py-2 rounded-xl bg-[#0F2137] hover:bg-[#1E293B] text-white text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Save className="h-3.5 w-3.5 text-[#D49A3D]" />
            <span>{activeId ? 'Update Research' : 'Save Research'}</span>
          </button>
        </div>
      </div>

      {/* Evidence & Advocacy Integrity Mandate Banner */}
      <div className="bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 rounded-xl p-3.5 flex items-start gap-3">
        <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
        <div className="text-xs text-emerald-900 dark:text-emerald-300 leading-relaxed">
          <span className="font-bold">EAI Evidence & Advocacy Integrity Mandate:</span> All synthesis generated in
          this platform enforces verified institutional attribution and evidence-based standards. The intelligence pipeline is
          strictly constrained against fabricating citations, statutory references, or empirical metrics.
        </div>
      </div>

      {/* Main Two-Panel Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Panel: Research Parameter Form (5 Columns) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Saved Dossiers Quick Bar */}
          {researchItems.length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
              <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
                Active Dossiers ({researchItems.length})
              </label>
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {researchItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleLoadItem(item)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-all flex items-center justify-between ${
                      activeId === item.id
                        ? 'bg-[#0F2137] text-white dark:bg-[#1E293B] dark:text-[#D49A3D] font-semibold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 truncate pr-2">
                      {item.strategicPillar && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-600 dark:text-amber-400 font-medium shrink-0">
                          {item.strategicPillar}
                        </span>
                      )}
                      <span className="truncate">{item.title}</span>
                    </div>
                    <span className="text-[10px] opacity-70 shrink-0 capitalize">
                      {item.workflowType.split('-')[0]}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Workflow Selector */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
            <label className="block text-xs font-bold text-slate-900 dark:text-slate-100">
              Select Research Workflow (9 Modes)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {workflows.map((wf) => (
                <button
                  key={wf.id}
                  type="button"
                  onClick={() => setWorkflowType(wf.id)}
                  className={`p-2.5 rounded-lg border text-left transition-all ${
                    workflowType === wf.id
                      ? 'border-[#D49A3D] bg-amber-50/50 dark:bg-amber-950/30 text-[#0F2137] dark:text-amber-300 shadow-2xs font-semibold'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <p className="text-xs leading-tight">{wf.label}</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 line-clamp-1 mt-0.5">
                    {wf.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Parameters Form */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Dossier Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Assessing Science Kit Provisioning in Western Region"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#D49A3D]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Research Topic *
              </label>
              <input
                type="text"
                required
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. STEM Pedagogy and Practical Experimentation"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#D49A3D]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Research Question
              </label>
              <textarea
                rows={2}
                value={researchQuestion}
                onChange={(e) => setResearchQuestion(e.target.value)}
                placeholder="What is the empirical inquiry being tested?"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#D49A3D]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Objectives (Numbered or Bulleted)
              </label>
              <textarea
                rows={2}
                value={objectives}
                onChange={(e) => setObjectives(e.target.value)}
                placeholder="1. Establish baseline... 2. Assess learning gains..."
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#D49A3D]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Target Population
                </label>
                <input
                  type="text"
                  value={targetPopulation}
                  onChange={(e) => setTargetPopulation(e.target.value)}
                  placeholder="e.g. Primary 5-6 Teachers & Pupils"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#D49A3D]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Geographical Focus
                </label>
                <input
                  type="text"
                  value={geographicalFocus}
                  onChange={(e) => setGeographicalFocus(e.target.value)}
                  placeholder="e.g. Western & Ashanti Regions"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#D49A3D]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Methodology & Design
              </label>
              <input
                type="text"
                value={methodology}
                onChange={(e) => setMethodology(e.target.value)}
                placeholder="e.g. Quasi-experimental pre-test/post-test control group"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#D49A3D]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Strategic Pillar *
                </label>
                <select
                  value={strategicPillar}
                  onChange={(e) => setStrategicPillar(e.target.value as StrategicPillar)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#D49A3D]"
                >
                  {STRATEGIC_PILLARS.map((pillar) => (
                    <option key={pillar.id} value={pillar.id}>
                      {pillar.displayName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Associate with Project (Optional)
                </label>
                <select
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#D49A3D]"
                >
                  <option value="">-- Standalone Research Dossier --</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Launch AI Synthesis Button */}
            <button
              type="button"
              onClick={() => handleGenerate()}
              disabled={isGenerating || !topic.trim()}
              id="btn-generate-research"
              className="w-full py-3 rounded-xl bg-[#0F2137] hover:bg-[#1E293B] text-white text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <RotateCw className="h-4 w-4 animate-spin text-[#D49A3D]" />
                  <span>Synthesizing Evidence Framework...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-[#D49A3D]" />
                  <span>Generate {workflows.find((w) => w.id === workflowType)?.label}</span>
                </>
              )}
            </button>
          </div>

          {/* Verified Source Documents & Citations Box */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-[#D49A3D]" />
                <span>Verified Source Benchmarks ({verifiedSources.length})</span>
              </label>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
              AI synthesis is constrained to cite only these verified institutional documents.
            </p>

            <div className="space-y-1.5">
              {verifiedSources.map((source, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/80"
                >
                  <span className="truncate pr-2 font-mono text-[11px]">{source}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSource(idx)}
                    className="text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddSource} className="flex gap-2 pt-1">
              <input
                type="text"
                value={newSourceInput}
                onChange={(e) => setNewSourceInput(e.target.value)}
                placeholder="Add statutory reference e.g. GTEC Standards 2024"
                className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-medium"
              >
                Add
              </button>
            </form>
          </div>
        </div>

        {/* Right Panel: Editable Workspace Output (7 Columns) */}
        <div className="lg:col-span-7 flex flex-col space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex-1 flex flex-col shadow-xs">
            {/* Output Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  Research Document
                </span>
                {saveSuccessNotice && (
                  <span className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1 animate-in fade-in">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Saved
                  </span>
                )}
                {copiedNotice && (
                  <span className="text-[11px] font-semibold text-[#D49A3D] flex items-center gap-1 animate-in fade-in">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Copied to clipboard
                  </span>
                )}
              </div>

              {/* Refinement Actions: Improve, Expand, Shorten, Regenerate, Copy, Export */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => handleGenerate('improve')}
                  disabled={isGenerating || !content}
                  className="px-2.5 py-1 rounded-lg text-xs border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
                  title="Improve policy tone & clarity"
                >
                  Improve
                </button>
                <button
                  type="button"
                  onClick={() => handleGenerate('expand')}
                  disabled={isGenerating || !content}
                  className="px-2.5 py-1 rounded-lg text-xs border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
                  title="Expand with detailed paragraphs"
                >
                  Expand
                </button>
                <button
                  type="button"
                  onClick={() => handleGenerate('shorten')}
                  disabled={isGenerating || !content}
                  className="px-2.5 py-1 rounded-lg text-xs border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
                  title="Shorten to core insights"
                >
                  Shorten
                </button>
                <button
                  type="button"
                  onClick={() => handleGenerate()}
                  disabled={isGenerating || !topic}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
                  title="Regenerate synthesis"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={!content}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
                  title="Copy text"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleExport}
                  disabled={!content}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
                  title="Export Markdown file"
                >
                  <Download className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Editable Content Area */}
            <div className="mt-3 flex-1 flex flex-col min-h-[450px]">
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="The structured institutional synthesis will appear here. You can directly edit, format, and augment this text at any time..."
                className="w-full flex-1 p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 font-serif text-xs sm:text-sm leading-relaxed text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:border-[#D49A3D] resize-none"
              />
            </div>

            {/* Metadata Footer */}
            <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
              <span>
                Word count: {content ? content.split(/\s+/).filter(Boolean).length : 0} words
              </span>
              <span>
                Status: <span className="font-medium text-slate-600 dark:text-slate-300">Draft (Institutional)</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
