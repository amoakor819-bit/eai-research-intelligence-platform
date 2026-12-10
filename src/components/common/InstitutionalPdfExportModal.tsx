import React, { useState } from 'react';
import {
  FileText,
  Download,
  Mail,
  ShieldCheck,
  AlertTriangle,
  X,
  CheckCircle2,
  Eye,
  RefreshCw,
  Scale,
  Building2,
  FileCheck,
} from 'lucide-react';
import {
  InstitutionalPdfDocument,
  InstitutionalPdfType,
  StrategicPillar,
} from '../../types';
import { generateInstitutionalPdf } from '../../services/pdfGenerator';
import { sanitizeInstitutionalWriting } from '../../services/institutionalWritingService';

interface InstitutionalPdfExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialDocument: Partial<InstitutionalPdfDocument>;
  onSendViaEmail?: (pdfAttachment: { filename: string; content: string; docTitle: string }) => void;
}

export const InstitutionalPdfExportModal: React.FC<InstitutionalPdfExportModalProps> = ({
  isOpen,
  onClose,
  initialDocument,
  onSendViaEmail,
}) => {
  const [docType, setDocType] = useState<InstitutionalPdfType>(
    initialDocument.documentType || 'policy_brief'
  );
  const [title, setTitle] = useState(initialDocument.title || 'Institutional Policy & Evidence Memorandum');
  const [subtitle, setSubtitle] = useState(initialDocument.subtitle || '');
  const [author, setAuthor] = useState(initialDocument.author || 'Educate Africa Institute Research Directorate');
  const [responsibleUnit, setResponsibleUnit] = useState(
    initialDocument.responsibleUnit || 'Directorate of Policy, Education & Advocacy'
  );
  const [strategicPillar, setStrategicPillar] = useState<string>(
    initialDocument.strategicPillar || 'Policy Reform & Advocacy'
  );
  const [confidentiality, setConfidentiality] = useState<'Public' | 'Internal' | 'Confidential' | 'Strictly Confidential'>(
    initialDocument.confidentiality || 'Internal'
  );
  const [version, setVersion] = useState(initialDocument.version || '1.0');
  const [date, setDate] = useState(initialDocument.date || new Date().toISOString().split('T')[0]);
  const [summary, setSummary] = useState(
    initialDocument.summary ||
      'This memorandum provides evidence-informed institutional analysis formulated in accordance with EAI research standards.'
  );

  const [isGenerating, setIsGenerating] = useState(false);
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [generatedPdfData, setGeneratedPdfData] = useState<{ blob: Blob; dataUri: string; filename: string } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    setIsGenerating(true);
    setErrorMsg(null);
    try {
      const fullDoc: InstitutionalPdfDocument = {
        documentType: docType,
        title,
        subtitle: subtitle.trim() || undefined,
        author,
        responsibleUnit,
        strategicPillar,
        confidentiality,
        version,
        date,
        summary,
        sections: initialDocument.sections && initialDocument.sections.length > 0
          ? initialDocument.sections
          : [
              {
                heading: 'Context & Background Analysis',
                content:
                  'Institutional review of current statutory guidelines, regional field data, and governance frameworks.',
              },
              {
                heading: 'Empirical Evidence & Policy Findings',
                content:
                  'Systematic evaluation of indicators collected across public basic education circuits and local stakeholder audits.',
              },
              {
                heading: 'Strategic Recommendations & Policy Options',
                content:
                  'Priority administrative interventions recommended for statutory alignment and measurable social impact.',
              },
            ],
        keyMetrics: initialDocument.keyMetrics || [],
        references: initialDocument.references || [
          'Educate Africa Institute (EAI) Canonical Source Archive (2026). Institutional Research Registry.',
          'Ministry of Education (Ghana). National Educational Reform Framework & Statutory Allocations.',
        ],
        isVerified: initialDocument.isVerified || false,
      };

      const result = await generateInstitutionalPdf(fullDoc);
      setGeneratedPdfData(result);
      setPreviewUri(result.dataUri);
    } catch (err: any) {
      console.error('PDF Generation Error:', err);
      setErrorMsg(err.message || 'Failed to render PDF document.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!generatedPdfData) return;
    const url = URL.createObjectURL(generatedPdfData.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = generatedPdfData.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleHandoffToEmail = () => {
    if (!generatedPdfData || !onSendViaEmail) return;
    // Strip "data:application/pdf;filename=...;base64," prefix for clean raw base64
    const base64Content = generatedPdfData.dataUri.split(',')[1] || generatedPdfData.dataUri;
    onSendViaEmail({
      filename: generatedPdfData.filename,
      content: base64Content,
      docTitle: title,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#0F2137] text-white">
              <FileText className="h-5 w-5 text-[#D49A3D]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#D49A3D]">
                  Institutional Publication Studio
                </span>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                <span className="text-[10px] text-slate-500">PDF Standard 2.4</span>
              </div>
              <h2 className="text-base font-serif font-bold text-slate-900 dark:text-slate-100">
                Generate Institutional PDF Publication
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body: Split between Parameters and Live Preview */}
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Configuration form (6 cols) */}
          <div className="lg:col-span-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Publication Document Type
              </label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value as InstitutionalPdfType)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#D49A3D]"
              >
                <option value="policy_brief">Strategic Policy & Legislative Brief</option>
                <option value="research_report">Institutional Research Report</option>
                <option value="executive_briefing">Executive Intelligence Briefing</option>
                <option value="advocacy_memo">Policy Advocacy Memorandum</option>
                <option value="community_briefing">Civic & Community Evidence Briefing</option>
                <option value="data_summary">Statistical & Empirical Data Summary</option>
                <option value="meeting_report">Institutional Deliberation Report</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Document Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#D49A3D]"
                placeholder="Enter formal title..."
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Subtitle / Specific Focus (Optional)
              </label>
              <input
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#D49A3D]"
                placeholder="e.g. Analysis of capitation disbursement delays in rural districts"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Responsible Directorate
                </label>
                <input
                  type="text"
                  value={responsibleUnit}
                  onChange={(e) => setResponsibleUnit(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Access Classification
                </label>
                <select
                  value={confidentiality}
                  onChange={(e) => setConfidentiality(e.target.value as any)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  <option value="Public">Public (Open NGO Release)</option>
                  <option value="Internal">Internal (EAI Staff Only)</option>
                  <option value="Confidential">Confidential (Executive Review)</option>
                  <option value="Strictly Confidential">Strictly Confidential (Board / ED)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Executive Summary / Background Context
              </label>
              <textarea
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                rows={4}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-sans focus:outline-hidden focus:border-[#D49A3D]"
              />
            </div>

            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 flex items-start gap-2.5">
              <ShieldCheck className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
              <div className="text-[11px] text-amber-800 dark:text-amber-300 leading-relaxed">
                <strong>Anti-Fabrication Notice:</strong> Unverified records remain labeled as drafts. Citations and statistics adhere strictly to recorded evidence.
              </div>
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full py-2.5 px-4 rounded-xl bg-[#0F2137] hover:bg-[#1E293B] text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin text-[#D49A3D]" />
                  <span>Rendering Vector PDF...</span>
                </>
              ) : (
                <>
                  <FileCheck className="h-4 w-4 text-[#D49A3D]" />
                  <span>{previewUri ? 'Re-generate PDF Document' : 'Generate PDF Document'}</span>
                </>
              )}
            </button>
          </div>

          {/* Right: PDF Preview Pane (6 cols) */}
          <div className="lg:col-span-6 flex flex-col bg-slate-100 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 p-4 min-h-[360px]">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-3">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <Eye className="h-4 w-4 text-[#D49A3D]" />
                <span>Publication Preview</span>
              </span>
              {generatedPdfData && (
                <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Ready ({generatedPdfData.pageCount} pages)</span>
                </span>
              )}
            </div>

            {errorMsg && (
              <div className="p-3 mb-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {previewUri ? (
              <iframe
                src={previewUri}
                title="PDF Preview"
                className="w-full flex-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white"
              />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-400">
                <FileText className="h-12 w-12 text-slate-300 dark:text-slate-700 mb-3" />
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  No preview generated yet.
                </p>
                <p className="text-[11px] text-slate-400 mt-1 max-w-xs">
                  Click &quot;Generate PDF Document&quot; on the left to create and preview the high-fidelity EAI publication.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex items-center justify-between flex-wrap gap-3">
          <div className="text-[11px] text-slate-500">
            {generatedPdfData ? `Output: ${generatedPdfData.filename}` : 'Standard A4 Vector PDF generation'}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Close
            </button>

            {generatedPdfData && (
              <>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold flex items-center gap-2 hover:opacity-90"
                >
                  <Download className="h-4 w-4 text-[#D49A3D]" />
                  <span>Download PDF</span>
                </button>

                {onSendViaEmail && (
                  <button
                    type="button"
                    onClick={handleHandoffToEmail}
                    className="px-4 py-2 rounded-xl bg-[#D49A3D] text-[#0F2137] text-xs font-bold flex items-center gap-2 hover:bg-[#c48e35]"
                  >
                    <Mail className="h-4 w-4" />
                    <span>Attach & Compose Email</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
