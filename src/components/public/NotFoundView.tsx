import React from 'react';
import { FileQuestion, Home, ArrowRight, ShieldCheck, BookOpen } from 'lucide-react';

interface NotFoundViewProps {
  onNavigateHome: () => void;
  onNavigatePillars?: () => void;
  onNavigateContact?: () => void;
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({
  onNavigateHome,
  onNavigatePillars,
  onNavigateContact,
}) => {
  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6 animate-in fade-in duration-200">
      <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#0F2137] dark:text-[#D49A3D] shadow-xs">
        <FileQuestion className="h-8 w-8" />
      </div>

      <div className="space-y-2">
        <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#D49A3D]">
          Status 404 • Resource Not Found
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F2137] dark:text-slate-100 tracking-tight">
          Institutional Page Not Found
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
          The requested institutional page, document reference, or portal route could not be located in the Educate Africa Institute archive.
        </p>
      </div>

      {/* Primary Action Controls */}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={onNavigateHome}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F2137] hover:bg-[#1A2E46] text-white text-xs font-semibold shadow-xs transition-colors"
        >
          <Home className="h-4 w-4 text-[#D49A3D]" />
          <span>Return to Homepage</span>
        </button>

        {onNavigatePillars && (
          <button
            type="button"
            onClick={onNavigatePillars}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
          >
            <BookOpen className="h-4 w-4 text-[#D49A3D]" />
            <span>Strategic Pillars</span>
          </button>
        )}
      </div>

      {/* Helpful Directory Links */}
      <div className="pt-8 border-t border-slate-200 dark:border-slate-800 text-left max-w-md mx-auto space-y-3">
        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider text-center">
          Useful Institutional Directories
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          <button
            type="button"
            onClick={onNavigateHome}
            className="p-2.5 rounded-md bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-left hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300 flex items-center justify-between"
          >
            <span>Institutional Overview</span>
            <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
          </button>
          {onNavigateContact && (
            <button
              type="button"
              onClick={onNavigateContact}
              className="p-2.5 rounded-md bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-left hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300 flex items-center justify-between"
            >
              <span>Contact &amp; Inquiries</span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
