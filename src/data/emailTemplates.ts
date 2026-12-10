import { EmailTemplate } from '../types';

export const INSTITUTIONAL_EMAIL_TEMPLATES: EmailTemplate[] = [
  {
    id: 'tpl-official-correspondence',
    name: 'Official Institutional Correspondence',
    category: 'official_correspondence',
    subject: 'Official Correspondence: Educate Africa Institute (EAI) - {{subjectMatter}}',
    description: 'Formal correspondence directed to government ministries, development agencies, and NGO partners.',
    bodyTemplate: `Dear {{recipientTitle}} {{recipientName}},

I write to you on behalf of the Educate Africa Institute (EAI) regarding {{subjectMatter}}.

{{openingStatement}}

As part of our mandate to advance evidence-informed policy analysis, educational reform, and social equality across Africa, we wish to formally communicate our institutional observations:

{{keyPoints}}

We remain available to coordinate further with your office. Enclosed with this dispatch, please find our official documentation.

Yours faithfully,

{{senderName}}
{{senderTitle}}
Directorate of Policy, Education & Advocacy
Educate Africa Institute (EAI) - Ghana
https://eai.edu.gh`,
  },
  {
    id: 'tpl-policy-submission',
    name: 'Formal Policy & Legislative Submission',
    category: 'policy_submission',
    subject: 'Policy Submission: EAI Memoranda on {{policyTopic}}',
    description: 'Formal advocacy submission for parliamentary select committees, ministerial directorates, or regulatory bodies.',
    bodyTemplate: `To the Secretariat of {{institutionOrCommittee}},

RE: POLICY SUBMISSION AND EMPIRICAL MEMORANDUM ON {{policyTopic}}

The Educate Africa Institute (EAI) respectfully submits this policy memorandum for consideration regarding {{policyTopic}}.

1. Context & Legislative Focus
{{contextSummary}}

2. Empirical Evidence & Key Findings
{{evidenceSummary}}

3. Strategic & Institutional Recommendations
{{recommendations}}

The full empirical brief has been generated under institutional review standards and is attached to this submission.

Respectfully submitted,

{{senderName}}
{{senderTitle}}
Educate Africa Institute (EAI)`,
  },
  {
    id: 'tpl-executive-briefing',
    name: 'Executive Intelligence Briefing',
    category: 'executive_briefing',
    subject: 'Executive Briefing: EAI Strategic Intelligence Docket - {{timeHorizon}}',
    description: 'High-level synthesis for the Executive Director, Board of Trustees, and Strategic Steering Committee.',
    allowedRoles: ['executive_director', 'administrator', 'supervisor'],
    bodyTemplate: `CONFIDENTIAL - FOR EXECUTIVE LEADERSHIP REVIEW ONLY

MEMORANDUM FOR: Executive Director and Strategic Steering Committee
FROM: {{senderName}}, {{senderTitle}}
DATE: {{currentDate}}
SUBJECT: Executive Strategic Intelligence Briefing: {{timeHorizon}}

I. STRATEGIC OVERVIEW
{{executiveSummary}}

II. CROSS-PILLAR OPERATIONAL METRICS
- Monitored Policy Directives: {{monitoredPoliciesCount}}
- Active Research & Field Dossiers: {{activeResearchCount}}
- Empirical Evidence Baseline: {{evidenceCount}}

III. ESCALATIONS & PRIORITY INTERVENTIONS
{{priorityAlerts}}

The complete Executive Briefing PDF is attached for confidential oversight.

With highest institutional regard,

{{senderName}}
Educate Africa Institute (EAI)`,
  },
  {
    id: 'tpl-research-update',
    name: 'Research Progress & Empirical Update',
    category: 'research_update',
    subject: 'EAI Research Intelligence Update: {{projectOrStudyName}}',
    description: 'Fieldwork status, data milestone, and methodology update for investigators and research fellows.',
    bodyTemplate: `Dear Colleagues and Research Fellows,

This is the scheduled institutional progress update regarding {{projectOrStudyName}}.

Current Research Phase: {{researchPhase}}
Key Empirical Observations:
{{empiricalNotes}}

Methodological Rigor & Data Integrity:
All baseline data points have been catalogued under EAI verification guidelines. Unverified indicators remain flagged as drafts until supervisory certification.

Next Milestone: {{nextMilestoneDate}}

Sincerely,

{{senderName}}
{{senderTitle}}
Directorate of Research & Innovation
Educate Africa Institute (EAI)`,
  },
  {
    id: 'tpl-meeting-invitation',
    name: 'Institutional Stakeholder Deliberation',
    category: 'meeting_invitation',
    subject: 'Invitation: EAI Policy Stakeholder Deliberation on {{meetingTheme}}',
    description: 'Formal invitation to civil society roundtables, policy consultative sessions, and academic briefings.',
    bodyTemplate: `Dear {{recipientName}},

The Educate Africa Institute (EAI) cordially invites you to participate in a stakeholder deliberation session focused on:

Theme: {{meetingTheme}}
Date: {{meetingDate}}
Time: {{meetingTime}} (GMT)
Format: {{meetingFormat}} (Hybrid / In-Person)
Venue / Link: {{meetingVenue}}

Agenda Highlights:
{{agendaPoints}}

Please confirm your availability by {{rsvpDate}} to facilitate protocol and document distribution.

Warm regards,

{{senderName}}
Directorate of Advocacy & Community Engagement
Educate Africa Institute (EAI)`,
  },
  {
    id: 'tpl-institutional-announcement',
    name: 'Institutional Public Announcement',
    category: 'institutional_announcement',
    subject: 'EAI Institutional Communiqué: {{announcementTitle}}',
    description: 'General institutional announcement or civil society release from the Educate Africa Institute.',
    bodyTemplate: `COMMUNIQUÉ FOR IMMEDIATE RELEASE

EDUCATE AFRICA INSTITUTE (EAI)
Accra, Ghana | {{currentDate}}

{{announcementTitle}}

{{statementBody}}

Institutional Stance:
Educate Africa Institute reaffirms its commitment to transparency, statutory accountability, and the advancement of public education quality across Africa.

Media & Institutional Inquiries:
Directorate of Policy, Education & Advocacy
Email: info@eai.edu.gh / advocacy@eai.edu.gh
Website: https://eai.edu.gh

Issued by:
Office of the Executive Director & Communications Directorate
Educate Africa Institute (EAI)`,
  },
];
