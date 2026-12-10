import React from 'react';
import { ArrowRight, BookOpen, ShieldCheck, Scale, Microscope, Lock } from 'lucide-react';
import { EAILogo } from '../EAILogo';
import { LazyResearchGlobe } from '../spatial/LazyResearchGlobe';

interface InstitutionalHeroProps {
  onExplorePillars: () => void;
  onOpenPortal: () => void;
  onContactClick: () => void;
}

export const InstitutionalHero: React.FC<InstitutionalHeroProps> = ({
  onExplorePillars,
  onOpenPortal,
  onContactClick,
}) => {
  return (
    <section className="relative overflow-hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 py-12 sm:py-16 lg:py-20 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-8 space-y-6">
            {/* Institutional Badge with Logo */}
            <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#0F2137] dark:text-[#D49A3D]">
              <EAILogo size="xs" />
              <span>Accredited NGO • Nii Tetteh Ankoma street, Accra, Ghana</span>
            </div>

            {/* Primary Institutional Heading */}
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#0F2137] dark:text-slate-100 tracking-tight leading-tight">
              Evidence-Based Research, Educational Reform, and Policy Advocacy
            </h1>

            {/* Factual Institutional Description */}
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Educate Africa Institute (EAI) is an independent non-governmental organization in Ghana dedicated to foundational
              literacy, curriculum advancement, equitable public resources, and evidence-informed public policy.
              We work alongside educators, basic and secondary schools, civil society coalitions, and institutional stakeholders
              to advance sustainable educational and social progress.
            </p>

            {/* Action Button Row */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onExplorePillars}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F2137] hover:bg-[#1A2E46] text-white text-xs font-semibold shadow-xs transition-colors"
              >
                <span>Explore Strategic Pillars</span>
                <ArrowRight className="h-4 w-4 text-[#D49A3D]" />
              </button>

              <button
                type="button"
                onClick={onOpenPortal}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-colors"
              >
                <Lock className="h-4 w-4 text-[#D49A3D]" />
                <span>Fellow &amp; Staff Portal</span>
              </button>

              <button
                type="button"
                onClick={onContactClick}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-slate-600 dark:text-slate-400 hover:text-[#0F2137] dark:hover:text-white text-xs font-semibold transition-colors"
              >
                <span>Contact Institute</span>
              </button>
            </div>
          </div>

          {/* Right: Institutional Seal Plaque or 3D Globe Preview */}
          <div className="lg:col-span-4 flex flex-col items-center text-center p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl relative overflow-hidden">
            <div className="w-full mb-3 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <EAILogo size="xs" />
                <span className="font-serif font-bold text-xs text-[#0F2137] dark:text-white">EAI Research Footprint</span>
              </div>
              <span className="text-[10px] font-mono text-[#D49A3D] bg-[#D49A3D]/10 px-2 py-0.5 rounded border border-[#D49A3D]/30">
                Interactive 3D
              </span>
            </div>
            
            <div className="w-full h-64 relative rounded-xl overflow-hidden">
              <LazyResearchGlobe compact={true} onNavigateToEvidence={onOpenPortal} />
            </div>

            <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 w-full text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
              <span>HQ: Accra, Ghana</span>
              <span className="text-[#D49A3D] font-mono font-bold">8 Regional Hubs</span>
            </div>
          </div>
        </div>

        {/* 4 Pillars Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-12 pt-10 border-t border-slate-100 dark:border-slate-800">
          <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 rounded-lg space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400">
              <BookOpen className="h-4 w-4" />
              <span>1. Education</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Foundational literacy, STEM pedagogy, curriculum innovation, and teacher professional development.
            </p>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 rounded-lg space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
              <span>2. Social Equality &amp; Justice</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Equitable resource distribution, gender inclusion, disability access, and human rights advocacy.
            </p>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 rounded-lg space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-blue-700 dark:text-blue-400">
              <Scale className="h-4 w-4" />
              <span>3. Policy Reform &amp; Advocacy</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Legislative memorandums, policy briefs, and citizen advocacy for institutional accountability.
            </p>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 rounded-lg space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-purple-700 dark:text-purple-400">
              <Microscope className="h-4 w-4" />
              <span>4. AI &amp; Emerging Tech</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Civic data intelligence, ethical AI oversight, and digital literacy frameworks for development.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
