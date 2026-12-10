import React, { useState, useMemo } from 'react';
import { DatasetItem, EvidenceItem, UserProfile } from '../types';
import { computeCrossTabulation } from '../services/dataAnalysis';
import { requestResearchIntelligence } from '../services/ai';
import {
  Table,
  Sparkles,
  RotateCw,
  Plus,
  AlertCircle,
  FileSpreadsheet,
  CheckCircle2,
  HelpCircle,
  BarChart2,
} from 'lucide-react';

interface ContingencyCrossTabulationProps {
  currentUser: UserProfile;
  datasets: DatasetItem[];
  selectedDatasetId?: string;
  onAddEvidenceItem: (item: Omit<EvidenceItem, 'id' | 'createdAt' | 'updatedAt'>) => Promise<EvidenceItem>;
}

export const ContingencyCrossTabulation: React.FC<ContingencyCrossTabulationProps> = ({
  currentUser,
  datasets,
  selectedDatasetId: initialDatasetId,
  onAddEvidenceItem,
}) => {
  const [selectedDatasetId, setSelectedDatasetId] = useState<string>(
    initialDatasetId || (datasets[0] ? datasets[0].id : '')
  );

  const activeDataset = useMemo(() => {
    return datasets.find((d) => d.id === selectedDatasetId) || datasets[0];
  }, [datasets, selectedDatasetId]);

  // Extract categorical columns suitable for cross-tabulation
  const eligibleColumns = useMemo(() => {
    if (!activeDataset) return [];
    return activeDataset.columns.filter((c) => {
      // Exclude high-cardinality continuous numeric fields or free-text IDs
      if (c.type === 'text') return true;
      if (c.type === 'boolean') return true;
      if (c.type === 'numeric' && (c.uniqueCount || 0) <= 10) return true;
      return false;
    });
  }, [activeDataset]);

  const [rowVar, setRowVar] = useState<string>('');
  const [colVar, setColVar] = useState<string>('');
  const [viewMode, setViewMode] = useState<'counts' | 'rowPercent' | 'colPercent'>('counts');

  // AI Insight
  const [aiLoading, setAiLoading] = useState(false);
  const [aiInsight, setAiInsight] = useState<string>('');
  const [extractedSuccess, setExtractedSuccess] = useState<string | null>(null);

  // Set default variables
  React.useEffect(() => {
    if (eligibleColumns.length >= 2) {
      setRowVar(eligibleColumns[0].name);
      setColVar(eligibleColumns[1].name);
    } else if (eligibleColumns.length === 1) {
      setRowVar(eligibleColumns[0].name);
      setColVar(eligibleColumns[0].name);
    }
  }, [activeDataset, eligibleColumns]);

  // Compute Cross-Tabulation
  const crossTabResult = useMemo(() => {
    if (!activeDataset || !rowVar || !colVar) return null;
    return computeCrossTabulation(activeDataset, rowVar, colVar);
  }, [activeDataset, rowVar, colVar]);

  const handleRunAiInsight = async () => {
    if (!activeDataset || !crossTabResult) return;
    setAiLoading(true);
    setAiInsight('');

    try {
      const resp = await requestResearchIntelligence(
        'dataset-crosstab-insight',
        {
          datasetName: activeDataset.name,
          rowField: rowVar,
          colField: colVar,
          grandTotal: crossTabResult.grandTotal,
          crossTabTable: crossTabResult,
        },
        `Interpret bivariate contingency distribution for ${rowVar} by ${colVar}.`
      );
      setAiInsight(resp.result);
    } catch (err: any) {
      setAiInsight(`Error calculating bivariate insight: ${err.message}`);
    } finally {
      setAiLoading(false);
    }
  };

  const handleExtractAsEvidence = async () => {
    if (!activeDataset || !crossTabResult) return;

    // Find the cell with highest frequency
    let maxCell = { row: '', col: '', count: 0 };
    crossTabResult.rowCategories.forEach((r) => {
      crossTabResult.colCategories.forEach((c) => {
        const count = crossTabResult.matrix[r]?.[c] || 0;
        if (count > maxCell.count) {
          maxCell = { row: r, col: c, count };
        }
      });
    });

    const findingText = `Bivariate distribution across ${activeDataset.name} (N=${crossTabResult.grandTotal}) reveals modal intersection between "${rowVar}: ${maxCell.row}" and "${colVar}: ${maxCell.col}" (n=${maxCell.count}, ${crossTabResult.grandTotal > 0 ? ((maxCell.count / crossTabResult.grandTotal) * 100).toFixed(1) : '0.0'}% of sampled basic schools).`;

    const item = await onAddEvidenceItem({
      title: `Contingency Finding: ${rowVar} × ${colVar}`,
      finding: findingText,
      indicator: `Bivariate Distribution (${rowVar} vs ${colVar})`,
      value: maxCell.count,
      unit: 'observations',
      strategicPillar: 'Education',
      sourceType: 'Dataset',
      sourceId: activeDataset.id,
      sourceTitle: activeDataset.name,
      geographicScope: 'Western & Central Region circuits',
      populationScope: `${crossTabResult.grandTotal} basic schools`,
      methodology: `Quantitative contingency cross-tabulation of microdata fields '${rowVar}' and '${colVar}'.`,
      limitations: 'Descriptive bivariate correlation; requires controlled regression for causal inference.',
      citation: `EAI Data Archive: "${activeDataset.name}", Cross-Tabulation Matrix (${new Date().getFullYear()}).`,
      evidenceStatus: 'Extracted',
    });

    setExtractedSuccess(`Extracted as Evidence Record: "${item.title}"`);
    setTimeout(() => setExtractedSuccess(null), 4000);
  };

  if (datasets.length === 0 || !activeDataset) {
    return (
      <div className="p-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-center space-y-3" id="contingency-cross-tabulation">
        <Table className="h-10 w-10 text-slate-400 mx-auto" />
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">No Datasets Available for Cross-Tabulation</h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
          Cross-tabulation calculates joint frequency distributions across discrete educational dimensions. Ingest a verified CSV dataset in Stage 1 (Data Hub) to activate two-way contingency analysis.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6" id="contingency-cross-tabulation">
      {/* Header & Dataset Picker */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                Bivariate Analysis
              </span>
              <span className="text-xs text-slate-500">Contingency Cross-Tabulation</span>
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              Two-Way Contingency Cross-Tabulation
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
              Compute joint frequency distributions across discrete educational dimensions with row and column proportions. Never computes cross-tabulations on continuous numeric metrics.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedDatasetId}
              onChange={(e) => setSelectedDatasetId(e.target.value)}
              className="px-3 py-2 text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
            >
              {datasets.map((d) => (
                <option key={d.id} value={d.id}>
                  Dataset: {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Dimension Selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
              Row Variable (Dimension A)
            </label>
            <select
              value={rowVar}
              onChange={(e) => setRowVar(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-medium"
            >
              {eligibleColumns.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name} ({c.type})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
              Column Variable (Dimension B)
            </label>
            <select
              value={colVar}
              onChange={(e) => setColVar(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-medium"
            >
              {eligibleColumns.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name} ({c.type})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
              Display Metrics
            </label>
            <div className="flex rounded-lg border border-slate-300 dark:border-slate-700 overflow-hidden text-xs">
              <button
                type="button"
                onClick={() => setViewMode('counts')}
                className={`flex-1 py-2 font-medium transition-colors ${
                  viewMode === 'counts'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                }`}
              >
                Frequencies
              </button>
              <button
                type="button"
                onClick={() => setViewMode('rowPercent')}
                className={`flex-1 py-2 font-medium transition-colors ${
                  viewMode === 'rowPercent'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                }`}
              >
                Row %
              </button>
              <button
                type="button"
                onClick={() => setViewMode('colPercent')}
                className={`flex-1 py-2 font-medium transition-colors ${
                  viewMode === 'colPercent'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                }`}
              >
                Col %
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Success Notification */}
      {extractedSuccess && (
        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-xl p-3.5 flex items-center gap-2 text-xs font-semibold text-emerald-800 dark:text-emerald-200 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{extractedSuccess}</span>
        </div>
      )}

      {/* Cross-Tabulation Matrix Table */}
      {crossTabResult && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Table className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{rowVar}</span>
                <span className="text-slate-400 font-normal">by</span>
                <span>{colVar}</span>
              </h4>
              <span className="text-xs text-slate-500">
                Sample Size N = {crossTabResult.grandTotal} observations
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleRunAiInsight}
                disabled={aiLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 rounded-lg border border-indigo-200 dark:border-indigo-800 transition-colors"
              >
                {aiLoading ? <RotateCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                Interpret Bivariate Distribution
              </button>

              <button
                onClick={handleExtractAsEvidence}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Extract as Evidence Record
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100/70 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700">
                  <th className="p-3 font-bold text-slate-700 dark:text-slate-300 border-r border-slate-200 dark:border-slate-700">
                    {rowVar} \ {colVar}
                  </th>
                  {crossTabResult.colCategories.map((colCat) => (
                    <th key={colCat} className="p-3 text-center font-bold text-slate-800 dark:text-slate-200 min-w-[100px]">
                      {colCat}
                    </th>
                  ))}
                  <th className="p-3 text-center font-bold text-slate-900 dark:text-white bg-slate-200/50 dark:bg-slate-800 border-l border-slate-200 dark:border-slate-700">
                    Row Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {crossTabResult.rowCategories.map((rowCat) => {
                  const rTotal = crossTabResult.rowTotals[rowCat] || 0;
                  return (
                    <tr key={rowCat} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                      <td className="p-3 font-semibold text-slate-800 dark:text-slate-200 border-r border-slate-200 dark:border-slate-700 bg-slate-50/40 dark:bg-slate-800/20">
                        {rowCat}
                      </td>
                      {crossTabResult.colCategories.map((colCat) => {
                        const count = crossTabResult.matrix[rowCat]?.[colCat] || 0;
                        const cTotal = crossTabResult.colTotals[colCat] || 0;
                        const rowPct = rTotal > 0 ? ((count / rTotal) * 100).toFixed(1) : '0.0';
                        const colPct = cTotal > 0 ? ((count / cTotal) * 100).toFixed(1) : '0.0';

                        return (
                          <td key={colCat} className="p-3 text-center font-mono">
                            {viewMode === 'counts' && (
                              <span className="font-bold text-slate-900 dark:text-white text-sm">
                                {count}
                              </span>
                            )}
                            {viewMode === 'rowPercent' && (
                              <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                                {rowPct}%
                              </span>
                            )}
                            {viewMode === 'colPercent' && (
                              <span className="text-blue-700 dark:text-blue-400 font-semibold">
                                {colPct}%
                              </span>
                            )}
                          </td>
                        );
                      })}
                      {/* Row Total */}
                      <td className="p-3 text-center font-mono font-bold text-slate-900 dark:text-white bg-slate-50/60 dark:bg-slate-800/40 border-l border-slate-200 dark:border-slate-700">
                        {viewMode === 'counts' && rTotal}
                        {viewMode === 'rowPercent' && '100.0%'}
                        {viewMode === 'colPercent' && (crossTabResult.grandTotal > 0 ? `${((rTotal / crossTabResult.grandTotal) * 100).toFixed(1)}%` : '0.0%')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="bg-slate-100/70 dark:bg-slate-800/80 border-t-2 border-slate-300 dark:border-slate-700 font-bold">
                  <td className="p-3 text-slate-900 dark:text-white border-r border-slate-200 dark:border-slate-700">
                    Column Total
                  </td>
                  {crossTabResult.colCategories.map((colCat) => {
                    const cTotal = crossTabResult.colTotals[colCat] || 0;
                    return (
                      <td key={colCat} className="p-3 text-center font-mono text-slate-900 dark:text-white">
                        {viewMode === 'counts' && cTotal}
                        {viewMode === 'rowPercent' && (crossTabResult.grandTotal > 0 ? `${((cTotal / crossTabResult.grandTotal) * 100).toFixed(1)}%` : '0.0%')}
                        {viewMode === 'colPercent' && '100.0%'}
                      </td>
                    );
                  })}
                  <td className="p-3 text-center font-mono text-sm text-indigo-700 dark:text-indigo-300 bg-slate-200/60 dark:bg-slate-800 border-l border-slate-200 dark:border-slate-700">
                    N = {crossTabResult.grandTotal}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* AI Bivariate Insight Box */}
      {aiInsight && (
        <div className="bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/60 rounded-xl p-6 shadow-sm space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
            <Sparkles className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Bivariate Contingency Statistical Insight
            </h4>
          </div>
          <div className="prose dark:prose-invert max-w-none text-xs leading-relaxed whitespace-pre-wrap">
            {aiInsight}
          </div>
        </div>
      )}
    </div>
  );
};
