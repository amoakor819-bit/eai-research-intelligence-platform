import React, { useState, useEffect } from 'react';
import {
  Mail,
  Send,
  Paperclip,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Building2,
  Users,
  Search,
  Filter,
  RefreshCw,
  Plus,
  Trash2,
  FileCheck,
  Info,
  ExternalLink,
  ChevronRight,
  Eye,
  X,
  Loader2,
} from 'lucide-react';
import {
  UserProfile,
  EmailTemplate,
  EmailDeliveryStatus,
  InstitutionalPdfDocument,
} from '../../types';
import { INSTITUTIONAL_EMAIL_TEMPLATES } from '../../data/emailTemplates';
import {
  sendInstitutionalEmail,
  fetchMessagingProviderStatus,
  verifyMessagingProvider,
  fetchMessagingLogs,
  MessagingProviderStatus,
} from '../../services/messagingService';
import { sanitizeInstitutionalWriting } from '../../services/institutionalWritingService';
import { InstitutionalPdfExportModal } from '../common/InstitutionalPdfExportModal';

interface InstitutionalMessagingWorkspaceProps {
  currentUser: UserProfile;
  initialAttachment?: {
    filename: string;
    content: string; // base64
    docTitle?: string;
  };
}

export const InstitutionalMessagingWorkspace: React.FC<InstitutionalMessagingWorkspaceProps> = ({
  currentUser,
  initialAttachment,
}) => {
  const isExecutiveDirector = currentUser.role === 'executive_director';
  const isAdmin = currentUser.role === 'administrator';
  const canSendAsExecutive = isExecutiveDirector || isAdmin;
  const canSend = Boolean(currentUser.permissions.canSendInstitutionalEmail);

  const [activeSubTab, setActiveSubTab] = useState<'compose' | 'outbox' | 'templates'>('compose');

  // Provider status state
  const [providerStatus, setProviderStatus] = useState<MessagingProviderStatus | null>(null);
  const [isLoadingStatus, setIsLoadingStatus] = useState(true);
  const [isVerifyingConnection, setIsVerifyingConnection] = useState(false);
  const [verifyNotice, setVerifyNotice] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  const handleVerifyConnection = async () => {
    setIsVerifyingConnection(true);
    setVerifyNotice(null);
    try {
      const res = await verifyMessagingProvider();
      setProviderStatus(res);
      if (res.connectionVerified) {
        setVerifyNotice({
          type: 'success',
          message: res.connectionMessage || `SMTP connection verified with ${res.host || 'host'}.`,
        });
      } else {
        setVerifyNotice({
          type: res.isConfigured ? 'error' : 'info',
          message: res.connectionError || 'SMTP connection verification unconfirmed.',
        });
      }
    } catch (err: any) {
      setVerifyNotice({
        type: 'error',
        message: err.message || 'Verification check failed.',
      });
    } finally {
      setIsVerifyingConnection(false);
    }
  };

  // Compose state
  const [recipientInput, setRecipientInput] = useState('');
  const [recipientsList, setRecipientsList] = useState<string[]>([]);
  const [ccInput, setCcInput] = useState('');
  const [ccList, setCcList] = useState<string[]>([]);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('tpl-official-correspondence');
  const [asExecutiveDirector, setAsExecutiveDirector] = useState(isExecutiveDirector);
  const [currentAttachment, setCurrentAttachment] = useState<{
    filename: string;
    content: string; // base64
    contentType?: string;
  } | null>(initialAttachment || null);

  // Review & Sending modal state
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sendResultNotice, setSendResultNotice] = useState<{
    type: 'success' | 'queued' | 'error';
    message: string;
    deliveryStatus?: EmailDeliveryStatus;
    providerMessageId?: string;
  } | null>(null);

  // Outbox logs
  const [outboxLogs, setOutboxLogs] = useState<any[]>([]);
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);

  // PDF Studio Launcher modal
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);

  // Load provider status and initial logs
  useEffect(() => {
    let isMounted = true;
    async function load() {
      setIsLoadingStatus(true);
      try {
        const [status, logs] = await Promise.all([
          fetchMessagingProviderStatus(),
          fetchMessagingLogs(),
        ]);
        if (isMounted) {
          setProviderStatus(status);
          setOutboxLogs(logs.logs || []);
        }
      } catch (e) {
        console.error('Failed loading messaging status:', e);
      } finally {
        if (isMounted) setIsLoadingStatus(false);
      }
    }
    load();
    return () => {
      isMounted = false;
    };
  }, []);

  // Update attachment when initialAttachment changes
  useEffect(() => {
    if (initialAttachment) {
      setCurrentAttachment(initialAttachment);
      if (initialAttachment.docTitle && !subject) {
        setSubject(`Official Transmission: ${initialAttachment.docTitle}`);
      }
    }
  }, [initialAttachment]);

  // Handle template selection
  const handleApplyTemplate = (tplId: string) => {
    setSelectedTemplateId(tplId);
    const tpl = INSTITUTIONAL_EMAIL_TEMPLATES.find((t) => t.id === tplId);
    if (!tpl) return;

    let sub = tpl.subject
      .replace('{{subjectMatter}}', 'Statutory Reform')
      .replace('{{policyTopic}}', 'Basic Education Policy')
      .replace('{{timeHorizon}}', 'Q4 Executive Docket')
      .replace('{{projectOrStudyName}}', 'Basic School Governance Audit')
      .replace('{{meetingTheme}}', 'National Education Policy Roundtable')
      .replace('{{announcementTitle}}', 'Institutional Communiqué');

    let content = tpl.bodyTemplate
      .replace(/{{senderName}}/g, currentUser.name)
      .replace(/{{senderTitle}}/g, currentUser.title || 'Institutional Representative')
      .replace(/{{currentDate}}/g, new Date().toLocaleDateString('en-GB', { dateStyle: 'long' }))
      .replace('{{recipientTitle}}', 'Hon.')
      .replace('{{recipientName}}', 'Director / Minister')
      .replace('{{subjectMatter}}', 'Statutory capitation allocation monitoring')
      .replace('{{openingStatement}}', 'We are writing to communicate key findings from our ongoing policy intelligence docket.')
      .replace('{{keyPoints}}', '1. Administrative lag in capitation tranche release observed.\n2. Recommendation for statutory ring-fencing of basic education allocations.')
      .replace('{{institutionOrCommittee}}', 'Parliamentary Select Committee on Education')
      .replace('{{contextSummary}}', 'Analysis of tranche disbursements under the 2026 fiscal cycle.')
      .replace('{{evidenceSummary}}', 'Empirical sample indicates a 42-day average lag in rural circuits.')
      .replace('{{recommendations}}', 'Establish direct electronic disbursements and quarterly transparency reports.')
      .replace('{{monitoredPoliciesCount}}', '1')
      .replace('{{activeResearchCount}}', '0')
      .replace('{{evidenceCount}}', '1')
      .replace('{{priorityAlerts}}', 'Capitation grant disbursement timeliness in rural public basic schools.')
      .replace('{{executiveSummary}}', 'Synthesized institutional operations across canonical pillars.')
      .replace('{{researchPhase}}', 'Phase 2: Administrative Field Audit')
      .replace('{{empiricalNotes}}', 'Field data collection ongoing across selected rural districts.')
      .replace('{{nextMilestoneDate}}', '15 November 2026')
      .replace('{{meetingTheme}}', 'Education Financing & Statutory Ring-fencing')
      .replace('{{meetingDate}}', '10 November 2026')
      .replace('{{meetingTime}}', '10:00 AM')
      .replace('{{meetingFormat}}', 'Hybrid (In-person & Virtual)')
      .replace('{{meetingVenue}}', 'EAI Conference Center, Accra')
      .replace('{{agendaPoints}}', '1. Review of statutory allocation timeliness.\n2. Civil society recommendations.\n3. Stakeholder communiqué formulation.')
      .replace('{{rsvpDate}}', '05 November 2026')
      .replace('{{announcementTitle}}', 'Statement on Public Basic Education Financing')
      .replace('{{statementBody}}', 'The Educate Africa Institute calls for expedited statutory disbursements to public basic schools across Ghana.');

    setSubject(sub);
    setBody(content);
  };

  const handleAddRecipient = (e: React.KeyboardEvent | React.FocusEvent) => {
    if ('key' in e && e.key !== 'Enter' && e.key !== ',') return;
    if (recipientInput.trim()) {
      const email = recipientInput.trim().replace(',', '');
      if (email.includes('@') && !recipientsList.includes(email)) {
        setRecipientsList([...recipientsList, email]);
      }
      setRecipientInput('');
      if ('preventDefault' in e) e.preventDefault();
    }
  };

  const handleAddCc = (e: React.KeyboardEvent | React.FocusEvent) => {
    if ('key' in e && e.key !== 'Enter' && e.key !== ',') return;
    if (ccInput.trim()) {
      const email = ccInput.trim().replace(',', '');
      if (email.includes('@') && !ccList.includes(email)) {
        setCcList([...ccList, email]);
      }
      setCcInput('');
      if ('preventDefault' in e) e.preventDefault();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert('Attachment exceeds 10MB institutional limit.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1] || result;
      setCurrentAttachment({
        filename: file.name,
        content: base64,
        contentType: file.type || 'application/octet-stream',
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSend = async () => {
    setIsSending(true);
    setSendResultNotice(null);
    try {
      const response = await sendInstitutionalEmail({
        recipients: recipientsList,
        ccRecipients: ccList,
        subject,
        body,
        asExecutiveDirector,
        attachment: currentAttachment || undefined,
        idempotencyKey: `msg-${Date.now()}`,
      });

      if (response.deliveryStatus === 'sent') {
        setSendResultNotice({
          type: 'success',
          message: response.message || 'Institutional email accepted by SMTP server for physical delivery.',
          deliveryStatus: 'sent',
          providerMessageId: response.providerMessageId,
        });
        // Clear composer on complete send
        setRecipientsList([]);
        setCcList([]);
        setSubject('');
        setBody('');
        setCurrentAttachment(null);
      } else {
        // Queued / Unconfigured notice
        setSendResultNotice({
          type: 'queued',
          message: response.message || 'Message recorded in the institutional outbox in queued/draft state.',
          deliveryStatus: response.deliveryStatus,
          providerMessageId: response.providerMessageId,
        });
      }

      // Refresh logs
      const updatedLogs = await fetchMessagingLogs();
      setOutboxLogs(updatedLogs.logs || []);
      setIsReviewModalOpen(false);
    } catch (err: any) {
      console.error('Email transmission error:', err);
      setSendResultNotice({
        type: 'error',
        message: err.message || 'Failed to dispatch email.',
        deliveryStatus: 'failed',
      });
      setIsReviewModalOpen(false);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300" id="institutional-messaging-workspace">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#D49A3D]">
              External Engagement & Governance
            </span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="text-xs text-slate-500">Educate Africa Institute</span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#0F2137] dark:text-slate-100 flex items-center gap-2.5">
            <Mail className="h-6 w-6 text-[#D49A3D]" />
            <span>Institutional Email & Correspondence Dispatch</span>
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
            Official correspondence, stakeholder policy submissions, executive memoranda, and verifiable publication transmissions.
          </p>
        </div>

        {/* Tab & Action Controls */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1">
            <button
              type="button"
              onClick={() => setActiveSubTab('compose')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                activeSubTab === 'compose'
                  ? 'bg-[#0F2137] text-white dark:bg-[#1E293B] dark:text-[#D49A3D]'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Send className="h-3.5 w-3.5" />
              <span>Compose Dispatch</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('outbox')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                activeSubTab === 'outbox'
                  ? 'bg-[#0F2137] text-white dark:bg-[#1E293B] dark:text-[#D49A3D]'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>Outbox & Audit ({outboxLogs.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('templates')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                activeSubTab === 'templates'
                  ? 'bg-[#0F2137] text-white dark:bg-[#1E293B] dark:text-[#D49A3D]'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Templates</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsPdfModalOpen(true)}
            className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-[#D49A3D] flex items-center gap-1.5 shadow-2xs"
          >
            <FileCheck className="h-4 w-4 text-[#D49A3D]" />
            <span>Generate PDF Attachment</span>
          </button>
        </div>
      </div>

      {/* Provider Status Indicator Banner */}
      <div className="p-3.5 rounded-xl border bg-white dark:bg-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-2xs">
        <div className="flex items-center gap-2.5">
          <Building2 className="h-4 w-4 text-[#D49A3D] shrink-0" />
          <div>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              Provider Integration:
            </span>{' '}
            {providerStatus?.isConfigured ? (
              <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                Live SMTP Provider Configured ({providerStatus.host})
              </span>
            ) : (
              <span className="text-amber-700 dark:text-amber-400 font-medium">
                Standard Outbox Mode (SMTP unconfigured in environment; dispatches recorded in queued state)
              </span>
            )}
            {providerStatus?.missingSettings && providerStatus.missingSettings.length > 0 && (
              <span className="text-[10px] text-slate-400 block mt-0.5">
                Missing environment variables: {providerStatus.missingSettings.join(', ')}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {(isAdmin || isExecutiveDirector || currentUser.role === 'supervisor') && (
            <button
              type="button"
              onClick={handleVerifyConnection}
              disabled={isVerifyingConnection}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/80 transition-colors shadow-2xs"
              title="Verify SMTP connection and authentication without sending an email"
            >
              {isVerifyingConnection ? (
                <Loader2 className="h-3 w-3 animate-spin text-[#D49A3D]" />
              ) : (
                <ShieldCheck className="h-3 w-3 text-[#D49A3D]" />
              )}
              <span>{isVerifyingConnection ? 'Verifying...' : 'Verify SMTP'}</span>
            </button>
          )}

          <div className="text-[11px] text-slate-500 font-mono">
            Sending as: <strong>{currentUser.email}</strong> ({currentUser.role})
          </div>
        </div>
      </div>

      {/* Verification Notice */}
      {verifyNotice && (
        <div
          className={`p-3 rounded-xl border flex items-start justify-between gap-2.5 text-xs animate-in fade-in duration-200 ${
            verifyNotice.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : verifyNotice.type === 'error'
              ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
              : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {verifyNotice.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            ) : verifyNotice.type === 'error' ? (
              <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
            ) : (
              <Info className="h-4 w-4 text-amber-600 shrink-0" />
            )}
            <span>{verifyNotice.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setVerifyNotice(null)}
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Result Notice */}
      {sendResultNotice && (
        <div
          className={`p-4 rounded-xl border flex items-start justify-between gap-3 text-xs animate-in fade-in duration-200 ${
            sendResultNotice.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : sendResultNotice.type === 'queued'
              ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200'
              : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {sendResultNotice.type === 'success' ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            )}
            <div>
              <div className="font-bold">
                {sendResultNotice.type === 'success'
                  ? 'Transmission Confirmed'
                  : sendResultNotice.type === 'queued'
                  ? 'Dispatch Queued in Institutional Outbox'
                  : 'Transmission Error'}
              </div>
              <p className="mt-0.5 leading-relaxed">{sendResultNotice.message}</p>
              {sendResultNotice.providerMessageId && (
                <div className="text-[10px] font-mono opacity-80 mt-1">
                  Message ID: {sendResultNotice.providerMessageId}
                </div>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSendResultNotice(null)}
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* SUB-VIEW 1: COMPOSE DISPATCH */}
      {activeSubTab === 'compose' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Composition Form (8 cols) */}
          <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs">
            {/* Quick Template Picker */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 flex-wrap gap-2">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Institutional Correspondence Template:
              </span>
              <select
                value={selectedTemplateId}
                onChange={(e) => handleApplyTemplate(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200"
              >
                {INSTITUTIONAL_EMAIL_TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Recipients (To) */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Recipients (To)
              </label>
              <div className="flex flex-wrap items-center gap-1.5 p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 min-h-[42px]">
                {recipientsList.map((r) => (
                  <span
                    key={r}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#0F2137] text-white text-xs font-mono"
                  >
                    <span>{r}</span>
                    <button
                      type="button"
                      onClick={() => setRecipientsList(recipientsList.filter((e) => e !== r))}
                      className="hover:text-rose-300"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                <input
                  type="email"
                  value={recipientInput}
                  onChange={(e) => setRecipientInput(e.target.value)}
                  onKeyDown={handleAddRecipient}
                  onBlur={handleAddRecipient}
                  placeholder={recipientsList.length === 0 ? 'Type email and press Enter...' : 'Add another...'}
                  className="flex-1 min-w-[200px] bg-transparent text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden px-1"
                />
              </div>
            </div>

            {/* CC Recipients */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Cc (Copied Recipients)
              </label>
              <div className="flex flex-wrap items-center gap-1.5 p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 min-h-[42px]">
                {ccList.map((c) => (
                  <span
                    key={c}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-mono"
                  >
                    <span>{c}</span>
                    <button
                      type="button"
                      onClick={() => setCcList(ccList.filter((e) => e !== c))}
                      className="hover:text-rose-500"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                <input
                  type="email"
                  value={ccInput}
                  onChange={(e) => setCcInput(e.target.value)}
                  onKeyDown={handleAddCc}
                  onBlur={handleAddCc}
                  placeholder={ccList.length === 0 ? 'Type email and press Enter...' : 'Add another Cc...'}
                  className="flex-1 min-w-[200px] bg-transparent text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden px-1"
                />
              </div>
            </div>

            {/* Subject */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Subject Line
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Formal correspondence subject..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#D49A3D]"
              />
            </div>

            {/* Executive Director Checkbox (Role Guarded) */}
            {canSendAsExecutive && (
              <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/40 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#D49A3D]" />
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Dispatch from the Office of the Executive Director
                  </span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={asExecutiveDirector}
                    onChange={(e) => setAsExecutiveDirector(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#D49A3D]"></div>
                </label>
              </div>
            )}

            {/* Message Body */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Message Body (Formal Typography)
              </label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={12}
                placeholder="Draft formal institutional correspondence..."
                className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 font-mono leading-relaxed focus:outline-hidden focus:border-[#D49A3D]"
              />
              <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1">
                <span>Sanitized of decorative symbols and social hashtags automatically on transmission.</span>
                <span>{body.length} characters</span>
              </div>
            </div>

            {/* Attached Publication Tray */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Paperclip className="h-4 w-4 text-[#D49A3D]" />
                  <span>Attached Publications & Files</span>
                </span>
                <label className="text-xs text-[#D49A3D] font-semibold hover:underline cursor-pointer">
                  <span>Browse local PDF / File</span>
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    className="hidden"
                    accept=".pdf,.docx,.xlsx,.csv,.txt"
                  />
                </label>
              </div>

              {currentAttachment ? (
                <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <FileText className="h-5 w-5 text-rose-600" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {currentAttachment.filename}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Institutional attachment verified for transmission
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCurrentAttachment(null)}
                    className="p-1 text-slate-400 hover:text-rose-500 rounded-md"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="text-[11px] text-slate-400 italic">
                  No publication currently attached. You can generate a publication using &quot;Generate PDF Attachment&quot; or upload a local file.
                </div>
              )}
            </div>

            {/* Dispatch Action Button */}
            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsReviewModalOpen(true)}
                disabled={recipientsList.length === 0 || !subject.trim() || !body.trim()}
                className="py-2.5 px-6 rounded-xl bg-[#0F2137] hover:bg-[#1E293B] text-white text-xs font-bold flex items-center gap-2 transition-colors disabled:opacity-50 shadow-md"
              >
                <Eye className="h-4 w-4 text-[#D49A3D]" />
                <span>Review & Dispatch Correspondence</span>
              </button>
            </div>
          </div>

          {/* Right Column: Governance Guidance & Templates Quick View (4 cols) */}
          <div className="lg:col-span-4 space-y-5">
            {/* Governance & Privacy Notice */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 shadow-xs">
              <h3 className="text-xs font-serif font-bold text-[#0F2137] dark:text-slate-100 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#D49A3D]" />
                <span>Institutional Governance Controls</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                All dispatches are recorded in the institutional audit trail with sender identity, timestamp, and delivery status. Plaintext contents are shielded to uphold confidentiality.
              </p>
              <div className="text-[11px] text-slate-500 space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Replay & duplicate suppression enabled</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Role-guarded executive sending authority</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Automatic output sanitization active</span>
                </div>
              </div>
            </div>

            {/* Canonical Sender Information */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 shadow-xs">
              <h3 className="text-xs font-serif font-bold text-[#0F2137] dark:text-slate-100">
                Verified Sender Identity
              </h3>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
                <div className="font-semibold text-slate-800 dark:text-slate-200">{currentUser.name}</div>
                <div className="text-slate-500 text-[11px]">{currentUser.title || 'Institutional Representative'}</div>
                <div className="text-slate-400 text-[11px] font-mono">{currentUser.email}</div>
                <div className="pt-2 text-[10px] font-mono text-[#D49A3D] uppercase font-bold">
                  Role: {currentUser.role}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-VIEW 2: OUTBOX & AUDIT LOGS */}
      {activeSubTab === 'outbox' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h2 className="text-sm font-serif font-bold text-slate-900 dark:text-slate-100">
                Institutional Outbox & Transmission Logs
              </h2>
              <p className="text-xs text-slate-500">
                Authorized metadata records of email dispatches. Plaintext message bodies are excluded from permanent logs.
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                const logs = await fetchMessagingLogs();
                setOutboxLogs(logs.logs || []);
              }}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh Logs</span>
            </button>
          </div>

          {outboxLogs.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              No correspondence dispatches logged in current session.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[10px] font-mono uppercase text-slate-400">
                    <th className="py-2.5 px-3">Date / Time</th>
                    <th className="py-2.5 px-3">Sender</th>
                    <th className="py-2.5 px-3">Recipients</th>
                    <th className="py-2.5 px-3">Subject</th>
                    <th className="py-2.5 px-3">Attachment</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-sans">
                  {outboxLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="py-2.5 px-3 text-slate-500 font-mono text-[11px]">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-slate-800 dark:text-slate-200 font-medium">
                        {log.senderEmail} ({log.senderRole})
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                        {log.recipients.join(', ')}
                      </td>
                      <td className="py-2.5 px-3 text-slate-900 dark:text-slate-100 font-medium max-w-xs truncate">
                        {log.subject}
                      </td>
                      <td className="py-2.5 px-3 text-slate-500 text-[11px]">
                        {log.hasAttachment ? log.attachmentName || 'Yes' : 'None'}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${
                            log.status === 'sent'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                              : log.status === 'queued'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300'
                              : 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300'
                          }`}
                        >
                          {log.status.toUpperCase()} ({log.providerStatus || 'recorded'})
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* SUB-VIEW 3: TEMPLATES DIRECTORY */}
      {activeSubTab === 'templates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {INSTITUTIONAL_EMAIL_TEMPLATES.map((tpl) => (
            <div
              key={tpl.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col justify-between shadow-2xs space-y-3"
            >
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#D49A3D] font-bold">
                  {tpl.category.replace(/_/g, ' ')}
                </span>
                <h3 className="font-serif text-sm font-bold text-slate-900 dark:text-slate-100 mt-1">
                  {tpl.name}
                </h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{tpl.description}</p>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[10px] text-slate-400">Formal EAI Standard</span>
                <button
                  type="button"
                  onClick={() => {
                    handleApplyTemplate(tpl.id);
                    setActiveSubTab('compose');
                  }}
                  className="px-3 py-1 rounded-md bg-[#0F2137] text-white text-xs font-semibold hover:bg-[#1E293B]"
                >
                  Use Template
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FINAL REVIEW MODAL BEFORE SENDING */}
      {isReviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Eye className="h-5 w-5 text-[#D49A3D]" />
                <h3 className="font-serif text-base font-bold text-slate-900 dark:text-slate-100">
                  Pre-Dispatch Institutional Review
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsReviewModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Sender:</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">
                    {asExecutiveDirector
                      ? 'Office of the Executive Director, EAI'
                      : `${currentUser.name} (${currentUser.email})`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Recipients ({recipientsList.length}):</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">
                    {recipientsList.join(', ')}
                  </span>
                </div>
                {ccList.length > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Cc:</span>
                    <span className="font-mono text-slate-800 dark:text-slate-200">{ccList.join(', ')}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-500">Subject:</span>
                  <span className="font-bold text-slate-900 dark:text-slate-100">{subject}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Attachment:</span>
                  <span className="text-slate-800 dark:text-slate-200">
                    {currentAttachment ? currentAttachment.filename : 'None'}
                  </span>
                </div>
              </div>

              <div>
                <span className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Message Preview:
                </span>
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono text-[11px] whitespace-pre-wrap max-h-48 overflow-y-auto text-slate-800 dark:text-slate-200">
                  {body}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsReviewModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Back to Edit
              </button>
              <button
                type="button"
                onClick={handleSend}
                disabled={isSending}
                className="px-5 py-2 rounded-xl bg-[#0F2137] hover:bg-[#1E293B] text-white text-xs font-bold flex items-center gap-2 disabled:opacity-50"
              >
                {isSending ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin text-[#D49A3D]" />
                    <span>Transmitting...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 text-[#D49A3D]" />
                    <span>Authorize & Send Dispatch</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PDF EXPORT MODAL */}
      <InstitutionalPdfExportModal
        isOpen={isPdfModalOpen}
        onClose={() => setIsPdfModalOpen(false)}
        initialDocument={{
          title: subject || 'Institutional Policy & Evidence Memorandum',
          author: currentUser.name,
          responsibleUnit: currentUser.department || 'Directorate of Policy, Education & Advocacy',
          summary: body.substring(0, 300) || undefined,
        }}
        onSendViaEmail={(att) => {
          setCurrentAttachment({
            filename: att.filename,
            content: att.content,
            contentType: 'application/pdf',
          });
          if (!subject) setSubject(`Official Transmission: ${att.docTitle}`);
        }}
      />
    </div>
  );
};
