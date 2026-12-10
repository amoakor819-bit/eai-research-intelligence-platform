import React, { useState, useEffect } from 'react';
import { UserProfile, AuditLogEntry, UserRole } from '../types';
import { DEFAULT_ROLE_PERMISSIONS } from '../services/permissions';
import { getAuthHeaders } from '../services/auth';
import {
  Settings,
  Shield,
  Sliders,
  Sun,
  Moon,
  Lock,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
  FileCheck,
  Database,
  Cpu,
  Layers,
  User,
  Check,
  Search,
  Sparkles,
  Info,
} from 'lucide-react';

export interface SettingsViewProps {
  currentUser: UserProfile;
  auditLogs: AuditLogEntry[];
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSetTheme?: (mode: 'light' | 'dark') => void;
}

interface ServerAdminSettings {
  activeGeminiModel: string;
  antiFabricationSafeguard: boolean;
  allowPublicSubmissions: boolean;
  hasGeminiKey: boolean;
  databaseTarget: string;
  authAuthority: string;
  roleEnforcement: string;
  auditTrailStatus: string;
  serverVersion: string;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  currentUser,
  auditLogs,
  theme,
  onToggleTheme,
  onSetTheme,
}) => {
  const isAdmin = currentUser.role === 'administrator';

  // Navigation tab within settings: default to preferences for non-admins, admin for admins
  const [activeTab, setActiveTab] = useState<'preferences' | 'administration'>(
    isAdmin ? 'administration' : 'preferences'
  );

  // Administrative server state
  const [serverSettings, setServerSettings] = useState<ServerAdminSettings | null>(null);
  const [adminModel, setAdminModel] = useState('gemini-3.8-flash');
  const [antiFabrication, setAntiFabrication] = useState(true);
  const [allowPublicSubmissions, setAllowPublicSubmissions] = useState(false);
  const [isLoadingSettings, setIsLoadingSettings] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [saveErrorMessage, setSaveErrorMessage] = useState<string | null>(null);

  // Audit log search
  const [auditSearchQuery, setAuditSearchQuery] = useState('');

  // Fetch verified server configuration if user is administrator
  useEffect(() => {
    if (!isAdmin) return;

    let isMounted = true;
    async function fetchAdminSettings() {
      setIsLoadingSettings(true);
      try {
        const headers = await getAuthHeaders();
        const res = await fetch('/api/admin/settings', { headers });
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.success && data.settings) {
            setServerSettings(data.settings);
            setAdminModel(data.settings.activeGeminiModel || 'gemini-3.8-flash');
            setAntiFabrication(Boolean(data.settings.antiFabricationSafeguard));
            setAllowPublicSubmissions(Boolean(data.settings.allowPublicSubmissions));
          }
        }
      } catch (err) {
        console.warn('[EAI Settings] Failed to load server settings:', err);
      } finally {
        if (isMounted) setIsLoadingSettings(false);
      }
    }

    fetchAdminSettings();
    return () => {
      isMounted = false;
    };
  }, [isAdmin]);

  const handleSaveAdminSettings = async () => {
    if (!isAdmin) return;

    setSaveStatus('saving');
    setSaveErrorMessage(null);

    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          activeGeminiModel: adminModel,
          antiFabricationSafeguard: antiFabrication,
          allowPublicSubmissions,
        }),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `Server responded with HTTP ${res.status}`);
      }

      const data = await res.json();
      if (data.settings) {
        setServerSettings(data.settings);
      }
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 3500);
    } catch (err: any) {
      setSaveStatus('error');
      setSaveErrorMessage(err.message || 'Failed to persist settings.');
      setTimeout(() => setSaveStatus('idle'), 5000);
    }
  };

  const handleApplyTheme = (mode: 'light' | 'dark') => {
    if (onSetTheme) {
      onSetTheme(mode);
    } else if (theme !== mode) {
      onToggleTheme();
    }
  };

  const rolePermissions = DEFAULT_ROLE_PERMISSIONS[currentUser.role] || {};

  const filteredLogs = auditLogs.filter((log) => {
    if (!auditSearchQuery.trim()) return true;
    const q = auditSearchQuery.toLowerCase();
    return (
      log.action?.toLowerCase().includes(q) ||
      log.details?.toLowerCase().includes(q) ||
      log.actorName?.toLowerCase().includes(q) ||
      log.actorRole?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in duration-300" id="settings-view">
      {/* Top Header & Section Switcher */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#D49A3D]">
                {isAdmin ? 'Governance & Preferences' : 'User Account & Preferences'}
              </span>
              <span className="text-slate-300 dark:text-slate-700">•</span>
              <span className="text-xs text-slate-500 font-mono">
                Role: <strong className="capitalize">{currentUser.role}</strong>
              </span>
            </div>
            <h1 className="font-serif text-2xl font-bold text-[#0F2137] dark:text-slate-100">
              {isAdmin ? 'Platform Settings & Governance' : 'Preferences & Interface Settings'}
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {isAdmin
                ? 'Manage AI model orchestration, anti-fabrication policies, and view institutional audit records.'
                : 'Customize your visual theme, inspect account capabilities, and review institutional data governance.'}
            </p>
          </div>

          {/* Tab Switcher */}
          <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shrink-0 self-start sm:self-center">
            <button
              type="button"
              onClick={() => setActiveTab('preferences')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'preferences'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Sliders className="h-3.5 w-3.5 text-[#D49A3D]" />
              <span>User Preferences</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('administration')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'administration'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {isAdmin ? (
                <Shield className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              ) : (
                <Lock className="h-3.5 w-3.5 text-slate-400" />
              )}
              <span>System Administration</span>
              {!isAdmin && (
                <span className="text-[10px] font-mono px-1 rounded bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                  Restricted
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ACCESS DENIED GUARD: When a non-admin attempts to view System Administration */}
      {activeTab === 'administration' && !isAdmin && (
        <div className="bg-amber-50/80 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800/80 rounded-2xl p-6 sm:p-8 space-y-4 animate-in fade-in duration-200">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-amber-100 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200 shrink-0">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div className="space-y-2">
              <h2 className="text-base font-bold text-amber-950 dark:text-amber-100">
                Access Restricted: Administrator Privileges Required
              </h2>
              <p className="text-xs text-amber-900 dark:text-amber-300 leading-relaxed max-w-2xl">
                System Administration and platform governance settings are restricted to verified
                platform administrators. Your authenticated account is currently assigned the role of{' '}
                <strong className="capitalize font-semibold underline">{currentUser.role}</strong>.
              </p>
              <div className="text-xs text-amber-800 dark:text-amber-400 bg-white/70 dark:bg-slate-900/60 p-3 rounded-xl border border-amber-200 dark:border-amber-900 space-y-1">
                <p className="font-semibold flex items-center gap-1.5">
                  <Info className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                  Role-Based Access Policy:
                </p>
                <p>
                  Staff, researchers, and supervisors cannot configure AI backend parameters, toggle
                  institutional submission permissions, or access privileged administrative endpoints.
                </p>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('preferences')}
                  className="px-4 py-2 rounded-xl bg-[#0F2137] hover:bg-[#1A2E46] text-white text-xs font-semibold shadow-xs transition-colors inline-flex items-center gap-2"
                >
                  <Sliders className="h-3.5 w-3.5 text-[#D49A3D]" />
                  <span>Return to User Preferences</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 1: USER PREFERENCES (Accessible to ALL authenticated roles) */}
      {activeTab === 'preferences' && (
        <div className="space-y-6">
          {/* Visual Theme Selection Panel */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Sun className="h-4 w-4 text-[#D49A3D]" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Interface Visual Theme
                </h2>
              </div>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                Active Theme: <strong className="capitalize text-slate-800 dark:text-slate-200">{theme}</strong>
              </span>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400">
              Select your preferred visual mode. The chosen theme applies instantly across all platform
              workspaces, navigation menus, dialogs, forms, and charts, and is remembered for subsequent sessions.
            </p>

            {/* Interactive Theme Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              {/* Light Mode Card */}
              <div
                onClick={() => handleApplyTheme('light')}
                className={`cursor-pointer rounded-xl p-4 border transition-all text-left flex flex-col justify-between ${
                  theme === 'light'
                    ? 'border-[#D49A3D] bg-amber-50/40 dark:bg-slate-800 ring-2 ring-[#D49A3D]/30 shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-amber-600 shadow-2xs">
                        <Sun className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          Light Institutional Mode
                        </h3>
                        <span className="text-[10px] text-slate-500">Daytime Clarity</span>
                      </div>
                    </div>
                    {theme === 'light' && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-100/70 dark:bg-emerald-950 px-2 py-0.5 rounded-full">
                        <Check className="h-3 w-3" /> Active
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    High-contrast typography over crisp slate-50 backgrounds. Ideal for reviewing dense
                    EMIS datasets, parliamentary bills, and research briefs in well-lit environments.
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-full bg-[#F9FAFC] border border-slate-300 inline-block" />
                    <span className="h-3 w-3 rounded-full bg-white border border-slate-300 inline-block" />
                    <span className="h-3 w-3 rounded-full bg-[#0F2137] inline-block" />
                    <span className="h-3 w-3 rounded-full bg-[#D49A3D] inline-block" />
                  </div>
                  <span className="text-[11px] font-semibold text-[#0F2137] dark:text-[#D49A3D]">
                    {theme === 'light' ? 'Selected' : 'Apply Light'}
                  </span>
                </div>
              </div>

              {/* Dark Mode Card */}
              <div
                onClick={() => handleApplyTheme('dark')}
                className={`cursor-pointer rounded-xl p-4 border transition-all text-left flex flex-col justify-between ${
                  theme === 'dark'
                    ? 'border-[#D49A3D] bg-amber-50/40 dark:bg-slate-800 ring-2 ring-[#D49A3D]/30 shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center text-[#D49A3D] shadow-2xs">
                        <Moon className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                          Dark Midnight Mode
                        </h3>
                        <span className="text-[10px] text-slate-500">Low-Glare Research</span>
                      </div>
                    </div>
                    {theme === 'dark' && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-100/70 dark:bg-emerald-950 px-2 py-0.5 rounded-full">
                        <Check className="h-3 w-3" /> Active
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Low-luminance midnight palette with muted slate-950 surfaces and warm amber accents.
                    Designed to minimize eye strain during extended analytical sessions.
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-full bg-slate-950 border border-slate-700 inline-block" />
                    <span className="h-3 w-3 rounded-full bg-slate-900 border border-slate-700 inline-block" />
                    <span className="h-3 w-3 rounded-full bg-slate-800 inline-block" />
                    <span className="h-3 w-3 rounded-full bg-[#D49A3D] inline-block" />
                  </div>
                  <span className="text-[11px] font-semibold text-[#0F2137] dark:text-[#D49A3D]">
                    {theme === 'dark' ? 'Selected' : 'Apply Dark'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Account Profile & Authorized Role Capabilities */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-[#D49A3D]" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Account Identity &amp; Role Entitlements
                </h2>
              </div>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 capitalize font-semibold">
                {currentUser.role}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 font-mono block">FULL NAME</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5 block truncate">
                  {currentUser.name}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 font-mono block">INSTITUTIONAL EMAIL</span>
                <span className="font-mono text-[11px] text-slate-800 dark:text-slate-200 mt-0.5 block truncate">
                  {currentUser.email}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 font-mono block">DEPARTMENT</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5 block truncate">
                  {currentUser.department || 'Policy Research & Advocacy'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 font-mono block">TITLE</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5 block truncate">
                  {currentUser.title || 'Institutional Contributor'}
                </span>
              </div>
            </div>

            {/* Role Capabilities Breakdown */}
            <div className="pt-2">
              <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                Institutional Capabilities for {currentUser.role.toUpperCase()}:
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-xs">
                <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200/40 dark:border-slate-800">
                  {rolePermissions.canUploadDocuments ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  )}
                  <span className={rolePermissions.canUploadDocuments ? 'text-slate-800 dark:text-slate-200 font-medium' : 'text-slate-400 line-through'}>
                    Upload Institutional Docs
                  </span>
                </div>

                <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200/40 dark:border-slate-800">
                  {rolePermissions.canCreateEvidence ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  )}
                  <span className={rolePermissions.canCreateEvidence ? 'text-slate-800 dark:text-slate-200 font-medium' : 'text-slate-400 line-through'}>
                    Register Matrix Evidence
                  </span>
                </div>

                <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200/40 dark:border-slate-800">
                  {rolePermissions.canCreateResearch ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  )}
                  <span className={rolePermissions.canCreateResearch ? 'text-slate-800 dark:text-slate-200 font-medium' : 'text-slate-400 line-through'}>
                    Compose Research Briefs
                  </span>
                </div>

                <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200/40 dark:border-slate-800">
                  {rolePermissions.canViewExecutiveDashboard ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  )}
                  <span className={rolePermissions.canViewExecutiveDashboard ? 'text-slate-800 dark:text-slate-200 font-medium' : 'text-slate-400 line-through'}>
                    Executive Dashboard View
                  </span>
                </div>

                <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200/40 dark:border-slate-800">
                  {rolePermissions.canViewAuditLogs ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  )}
                  <span className={rolePermissions.canViewAuditLogs ? 'text-slate-800 dark:text-slate-200 font-medium' : 'text-slate-400 line-through'}>
                    Audit Log Inspection
                  </span>
                </div>

                <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200/40 dark:border-slate-800">
                  {isAdmin ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  )}
                  <span className={isAdmin ? 'text-slate-800 dark:text-slate-200 font-medium' : 'text-slate-400 line-through'}>
                    System Administration
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Authentic EAI NGO Institutional Secretariat Profile */}
          <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 text-xs text-slate-600 dark:text-slate-400 space-y-2">
            <div className="flex items-center gap-2 text-slate-900 dark:text-slate-200 font-bold">
              <Shield className="h-4 w-4 text-[#D49A3D]" />
              <span>Educate Africa Institute (EAI) — Non-Governmental Organization</span>
            </div>
            <p>
              EAI is a registered civil-society think-tank and NGO in Ghana. Headquartered at{' '}
              <strong className="text-slate-800 dark:text-slate-200">Nii Tetteh Ankoma street, Accra, Ghana</strong>.
              Inquiries: <span className="font-mono text-slate-700 dark:text-slate-300">+233 54 193 5106 / +233 55 933 6180</span> •{' '}
              <span className="font-mono text-slate-700 dark:text-slate-300">info@educateafricainstitute.org</span>.
            </p>
            <p className="text-[11px] text-slate-500 pt-1">
              Note: Personal preferences are stored locally in your browser and do not modify institutional
              research records or data protection compliance parameters.
            </p>
          </div>
        </div>
      )}

      {/* SECTION 2: SYSTEM ADMINISTRATION (Rendered ONLY when user is administrator) */}
      {activeTab === 'administration' && isAdmin && (
        <div className="space-y-6">
          {/* Architectural Security Notice */}
          <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60 flex items-start gap-3">
            <Shield className="h-5 w-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <div className="text-xs text-blue-900 dark:text-blue-300 leading-relaxed">
              <p className="font-bold">Zero Client-Key Exposure &amp; Server-Side Identity Authorization:</p>
              <p className="mt-0.5">
                All Gemini AI synthesis requests route strictly through the authenticated server proxy (
                <code>/api/research-ai/assist</code>). Server endpoints derive permissions directly from
                verified Firebase ID tokens and server-side Firestore role records.
              </p>
            </div>
          </div>

          {/* Cloud Persistence & Infrastructure Status (Verified claims only) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-[#D49A3D]" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Cloud Persistence &amp; Identity Infrastructure
                </h2>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                Version: {serverSettings?.serverVersion || '2.4.0-enterprise'}
              </span>
            </div>

            <div className="text-xs space-y-2">
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/60">
                <span className="text-slate-600 dark:text-slate-400">Target Database:</span>
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                  {serverSettings?.databaseTarget || 'Cloud Firestore ((default))'}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/60">
                <span className="text-slate-600 dark:text-slate-400">Authentication Authority:</span>
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                  {serverSettings?.authAuthority || 'Firebase Authentication (EAI Provider)'}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/60">
                <span className="text-slate-600 dark:text-slate-400">Role-Based Access Enforcement:</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                  {serverSettings?.roleEnforcement || 'Server-side ID token validation with Firestore user document sync'}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-slate-600 dark:text-slate-400">Audit Trail Logging:</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                  {serverSettings?.auditTrailStatus || 'Firestore collection logging (audit_logs)'}
                </span>
              </div>
            </div>
          </div>

          {/* Research Intelligence Engine Controls */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Sliders className="h-4 w-4 text-[#D49A3D]" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Research Intelligence Engine Governance
                </h2>
              </div>
              {isLoadingSettings && (
                <span className="text-[10px] font-mono text-slate-400 animate-pulse">Syncing...</span>
              )}
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Active Gemini Model Target (Server Managed)
                </label>
                <div className="flex items-center gap-3">
                  <select
                    value={adminModel}
                    onChange={(e) => setAdminModel(e.target.value)}
                    className="w-full max-w-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-slate-100 font-mono"
                  >
                    <option value="gemini-3.8-flash">gemini-3.8-flash (Primary Grounded Synthesizer)</option>
                    <option value="gemini-2.5-pro">gemini-2.5-pro (Deep Empirical Synthesis)</option>
                    <option value="gemini-2.5-flash">gemini-2.5-flash (Standard Speed)</option>
                  </select>
                  <span className="text-[11px] font-mono text-slate-500">
                    Key Status: {serverSettings?.hasGeminiKey ? 'Verified on Server' : 'Missing Env Var'}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between py-2 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    Enforce Strict Anti-Fabrication Safeguard
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Requires server synthesis to reject hallucinated statutes, synthetic citations, or unverified claims.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={antiFabrication}
                  onChange={(e) => setAntiFabrication(e.target.checked)}
                  className="h-4 w-4 rounded text-[#0F2137] focus:ring-[#D49A3D]"
                />
              </div>

              <div className="flex items-center justify-between py-2 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    Allow Open Institutional Submissions
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    When disabled, only verified researchers and supervisors may register new field datasets.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={allowPublicSubmissions}
                  onChange={(e) => setAllowPublicSubmissions(e.target.checked)}
                  className="h-4 w-4 rounded text-[#0F2137] focus:ring-[#D49A3D]"
                />
              </div>

              <div className="pt-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={handleSaveAdminSettings}
                  disabled={saveStatus === 'saving'}
                  className="px-4 py-2 rounded-xl bg-[#0F2137] hover:bg-[#1A2E46] text-white text-xs font-semibold shadow-xs transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#D49A3D]" />
                  <span>{saveStatus === 'saving' ? 'Persisting...' : 'Save Governance Settings'}</span>
                </button>

                {saveStatus === 'saved' && (
                  <p className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 className="h-4 w-4" /> Settings updated on server.
                  </p>
                )}

                {saveStatus === 'error' && (
                  <p className="text-xs font-semibold text-rose-600 flex items-center gap-1">
                    <AlertCircle className="h-4 w-4" /> {saveErrorMessage || 'Error saving settings.'}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Institutional Audit Trail */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <FileCheck className="h-4 w-4 text-[#D49A3D]" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Institutional Audit Trail ({auditLogs.length})
                </h2>
              </div>

              <div className="relative">
                <Search className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={auditSearchQuery}
                  onChange={(e) => setAuditSearchQuery(e.target.value)}
                  placeholder="Filter by actor, action..."
                  className="pl-8 pr-3 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {filteredLogs.length === 0 ? (
                <p className="text-xs text-slate-500 py-3 text-center">
                  No audit log entries found matching criteria.
                </p>
              ) : (
                filteredLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800 text-xs flex items-center justify-between gap-3"
                  >
                    <div>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{log.action}:</span>{' '}
                      <span className="text-slate-600 dark:text-slate-400">{log.details}</span>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                        Actor: {log.actorName || (log as any).userName || 'System'} ({log.actorRole || 'staff'})
                      </p>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono shrink-0">
                      {log.timestamp}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Authenticity Mandate Governance Notice (REPLACING MISLEADING RESET ACTION) */}
          <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
            <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100">
              <Shield className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-sm font-bold">
                Authenticity Reset Status &amp; Decommissioned Seed Paths
              </h2>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              In strict accordance with the EAI Institutional Authenticity Mandate, destructive or restorative
              reset workflows that repopulated simulated projects, mock reports, or synthetic microdata have been
              permanently decommissioned. All platform state is derived exclusively from authentic, verified
              records and authorized Firestore operations.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
