import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PrimaryTab,
  SecondaryTab,
  NavigationTab,
  UserRole,
  UserPermissions,
} from '../types';
import {
  Database,
  ShieldCheck,
  BrainCircuit,
  TrendingUp,
  FileText,
  LayoutDashboard,
  Microscope,
  BookOpen,
  FolderKanban,
  FileCheck,
  BarChart3,
  Bookmark,
  Bell,
  Settings,
  Sliders,
  UserCircle,
  ChevronLeft,
  ChevronRight,
  Lock,
  Scale,
  Sparkles,
  ChevronDown,
  Globe,
  Mail,
} from 'lucide-react';
import { hasPermission } from '../services/permissions';

interface SidebarProps {
  activeTab: NavigationTab;
  onSelectTab: (tab: NavigationTab) => void;
  userRole: UserRole;
  userPermissions?: UserPermissions;
  unreadNotificationsCount: number;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

interface NavItemDef {
  id: NavigationTab;
  stageNumber?: number;
  label: string;
  sublabel?: string;
  icon: React.ElementType;
  permissionRequired?: keyof UserPermissions;
  badge?: number | string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  userRole,
  userPermissions,
  unreadNotificationsCount,
  isCollapsed,
  onToggleCollapse,
}) => {
  const [hoveredTab, setHoveredTab] = useState<string | null>(null);
  const [isRegistryExpanded, setIsRegistryExpanded] = useState(true);

  // Exact 5-Stage Value Chain Sequential Core Architecture
  const valueChainStages: NavItemDef[] = [
    {
      id: 'data-hub',
      stageNumber: 1,
      label: 'Data Hub',
      sublabel: 'Ingestion & Repositories',
      icon: Database,
    },
    {
      id: 'evidence-matrix',
      stageNumber: 2,
      label: 'Evidence Matrix',
      sublabel: 'Synthesis & Fact Verification',
      icon: ShieldCheck,
    },
    {
      id: 'intelligence-hub',
      stageNumber: 3,
      label: 'Intelligence Hub',
      sublabel: 'Gemini Analytics & Insights',
      icon: BrainCircuit,
    },
    {
      id: 'decision-support',
      stageNumber: 4,
      label: 'Decision Support',
      sublabel: 'Scenarios & Predictive ROI',
      icon: TrendingUp,
    },
    {
      id: 'policy-advocacy',
      stageNumber: 5,
      label: 'Policy & Advocacy',
      sublabel: 'Automated Briefs & Action',
      icon: FileText,
    },
  ];

  // Institutional Workspace Dockets
  const institutionalRegistryItems: NavItemDef[] = [
    {
      id: 'overview',
      label: 'Executive Overview',
      icon: LayoutDashboard,
    },
    {
      id: 'policy-monitoring',
      label: 'Policy Monitoring',
      icon: Scale,
    },
    {
      id: 'research',
      label: 'Research Briefs',
      icon: Microscope,
      permissionRequired: 'canCreateResearch',
    },
    {
      id: 'documents',
      label: 'Institutional Docs',
      icon: FileText,
      permissionRequired: 'canUploadDocuments',
    },
    {
      id: 'knowledge',
      label: 'Knowledge Centre',
      icon: BookOpen,
    },
    {
      id: 'projects',
      label: 'Advocacy Projects',
      icon: FolderKanban,
    },
    {
      id: 'reports',
      label: 'Published Reports',
      icon: FileCheck,
    },
    {
      id: 'research-library',
      label: 'Research Library',
      icon: Bookmark,
    },
    {
      id: 'institutional-messaging',
      label: 'Institutional Email',
      icon: Mail,
      permissionRequired: 'canSendInstitutionalEmail',
    },
  ];

  const secondaryNavItems: NavItemDef[] = [
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      badge: unreadNotificationsCount > 0 ? unreadNotificationsCount : undefined,
    },
    {
      id: 'settings',
      label: userRole === 'administrator' ? 'Platform Settings' : 'Preferences',
      icon: userRole === 'administrator' ? Settings : Sliders,
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: UserCircle,
    },
  ];

  return (
    <aside
      className={`sticky top-0 h-screen flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-all duration-200 select-none z-30 shrink-0 ${
        isCollapsed ? 'w-18' : 'w-64'
      }`}
      id="eai-sidebar"
    >
      {/* Sidebar Header & Collapse Toggle */}
      <div className="flex items-center justify-between px-3 py-3 border-b border-slate-100 dark:border-slate-800">
        {!isCollapsed && (
          <div className="pl-2">
            <span className="text-[10px] font-mono uppercase tracking-widest font-bold text-emerald-800 dark:text-emerald-400">
              EAI VALUE CHAIN
            </span>
          </div>
        )}
        <motion.button
          whileTap={{ scale: 0.95 }}
          type="button"
          onClick={onToggleCollapse}
          title={isCollapsed ? 'Expand navigation' : 'Collapse navigation'}
          aria-label={isCollapsed ? 'Expand navigation' : 'Collapse navigation'}
          className={`p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ${
            isCollapsed ? 'mx-auto' : ''
          }`}
        >
          {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </motion.button>
      </div>

      {/* Nav Content */}
      <div className="flex-1 overflow-y-auto py-2 px-2 space-y-4">
        {/* Primary Flagship: Global Research Assistant */}
        <div className="space-y-1">
          {!isCollapsed && (
            <div className="px-3 pb-1 pt-1">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500 font-mono">
                Primary Assistant
              </span>
            </div>
          )}

          {(() => {
            const isActive = activeTab === 'research-assistant';
            const isHovered = hoveredTab === 'research-assistant';

            return (
              <motion.button
                whileTap={{ scale: 0.98 }}
                type="button"
                onMouseEnter={() => setHoveredTab('research-assistant')}
                onMouseLeave={() => setHoveredTab(null)}
                onClick={() => onSelectTab('research-assistant')}
                title={isCollapsed ? 'Research Assistant (Conversational Intelligence)' : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors relative text-left group ${
                  isActive
                    ? 'text-emerald-950 dark:text-emerald-100 font-semibold shadow-2xs'
                    : 'text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-slate-100'
                } ${isCollapsed ? 'justify-center px-0' : ''}`}
              >
                {isHovered && !isActive && (
                  <motion.div
                    layoutId="sidebar-hover-pill"
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15, ease: 'easeOut' }}
                    className="absolute inset-0 bg-slate-100/80 dark:bg-slate-800/60 rounded-lg -z-10"
                  />
                )}

                {isActive && (
                  <motion.div
                    layoutId="sidebar-active-pill"
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                    className="absolute inset-0 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/80 rounded-lg -z-10"
                  />
                )}

                {isActive && (
                  <div className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-emerald-600" />
                )}

                <div className="relative shrink-0 flex items-center justify-center">
                  <Sparkles
                    className={`h-4 w-4 transition-colors ${
                      isActive
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-emerald-600 dark:text-emerald-400 group-hover:text-emerald-700'
                    }`}
                  />
                </div>

                {!isCollapsed && (
                  <div className="flex-1 truncate">
                    <div className="flex items-center justify-between">
                      <span className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">
                        Research Assistant
                      </span>
                      <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 bg-emerald-100/60 dark:bg-emerald-950 px-1.5 py-0.2 rounded">
                        Global
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate leading-tight mt-0.5">
                      Conversational Intelligence
                    </p>
                  </div>
                )}
              </motion.button>
            );
          })()}

          {/* Global Source Registry (Phase 3 Part 2) */}
          {(() => {
            const isActive = activeTab === 'source-registry';
            const isHovered = hoveredTab === 'source-registry';

            return (
              <motion.button
                whileTap={{ scale: 0.98 }}
                type="button"
                onMouseEnter={() => setHoveredTab('source-registry')}
                onMouseLeave={() => setHoveredTab(null)}
                onClick={() => onSelectTab('source-registry')}
                title={isCollapsed ? 'Global Source Registry' : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors relative text-left group ${
                  isActive
                    ? 'text-emerald-950 dark:text-emerald-100 font-semibold shadow-2xs'
                    : 'text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-slate-100'
                } ${isCollapsed ? 'justify-center px-0' : ''}`}
              >
                {isHovered && !isActive && (
                  <motion.div
                    layoutId="sidebar-hover-pill"
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15, ease: 'easeOut' }}
                    className="absolute inset-0 bg-slate-100/80 dark:bg-slate-800/60 rounded-lg -z-10"
                  />
                )}

                {isActive && (
                  <motion.div
                    layoutId="sidebar-active-pill"
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                    className="absolute inset-0 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/80 rounded-lg -z-10"
                  />
                )}

                {isActive && (
                  <div className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-emerald-600" />
                )}

                <div className="relative shrink-0 flex items-center justify-center">
                  <Globe
                    className={`h-4 w-4 transition-colors ${
                      isActive
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-500 dark:text-slate-400 group-hover:text-emerald-600'
                    }`}
                  />
                </div>

                {!isCollapsed && (
                  <div className="flex-1 truncate">
                    <div className="flex items-center justify-between">
                      <span className="truncate text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Source Registry
                      </span>
                      <span className="text-[9px] font-mono px-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                        Tier 1-5
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate leading-tight mt-0.5">
                      Statutory, Scholarly &amp; Data
                    </p>
                  </div>
                )}
              </motion.button>
            );
          })()}
        </div>

        {/* Core Architecture: The 5-Stage Value Chain */}
        <div className="space-y-1">
          {!isCollapsed && (
            <div className="px-3 pb-1 pt-1 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-2">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500 font-mono">
                Sequential Matrix
              </span>
              <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                5 Stages
              </span>
            </div>
          )}

          {valueChainStages.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const isHovered = hoveredTab === item.id;

            return (
              <motion.button
                whileTap={{ scale: 0.98 }}
                key={item.id}
                type="button"
                onMouseEnter={() => setHoveredTab(item.id)}
                onMouseLeave={() => setHoveredTab(null)}
                onClick={() => onSelectTab(item.id)}
                title={isCollapsed ? `${item.stageNumber}. ${item.label} (${item.sublabel})` : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors relative text-left group ${
                  isActive
                    ? 'text-emerald-950 dark:text-emerald-100 font-semibold shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100'
                } ${isCollapsed ? 'justify-center px-0' : ''}`}
              >
                {/* Horizontal slide-in backing pill on hover */}
                {isHovered && !isActive && (
                  <motion.div
                    layoutId="sidebar-hover-pill"
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15, ease: 'easeOut' }}
                    className="absolute inset-0 bg-slate-100/80 dark:bg-slate-800/60 rounded-lg -z-10"
                  />
                )}

                {/* Active Background Pill */}
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active-pill"
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                    className="absolute inset-0 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/80 rounded-lg -z-10"
                  />
                )}

                {/* Left Active Accent Line */}
                {isActive && (
                  <div className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-emerald-600" />
                )}

                <div className="relative shrink-0 flex items-center justify-center">
                  <Icon
                    className={`h-4 w-4 transition-colors ${
                      isActive
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-500 dark:text-slate-400 group-hover:text-emerald-600'
                    }`}
                  />
                </div>

                {!isCollapsed && (
                  <div className="flex-1 truncate">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[10px] text-emerald-700 dark:text-emerald-400 font-bold">
                        {item.stageNumber}.
                      </span>
                      <span className="truncate text-xs font-semibold">{item.label}</span>
                    </div>
                    {item.sublabel && (
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate leading-tight">
                        {item.sublabel}
                      </p>
                    )}
                  </div>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Secondary: Institutional Registry & Workspaces */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
          {!isCollapsed && (
            <button
              type="button"
              onClick={() => setIsRegistryExpanded(!isRegistryExpanded)}
              className="w-full px-3 py-1 flex items-center justify-between text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500 font-mono hover:text-slate-600"
            >
              <span>Workspaces</span>
              <ChevronDown
                className={`h-3 w-3 transition-transform ${
                  isRegistryExpanded ? 'rotate-180' : ''
                }`}
              />
            </button>
          )}

          {(!isCollapsed ? isRegistryExpanded : true) &&
            institutionalRegistryItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const isHovered = hoveredTab === item.id;
              const hasAccess = item.permissionRequired
                ? hasPermission(userPermissions, item.permissionRequired)
                : true;

              return (
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setHoveredTab(item.id)}
                  onMouseLeave={() => setHoveredTab(null)}
                  onClick={() => onSelectTab(item.id)}
                  disabled={!hasAccess}
                  title={isCollapsed ? item.label : undefined}
                  className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-lg text-xs transition-colors relative text-left group ${
                    isActive
                      ? 'text-slate-900 dark:text-slate-100 font-semibold bg-slate-100 dark:bg-slate-800'
                      : hasAccess
                      ? 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                      : 'text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-50'
                  } ${isCollapsed ? 'justify-center px-0' : ''}`}
                >
                  {isHovered && !isActive && (
                    <div className="absolute inset-0 bg-slate-50 dark:bg-slate-800/40 rounded-lg -z-10" />
                  )}

                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isActive ? 'text-slate-900 dark:text-slate-100' : 'text-slate-400'
                    }`}
                  />

                  {!isCollapsed && (
                    <div className="flex-1 flex items-center justify-between truncate">
                      <span className="truncate text-[11px]">{item.label}</span>
                      {!hasAccess && <Lock className="h-3 w-3 text-slate-400 shrink-0" />}
                    </div>
                  )}
                </motion.button>
              );
            })}
        </div>

        {/* System & Profile Tools */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
          {secondaryNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <motion.button
                whileTap={{ scale: 0.98 }}
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                title={isCollapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-lg text-xs transition-colors relative text-left ${
                  isActive
                    ? 'text-slate-900 dark:text-slate-100 font-semibold bg-slate-100 dark:bg-slate-800'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                } ${isCollapsed ? 'justify-center px-0' : ''}`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                {!isCollapsed && (
                  <div className="flex-1 flex items-center justify-between truncate">
                    <span className="truncate text-[11px]">{item.label}</span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                        {item.badge}
                      </span>
                    )}
                  </div>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Institutional Footer Badge */}
      {!isCollapsed && (
        <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 text-[10px] font-mono text-slate-400 flex items-center justify-between">
          <span>EAI Matrix v2.4</span>
          <span className="text-emerald-700 dark:text-emerald-400 font-semibold">6 Sectors Active</span>
        </div>
      )}
    </aside>
  );
};
