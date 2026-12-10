import React, { useState } from 'react';
import { KnowledgeItem, UserProfile, ProjectItem, ResearchItem, ReportItem } from '../../types';
import { getPillarDefinition } from '../../data/strategicPillars';
import {
  X,
  ShieldCheck,
  Clock,
  Archive,
  FileText,
  ExternalLink,
  Tag,
  BookOpen,
  Calendar,
  Building2,
  Lock,
  Globe,
  Share2,
  Edit3,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  FolderKanban,
  Microscope,
  FileCheck,
  ArrowRight,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

interface KnowledgeDetailModalProps {
  item: KnowledgeItem | null;
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  onEdit: (item: KnowledgeItem) => void;
  onVerify: (item: KnowledgeItem, notes: string) => void;
  onArchive: (item: KnowledgeItem) => void;
  onRestore: (item: KnowledgeItem) => void;
  onSubmitForReview: (item: KnowledgeItem) => void;
  onDelete?: (id: string, title: string) => void;
  projects?: ProjectItem[];
  researchItems?: ResearchItem[];
  reports?: ReportItem[];
}

export const KnowledgeDetailModal: React.FC<KnowledgeDetailModalProps> = ({
  item,
  isOpen,
  onClose,
  currentUser,
  onEdit,
  onVerify,
  onArchive,
  onRestore,
  onSubmitForReview,
  onDelete,
  projects = [],
  researchItems = [],
  reports = [],
}) => {
  const [showVerifyPrompt, setShowVerifyPrompt] = useState(false);
  const [verificationNotes, setVerificationNotes] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (!isOpen || !item) return null;

  const isSupervisorOrAdmin =
    currentUser.role === 'supervisor' || currentUser.role === 'administrator';
  const isAdmin = currentUser.role === 'administrator';

  const pillarDef = getPillarDefinition(item.strategicPillar);

  // Cross-entity resolution without fake associations
  const linkedProjects = projects.filter((p) => item.relatedProjectIds?.includes(p.id));
  const linkedResearch = researchItems.filter((r) => item.relatedResearchIds?.includes(r.id));
  const linkedReports = reports.filter((rep) => item.relatedReportIds?.includes(rep.id));

  const handleConfirmVerify = () => {
    onVerify(item, verificationNotes);
    setShowVerifyPrompt(false);
    setVerificationNotes('');
  };

  const getStatusBadge = () => {
    switch (item.status) {
      case 'Verified':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 shadow-2xs">
            <ShieldCheck className="h-3.5 w-3.5" />
            Institutionally Verified
          </span>
        );
      case 'Under Review':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-300 dark:border-amber-700 shadow-2xs">
            <Clock className="h-3.5 w-3.5" />
            Under Institutional Review
          </span>
        );
      case 'Archived':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300 border border-purple-300 dark:border-purple-700 shadow-2xs">
            <Archive className="h-3.5 w-3.5" />
            Archived Institutional Record
          </span>
        );
      case 'Draft':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700 shadow-2xs">
            <FileText className="h-3.5 w-3.5" />
            Unverified Draft
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div
        className="relative w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        id="knowledge-detail-dossier"
      >
        {/* Top Header Bar */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded font-mono text-xs font-bold uppercase bg-slate-200 dark:bg-slate-800 text-[#0F2137] dark:text-[#D49A3D] border border-slate-300 dark:border-slate-700">
                {item.code}
              </span>
              {getStatusBadge()}
              {pillarDef && (
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${pillarDef.colorClass.badge}`}
                >
                  {pillarDef.displayName}
                </span>
              )}
              {item.sourceType && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  {item.sourceType}
                </span>
              )}
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Domain: {item.category}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F2137] dark:text-slate-100 leading-tight">
              {item.title}
            </h2>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
              <span className="flex items-center gap-1">
                <Building2 className="h-3.5 w-3.5 text-slate-400" />
                <span>Issuing Authority:</span>{' '}
                <strong className="text-slate-800 dark:text-slate-200">{item.issuingBody}</strong>
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                <span>Publication Year:</span>{' '}
                <strong className="text-slate-800 dark:text-slate-200">{item.year}</strong>
              </span>
              <span className="flex items-center gap-1">
                {item.accessTier === 'Public' ? (
                  <Globe className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Lock className="h-3.5 w-3.5 text-amber-500" />
                )}
                <span>Access Classification:</span>{' '}
                <strong className="text-slate-800 dark:text-slate-200">{item.accessTier}</strong>
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Close dossier"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-slate-700 dark:text-slate-300 text-xs sm:text-sm">
          {/* Institutional Governance & Verification Status Panel */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#D49A3D]" />
                Institutional Evidence Governance Status
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                Tier: {item.accessTier} Governance Tier
              </span>
            </div>

            {item.status === 'Verified' ? (
              <div className="space-y-1.5 text-xs">
                <div className="flex flex-wrap items-center gap-2 text-emerald-800 dark:text-emerald-300 font-semibold">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>
                    Institutionally verified by{' '}
                    <span className="underline">{item.verifiedBy || 'EAI Directorate'}</span>
                    {item.verifiedAt && (
                      <span> on {new Date(item.verifiedAt).toLocaleDateString()}</span>
                    )}
                  </span>
                </div>
                {item.verificationNotes ? (
                  <p className="text-slate-600 dark:text-slate-300 italic pl-6 bg-white/50 dark:bg-slate-800/50 p-2 rounded-lg border border-slate-200/80 dark:border-slate-700/80">
                    "{item.verificationNotes}"
                  </p>
                ) : (
                  <p className="text-slate-500 italic pl-6">
                    No additional verification notes recorded.
                  </p>
                )}
              </div>
            ) : item.status === 'Under Review' ? (
              <div className="space-y-1 text-xs text-amber-800 dark:text-amber-300">
                <div className="flex items-center gap-2 font-semibold">
                  <Clock className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <span>This record is currently undergoing formal institutional review.</span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 pl-6">
                  {item.verificationNotes ||
                    'Awaiting verification and evidentiary sign-off by an EAI supervisor or administrator.'}
                </p>
              </div>
            ) : item.status === 'Archived' ? (
              <div className="space-y-1 text-xs text-purple-800 dark:text-purple-300">
                <div className="flex items-center gap-2 font-semibold">
                  <Archive className="h-4 w-4 shrink-0 text-purple-600 dark:text-purple-400" />
                  <span>
                    Archived institutional evidence record
                    {item.archivedBy && <span> (Archived by {item.archivedBy})</span>}
                    {item.archivedAt && (
                      <span> on {new Date(item.archivedAt).toLocaleDateString()}</span>
                    )}
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 pl-6">
                  Retained for institutional historical reference.
                </p>
              </div>
            ) : (
              <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-300">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-slate-400" />
                  <span>Unverified Working Draft</span>
                </div>
                <p className="pl-6">
                  This record is an unreviewed draft and does not yet constitute institutionally
                  verified evidence.
                </p>
              </div>
            )}

            {/* Access Tier Governance Advisory Note */}
            <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>
                <strong>Note on Access:</strong> "Access Classification" represents institutional
                governance policy. Per EAI repository security rules, all authenticated personnel
                maintain read access for collaborative inquiry.
              </span>
            </div>
          </div>

          {/* External Verified Source Link */}
          {item.verifiedSourceUrl ? (
            <div className="p-3.5 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <ExternalLink className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
                <div className="truncate">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300 block">
                    Verified External Source Publication
                  </span>
                  <a
                    href={item.verifiedSourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-blue-600 dark:text-blue-400 hover:underline truncate block"
                  >
                    {item.verifiedSourceUrl}
                  </a>
                </div>
              </div>
              <a
                href={item.verifiedSourceUrl}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shrink-0 flex items-center gap-1.5 transition-colors shadow-2xs"
              >
                <span>Access Source</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          ) : (
            <div className="p-3 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-400 flex items-center gap-2">
              <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
              <span>No external source URL registered. Primary evidence curated internally.</span>
            </div>
          )}

          {/* Abstract */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
              Abstract & Contextual Scope
            </h3>
            <div className="p-4 rounded-xl bg-slate-50/50 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/80 font-serif leading-relaxed whitespace-pre-wrap text-slate-800 dark:text-slate-200">
              {item.abstract || <span className="italic text-slate-400">No abstract provided.</span>}
            </div>
          </div>

          {/* Executive Summary */}
          {item.summary && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                Executive Synthesis
              </h3>
              <p className="text-slate-600 dark:text-slate-300 font-serif leading-relaxed">
                {item.summary}
              </p>
            </div>
          )}

          {/* Key Insights */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
              Primary Institutional Insights & Findings
            </h3>
            {item.keyInsights && item.keyInsights.length > 0 ? (
              <div className="space-y-2">
                {item.keyInsights.map((insight, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 p-2.5 rounded-lg bg-white dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/70"
                  >
                    <span className="h-5 w-5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 font-bold text-xs flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-snug">
                      {insight}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs italic text-slate-400">
                No specific key insights documented yet.
              </p>
            )}
          </div>

          {/* Tags and Citations */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mr-1 flex items-center gap-1">
                <Tag className="h-3 w-3" /> Tags:
              </span>
              {item.tags && item.tags.length > 0 ? (
                item.tags.map((t, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
                  >
                    #{t}
                  </span>
                ))
              ) : (
                <span className="text-xs italic text-slate-400">No tags assigned</span>
              )}
            </div>

            <div className="text-xs font-mono text-slate-500">
              <span>Verified Citations: </span>
              <strong className="text-slate-800 dark:text-slate-200 font-bold">
                {item.citationsCount || 0}
              </strong>
            </div>
          </div>

          {/* Cross-Entity Institutional Intelligence References */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
              <FolderKanban className="h-3.5 w-3.5 text-[#D49A3D]" />
              Cross-Entity Institutional Linkages
            </h3>

            {linkedProjects.length === 0 &&
            linkedResearch.length === 0 &&
            linkedReports.length === 0 ? (
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-400">
                No explicit project, research, or policy brief linkages registered for this record.
                EAI maintains strict non-fabricated institutional associations.
              </div>
            ) : (
              <div className="space-y-2">
                {linkedProjects.map((p) => (
                  <div
                    key={p.id}
                    className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <FolderKanban className="h-4 w-4 text-[#D49A3D]" />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        Project: {p.name}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">{p.status}</span>
                  </div>
                ))}
                {linkedResearch.map((r) => (
                  <div
                    key={r.id}
                    className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <Microscope className="h-4 w-4 text-emerald-500" />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        Research Dossier: {r.title}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">{r.stage}</span>
                  </div>
                ))}
                {linkedReports.map((rep) => (
                  <div
                    key={rep.id}
                    className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <FileCheck className="h-4 w-4 text-blue-500" />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        Policy Report: {rep.title}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">{rep.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Audit & Author Trail */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
            <span>
              Indexed by: <strong>{item.createdBy || item.issuingBody || 'EAI Contributor'}</strong>
            </span>
            {item.createdAt && (
              <span>Created: {new Date(item.createdAt).toLocaleDateString()}</span>
            )}
            {item.updatedAt && (
              <span>Last Modified: {new Date(item.updatedAt).toLocaleDateString()}</span>
            )}
          </div>
        </div>

        {/* Verification Prompt Form (Conditional) */}
        {showVerifyPrompt && (
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border-t border-emerald-200 dark:border-emerald-800 space-y-2 animate-in fade-in">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Sign Off & Mark as Institutionally Verified
              </span>
              <button
                type="button"
                onClick={() => setShowVerifyPrompt(false)}
                className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                Cancel
              </button>
            </div>
            <p className="text-xs text-emerald-800 dark:text-emerald-300">
              Institutional verification attests that this document has been vetted for evidentiary
              rigor, statutory compliance, and alignment with EAI standards.
            </p>
            <input
              type="text"
              value={verificationNotes}
              onChange={(e) => setVerificationNotes(e.target.value)}
              placeholder="e.g. Verified against NaCCA syllabus and MoE audit data..."
              className="w-full px-3 py-2 rounded-lg border border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden"
            />
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowVerifyPrompt(false)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmVerify}
                className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs"
              >
                Confirm Verification
              </button>
            </div>
          </div>
        )}

        {/* Delete Confirmation Prompt (Administrator Only) */}
        {showDeleteConfirm && (
          <div className="p-4 bg-red-50 dark:bg-red-950/40 border-t border-red-200 dark:border-red-800 space-y-2 animate-in fade-in">
            <div className="flex items-center gap-2 text-red-800 dark:text-red-200 text-xs font-bold">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <span>Confirm Permanent Institutional Deletion</span>
            </div>
            <p className="text-xs text-red-700 dark:text-red-300">
              Are you sure you want to permanently delete "{item.title}"? For institutional
              preservation, archival is generally preferred over deletion. This cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onDelete) onDelete(item.id, item.title);
                  setShowDeleteConfirm(false);
                  onClose();
                }}
                className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-xs"
              >
                Permanently Delete
              </button>
            </div>
          </div>
        )}

        {/* Action Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Verification controls (Supervisor / Administrator) */}
            {isSupervisorOrAdmin && item.status !== 'Verified' && item.status !== 'Archived' && (
              <button
                type="button"
                onClick={() => setShowVerifyPrompt(true)}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-2xs"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Mark as Verified</span>
              </button>
            )}

            {isSupervisorOrAdmin && item.status === 'Draft' && (
              <button
                type="button"
                onClick={() => onSubmitForReview(item)}
                className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-[#0F2137] font-bold text-xs flex items-center gap-1.5 transition-colors shadow-2xs"
              >
                <Clock className="h-4 w-4" />
                <span>Submit for Review</span>
              </button>
            )}

            {isSupervisorOrAdmin && item.status !== 'Archived' && (
              <button
                type="button"
                onClick={() => onArchive(item)}
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-xs flex items-center gap-1.5 transition-colors"
                title="Archive record"
              >
                <Archive className="h-3.5 w-3.5" />
                <span>Archive</span>
              </button>
            )}

            {isSupervisorOrAdmin && item.status === 'Archived' && (
              <button
                type="button"
                onClick={() => onRestore(item)}
                className="px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-2xs"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Restore to Review</span>
              </button>
            )}

            {/* Permanent deletion guard (Administrator only) */}
            {isAdmin && onDelete && (
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="px-3 py-2 rounded-xl border border-red-200 dark:border-red-900/60 hover:bg-red-50 dark:hover:bg-red-950/30 text-red-600 dark:text-red-400 font-medium text-xs flex items-center gap-1.5 transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isSupervisorOrAdmin && (
              <button
                type="button"
                onClick={() => onEdit(item)}
                className="px-4 py-2 rounded-xl bg-[#0F2137] dark:bg-slate-700 hover:bg-[#1A365D] text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-2xs"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>Edit Record</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
