import React, { useState, useRef } from 'react';
import {
  DatasetItem,
  ColumnAnalysis,
  UserProfile,
  EvidenceItem,
  EvidenceSourceType,
  EvidenceStatus,
  ProjectItem,
  ResearchItem,
  DocumentItem,
  KnowledgeItem,
} from '../types';
import { parseCSVToDataset } from '../services/dataAnalysis';
import { requestResearchIntelligence, AiResearchTaskType } from '../services/ai';
import { EvidenceMatrix } from './EvidenceMatrix';
import { CrossSourceEvidenceComparison } from './CrossSourceEvidenceComparison';
import { ContingencyCrossTabulation } from './ContingencyCrossTabulation';
import {
  BarChart3,
  UploadCloud,
  FileSpreadsheet,
  Sparkles,
  TrendingUp,
  HelpCircle,
  RotateCw,
  Table,
  CheckCircle2,
  Trash2,
  PieChart,
  Activity,
  Send,
  ArrowRight,
  Info,
  Layers,
  Scale,
  Plus,
  Compass,
} from 'lucide-react';

interface DataAnalysisWorkspaceProps {
  currentUser: UserProfile;
  datasets: DatasetItem[];
  onAddDataset: (dataset: DatasetItem) => void;
  onAddDatasetInterpretation: (datasetId: string, query: string, interpretation: string) => void;
  onDeleteDataset: (id: string) => void;
  // Step 4 Evidence Intelligence Foundation Props
  evidenceItems: EvidenceItem[];
  onAddEvidenceItem: (item: Omit<EvidenceItem, 'id' | 'createdAt' | 'updatedAt'>) => Promise<EvidenceItem>;
  onUpdateEvidenceItem: (id: string, updates: Partial<EvidenceItem>) => Promise<void>;
  onVerifyEvidenceItem: (id: string, verifiedBy: string, status?: EvidenceStatus) => Promise<void>;
  onDeleteEvidenceItem: (id: string) => Promise<void>;
  projects: ProjectItem[];
  researchItems: ResearchItem[];
  documents: DocumentItem[];
  knowledgeItems: KnowledgeItem[];
  onInspectSource?: (sourceType: EvidenceSourceType, sourceId: string) => void;
}

