import React from 'react';
import { ShieldCheck, Mail, MapPin, Phone } from 'lucide-react';
import { EAILogo } from '../EAILogo';

interface InstitutionalFooterProps {
  onSelectTab: (tab: 'home' | 'pillars' | 'about' | 'contact' | 'terms' | 'privacy') => void;
  onOpenPortal: () => void;
}

export const InstitutionalFooter: React.FC<InstitutionalFooterProps> = ({
  onSelectTab,
  onOpenPortal,
}) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 transition-colors select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-10">
          {/* Column 1: Organization Identity (spans 2 cols on lg) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <EAILogo size="md" />
              <div>
                <span className="font-serif font-bold text-base text-white tracking-tight block">
                  Educate Africa Institute
                </span>
                <span className="text-[11px] text-slate-400 font-medium block">
                  Non-Governmental Organization • Accra, Ghana
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Dedicated to foundational education reform, social equality, evidence-based policy advocacy, and civic
              technology across Ghana and West Africa.
            </p>

            <div className="space-y-2 text-xs text-slate-400 pt-2">
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#D49A3D] shrink-0" />
                <span>Nii Tetteh Ankoma street, Accra, Ghana</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-[#D49A3D] shrink-0" />
                <span className="font-mono text-[11px] flex items-center gap-1.5 flex-wrap">
                  <a href="tel:+233541935106" className="hover:text-white transition-colors">
                    +233 54 193 5106
                  </a>
                  <span className="text-slate-600">/</span>
                  <a href="tel:+233559336180" className="hover:text-white transition-colors">
                    +233 55 933 6180
                  </a>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#D49A3D] shrink-0" />
                <a
                  href="mailto:info@educateafricainstitute.org"
                  className="font-mono text-[11px] hover:text-white transition-colors"
                >
                  info@educateafricainstitute.org
                </a>
              </div>
            </div>
          </div>

          {/* Column 2: Organization Navigation */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Organization
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('about')}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  About EAI
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('pillars')}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Strategic Pillars
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('about')}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Institutional Methodology
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('contact')}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Contact Secretariat
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Strategic Programs */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Strategic Pillars
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('pillars')}
                  className="text-slate-400 hover:text-white transition-colors text-left"
                >
                  1. Education Reform
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('pillars')}
                  className="text-slate-400 hover:text-white transition-colors text-left"
                >
                  2. Social Equality &amp; Justice
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('pillars')}
                  className="text-slate-400 hover:text-white transition-colors text-left"
                >
                  3. Policy Reform &amp; Advocacy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('pillars')}
                  className="text-slate-400 hover:text-white transition-colors text-left"
                >
                  4. AI &amp; Emerging Tech
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Legal & Portal */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Legal &amp; Access
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('privacy')}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('terms')}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Terms &amp; Conditions
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectTab('privacy')}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Cookie &amp; Storage Notice
                </button>
              </li>
              <li className="pt-2">
                <button
                  type="button"
                  onClick={onOpenPortal}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 transition-colors"
                >
                  <span>Fellow &amp; Staff Login</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar with Dynamic Copyright */}
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-400">
          <div>
            <p>
              &copy; {currentYear} Educate Africa Institute (EAI). All rights reserved.
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Registered Non-Governmental Organization • Republic of Ghana
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              Platform designed and built by{' '}
              <a
                href="https://amoakor819-bit.github.io/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#D49A3D] hover:text-white transition-colors font-medium"
              >
                Richard Amoako
              </a>
              .
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <button
              type="button"
              onClick={() => onSelectTab('terms')}
              className="hover:text-white transition-colors"
            >
              Terms of Service
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => onSelectTab('privacy')}
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </button>
            <span>•</span>
            <span className="text-slate-400 font-mono text-[10px]">EAI-GHANA</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
