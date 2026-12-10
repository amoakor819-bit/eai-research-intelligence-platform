import React from 'react';
import { Shield, FileText, ArrowLeft } from 'lucide-react';

interface TermsAndConditionsViewProps {
  onBackToHome?: () => void;
}

export const TermsAndConditionsView: React.FC<TermsAndConditionsViewProps> = ({ onBackToHome }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8 animate-in fade-in duration-200">
      {onBackToHome && (
        <button
          type="button"
          onClick={onBackToHome}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-[#0F2137] dark:hover:text-[#D49A3D] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Return to Institutional Homepage</span>
        </button>
      )}

      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#D49A3D] mb-1.5">
          <Shield className="h-4 w-4" />
          <span>Institutional Legal Framework</span>
        </div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F2137] dark:text-slate-100 tracking-tight">
          Terms &amp; Conditions of Service
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
          Educate Africa Institute (EAI) • Non-Governmental Organization (NGO) • Nii Tetteh Ankoma street, Accra, Ghana
        </p>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
          Effective Date: January 1, 2026 • Document Reference: EAI-GOV-TOS-2026-V1
        </p>
      </div>

      {/* Structured Legal Content */}
      <div className="prose prose-slate dark:prose-invert max-w-none text-xs sm:text-sm text-slate-700 dark:text-slate-300 space-y-6 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base sm:text-lg font-serif font-bold text-[#0F2137] dark:text-slate-100">
            1. Institutional Mandate and Scope
          </h2>
          <p>
            Educate Africa Institute (EAI) is an independent non-governmental organization registered in the
            Republic of Ghana. EAI conducts foundational education research, policy monitoring, social justice advocacy,
            and civic technology development across West Africa.
          </p>
          <p>
            These Terms and Conditions govern your access to and use of EAI public web services, research documents,
            advocacy frameworks, and institutional decision-support portals. By accessing our services, you acknowledge
            and agree to abide by these provisions.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base sm:text-lg font-serif font-bold text-[#0F2137] dark:text-slate-100">
            2. Permitted and Acceptable Use
          </h2>
          <p>
            Public visitors, educational practitioners, civil society representatives, and researchers may access EAI
            public publications and summaries for lawful educational, civic, non-commercial research, and policy dialogue
            purposes.
          </p>
          <p>
            Users agree not to:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Interfere with, disrupt, or compromise the technical infrastructure or data security of EAI platforms.</li>
            <li>Misrepresent affiliation with EAI or falsely present unofficial drafts as ratified institutional policy.</li>
            <li>Scrape or mass-extract restricted internal research or decision-support records without prior written consent.</li>
            <li>Use EAI materials in any manner that infringes on human rights, statutory law, or educational equity.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base sm:text-lg font-serif font-bold text-[#0F2137] dark:text-slate-100">
            3. Intellectual Property and Open Research Attribution
          </h2>
          <p>
            All published reports, curriculum frameworks, and policy briefs produced by EAI are protected by copyright
            and intellectual property regulations of Ghana and international conventions. EAI supports open knowledge
            transfer: public research materials may be quoted and cited with appropriate institutional attribution
            (e.g., "Educate Africa Institute (EAI), Accra, Ghana").
          </p>
          <p>
            The EAI seal, institutional mark, and registered names may not be utilized in unauthorized commercial
            endorsements or partisan political materials.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base sm:text-lg font-serif font-bold text-[#0F2137] dark:text-slate-100">
            4. Analytical Tools and Decision-Support Disclaimers
          </h2>
          <p>
            The EAI Research Intelligence Platform provides deterministic analytical telemetry, policy monitoring signals,
            and research synthesis to support institutional deliberation.
          </p>
          <p>
            Analytical briefs, indicators, and gap evaluations generated within decision-support workspaces constitute
            evaluative analytical tools. They do not constitute official EAI public policy positions or approved advocacy
            actions unless formally reviewed, approved, and authorized by the EAI Executive Directorate.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base sm:text-lg font-serif font-bold text-[#0F2137] dark:text-slate-100">
            5. Authenticated Accounts and Confidentiality
          </h2>
          <p>
            Access to authenticated intelligence workspaces is restricted to appointed fellows, investigators, staff members,
            and verified research partners. Authorized account holders are responsible for maintaining credential
            confidentiality and preventing unauthorized sharing.
          </p>
          <p>
            Any unauthorized access or attempted breach of internal workspaces will result in immediate credential
            revocation and appropriate compliance reporting.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base sm:text-lg font-serif font-bold text-[#0F2137] dark:text-slate-100">
            6. Limitation of Institutional Liability
          </h2>
          <p>
            EAI makes diligent efforts to ensure that empirical evidence, statutory references, and policy observations
            are accurately verified. However, all materials are provided on an "as is" and "as available" basis without
            statutory warranty of any kind.
          </p>
          <p>
            EAI and its leadership, investigators, and partners shall not be liable for any direct, indirect, incidental,
            or consequential outcomes resulting from third-party reliance on preliminary research briefs or unratified
            working papers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base sm:text-lg font-serif font-bold text-[#0F2137] dark:text-slate-100">
            7. Governing Jurisdiction
          </h2>
          <p>
            These Terms and Conditions shall be governed by, construed, and enforced in accordance with the substantive
            laws of the Republic of Ghana, without giving effect to conflict of laws principles.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base sm:text-lg font-serif font-bold text-[#0F2137] dark:text-slate-100">
            8. Institutional Contact and Legal Review
          </h2>
          <p>
            Inquiries regarding institutional terms, research permissions, or licensing agreements should be directed to
            the EAI Executive Directorate at:
          </p>
          <div className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs space-y-1">
            <p><strong>Educate Africa Institute (EAI)</strong></p>
            <p>Legal &amp; Institutional Governance Desk</p>
            <p>Nii Tetteh Ankoma street, Accra, Ghana</p>
            <p>Telephone: +233 54 193 5106 / +233 55 933 6180</p>
            <p>Institutional Inquiries: info@educateafricainstitute.org</p>
          </div>
        </section>
      </div>
    </div>
  );
};
