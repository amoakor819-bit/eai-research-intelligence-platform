import { ReportType, InstitutionalPositionStatus } from '../types';
import { StrategicPillar } from './strategicPillars';

export interface TemplateSectionSpec {
  id: string;
  name: string;
  description: string;
  isRequired: boolean;
  guidance: string;
  placeholder: string;
}

export interface ReportTemplateDefinition {
  id: string;
  documentType: ReportType;
  category: 'Advocacy & Policy' | 'Research & Operations';
  title: string;
  shortDescription: string;
  purpose: string;
  intendedAudience: string;
  recommendedTone: string;
  defaultLength: string;
  strategicPillarCompatibility: StrategicPillar[];
  requiredSections: string[];
  optionalSections: string[];
  sectionsDetail: TemplateSectionSpec[];
  safeguardGuidance: string;
}

export const ADVOCACY_AND_REPORT_TEMPLATES: ReportTemplateDefinition[] = [
  // 1. LEGISLATIVE PETITION
  {
    id: 'legislative-petition',
    documentType: 'Legislative Petition',
    category: 'Advocacy & Policy',
    title: 'Parliamentary Petition for Statutory / Policy Action',
    shortDescription:
      'Formal evidence-backed petition to Parliament or legislative committees requesting statutory reform or oversight.',
    purpose:
      'Submit a formal institutional petition requesting specific legislative review, statutory amendments, parliamentary inquiry, or public interest intervention.',
    intendedAudience:
      'The Speaker of Parliament, Parliamentary Select Committee on Education, Committee on Constitutional & Legal Affairs, Members of Parliament',
    recommendedTone: 'Institutional Formal',
    defaultLength: 'Standard (3-5 pages)',
    strategicPillarCompatibility: [
      'Education',
      'Social Equality & Justice',
      'Policy Reform & Advocacy',
      'AI & Emerging Technology',
    ],
    requiredSections: [
      'Identification',
      'Background & Context',
      'Grounds for Petition',
      'Requested Legislative Action',
      'Supporting Evidence',
      'Stakeholders & Coalitions',
      'Closing Petition Statement',
    ],
    optionalSections: [
      'Interim Relief Measures',
      'Proposed Draft Statutory Language',
      'Oral Hearing Appearance Sign-Off',
    ],
    sectionsDetail: [
      {
        id: 'sec-id',
        name: 'Identification',
        description: 'Formal address, petition title, strategic pillar, and institutional identifiers.',
        isRequired: true,
        guidance: 'State petitioner institutional identity (Educate Africa Institute), target parliamentary committee, and geographic focus.',
        placeholder:
          '**TO:** The Honourable Speaker of Parliament / Parliamentary Select Committee\n**FROM:** Educate Africa Institute (EAI) Directorate of Policy Reform & Advocacy\n**SUBJECT:** Petition on [Statutory / Policy Issue]\n**STRATEGIC PILLAR:** [Selected Pillar]\n**GEOGRAPHIC FOCUS:** [Target District / Region / National]',
      },
      {
        id: 'sec-bg',
        name: 'Background & Context',
        description: 'Context, problem statement, and documented factual backdrop.',
        isRequired: true,
        guidance: 'Summarize the documented public interest issue without emotional exaggeration.',
        placeholder:
          '#### 1. Background & Problem Statement\nThe Educate Africa Institute, operating as an independent non-governmental research and advocacy organization, brings to the attention of Parliament persistent systemic challenges regarding...\n\n[Document factual background and community impact observations]',
      },
      {
        id: 'sec-grounds',
        name: 'Grounds for Petition',
        description: 'Evidence-based grounds, public/community impact, and relevant statutory context.',
        isRequired: true,
        guidance: 'Enumerate concrete grounds supported by verified data. Do not fabricate statutory articles.',
        placeholder:
          '#### 2. Grounds for Petition\n1. **Ground 1 (Statutory Implementation Gap):** Current administrative execution diverges from the stated legislative objectives of [Relevant Act/Framework].\n2. **Ground 2 (Equitable Community Impact):** Field assessments demonstrate severe resource disparities affecting basic schools and vulnerable youth.\n3. **Ground 3 (Public Interest Necessity):** Absence of targeted oversight has hindered progressive realization of educational equality.',
      },
      {
        id: 'sec-action',
        name: 'Requested Legislative Action',
        description: 'Specific legislative action requested, proposed intervention, and intended outcomes.',
        isRequired: true,
        guidance: 'State unambiguous prayers / prayers for relief sought from the legislative committee.',
        placeholder:
          '#### 3. Specific Legislative Action Requested\nWHEREFORE, the Petitioner respectfully prays that Parliament:\n1. Convene a dedicated public oversight hearing regarding...\n2. Recommend the immediate ring-fencing of statutory funds for...\n3. Propose targeted amendments to administrative regulations governing...',
      },
      {
        id: 'sec-evidence',
        name: 'Supporting Evidence',
        description: 'Research findings, institutional knowledge, policy documents, and community evidence.',
        isRequired: true,
        guidance: 'Reference verified EAI research dossiers, government publications, and verified knowledge repository records. Do not invent citations.',
        placeholder:
          '#### 4. Supporting Empirical Evidence\n- **EAI Field Trial Data:** [Referenced empirical project / dataset]\n- **Institutional Knowledge Canon:** [Cited verified monographs / baseline surveys]\n- **Community Testimonials:** Documented field submissions across [Sample Districts]',
      },
      {
        id: 'sec-stakeholders',
        name: 'Stakeholders & Coalitions',
        description: 'Affected communities, relevant institutions, and supporting civil society coalitions.',
        isRequired: true,
        guidance: 'Identify real institutional partners, target beneficiaries, and state agencies.',
        placeholder:
          '#### 5. Affected Communities & Institutional Stakeholders\n- **Direct Beneficiaries:** Basic school learners, rural educators, and underserved community youth.\n- **Statutory Agencies:** Ministry of Education, Ghana Education Service, District Assemblies.\n- **Advocacy Coalition:** Educate Africa Institute Coalition for Public Education Integrity.',
      },
      {
        id: 'sec-closing',
        name: 'Closing Petition Statement',
        description: 'Formal prayer verification and institutional sign-off.',
        isRequired: true,
        guidance: 'Include formal institutional signature block, date, and contact coordinates.',
        placeholder:
          '#### 6. Verification & Institutional Sign-Off\nDATED this [Day] of [Month], [Year] at Accra, Ghana.\n\nRespectfully submitted for and on behalf of:\n**EDUCATE AFRICA INSTITUTE (EAI)**\n*Directorate of Policy Reform & Advocacy*\nHeadquarters: Nii Tetteh Ankoma street, Accra, Ghana\nEmail: info@educateafricainstitute.org | Tel: +233 54 193 5106 / +233 55 933 6180',
      },
    ],
    safeguardGuidance:
      'CRITICAL SAFEGUARD: Do NOT fabricate laws, legislative provisions, Act numbers, statistics, or government positions. Clearly distinguish verified statutory provisions from proposed legislative changes.',
  },

  // 2. MINISTERIAL MEMORANDUM
  {
    id: 'ministerial-memorandum',
    documentType: 'Ministerial Memorandum',
    category: 'Advocacy & Policy',
    title: 'Ministerial Memorandum on Policy & Administrative Action',
    shortDescription:
      'Evidence-based submission to sector ministries or government agencies proposing concrete administrative reforms.',
    purpose:
      'Submit an evidence-based institutional memorandum to a sector ministry or public agency proposing concrete regulatory, budgetary, or operational interventions.',
    intendedAudience:
      'Sector Minister, Chief Director, Directors-General of Executive Agencies, Ministerial Technical Working Groups',
    recommendedTone: 'Policy Action-Oriented',
    defaultLength: 'Standard (3-5 pages)',
    strategicPillarCompatibility: [
      'Education',
      'Social Equality & Justice',
      'Policy Reform & Advocacy',
      'AI & Emerging Technology',
    ],
    requiredSections: [
      'Executive Summary',
      'Issue / Policy Problem',
      'Evidence and Context',
      'Key Findings',
      'Policy Implications',
      'Recommended Actions',
      'Implementation Considerations',
      'Stakeholder Considerations',
      'Monitoring / Indicators',
      'Conclusion',
      'Sources / References',
    ],
    optionalSections: [
      'Resource & Budgetary Implications',
      'Inter-Ministerial Coordination Matrix',
      'Risk Mitigation Protocol',
    ],
    sectionsDetail: [
      {
        id: 'sec-exec',
        name: 'Executive Summary',
        description: 'High-level synthesis of policy problem and top recommended interventions.',
        isRequired: true,
        guidance: 'Concise executive synthesis readable in 3 minutes by ministerial leadership.',
        placeholder:
          '### Executive Summary\nThis Memorandum provides the Ministry with empirical evidence and actionable administrative pathways to address [Policy Problem]. Drawing on EAI field evaluations and statutory benchmarks, it proposes immediate, medium-term, and institutional actions.',
      },
      {
        id: 'sec-issue',
        name: 'Issue / Policy Problem',
        description: 'Precise formulation of the regulatory or delivery bottleneck.',
        isRequired: true,
        guidance: 'Define the concrete policy breakdown without rhetoric.',
        placeholder:
          '### 1. Issue / Policy Problem\n[Articulate the precise operational friction, budgetary bottleneck, or governance challenge requiring ministerial intervention]',
      },
      {
        id: 'sec-context',
        name: 'Evidence and Context',
        description: 'Documented factual situation on the ground.',
        isRequired: true,
        guidance: 'Cite actual field investigations, verified institutional knowledge records, and published data.',
        placeholder:
          '### 2. Evidence and Context\n[Detail baseline metrics, field survey indicators, and administrative realities across target districts/directorates]',
      },
      {
        id: 'sec-findings',
        name: 'Key Findings',
        description: 'Distilled empirical findings from EAI research.',
        isRequired: true,
        guidance: 'Present numbered findings directly traceable to EAI research dossiers or public datasets.',
        placeholder:
          '### 3. Key Findings\n- **Finding 1:** [Empirical finding]\n- **Finding 2:** [Administrative observation]\n- **Finding 3:** [Resource allocation observation]',
      },
      {
        id: 'sec-implications',
        name: 'Policy Implications',
        description: 'What happens if the issue is left unaddressed vs. resolved.',
        isRequired: true,
        guidance: 'Analyze the institutional, economic, and equity consequences for the education sector.',
        placeholder:
          '### 4. Policy Implications\n[Analyze consequences for national education strategic targets, learner outcomes, and sector equity]',
      },
      {
        id: 'sec-recs',
        name: 'Recommended Actions',
        description: 'Concrete, sequential administrative and operational directives.',
        isRequired: true,
        guidance: 'Clearly distinguish EAI institutional recommendations from established facts.',
        placeholder:
          '### 5. Recommended Actions (EAI Institutional Proposals)\n1. **Immediate Directive (30 Days):** Issue administrative guidance on...\n2. **Operational Shift (90 Days):** Restructure supervisory protocols by...\n3. **Systemic Reform (Academic Year):** Institutionalize decentralized funding mechanisms...',
      },
      {
        id: 'sec-implementation',
        name: 'Implementation Considerations',
        description: 'Logistical, operational, and institutional execution requirements.',
        isRequired: true,
        guidance: 'Detail responsible divisions, operational prerequisites, and resource neutral options.',
        placeholder:
          '### 6. Implementation Considerations\n- **Lead Executing Division:** [e.g. Planning, Budgeting, Monitoring and Evaluation (PBME)]\n- **Field Coordination:** Regional and District Education Directorates\n- **Resource Feasibility:** Designed within existing medium-term expenditure frameworks',
      },
      {
        id: 'sec-stakeholders',
        name: 'Stakeholders Considerations',
        description: 'Consultation needs with teacher unions, parents, and community bodies.',
        isRequired: true,
        guidance: 'Anticipate stakeholder feedback and alignment strategies.',
        placeholder:
          '### 7. Stakeholder Considerations\n[Address perspectives of teacher associations, Parent-Teacher Associations, civil society, and development partners]',
      },
      {
        id: 'sec-monitoring',
        name: 'Monitoring / Indicators',
        description: 'Verifiable metrics to measure policy execution success.',
        isRequired: true,
        guidance: 'Formulate measurable indicators with clear verification means.',
        placeholder:
          '### 8. Monitoring Framework & Performance Indicators\n| Objective | Measurable Indicator | Target Benchmark | Verification Tool |\n| :--- | :--- | :--- | :--- |\n| [Objective] | [Indicator] | [Target] | [Source / Audit] |',
      },
      {
        id: 'sec-conclusion',
        name: 'Conclusion',
        description: 'Final institutional perspective and readiness to assist.',
        isRequired: true,
        guidance: 'Offer EAI technical advisory support to ministerial working committees.',
        placeholder:
          '### 9. Conclusion\nEducate Africa Institute stands ready to provide technical advisory support, baseline telemetry, and monitoring assistance to support the Ministry in executing these recommendations.',
      },
      {
        id: 'sec-sources',
        name: 'Sources / References',
        description: 'Official citations and grounded references.',
        isRequired: true,
        guidance: 'List only verified institutional documents and archival records.',
        placeholder:
          '### 10. References & Archival Sources\n1. Ghana Education Strategic Plan (ESP 2018–2030)\n2. EAI Knowledge Centre Monograph Series\n3. Relevant Ministry of Education Annual Sector Performance Reports',
      },
    ],
    safeguardGuidance:
      'CRITICAL SAFEGUARD: The system must clearly distinguish EAI recommendations from documented facts. Do NOT claim that a ministry or public official supports a recommendation unless the source material explicitly establishes that.',
  },

  // 3. COMMUNITY BRIEFING
  {
    id: 'community-briefing',
    documentType: 'Community Briefing',
    category: 'Advocacy & Policy',
    title: 'Community Evidence Briefing & Civic Action Guide',
    shortDescription:
      'Accessible, plain-language document translating policy and empirical research into actionable community guidance.',
    purpose:
      'Translate empirical research, educational rights, and policy reforms into clear, plain-language guidance that empowers community members, parents, and local civic leaders.',
    intendedAudience:
      'Community Members, Parents, Parent-Teacher Associations (PTAs), Traditional Authorities, Youth Coalitions, Local Community Organizations',
    recommendedTone: 'Community Accessible',
    defaultLength: 'Brief (1-2 pages)',
    strategicPillarCompatibility: [
      'Education',
      'Social Equality & Justice',
      'Policy Reform & Advocacy',
      'AI & Emerging Technology',
    ],
    requiredSections: [
      'What Is This About?',
      'Why It Matters',
      'What We Know',
      'What the Evidence Shows',
      'How Communities May Be Affected',
      'What Communities Can Do',
      'Key Recommendations',
      'Frequently Asked Questions',
      'Contact / Further Information',
    ],
    optionalSections: [
      'Local Language Resources',
      'Community Action Checklist',
      'Community Meeting Discussion Questions',
    ],
    sectionsDetail: [
      {
        id: 'sec-about',
        name: 'What Is This About?',
        description: 'Clear, jargon-free summary of the issue in plain language.',
        isRequired: true,
        guidance: 'Use conversational, empowering language. No academic jargon.',
        placeholder:
          '### What Is This About?\nThis briefing explains what is happening with [Topic/Issue] in our schools and communities, and what parents, teachers, and community members need to know in everyday language.',
      },
      {
        id: 'sec-why',
        name: 'Why It Matters',
        description: 'Direct impact on families, children, and daily community life.',
        isRequired: true,
        guidance: 'Explain why every family and resident should care about this development.',
        placeholder:
          '### Why It Matters to You and Your Family\nEvery child deserves quality education and safe learning environments. When [Issue] happens, it directly touches how our children learn, their test results, and their future opportunities.',
      },
      {
        id: 'sec-know',
        name: 'What We Know',
        description: 'Factual information established from community consultations.',
        isRequired: true,
        guidance: 'Present confirmed facts without rumors or exaggerations.',
        placeholder:
          '### What We Know for Sure\n- **Current Reality:** [Documented fact about current community conditions]\n- **Government Guidelines:** [Confirmed rules or policies that apply to our local schools]\n- **Resource Allocation:** [What has actually arrived in our community]',
      },
      {
        id: 'sec-evidence',
        name: 'What the Evidence Shows',
        description: 'Simple translation of research findings into relatable takeaways.',
        isRequired: true,
        guidance: 'Express findings using relatable numbers or comparisons.',
        placeholder:
          '### What Our Research Shows\nEducate Africa Institute researchers visited schools in our district and found that:\n- When parents and teachers meet regularly, student attendance increases.\n- Practical learning tools help children understand science and reading much faster than memorizing from the blackboard alone.',
      },
      {
        id: 'sec-affected',
        name: 'How Communities May Be Affected',
        description: 'Practical implications for classrooms, households, and local youth.',
        isRequired: true,
        guidance: 'Show both immediate challenges and positive possibilities.',
        placeholder:
          '### How Our Communities Are Affected\n- **In the Classroom:** [Direct effect on daily lessons]\n- **At Home:** [What parents need to support]\n- **For Community Youth:** [Future skill and employment impact]',
      },
      {
        id: 'sec-cando',
        name: 'What Communities Can Do',
        description: 'Practical, peaceful civic actions and participation opportunities.',
        isRequired: true,
        guidance: 'Focus on constructive, organized community engagement.',
        placeholder:
          '### What Communities Can Do Together\n1. **Attend PTA Meetings:** Ask school leadership about how learning funds are being spent.\n2. **Engage Local Assembly Members:** Request dedicated support for our school facilities.\n3. **Form Community Oversight Groups:** Ensure children have safe spaces to study after school.',
      },
      {
        id: 'sec-recs',
        name: 'Key Recommendations',
        description: 'Concrete steps for parents, community chiefs, and youth leaders.',
        isRequired: true,
        guidance: 'Keep recommendations clear, bite-sized, and achievable.',
        placeholder:
          '### Practical Recommendations\n- **For Parents:** Check school exercise books weekly and encourage daily reading.\n- **For School Management Committees:** Review the School Performance Improvement Plan openly.\n- **For Community Elders:** Advocate for rural teacher accommodation and safety.',
      },
      {
        id: 'sec-faq',
        name: 'Frequently Asked Questions',
        description: 'Answers to common questions heard during community town halls.',
        isRequired: true,
        guidance: 'Address real questions honestly. If something is unknown, say so.',
        placeholder:
          '### Frequently Asked Questions\n**Q: Do parents have to pay extra fees for these materials?**\nA: No. Under national pre-tertiary education policy, basic learning materials are provided by the public education system.\n\n**Q: How can we report broken school infrastructure?**\nA: You can report directly through your District Education Office or contact EAI community monitors.',
      },
      {
        id: 'sec-contact',
        name: 'Contact / Further Information',
        description: 'Where to find help, report observations, or get printed copies.',
        isRequired: true,
        guidance: 'Provide clear, accessible community contact details.',
        placeholder:
          '### For More Information\nEducate Africa Institute Community Outreach Desk\nAddress: Nii Tetteh Ankoma street, Accra, Ghana\nHotline: +233 54 193 5106 / +233 55 933 6180 | WhatsApp: +233 54 193 5106\nEmail: info@educateafricainstitute.org',
      },
    ],
    safeguardGuidance:
      'CRITICAL SAFEGUARD: Prioritize plain language, accessibility, and practical relevance. Avoid unnecessary academic jargon. Do NOT fabricate community statistics, fake quotes, or unverified claims.',
  },

  // 4. POLICY POSITION PAPER
  {
    id: 'policy-position-paper',
    documentType: 'Policy Position Paper',
    category: 'Advocacy & Policy',
    title: 'Official EAI Policy Position Paper',
    shortDescription:
      'Formal institutional policy position paper articulating EAI’s verified analytical stance on major national or continental reforms.',
    purpose:
      'Articulate and document the Educate Africa Institute’s authoritative institutional position on critical educational, social equality, or technology policy debates.',
    intendedAudience:
      'National Policymakers, Parliamentary Committees, Development Partners, Academic Researchers, Think Tanks, Civil Society Coalitions, National Media',
    recommendedTone: 'Institutional Formal',
    defaultLength: 'Comprehensive (6+ pages)',
    strategicPillarCompatibility: [
      'Education',
      'Social Equality & Justice',
      'Policy Reform & Advocacy',
      'AI & Emerging Technology',
    ],
    requiredSections: [
      'Title & Institutional Metadata',
      'Executive Summary',
      'Policy Issue',
      'Background and Context',
      'Evidence Base',
      'EAI Position',
      'Policy Analysis',
      'Policy Options',
      'EAI Recommendations',
      'Implementation Considerations',
      'Monitoring and Evaluation',
      'Conclusion',
      'References / Sources',
    ],
    optionalSections: [
      'Jurisdictional Precedents (Comparative West Africa)',
      'Institutional Risk Matrix',
      'Endorsements & Coalition Signatories',
    ],
    sectionsDetail: [
      {
        id: 'sec-meta',
        name: 'Title & Institutional Metadata',
        description: 'Official position statement title, document classification, and strategic pillar.',
        isRequired: true,
        guidance: 'Include formal institutional metadata block and document numbering.',
        placeholder:
          '# [Official Title of Institutional Policy Position Paper]\n**INSTITUTION:** Educate Africa Institute (EAI) Directorate of Policy Reform & Advocacy\n**DOCUMENT CLASSIFICATION:** Official Institutional Position\n**STRATEGIC PILLAR:** [Selected Pillar]\n**DATE OF ISSUANCE:** [Date]',
      },
      {
        id: 'sec-exec',
        name: 'Executive Summary',
        description: 'High-level synthesis of evidence, EAI position, and core policy directives.',
        isRequired: true,
        guidance: 'Summarize the entire position in 200–300 words for decision-makers.',
        placeholder:
          '## Executive Summary\n[Synthesize the policy conflict, documented evidence, EAI institutional stance, and proposed policy trajectory]',
      },
      {
        id: 'sec-issue',
        name: 'Policy Issue',
        description: 'Precise delineation of the public policy issue under debate.',
        isRequired: true,
        guidance: 'Define the statutory or administrative question clearly.',
        placeholder:
          '## 1. The Policy Issue Under Consideration\n[State the exact policy debate, draft legislation, or resource dispute addressed by this paper]',
      },
      {
        id: 'sec-bg',
        name: 'Background and Context',
        description: 'Historical evolution and statutory context.',
        isRequired: true,
        guidance: 'Provide objective context establishing why this policy issue has reached critical urgency.',
        placeholder:
          '## 2. Background and Context\n[Historical and administrative context of the policy reform]',
      },
      {
        id: 'sec-evidence',
        name: 'Evidence Base (Documented Facts)',
        description: 'Factual evidence established by published data and empirical studies.',
        isRequired: true,
        guidance: 'Present only documented facts, verified surveys, and empirical records. Label strictly as Evidence.',
        placeholder:
          '## 3. Evidence Base (Documented Facts)\n*The following findings reflect verified empirical research and published statutory data:*\n- **Empirical Baseline:** [Documented fact 1]\n- **Resource Tracking:** [Documented fact 2]\n- **Administrative Data:** [Documented fact 3]',
      },
      {
        id: 'sec-position',
        name: 'EAI Position (Institutional Stance)',
        description: 'EAI’s formal institutional stance, clearly labeled as such.',
        isRequired: true,
        guidance: 'CRITICAL: Clearly label this as an institutional position rather than presenting it as objective fact.',
        placeholder:
          '## 4. EAI Institutional Position\n> **INSTITUTIONAL POSITION STATEMENT:**\n> The Educate Africa Institute maintains that [Stated Institutional Position]. We hold that public educational investments must be structurally equity-weighted, transparently governed, and protected from partisan administrative disruption.',
      },
      {
        id: 'sec-analysis',
        name: 'Policy Analysis',
        description: 'Rigorous analysis evaluating current systems and causal mechanisms.',
        isRequired: true,
        guidance: 'Analyze trade-offs, institutional incentives, and systemic constraints.',
        placeholder:
          '## 5. Policy Analysis & Structural Evaluation\n[Rigorous evaluation of why current approaches fail or succeed, examining governance, financing, and pedagogical delivery]',
      },
      {
        id: 'sec-options',
        name: 'Policy Options',
        description: 'Fair and objective description of alternative policy pathways.',
        isRequired: true,
        guidance: 'Describe alternative options fairly, highlighting both merits and trade-offs.',
        placeholder:
          '## 6. Policy Options Considered\n- **Option A (Status Quo / Incremental):** [Description, benefits, and severe limitations]\n- **Option B (Market / Centralized):** [Description and equity concerns]\n- **Option C (EAI Preferred Alternative):** [Decentralized, equity-weighted structural reform]',
      },
      {
        id: 'sec-recs',
        name: 'EAI Recommendations',
        description: 'Proposed actionable recommendations for state and civil society actors.',
        isRequired: true,
        guidance: 'Formulate specific, achievable policy recommendations.',
        placeholder:
          '## 7. EAI Recommendations\n1. **For the Ministry of Education:** [Concrete directive]\n2. **For Parliament:** [Legislative oversight intervention]\n3. **For Civil Society & Development Partners:** [Coalition monitoring role]',
      },
      {
        id: 'sec-implementation',
        name: 'Implementation Considerations',
        description: 'Phasing, institutional ownership, and operational requirements.',
        isRequired: true,
        guidance: 'Outline realistic implementation horizons.',
        placeholder:
          '## 8. Implementation Pathways & Phasing\n- **Phase 1 (Immediate - 6 Months):** Regulatory clarification and stakeholder concordat.\n- **Phase 2 (Medium Term - Year 1-2):** Phased resource reallocation and pilot rollout.\n- **Phase 3 (Consolidation - Year 3):** System-wide institutionalization.',
      },
      {
        id: 'sec-me',
        name: 'Monitoring and Evaluation',
        description: 'Mechanisms for independent verification and public reporting.',
        isRequired: true,
        guidance: 'Define how progress will be measured and reported publicly.',
        placeholder:
          '## 9. Independent Monitoring & Evaluation Framework\nEAI proposes an independent multi-stakeholder monitoring observatory comprising academia, teacher unions, and civil society to publish annual implementation scorecards.',
      },
      {
        id: 'sec-conclusion',
        name: 'Conclusion',
        description: 'Final institutional perspective.',
        isRequired: true,
        guidance: 'Conclude with a forward-looking institutional synthesis.',
        placeholder:
          '## 10. Conclusion\nAdopting this policy stance aligns national educational governance with constitutional mandates and continental goals. EAI commits its research and civic capacity to supporting this reform.',
      },
      {
        id: 'sec-refs',
        name: 'References / Sources',
        description: 'Full bibliographic references to verified sources.',
        isRequired: true,
        guidance: 'List all cited sources. Do not fabricate citations or URLs.',
        placeholder:
          '## 11. Archival References & Evidence Sources\n1. Ghana Education Strategic Plan (ESP 2018–2030)\n2. AU Continental Education Strategy for Africa (CESA 16-25)\n3. EAI Verified Knowledge Repository Documents (EAI-KNO Series)',
      },
    ],
    safeguardGuidance:
      'CRITICAL SAFEGUARD: Strictly distinguish Documented Evidence vs. Analysis vs. EAI Position vs. Recommendations. Do NOT present EAI recommendations as established facts. Do NOT fabricate supporting evidence or citations.',
  },

  // 5. EXISTING: POLICY BRIEF
  {
    id: 'policy-brief',
    documentType: 'Policy Brief',
    category: 'Research & Operations',
    title: 'Executive Policy Brief',
    shortDescription:
      'Concise, action-oriented policy brief communicating empirical research findings to government and institutional leaders.',
    purpose:
      'Provide concise, high-level policy recommendations grounded in EAI research to influence executive decision-making.',
    intendedAudience: 'Ministers, Directors-General, Policy Directors, Executive Advisors',
    recommendedTone: 'Policy Action-Oriented',
    defaultLength: 'Standard (3-5 pages)',
    strategicPillarCompatibility: [
      'Education',
      'Social Equality & Justice',
      'Policy Reform & Advocacy',
      'AI & Emerging Technology',
    ],
    requiredSections: [
      'Executive Summary',
      'Context & Problem Statement',
      'Empirical Findings',
      'Strategic Policy Recommendations',
      'Implementation Roadmap',
      'Sources & References',
    ],
    optionalSections: ['Budgetary Implications', 'Case Study Vignettes'],
    sectionsDetail: [],
    safeguardGuidance: 'Ensure all findings link to documented data. Do not fabricate claims.',
  },

  // 6. EXISTING: RESEARCH REPORT
  {
    id: 'research-report',
    documentType: 'Research Report',
    category: 'Research & Operations',
    title: 'Comprehensive Empirical Research Report',
    shortDescription:
      'In-depth academic and methodological report presenting full research methodology, data analysis, and findings.',
    purpose:
      'Document rigorous empirical investigations, sampling methodologies, quantitative data analysis, and qualitative themes.',
    intendedAudience: 'Academic Community, Research Fellows, Development Partners, University Faculties',
    recommendedTone: 'Academic Rigorous',
    defaultLength: 'Comprehensive (6+ pages)',
    strategicPillarCompatibility: [
      'Education',
      'Social Equality & Justice',
      'Policy Reform & Advocacy',
      'AI & Emerging Technology',
    ],
    requiredSections: [
      'Abstract & Keywords',
      'Introduction & Theoretical Framework',
      'Methodology & Sampling',
      'Data Analysis & Results',
      'Discussion & Implications',
      'Limitations',
      'References',
    ],
    optionalSections: ['Statistical Appendix', 'Instrument Observation Rubrics'],
    sectionsDetail: [],
    safeguardGuidance: 'Strict empirical data integrity. Report accurate sample sizes and statistical tests.',
  },

  // 7. EXISTING: PROJECT REPORT
  {
    id: 'project-report',
    documentType: 'Project Report',
    category: 'Research & Operations',
    title: 'Project Implementation & Evaluation Report',
    shortDescription:
      'Operational report tracking milestone completion, beneficiary reach, and budget execution across EAI projects.',
    purpose:
      'Assess progress, output delivery, task completion, and impact milestones for active or completed EAI initiatives.',
    intendedAudience: 'Project Steering Committee, Donors, Beneficiary Representatives, EAI Executive Board',
    recommendedTone: 'Executive Strategic',
    defaultLength: 'Standard (3-5 pages)',
    strategicPillarCompatibility: [
      'Education',
      'Social Equality & Justice',
      'Policy Reform & Advocacy',
      'AI & Emerging Technology',
    ],
    requiredSections: [
      'Project Profile & Objectives',
      'Executive Milestone Status',
      'Beneficiary & Community Reach',
      'Financial & Grant Resource Utilization',
      'Operational Challenges & Adaptations',
      'Next Steps & Horizon Planning',
    ],
    optionalSections: ['Task Breakdown Schedule', 'Photo & Field Documentation Evidence'],
    sectionsDetail: [],
    safeguardGuidance: 'Report actual project milestones and task completion metrics accurately.',
  },

  // 8. EXISTING: EXECUTIVE BRIEF
  {
    id: 'executive-brief',
    documentType: 'Executive Brief',
    category: 'Research & Operations',
    title: 'Executive Strategic Brief',
    shortDescription: 'High-density, top-level decision brief designed for institutional leadership.',
    purpose: 'Provide time-constrained leaders with critical insights, risk indicators, and strategic choices.',
    intendedAudience: 'EAI Board of Directors, Executive Director, Advisory Council',
    recommendedTone: 'Executive High-Level',
    defaultLength: 'Brief (1-2 pages)',
    strategicPillarCompatibility: [
      'Education',
      'Social Equality & Justice',
      'Policy Reform & Advocacy',
      'AI & Emerging Technology',
    ],
    requiredSections: [
      'Strategic Bottom Line',
      'Critical Intelligence & Updates',
      'Risk Assessment',
      'Directorate Decision Required',
    ],
    optionalSections: ['Horizon Watch'],
    sectionsDetail: [],
    safeguardGuidance: 'Keep strictly concise and actionable.',
  },

  // 9. EXISTING: MEETING REPORT
  {
    id: 'meeting-report',
    documentType: 'Meeting Report',
    category: 'Research & Operations',
    title: 'Institutional Meeting & Consultative Forum Report',
    shortDescription: 'Record of proceedings, resolutions, and action items from high-level stakeholder meetings.',
    purpose: 'Document decisions, stakeholder positions, and agreed commitments from policy dialogues and forums.',
    intendedAudience: 'Meeting Participants, EAI Directorate, Partner Organizations',
    recommendedTone: 'Institutional Formal',
    defaultLength: 'Brief (1-2 pages)',
    strategicPillarCompatibility: [
      'Education',
      'Social Equality & Justice',
      'Policy Reform & Advocacy',
      'AI & Emerging Technology',
    ],
    requiredSections: [
      'Meeting Context & Attendees',
      'Agenda & Key Deliberations',
      'Agreed Resolutions',
      'Action Matrix & Accountable Leads',
    ],
    optionalSections: ['Matters Arising'],
    sectionsDetail: [],
    safeguardGuidance: 'Accurately attribute stakeholder contributions without misrepresentation.',
  },

  // 10. EXISTING: PROGRESS REPORT
  {
    id: 'progress-report',
    documentType: 'Progress Report',
    category: 'Research & Operations',
    title: 'Periodic Institutional Progress Report',
    shortDescription: 'Operational status report on quarterly or monthly progress against institutional targets.',
    purpose: 'Track ongoing workstreams, deliverables, and resource consumption against plan.',
    intendedAudience: 'Internal Team Leads, Supervisors, Directorate',
    recommendedTone: 'Operational Field Directive',
    defaultLength: 'Standard (3-5 pages)',
    strategicPillarCompatibility: [
      'Education',
      'Social Equality & Justice',
      'Policy Reform & Advocacy',
      'AI & Emerging Technology',
    ],
    requiredSections: [
      'Reporting Period & Workstream Focus',
      'Key Accomplishments',
      'Progress Against Milestones',
      'Blockers & Mitigation',
      'Priorities for Next Period',
    ],
    optionalSections: ['Resource Burn Rate'],
    sectionsDetail: [],
    safeguardGuidance: 'Reflect verified work accomplished.',
  },

  // 11. EXISTING: EXECUTIVE SUMMARY
  {
    id: 'executive-summary',
    documentType: 'Executive Summary',
    category: 'Research & Operations',
    title: 'Standalone Executive Summary',
    shortDescription: 'Distilled synthesis of an extensive research dossier, book, or complex evaluation.',
    purpose: 'Synthesize extensive technical material into an accessible overview for broad distribution.',
    intendedAudience: 'General Public, Journalists, Policy Analysts, Civil Society Partners',
    recommendedTone: 'Executive High-Level',
    defaultLength: 'Brief (1-2 pages)',
    strategicPillarCompatibility: [
      'Education',
      'Social Equality & Justice',
      'Policy Reform & Advocacy',
      'AI & Emerging Technology',
    ],
    requiredSections: [
      'Core Synthesis',
      'Key Findings Summary',
      'Strategic Takeaways',
      'Call to Action',
    ],
    optionalSections: ['Media Soundbites'],
    sectionsDetail: [],
    safeguardGuidance: 'Preserve nuance of the original source document without sensationalizing.',
  },
];

