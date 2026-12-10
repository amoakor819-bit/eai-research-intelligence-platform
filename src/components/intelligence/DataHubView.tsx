import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Database,
  UploadCloud,
  FileSpreadsheet,
  FileText,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Layers,
  HardDrive,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Tag,
  AlertCircle,
  FileUp,
} from 'lucide-react';
import { STRATEGIC_PILLARS, StrategicPillar } from '../../data/strategicPillars';
import { useEAIStore } from '../../services/store';
import { parseCSVToDataset } from '../../services/dataAnalysis';

interface CanonicalPublicRepository {
  id: string;
  name: string;
  sector: StrategicPillar;
  publishingBody: string;
  format: string;
  accessType: 'Open Public Data' | 'Statutory Registry' | 'Institutional Archive';
  coverage: string;
  description: string;
  referenceUrl?: string;
}

export const DataHubView: React.FC = () => {
  const { datasets, addDataset, evidenceItems, currentUser } = useEAIStore();
  const [selectedSector, setSelectedSector] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadFeedback, setUploadFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Authenticated canonical national and multilateral repositories for Ghanaian educational policy research
  const canonicalRepositories: CanonicalPublicRepository[] = [
    {
      id: 'repo-emis-gh',
      name: 'Ministry of Education EMIS Basic School Directory',
      sector: 'Research and Policy Analysis',
      publishingBody: 'Ministry of Education (MoE) / Ghana Education Service (GES)',
      format: 'CSV / Excel / Statistical Tables',
      accessType: 'Statutory Registry',
      coverage: 'National Pre-Tertiary Public Schools',
      description: 'Official census of basic schools, pupil-teacher ratios, classroom infrastructure adequacy, and regional administrative circuits.',
      referenceUrl: 'https://moe.gov.gh',
    },
    {
      id: 'repo-gss-phc',
      name: 'Ghana Statistical Service (GSS) Census Education Modules',
      sector: 'Research and Policy Analysis',
      publishingBody: 'Ghana Statistical Service (GSS)',
      format: 'Microdata / Tabular Summaries',
      accessType: 'Open Public Data',
      coverage: '261 Metropolitan, Municipal, and District Assemblies',
      description: 'Nationwide census microdata covering literacy rates, school attendance patterns, educational attainment, and district-level demographics.',
      referenceUrl: 'https://statsghana.gov.gh',
    },
    {
      id: 'repo-audit-gen',
      name: 'Auditor-General Pre-Tertiary Public Accounts Audits',
      sector: 'Research and Policy Analysis',
      publishingBody: 'Audit Service of Ghana',
      format: 'Annual Audit Gazettes / Reports',
      accessType: 'Statutory Registry',
      coverage: 'Public Basic and Senior High School Accounts',
      description: 'Statutory financial oversight reports documenting capitation grant releases, textbook procurements, and administrative cash-flow compliance.',
      referenceUrl: 'https://ghaudit.org',
    },
    {
      id: 'repo-unesco-gem',
      name: 'UNESCO Global Education Monitoring (GEM) Regional Repository',
      sector: 'Education',
      publishingBody: 'UNESCO Institute for Statistics (UIS)',
      format: 'Time-Series Indicators / Parquet',
      accessType: 'Open Public Data',
      coverage: 'Sub-Saharan Africa & West Africa Cohorts',
      description: 'Standardized international indicators tracking SDG 4 milestones, foundational learning metrics, and public education financing ratios.',
      referenceUrl: 'https://uis.unesco.org',
    },
    {
      id: 'repo-cdd-afro',
      name: 'Afrobarometer Public Services & Education Governance Matrix',
      sector: 'Advocacy and Community Engagement',
      publishingBody: 'Center for Democratic Development (CDD-Ghana)',
      format: 'Survey Microdata (SPSS / CSV)',
      accessType: 'Open Public Data',
      coverage: 'Representative National Citizen Sample',
      description: 'Longitudinal public opinion surveys assessing citizen perceptions of school quality, teacher accountability, and educational service delivery.',
      referenceUrl: 'https://afrobarometer.org',
    },
    {
      id: 'repo-nacca-curric',
      name: 'NaCCA National Curriculum Standards Repository',
      sector: 'Education',
      publishingBody: 'National Council for Curriculum and Assessment (NaCCA)',
      format: 'Curriculum Standards / Syllabi',
      accessType: 'Institutional Archive',
      coverage: 'Kindergarten, Primary, and Junior High Standard-Based Syllabi',
      description: 'Official frameworks, learning area competencies, and instructional assessment standards for pre-tertiary education in Ghana.',
      referenceUrl: 'https://nacca.gov.gh',
    },
  ];

  const filteredRepositories = canonicalRepositories.filter((r) => {
    const matchSector = selectedSector === 'all' || r.sector === selectedSector;
    const matchSearch =
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.publishingBody.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchSector && matchSearch;
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadFeedback(null);

    try {
      const text = await file.text();
      const fileSize = `${(file.size / 1024).toFixed(1)} KB`;
      const parsed = parseCSVToDataset(
        text,
        file.name,
        fileSize,
        currentUser?.name || 'Authorized Fellow'
      );

      await addDataset(parsed);
      setUploadFeedback(`Successfully ingested dataset "${file.name}" (${parsed.rowCount} rows, ${parsed.columns.length} columns).`);
      setTimeout(() => setUploadFeedback(null), 6000);
    } catch (err: any) {
      setUploadFeedback(`Failed to parse CSV file: ${err?.message || 'Invalid format'}`);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const totalIngestedRows = datasets.reduce((acc, d) => acc + (d.rowCount || 0), 0);

  return (
    <div className="space-y-6" id="eai-data-hub-view">
      {/* Stage Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-medium text-slate-500 dark:text-slate-400">
            <span>Stage 1 of 5</span>
            <span aria-hidden="true">·</span>
            <span className="text-emerald-700 dark:text-emerald-400 font-semibold">Data Hub</span>
            <span aria-hidden="true">·</span>
            <span>Ingestion &amp; Raw Repositories</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 dark:text-slate-100 mt-1">
            Institutional Data Hub &amp; Evidence Ingestion
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Central repository gateway for authentic empirical datasets, official statutory registers, and public educational microdata in Ghana.
          </p>
        </div>

        <div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".csv,text/csv"
            className="hidden"
          />
          <motion.button
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white shadow-2xs transition-colors disabled:opacity-50"
          >
            {isUploading ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <UploadCloud className="h-4 w-4" />
            )}
            <span>{isUploading ? 'Ingesting Dataset...' : 'Ingest Verified CSV Dataset'}</span>
          </motion.button>
        </div>
      </div>

      {uploadFeedback && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-xl flex items-center gap-2 text-xs font-semibold text-emerald-800 dark:text-emerald-200 animate-in fade-in duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{uploadFeedback}</span>
        </div>
      )}

      {/* Verified Live Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-mono uppercase">Ingested Microdata Rows</span>
            <HardDrive className="h-4 w-4" />
          </div>
          <div className="text-2xl font-bold font-serif text-slate-900 dark:text-slate-100 mt-2">
            {totalIngestedRows.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 font-mono mt-1">
            From {datasets.length} active uploaded dataset{datasets.length === 1 ? '' : 's'}
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-mono uppercase">Uploaded Datasets</span>
            <FileSpreadsheet className="h-4 w-4" />
          </div>
          <div className="text-2xl font-bold font-serif text-slate-900 dark:text-slate-100 mt-2">
            {datasets.length}
          </div>
          <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-mono mt-1">
            Available for cross-tabulation
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-mono uppercase">Canonical Repositories</span>
            <Database className="h-4 w-4" />
          </div>
          <div className="text-2xl font-bold font-serif text-slate-900 dark:text-slate-100 mt-2">
            {canonicalRepositories.length}
          </div>
          <div className="text-[11px] text-slate-500 font-mono mt-1">
            National &amp; Multilateral Registries
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-mono uppercase">Evidence Ingestion Pipeline</span>
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div className="text-2xl font-bold font-serif text-slate-900 dark:text-slate-100 mt-2">
            {evidenceItems.length} Records
          </div>
          <div className="text-[11px] text-slate-500 font-mono mt-1">
            Tracked in Institutional Evidence Matrix
          </div>
        </div>
      </div>

      {/* Active Ingested Datasets Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold font-serif text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            <span>Active Ingested Quantitative Datasets</span>
          </h2>
          <span className="text-xs text-slate-500">
            {datasets.length} dataset{datasets.length === 1 ? '' : 's'} available
          </span>
        </div>

        {datasets.length === 0 ? (
          <div className="p-8 bg-slate-50 dark:bg-slate-900/40 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-center space-y-3">
            <FileUp className="h-8 w-8 text-slate-400 mx-auto" />
            <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300">
              No Quantitative Datasets Currently Uploaded
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Authorized researchers can upload verified CSV survey or census microdata using the button above. Ingested datasets become immediately available across the Data Analysis Workspace and Contingency Cross-Tabulation modules.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {datasets.map((d) => (
              <div
                key={d.id}
                className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2 shadow-2xs"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900 dark:text-slate-100 truncate">{d.name}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-semibold shrink-0">
                    {d.rowCount} rows
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 flex items-center justify-between font-mono">
                  <span>{d.columns.length} columns</span>
                  <span>{d.fileSize}</span>
                </div>
                <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-100 dark:border-slate-800">
                  Uploaded by: <strong className="text-slate-700 dark:text-slate-300">{d.uploadedBy || 'Institutional Staff'}</strong>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Filter and Search Bar for Canonical Public Registries */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold font-serif text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Database className="h-4 w-4 text-[#D49A3D]" />
            <span>Canonical Public &amp; Statutory Repositories (Ghana &amp; Multilateral)</span>
          </h2>
          <span className="text-xs text-slate-500">
            Open Access &amp; Gazetted Repositories
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search public registries, ministries, coverage..."
              className="w-full text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-600"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs text-slate-500 font-medium shrink-0">Pillar:</span>
            <select
              value={selectedSector}
              onChange={(e) => setSelectedSector(e.target.value)}
              className="text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-600"
            >
              <option value="all">All Strategic Pillars</option>
              {STRATEGIC_PILLARS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.displayName}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Repositories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredRepositories.map((repo) => (
            <div
              key={repo.id}
              className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-2xs flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                  <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-medium">
                    {repo.accessType}
                  </span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold">{repo.format}</span>
                </div>
                <h3 className="font-serif text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                  {repo.name}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {repo.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs">
                <div className="text-[11px] text-slate-500">
                  Publishing Body: <span className="font-medium text-slate-700 dark:text-slate-300">{repo.publishingBody}</span>
                </div>
                <div className="text-[11px] text-slate-500">
                  Geographic Scope: <span className="font-medium text-slate-700 dark:text-slate-300">{repo.coverage}</span>
                </div>
                {repo.referenceUrl && (
                  <div className="pt-1">
                    <a
                      href={repo.referenceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-400 hover:underline font-semibold"
                    >
                      <span>Access Public Portal</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
