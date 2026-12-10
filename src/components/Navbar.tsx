import React, { useState } from 'react';
import {
  UserProfile,
  UserRole,
  NotificationItem,
  NavigationTab,
} from '../types';
import {
  Search,
  Bell,
  Sun,
  Moon,
  Shield,
  CheckCircle2,
  ChevronDown,
  User,
  LogOut,
  ExternalLink,
  Sliders,
  Layers,
  Menu,
  Globe,
  Key,
} from 'lucide-react';
import { EAILogo } from './EAILogo';

interface NavbarProps {
  currentUser: UserProfile;
  allUsers: UserProfile[];
  onSwitchUser: (role: UserRole) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenCommand: () => void;
  notifications: NotificationItem[];
  onSelectTab: (tab: NavigationTab) => void;
  onOpenAuthModal: () => void;
  onLogout: () => void;
  isDemoMode: boolean;
  onOpenMobileDrawer?: () => void;
  onViewPublicSite?: () => void;
  onOpenExecutiveActivation?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  allUsers,
  onSwitchUser,
  theme,
  onToggleTheme,
  onOpenCommand,
  notifications,
  onSelectTab,
  onOpenAuthModal,
  onLogout,
  isDemoMode,
  onOpenMobileDrawer,
  onViewPublicSite,
  onOpenExecutiveActivation,
}) => {
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const getRoleBadgeStyle = (role: UserRole) => {
    switch (role) {
      case 'executive_director':
        return 'bg-[#0F2137] text-[#D49A3D] dark:bg-[#0F2137] dark:text-[#D49A3D] border-[#D49A3D]/50';
      case 'administrator':
        return 'bg-amber-100 text-amber-900 dark:bg-amber-950/80 dark:text-amber-300 border-amber-300/50';
      case 'supervisor':
        return 'bg-purple-100 text-purple-900 dark:bg-purple-950/80 dark:text-purple-300 border-purple-300/50';
      case 'researcher':
        return 'bg-blue-100 text-blue-900 dark:bg-blue-950/80 dark:text-blue-300 border-blue-300/50';
      case 'staff':
        return 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/80 dark:text-emerald-300 border-emerald-300/50';
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between transition-colors shadow-xs">
      {/* Brand & Platform Identity */}
      <div className="flex items-center gap-3">
        <div
          onClick={() => onSelectTab('overview')}
          className="flex items-center gap-3 cursor-pointer group"
          id="eai-brand-header"
        >
          <EAILogo size="sm" />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif font-bold text-sm sm:text-base tracking-tight text-[#0F2137] dark:text-slate-100">
                Educate Africa Institute
              </span>
              {isDemoMode && (
                <span className="hidden lg:inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded-sm bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                  Demo Auth Mode
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-none hidden sm:block">
              Research Intelligence Platform • Ghana
            </p>
          </div>
        </div>
      </div>

      {/* Center Search / Command Palette Launcher */}
      <div className="flex-1 max-w-md mx-4 hidden md:block">
        <button
          type="button"
          onClick={onOpenCommand}
          id="btn-global-search"
          className="w-full flex items-center justify-between px-3.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-xs text-slate-500 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600 transition-all shadow-xs"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5 text-slate-400" />
            <span>Search research, documents, knowledge...</span>
          </span>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono rounded bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600">
            Ctrl + K
          </kbd>
        </button>
      </div>

      {/* Right Utility Controls */}
      <div className="flex items-center gap-1.5 sm:gap-3">
        {/* Mobile search button */}
        <button
          type="button"
          onClick={onOpenCommand}
          aria-label="Open search command palette"
          className="md:hidden p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 min-h-[44px] min-w-[44px] flex items-center justify-center"
        >
          <Search className="h-4 w-4" />
        </button>

        {/* Mobile menu drawer button */}
        {onOpenMobileDrawer && (
          <button
            type="button"
            onClick={onOpenMobileDrawer}
            aria-label="Open mobile navigation menu"
            className="md:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <Menu className="h-5 w-5" />
          </button>
        )}

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
            id="btn-navbar-notifications"
            aria-label="Notifications"
            className="relative p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#D49A3D] ring-2 ring-white dark:ring-slate-900" />
            )}
          </button>

          {notifDropdownOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl py-2 z-50 animate-in fade-in zoom-in-95">
              <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Institutional Notifications
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {unreadCount} unread communications
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setNotifDropdownOpen(false);
                    onSelectTab('notifications');
                  }}
                  className="text-[11px] font-medium text-[#0F2137] dark:text-[#D49A3D] hover:underline"
                >
                  View all
                </button>
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500">
                    No active notifications.
                  </div>
                ) : (
                  notifications.slice(0, 4).map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        setNotifDropdownOpen(false);
                        if (n.linkTab) onSelectTab(n.linkTab);
                      }}
                      className="p-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-medium text-slate-900 dark:text-slate-200">
                          {n.title}
                        </span>
                        {!n.read && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[#D49A3D] shrink-0 mt-1" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2 mt-0.5">
                        {n.message}
                      </p>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 block">
                        {n.timestamp}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Public Website Switcher */}
        {onViewPublicSite && (
          <button
            type="button"
            onClick={onViewPublicSite}
            title="View Public Institutional Website"
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 transition-colors"
          >
            <Globe className="h-3.5 w-3.5 text-[#D49A3D]" />
            <span>Public Site</span>
          </button>
        )}

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={onToggleTheme}
          id="btn-navbar-theme-toggle"
          aria-label="Toggle visual theme"
          className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4 text-[#D49A3D]" />}
        </button>

        {/* User Profile & Role Switcher Popover */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setUserDropdownOpen(!userDropdownOpen)}
            id="btn-navbar-user-menu"
            className="flex items-center gap-2 pl-2 pr-1.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
          >
            <div className="h-7 w-7 rounded-full bg-[#0F2137] text-white flex items-center justify-center font-semibold text-xs border border-[#D49A3D]/40">
              {currentUser.name.charAt(0)}
            </div>
            <div className="text-left hidden lg:block">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 block leading-tight truncate max-w-[120px]">
                {currentUser.name.split(' ')[0]} {currentUser.name.split(' ')[1] || ''}
              </span>
              <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 dark:text-slate-400 block leading-none">
                {currentUser.role}
              </span>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </button>

          {userDropdownOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl py-2 z-50 animate-in fade-in zoom-in-95">
              <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800">
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  {currentUser.name}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {currentUser.email}
                </p>
                <div className="mt-2 flex items-center gap-1.5">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono uppercase font-medium border ${getRoleBadgeStyle(
                      currentUser.role
                    )}`}
                  >
                    {currentUser.role}
                  </span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 truncate">
                    {currentUser.department}
                  </span>
                </div>
              </div>

              {/* Demo Persona Switching (Demo Mode only) */}
              {isDemoMode && (
                <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      Switch Role Persona
                    </span>
                    <span className="text-[9px] font-mono text-[#D49A3D]">Demo Mode</span>
                  </div>
                  <div className="space-y-1">
                    {allUsers.map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => {
                          onSwitchUser(u.role);
                          setUserDropdownOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs transition-colors text-left ${
                          currentUser.id === u.id
                            ? 'bg-slate-100 dark:bg-slate-800 font-semibold text-slate-900 dark:text-slate-100'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <div className="truncate pr-2">
                          <p className="leading-tight truncate">{u.name}</p>
                          <span className="text-[10px] text-slate-400 capitalize">{u.role}</span>
                        </div>
                        {currentUser.id === u.id && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#D49A3D] shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Links */}
              <div className="px-1 py-1 text-xs">
                {onViewPublicSite && (
                  <button
                    type="button"
                    onClick={() => {
                      setUserDropdownOpen(false);
                      onViewPublicSite();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-left"
                  >
                    <Globe className="h-3.5 w-3.5 text-[#D49A3D]" />
                    <span>Public Institutional Website</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setUserDropdownOpen(false);
                    onSelectTab('profile');
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-left"
                >
                  <User className="h-3.5 w-3.5 text-slate-400" />
                  <span>Institutional Profile</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUserDropdownOpen(false);
                    onSelectTab('settings');
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-left"
                >
                  <Sliders className="h-3.5 w-3.5 text-slate-400" />
                  <span>
                    {currentUser.role === 'administrator'
                      ? 'Platform Settings & Governance'
                      : 'Preferences & Interface'}
                  </span>
                </button>
                {onOpenExecutiveActivation && (
                  <button
                    type="button"
                    onClick={() => {
                      setUserDropdownOpen(false);
                      onOpenExecutiveActivation();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-slate-800 dark:text-slate-200 hover:bg-amber-50 dark:hover:bg-slate-800 text-left"
                  >
                    <Key className="h-3.5 w-3.5 text-[#D49A3D]" />
                    <span className="font-medium">
                      {currentUser.role === 'executive_director'
                        ? 'Executive Director Active'
                        : 'Executive Director Portal'}
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setUserDropdownOpen(false);
                    onOpenAuthModal();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-left"
                >
                  <Shield className="h-3.5 w-3.5 text-slate-400" />
                  <span>Authentication Portal</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUserDropdownOpen(false);
                    onLogout();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-left"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out Session</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
