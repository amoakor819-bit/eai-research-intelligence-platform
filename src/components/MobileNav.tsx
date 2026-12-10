import React, { useState } from 'react';
import { NavigationTab, UserRole } from '../types';
import {
  LayoutDashboard,
  BrainCircuit,
  Microscope,
  FileText,
  BookOpen,
  MoreHorizontal,
  FolderKanban,
  FileCheck,
  BarChart3,
  Bookmark,
  Bell,
  Settings,
  Sliders,
  UserCircle,
  X,
  Scale,
  Database,
  ShieldCheck,
  TrendingUp,
  Sparkles,
  Mail,
} from 'lucide-react';
import { EAILogo } from './EAILogo';

interface MobileNavProps {
  activeTab: NavigationTab;
  onSelectTab: (tab: NavigationTab) => void;
  unreadCount: number;
  userRole: UserRole;
  isExternalDrawerOpen?: boolean;
  onToggleExternalDrawer?: (open: boolean) => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  activeTab,
  onSelectTab,
  unreadCount,
  userRole,
  isExternalDrawerOpen,
  onToggleExternalDrawer,
}) => {
  const [internalDrawerOpen, setInternalDrawerOpen] = useState(false);
  const drawerOpen = isExternalDrawerOpen !== undefined ? isExternalDrawerOpen : internalDrawerOpen;

  const setDrawerOpen = (open: boolean) => {
    if (onToggleExternalDrawer) {
      onToggleExternalDrawer(open);
    } else {
      setInternalDrawerOpen(open);
    }
  };

  const mainTabs: { id: NavigationTab; label: string; icon: React.ElementType }[] = [
    { id: 'research-assistant', label: 'Assistant', icon: Sparkles },
    { id: 'intelligence-hub', label: 'Intelligence', icon: BrainCircuit },
    { id: 'evidence-matrix', label: 'Evidence', icon: ShieldCheck },
    { id: 'policy-advocacy', label: 'Advocacy', icon: FileText },
  ];

  const valueChainStages: { id: NavigationTab; label: string; stage: string; icon: React.ElementType }[] = [
    { id: 'research-assistant', label: 'Research Assistant (Conversational)', stage: 'AI', icon: Sparkles },
    { id: 'data-hub', label: 'Data Hub (Ingestion & Repositories)', stage: '1', icon: Database },
    { id: 'evidence-matrix', label: 'Evidence Matrix (Fact Verification)', stage: '2', icon: ShieldCheck },
    { id: 'intelligence-hub', label: 'Intelligence Hub (Gemini Analytics)', stage: '3', icon: BrainCircuit },
    { id: 'decision-support', label: 'Decision Support (Scenarios & ROI)', stage: '4', icon: TrendingUp },
    { id: 'policy-advocacy', label: 'Policy & Advocacy (Statutory Briefs)', stage: '5', icon: FileText },
  ];

  const coreWorkspaces: { id: NavigationTab; label: string; icon: React.ElementType }[] = [
    { id: 'overview', label: 'Executive Overview', icon: LayoutDashboard },
    { id: 'institutional-messaging', label: 'Institutional Messaging', icon: Mail },
    { id: 'policy-monitoring', label: 'Policy Monitoring Registry', icon: Scale },
    { id: 'research', label: 'Research Dossiers', icon: Microscope },
    { id: 'projects', label: 'Advocacy Projects', icon: FolderKanban },
    { id: 'documents', label: 'Documents Repository', icon: FileText },
    { id: 'knowledge', label: 'Knowledge Centre', icon: BookOpen },
    { id: 'reports', label: 'Published Reports', icon: FileCheck },
    { id: 'research-library', label: 'Research Library', icon: Bookmark },
  ];

  const accountWorkspaces: { id: NavigationTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
    { id: 'profile', label: 'User Profile & Identity', icon: UserCircle },
    {
      id: 'settings',
      label: userRole === 'administrator' ? 'Platform Settings & Governance' : 'Preferences & Interface',
      icon: userRole === 'administrator' ? Settings : Sliders,
    },
  ];

  const handleSelect = (tab: NavigationTab) => {
    onSelectTab(tab);
    setDrawerOpen(false);
  };

  return (
    <>
      {/* Bottom Bar (Mobile Only) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-2 py-1 flex items-center justify-around shadow-sm"
      >
        {mainTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelect(tab.id)}
              className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-lg min-w-[56px] min-h-[44px] transition-colors focus:outline-hidden ${
                isActive
                  ? 'text-[#0F2137] dark:text-[#D49A3D]'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Icon className={`h-5 w-5 ${isActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
              <span className={`text-[10px] mt-0.5 ${isActive ? 'font-bold' : 'font-medium'}`}>
                {tab.label}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          aria-label="Open institutional directorates menu"
          onClick={() => setDrawerOpen(!drawerOpen)}
          className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-lg min-w-[56px] min-h-[44px] transition-colors focus:outline-hidden ${
            drawerOpen || ['projects', 'reports', 'data-analysis', 'decision-support', 'research-library', 'notifications', 'settings', 'profile'].includes(activeTab)
              ? 'text-[#0F2137] dark:text-[#D49A3D]'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <div className="relative">
            <MoreHorizontal className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-[#D49A3D]" />
            )}
          </div>
          <span className="text-[10px] mt-0.5 font-medium">Menu</span>
        </button>
      </nav>

      {/* Expanded Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex flex-col justify-end">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
            onClick={() => setDrawerOpen(false)}
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-label="Institutional Workspaces Menu"
            className="relative z-10 bg-white dark:bg-slate-900 rounded-t-2xl max-h-[85vh] overflow-y-auto border-t border-slate-200 dark:border-slate-800 p-4 shadow-2xl animate-in slide-in-from-bottom duration-200"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <EAILogo size="xs" />
                <h3 className="font-serif font-bold text-sm text-[#0F2137] dark:text-slate-100">
                  Educate Africa Institute
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 py-3">
              {/* Group 1: 5-Stage Value Chain */}
              <div>
                <p className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider px-2 mb-1.5">
                  Sequential Value Chain (5 Stages)
                </p>
                <div className="space-y-1">
                  {valueChainStages.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelect(item.id)}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium min-h-[44px] transition-colors ${
                          isActive
                            ? 'bg-emerald-900 text-white dark:bg-emerald-950 dark:text-emerald-200 shadow-xs'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-[10px] text-emerald-500 font-bold">
                            {item.stage}.
                          </span>
                          <Icon className="h-4 w-4 shrink-0 text-emerald-600" />
                          <span className="text-left">{item.label}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Group 2: Core Workspaces */}
              <div>
                <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-2 mb-1.5">
                  Institutional Workspaces
                </p>
                <div className="space-y-1">
                  {coreWorkspaces.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelect(item.id)}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium min-h-[44px] transition-colors ${
                          isActive
                            ? 'bg-[#0F2137] text-white dark:bg-slate-800 dark:text-[#D49A3D]'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className="h-4 w-4 shrink-0" />
                          <span>{item.label}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Group 3: Account & Administration */}
              <div>
                <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-2 mb-1.5">
                  Account & Settings
                </p>
                <div className="space-y-1">
                  {accountWorkspaces.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelect(item.id)}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium min-h-[44px] transition-colors ${
                          isActive
                            ? 'bg-[#0F2137] text-white dark:bg-slate-800 dark:text-[#D49A3D]'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className="h-4 w-4 shrink-0" />
                          <span>{item.label}</span>
                        </div>
                        {item.badge !== undefined && item.badge > 0 && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-[#D49A3D] text-slate-950 font-bold">
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
              <p className="text-[11px] text-slate-400">
                Educate Africa Institute • Role: <span className="capitalize">{userRole}</span>
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