export function getTemplateForReportType(type: ReportType): ReportTemplateDefinition {
  const found = ADVOCACY_AND_REPORT_TEMPLATES.find((t) => t.documentType === type);
  return found || ADVOCACY_AND_REPORT_TEMPLATES[0];
}

export const REPORT_TEMPLATES = ADVOCACY_AND_REPORT_TEMPLATES;

export const ADVOCACY_REPORT_TYPES: ReportType[] = [
  'Legislative Petition',
  'Ministerial Memorandum',
  'Community Briefing',
  'Policy Position Paper',
];

export function isAdvocacyReportType(type: string): boolean {
  return ADVOCACY_REPORT_TYPES.includes(type as ReportType);
}

export function generateScaffoldForTemplate(
  template: ReportTemplateDefinition,
  options: {
    title: string;
    strategicPillar: StrategicPillar;
    policyIssue?: string;
    targetEntity?: string;
    geographicalFocus?: string;
    purpose?: string;
    audience?: string;
    authorName?: string;
    linkedProjectName?: string;
    institutionalPositionStatus?: InstitutionalPositionStatus;
  }
): string {
  const dateStr = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  let scaffold = `# ${options.title || template.title}\n\n`;
  scaffold += `**DOCUMENT TYPE:** ${template.documentType} | **STRATEGIC PILLAR:** ${options.strategicPillar}\n`;
  scaffold += `**ORGANIZATION:** Educate Africa Institute (EAI), Non-Governmental Organization\n`;
  scaffold += `**DATE:** ${dateStr} | **CLASSIFICATION:** ${options.institutionalPositionStatus || 'Draft / Working Document'}\n`;

  if (options.targetEntity) {
    scaffold += `**TARGET ENTITY / AUDIENCE:** ${options.targetEntity}\n`;
  }
  if (options.policyIssue) {
    scaffold += `**POLICY / STATUTORY ISSUE:** ${options.policyIssue}\n`;
  }
  if (options.geographicalFocus) {
    scaffold += `**GEOGRAPHIC FOCUS:** ${options.geographicalFocus}\n`;
  }
  if (options.linkedProjectName) {
    scaffold += `**LINKED EAI PROJECT:** ${options.linkedProjectName}\n`;
  }

  scaffold += `\n---\n\n`;

  if (template.sectionsDetail && template.sectionsDetail.length > 0) {
    template.sectionsDetail.forEach((sec) => {
      scaffold += `${sec.placeholder}\n\n---\n\n`;
    });
  } else {
    template.requiredSections.forEach((secName, idx) => {
      scaffold += `### ${idx + 1}. ${secName}\n`;
      scaffold += `[Insert verified institutional analysis and documented evidence for ${secName}...]\n\n`;
    });
  }

  scaffold += `\n> **INSTITUTIONAL INTEGRITY NOTICE:**\n`;
  scaffold += `> ${template.safeguardGuidance}\n`;

  return scaffold;
}
