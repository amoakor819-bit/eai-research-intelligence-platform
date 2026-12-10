import React, { useState } from 'react';
import { UserRole, UserProfile } from '../types';
import {
  KeyRound,
  Mail,
  Lock,
  User,
  AlertCircle,
  CheckCircle2,
  X,
  ArrowRight,
  Info,
  Loader2,
  Globe,
  Sparkles,
  AlertTriangle,
  Copy,
  Check,
} from 'lucide-react';
import { INSTITUTIONAL_DEMO_PROFILES } from '../services/auth';
import { EAILogo } from './EAILogo';
import { isFirebaseInitialized, getFirebaseStatus } from '../services/firebase';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile | null;
  onLoginCustom: (email: string, name?: string, role?: UserRole) => void;
  onSelectRole: (role: UserRole) => void;
  onFirebaseSignIn?: (email: string, pass: string) => Promise<void>;
  onFirebaseSignUp?: (email: string, pass: string, name?: string) => Promise<void>;
  onFirebaseGoogleSignIn?: () => Promise<void>;
  onFirebasePasswordReset?: (email: string) => Promise<void>;
  isDemoMode?: boolean;
  canClose?: boolean;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onLoginCustom,
  onSelectRole,
  onFirebaseSignIn,
  onFirebaseSignUp,
  onFirebaseGoogleSignIn,
  onFirebasePasswordReset,
  isDemoMode = false,
  canClose = true,
}) => {
  const firebaseReady = isFirebaseInitialized();
  const firebaseStatus = getFirebaseStatus();

  // Tabs: 'demo' | 'signin' | 'signup' | 'reset'
  const [activeTab, setActiveTab] = useState<'demo' | 'signin' | 'signup' | 'reset'>(
    firebaseReady ? 'signin' : 'demo'
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [demoRole, setDemoRole] = useState<UserRole>('researcher');
  const [resetSent, setResetSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [unauthorizedDomain, setUnauthorizedDomain] = useState<string | null>(null);
  const [copiedDomain, setCopiedDomain] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please specify both institutional email and password.');
      return;
    }
    setErrorMsg('');
    setIsLoading(true);

    try {
      if (firebaseReady && onFirebaseSignIn) {
        await onFirebaseSignIn(email, password);
        onClose();
      } else {
        // Fallback demo mode login
        onLoginCustom(email, name || undefined, demoRole);
        onClose();
      }
    } catch (err: any) {
      console.warn('[EAI Auth] Sign in notice:', err?.message || err);
      if (err?.code === 'auth/invalid-credential' || err?.code === 'auth/user-not-found' || err?.code === 'auth/wrong-password') {
        setErrorMsg('Invalid institutional credentials. Please check your email and password, or register below.');
      } else if (err?.code === 'auth/too-many-requests') {
        setErrorMsg('Access temporarily paused due to repeated attempts. Please reset password or try again later.');
      } else {
        setErrorMsg(err?.message || 'Authentication failed. Please verify credentials.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please enter an institutional email and password.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    setErrorMsg('');
    setIsLoading(true);

    try {
      if (firebaseReady && onFirebaseSignUp) {
        await onFirebaseSignUp(email, password, name);
        onClose();
      } else {
        onLoginCustom(email, name || undefined, 'staff');
        onClose();
      }
    } catch (err: any) {
      console.warn('[EAI Auth] Registration notice:', err?.message || err);
      if (err?.code === 'auth/email-already-in-use') {
        setErrorMsg('An institutional account with this email already exists. Please Sign In instead.');
      } else if (err?.code === 'auth/invalid-email') {
        setErrorMsg('Please enter a valid institutional email address.');
      } else if (err?.code === 'auth/weak-password') {
        setErrorMsg('Password should be at least 6 characters.');
      } else {
        setErrorMsg(err?.message || 'Failed to register institutional account.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (!firebaseReady || !onFirebaseGoogleSignIn) {
      setErrorMsg('Firebase Google Sign-In is unavailable in Demo Mode.');
      return;
    }
    setErrorMsg('');
    setUnauthorizedDomain(null);
    setIsLoading(true);
    try {
      await onFirebaseGoogleSignIn();
      onClose();
    } catch (err: any) {
      if (err?.code === 'auth/unauthorized-domain' || err?.message?.includes('auth/unauthorized-domain')) {
        const host = err?.domain || (typeof window !== 'undefined' ? window.location.hostname : 'current domain');
        console.warn(`[EAI Auth] Google Sign-In requires domain authorization in Firebase Console: "${host}"`);
        setUnauthorizedDomain(host);
        setErrorMsg('');
      } else if (err?.code === 'auth/popup-closed-by-user' || err?.code === 'auth/cancelled-popup-request') {
        console.info('[EAI Auth] Google Sign-In window closed by user.');
        setErrorMsg('Google Sign-in was cancelled. You can sign in using Institutional Email & Password below.');
      } else if (err?.code === 'auth/popup-blocked') {
        console.warn('[EAI Auth] Google Sign-In popup blocked by browser.');
        setErrorMsg('Browser popup was blocked. Please permit popups or use Institutional Email & Password below.');
      } else {
        console.warn('[EAI Auth] Google Sign-in notice:', err?.message || err);
        setErrorMsg(err?.message || 'Google Authentication cancelled or failed.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setErrorMsg('Please specify your registered institutional email address.');
      return;
    }
    setErrorMsg('');
    setIsLoading(true);

    try {
      if (firebaseReady && onFirebasePasswordReset) {
        await onFirebasePasswordReset(email);
      }
      setResetSent(true);
    } catch (err: any) {
      console.warn('[EAI Auth] Password reset notice:', err?.message || err);
      if (err?.code === 'auth/user-not-found') {
        setErrorMsg('No registered account was found with that institutional email address.');
      } else {
        setErrorMsg(err?.message || 'Failed to dispatch password reset email.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs transition-opacity"
        onClick={canClose ? onClose : undefined}
      />

      <div
        className="relative z-10 w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95"
        id="eai-auth-portal-modal"
      >
        {/* Institutional Top Header */}
        <div className="bg-[#0F2137] text-white p-6 relative">
          {canClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          )}

          <div className="flex items-center gap-3">
            <EAILogo size="md" />
            <div>
              <h2 className="font-serif font-bold text-lg text-white leading-tight">
                Educate Africa Institute
              </h2>
              <p className="text-xs text-[#D49A3D] font-medium">
                Research Intelligence Platform • Ghana
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-300">
            {firebaseReady
              ? 'Secure Firebase Authentication & Institutional Cloud Workspace.'
              : 'Institutional research intelligence workspace with Role-Based Access Control.'}
          </p>
        </div>

        {/* Status Banner */}
        {firebaseReady ? (
          <div className="bg-emerald-50 dark:bg-emerald-950/40 border-b border-emerald-200 dark:border-emerald-800/80 px-4 py-2 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="text-[11px] text-emerald-800 dark:text-emerald-300 font-medium">
              Firebase Auth & Cloud Firestore Connected (Project: eai-ai)
            </span>
          </div>
        ) : (
          <div className="bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-800/80 px-4 py-2.5 flex items-start gap-2.5">
            <Info className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-[11px] text-amber-800 dark:text-amber-300 leading-relaxed">
              <strong className="font-semibold">Institutional Demo Mode Active:</strong> Firebase
              environment variables are not configured in this environment. Full role-based
              workspaces are accessible via Demo Personas below.
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
          {firebaseReady ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('signin');
                  setErrorMsg('');
                  setUnauthorizedDomain(null);
                }}
                className={`flex-1 py-2.5 text-xs font-semibold text-center border-b-2 transition-colors ${
                  activeTab === 'signin'
                    ? 'border-[#D49A3D] text-[#0F2137] dark:text-[#D49A3D]'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('signup');
                  setErrorMsg('');
                  setUnauthorizedDomain(null);
                }}
                className={`flex-1 py-2.5 text-xs font-semibold text-center border-b-2 transition-colors ${
                  activeTab === 'signup'
                    ? 'border-[#D49A3D] text-[#0F2137] dark:text-[#D49A3D]'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Register
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('reset');
                  setErrorMsg('');
                  setUnauthorizedDomain(null);
                }}
                className={`flex-1 py-2.5 text-xs font-semibold text-center border-b-2 transition-colors ${
                  activeTab === 'reset'
                    ? 'border-[#D49A3D] text-[#0F2137] dark:text-[#D49A3D]'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Reset
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('demo');
                  setErrorMsg('');
                }}
                className={`flex-1 py-2.5 text-xs font-semibold text-center border-b-2 transition-colors ${
                  activeTab === 'demo'
                    ? 'border-[#D49A3D] text-[#0F2137] dark:text-[#D49A3D]'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Demo Persona Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('signin');
                  setErrorMsg('');
                }}
                className={`flex-1 py-2.5 text-xs font-semibold text-center border-b-2 transition-colors ${
                  activeTab === 'signin'
                    ? 'border-[#D49A3D] text-[#0F2137] dark:text-[#D49A3D]'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Custom Account
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('reset');
                  setErrorMsg('');
                }}
                className={`flex-1 py-2.5 text-xs font-semibold text-center border-b-2 transition-colors ${
                  activeTab === 'reset'
                    ? 'border-[#D49A3D] text-[#0F2137] dark:text-[#D49A3D]'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Password Reset
              </button>
            </>
          )}
        </div>

        {/* Tab 1: Instant Demo Persona Switching */}
        {activeTab === 'demo' && (
          <div className="p-6 space-y-4 max-h-[65vh] overflow-y-auto">
            <div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Switch illustrative role persona to test Role-Based Access Controls (RBAC):
              </p>
            </div>

            <div className="space-y-2.5">
              {INSTITUTIONAL_DEMO_PROFILES.map((profile) => {
                const isCurrent = currentUser?.role === profile.role;
                return (
                  <button
                    key={profile.id}
                    type="button"
                    onClick={() => {
                      onSelectRole(profile.role);
                      onClose();
                    }}
                    className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between group ${
                      isCurrent
                        ? 'border-[#D49A3D] bg-amber-50/50 dark:bg-amber-950/20'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          {profile.name}
                        </span>
                        <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                          {profile.role}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {profile.title} • {profile.department}
                      </p>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">{profile.email}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      {isCurrent ? (
                        <span className="flex items-center gap-1 text-[11px] font-semibold text-[#D49A3D]">
                          <CheckCircle2 className="h-4 w-4" />
                          Active
                        </span>
                      ) : (
                        <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200 group-hover:translate-x-0.5 transition-all" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={onClose}
                className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              >
                Continue with active session
              </button>
            </div>
          </div>
        )}

        {/* Tab 2: Firebase Sign In / Custom Login */}
        {activeTab === 'signin' && (
          <form onSubmit={handleSignIn} className="p-6 space-y-4 max-h-[65vh] overflow-y-auto">
            {errorMsg && (
              <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {firebaseReady && onFirebaseGoogleSignIn && (
              <div>
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isLoading}
                  className="w-full py-2.5 px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-800 dark:text-slate-100 text-xs font-semibold shadow-xs transition-colors flex items-center justify-center gap-2"
                >
                  <Globe className="h-4 w-4 text-blue-500" />
                  <span>Sign In with Google Workspace</span>
                </button>

                {unauthorizedDomain && (
                  <div className="mt-3 p-3.5 rounded-xl bg-amber-50/90 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 space-y-2.5 animate-in fade-in duration-200">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <p className="font-semibold text-amber-950 dark:text-amber-100 text-[12px]">
                          Firebase Domain Authorization Required
                        </p>
                        <p className="text-amber-800 dark:text-amber-300 text-[11px] leading-relaxed">
                          To enable Google Sign-In, add this host domain in the Firebase Console under{' '}
                          <strong className="text-amber-950 dark:text-amber-100">Authentication &gt; Settings &gt; Authorized domains</strong>:
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 p-2 bg-white dark:bg-slate-900 rounded-lg border border-amber-200 dark:border-amber-800/80 font-mono text-[11px]">
                      <span className="truncate select-all text-slate-800 dark:text-slate-200 font-semibold">
                        {unauthorizedDomain}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (navigator.clipboard) {
                            navigator.clipboard.writeText(unauthorizedDomain);
                            setCopiedDomain(true);
                            setTimeout(() => setCopiedDomain(false), 2000);
                          }
                        }}
                        className="shrink-0 flex items-center gap-1 px-2.5 py-1 rounded bg-amber-100 hover:bg-amber-200 dark:bg-amber-900/60 dark:hover:bg-amber-800/60 text-amber-900 dark:text-amber-100 font-sans font-medium text-[10px] transition-colors"
                      >
                        {copiedDomain ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Copy Domain</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="text-[11px] text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 p-2.5 rounded-lg border border-emerald-200 dark:border-emerald-800/60 flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
                      <span>
                        <strong>Immediate Sign-In:</strong> You do not need to wait! Email &amp; Password authentication works immediately without domain authorization. Sign in or register below.
                      </span>
                    </div>
                  </div>
                )}

                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200 dark:border-slate-800" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white dark:bg-slate-900 px-2 text-[10px] text-slate-400 font-medium">
                      Or with institutional credentials
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Institutional Email Address *
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. researcher@educateafricainstitute.org"
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:border-[#D49A3D]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Password *
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:border-[#D49A3D]"
                />
              </div>
            </div>

            {!firebaseReady && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Demo Role Assignment
                </label>
                <select
                  value={demoRole}
                  onChange={(e) => setDemoRole(e.target.value as UserRole)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-[#D49A3D]"
                >
                  <option value="researcher">Researcher</option>
                  <option value="supervisor">Supervisor</option>
                  <option value="administrator">Administrator</option>
                  <option value="staff">Staff</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 rounded-lg bg-[#0F2137] hover:bg-[#1E293B] text-white text-xs font-semibold shadow-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#D49A3D]" />
              ) : (
                <KeyRound className="h-4 w-4 text-[#D49A3D]" />
              )}
              <span>{firebaseReady ? 'Authenticate with Firebase' : 'Authenticate Session'}</span>
            </button>
          </form>
        )}

        {/* Tab 3: Register New Staff / Fellow Account */}
        {activeTab === 'signup' && (
          <form onSubmit={handleSignUp} className="p-6 space-y-4 max-h-[65vh] overflow-y-auto">
            {errorMsg && (
              <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 text-[11px] text-slate-600 dark:text-slate-400">
              <strong className="text-slate-800 dark:text-slate-200 font-medium">RBAC Security Policy:</strong> New accounts are securely provisioned under Firestore with baseline <span className="font-mono text-[#D49A3D]">staff</span> clearance. Supervisors or Administrators can elevate permissions in the Governance console.
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Full Name
              </label>
              <div className="relative">
                <User className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Dr. Ama Mensah"
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:border-[#D49A3D]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Institutional Email Address *
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@educateafricainstitute.org"
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:border-[#D49A3D]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Secure Password * (minimum 6 characters)
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:border-[#D49A3D]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 rounded-lg bg-[#0F2137] hover:bg-[#1E293B] text-white text-xs font-semibold shadow-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#D49A3D]" />
              ) : (
                <Sparkles className="h-4 w-4 text-[#D49A3D]" />
              )}
              <span>Register Institutional Account</span>
            </button>
          </form>
        )}

        {/* Tab 4: Password Reset */}
        {activeTab === 'reset' && (
          <form onSubmit={handlePasswordReset} className="p-6 space-y-4 max-h-[65vh] overflow-y-auto">
            {resetSent ? (
              <div className="text-center py-4 space-y-2">
                <div className="h-10 w-10 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  Password Reset Instructions Dispatched
                </h4>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  A verification link has been sent to <strong>{email}</strong>. Follow the
                  instructions to re-key your institutional account credentials.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setResetSent(false);
                    setActiveTab('signin');
                  }}
                  className="mt-3 px-4 py-1.5 rounded-lg bg-[#0F2137] text-white text-xs font-medium"
                >
                  Back to Sign In
                </button>
              </div>
            ) : (
              <>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Enter your registered institutional email address. An encrypted password reset
                  token will be dispatched to your inbox.
                </p>

                {errorMsg && (
                  <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs">
                    {errorMsg}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Institutional Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. k.mensah@educateafricainstitute.org"
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden focus:border-[#D49A3D]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-2.5 rounded-lg bg-[#0F2137] hover:bg-[#1E293B] text-white text-xs font-semibold shadow-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin text-[#D49A3D]" />
                  ) : (
                    <Mail className="h-4 w-4 text-[#D49A3D]" />
                  )}
                  <span>Send Reset Token</span>
                </button>
              </>
            )}
          </form>
        )}
      </div>
    </div>
  );
};
