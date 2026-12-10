import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  ShieldCheck,
  Building,
  Scale,
  Send,
  Printer,
  Copy,
  Check,
  Bookmark,
  BookmarkCheck,
  Sparkles,
  AlertCircle,
  FileCheck2,
  Calendar,
  Layers,
  Award,
  ChevronRight,
  UserCheck,
} from 'lucide-react';
import { STRATEGIC_PILLARS, StrategicPillar } from '../../data/strategicPillars';
import {
  StructuredPolicyBriefPayload,
  PolicyAdvocacyFormInput,
  AdvocacyDocType,
  PinnedBriefingItem,
} from '../../types/intelligencePlatform';
import { requestPolicyBriefDraft } from '../../services/intelligenceApi';
import { buildHeuristicPolicyBrief } from '../../services/intelligenceHeuristics';

interface PolicyAdvocacyViewProps {
  onPinItem?: (item: PinnedBriefingItem) => void;
  pinnedItems?: PinnedBriefingItem[];
}

export const PolicyAdvocacyView: React.FC<PolicyAdvocacyViewProps> = ({
  onPinItem,
  pinnedItems = [],
}) => {
  // Form State
  const [formInput, setFormInput] = useState<PolicyAdvocacyFormInput>({
    documentType: 'Legislative Petition',
    sector: 'Research and Policy Analysis',
    targetMinistry: 'Parliamentary Select Committee on Education',
    title: 'Urgent Petition on Equitable Distribution of Basic School Learning Materials & Science Apparatus',
    primaryPetitionClause:
      'Mandatory statutory ring-fencing of basic education Capitation Grants under the Annual Budget Funding Amount (ABFA).',
    urgencyLevel: 'Statutory Cycle',
    statutoryBasis:
      '1992 Constitution Article 38(2) & Education Act 2008 (Act 778)',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [briefPayload, setBriefPayload] = useState<StructuredPolicyBriefPayload>(() =>
    buildHeuristicPolicyBrief({})
  );
  const [copied, setCopied] = useState(false);

  // Quick Preset Templates
  const presetTemplates: Array<{
    type: AdvocacyDocType;
    sector: StrategicPillar;
    target: string;
    title: string;
    clause: string;
  }> = [
    {
      type: 'Legislative Petition',
      sector: 'Research and Policy Analysis',
      target: 'Parliament of Ghana (Select Committee on Education)',
      title: 'Statutory Petition on Ring-Fencing of Basic Education Operational Capitation Grants',
      clause: 'Amend the statutory formula under Act 778 to guarantee quarterly frontline disbursements directly to school clusters.',
    },
    {
      type: 'Ministerial Memorandum',
      sector: 'Program Development and Implementation',
      target: 'Ministry of Education & National Council for Curriculum and Assessment (NaCCA)',
      title: 'Policy Memorandum on Standardized Accreditation of Locally Fabricated STEM Apparatus',
      clause: 'Formalize national technical accreditation for micro-science apparatus manufactured by Ghanaian technical universities.',
    },
    {
      type: 'Plain-Language Community Briefing',
      sector: 'Advocacy and Community Engagement',
      target: 'Grassroots Community School Management Committees (SMCs)',
      title: 'Community Guide to School Operational Grants & Parental Oversight Rights',
      clause: 'Provide plain-language transparency metrics so parents can track textbook ratios and Capitation Grant disbursement receipts.',
    },
    {
      type: 'Policy Position Paper',
      sector: 'AI & Emerging Technologies',
      target: 'Ghana Education Service & Ministry of Communications and Digitalisation',
      title: 'Institutional Position Paper on Ethical AI Adoption & Non-Fabrication Standards in Basic Schools',
      clause: 'Establish civic artificial intelligence frameworks protecting pupil privacy and ensuring non-hallucinated instructional materials.',
    },
  ];

  const handleApplyPreset = (preset: (typeof presetTemplates)[0]) => {
    setFormInput((prev) => ({
      ...prev,
      documentType: preset.type,
      sector: preset.sector,
      targetMinistry: preset.target,
      title: preset.title,
      primaryPetitionClause: preset.clause,
    }));
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setLoadingStep('Grounding Statutory Precedents & Empirical Evidence...');

    try {
      const t1 = setTimeout(() => {
        setLoadingStep('Drafting Statutory Prayers & Policy Remedies Table...');
      }, 700);

      const response = await requestPolicyBriefDraft(formInput);
      clearTimeout(t1);

      if (response.payload) {
        setBriefPayload(response.payload);
      }
    } catch (err) {
      console.error('Failed to generate policy brief:', err);
    } finally {
      setIsLoading(false);
      setLoadingStep('');
    }
  };

  const handleCopy = () => {
    const text = `# ${briefPayload.title}
**Docket ID:** ${briefPayload.documentId} | **Type:** ${briefPayload.documentType}
**Target Body:** ${briefPayload.targetMinistry} | **Date:** ${briefPayload.dateGenerated}
**Classification:** ${briefPayload.classification}
**Statutory Authority:** ${briefPayload.statutoryAuthority}

## Executive Summary
${briefPayload.executiveSummary}

## Grounds for Action
${briefPayload.groundsForAction.map((g, i) => `${i + 1}. ${g}`).join('\n')}

## Empirical Findings Cited
${briefPayload.empiricalFindingsCited.map((e) => `- ${e.finding} (${e.source}) [Code: ${e.evidenceCode}]`).join('\n')}

## Proposed Statutory Remedies
${briefPayload.policyRemedies.map((r) => `- **Remedy:** ${r.remedy}\n  **Target:** ${r.targetEntity} | **Timeline:** ${r.timeline}\n  **Budget:** ${r.budgetImpact}`).join('\n\n')}

## Community Impact Clause
${briefPayload.communityImpactClause}

## Official Sign-off
${briefPayload.signoffAuthority.signatory} - ${briefPayload.signoffAuthority.role}
${briefPayload.signoffAuthority.institution}
Seal: ${briefPayload.signoffAuthority.verificationSeal}
`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isPinned = onPinItem && pinnedItems.some((p) => p.id === briefPayload.documentId);

  return (
    <div className="space-y-6">
      {/* Platform Stage Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-medium text-slate-500 dark:text-slate-400">
            <span>Stage 5 of 5</span>
            <span aria-hidden="true">·</span>
            <span className="text-blue-700 dark:text-blue-400 font-semibold">Policy &amp; Advocacy</span>
            <span aria-hidden="true">·</span>
            <span>Automated Statutory Briefs &amp; Whitepapers</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 dark:text-slate-100 mt-1">
            Statutory Policy &amp; Legislative Drafting Canvas
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Compile rigorous, publication-grade legislative petitions, ministerial memorandums, and community briefings grounded in EAI verified registries.
          </p>
        </div>

        {/* Global Action Toolbar */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 transition-colors shadow-2xs"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span>Copied Document!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Docket</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 transition-colors shadow-2xs"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Export PDF Docket</span>
          </button>
        </div>
      </div>

      {/* Split-Panel Workspace: Left Form Controls, Right Publication Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Form Controls (4 cols on lg) */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-2xs space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Scale className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider font-mono">
                Statutory Drafting Controls
              </h2>
            </div>
            <span className="text-[11px] font-mono text-slate-400">Canonical Form</span>
          </div>

          {/* Preset Buttons */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider block">
              Canonical Drafting Templates
            </span>
            <div className="space-y-1.5">
              {presetTemplates.map((p) => (
                <button
                  key={p.title}
                  type="button"
                  onClick={() => handleApplyPreset(p)}
                  className="w-full text-left p-2 rounded-md border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:bg-slate-100 transition-colors group"
                >
                  <div className="flex items-center justify-between text-[11px] font-mono text-blue-600 dark:text-blue-400 font-semibold">
                    <span>{p.type}</span>
                    <ChevronRight className="h-3 w-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate mt-0.5">
                    {p.title}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleGenerate} className="space-y-4">
            {/* Document Type */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Statutory Document Type
              </label>
              <select
                value={formInput.documentType}
                onChange={(e) =>
                  setFormInput({
                    ...formInput,
                    documentType: e.target.value as AdvocacyDocType,
                  })
                }
                className="w-full text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-600"
              >
                <option value="Legislative Petition">Legislative Petition (Parliamentary Article 103)</option>
                <option value="Ministerial Memorandum">Ministerial Policy Memorandum</option>
                <option value="Plain-Language Community Briefing">Plain-Language Community Briefing</option>
                <option value="Policy Position Paper">Comprehensive Policy Position Paper</option>
              </select>
            </div>

            {/* Sector Selector (6 Sectors) */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Institutional Sector
              </label>
              <select
                value={formInput.sector}
                onChange={(e) =>
                  setFormInput({
                    ...formInput,
                    sector: e.target.value as StrategicPillar,
                  })
                }
                className="w-full text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-600"
              >
                {STRATEGIC_PILLARS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.displayName}
                  </option>
                ))}
              </select>
            </div>

            {/* Target Ministry / Body */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Target Statutory Body / Recipient
              </label>
              <input
                type="text"
                value={formInput.targetMinistry}
                onChange={(e) =>
                  setFormInput({ ...formInput, targetMinistry: e.target.value })
                }
                placeholder="e.g. Parliamentary Select Committee on Education"
                className="w-full text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-2.5 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-600"
                required
              />
            </div>

            {/* Docket Title */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Document Title
              </label>
              <input
                type="text"
                value={formInput.title}
                onChange={(e) =>
                  setFormInput({ ...formInput, title: e.target.value })
                }
                className="w-full text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-2.5 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-600"
                required
              />
            </div>

            {/* Primary Petition Clause */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Primary Prayer / Action Clause
              </label>
              <textarea
                rows={3}
                value={formInput.primaryPetitionClause}
                onChange={(e) =>
                  setFormInput({
                    ...formInput,
                    primaryPetitionClause: e.target.value,
                  })
                }
                placeholder="State the explicit statutory prayer or policy request..."
                className="w-full text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-2.5 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-600 leading-relaxed"
                required
              />
            </div>

            {/* Urgency & Statutory Basis */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                  Urgency Level
                </label>
                <select
                  value={formInput.urgencyLevel}
                  onChange={(e) =>
                    setFormInput({
                      ...formInput,
                      urgencyLevel: e.target.value as any,
                    })
                  }
                  className="w-full text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-600"
                >
                  <option value="Statutory Cycle">Statutory Cycle</option>
                  <option value="Emergency Docket">Emergency Docket</option>
                  <option value="General Advocacy">General Advocacy</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                  Statutory Basis
                </label>
                <input
                  type="text"
                  value={formInput.statutoryBasis}
                  onChange={(e) =>
                    setFormInput({ ...formInput, statutoryBasis: e.target.value })
                  }
                  className="w-full text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-600"
                />
              </div>
            </div>

            {/* Submit Action */}
            <motion.button
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-colors disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Sparkles className="h-4 w-4 animate-spin text-blue-200" />
                  <span>Drafting Statutory Document...</span>
                </>
              ) : (
                <>
                  <FileText className="h-4 w-4" />
                  <span>Compile Official Docket</span>
                </>
              )}
            </motion.button>
          </form>
        </div>

        {/* Right Publication Canvas (8 cols on lg) */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xs overflow-hidden">
          {/* Official Letterhead Header */}
          <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 text-center space-y-2 relative">
            <div className="flex items-center justify-between text-left text-xs font-mono text-slate-500 pb-2 border-b border-slate-200/80 dark:border-slate-800">
              <span>{briefPayload.classification}</span>
              <span>DOCKET ID: {briefPayload.documentId}</span>
            </div>

            <div className="pt-2">
              <span className="text-xs font-mono font-bold tracking-widest uppercase text-blue-700 dark:text-blue-400">
                Educate Africa Institute (EAI) - Republic of Ghana
              </span>
              <h2 className="text-lg sm:text-xl font-serif font-bold text-slate-900 dark:text-slate-100 mt-1">
                {briefPayload.title}
              </h2>
              <div className="flex items-center justify-center gap-2 text-xs text-slate-600 dark:text-slate-400 mt-2 font-mono">
                <span>{briefPayload.documentType}</span>
                <span aria-hidden="true">·</span>
                <span>Target: <strong>{briefPayload.targetMinistry}</strong></span>
                <span aria-hidden="true">·</span>
                <span>Date: {briefPayload.dateGenerated}</span>
              </div>
            </div>
          </div>

          {/* Document Body */}
          <div className="p-6 space-y-6 text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-sans">
            {/* Statutory Authority Banner */}
            <div className="p-3 bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 rounded-lg text-xs text-blue-900 dark:text-blue-200 font-mono">
              <strong>Statutory Authority &amp; Jurisdiction: </strong>
              {briefPayload.statutoryAuthority}
            </div>

            {/* 1. Executive Summary */}
            <section className="space-y-2">
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-400">
                1. Executive Problem Statement &amp; Purpose
              </h3>
              <p className="p-3 bg-slate-50 dark:bg-slate-950/50 rounded-lg border border-slate-200/60 dark:border-slate-800">
                {briefPayload.executiveSummary}
              </p>
            </section>

            {/* 2. Grounds for Action */}
            <section className="space-y-2">
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-400">
                2. Documented Statutory &amp; Empirical Grounds for Action
              </h3>
              <div className="space-y-2">
                {briefPayload.groundsForAction.map((ground, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900"
                  >
                    <span className="h-5 w-5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 font-mono font-bold flex items-center justify-center shrink-0 text-[10px]">
                      {idx + 1}
                    </span>
                    <p className="text-slate-700 dark:text-slate-300">{ground}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* 3. Empirical Findings Cited */}
            <section className="space-y-2">
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-400">
                3. Grounded Empirical Findings Cited
              </h3>
              <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-500 uppercase">
                    <tr>
                      <th className="p-2.5">Evidence Code</th>
                      <th className="p-2.5">Empirical Finding</th>
                      <th className="p-2.5">Verified Primary Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {briefPayload.empiricalFindingsCited.map((item, idx) => (
                      <tr key={idx}>
                        <td className="p-2.5 font-mono text-slate-500 font-medium">
                          {item.evidenceCode}
                        </td>
                        <td className="p-2.5 font-medium text-slate-900 dark:text-slate-100">
                          {item.finding}
                        </td>
                        <td className="p-2.5 text-slate-500 text-[11px]">
                          {item.source}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* 4. Proposed Policy Remedies */}
            <section className="space-y-2">
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-400">
                4. Structured Statutory Remedies &amp; Proposed Actions
              </h3>
              <div className="space-y-2">
                {briefPayload.policyRemedies.map((remedy, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="font-bold text-blue-700 dark:text-blue-400">
                        Remedy §{idx + 1}
                      </span>
                      <span className="text-slate-500">Target: {remedy.targetEntity}</span>
                    </div>
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                      {remedy.remedy}
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 dark:text-slate-400 pt-1 border-t border-slate-200/60 dark:border-slate-800">
                      <div>Timeline: <strong>{remedy.timeline}</strong></div>
                      <div>Budget Impact: <strong>{remedy.budgetImpact}</strong></div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 5. Community Impact Clause */}
            <section className="space-y-2">
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-slate-400">
                5. Community Impact &amp; Human Dignity Clause
              </h3>
              <p className="p-3 bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 rounded-lg text-emerald-900 dark:text-emerald-200 text-xs">
                {briefPayload.communityImpactClause}
              </p>
            </section>

            {/* 6. Institutional Certification & Signature Block */}
            <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-mono text-slate-600 dark:text-slate-400">
              <div className="space-y-1">
                <div className="font-bold text-slate-900 dark:text-slate-100">
                  {briefPayload.signoffAuthority.signatory}
                </div>
                <div>{briefPayload.signoffAuthority.role}</div>
                <div>{briefPayload.signoffAuthority.institution}</div>
              </div>

              <div className="p-2.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-center space-y-0.5">
                <div className="text-[10px] text-slate-400 uppercase tracking-wider">
                  Verification Seal
                </div>
                <div className="font-bold text-emerald-700 dark:text-emerald-400">
                  {briefPayload.signoffAuthority.verificationSeal}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
