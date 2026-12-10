import React from 'react';
import { UserProfile, UserRole } from '../types';
import {
  User,
  Shield,
  Briefcase,
  Mail,
  Building,
  Key,
  CheckCircle2,
  Lock,
  ChevronRight,
} from 'lucide-react';

interface ProfileViewProps {
  currentUser: UserProfile;
  allUsers: UserProfile[];
  onSwitchUser: (user: UserProfile) => void;
  isDemoMode?: boolean;
  onOpenExecutiveActivation?: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  currentUser,
  allUsers,
  onSwitchUser,
  isDemoMode = false,
  onOpenExecutiveActivation,
}) => {
  const rolePermissions: Record<UserRole, string[]> = {
    executive_director: [
      'High-level institutional strategic governance and directional oversight',
      'Full review and authorization of institutional policy submissions & white papers',
      'Official dispatch of executive correspondence and legislative briefs via institutional email',
      'Issuance and cryptographic signing of formal EAI vector PDF publications',
      'Institutional evidence validation and cross-thematic oversight',
      'Respects privacy boundaries of confidential researcher workspaces',
    ],
    administrator: [
      'Full system governance & organizational policy enforcement',
      'Manage all users, permissions & credentials',
      'Access confidential institutional audit logs',
      'Approve and publish institutional reports & policy briefs',
      'Configure AI intelligence thresholds & models',
    ],
    supervisor: [
      'Charter and supervise advocacy initiatives & research campaigns',
      'Assign tasks & milestone deliverables',
      'Review and sign-off on policy and research dossiers',
      'Upload and classify institutional policies & legal frameworks',
      'Export and publish approved reports & white papers',
    ],
    researcher: [
      'Formulate policy research briefs & evidence frameworks',
      'Upload field survey microdata and execute statistical runs',
      'Draft and edit policy briefs & advocacy reports',
      'Query the Knowledge Centre RAG engine',
      'Manage initiative tasks assigned to self',
    ],
    staff: [
      'Read and access approved institutional documents and advocacy briefs',
      'Browse the central Knowledge Centre and Research Library',
      'View non-restricted campaign and project progress milestones',
      'Submit field feedback on published policy papers',
    ],
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300" id="profile-view">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#D49A3D]">
            User Dossier & Credentials
          </span>
          <span className="text-slate-300 dark:text-slate-700">•</span>
          <span className="text-xs text-slate-500">Role-Based Access Control (RBAC)</span>
        </div>
        <h1 className="font-serif text-2xl font-bold text-[#0F2137] dark:text-slate-100">
          User Profile & Permissions
        </h1>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
          Verified institutional credentials, assigned advocacy directorate, and statutory permission entitlements.
        </p>
      </div>

      {/* Main Profile Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <div className="h-16 w-16 rounded-2xl bg-[#0F2137] text-white flex items-center justify-center font-serif text-2xl font-bold border-2 border-[#D49A3D] shrink-0">
          {currentUser.name.charAt(0)}
        </div>

        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {currentUser.name}
            </h2>
            <span
              className={`text-[10px] font-mono uppercase px-2.5 py-0.5 rounded font-bold ${
                currentUser.role === 'executive_director'
                  ? 'bg-[#0F2137] text-[#D49A3D] border border-[#D49A3D]/40 shadow-xs'
                  : currentUser.role === 'administrator'
                  ? 'bg-purple-100 text-purple-900 dark:bg-purple-950 dark:text-purple-300'
                  : currentUser.role === 'supervisor'
                  ? 'bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-300'
                  : currentUser.role === 'researcher'
                  ? 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {currentUser.role}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-500 dark:text-slate-400 mt-2">
            <div className="flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              <span>{currentUser.email}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Building className="h-3.5 w-3.5 text-slate-400" />
              <span>Department: {currentUser.department}</span>
            </div>
            <div className="flex items-center gap-1.5 font-mono text-[11px]">
              <Key className="h-3.5 w-3.5 text-[#D49A3D]" />
              <span>Officer ID: {currentUser.researcherId || currentUser.id}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-emerald-600" />
              <span>Organization: Educate Africa Institute (EAI) - NGO</span>
            </div>
          </div>
        </div>

        {onOpenExecutiveActivation && (
          <div className="w-full sm:w-auto shrink-0 pt-2 sm:pt-0 sm:border-l sm:border-slate-100 sm:dark:border-slate-800 sm:pl-4">
            <button
              type="button"
              onClick={onOpenExecutiveActivation}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-[#0F2137] text-white text-xs font-semibold border border-[#D49A3D]/40 transition-all shadow-xs"
            >
              <Key className="w-3.5 h-3.5 text-[#D49A3D]" />
              <span>{currentUser.role === 'executive_director' ? 'Executive Director Active' : 'Executive Activation'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Role Permissions Breakdown */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-[#D49A3D]" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Assigned Permissions for: {currentUser.role}
            </h3>
          </div>
          <span className="text-[11px] font-mono text-slate-400">Enforced by RBAC</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {rolePermissions[currentUser.role].map((perm, idx) => (
            <div
              key={idx}
              className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2.5"
            >
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>{perm}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Switch Persona Fast Bar (Demo Mode Only) */}
      {isDemoMode && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                Switch Institutional Demo Persona
              </h3>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Verify how the platform responds under different institutional privilege levels.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 pt-1">
            {allUsers.map((user) => {
              const isCurrent = user.id === currentUser.id;
              return (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => onSwitchUser(user)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    isCurrent
                      ? 'border-[#D49A3D] bg-amber-50/50 dark:bg-slate-800 font-semibold shadow-2xs'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-mono font-bold text-[#D49A3D] uppercase">
                      {user.role}
                    </span>
                    {isCurrent && <span className="h-1.5 w-1.5 rounded-full bg-[#D49A3D]" />}
                  </div>
                  <p className="text-xs text-slate-900 dark:text-slate-100 font-medium truncate">
                    {user.name}
                  </p>
                  <p className="text-[10px] text-slate-400 truncate mt-0.5">
                    {user.department}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