export const DataAnalysisWorkspace: React.FC<DataAnalysisWorkspaceProps> = ({
  currentUser,
  datasets,
  onAddDataset,
  onAddDatasetInterpretation,
  onDeleteDataset,
  evidenceItems,
  onAddEvidenceItem,
  onUpdateEvidenceItem,
  onVerifyEvidenceItem,
  onDeleteEvidenceItem,
  projects,
  researchItems,
  documents,
  knowledgeItems,
  onInspectSource,
}) => {
  // Subtab Navigation
  const [activeSubTab, setActiveSubTab] = useState<
    'evidence-matrix' | 'datasets-explorer' | 'contingency-crosstab' | 'cross-comparison'
  >('evidence-matrix');

  const [selectedDatasetId, setSelectedDatasetId] = useState<string>(
    datasets[0] ? datasets[0].id : ''
  );
  const [selectedColumnName, setSelectedColumnName] = useState<string>('');
  const [customQuestion, setCustomQuestion] = useState('');
  const [isInterpreting, setIsInterpreting] = useState(false);
  const [activeInterpretation, setActiveInterpretation] = useState<string>('');
  const [activeQueryLabel, setActiveQueryLabel] = useState<string>('');
  const [itemsToCompare, setItemsToCompare] = useState<EvidenceItem[]>([]);
  const [columnExtractNotification, setColumnExtractNotification] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedDataset = datasets.find((d) => d.id === selectedDatasetId) || datasets[0];

  // Set default column when dataset changes
  React.useEffect(() => {
    if (selectedDataset && selectedDataset.columns.length > 0 && !selectedColumnName) {
      const numCol = selectedDataset.columns.find((c) => c.type === 'numeric');
      setSelectedColumnName(numCol ? numCol.name : selectedDataset.columns[0].name);
    }
  }, [selectedDataset, selectedColumnName]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        const parsed = parseCSVToDataset(
          text,
          file.name,
          `${(file.size / 1024).toFixed(1)} KB`,
          currentUser.name
        );
        onAddDataset(parsed);
        setSelectedDatasetId(parsed.id);
        const numCol = parsed.columns.find((c) => c.type === 'numeric');
        setSelectedColumnName(numCol ? numCol.name : parsed.columns[0].name);
      }
    };
    reader.readAsText(file);
  };

  const handleRunPreset = async (presetType: 'trends' | 'relationships' | 'summary' | 'executive') => {
    if (!selectedDataset) return;
    setIsInterpreting(true);

    let action: AiResearchTaskType = 'data-trends';
    let queryText = '';

    switch (presetType) {
      case 'trends':
        action = 'data-trends';
        queryText = 'What are the major empirical trends and variances across clusters in this dataset?';
        break;
      case 'relationships':
        action = 'data-relationships';
        queryText = 'Which educational variables appear correlated or interdependent?';
        break;
      case 'summary':
        action = 'data-summary';
        queryText = 'Summarize key descriptive statistical findings and data distributions.';
        break;
      case 'executive':
        action = 'data-interpretation';
        queryText = 'Create an executive interpretation with actionable policy implications for Ghana.';
        break;
    }

    setActiveQueryLabel(queryText);

    try {
      const response = await requestResearchIntelligence(
        action,
        {
          datasetName: selectedDataset.name,
          rowCount: selectedDataset.rowCount,
          columns: selectedDataset.columns,
          numericSummaries: selectedDataset.columns
            .filter((c) => c.type === 'numeric')
            .map((c) => ({
              col: c.name,
              mean: c.mean,
              median: c.median,
              min: c.min,
              max: c.max,
              stdDev: c.stdDev,
            })),
        },
        queryText
      );

      if (response.result) {
        setActiveInterpretation(response.result);
        onAddDatasetInterpretation(selectedDataset.id, queryText, response.result);
      }
    } catch (err) {
      console.error('Data analysis interpretation error:', err);
    } finally {
      setIsInterpreting(false);
    }
  };

  const handleRunCustomQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customQuestion.trim() || !selectedDataset) return;

    setIsInterpreting(true);
    setActiveQueryLabel(customQuestion);

    try {
      const response = await requestResearchIntelligence(
        'data-custom-query',
        {
          datasetName: selectedDataset.name,
          columns: selectedDataset.columns,
          sampleRows: selectedDataset.rawRows.slice(0, 5),
        },
        customQuestion
      );

      if (response.result) {
        setActiveInterpretation(response.result);
        onAddDatasetInterpretation(selectedDataset.id, customQuestion, response.result);
      }
    } catch (err) {
      console.error('Custom query error:', err);
    } finally {
      setIsInterpreting(false);
    }
  };

  // Extract a specific column statistic directly into the Evidence Matrix
  const handleExtractColumnStat = async (col: ColumnAnalysis) => {
    if (!selectedDataset) return;

    const valueStr = col.mean !== undefined ? `${col.mean}` : col.uniqueCount ? `${col.uniqueCount} distinct` : 'Observed';
    const finding = `Statistical parameter for "${col.name}" in dataset "${selectedDataset.name}" (N=${selectedDataset.rowCount} rows): ${
      col.mean !== undefined
        ? `Mean = ${col.mean}, Median = ${col.median}, Range = [${col.min} to ${col.max}], StdDev = ${col.stdDev}.`
        : `Categorical variable with ${col.uniqueCount} unique categories.`
    }`;

    const item = await onAddEvidenceItem({
      title: `Dataset Metric: ${col.name} (${selectedDataset.name})`,
      finding,
      indicator: col.name,
      value: col.mean !== undefined ? col.mean : undefined,
      unit: col.name.toLowerCase().includes('score') ? 'points' : col.name.toLowerCase().includes('ratio') ? 'pupils/teacher' : undefined,
      strategicPillar: 'Education',
      sourceType: 'Dataset',
      sourceId: selectedDataset.id,
      sourceTitle: selectedDataset.name,
      geographicScope: 'Western & Central Region circuits',
      populationScope: `${selectedDataset.rowCount} basic schools`,
      methodology: 'Quantitative survey microdata descriptive distribution.',
      limitations: 'Descriptive sample parameters.',
      citation: `EAI Data Archive: "${selectedDataset.name}", Column "${col.name}" (${new Date().getFullYear()}).`,
      evidenceStatus: 'Extracted',
    });

    setColumnExtractNotification(`Extracted "${col.name}" as Evidence Record (ID: ${item.id})`);
    setTimeout(() => setColumnExtractNotification(null), 3500);
  };

  const handleCompareFromMatrix = (items: EvidenceItem[]) => {
    setItemsToCompare(items);
    setActiveSubTab('cross-comparison');
  };

  const selectedCol = selectedDataset?.columns.find((c) => c.name === selectedColumnName);

  return (
    <div className="space-y-6 animate-in fade-in duration-300" id="data-analysis-workspace-view">
      {/* Subtab Navigation Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setActiveSubTab('evidence-matrix')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
              activeSubTab === 'evidence-matrix'
                ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Evidence Matrix & Provenance</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-200">
              {evidenceItems.length}
            </span>
          </button>

          <button
            onClick={() => setActiveSubTab('datasets-explorer')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
              activeSubTab === 'datasets-explorer'
                ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Quantitative Microdata Explorer</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200">
              {datasets.length}
            </span>
          </button>

          <button
            onClick={() => setActiveSubTab('contingency-crosstab')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
              activeSubTab === 'contingency-crosstab'
                ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Table className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <span>Contingency Cross-Tabulation</span>
          </button>

          <button
            onClick={() => setActiveSubTab('cross-comparison')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
              activeSubTab === 'cross-comparison'
                ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Scale className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Cross-Source Comparison</span>
          </button>
        </div>

        {/* Upload Button */}
        {activeSubTab === 'datasets-explorer' && (
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.tsv,.txt"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 shadow-xs"
            >
              <UploadCloud className="h-4 w-4" />
              Upload Microdata CSV
            </button>
          </div>
        )}
      </div>

      {/* SUBTAB 1: EVIDENCE MATRIX */}
      {activeSubTab === 'evidence-matrix' && (
        <EvidenceMatrix
          currentUser={currentUser}
          evidenceItems={evidenceItems}
          onAddEvidenceItem={onAddEvidenceItem}
          onUpdateEvidenceItem={onUpdateEvidenceItem}
          onVerifyEvidenceItem={onVerifyEvidenceItem}
          onDeleteEvidenceItem={onDeleteEvidenceItem}
          projects={projects}
          researchItems={researchItems}
          documents={documents}
          knowledgeItems={knowledgeItems}
          datasets={datasets}
          onCompareSelected={handleCompareFromMatrix}
          onInspectSource={onInspectSource}
        />
      )}

      {/* SUBTAB 2: CONTINGENCY CROSS-TABULATION */}
      {activeSubTab === 'contingency-crosstab' && (
        <ContingencyCrossTabulation
          currentUser={currentUser}
          datasets={datasets}
          selectedDatasetId={selectedDatasetId}
          onAddEvidenceItem={onAddEvidenceItem}
        />
      )}

      {/* SUBTAB 3: CROSS-SOURCE EVIDENCE COMPARISON */}
      {activeSubTab === 'cross-comparison' && (
        <CrossSourceEvidenceComparison
          currentUser={currentUser}
          evidenceItems={evidenceItems}
          initialSelectedItems={itemsToCompare}
          onInspectItem={(item) => {
            setActiveSubTab('evidence-matrix');
          }}
        />
      )}

      {/* SUBTAB 4: DATASETS & VARIABLE EXPLORER (Existing + enhanced with Evidence extraction) */}
      {activeSubTab === 'datasets-explorer' && (
        <div className="space-y-6">
          {datasets.length === 0 ? (
            <div className="p-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-center space-y-3">
              <FileSpreadsheet className="h-10 w-10 text-slate-400 mx-auto" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                No Quantitative Datasets Available
              </h3>
              <p className="text-xs text-slate-500 max-w-lg mx-auto leading-relaxed">
                No empirical survey or census microdata datasets are currently uploaded. You can ingest verified CSV datasets in Stage 1 (Data Hub), which will populate variables and column distributions here for evidence extraction.
              </p>
            </div>
          ) : (
            <>
              {columnExtractNotification && (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-xl flex items-center gap-2 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{columnExtractNotification}</span>
                </div>
              )}

          {/* Dataset Selector Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-emerald-600" />
              <div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  Active Dataset
                </span>
                <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {selectedDataset?.name || 'No dataset selected'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={selectedDatasetId}
                onChange={(e) => setSelectedDatasetId(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 font-medium"
              >
                {datasets.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.rowCount} rows)
                  </option>
                ))}
              </select>

              {currentUser.role === 'administrator' && selectedDataset && (
                <button
                  type="button"
                  onClick={() => onDeleteDataset(selectedDataset.id)}
                  className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30"
                  title="Delete Dataset"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Dataset Metrics Strip */}
          {selectedDataset && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                <span className="text-[11px] text-slate-500 font-medium">Rows / Observations</span>
                <p className="text-xl font-bold text-slate-900 dark:text-white font-mono mt-0.5">
                  {selectedDataset.rowCount.toLocaleString()}
                </p>
              </div>
              <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                <span className="text-[11px] text-slate-500 font-medium">Detected Columns</span>
                <p className="text-xl font-bold text-slate-900 dark:text-white font-mono mt-0.5">
                  {selectedDataset.columns.length}
                </p>
              </div>
              <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                <span className="text-[11px] text-slate-500 font-medium">Numeric Dimensions</span>
                <p className="text-xl font-bold text-slate-900 dark:text-white font-mono mt-0.5">
                  {selectedDataset.columns.filter((c) => c.type === 'numeric').length}
                </p>
              </div>
              <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
                <span className="text-[11px] text-slate-500 font-medium">Categorical Dimensions</span>
                <p className="text-xl font-bold text-slate-900 dark:text-white font-mono mt-0.5">
                  {selectedDataset.columns.filter((c) => c.type !== 'numeric').length}
                </p>
              </div>
            </div>
          )}

          {/* Two-Column Explorer & Interpretation */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Column Analysis & Extraction */}
            <div className="lg:col-span-6 space-y-4">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-emerald-600" />
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      Variable Analysis & Evidence Registry
                    </h3>
                  </div>
                  <span className="text-xs text-slate-500">
                    Select a variable to inspect or extract
                  </span>
                </div>

                <div className="space-y-3">
                  {selectedDataset?.columns.map((col) => {
                    const isSelected = col.name === selectedColumnName;
                    return (
                      <div
                        key={col.name}
                        onClick={() => setSelectedColumnName(col.name)}
                        className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20 shadow-xs'
                            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-slate-900 dark:text-white">
                                {col.name}
                              </span>
                              <span
                                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                  col.type === 'numeric'
                                    ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                                    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                }`}
                              >
                                {col.type}
                              </span>
                            </div>
                            <div className="text-xs text-slate-500 mt-1">
                              Missing: {col.missingCount} | Unique: {col.uniqueCount}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleExtractColumnStat(col);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-100 dark:bg-indigo-950/60 hover:bg-indigo-200 rounded-lg transition-colors"
                            title="Extract as traceable Evidence Record"
                          >
                            <Plus className="w-3 h-3" />
                            Extract as Evidence
                          </button>
                        </div>

                        {col.type === 'numeric' && col.mean !== undefined && (
                          <div className="grid grid-cols-4 gap-2 mt-3 pt-2.5 border-t border-slate-200/80 dark:border-slate-800 font-mono text-[11px]">
                            <div>
                              <span className="text-slate-400 block text-[10px]">MEAN</span>
                              <span className="font-bold text-slate-900 dark:text-white">{col.mean}</span>
                            </div>
                            <div>
                              <span className="text-slate-400 block text-[10px]">MEDIAN</span>
                              <span className="font-bold text-slate-900 dark:text-white">{col.median}</span>
                            </div>
                            <div>
                              <span className="text-slate-400 block text-[10px]">MIN-MAX</span>
                              <span className="font-bold text-slate-900 dark:text-white">{col.min} - {col.max}</span>
                            </div>
                            <div>
                              <span className="text-slate-400 block text-[10px]">STD DEV</span>
                              <span className="font-bold text-slate-900 dark:text-white">{col.stdDev}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: AI Inquiries & Preset Interpretation */}
            <div className="lg:col-span-6 space-y-4">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-amber-500" />
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      Grounded Statistical Interpretation
                    </h3>
                  </div>
                </div>

                {/* Preset Inquiries */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                    Institutional Presets:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      onClick={() => handleRunPreset('trends')}
                      disabled={isInterpreting}
                      className="text-left p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-indigo-400 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60"
                    >
                      1. What are the major empirical trends?
                    </button>
                    <button
                      onClick={() => handleRunPreset('relationships')}
                      disabled={isInterpreting}
                      className="text-left p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-indigo-400 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60"
                    >
                      2. Which variables appear correlated?
                    </button>
                    <button
                      onClick={() => handleRunPreset('summary')}
                      disabled={isInterpreting}
                      className="text-left p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-indigo-400 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60"
                    >
                      3. Summarize key descriptive findings
                    </button>
                    <button
                      onClick={() => handleRunPreset('executive')}
                      disabled={isInterpreting}
                      className="text-left p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-indigo-400 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60"
                    >
                      4. Executive policy interpretation
                    </button>
                  </div>
                </div>

                {/* Custom Question Form */}
                <form onSubmit={handleRunCustomQuery} className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Ask a Specific Microdata Question:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={customQuestion}
                      onChange={(e) => setCustomQuestion(e.target.value)}
                      placeholder="e.g. Does teacher pupil ratio correlate with pass rates?"
                      className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:border-indigo-500"
                    />
                    <button
                      type="submit"
                      disabled={isInterpreting || !customQuestion.trim()}
                      className="px-3.5 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 flex items-center gap-1 disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </form>

                {/* Interpretation Output */}
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      Statistical Output
                    </span>
                    {isInterpreting && (
                      <span className="text-[11px] text-indigo-600 flex items-center gap-1">
                        <RotateCw className="h-3 w-3 animate-spin" /> Evaluating microdata...
                      </span>
                    )}
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 max-h-80 overflow-y-auto text-xs leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap font-sans">
                    {activeInterpretation ||
                      'Select an inquiry preset above or ask a specific question to evaluate empirical distributions.'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
        </div>
      )}
    </div>
  );
};
