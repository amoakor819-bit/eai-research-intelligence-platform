import React, { useState, useMemo } from 'react';
import { EvidenceItem, EvidenceComparisonSynthesis, UserProfile } from '../types';
import { requestResearchIntelligence } from '../services/ai';
import {
  ArrowUpDown,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Layers,
  MapPin,
  Users,
  ShieldCheck,
  Scale,
  FileSpreadsheet,
  BookOpen,
  RotateCw,
  Info,
  ExternalLink,
} from 'lucide-react';

interface CrossSourceEvidenceComparisonProps {
  currentUser: UserProfile;
  evidenceItems: EvidenceItem[];
  initialSelectedItems?: EvidenceItem[];
  onInspectItem?: (item: EvidenceItem) => void;
}

export const CrossSourceEvidenceComparison: React.FC<CrossSourceEvidenceComparisonProps> = ({
  currentUser,
  evidenceItems,
  initialSelectedItems = [],
  onInspectItem,
}) => {
  // Selected IDs for comparison
  const [selectedIds, setSelectedIds] = useState<string[]>(() => {
    if (initialSelectedItems.length >= 2) {
      return initialSelectedItems.map((i) => i.id);
    }
    return evidenceItems.slice(0, 3).map((i) => i.id);
  });

  const [isAiComparing, setIsAiComparing] = useState(false);
  const [aiComparisonResult, setAiComparisonResult] = useState<string>('');

  const selectedItems = useMemo(() => {
    return evidenceItems.filter((e) => selectedIds.includes(e.id));
  }, [evidenceItems, selectedIds]);

  const handleToggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      if (selectedIds.length <= 2) {
        // keep at least 2 if possible
        setSelectedIds(selectedIds.filter((x) => x !== id));
      } else {
        setSelectedIds(selectedIds.filter((x) => x !== id));
      }
    } else {
      if (selectedIds.length >= 5) {
        return; // max 5
      }
      setSelectedIds([...selectedIds, id]);
    }
  };

  // Comparability Check Logic
  const comparabilityAnalysis = useMemo(() => {
    if (selectedItems.length < 2) return null;

    const units = Array.from(new Set(selectedItems.map((i) => i.unit || 'qualitative')));
    const indicators = Array.from(new Set(selectedItems.map((i) => i.indicator || 'unspecified')));
    const pillars = Array.from(new Set(selectedItems.map((i) => i.strategicPillar)));
    const geos = Array.from(new Set(selectedItems.map((i) => i.geographicScope || 'national')));

    const hasDifferentUnits = units.length > 1;
    const hasDifferentIndicators = indicators.length > 1;
    const samePillar = pillars.length === 1;

    return {
      units,
      indicators,
      pillars,
      geos,
      hasDifferentUnits,
      hasDifferentIndicators,
      samePillar,
      warning: hasDifferentUnits
        ? `Units differ (${units.join(' vs ')}). These values cannot be summed or directly compared as a single numerical index without statistical standardization.`
        : null,
    };
  }, [selectedItems]);

  const handleRunAiComparison = async () => {
    if (selectedItems.length < 2) return;
    setIsAiComparing(true);
    setAiComparisonResult('');

    try {
      const resp = await requestResearchIntelligence(
        'evidence-compare',
        {
          evidenceItems: selectedItems,
          comparability: comparabilityAnalysis,
        },
        'Generate structured cross-source comparative analysis across agreement, divergence, population scope, and measurement comparability.'
      );
      setAiComparisonResult(resp.result);
    } catch (err: any) {
      setAiComparisonResult(`Error running AI comparative analysis: ${err.message}`);
    } finally {
      setIsAiComparing(false);
    }
  };

  return (
    <div className="space-y-6" id="cross-source-evidence-comparison">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                Cross-Source Intelligence
              </span>
              <span className="text-xs text-slate-500">Side-by-Side Empirical Synthesis</span>
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">
              Cross-Source Evidence Comparison & Synthesis
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
              Evaluate empirical convergence and methodological divergence across distinct datasets, research dossiers, and institutional records without artificial homogenization.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRunAiComparison}
              disabled={selectedItems.length < 2 || isAiComparing}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-lg shadow-sm transition-colors"
            >
              {isAiComparing ? (
                <RotateCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              {isAiComparing ? 'Synthesizing...' : 'AI Comparative Synthesis'}
            </button>
          </div>
        </div>

        {/* Item Selection Selector */}
        <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center justify-between">
            <span>Select Records to Compare (2 to 5 items):</span>
            <span className="text-slate-400 font-normal">
              {selectedIds.length} of 5 selected
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {evidenceItems.map((item) => {
              const isSelected = selectedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  onClick={() => handleToggleSelect(item.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all text-left max-w-xs truncate ${
                    isSelected
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-700 text-indigo-900 dark:text-indigo-200 shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                  }`}
                  title={`${item.title} (${item.sourceType})`}
                >
                  <span className="font-semibold mr-1">[{item.sourceType.split(' ')[0]}]</span>
                  {item.title}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Measurement Comparability Warning */}
      {comparabilityAnalysis?.warning && (
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 rounded-xl p-4 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold block text-sm">Methodological Measurement Boundary</span>
            <p className="mt-0.5 leading-relaxed">{comparabilityAnalysis.warning}</p>
            <p className="mt-1 text-[11px] text-amber-800/80 dark:text-amber-300/80 font-mono">
              Observed measurement units: {comparabilityAnalysis.units.join(', ')}
            </p>
          </div>
        </div>
      )}

      {/* Side-by-Side Comparison Matrix */}
      {selectedItems.length >= 2 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Scale className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Side-by-Side Multi-Dimensional Matrix
            </h4>
            <span className="text-xs text-slate-500 font-mono">
              Comparing {selectedItems.length} Evidence Records
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100/70 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700">
                  <th className="p-3 w-40 font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-[11px]">
                    Dimension
                  </th>
                  {selectedItems.map((item) => (
                    <th key={item.id} className="p-3 min-w-[220px] max-w-[280px]">
                      <div className="font-bold text-slate-900 dark:text-white text-sm">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 font-normal">
                        ID: <code className="font-mono">{item.id}</code>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {/* Source Type & Reference */}
                <tr>
                  <td className="p-3 font-semibold text-slate-700 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-800/30">
                    Source Provenance
                  </td>
                  {selectedItems.map((item) => (
                    <td key={item.id} className="p-3">
                      <span className="inline-block font-semibold text-slate-900 dark:text-white">
                        {item.sourceType}
                      </span>
                      <div className="text-slate-600 dark:text-slate-400 mt-0.5 font-medium">
                        "{item.sourceTitle}"
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                        Ref: {item.sourceId}
                      </div>
                    </td>
                  ))}
                </tr>

                {/* Empirical Finding */}
                <tr>
                  <td className="p-3 font-semibold text-slate-700 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-800/30">
                    Documented Finding
                  </td>
                  {selectedItems.map((item) => (
                    <td key={item.id} className="p-3">
                      <div className="p-2.5 bg-slate-50 dark:bg-slate-800/70 rounded border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
                        {item.finding}
                      </div>
                    </td>
                  ))}
                </tr>

                {/* Indicator & Metric */}
                <tr>
                  <td className="p-3 font-semibold text-slate-700 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-800/30">
                    Measured Indicator
                  </td>
                  {selectedItems.map((item) => (
                    <td key={item.id} className="p-3">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {item.indicator || 'Descriptive Finding'}
                      </div>
                      {item.value !== undefined && (
                        <div className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 rounded font-mono font-bold border border-indigo-200 dark:border-indigo-800">
                          {item.value} {item.unit || ''}
                        </div>
                      )}
                    </td>
                  ))}
                </tr>

                {/* Canonical Strategic Pillar */}
                <tr>
                  <td className="p-3 font-semibold text-slate-700 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-800/30">
                    Strategic Pillar
                  </td>
                  {selectedItems.map((item) => (
                    <td key={item.id} className="p-3">
                      <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded font-medium border border-slate-200 dark:border-slate-700">
                        {item.strategicPillar}
                      </span>
                    </td>
                  ))}
                </tr>

                {/* Geographic Scope */}
                <tr>
                  <td className="p-3 font-semibold text-slate-700 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-800/30">
                    Geographic Scope
                  </td>
                  {selectedItems.map((item) => (
                    <td key={item.id} className="p-3 text-slate-700 dark:text-slate-300">
                      <div className="flex items-center gap-1 font-medium">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {item.geographicScope || 'Ghana (National)'}
                      </div>
                    </td>
                  ))}
                </tr>

                {/* Target Population */}
                <tr>
                  <td className="p-3 font-semibold text-slate-700 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-800/30">
                    Population / Sample Scope
                  </td>
                  {selectedItems.map((item) => (
                    <td key={item.id} className="p-3 text-slate-700 dark:text-slate-300">
                      <div className="flex items-center gap-1 font-medium">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        {item.populationScope || 'Unspecified Cohort'}
                      </div>
                    </td>
                  ))}
                </tr>

                {/* Methodology */}
                <tr>
                  <td className="p-3 font-semibold text-slate-700 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-800/30">
                    Methodology
                  </td>
                  {selectedItems.map((item) => (
                    <td key={item.id} className="p-3 text-slate-700 dark:text-slate-300">
                      {item.methodology || 'Documented Analysis'}
                    </td>
                  ))}
                </tr>

                {/* Stated Limitations */}
                <tr>
                  <td className="p-3 font-semibold text-slate-700 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-800/30">
                    Stated Limitations
                  </td>
                  {selectedItems.map((item) => (
                    <td key={item.id} className="p-3 text-slate-500 italic">
                      {item.limitations || 'No specific limitations noted.'}
                    </td>
                  ))}
                </tr>

                {/* Certification Status */}
                <tr>
                  <td className="p-3 font-semibold text-slate-700 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-800/30">
                    Certification Status
                  </td>
                  {selectedItems.map((item) => (
                    <td key={item.id} className="p-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
                        item.evidenceStatus === 'Verified'
                          ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                          : item.evidenceStatus === 'Extracted'
                          ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-300 dark:border-blue-800'
                          : item.evidenceStatus === 'Superseded'
                          ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 line-through'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700'
                      }`}>
                        <ShieldCheck className="w-3 h-3" />
                        {item.evidenceStatus}
                      </span>
                      {item.verifiedBy && (
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          Certified by {item.verifiedBy}
                        </div>
                      )}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-500">
          <Layers className="w-8 h-8 text-slate-400 mx-auto mb-2 opacity-50" />
          <p className="font-semibold text-slate-700 dark:text-slate-300">Select at least 2 evidence records to compare.</p>
          <p className="text-xs text-slate-400 mt-1">Use the pills above to add records to the comparative matrix.</p>
        </div>
      )}

      {/* AI Comparative Synthesis Display */}
      {aiComparisonResult && (
        <div className="bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-900/60 rounded-xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                Grounded Comparative Intelligence Synthesis
              </h4>
            </div>
            <span className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold bg-indigo-50 dark:bg-indigo-950/50 px-2 py-0.5 rounded border border-indigo-200 dark:border-indigo-800">
              Grounded Output
            </span>
          </div>

          <div className="prose dark:prose-invert max-w-none text-xs font-sans leading-relaxed whitespace-pre-wrap">
            {aiComparisonResult}
          </div>
        </div>
      )}
    </div>
  );
};
