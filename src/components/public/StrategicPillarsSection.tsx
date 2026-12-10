import React from 'react';
import { STRATEGIC_PILLARS } from '../../data/strategicPillars';
import { BookOpen, ShieldCheck, Scale, Microscope, CheckCircle2 } from 'lucide-react';

interface StrategicPillarsSectionProps {
  onSelectContact?: () => void;
}

export const StrategicPillarsSection: React.FC<StrategicPillarsSectionProps> = ({ onSelectContact }) => {
  const getPillarIcon = (pillarId: string) => {
    switch (pillarId) {
      case 'Education':
        return BookOpen;
      case 'Social Equality & Justice':
        return ShieldCheck;
      case 'Policy Reform & Advocacy':
        return Scale;
      case 'AI & Emerging Technology':
        return Microscope;
      default:
        return BookOpen;
    }
  };

  const pillarDetails: Record<string, { mandate: string; focusAreas: string[]; deliverable: string }> = {
    Education: {
      mandate:
        'Strengthening foundational learning systems, teacher professional development, and practical STEM pedagogy across African basic and secondary schools.',
      focusAreas: [
        'Curriculum innovation aligned with national benchmarks (NaCCA, GES, GTEC)',
        'Basic school literacy and numeracy instructional reform',
        'Teacher professional development and instructional capacity building',
        'Practical science, technology, engineering, and mathematics (STEM) curricula',
      ],
      deliverable: 'Empirical research dossiers, teaching guides, and pedagogical working papers.',
    },
    'Social Equality & Justice': {
      mandate:
        'Advocating for equitable public resource allocation, gender parity, disability inclusion, and the empowerment of marginalized communities.',
      focusAreas: [
        'Geographic equity in educational funding and infrastructure distribution',
        'Gender inclusion and educational retention initiatives for young women',
        'Disability accessibility and inclusive education support in public schools',
        'Civic protection and human rights advocacy for underserved populations',
      ],
      deliverable: 'Community briefings, equity audits, and inclusive policy frameworks.',
    },
    'Policy Reform & Advocacy': {
      mandate:
        'Translating rigorous research findings into actionable legislative memorandums, citizen advocacy campaigns, and statutory reforms.',
      focusAreas: [
        'Evidence-based legislative petitions and parliamentary submissions',
        'Ministerial memorandums submitted to education and finance ministries',
        'Civil society coalition building for policy reform and public accountability',
        'Systematic tracking and independent monitoring of public policy implementation',
      ],
      deliverable: 'Policy position papers, legislative petitions, and monitoring registries.',
    },
    'AI & Emerging Technology': {
      mandate:
        'Harnessing ethical artificial intelligence, civic open data, and emerging technology tools for African institutional progress.',
      focusAreas: [
        'Civic artificial intelligence tools for educational decision support',
        'Ethical governance frameworks and non-fabrication protocols for automated tools',
        'Open data intelligence and localized evidence matrices for researchers',
        'Digital literacy and responsible technological adoption for educators',
      ],
      deliverable: 'Open evidence schemas, civic AI tools, and technology governance standards.',
    },
  };

  return (
    <section className="py-12 sm:py-16 bg-slate-50 dark:bg-slate-950/40 border-b border-slate-200 dark:border-slate-800 transition-colors" id="strategic-pillars-view">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header */}
        <div className="max-w-3xl space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#D49A3D]">
            <span>Institutional Governance Canon</span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F2137] dark:text-slate-100 tracking-tight">
            The Four Strategic Pillars of EAI
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            All research initiatives, advocacy petitions, field projects, and policy monitoring activities at the Educate
            Africa Institute are organized strictly under four institutional pillars. These pillars reflect our core mission
            and programmatic scope across Ghana and the broader West African sub-region.
          </p>
        </div>

        {/* Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {STRATEGIC_PILLARS.map((pillar) => {
            const Icon = getPillarIcon(pillar.id);
            const details = pillarDetails[pillar.id] || {
              mandate: pillar.description,
              focusAreas: [],
              deliverable: 'Institutional research outputs.',
            };

            return (
              <div
                key={pillar.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  {/* Pillar Top Badge */}
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border ${pillar.colorClass.badge}`}>
                      <Icon className="h-3.5 w-3.5" />
                      <span>{pillar.displayName}</span>
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">Pillar Canon</span>
                  </div>

                  {/* Mandate Statement */}
                  <div>
                    <h3 className="font-serif text-lg font-bold text-[#0F2137] dark:text-slate-100">
                      {pillar.displayName}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                      {details.mandate}
                    </p>
                  </div>

                  {/* Focus Areas List */}
                  <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Key Programmatic Focus Areas
                    </p>
                    <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                      {details.focusAreas.map((area, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#D49A3D] shrink-0 mt-0.5" />
                          <span>{area}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Primary Output Deliverable */}
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 rounded-lg text-xs">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">Deliverables: </span>
                  <span className="text-slate-600 dark:text-slate-300">{details.deliverable}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Partnership / Collaborative Notice */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-[#0F2137] dark:text-slate-100 uppercase tracking-wide">
              Collaborative Research and Coalition Inquiries
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              EAI welcomes empirical research partnerships, educational reform collaborations, and joint civil society initiatives.
            </p>
          </div>
          {onSelectContact && (
            <button
              type="button"
              onClick={onSelectContact}
              className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#0F2137] hover:bg-[#1A2E46] text-white text-xs font-semibold shrink-0 shadow-xs transition-colors"
            >
              Contact EAI Directorate
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
