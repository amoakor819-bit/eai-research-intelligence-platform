import React, { useState, useEffect, useRef } from 'react';
import { NavigationTab, UserPermissions, UserRole } from '../types';
import {
  Plus,
  FilePlus,
  FolderPlus,
  Microscope,
  Upload,
  BookOpen,
  BarChart2,
  Scale,
  Layers,
  FileCheck,
  Search,
  X,
} from 'lucide-react';
import { hasPermission } from '../services/permissions';

interface MobileFABProps {
  activeTab: NavigationTab;
  userPermissions?: UserPermissions;
  userRole: UserRole;
  onTriggerAction: (action: string) => void;
  isModalOpen?: boolean;
}

interface ActionItem {
  id: string;
  label: string;
  category: string;
  icon: React.ElementType;
  permissionRequired?: keyof UserPermissions;
  roleRestriction?: UserRole[];
}

export const MobileFAB: React.FC<MobileFABProps> = ({
  activeTab,
  userPermissions,
  userRole,
  onTriggerAction,
  isModalOpen = false,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuOpen]);

  // If a full-screen modal is open, do not render FAB so it never covers modal actions
  if (isModalOpen) {
    return null;
  }

  // Institutional action catalogue
  const allActions: ActionItem[] = [
    {
      id: 'create-project',
      label: 'New Advocacy Project',
      category: 'Research & Operations',
      icon: FolderPlus,
      permissionRequired: 'canCreateProjects',
    },
    {
      id: 'new-research',
      label: 'New Research Dossier',
      category: 'Research & Operations',
      icon: Microscope,
      permissionRequired: 'canCreateResearch',
    },
    {
      id: 'upload-doc',
      label: 'Upload Document',
      category: 'Research & Operations',
      icon: Upload,
      permissionRequired: 'canUploadDocuments',
    },
    {
      id: 'new-policy',
      label: 'Log Policy Observation',
      category: 'Policy & Advocacy',
      icon: Scale,
      permissionRequired: 'canCreatePolicyMonitoring',
    },
    {
      id: 'new-issue',
      label: 'Create Issue Docket',
      category: 'Policy & Advocacy',
      icon: Layers,
      permissionRequired: 'canManageIssues',
    },
    {
      id: 'add-evidence',
      label: 'Submit Evidence Record',
      category: 'Evidence & Data',
      icon: BarChart2,
      permissionRequired: 'canCreateEvidence',
    },
    {
      id: 'generate-report',
      label: 'Generate Official Report',
      category: 'Reporting & Knowledge',
      icon: FileCheck,
      permissionRequired: 'canGenerateReports',
    },
    {
      id: 'new-knowledge',
      label: 'Add Knowledge Resource',
      category: 'Reporting & Knowledge',
      icon: BookOpen,
      permissionRequired: 'canManageKnowledge',
    },
    {
      id: 'open-search',
      label: 'Search Records (Ctrl + K)',
      category: 'Navigation',
      icon: Search,
    },
  ];

  // Filter actions based on RBAC permissions and user role
  const availableActions = allActions.filter((action) => {
    if (action.roleRestriction && !action.roleRestriction.includes(userRole)) {
      return false;
    }
    if (action.permissionRequired && userPermissions) {
      return hasPermission(userPermissions, action.permissionRequired);
    }
    return true;
  });

  const handleSelectAction = (actionId: string) => {
    setMenuOpen(false);
    onTriggerAction(actionId);
  };

  return (
    <div
      ref={menuRef}
      className="fixed bottom-20 right-4 sm:bottom-20 sm:right-6 md:bottom-8 md:right-8 z-30 select-none print:hidden"
      id="eai-floating-action-container"
    >
      {/* Backdrop for mobile */}
      {menuOpen && (
        <div
          className="fixed inset-0 bg-slate-950/40 z-30 md:hidden"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Quick Actions Menu Card */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Institutional Quick Actions"
          className="absolute bottom-14 right-0 z-40 w-72 sm:w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl p-3 space-y-2 animate-in fade-in zoom-in-95 duration-150"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-2 py-1.5 border-b border-slate-100 dark:border-slate-800">
            <div>
              <p className="text-xs font-bold text-[#0F2137] dark:text-slate-100">
                Institutional Actions
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                Role: <span className="capitalize font-semibold">{userRole}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close actions menu"
              className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Action List */}
          <div className="max-h-72 overflow-y-auto space-y-1 pr-1">
            {availableActions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.id}
                  type="button"
                  onClick={() => handleSelectAction(action.id)}
                  className="w-full flex items-center gap-3 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-left transition-colors group"
                >
                  <div className="h-7 w-7 rounded-md bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[#D49A3D] group-hover:bg-[#0F2137] group-hover:text-white dark:group-hover:bg-[#D49A3D] dark:group-hover:text-slate-950 transition-colors shrink-0">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="truncate">
                    <span className="block leading-tight truncate">{action.label}</span>
                    <span className="text-[10px] text-slate-400 block leading-tight">
                      {action.category}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="pt-1.5 border-t border-slate-100 dark:border-slate-800 text-center">
            <span className="text-[10px] text-slate-400">
              Educate Africa Institute • Quick Registry
            </span>
          </div>
        </div>
      )}

      {/* Main Floating Action Button */}
      <button
        type="button"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-expanded={menuOpen}
        aria-haspopup="dialog"
        aria-label={menuOpen ? 'Close institutional actions' : 'Open institutional quick actions'}
        className="flex items-center gap-2 px-3.5 py-3 rounded-full bg-[#0F2137] hover:bg-[#1A2E46] text-white border border-[#D49A3D]/40 shadow-lg active:scale-95 transition-all text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-[#D49A3D] focus:ring-offset-2"
      >
        {menuOpen ? (
          <X className="h-4 w-4 text-white" />
        ) : (
          <Plus className="h-4 w-4 text-[#D49A3D]" />
        )}
        <span className="hidden sm:inline pr-1">
          {menuOpen ? 'Close' : 'Quick Action'}
        </span>
      </button>
    </div>
  );
};

export const FloatingActionButton = MobileFAB;

