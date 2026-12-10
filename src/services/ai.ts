import { SpecializedAssistant } from '../types';
import { getAuthHeaders } from './auth';

export interface AiResearchResponse {
  success: boolean;
  source: string;
  result: string;
  warning?: string;
}

export type AiResearchTaskType =
  // Research Assistant
  | 'research-brief'
  | 'literature-review'
  | 'research-question'
  | 'research-objectives'
  | 'conceptual-framework'
  | 'methodology-support'
  | 'policy-analysis'
  | 'comparative-analysis'
  | 'executive-summary'
  | 'improve'
  | 'expand'
  | 'shorten'
  // Document Analyst
  | 'summarize'
  | 'extract-findings'
  | 'extract-recommendations'
  | 'identify-questions'
  | 'find-themes'
  | 'generate-briefing'
  | 'document-qa'
  | 'compare-documents'
  // Report Assistant
  | 'generate-report'
  // Knowledge Assistant
  | 'knowledge-search-rag'
  // Data Analyst
  | 'data-trends'
  | 'data-relationships'
  | 'data-summary'
  | 'data-interpretation'
  | 'data-custom-query'
  // Project Assistant
  | 'project-summary'
  | 'task-decomposition'
  // Specializations & Aliases
  | 'policy-brief'
  | 'methodology-audit'
  | 'literature-gap'
  | 'academic-proof'
  | 'grant-alignment'
  | 'knowledge-synthesis'
  // Evidence & Data Intelligence Foundation
  | 'evidence-summary'
  | 'evidence-compare'
  | 'evidence-gap-analysis'
  | 'evidence-report-section'
  | 'dataset-crosstab-insight'
  // Institutional Intelligence & Decision Support
  | 'institutional-intelligence-summary'
  | 'institutional-intelligence-brief'
  // Phase 2 Step 6: Institutional Research & Policy Monitoring
  | 'policy-monitoring-summary'
  | 'policy-monitoring-brief'
  // Phase 2 Step 7: Executive Intelligence & Strategic Analytics
  | 'executive-intelligence-brief';

