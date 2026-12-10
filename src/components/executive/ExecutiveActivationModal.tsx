import React, { useState } from 'react';
import {
  ShieldAlert,
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Mail,
  X,
  RefreshCw,
  Sparkles,
  Lock,
  ArrowRight,
  Copy,
  Check,
} from 'lucide-react';
import { UserProfile, UserRole } from '../../types';
import {
  redeemActivationCode,
  generateExecutiveActivationDocket,
} from '../../services/executiveActivationService';
import { getPermissionsForRole } from '../../services/permissions';

interface ExecutiveActivationModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  onRoleActivated: (newRole: UserRole) => void;
}

export const ExecutiveActivationModal: React.FC<ExecutiveActivationModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onRoleActivated,
}) => {
  const isAdmin = currentUser.role === 'administrator';
  const isAlreadyED = currentUser.role === 'executive_director';

  const [activeTab, setActiveTab] = useState<'redeem' | 'generate'>('redeem');

  // Redeem form state
  const [activationCodeInput, setActivationCodeInput] = useState('');
  const [isActivating, setIsActivating] = useState(false);
  const [activationError, setActivationError] = useState<string | null>(null);
  const [activationSuccess, setActivationSuccess] = useState<string | null>(null);

  // Generate docket form state (Admin only)
  const [recipientEmailInput, setRecipientEmailInput] = useState('');
  const [expirationHours, setExpirationHours] = useState(24);
  const [isGeneratingDocket, setIsGeneratingDocket] = useState(false);
  const [generatedCodeResult, setGeneratedCodeResult] = useState<{
    code: string;
    docketId: string;
    expiresAt: string;
    email: string;
  } | null>(null);
  const [generateError, setGenerateError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  if (!isOpen) return null;

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activationCodeInput.trim()) return;

    setIsActivating(true);
    setActivationError(null);
    setActivationSuccess(null);

    try {
      const res = await redeemActivationCode(activationCodeInput.trim());
      if (res.success && res.role) {
        setActivationSuccess(
          res.message ||
            'Executive Director access activated successfully. Institutional oversight and executive briefings unlocked.'
        );
        onRoleActivated('executive_director');
      } else {
        setActivationError(
          res.error || 'Failed to activate Executive Director credentials.'
        );
      }
    } catch (err: any) {
      setActivationError(err.message || 'Network error reaching activation service.');
    } finally {
      setIsActivating(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientEmailInput.trim()) return;

    setIsGeneratingDocket(true);
    setGenerateError(null);
    setGeneratedCodeResult(null);

    try {
      const res = await generateExecutiveActivationDocket(
        recipientEmailInput.trim(),
        expirationHours
      );
      if (res.success && res.activationCode) {
        setGeneratedCodeResult({
          code: res.activationCode,
          docketId: res.docketId || '',
          expiresAt: res.expiresAt || '',
          email: res.recipientEmail || recipientEmailInput,
        });
      } else {
        setGenerateError(res.error || 'Failed to generate activation docket.');
      }
    } catch (err: any) {
      setGenerateError(err.message || 'Error generating activation docket.');
    } finally {
      setIsGeneratingDocket(false);
    }
  };

  const copyToClipboard = () => {
    if (!generatedCodeResult) return;
    navigator.clipboard.writeText(generatedCodeResult.code);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#0F2137] text-white">
              <KeyRound className="h-5 w-5 text-[#D49A3D]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#D49A3D]">
                  Institutional Identity Gateway
                </span>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                <span className="text-[10px] text-slate-500">EAI Governance</span>
              </div>
              <h2 className="text-base font-serif font-bold text-slate-900 dark:text-slate-100">
                Executive Director Access & Activation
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

        {/* Admin Tab Switcher if user is admin */}
        {isAdmin && (
          <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/40 p-1.5 gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('redeem')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                activeTab === 'redeem'
                  ? 'bg-white dark:bg-slate-800 text-[#0F2137] dark:text-[#D49A3D] shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Redeem Activation Code
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('generate')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                activeTab === 'generate'
                  ? 'bg-white dark:bg-slate-800 text-[#0F2137] dark:text-[#D49A3D] shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Issue Activation Docket (Admin)
            </button>
          </div>
        )}

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {activeTab === 'redeem' ? (
            <div className="space-y-4">
              {isAlreadyED && (
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2.5">
                  <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0" />
                  <div>
                    <strong>Executive Director Active:</strong> Your current session possesses authenticated Executive Director authority and institutional oversight privileges.
                  </div>
                </div>
              )}

              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                To activate Executive Director credentials, submit your single-use, cryptographically verified activation code issued by the EAI project administrator.
              </p>

              <form onSubmit={handleRedeem} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Single-Use Activation Code
                  </label>
                  <input
                    type="text"
                    value={activationCodeInput}
                    onChange={(e) => setActivationCodeInput(e.target.value.toUpperCase())}
                    placeholder="EAI-ED-XXXX-XXXX-XXXX"
                    className="w-full px-3.5 py-2.5 font-mono text-sm uppercase rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 tracking-wider focus:outline-hidden focus:border-[#D49A3D]"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    Format: <code className="font-mono">EAI-ED-XXXX-XXXX-XXXX</code> (Single-use, time-limited, bound to your email: <strong>{currentUser.email}</strong>)
                  </p>
                </div>

                {activationError && (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-start gap-2.5 animate-in fade-in">
                    <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{activationError}</span>
                  </div>
                )}

                {activationSuccess && (
                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs flex items-start gap-2.5 animate-in fade-in">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{activationSuccess}</span>
                  </div>
                )}

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-[11px] text-slate-500 space-y-1">
                  <div className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Lock className="h-3.5 w-3.5 text-[#D49A3D]" />
                    <span>Server-Enforced Cryptographic Verification</span>
                  </div>
                  <p>
                    Replay protection, expiration, recipient matching, and brute-force rate-limiting are strictly enforced on the server. Privileges cannot be self-assigned.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isActivating || !activationCodeInput.trim()}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#0F2137] hover:bg-[#1E293B] text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  {isActivating ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin text-[#D49A3D]" />
                      <span>Verifying Cryptographic Hash...</span>
                    </>
                  ) : (
                    <>
                      <KeyRound className="h-4 w-4 text-[#D49A3D]" />
                      <span>Redeem & Activate Executive Credentials</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          ) : (
            /* Admin Generator Tab */
            <div className="space-y-4">
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                As a verified Platform Administrator, you may generate a single-use, time-limited activation code bound to the Executive Director&apos;s email address.
              </p>

              <form onSubmit={handleGenerate} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Designated Recipient Email Address
                  </label>
                  <input
                    type="email"
                    value={recipientEmailInput}
                    onChange={(e) => setRecipientEmailInput(e.target.value)}
                    placeholder="executive.director@eai.edu.gh"
                    required
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Validity Window (Hours)
                  </label>
                  <select
                    value={expirationHours}
                    onChange={(e) => setExpirationHours(parseInt(e.target.value, 10))}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  >
                    <option value={12}>12 Hours</option>
                    <option value={24}>24 Hours (Standard)</option>
                    <option value={48}>48 Hours</option>
                    <option value={72}>72 Hours</option>
                  </select>
                </div>

                {generateError && (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>{generateError}</span>
                  </div>
                )}

                {generatedCodeResult && (
                  <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 space-y-2 animate-in fade-in">
                    <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-amber-800 dark:text-amber-300">
                      Single-Use Activation Docket Issued
                    </span>
                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700">
                      <code className="text-sm font-mono font-bold text-[#0F2137] dark:text-[#D49A3D]">
                        {generatedCodeResult.code}
                      </code>
                      <button
                        type="button"
                        onClick={copyToClipboard}
                        className="px-2.5 py-1 text-xs rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center gap-1 hover:bg-slate-200"
                      >
                        {isCopied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                        <span>{isCopied ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <div className="text-[11px] text-slate-500 space-y-0.5">
                      <div>Bound to: <strong>{generatedCodeResult.email}</strong></div>
                      <div>Expires: {new Date(generatedCodeResult.expiresAt).toLocaleString()}</div>
                      <div className="text-[10px] text-amber-700 dark:text-amber-400">
                        * Only the cryptographic hash has been stored in server memory. Record or transmit this code securely.
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isGeneratingDocket || !recipientEmailInput.trim()}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#0F2137] hover:bg-[#1E293B] text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  {isGeneratingDocket ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin text-[#D49A3D]" />
                      <span>Generating Cryptographic Docket...</span>
                    </>
                  ) : (
                    <>
                      <KeyRound className="h-4 w-4 text-[#D49A3D]" />
                      <span>Generate Activation Docket</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
