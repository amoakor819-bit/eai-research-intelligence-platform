import React from 'react';
import { Lock, ShieldCheck, ArrowLeft } from 'lucide-react';

interface PrivacyPolicyViewProps {
  onBackToHome?: () => void;
}

export const PrivacyPolicyView: React.FC<PrivacyPolicyViewProps> = ({ onBackToHome }) => {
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
          <ShieldCheck className="h-4 w-4" />
          <span>Data Protection &amp; Confidentiality</span>
        </div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F2137] dark:text-slate-100 tracking-tight">
          Institutional Privacy Policy
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
          Educate Africa Institute (EAI) • Non-Governmental Organization • Nii Tetteh Ankoma street, Accra, Ghana
        </p>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
          Effective Date: January 1, 2026 • Document Reference: EAI-GOV-PRIV-2026-V1
        </p>
      </div>

      {/* Structured Policy Content */}
      <div className="prose prose-slate dark:prose-invert max-w-none text-xs sm:text-sm text-slate-700 dark:text-slate-300 space-y-6 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base sm:text-lg font-serif font-bold text-[#0F2137] dark:text-slate-100">
            1. Institutional Commitment to Privacy
          </h2>
          <p>
            Educate Africa Institute (EAI) is committed to protecting the privacy, confidentiality, and security of all
            individuals who interact with our institutional website, research repositories, and decision-support tools.
          </p>
          <p>
            As a non-governmental organization, EAI handles data with institutional integrity, avoiding commercial monetization
            or unnecessary surveillance tracking.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base sm:text-lg font-serif font-bold text-[#0F2137] dark:text-slate-100">
            2. Categories of Information Collected
          </h2>
          <p>EAI collects and processes information under the following limited circumstances:</p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Public Inquiry and Feedback Information:</strong> When you submit a public inquiry or partnership request,
              we collect your name, institutional affiliation, email address, topic, and message content for the sole purpose
              of responding to your inquiry.
            </li>
            <li>
              <strong>Institutional Account Credentials:</strong> For appointed fellows, researchers, and staff, we process
              institutional email addresses, encrypted authentication tokens, and appointed role permissions to facilitate
              secure role-based access control (RBAC).
            </li>
            <li>
              <strong>Technical Session Logs:</strong> We collect necessary operational telemetry, including server response status,
              standard request headers, and localized browser interface preferences (such as light or dark theme mode).
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base sm:text-lg font-serif font-bold text-[#0F2137] dark:text-slate-100">
            3. Cookies, Local Storage, and Tracking Technologies
          </h2>
          <p>
            EAI does not deploy behavioral advertising trackers, third-party remarketing pixels, or commercial tracking
            networks.
          </p>
          <p>
            Our web services utilize only technically necessary client-side storage:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <strong>Local Storage:</strong> Used to store user interface preferences (theme choice) and demo role status when
              cloud authentication is offline.
            </li>
            <li>
              <strong>Session Storage:</strong> Used strictly for active workspace navigation state during an ongoing session.
              Session storage is automatically purged when the user logs out.
            </li>
            <li>
              <strong>Firebase Authentication Tokens:</strong> Stored securely by the Google Firebase client SDK to maintain
              active authorized sessions for signed-in personnel.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base sm:text-lg font-serif font-bold text-[#0F2137] dark:text-slate-100">
            4. Cloud Infrastructure and Firebase Services
          </h2>
          <p>
            The EAI Research Intelligence Platform operates on Google Cloud Platform and Firebase infrastructure (Project: eai-ai).
            Firebase Authentication and Cloud Firestore databases are configured with granular security rules that enforce
            strict role-based access control.
          </p>
          <p>
            Internal working documents, research drafts, and policy monitoring dossiers are stored securely in cloud-backed
            repositories. Private communications and notifications are isolated to verified individual accounts or supervisory
            administrators.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base sm:text-lg font-serif font-bold text-[#0F2137] dark:text-slate-100">
            5. Safe Logout and In-Memory Data Purging
          </h2>
          <p>
            To prevent residual data exposure on shared computers or public research terminals, EAI enforces a strict
            session termination protocol.
          </p>
          <p>
            Upon clicking "Sign Out Session", all in-memory arrays (including active projects, research dossiers, documents,
            issues, and notifications) are cleared, sessionStorage is wiped, and cloud listener subscriptions are immediately
            detached.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base sm:text-lg font-serif font-bold text-[#0F2137] dark:text-slate-100">
            6. Data Retention and Sharing
          </h2>
          <p>
            EAI does not sell, rent, or lease personal information or researcher data to any commercial third party.
            Information is retained only for the duration necessary to satisfy educational research, statutory reporting,
            or institutional accountability mandates.
          </p>
          <p>
            Public inquiry submissions are retained for up to 24 months to support institutional correspondence, after which
            they are securely archived or purged.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base sm:text-lg font-serif font-bold text-[#0F2137] dark:text-slate-100">
            7. Individual Rights and Inquiries
          </h2>
          <p>
            Individuals who have submitted personal inquiries or hold an institutional account have the right to:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Request a copy of the personal information EAI holds concerning them.</li>
            <li>Request correction or updating of inaccurate profile or contact records.</li>
            <li>Request deletion of their inquiry records or account credentials where not precluded by statutory audit duties.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base sm:text-lg font-serif font-bold text-[#0F2137] dark:text-slate-100">
            8. Data Protection Officer and Contact
          </h2>
          <p>
            For privacy inquiries, data access requests, or security concerns, please contact the EAI Data Protection Officer at:
          </p>
          <div className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs space-y-1">
            <p><strong>Educate Africa Institute (EAI)</strong></p>
            <p>Data Protection &amp; Information Governance Desk</p>
            <p>Nii Tetteh Ankoma street, Accra, Ghana</p>
            <p>Telephone: +233 54 193 5106 / +233 55 933 6180</p>
            <p>Email: info@educateafricainstitute.org</p>
          </div>
        </section>
      </div>
    </div>
  );
};