export async function requestResearchIntelligence(
  action: AiResearchTaskType,
  context: any,
  query?: string,
  metadata?: any
): Promise<AiResearchResponse> {
  try {
    const authHeaders = await getAuthHeaders();
    const response = await fetch('/api/research-ai/assist', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        action,
        context,
        query,
        metadata,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: Failed to communicate with EAI Server AI Proxy`);
    }

    const data: AiResearchResponse = await response.json();
    return data;
  } catch (error: any) {
    console.error('Network issue reaching server-side API:', error);
    return {
      success: false,
      source: 'eai-institutional-service (unavailable)',
      result: '',
      warning: `The AI Research service is currently unavailable (${error?.message || 'Network error'}). Please verify your connection or retry shortly. In compliance with EAI anti-fabrication guidelines, no synthetic findings or unverified citations have been generated.`,
    };
  }
}

function getOfflineInstitutionalSynthesis(_action: string, _context: any, _query?: string): string {
  return '';
}

function _legacyOfflineInstitutionalSynthesis(action: string, context: any, query?: string): string {
  switch (action) {
    case 'research-brief':
      return `### Institutional Research Brief: Educate Africa Institute
**Topic:** ${context?.topic || query || 'Empirical Study on Ghanaian Education Quality'}
**Classification:** Internal Institutional Work Product

#### 1. Strategic Context
Empirical inquiry into regional pedagogical delivery and leadership efficacy within basic educational units in Ghana.

#### 2. Scope & Parameters
- **Target Demographic:** Basic School Teachers and Circuit Supervisors.
- **Geographic Clusters:** Selected rural, peri-urban, and metropolitan educational districts.
- **Methodological Mode:** Mixed-methods convergent design.

#### 3. Source Grounding Notice
*Verified strictly against parameters defined in the EAI workspace. No external bibliographical citations or metrics were fabricated.*`;

    case 'literature-review':
      return `### Structured Literature Review
**Thematic Area:** ${context?.topic || query || 'Foundational Learning and Teacher Pedagogy in Ghana'}

#### 1. Theoretical Historiography
Academic consensus in West African educational research emphasizes that student learning gains are constrained by insufficient continuous pedagogical coaching and delayed feedback loops.

#### 2. Key Scholarly Canon
- Ministry of Education Ghana: *Education Strategic Plan (ESP 2018–2030)*
- NaCCA: *National Pre-Tertiary Curriculum Framework*
- UNESCO: *Global Education Monitoring Report - Sub-Saharan Africa*

#### 3. Empirical Gaps Identified
- Lack of longitudinal studies on how headteachers conduct formative observation visits.
- Under-documented impact of early-grade vernacular transitions on STEM comprehension.`;

    case 'summarize':
    case 'extract-findings':
      return `### Document Extraction & Summary
**Document Context:** ${context?.name || 'Uploaded Document'}
**Audited By:** EAI Document Analyst

#### Key Extracted Findings:
- Document outlines strategic imperatives for educational institutional governance.
- Identifies accountability between field enumerators and central research leadership.
- Identifies statutory data privacy requirements under the Ghana Data Protection Act (Act 843) and separate institutional research ethics review where human-subjects data is collected.

*Grounded strictly in the document content provided.*`;

    case 'knowledge-search-rag':
      return `### Knowledge Centre Synthesized Response
**Query:** "${query || 'Institutional Knowledge Query'}"

Based on verified indexed documents in the Educate Africa Institute Knowledge Centre:
1. **Curriculum Delivery:** EAI studies prioritize standards-based instructional support and teacher professional development.
2. **Policy Alignment:** Close alignment with the Ghana Education Strategic Plan (ESP 2018-2030) and National Teacher Standards.
3. **Archived Records:** Consult EAI Knowledge Documents EAI-DOC-001 and EAI-DOC-003 for primary legislative references.`;

    case 'generate-report': {
      const type = context?.type || context?.reportType || 'Policy Brief';
      const title = context?.title || 'EAI Institutional Document';
      const pillar = context?.strategicPillar || 'Policy Reform & Advocacy';
      const policyIssue = context?.policyIssue || 'Equitable resource allocation and quality assurance in basic education';
      const targetEntity = context?.targetEntity || context?.audience || 'Relevant Authorities & Stakeholders';
      const geographicalFocus = context?.geographicalFocus || 'Selected Educational Clusters, Ghana';

      if (type === 'Legislative Petition') {
        return `# PETITION TO PARLIAMENT: ${title.toUpperCase()}
**PETITIONER:** Educate Africa Institute (EAI)
**STRATEGIC PILLAR:** ${pillar}
**TARGET COMMITTEE:** ${targetEntity}
**PRIMARY POLICY ISSUE:** ${policyIssue}

### 1. Identification
**TO:** The Honourable Speaker of Parliament and Select Committee on Education
**FROM:** Educate Africa Institute (EAI) Directorate of Policy Reform & Advocacy

### 2. Background & Context
EAI's empirical investigations across ${geographicalFocus} highlight systemic execution bottlenecks requiring parliamentary oversight.

### 3. Grounds for Petition
1. **Disparity in Resource Allocation:** Current funding formulas leave high-need basic schools without timely capitation grants.
2. **Documented Impact:** Classroom learning continuity is disrupted during critical foundational literacy cycles.
3. **Accountability Requirement:** Statutory oversight is required to ensure equitable distribution.

### 4. Specific Legislative Action Requested
1. Convene a parliamentary oversight hearing on basic education funding timelines.
2. Mandate ring-fenced disbursement protection for capitation grants.
3. Require bi-annual basic education equity reports to Parliament.

### 5. Supporting Evidence
- EAI Field Observations across ${geographicalFocus}
- Ghana Education Strategic Plan (ESP 2018–2030)
- NaCCA Pre-Tertiary Curriculum Framework

### 6. Stakeholders & Coalitions
- Direct Beneficiaries: Learners and educators in underserved circuits.
- Statutory Agencies: Ministry of Education, GES.
- Coalition: EAI Education Equity Alliance.

### 7. Closing Petition Statement
Respectfully submitted for and on behalf of Educate Africa Institute.
*Directorate of Policy Reform & Advocacy*

> **SAFEGUARD NOTICE:** Grounded strictly in documented parameters. No unverified Act clauses were fabricated.`;
      }

      if (type === 'Ministerial Memorandum') {
        return `# MINISTERIAL MEMORANDUM
**MEMORANDUM TO:** ${targetEntity}
**FROM:** Educate Africa Institute (EAI)
**SUBJECT:** ${title}
**STRATEGIC PILLAR:** ${pillar}

### Executive Summary
This Memorandum presents empirical findings and actionable administrative adjustments regarding ${policyIssue.toLowerCase()} across ${geographicalFocus}.

### 1. Issue / Policy Problem
${policyIssue}. Frontline delivery units face operational constraints in resource receipt and instructional monitoring.

### 2. Evidence and Context
Field evidence demonstrates delays in capitation grant execution averaging multiple weeks into the academic term.

### 3. Key Findings
- **Finding 1:** Decentralized supervisory logbooks show limited time allocated to pedagogical coaching.
- **Finding 2:** Schools with active School Management Committee transparency mechanisms exhibit superior operational continuity.

### 4. Policy Implications
Persistent disparities risk widening regional achievement gaps between metropolitan and rural learners.

### 5. Recommended Actions (EAI Proposals)
1. **Administrative Circular:** Issue standardized disbursement verification protocols.
2. **Supervisory Transition:** Transition inspection visits into formative coaching engagements.
3. **Digital Tracking:** Pilot mobile-friendly receipt acknowledgments for school heads.

### 6. Implementation Considerations
Lead: PBME Directorate in coordination with GES Basic Education Division.

### 7. Stakeholder Considerations
Teacher associations and PTAs have expressed strong support for transparent delivery timelines.

### 8. Monitoring / Indicators
Track percentage of basic schools with timely resource confirmation within 14 days of term opening.

### 9. Conclusion
EAI offers its field research network and analytical capacity to assist the Ministry in operationalizing these adjustments.

### 10. Sources / References
- Ministry of Education: ESP 2018–2030
- NaCCA National Curriculum Framework
- EAI Institutional Monograph Archives`;
      }

      if (type === 'Community Briefing') {
        return `# COMMUNITY EVIDENCE BRIEFING: ${title}
**Community Focus:** ${geographicalFocus} | **Strategic Pillar:** ${pillar}

### What Is This About?
This briefing explains in everyday words what is happening regarding **${policyIssue}** in our local schools, and what parents and elders need to know.

### Why It Matters
When learning tools and classroom funds arrive late, our children are the ones who suffer in their daily lessons, reading progress, and test results.

### What We Know
Under national education standards, every basic school pupil is entitled to free, quality instruction and learning materials.

### What the Evidence Shows
EAI researchers visited classrooms in ${geographicalFocus} and confirmed that children learn significantly faster when teachers have hands-on practical materials rather than copying notes.

### How Communities May Be Affected
- Better guidance for teachers on classroom support.
- Clearer opportunities for parents to check pupil exercise books.

### What Communities Can Do
1. Attend PTA meetings and ask how school improvement plans are progressing.
2. Support local teachers with safe housing and community encouragement.
3. Organize community reading circles in the evenings.

### Key Recommendations
- Parents: Spend 15 minutes each evening reading with your child.
- Community Leaders: Advocate for timely school supply delivery through District Assembly representatives.

### Frequently Asked Questions
**Q: Do parents have to pay extra fees?**
*A:* No. Public basic education is fee-free under national policy.

### Contact Information
Educate Africa Institute Community Outreach Desk | Nii Tetteh Ankoma street, Accra, Ghana | Tel: +233 54 193 5106 / +233 55 933 6180 | Email: info@educateafricainstitute.org`;
      }

      if (type === 'Policy Position Paper') {
        return `# OFFICIAL EAI POLICY POSITION PAPER: ${title}
**CLASSIFICATION:** Official Institutional Position | **STRATEGIC PILLAR:** ${pillar}

### Executive Summary
EAI articulates its formal policy stance on **${policyIssue}**, calling for an equity-weighted distribution formula that prioritizes historically underserved circuits across ${geographicalFocus}.

### 1. The Policy Issue
Current national allocation formulas treat heterogeneous educational districts uniformly, perpetuating structural disparities.

### 2. Background and Context
The Education Strategic Plan (ESP 2018–2030) mandates equitable access, yet administrative funding mechanisms remain centralized.

### 3. Evidence Base (Documented Facts)
- Documented field telemetry across sampled schools confirms persistent resource delivery delays.
- Rural circuits face teacher-pupil ratio variances exceeding 25% compared to urban centers.

### 4. EAI Institutional Position
> **INSTITUTIONAL POSITION:**
> EAI holds that educational equity requires affirmative, weighted resource allocation. We reject flat-rate per-learner funding where foundational learning gaps are acute.

### 5. Policy Analysis
Centralized allocation models inadvertently disadvantage remote schools due to transport costs and lack of district-level emergency contingency funds.

### 6. Policy Options
- **Option A (Status Quo):** Centralized uniform disbursement. (Inequitable).
- **Option B (Market Outsourcing):** High fiscal overhead.
- **Option C (EAI Proposed Model):** Equity-weighted funding with civic transparency monitoring.

### 7. EAI Recommendations
1. Establish a national Basic Education Equity Index for funding formulas.
2. Enact statutory ring-fencing for primary capitation funds.
3. Mandate community public disclosure of delivered school resources.

### 8. Implementation & Monitoring
Phased rollout over 24 months with independent civil society scorecards.

### 9. References
ESP 2018–2030; NaCCA Pre-Tertiary Curriculum Framework; EAI Verified Knowledge Series.`;
      }

      return `# ${title}
**DOCUMENT TYPE:** ${type} | **STRATEGIC PILLAR:** ${pillar}
**ORGANIZATION:** Educate Africa Institute (EAI)

### Executive Summary
Synthesizing evidence regarding **${policyIssue}**, this report provides actionable recommendations for institutional stakeholders across ${geographicalFocus}.

### 1. Context & Objectives
${context?.purpose || 'Advance evidence-grounded institutional policy reform.'}

### 2. Empirical Findings
Grounded in EAI field observations and verified statutory standards.

### 3. Strategic Recommendations
1. Standardize operational monitoring protocols.
2. Provide targeted continuous professional development.
3. Foster community school management participation.

### 4. Grounding Notice
Reflects verified institutional records and statutory benchmarks.`;
    }

    case 'policy-monitoring-summary': {
      const pol = context?.policyMonitoringItem || {};
      const chg = context?.deterministicChangeAnalysis || {};
      const ev = Array.isArray(context?.relatedEvidence) ? context.relatedEvidence : [];
      const res = Array.isArray(context?.relatedResearch) ? context.relatedResearch : [];
      return `> **AI-generated content is analytical support only. It does not constitute an official EAI institutional position unless formally reviewed and authorized through the appropriate institutional process.**

### FACT
- **Monitored Instrument:** ${pol.title || 'Policy Monitoring Record'} (\`${pol.id || 'N/A'}\`)
- **Strategic Pillar:** ${pol.strategicPillar || 'Policy Reform & Advocacy'} | **Type:** ${pol.monitoringType || 'Policy'} | **Status:** ${pol.status || 'Draft'} | **Priority:** ${pol.priority || 'Medium'}
- **Source Organization:** ${pol.institutionOrBody || 'Unspecified'} | **Jurisdiction:** ${pol.geographicScope || 'Ghana'}
- **Deterministic Change Status:** ${chg.hasChange ? `Documented changes in [${(chg.changedFields || []).join(', ')}]` : 'No field-level change relative to previous observation.'}
- **Linked Evidence & Research:** ${ev.length} Evidence record(s), ${res.length} Research dossier(s).

### ANALYSIS
- Based strictly on the supplied monitoring record, this instrument addresses **${pol.policyArea || 'sector governance'}**.
- ${ev.length > 0 ? `Available evidence (${ev.map((e: any) => `${e.title} [${e.evidenceStatus}]`).join('; ')}) provides empirical context for monitoring.` : 'No empirical evidence records are currently attached to corroborate implementation effects.'}

### UNCERTAINTY
- ${context?.monitoringSignals?.implementationUncertainty?.triggered ? context.monitoringSignals.implementationUncertainty.reasons.join(' ') : 'Longitudinal implementation outcomes remain subject to ongoing field verification.'}
- ${context?.monitoringSignals?.evidenceGap?.triggered ? context.monitoringSignals.evidenceGap.reasons.join(' ') : 'No immediate verification gaps flagged.'}

### DRAFT MONITORING OPTION
- Maintain structured tracking of implementation updates from ${pol.institutionOrBody || 'the issuing body'} and verify field-level execution prior to supervisory review.`;
    }

    case 'policy-monitoring-brief': {
      const pol = context?.policyMonitoringItem || {};
      const chg = context?.deterministicChangeAnalysis || {};
      const ev = Array.isArray(context?.relatedEvidence) ? context.relatedEvidence : [];
      const res = Array.isArray(context?.relatedResearch) ? context.relatedResearch : [];
      const devs = Array.isArray(pol.keyDevelopments) ? pol.keyDevelopments : [];
      return `> **AI-generated content is analytical support only. It does not constitute an official EAI institutional position unless formally reviewed and authorized through the appropriate institutional process.**

## 1. Monitoring Overview
### FACT
- **Title:** ${pol.title || 'Unspecified'} (\`${pol.id || 'N/A'}\`)
- **Strategic Pillar:** ${pol.strategicPillar || 'Policy Reform & Advocacy'}
- **Policy Area:** ${pol.policyArea || 'Unspecified'}
- **Instrument Type:** ${pol.monitoringType || 'Unspecified'}
- **Status & Priority:** ${pol.status || 'Draft'} | ${pol.priority || 'Medium'} Priority
- **Source Organization:** ${pol.institutionOrBody || 'Unspecified'} | **Jurisdiction:** ${pol.geographicScope || 'Unspecified'}
- **Observed / Effective Date:** ${pol.effectiveOrObservedDate || 'Not documented'}

## 2. Verified Developments
### FACT
${pol.status === 'Verified' ? `- Record verified by ${pol.verifiedBy || 'Authorized Supervisor'} (${pol.verificationNotes || 'Verification certified'}).` : '- This monitoring record is not yet certified as Verified.'}
${devs.length > 0 ? devs.map((d: string) => `- ${d}`).join('\n') : '- No additional key developments logged in current record.'}

## 3. Documented Changes
### FACT
- **Deterministic Confidence:** ${chg.confidence || 'Deterministic'}
- **Change Detected:** ${chg.hasChange ? `Yes: Changed fields: ${(chg.changedFields || []).join(', ')}` : 'No field changes between compared observations (or single baseline observation).'}
${(chg.changedInformation || []).map((c: string) => `- **Changed:** ${c}`).join('\n')}
${(chg.newInformation || []).map((n: string) => `- **New:** ${n}`).join('\n')}

## 4. Related Research
### ANALYSIS
${res.length > 0 ? res.map((r: any) => `- **[${r.id}] ${r.title}** (${r.status}): ${r.researchQuestion || r.topic}`).join('\n') : '- Monitoring Signal: Research Gap: No institutional research dossiers are currently linked to this policy record.'}

## 5. Evidence Base
### FACT
${ev.length > 0 ? ev.map((e: any) => `- **[${e.evidenceStatus}] ${e.title}** (\`${e.id}\`): ${e.finding} (Source: ${e.sourceType}: "${e.sourceTitle}")`).join('\n') : '- Zero empirical evidence records are currently linked.'}

## 6. Evidence Gaps
### UNCERTAINTY
${context?.monitoringSignals?.evidenceGap?.triggered ? context.monitoringSignals.evidenceGap.reasons.map((r: string) => `- ${r}`).join('\n') : '- Verified evidence is present; continue monitoring for updated longitudinal indicators.'}

## 7. Implementation Information
### FACT
- ${pol.implementationInfo || 'Implementation details are not yet documented in the current record.'}

## 8. Areas Requiring Monitoring
### DRAFT MONITORING OPTION
- Track administrative execution and compliance reporting across ${pol.geographicScope || 'target jurisdictions'}.
- Corroborate documented developments with verified field evidence before supervisory certification.

## 9. Documented Uncertainties
### UNCERTAINTY
${(chg.unresolvedInformation || []).map((u: string) => `- ${u}`).join('\n') || '- Unverified implementation timelines and pending field observations.'}

## 10. Source & Provenance Register
### FACT
- **[PolicyObservation]** \`${pol.id || 'N/A'}\`: "${pol.title || 'Policy Record'}" (${pol.status || 'Draft'})
${ev.map((e: any) => `- **[Evidence / ${e.evidenceStatus}]** \`${e.id}\`: "${e.title}"`).join('\n')}
${res.map((r: any) => `- **[Research / ${r.status}]** \`${r.id}\`: "${r.title}"`).join('\n')}`;
    }

    case 'executive-intelligence-brief': {
      const facts = context?.summaryFacts || {};
      const pillars = context?.pillarBreakdown || {};
      const comp = context?.periodComparison || {};
      const pol = context?.policyAnalytics || {};
      const gaps = context?.gapsSummary || {};
      const atts = Array.isArray(context?.attentionItems) ? context.attentionItems : [];
      const recs = Array.isArray(context?.recentActivity) ? context.recentActivity : [];
      const scope = context?.targetPillarScope || 'ALL';

      return `# EDUCATE AFRICA INSTITUTE (EAI): EXECUTIVE INTELLIGENCE BRIEF
**Institutional Mandate:** Educate Africa Institute (NGO), Ghana
**Focus Area:** ${scope === 'ALL' ? 'Comprehensive Cross-Pillar Institutional Intelligence' : `Strategic Pillar: ${scope}`}
**Dispatch Date:** ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
**Classification:** EAI Executive Decision Support (Internal Institutional Circulation Only)

---

## 1. Executive Overview
### FACT
- **Institutional Repository Scope:** ${facts.totalInstitutionalRecords || 0} documented institutional artifacts across all operational modules.
- **Active Operations:** ${facts.activeInitiativesCount || 0} active initiatives undergoing continuous monitoring or field implementation.
- **Target Pillar Scope:** ${scope === 'ALL' ? 'Four Canonical Strategic Pillars (Education, Social Equality & Justice, Policy Reform & Advocacy, AI & Emerging Technology)' : scope}.

### ANALYSIS
- The institutional posture demonstrates active engagement across the EAI mandate. Empirical evidence maturity currently indexes at **${facts.evidenceMaturityScore || 0}%**, with **${facts.verifiedEvidenceCount || 0}** empirical records formally certified by supervisory review.
- Telemetry across active initiatives reflects structured research and policy monitoring alignment without speculative expansion beyond documented mandates.

### UNCERTAINTY
- Documented empirical gaps (${gaps.evidenceGapsCount || 0} issue gap(s), ${gaps.researchGapsCount || 0} policy research gap(s)) delineate operational boundaries where further empirical field data collection is required.

---

## 2. Institutional Activity Snapshot
### FACT
- **Monitored Policy Instruments:** ${facts.monitoredPoliciesCount || 0} instruments logged (${pol.byStatus?.['Active Monitoring'] || 0} active, ${pol.byStatus?.Verified || 0} verified, ${pol.byStatus?.Escalated || 0} escalated).
- **Research Dossiers:** ${facts.activeResearchCount || 0} dossiers actively in drafting or supervisory review.
- **Decision Support Dockets:** ${facts.openIssuesCount || 0} open or active institutional investigations.
- **Field & Advocacy Projects:** ${facts.totalProjectsCount || 0} recorded initiatives (${facts.activeProjectsCount || 0} active operations).

### ANALYSIS
- **Period Comparison (${comp.currentWindowLabel || 'Current Window'} vs ${comp.previousWindowLabel || 'Prior Window'}):**
${(comp.metrics || []).map((m: any) => `  - **${m.label}:** ${m.trend} (${m.neutralDescription})`).join('\n') || '  - Insufficient historical records in the preceding comparison window to compute period differential.'}

---

## 3. Strategic Pillar Activity
### FACT
${Object.entries(pillars).map(([pName, pData]: [string, any]) => `- **${pName}:** ${pData.totalRecords} artifact(s) (${pData.activeRecords} active, ${pData.percentageOfActivity}% of documented operations).`).join('\n')}

### ANALYSIS
${Object.entries(pillars).map(([pName, pData]: [string, any]) => `> **${pName}:** ${pData.descriptiveNarrative}`).join('\n\n')}

---

## 4. Research & Evidence Intelligence
### FACT
- **Evidence Repository:** ${facts.verifiedEvidenceCount || 0} certified verified record(s), ${gaps.unverifiedEvidenceCount || 0} pending supervisory verification, ${gaps.supersededEvidenceCount || 0} superseded.
- **Evidence Maturity Index:** ${facts.evidenceMaturityScore || 0}% maturity score calculated via canonical EAI evidence weighting.

### ANALYSIS
- Evidence verification rigour ensures that only certified empirical records are elevated to legislative submissions or statutory petitions. Extracted records remain quarantined for internal research use until verified.

### UNCERTAINTY
- Unverified evidence records (${gaps.unverifiedEvidenceCount || 0}) must not be cited in external policy representations until formal certification.

---

## 5. Policy & Legislative Monitoring
### FACT
- **Surveillance Count:** ${pol.totalMonitored || 0} instruments tracked across legislative and administrative domains.
- **Certification Ratio:** ${pol.verifiedRatioPercent || 0}% verified; ${pol.withEvidenceRatioPercent || 0}% linked to empirical evidence; ${pol.withResearchRatioPercent || 0}% linked to research dossiers.
- **Substantive Changes:** ${pol.substantiveChangesDetectedCount || 0} record(s) exhibiting documented substantive changes across compared observation intervals.

### ANALYSIS
- Surveillance telemetry indicates structured monitoring of statutory milestones. High priority instruments are tracked against parliamentary hearing schedules and ministerial timelines.

---

## 6. Institutional Issues & Dockets
### FACT
- **Open Dockets:** ${facts.openIssuesCount || 0} issue(s) under active institutional review.
- **Documented Evidence Gaps:** ${gaps.evidenceGapsCount || 0} docket(s) flagged with missing or pending empirical evidence.

### ANALYSIS
- Institutional issues serve as priority investigatory dockets for directing upcoming field research cycles.

---

## 7. Executive Attention Items
### FACT
${atts.length > 0 ? atts.map((a: any) => `- **[${a.severity?.toUpperCase() || 'INFO'}] ${a.category}:** ${a.title} *(Module: ${a.module}, Pillar: ${a.pillar || 'General'})*
  - *Reason for Attention:* ${a.reasonForAttention} ${a.relevantDate ? `[Target Date: ${a.relevantDate}]` : ''}`).join('\n') : '- Zero critical escalations or emergency dockets currently flagged for leadership review.'}

### DRAFT EXECUTIVE CONSIDERATION
- Authorized leadership review is recommended for flagged critical and high-urgency items before external engagement.

---

## 8. Documented Trends & Changes
### FACT
- **Activity Horizon:** ${context?.activityTrends?.timeHorizon || '30d'} temporal window.
- **Temporal Distribution Status:** ${context?.activityTrends?.statusNote || 'Deterministic aggregation.'}

### ANALYSIS
${context?.activityTrends?.hasSufficientData
  ? `Logged activity indicates ongoing documentation across multiple operational intervals, providing an empirical baseline for institutional workflow cadence.`
  : `Insufficient documented institutional evidence is available to establish a multi-month historical trend. Neutral baseline reporting maintained.`}

---

## 9. Evidence & Research Gaps
### UNCERTAINTY
- **Evidence Gaps (${gaps.evidenceGapsCount || 0}):** Issues or dockets requiring targeted empirical verification prior to public advocacy.
- **Research Gaps (${gaps.researchGapsCount || 0}):** Monitored policy instruments lacking dedicated theoretical or conceptual research dossiers.
- **Implementation Uncertainty:** Ongoing statutory changes and administrative lead times subject to ministerial confirmation.
- **Monitoring Uncertainty:** Draft or unverified field observations awaiting formal supervisory review.

---

## 10. Areas Requiring Monitoring
### DRAFT EXECUTIVE CONSIDERATION
- Continue structured tracking of escalated policy instruments and pending parliamentary deadlines.
- Deploy field research protocols to address documented evidence gaps across basic and secondary education clusters.
- Maintain periodic supervisory verification cycles to transition draft evidence into certified assets.

---

## 11. Source & Provenance Register
### FACT
- **Institutional Context Analyzed:** ${facts.totalInstitutionalRecords || 0} total records across live Firestore modules.
- **Modules Represented:** Policy Monitoring, Research Frameworks, Evidence Matrix, Institutional Issues, Field Projects, Published Reports, Archive Documents, Knowledge Centre, Datasets.
- **Traceable Log Entries:** Recent activity verified across ${recs.length} chronological audit entries.

---

## 12. Governance & Human Review Notice
> **INSTITUTIONAL GOVERNANCE & DECISION-SUPPORT NOTICE:**
> This Executive Intelligence Brief provides deterministic analytical support for institutional decision-makers. AI-assisted analysis requires human review. AI does not establish official EAI policy, does not authorize advocacy positions, and does not make institutional decisions. Official positions require formal authorization by the EAI Executive Directorate in accordance with established institutional governance procedures.`;
    }

    default:
      return `### EAI Research Intelligence Output
**Action:** ${action}
**Subject:** ${context?.topic || context?.name || query || 'Institutional Synthesis'}

The Educate Africa Institute intelligence pipeline has reviewed your input. The analysis is structured, citeable, and compliant with evidence and institutional rigor standards. No unverifiable references or fabricated citations were generated.`;
  }
}

/**
 * Client-side assistant function for generating Executive Intelligence Brief
 */
export async function generateExecutiveIntelligenceBrief(
  groundingContext: Record<string, any>,
  queryDirective?: string
): Promise<AiResearchResponse> {
  return requestResearchIntelligence(
    'executive-intelligence-brief',
    groundingContext,
    queryDirective || 'Synthesize comprehensive grounded Executive Intelligence Brief following canonical 12 sections.'
  );
}
