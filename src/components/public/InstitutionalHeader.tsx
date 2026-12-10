import React, { useState } from 'react';
import {
  Shield,
  Menu,
  X,
  Sun,
  Moon,
  Lock,
  ArrowRight,
  BookOpen,
  Info,
  Phone,
  FileText,
  Mail,
  MapPin,
} from 'lucide-react';
import { UserProfile } from '../../types';
import { EAILogo } from '../EAILogo';

interface InstitutionalHeaderProps {
  currentPublicTab: 'home' | 'pillars' | 'about' | 'contact' | 'terms' | 'privacy' | '404';
  onSelectPublicTab: (tab: 'home' | 'pillars' | 'about' | 'contact' | 'terms' | 'privacy' | '404') => void;
  onOpenPortal: () => void;
  currentUser: UserProfile | null;
  onReturnToDashboard?: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export const InstitutionalHeader: React.FC<InstitutionalHeaderProps> = ({
  currentPublicTab,
  onSelectPublicTab,
  onOpenPortal,
  currentUser,
  onReturnToDashboard,
  theme,
  onToggleTheme,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (tab: 'home' | 'pillars' | 'about' | 'contact' | 'terms' | 'privacy') => {
    onSelectPublicTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      {/* Top Institutional Contact Strip */}
      <div className="bg-[#0B1523] text-slate-300 text-[11px] border-b border-slate-800/80 px-4 sm:px-6 lg:px-8 py-1 hidden sm:block select-none">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4 text-slate-400">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3 w-3 text-[#D49A3D]" />
              <span>Nii Tetteh Ankoma street, Accra, Ghana</span>
            </span>
            <span className="text-slate-600">•</span>
            <a
              href="mailto:info@educateafricainstitute.org"
              className="flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <Mail className="h-3 w-3 text-[#D49A3D]" />
              <span className="font-mono">info@educateafricainstitute.org</span>
            </a>
          </div>
          <div className="flex items-center gap-3 text-slate-400">
            <span className="flex items-center gap-1.5 font-mono">
              <Phone className="h-3 w-3 text-[#D49A3D]" />
              <a href="tel:+233541935106" className="hover:text-white transition-colors font-medium">
                +233 54 193 5106
              </a>
              <span className="text-slate-600">/</span>
              <a href="tel:+233559336180" className="hover:text-white transition-colors font-medium">
                +233 55 933 6180
              </a>
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Identity */}
        <div
          onClick={() => handleNav('home')}
          className="flex items-center gap-3 cursor-pointer group"
          id="eai-public-brand"
        >
          <EAILogo size="sm" />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif font-bold text-sm sm:text-base text-[#0F2137] dark:text-slate-100 tracking-tight">
                Educate Africa Institute
              </span>
              <span className="hidden md:inline-flex items-center text-[10px] font-mono uppercase px-1.5 py-0.5 rounded-sm bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                NGO • Ghana
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-none hidden sm:block">
              Promoting Quality Education • Social Equality • Policy Reform
            </p>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav aria-label="Main Navigation" className="hidden lg:flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              currentPublicTab === 'home'
                ? 'text-[#0F2137] dark:text-[#D49A3D] bg-slate-100 dark:bg-slate-800 font-bold'
                : 'hover:text-[#0F2137] dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNav('pillars')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              currentPublicTab === 'pillars'
                ? 'text-[#0F2137] dark:text-[#D49A3D] bg-slate-100 dark:bg-slate-800 font-bold'
                : 'hover:text-[#0F2137] dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50'
            }`}
          >
            Strategic Pillars
          </button>
          <button
            type="button"
            onClick={() => handleNav('about')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              currentPublicTab === 'about'
                ? 'text-[#0F2137] dark:text-[#D49A3D] bg-slate-100 dark:bg-slate-800 font-bold'
                : 'hover:text-[#0F2137] dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50'
            }`}
          >
            About EAI
          </button>
          <button
            type="button"
            onClick={() => handleNav('contact')}
            className={`px-3 py-1.5 rounded-md transition-colors ${
              currentPublicTab === 'contact'
                ? 'text-[#0F2137] dark:text-[#D49A3D] bg-slate-100 dark:bg-slate-800 font-bold'
                : 'hover:text-[#0F2137] dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50'
            }`}
          >
            Contact &amp; Inquiries
          </button>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle color theme"
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4 text-[#D49A3D]" />}
          </button>

          {/* Portal Sign-in / Return to Workspace */}
          {currentUser && onReturnToDashboard ? (
            <button
              type="button"
              onClick={onReturnToDashboard}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#0F2137] hover:bg-[#1A2E46] text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <span>Workspace Portal</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#D49A3D]" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenPortal}
              id="btn-public-portal-login"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0F2137] hover:bg-[#1A2E46] text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <Lock className="h-3.5 w-3.5 text-[#D49A3D]" />
              <span>Portal Sign In</span>
            </button>
          )}

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Close navigation' : 'Open navigation'}
            className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-4 space-y-2 animate-in slide-in-from-top-2 duration-150 shadow-xl">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-medium min-h-[44px] flex items-center gap-2.5 ${
              currentPublicTab === 'home'
                ? 'bg-[#0F2137] text-white dark:bg-slate-800 dark:text-[#D49A3D]'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Info className="h-4 w-4 text-[#D49A3D]" />
            <span>Home</span>
          </button>

          <button
            type="button"
            onClick={() => handleNav('pillars')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-medium min-h-[44px] flex items-center gap-2.5 ${
              currentPublicTab === 'pillars'
                ? 'bg-[#0F2137] text-white dark:bg-slate-800 dark:text-[#D49A3D]'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <BookOpen className="h-4 w-4 text-[#D49A3D]" />
            <span>Strategic Pillars</span>
          </button>

          <button
            type="button"
            onClick={() => handleNav('about')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-medium min-h-[44px] flex items-center gap-2.5 ${
              currentPublicTab === 'about'
                ? 'bg-[#0F2137] text-white dark:bg-slate-800 dark:text-[#D49A3D]'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Shield className="h-4 w-4 text-[#D49A3D]" />
            <span>About EAI</span>
          </button>

          <button
            type="button"
            onClick={() => handleNav('contact')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-medium min-h-[44px] flex items-center gap-2.5 ${
              currentPublicTab === 'contact'
                ? 'bg-[#0F2137] text-white dark:bg-slate-800 dark:text-[#D49A3D]'
                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Phone className="h-4 w-4 text-[#D49A3D]" />
            <span>Contact &amp; Inquiries</span>
          </button>

          {/* Mobile Quick Contact Information */}
          <div className="pt-3 pb-1 px-3 space-y-2 text-[11px] text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-800">
            <div className="flex items-start gap-2">
              <MapPin className="h-3.5 w-3.5 text-[#D49A3D] shrink-0 mt-0.5" />
              <span>Nii Tetteh Ankoma street, Accra, Ghana</span>
            </div>
            <div className="flex items-start gap-2">
              <Phone className="h-3.5 w-3.5 text-[#D49A3D] shrink-0 mt-0.5" />
              <div className="space-y-0.5 font-mono">
                <a href="tel:+233541935106" className="block text-slate-800 dark:text-slate-200 font-semibold underline">
                  +233 54 193 5106
                </a>
                <a href="tel:+233559336180" className="block text-slate-800 dark:text-slate-200 font-semibold underline">
                  +233 55 933 6180
                </a>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 text-[#D49A3D] shrink-0" />
              <a
                href="mailto:info@educateafricainstitute.org"
                className="font-mono text-slate-800 dark:text-slate-200 underline truncate"
              >
                info@educateafricainstitute.org
              </a>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 px-1">
            <button
              type="button"
              onClick={() => handleNav('terms')}
              className="hover:underline"
            >
              Terms of Service
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => handleNav('privacy')}
              className="hover:underline"
            >
              Privacy Policy
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
