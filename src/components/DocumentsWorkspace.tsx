import React, { useState, useRef } from 'react';
import { DocumentItem, UserProfile, ProjectItem } from '../types';
import { requestResearchIntelligence, AiResearchTaskType } from '../services/ai';
import {
  FileText,
  UploadCloud,
  Search,
  Filter,
  Plus,
  Trash2,
  Download,
  Sparkles,
  Bot,
  HelpCircle,
  AlertTriangle,
  CheckCircle2,
  Layers,
  ChevronRight,
  Eye,
  FileCheck,
  RotateCw,
  Send,
} from 'lucide-react';

interface DocumentsWorkspaceProps {
  currentUser: UserProfile;
  documents: DocumentItem[];
  projects: ProjectItem[];
  onAddDocument: (doc: Omit<DocumentItem, 'id' | 'dateAdded'>) => DocumentItem;
  onDeleteDocument: (id: string) => void;
  onUpdateDocument: (id: string, updates: Partial<DocumentItem>) => void;
  initialSelectedDocId?: string;
}

export const DocumentsWorkspace: React.FC<DocumentsWorkspaceProps> = ({
  currentUser,
  documents,
  projects,
  onAddDocument,
  onDeleteDocument,
  onUpdateDocument,
  initialSelectedDocId,
}) => {
  const [selectedDocId, setSelectedDocId] = useState<string | null>(
    initialSelectedDocId || (documents[0] ? documents[0].id : null)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [accessFilter, setAccessFilter] = useState<'All' | 'Public' | 'Internal' | 'Restricted'>('All');
  const [typeFilter, setTypeFilter] = useState<string>('All');

  // File upload state
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProject, setUploadProject] = useState(projects[0]?.name || 'General Institutional');
  const [uploadAccess, setUploadAccess] = useState<'Public' | 'Internal' | 'Restricted'>('Internal');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Document Analyst Tool states
  const [activeAnalysisMode, setActiveAnalysisMode] = useState<string>('summary');
  const [analysisResult, setAnalysisResult] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [qaQuestion, setQaQuestion] = useState('');
  const [comparisonTargetId, setComparisonTargetId] = useState<string>('');

  const selectedDoc = documents.find((d) => d.id === selectedDocId);

  // Filtered documents
  const filteredDocs = documents.filter((d) => {
    const matchesSearch =
      !searchQuery ||
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (d.summary && d.summary.toLowerCase().includes(searchQuery.toLowerCase())) ||
      d.owner.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesAccess = accessFilter === 'All' || d.accessLevel === accessFilter;
    const matchesType = typeFilter === 'All' || d.type === typeFilter;

    return matchesSearch && matchesAccess && matchesType;
  });

  const handleFileUpload = (file: File) => {
    const ext = file.name.split('.').pop()?.toUpperCase() || 'TXT';
    const type = ['PDF', 'DOCX', 'TXT', 'CSV', 'XLSX'].includes(ext)
      ? (ext as any)
      : 'TXT';

    const newDoc = onAddDocument({
      name: file.name,
      type,
      owner: currentUser.name,
      ownerId: currentUser.id,
      project: uploadProject,
      accessLevel: uploadAccess,
      size: `${(file.size / 1024).toFixed(1)} KB`,
      summary: `Uploaded document: ${file.name}. Processed for institutional intelligence workflows.`,
      textSnippet: `Content ingested from ${file.name}. Size: ${file.size} bytes.`,
    });

    setSelectedDocId(newDoc.id);
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  // 8 Specialized Document Actions
  const runDocumentAction = async (action: string) => {
    if (!selectedDoc) return;
    setIsAnalyzing(true);
    setActiveAnalysisMode(action);

    try {
      let taskAction: AiResearchTaskType = 'summarize';
      let contextData: any = {
        name: selectedDoc.name,
        type: selectedDoc.type,
        summary: selectedDoc.summary,
        textSnippet: selectedDoc.textSnippet,
        keyFindings: selectedDoc.keyFindings,
        recommendations: selectedDoc.recommendations,
      };
      let userQuery: string | undefined = undefined;

      switch (action) {
        case 'summarize':
          taskAction = 'summarize';
          break;
        case 'findings':
          taskAction = 'extract-findings';
          break;
        case 'questions':
          taskAction = 'identify-questions';
          break;
        case 'recommendations':
          taskAction = 'extract-recommendations';
          break;
        case 'themes':
          taskAction = 'find-themes';
          break;
        case 'briefing':
          taskAction = 'generate-briefing';
          break;
        case 'compare':
          taskAction = 'compare-documents';
          const targetDoc = documents.find((d) => d.id === comparisonTargetId);
          contextData.comparisonTarget = targetDoc
            ? { name: targetDoc.name, summary: targetDoc.summary }
            : null;
          break;
        case 'qa':
          taskAction = 'document-qa';
          userQuery = qaQuestion;
          break;
      }

      const response = await requestResearchIntelligence(
        taskAction,
        contextData,
        userQuery
      );

      if (response.result) {
        setAnalysisResult(response.result);
      }
    } catch (err) {
      console.error('Document analysis error:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300" id="documents-workspace-view">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#D49A3D]">
              Institutional Document Library
            </span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="text-xs text-slate-500">Grounded Intelligence Ingestion</span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#0F2137] dark:text-slate-100">
            Document Repository & Analyst
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Store, audit, and extract verified findings from statutory policies, field datasets, and manuscripts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="px-4 py-2 rounded-xl bg-[#0F2137] hover:bg-[#1E293B] text-white text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5 self-start sm:self-auto"
        >
          <UploadCloud className="h-4 w-4 text-[#D49A3D]" />
          <span>Upload Document</span>
        </button>
      </div>

      {/* Upload Drag-and-Drop Area */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleFileDrop}
        className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all ${
          isDragging
            ? 'border-[#D49A3D] bg-amber-50/50 dark:bg-amber-950/20'
            : 'border-slate-300 dark:border-slate-700/80 bg-white dark:bg-slate-900/60'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt,.csv,.xlsx"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleFileUpload(e.target.files[0]);
            }
          }}
        />

        <UploadCloud className="h-8 w-8 text-slate-400 mx-auto mb-2" />
        <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
          Drag & drop your files here, or{' '}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="text-[#0F2137] dark:text-[#D49A3D] underline"
          >
            browse your computer
          </button>
        </p>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
          Supports institutional formats: <span className="font-mono">PDF, DOCX, TXT, CSV, XLSX</span>
        </p>

        {/* Upload Metadata Settings */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500">Project:</span>
            <select
              value={uploadProject}
              onChange={(e) => setUploadProject(e.target.value)}
              className="px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] text-slate-900 dark:text-slate-100"
            >
              <option value="General Institutional">General Institutional</option>
              {projects.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-500">Access Level:</span>
            <select
              value={uploadAccess}
              onChange={(e) => setUploadAccess(e.target.value as any)}
              className="px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] text-slate-900 dark:text-slate-100"
            >
              <option value="Internal">Internal (Institute Staff)</option>
              <option value="Public">Public (Open Institutional)</option>
              <option value="Restricted">Restricted (Directorate / IRB)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Two-Column Documents Table & Document Analyst Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 6 Columns: Document Repository Table */}
        <div className="lg:col-span-6 space-y-4">
          {/* Search & Filter Bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by document name or content..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={accessFilter}
                onChange={(e) => setAccessFilter(e.target.value as any)}
                className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px] text-slate-700 dark:text-slate-300"
              >
                <option value="All">All Access</option>
                <option value="Public">Public</option>
                <option value="Internal">Internal</option>
                <option value="Restricted">Restricted</option>
              </select>

              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px] text-slate-700 dark:text-slate-300"
              >
                <option value="All">All Types</option>
                <option value="PDF">PDF</option>
                <option value="DOCX">DOCX</option>
                <option value="CSV">CSV</option>
                <option value="TXT">TXT</option>
              </select>
            </div>
          </div>

          {/* Document Table / List */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden shadow-2xs">
            {filteredDocs.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                Upload your first document to begin building the knowledge centre.
              </div>
            ) : (
              filteredDocs.map((doc) => {
                const isSelected = doc.id === selectedDocId;
                return (
                  <div
                    key={doc.id}
                    onClick={() => setSelectedDocId(doc.id)}
                    className={`p-3.5 cursor-pointer transition-colors flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-amber-50/60 dark:bg-slate-800 border-l-4 border-l-[#D49A3D]'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center gap-3 truncate">
                      <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-[#0F2137] dark:text-[#D49A3D] font-mono text-xs font-bold shrink-0">
                        {doc.type}
                      </div>
                      <div className="truncate">
                        <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                          {doc.name}
                        </p>
                        <p className="text-[10px] text-slate-400 truncate mt-0.5">
                          Added: {doc.dateAdded} • Owner: {doc.owner} • {doc.size || 'N/A'}
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                          Project: {doc.project}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded font-medium border ${
                          doc.accessLevel === 'Public'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900'
                            : doc.accessLevel === 'Restricted'
                            ? 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900'
                            : 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                        }`}
                      >
                        {doc.accessLevel}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right 6 Columns: Document Analyst Intelligence Panel */}
        <div className="lg:col-span-6 space-y-4">
          {selectedDoc ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs space-y-5">
              {/* Selected Document Meta Header */}
              <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                        {selectedDoc.type}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Access: {selectedDoc.accessLevel}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                      {selectedDoc.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Uploaded by {selectedDoc.owner} on {selectedDoc.dateAdded}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteDocument(selectedDoc.id)}
                    title="Delete document"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* 8 Specialized Document Actions Grid */}
              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-slate-100 mb-2 flex items-center gap-1.5">
                  <Bot className="h-4 w-4 text-[#D49A3D]" />
                  <span>Document Analyst: 8 Specialized Actions</span>
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => runDocumentAction('summarize')}
                    disabled={isAnalyzing}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#D49A3D] text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    1. Summarize
                  </button>
                  <button
                    type="button"
                    onClick={() => runDocumentAction('findings')}
                    disabled={isAnalyzing}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#D49A3D] text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    2. Key Findings
                  </button>
                  <button
                    type="button"
                    onClick={() => runDocumentAction('questions')}
                    disabled={isAnalyzing}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#D49A3D] text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    3. Research Qs
                  </button>
                  <button
                    type="button"
                    onClick={() => runDocumentAction('recommendations')}
                    disabled={isAnalyzing}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#D49A3D] text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    4. Recommendations
                  </button>
                  <button
                    type="button"
                    onClick={() => runDocumentAction('themes')}
                    disabled={isAnalyzing}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#D49A3D] text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    5. Find Themes
                  </button>
                  <button
                    type="button"
                    onClick={() => runDocumentAction('briefing')}
                    disabled={isAnalyzing}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#D49A3D] text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    6. Executive Briefing
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!comparisonTargetId && documents.length > 1) {
                        const other = documents.find((d) => d.id !== selectedDoc.id);
                        if (other) setComparisonTargetId(other.id);
                      }
                      runDocumentAction('compare');
                    }}
                    disabled={isAnalyzing}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#D49A3D] text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    7. Compare Docs
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!qaQuestion) setQaQuestion('What are the key policy recommendations in this document?');
                      runDocumentAction('qa');
                    }}
                    disabled={isAnalyzing}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-[#D49A3D] text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    8. Document Q&A
                  </button>
                </div>
              </div>

              {/* Compare Selector if in compare mode */}
              {activeAnalysisMode === 'compare' && (
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg space-y-2">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Select Comparison Target Document:
                  </label>
                  <select
                    value={comparisonTargetId}
                    onChange={(e) => setComparisonTargetId(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs"
                  >
                    {documents
                      .filter((d) => d.id !== selectedDoc.id)
                      .map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.type})
                        </option>
                      ))}
                  </select>
                </div>
              )}

              {/* Document Q&A Input Bar */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Ask a Question About this Document:
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={qaQuestion}
                    onChange={(e) => setQaQuestion(e.target.value)}
                    placeholder="e.g. Does this document mention teacher capitation grants?"
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:border-[#D49A3D]"
                  />
                  <button
                    type="button"
                    onClick={() => runDocumentAction('qa')}
                    disabled={isAnalyzing || !qaQuestion.trim()}
                    className="px-3 py-2 rounded-lg bg-[#0F2137] text-white text-xs font-semibold hover:bg-[#1E293B] flex items-center gap-1 disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Query</span>
                  </button>
                </div>
                <p className="text-[10px] text-slate-400">
                  Grounded response rule: If the document does not contain enough information, the
                  analyst will state this clearly.
                </p>
              </div>

              {/* Analysis Result Display */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                    Analyst Output ({activeAnalysisMode})
                  </span>
                  {isAnalyzing && (
                    <span className="text-[11px] text-[#D49A3D] flex items-center gap-1">
                      <RotateCw className="h-3 w-3 animate-spin" /> Ingesting & Analyzing...
                    </span>
                  )}
                </div>

                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 max-h-72 overflow-y-auto text-xs sm:text-sm font-serif leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                  {analysisResult ||
                    selectedDoc.summary ||
                    'Select an action above to execute structured document intelligence.'}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center text-xs text-slate-500">
              Select a document from the left to view metadata and trigger the 8 analyst actions.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
