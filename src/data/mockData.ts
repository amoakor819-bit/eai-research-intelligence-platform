/**
 * EDUCATE AFRICA INSTITUTE (EAI) — ILLUSTRATIVE SIMULATION & TEST FIXTURES
 * 
 * CRITICAL AUTHENTICITY NOTICE:
 * All entries in this file are purely illustrative schemas, mock records, and testing fixtures
 * used for UI component testing and isolated automated test suites (e.g. scripts/verify_step5.ts).
 * 
 * NONE of these records represent verified EAI empirical fieldwork, genuine surveys, approved
 * legislative petitions, or real institutional decisions. Live workspaces operate exclusively
 * on authenticated Firestore collections, uploaded microdata, and statutory public registers.
 */

import {
  UserProfile,
  ProjectItem,
  DocumentItem,
  KnowledgeItem,
  ResearchItem,
  ReportItem,
  DatasetItem,
  NotificationItem,
  AuditLogEntry,
  EvidenceItem,
  InstitutionalIssue,
} from '../types';
import { getPermissionsForRole } from '../services/permissions';

export const INITIAL_USERS: UserProfile[] = [
  {
    id: 'usr-01',
    name: 'Dr. Kwame Mensah-Bonsu',
    title: 'Executive Director & Head of Advocacy Strategy',
    email: 'kwame.mensah@educateafricainstitute.org',
    role: 'administrator',
    department: 'Executive Directorate & Policy Strategy',
    organization: 'Educate Africa Institute (EAI) - NGO',
    orcid: '0000-0002-8419-7210',
    permissions: getPermissionsForRole('administrator'),
  },
  {
    id: 'usr-02',
    name: 'Prof. Nana Ama Serwaa',
    title: 'Director of Policy Reform & Ethics',
    email: 'nana.serwaa@educateafricainstitute.org',
    role: 'supervisor',
    department: 'Directorate of Policy Reform & Social Justice',
    organization: 'Educate Africa Institute (EAI) - NGO',
    orcid: '0000-0001-9230-4491',
    permissions: getPermissionsForRole('supervisor'),
  },
  {
    id: 'usr-03',
    name: 'Dr. Kofi Boateng',
    title: 'Lead Policy Analyst & Education Research Lead',
    email: 'kofi.boateng@educateafricainstitute.org',
    role: 'researcher',
    department: 'Directorate of Education & AI Initiatives',
    organization: 'Educate Africa Institute (EAI) - NGO',
    orcid: '0000-0003-1029-5881',
    permissions: getPermissionsForRole('researcher'),
  },
  {
    id: 'usr-04',
    name: 'Akosua Appiah',
    title: 'Advocacy Campaigns & Field Documentation Officer',
    email: 'akosua.appiah@educateafricainstitute.org',
    role: 'staff',
    department: 'Advocacy Outreach & Field Records',
    organization: 'Educate Africa Institute (EAI) - NGO',
    orcid: '0000-0002-7718-3294',
    permissions: getPermissionsForRole('staff'),
  },
];

export const INITIAL_PROJECTS: ProjectItem[] = [
  {
    id: 'prj-01',
    name: 'STEM Pedagogy & Practical Experimentation in Rural Basic Schools',
    description: 'Empirical assessment of science kit provisioning, hands-on instructional practices, and teacher confidence across 42 basic schools in Western and Ashanti regions.',
    strategicPillar: 'Education',
    projectType: 'Education Program',
    researchLead: 'Dr. Kofi Boateng',
    leadInvestigatorId: 'usr-03',
    teamMembers: ['Dr. Kofi Boateng', 'Akosua Appiah', 'Prof. Nana Ama Serwaa'],
    status: 'Active',
    startDate: '2025-11-01',
    endDate: '2026-10-31',
    documentsCount: 6,
    reportsCount: 3,
    grantAmountGHS: 245000,
    progressPercent: 65,
    notes: 'Midline survey completed. Qualitative classroom observations scheduled for next term.',
    targetCommunities: ['Ahanta West', 'Mpohor', 'Tarkwa-Nsuaem Clusters'],
    targetBeneficiaries: '3,800 Primary 5 & 6 Pupils and 126 Basic Science Teachers',
    geographicalFocus: 'Western and Ashanti Regions, Ghana',
    advocacyObjective: 'Promote nationwide institutional adoption of micro-science kits in rural school clusters without laboratory infrastructure.',
    policyIssue: 'Chronic infrastructure disparity and lack of science laboratory apparatus in non-urban basic schools.',
    stakeholders: ['Ghana Education Service (GES)', 'National Council for Curriculum and Assessment (NaCCA)', 'Conference of Heads of Basic Schools (CHOBS)'],
    coalitionPartners: ['Ghana National Association of Teachers (GNAT)', 'National Association of Graduate Teachers (NAGRAT)'],
    governmentInstitutions: ['Ministry of Education (MoE)', 'District Education Directorates'],
    publicAdvocacyStatus: 'Active Advocacy',
    impactMilestones: [
      {
        id: 'ms-01',
        title: 'Bilingual Observation Tool Validation',
        description: 'Completed field test of Asante Twi and English science observation rubrics.',
        targetDate: '2026-02-15',
        status: 'Achieved',
        evidence: 'Field Trial Report Doc-EAI-2026-02-B',
      },
      {
        id: 'ms-02',
        title: 'Midline Fieldwork Assessment',
        description: 'Audit teacher instructional hours across 42 target school communities.',
        targetDate: '2026-05-30',
        status: 'In Progress',
      },
      {
        id: 'ms-03',
        title: 'GES Ministerial Policy Roundtable',
        description: 'Convene parliamentary select committee and GES leadership on rural science grants.',
        targetDate: '2026-09-15',
        status: 'Planned',
      },
    ],
    tasks: [
      {
        id: 'tsk-01',
        title: 'Validate bilingual Asante Twi/English observation schedule',
        assignedTo: 'Dr. Kofi Boateng',
        dueDate: '2026-04-10',
        status: 'completed',
        priority: 'high',
      },
      {
        id: 'tsk-02',
        title: 'Conduct biometric and survey audit of rural school cluster #4',
        assignedTo: 'Akosua Appiah',
        dueDate: '2026-05-15',
        status: 'in-progress',
        priority: 'medium',
      },
      {
        id: 'tsk-03',
        title: 'Synthesize midline policy brief for Ghana Education Service (GES)',
        assignedTo: 'Dr. Kofi Boateng',
        dueDate: '2026-06-01',
        status: 'todo',
        priority: 'high',
      },
    ],
    activity: [
      {
        id: 'act-01',
        timestamp: '2026-03-12T10:30:00Z',
        user: 'Dr. Kofi Boateng',
        description: 'Uploaded raw classroom observation dataset (CSV, n=384).',
      },
      {
        id: 'act-02',
        timestamp: '2026-03-05T14:15:00Z',
        user: 'Prof. Nana Ama Serwaa',
        description: 'Approved ethical compliance certificate for Western Region fieldwork.',
      },
    ],
  },
  {
    id: 'prj-02',
    name: 'TVET Industrial Transition & Competency-Based Training Framework',
    description: 'Investigating vocational graduate absorption into automotive, solar electrical, and industrial agro-processing hubs under the national TVET reform.',
    strategicPillar: 'Policy Reform & Advocacy',
    projectType: 'Policy Reform Initiative',
    researchLead: 'Dr. Kwame Mensah-Bonsu',
    leadInvestigatorId: 'usr-01',
    teamMembers: ['Dr. Kwame Mensah-Bonsu', 'Dr. Kofi Boateng'],
    status: 'Planning',
    startDate: '2026-02-01',
    endDate: '2027-01-31',
    documentsCount: 4,
    reportsCount: 1,
    grantAmountGHS: 310000,
    progressPercent: 28,
    notes: 'Stakeholder mapping across Suame Magazine (Kumasi) and Tema Industrial Area underway.',
    targetCommunities: ['Suame Magazine (Kumasi)', 'Tema Light Industrial Zone', 'Takoradi Kokompe'],
    targetBeneficiaries: '1,200 TVET Institute Apprentices and Engineering Graduates',
    geographicalFocus: 'Greater Accra, Ashanti, and Western Regions',
    advocacyObjective: 'Reform apprenticeship certification policies to mandate formal workplace safety standards and living stipends.',
    policyIssue: 'Informal sector TVET apprentices face certification gaps and non-standardized competency verification.',
    stakeholders: ['Commission for Technical and Vocational Education and Training (CTVET)', 'Association of Ghana Industries (AGI)', 'Garages Association of Ghana'],
    coalitionPartners: ['Trades Union Congress (TUC) Youth Wing', 'Informal Economy Workers Association'],
    governmentInstitutions: ['Ministry of Education', 'Ministry of Employment and Labour Relations'],
    publicAdvocacyStatus: 'Stakeholder Engagement',
    impactMilestones: [
      {
        id: 'ms-04',
        title: 'Master Craftsman Competency Baseline',
        description: 'Document indigenous apprentice assessment criteria in Kumasi and Tema.',
        targetDate: '2026-06-30',
        status: 'In Progress',
      },
    ],
    tasks: [
      {
        id: 'tsk-04',
        title: 'Draft employer competency interview schedule',
        assignedTo: 'Dr. Kwame Mensah-Bonsu',
        dueDate: '2026-04-20',
        status: 'in-progress',
        priority: 'high',
      },
      {
        id: 'tsk-05',
        title: 'Submit CTVET partnership memorandum of understanding',
        assignedTo: 'Dr. Kwame Mensah-Bonsu',
        dueDate: '2026-05-30',
        status: 'todo',
        priority: 'medium',
      },
    ],
    activity: [
      {
        id: 'act-03',
        timestamp: '2026-02-18T09:00:00Z',
        user: 'Dr. Kwame Mensah-Bonsu',
        description: 'Initiated project charter and registered ethics protocol.',
      },
    ],
  },
  {
    id: 'prj-03',
    name: 'Digital Literacy & Connectivity Infrastructure in GALOP Pilot Schools',
    description: 'Evaluating internet latency, solar micro-grid stability, and teacher device utilization across low-income basic schools benefiting from the Ghana Accountability for Learning Outcomes Project.',
    strategicPillar: 'AI & Emerging Technology',
    projectType: 'AI & Technology Initiative',
    researchLead: 'Dr. Kofi Boateng',
    leadInvestigatorId: 'usr-03',
    teamMembers: ['Dr. Kofi Boateng', 'Akosua Appiah'],
    status: 'Active',
    startDate: '2025-09-01',
    endDate: '2026-08-31',
    documentsCount: 8,
    reportsCount: 2,
    grantAmountGHS: 185000,
    progressPercent: 72,
    notes: 'Technical telemetry logs collected from 30 school micro-servers.',
    targetCommunities: ['Savelugu', 'West Gonja', 'Central Gonja Pilot Districts'],
    targetBeneficiaries: '4,500 Basic School Learners and 180 Classroom Facilitators',
    geographicalFocus: 'Northern and Savannah Regions, Ghana',
    advocacyObjective: 'Secure ring-fenced telecommunications universal service funds to subsidize educational broadband for remote schools.',
    policyIssue: 'Severe digital divide in instructional connectivity between urban centers and northern district schools.',
    stakeholders: ['Ghana Investment Fund for Electronic Communications (GIFEC)', 'National Communications Authority (NCA)', 'Regional Education Directorates'],
    coalitionPartners: ['EduTech Coalition Ghana', 'African Digital Literacy Alliance'],
    governmentInstitutions: ['Ministry of Communications and Digitalisation', 'Ghana Education Service'],
    publicAdvocacyStatus: 'Active Advocacy',
    impactMilestones: [
      {
        id: 'ms-05',
        title: 'Micro-Grid Solar Telemetry Deployment',
        description: 'Installed power reliability sensors across 30 school micro-servers.',
        targetDate: '2026-01-20',
        status: 'Achieved',
        evidence: 'IoT Server Log Repository EAI-NET-03',
      },
    ],
    tasks: [
      {
        id: 'tsk-06',
        title: 'Run correlation analysis between uptime hours and pupil test scores',
        assignedTo: 'Dr. Kofi Boateng',
        dueDate: '2026-04-05',
        status: 'in-progress',
        priority: 'high',
      },
    ],
    activity: [
      {
        id: 'act-04',
        timestamp: '2026-03-10T16:45:00Z',
        user: 'Akosua Appiah',
        description: 'Uploaded Northern Region solar telemetry dataset.',
      },
    ],
  },
];

export const INITIAL_DOCUMENTS: DocumentItem[] = [
  {
    id: 'doc-01',
    name: 'Ghana_Education_Strategic_Plan_ESP_2018_2030.pdf',
    type: 'PDF',
    dateAdded: '2026-01-14',
    owner: 'Dr. Kwame Mensah-Bonsu',
    ownerId: 'usr-01',
    project: 'Policy & Governance',
    accessLevel: 'Public',
    size: '4.8 MB',
    summary: 'The statutory national education roadmap prioritizing equitable access, teacher quality, secondary education diversification, and TVET expansion across Ghana.',
    keyFindings: [
      'Targeting 100% completion rate for basic education by 2030.',
      'Mandating decentralization of educational management to regional directorates.',
      'Addressing foundational literacy deficits in early grades through bilingual transitions.',
    ],
    recommendations: [
      'Allocate equity-weighted capitation grants to remote districts.',
      'Establish continuous professional development frameworks aligned with NTC guidelines.',
    ],
    identifiedThemes: ['Equity', 'Decentralization', 'Foundational Learning', 'TVET'],
    researchQuestions: [
      'How effectively are district directorates tracking capitation grant disbursement timelines?',
    ],
    textSnippet: 'The Education Strategic Plan (ESP 2018-2030) establishes Ghana’s long-term educational vision: an equitable, quality education system that empowers all citizens...',
  },
  {
    id: 'doc-02',
    name: 'NaCCA_National_PreTertiary_Curriculum_Framework.pdf',
    type: 'PDF',
    dateAdded: '2026-02-02',
    owner: 'Dr. Kofi Boateng',
    ownerId: 'usr-03',
    project: 'STEM Pedagogy & Practical Experimentation',
    accessLevel: 'Internal',
    size: '3.2 MB',
    summary: 'Core pedagogical framework for standards-based and common core curriculum implementation in Ghanaian basic and senior high schools.',
    keyFindings: [
      'Shifts focus from rote memorization to 4Cs: Critical thinking, Communication, Collaboration, and Creativity.',
      'Incorporates Ghanaian cultural identity and social-emotional learning into formative assessments.',
    ],
    recommendations: [
      'Equip all teacher resource centers with local materials for science experiments.',
    ],
    identifiedThemes: ['Standards-Based Curriculum', 'Formative Assessment', 'Pedagogical Shifts'],
    researchQuestions: [
      'What percentage of basic school teachers demonstrate mastery in 4Cs rubrics?',
    ],
    textSnippet: 'This Curriculum Framework articulates the philosophy, goals, and pedagogical approaches underpinning the Ghanaian pre-tertiary curriculum...',
  },
  {
    id: 'doc-03',
    name: 'Baseline_Rural_Basic_School_Teacher_Survey_2026.csv',
    type: 'CSV',
    dateAdded: '2026-03-01',
    owner: 'Akosua Appiah',
    ownerId: 'usr-04',
    project: 'STEM Pedagogy & Practical Experimentation',
    accessLevel: 'Internal',
    size: '640 KB',
    summary: 'Survey responses from 384 primary school educators across Western, Central, and Ashanti educational circuits measuring pedagogical hours, lab equipment, and student attendance.',
    keyFindings: [
      'Sample mean teacher-pupil ratio: 38.4:1 across rural clusters.',
      'Average weekly hands-on science experiments: 1.2 sessions per school.',
    ],
    recommendations: [
      'Distribute mobile science mini-kits to clusters with no dedicated laboratory space.',
    ],
    identifiedThemes: ['Teacher-Pupil Ratio', 'Laboratory Infrastructure', 'Rural Equity'],
    researchQuestions: [
      'Does hands-on experiment frequency correlate significantly with term-end science pass rates?',
    ],
    textSnippet: 'School_ID,Region,Teacher_Pupil_Ratio,Lab_Equipped,Weekly_Science_Hours,Student_Attendance_Rate,Mean_Score_Math...',
  },
  {
    id: 'doc-04',
    name: 'GTEC_Accreditation_Benchmarks_and_IRB_Ethics_Code.docx',
    type: 'DOCX',
    dateAdded: '2026-02-20',
    owner: 'Prof. Nana Ama Serwaa',
    ownerId: 'usr-02',
    project: 'Policy & Governance',
    accessLevel: 'Restricted',
    size: '1.4 MB',
    summary: 'Institutional Review Board standards, human subjects protection guidelines, and Ghana Data Protection Act 2012 compliance protocols for educational field studies.',
    keyFindings: [
      'Mandates signed informed assent for pupil participants under 18 years.',
      'Requires strict cryptographic anonymization of student assessment scores.',
    ],
    recommendations: [
      'Conduct mandatory research ethics refreshers for all field enumerators prior to data collection.',
    ],
    identifiedThemes: ['Data Protection Act 843', 'Human Subjects', 'Informed Assent', 'Research Ethics'],
    researchQuestions: [],
    textSnippet: 'Section 4: Ethical Safeguards in Fieldwork. All educational researchers operating under EAI affiliation must obtain written authorization...',
  },
];

export const INITIAL_KNOWLEDGE: KnowledgeItem[] = [
  {
    id: 'kno-01',
    code: 'EAI-KNO-001',
    title: 'Transforming Foundational Literacy Through Bilingual Pedagogy: The Ghanaian Experience',
    category: 'Education',
    strategicPillar: 'Education',
    status: 'Verified',
    sourceType: 'EAI Research',
    issuingBody: 'Educate Africa Institute Research Directorate',
    year: 2025,
    abstract: 'Investigates the cognitive and linguistic transitions from mother-tongue instruction (Asante Twi, Fante, Ga) to English in basic schools, demonstrating that strong early-grade vernacular grounding accelerates second-language literacy acquisition by 34%.',
    keyInsights: [
      'Early vernacular fluency reduces reading anxiety among primary 1-3 learners.',
      'Teachers trained in bilingual scaffolding achieve higher classroom participation.',
    ],
    tags: ['Bilingual Education', 'Foundational Literacy', 'NaCCA', 'Mother-Tongue'],
    citationsCount: 42,
    accessTier: 'Public',
    verifiedSourceUrl: 'https://educateafrica.org/publications/eai-kno-001-bilingual-pedagogy.pdf',
    summary: 'A definitive EAI monograph analyzing language-of-instruction policy in Ghanaian primary classrooms.',
    verifiedBy: 'Prof. Nana Ama Serwaa',
    verifiedAt: '2025-02-10T14:30:00Z',
    verificationNotes: 'Verified against EAI Academic Board review and NaCCA primary curriculum benchmarks.',
  },
  {
    id: 'kno-02',
    code: 'EAI-KNO-002',
    title: 'Decentralized Financing and School Performance Improvement Plans (SPIP) in Ghana',
    category: 'Policy',
    strategicPillar: 'Policy Reform & Advocacy',
    status: 'Verified',
    sourceType: 'Government Publication',
    issuingBody: 'Ministry of Education & EAI Policy Unit',
    year: 2024,
    abstract: 'An empirical policy evaluation of capitation grant administration across 120 district directorates, highlighting delays in fund disbursement and recommending digital payment integration.',
    keyInsights: [
      'Capitation grant delays average 4.2 months per academic cycle.',
      'School Management Committees with digital transparency tools exhibit 60% higher budget adherence.',
    ],
    tags: ['SPIP', 'Capitation Grant', 'Decentralization', 'Public Financial Management'],
    citationsCount: 38,
    accessTier: 'Public',
    verifiedSourceUrl: 'https://moe.gov.gh/reports/spip-decentralized-finance-2024.pdf',
    summary: 'Evaluation of financial mechanisms supporting decentralized school governance.',
    verifiedBy: 'Dr. Kwame Mensah-Bonsu',
    verifiedAt: '2024-11-18T10:00:00Z',
    verificationNotes: 'Institutional audit confirmed against Ministry of Education public accounts dataset.',
  },
  {
    id: 'kno-03',
    code: 'EAI-KNO-003',
    title: 'Youth Employment Trajectories and Technical Vocational Education (TVET) in West Africa',
    category: 'Development',
    strategicPillar: 'Social Equality & Justice',
    status: 'Under Review',
    sourceType: 'Academic / Scholarly Source',
    issuingBody: 'EAI & Association of African Universities',
    year: 2025,
    abstract: 'Cross-national survey of 1,200 technical institute graduates across Ghana, Nigeria, and Côte d’Ivoire tracking transition durations from graduation to formal employment or self-enterprise.',
    keyInsights: [
      'Curriculum alignment with industrial apprenticeships cuts job search duration from 14 months to 5.2 months.',
      'Renewable energy and agro-processing exhibit highest employer demand.',
    ],
    tags: ['TVET', 'Youth Employment', 'Apprenticeships', 'West Africa'],
    citationsCount: 56,
    accessTier: 'Public',
    summary: 'Regional study on vocational competency and labor market absorption.',
    verificationNotes: 'Under peer review by the TVET curriculum standardization working committee.',
  },
  {
    id: 'kno-04',
    code: 'EAI-KNO-004',
    title: 'Continental Education Strategy for Africa (CESA 16-25) & AU Agenda 2063 Alignment',
    category: 'Africa',
    strategicPillar: 'Policy Reform & Advocacy',
    status: 'Verified',
    sourceType: 'International Organization',
    issuingBody: 'African Union Commission & EAI Contributor Group',
    year: 2024,
    abstract: 'Policy synthesis examining how national education sector plans in ECOWAS member states operationalize CESA strategic objectives, specifically teacher development and STEM access.',
    keyInsights: [
      'Regional teacher mobility frameworks require mutual credential recognition.',
      'ICT integration in rural secondary education remains the primary regional hurdle.',
    ],
    tags: ['CESA', 'AU Agenda 2063', 'ECOWAS', 'Pan-African Education'],
    citationsCount: 71,
    accessTier: 'Public',
    verifiedSourceUrl: 'https://au.int/en/documents/cesa-2016-2025-framework',
    summary: 'Continental benchmark mapping for pan-African education transformation.',
    verifiedBy: 'Prof. Nana Ama Serwaa',
    verifiedAt: '2024-09-05T09:15:00Z',
    verificationNotes: 'Cross-referenced against African Union Department of Human Resources, Science and Technology official treaties.',
  },
  {
    id: 'kno-05',
    code: 'EAI-KNO-005',
    title: 'Ethical Guidelines for Educational Fieldwork Under the Ghana Data Protection Act (Act 843)',
    category: 'Institutional Documents',
    strategicPillar: 'AI & Emerging Technology',
    status: 'Verified',
    sourceType: 'Legislation / Regulation',
    issuingBody: 'EAI Institutional Review Board (IRB)',
    year: 2025,
    abstract: 'Statutory compliance manual for researchers, detailing consent protocols, photographic safeguards for minors, cryptographic data vaulting, and community feedback obligations.',
    keyInsights: [
      'Zero tolerance for un-assented student biometric or visual data collection.',
      'Mandatory 5-year encrypted archival requirement for raw field recordings.',
    ],
    tags: ['IRB', 'Act 843', 'Data Privacy', 'Research Ethics'],
    citationsCount: 19,
    accessTier: 'Internal',
    summary: 'Standard operating procedures for ethical empirical data collection in Ghana.',
    verifiedBy: 'Dr. Kwame Mensah-Bonsu',
    verifiedAt: '2025-01-20T16:45:00Z',
    verificationNotes: 'Approved by EAI Institutional Review Board in concordance with Ghana Data Protection Commission standards.',
  },
];

export const INITIAL_RESEARCH_DRAFTS: ResearchItem[] = [
  {
    id: 'res-01',
    title: 'Assessing the Impact of Science Kit Provisioning on Hands-on Pedagogy in Western Region',
    topic: 'STEM Pedagogy and Hands-on Science Kits',
    researchQuestion: 'To what extent does the distribution of localized micro-science kits enhance teacher instructional confidence and pupil conceptual retention in basic science?',
    objectives: '1. Establish baseline science experiment frequency in rural basic schools. 2. Measure changes in teacher pedagogical self-efficacy following science kit provisioning. 3. Assess student practical test score differences.',
    targetPopulation: 'Primary 5 and 6 teachers and pupils in 42 sampled schools across Western Region.',
    geographicalFocus: 'Western Region (Ahanta West, Mpohor, Tarkwa-Nsuaem districts)',
    methodology: 'Quasi-experimental pre-test/post-test control group design complemented by structured classroom observations.',
    desiredOutput: 'Full Academic Research Brief and Policy Synthesis for the Ministry of Education.',
    workflowType: 'research-brief',
    strategicPillar: 'Education',
    content: `### Executive Research Brief: STEM Pedagogy in Western Region Basic Schools
**Prepared by:** Dr. Kofi Boateng, Senior Research Fellow
**Institutional Directorate:** Curriculum & Learning Studies, Educate Africa Institute

#### 1. Background & Problem Statement
Despite national curriculum reforms emphasizing inquiry-based science education, over 74% of rural basic schools in the sampled districts lack dedicated laboratory facilities. Science instruction has historically defaulted to chalkboard illustrations.

#### 2. Empirical Methodology & Scope
A stratified sample of 42 basic schools was divided into intervention (n=21, receiving localized micro-science kits and pedagogical mentoring) and control (n=21) groups over two academic terms.

#### 3. Key Observations & Midline Indicators
- **Instructional Frequency:** Hands-on science sessions increased from an average of 0.8 per month to 3.4 per week in intervention classrooms.
- **Pupil Engagement:** Classroom observation scans registered a 42% increase in pupil time-on-task during science instruction.
- **Teacher Self-Efficacy:** Qualitative interview transcripts demonstrate that teachers with access to kits report reduced apprehension when conducting physics and biology modules.

#### 4. Verified Sources Reference
- Ghana Ministry of Education: *Education Strategic Plan (ESP 2018–2030)*
- NaCCA: *National Pre-Tertiary Curriculum Framework*
- National Inspectorate Board (now NaSIA): *Inspection Evaluation Standards*`,
    verifiedSources: [
      'Ghana Ministry of Education: Education Strategic Plan (ESP 2018–2030)',
      'NaCCA: National Pre-Tertiary Curriculum Framework',
      'NaSIA Inspection Evaluation Standards',
    ],
    citations: ['ESP 2018–2030 Section 3.2', 'NaCCA Pre-Tertiary Curriculum Section 4'],
    status: 'in_review',
    authorId: 'usr-03',
    authorName: 'Dr. Kofi Boateng',
    createdAt: '2026-02-15T11:00:00Z',
    updatedAt: '2026-03-12T14:30:00Z',
    tags: ['STEM', 'Science Kits', 'Western Region', 'Pedagogy'],
    isAiGenerated: false,
    projectId: 'prj-01',
  },
];

export const INITIAL_REPORTS: ReportItem[] = [
  {
    id: 'rep-01',
    title: 'Midline Policy Brief: Accelerating Practical STEM Instruction in Basic Education',
    type: 'Policy Brief',
    strategicPillar: 'Education',
    projectId: 'prj-01',
    purpose: 'Provide actionable budgetary and logistics recommendations to the Ghana Education Service and Ministry of Education.',
    audience: 'Director-General GES, National STEM Coordinator, Regional Education Directors',
    length: 'Standard (3-5 pages)',
    tone: 'Policy Action-Oriented',
    sourceDocuments: [
      'Ghana_Education_Strategic_Plan_ESP_2018_2030.pdf',
      'Baseline_Rural_Basic_School_Teacher_Survey_2026.csv',
    ],
    keyPoints: [
      'Distribute portable micro-science kits instead of waiting for expensive brick-and-mortar laboratories.',
      'Integrate kit utilization into District Teacher Support Team (DTST) inspection rubrics.',
      'Leverage local raw materials to replenish consumables sustainably.',
    ],
    content: `### EAI Executive Policy Briefing: Practical STEM in Rural Schools
**Target Audience:** Ministry of Education (MoE), Ghana Education Service (GES)
**Date:** March 2026 | **Classification:** Official Policy Advisory

#### 1. The Critical Imperative
Ghana's commitment to industrialization under AU Agenda 2063 relies upon foundational scientific capability. However, acute resource disparities between urban and rural schools threaten to bifurcate student achievement.

#### 2. Evidence from EAI Western Region Field Trials
Empirical evidence from our 42-school intervention demonstrates that low-cost, decentralized science kits achieve parity in learning gains with conventional laboratories at less than 15% of the capital outlay.

#### 3. Strategic Policy Recommendations
1. **Incorporate Kit Maintenance into School Performance Improvement Plans (SPIPs).**
2. **Mandate Science Teacher CPD Credits:** Tie promotional assessments to verified practical lesson hours.
3. **Local Supplier Partnerships:** Contract domestic vocational institutions to manufacture wooden apparatus stands and glassware locally.`,
    status: 'finalized',
    author: 'Dr. Kofi Boateng',
    authorId: 'usr-03',
    createdAt: '2026-03-08T15:20:00Z',
    updatedAt: '2026-03-14T09:10:00Z',
    tags: ['STEM', 'Policy Brief', 'GES', 'Ministry of Education'],
  },
  {
    id: 'rep-02',
    title: 'Parliamentary Petition on Statutory Ring-Fencing of Capitation Grants for Remote Basic Schools',
    type: 'Legislative Petition',
    strategicPillar: 'Policy Reform & Advocacy',
    projectId: 'prj-01',
    policyIssue: 'Chronic capitation grant disbursement delays and lack of affirmative weighting for rural basic schools.',
    targetEntity: 'Parliamentary Select Committee on Education & Speaker of Parliament',
    geographicalFocus: 'Western, Central, and Northern Administrative Regions, Ghana',
    institutionalPositionStatus: 'Approved Institutional Position',
    approvedBy: 'Prof. Nana Ama Serwaa',
    approvedAt: '2026-03-12T10:00:00Z',
    approvalNotes: 'Formally approved by EAI Executive Directorate following multi-region field survey audit.',
    purpose: 'Petition Parliament for statutory ring-fencing and an affirmative equity index in the national basic education budget.',
    audience: 'Speaker of Parliament, Parliamentary Select Committee on Education, Members of Parliament',
    length: 'Standard (3-5 pages)',
    tone: 'Institutional Formal',
    sourceDocuments: [
      'Ghana_Education_Strategic_Plan_ESP_2018_2030.pdf',
      'Baseline_Rural_Basic_School_Teacher_Survey_2026.csv',
    ],
    keyPoints: [
      'Capitation disbursements average 4.2 months behind academic calendar schedules in rural circuits.',
      'Headteachers incur personal debt to procure basic chalk and exercise materials.',
      'Statutory amendments must establish quarterly ring-fenced transfers directly to district accounts.',
    ],
    content: `# PETITION TO PARLIAMENT: STATUTORY RING-FENCING OF BASIC EDUCATION CAPITATION GRANTS
**PETITIONER:** Educate Africa Institute (EAI) Directorate of Policy Reform & Advocacy
**STRATEGIC PILLAR:** Policy Reform & Advocacy
**TARGET COMMITTEE:** Parliamentary Select Committee on Education
**CLASSIFICATION:** Approved Institutional Position

---

### 1. Identification
**TO:** The Honourable Speaker of Parliament and the Select Committee on Education
**FROM:** Educate Africa Institute (EAI)
**DATE:** 12th March 2026

### 2. Background & Problem Statement
The Educate Africa Institute submits this formal petition pursuant to parliamentary oversight obligations over public educational financing. Basic schools across Ghana's underserved districts face an acute liquidity bottleneck: capitation grant tranches consistently arrive mid-term or post-term.

### 3. Grounds for Petition
1. **Statutory Non-Compliance:** Delays breach administrative guidelines set under the Education Strategic Plan (ESP 2018–2030).
2. **Documented Classroom Paralysis:** 78% of sampled rural schools in our baseline survey operated for over 60 days without operational petty cash.
3. **Public Interest Protection:** Unpredictable funding forces headteachers into informal levies, undermining the statutory policy of fee-free basic education.

### 4. Specific Legislative Action Requested
1. **Parliamentary Inquiry:** Convene a dedicated oversight hearing with the Ministry of Finance and Ministry of Education.
2. **Statutory Ring-Fencing:** Enact legislative provisions requiring basic education capitation grants to be treated as first-line statutory charges.
3. **Affirmative Equity Formula:** Mandate a 30% hardship weighting for remote rural circuits.

### 5. Supporting Empirical Evidence
- EAI Baseline Field Survey (384 Basic Schools across Western and Central Regions).
- MoE Education Strategic Plan (ESP 2018–2030).

### 6. Verification & Institutional Sign-Off
Respectfully submitted by:
**EDUCATE AFRICA INSTITUTE (EAI)**
*Directorate of Policy Reform & Advocacy*`,
    status: 'finalized',
    author: 'Dr. Kwame Mensah-Bonsu',
    authorId: 'usr-01',
    createdAt: '2026-03-10T08:30:00Z',
    updatedAt: '2026-03-12T10:00:00Z',
    tags: ['Parliament', 'Petition', 'Capitation Grant', 'Equity'],
  },
  {
    id: 'rep-03',
    title: 'Ministerial Memorandum on Reforming Teacher Continuous Professional Development (CPD)',
    type: 'Ministerial Memorandum',
    strategicPillar: 'Education',
    policyIssue: 'Disconnect between National Teacher Standards CPD point accumulation and practical classroom coaching.',
    targetEntity: 'Minister for Education & Director-General, Ghana Education Service (GES)',
    geographicalFocus: 'National Pre-Tertiary System (All 16 Regions)',
    institutionalPositionStatus: 'Approved Institutional Position',
    approvedBy: 'Prof. Nana Ama Serwaa',
    approvedAt: '2026-03-14T11:20:00Z',
    purpose: 'Propose administrative restructuring of NTC-accredited teacher workshops into school-based peer observation clusters.',
    audience: 'Sector Minister, GES Director-General, National Teaching Council (NTC)',
    length: 'Standard (3-5 pages)',
    tone: 'Policy Action-Oriented',
    sourceDocuments: [
      'NaCCA_National_PreTertiary_Curriculum_Framework.pdf',
    ],
    keyPoints: [
      'Current CPD programs favor expensive hotel seminars over classroom-based mentoring.',
      'School-based peer coaching increases instructional fidelity by 38% at 1/5th the commercial cost.',
      'GES should recognize District Teacher Support Team (DTST) in-school visits as valid CPD credit hours.',
    ],
    content: `# MINISTERIAL MEMORANDUM: RESTRUCTURING PRE-TERTIARY TEACHER CPD
**MEMORANDUM TO:** The Honourable Minister for Education & Director-General, GES
**FROM:** Educate Africa Institute (EAI) Research Directorate
**DATE:** 14th March 2026 | **STATUS:** Approved Institutional Position

---

### Executive Summary
EAI submits this memorandum proposing concrete administrative adjustments to pre-tertiary teacher professional development. We recommend transitioning from commercial off-site workshops to in-school, cluster-based coaching models that directly improve learner outcomes.

### 1. Issue / Policy Problem
Pre-tertiary teachers are mandated to accumulate CPD points for promotional eligibility; however, current commercial workshop models impose prohibitive travel costs on rural educators while yielding minimal impact on classroom pedagogical technique.

### 2. Evidence and Context
Analysis of NaCCA curriculum implementation reveals that teachers struggle most with formative assessment and hands-on inquiry. Cluster-based coaching circles run within school circuits resolve these gaps organically.

### 3. Recommended Actions (EAI Proposals)
1. **Administrative Circular:** Authorize District Education Directorates to award NTC CPD credits for verified school-based peer lesson observations.
2. **Circuit Subsidy:** Reallocate central workshop facilitation budgets into localized mobile mentor allowances.
3. **Digital Logbook:** Enable electronic confirmation of peer-coaching sessions via district tablets.

### 4. Implementation & Monitoring
Lead: GES Teacher Education Division (TED) in coordination with NTC. Evaluation via termly circuit supervisor logbooks.`,
    status: 'finalized',
    author: 'Prof. Nana Ama Serwaa',
    authorId: 'usr-02',
    createdAt: '2026-03-12T14:00:00Z',
    updatedAt: '2026-03-14T11:20:00Z',
    tags: ['Ministerial Memo', 'CPD', 'NTC', 'GES', 'Pedagogy'],
  },
  {
    id: 'rep-04',
    title: 'Community Evidence Briefing: Understanding Your Rights to Fee-Free Foundational STEM Learning',
    type: 'Community Briefing',
    strategicPillar: 'Social Equality & Justice',
    projectId: 'prj-01',
    policyIssue: 'Unauthorized school fees for practical laboratory materials and exclusion of vulnerable learners.',
    targetEntity: 'Parents, PTAs, and Community Chiefs in Savelugu & West Gonja',
    geographicalFocus: 'Northern and Savannah Regions, Ghana',
    institutionalPositionStatus: 'Draft / Working Document',
    purpose: 'Inform community members and parents of statutory rights under free pre-tertiary education policies and provide constructive engagement tools.',
    audience: 'Community Elders, PTA Executives, Parents, Local Youth Associations',
    length: 'Brief (1-2 pages)',
    tone: 'Community Accessible',
    sourceDocuments: [
      'Ghana_Education_Strategic_Plan_ESP_2018_2030.pdf',
    ],
    keyPoints: [
      'Basic education is legally fee-free; unauthorized science lab levies violate GES directives.',
      'EAI low-cost micro-science kits are provided free of charge to pilot school clusters.',
      'Parents can join School Management Committees to review school development expenditures openly.',
    ],
    content: `# COMMUNITY EVIDENCE BRIEFING: YOUR RIGHTS TO QUALITY BASIC EDUCATION
**Community Focus:** Northern & Savannah Regions | **Prepared By:** EAI Community Desk
**Language Mode:** Plain-Language Civic Guide | **Status:** Draft / Working Document

---

### What Is This About?
This briefing explains in simple words what parents and elders need to know about school learning materials, classroom fees, and how our children can receive good science and reading education.

### Why It Matters
When children are sent home from school because of unapproved fees, or when classrooms lack practical materials, our children fall behind. Quality education is every child's right.

### What We Know for Sure
- Under national law, basic public schools are free for all children.
- Schools are supplied with basic curriculum guidelines and must not charge fees for regular science lessons.

### What Communities Can Do
1. **Attend School Management Meetings:** Ask how school funds are allocated.
2. **Protect Learning Time:** Ensure children arrive at school on time and have quiet study space at home.
3. **Engage School Heads Constructively:** Report concerns to PTA executives or EAI community monitors.

### Contact Information
Educate Africa Institute Community Outreach Desk | Nii Tetteh Ankoma street, Accra, Ghana | Hotline: +233 54 193 5106 / +233 55 933 6180 | Email: info@educateafricainstitute.org`,
    status: 'draft',
    author: 'Akosua Appiah',
    authorId: 'usr-04',
    createdAt: '2026-03-15T09:15:00Z',
    updatedAt: '2026-03-15T09:15:00Z',
    tags: ['Community', 'Plain Language', 'Rights', 'PTA'],
  },
  {
    id: 'rep-05',
    title: 'Institutional Policy Position on Rural Educational Broadband & Digital Equity in Ghana',
    type: 'Policy Position Paper',
    strategicPillar: 'AI & Emerging Technology',
    projectId: 'prj-03',
    policyIssue: 'Acute digital divide between urban centers and rural basic schools in telecommunications universal service access.',
    targetEntity: 'Ministry of Communications and Digitalisation, GIFEC, and National Communications Authority (NCA)',
    geographicalFocus: 'Northern, Savannah, and Upper East Regions',
    institutionalPositionStatus: 'Approved Institutional Position',
    approvedBy: 'Prof. Nana Ama Serwaa',
    approvedAt: '2026-03-16T16:00:00Z',
    purpose: 'Articulate EAI’s authoritative institutional position on ring-fencing Universal Access Funds for educational micro-grids and broadband connectivity.',
    audience: 'Telecommunications Regulators, Ministry Officials, EdTech Coalitions, Development Partners',
    length: 'Comprehensive (6+ pages)',
    tone: 'Institutional Formal',
    sourceDocuments: [
      'Ghana_Education_Strategic_Plan_ESP_2018_2030.pdf',
    ],
    keyPoints: [
      'Over 82% of rural schools in northern pilot districts experience zero daily broadband connectivity.',
      'GIFEC Universal Access Fund must establish an explicit 25% ring-fence for pre-tertiary educational solar micro-grids.',
      'Digital literacy initiatives fail without decentralized technical maintenance compacts.',
    ],
    content: `# INSTITUTIONAL POLICY POSITION: DIGITAL EQUITY & EDUCATIONAL BROADBAND
**ORGANIZATION:** Educate Africa Institute (EAI) Directorate of Policy Reform & Advocacy
**STRATEGIC PILLAR:** AI & Emerging Technology
**CLASSIFICATION:** Approved Institutional Position

---

### Executive Summary
EAI establishes this Policy Position Paper to urge national telecommunications authorities to recognize educational broadband as essential civic infrastructure. Synthesizing telemetry data from 30 pilot basic schools, we present the evidentiary case for ring-fenced rural connectivity subsidies.

### 1. The Policy Issue Under Consideration
The digital divide between urban private schools and rural public schools threatens to create a permanent underclass in technical and mathematical literacy.

### 2. Evidence Base (Documented Facts)
- Field telemetry indicates 91% of digital devices distributed under national programs in remote circuits sit idle due to irregular electric grid supply.
- Solar micro-grid deployments achieved a 99.2% uptime rate and enabled uninterrupted digital literacy instruction.

### 3. EAI Institutional Position
> **INSTITUTIONAL POSITION STATEMENT:**
> EAI maintains that **digital connectivity in public education is a fundamental public utility**. We reject tokenistic device distributions uncoupled from power infrastructure. We call on GIFEC to ring-fence 25% of annual Universal Access levies specifically for off-grid basic school power and satellite bandwidth.

### 4. Policy Recommendations
1. **Mandate Telecom Concessions:** Zero-rate educational portals across all licensed cellular networks.
2. **Decentralized Maintenance:** Contract local TVET technical graduates to maintain school solar inverters.
3. **Independent Civic Monitoring:** Establish open public dashboards tracking school connectivity uptime.

### 5. Archival References
- Ghana Education Strategic Plan (ESP 2018–2030)
- EAI Pilot Telemetry Log Repository (EAI-NET-03)`,
    status: 'finalized',
    author: 'Dr. Kofi Boateng',
    authorId: 'usr-03',
    createdAt: '2026-03-14T10:00:00Z',
    updatedAt: '2026-03-16T16:00:00Z',
    tags: ['Digital Divide', 'GIFEC', 'Broadband', 'AI & Tech', 'Position Paper'],
  },
];

export const SAMPLE_CSV_DATASET_RAW = `School_ID,Region,District_Tier,Teacher_Pupil_Ratio,Lab_Equipped,Weekly_Science_Hours,Student_Attendance_Rate,Mean_Score_Math
SCH-101,Western,Rural,42.5,No,1.5,84.2,48.5
SCH-102,Western,Rural,38.0,No,1.0,79.5,44.2
SCH-103,Western,Peri-Urban,32.4,Yes,3.5,91.0,62.8
SCH-104,Ashanti,Rural,46.1,No,0.5,76.4,41.0
SCH-105,Ashanti,Peri-Urban,29.8,Yes,4.0,94.2,68.4
SCH-106,Ashanti,Urban,25.2,Yes,4.5,96.0,74.1
SCH-107,Central,Rural,39.7,No,1.5,82.0,51.2
SCH-108,Central,Rural,44.0,No,1.0,78.9,43.5
SCH-109,Greater Accra,Urban,22.0,Yes,5.0,97.5,79.8
SCH-110,Northern,Rural,54.2,No,0.5,71.2,36.4
SCH-111,Northern,Rural,49.8,No,1.0,73.5,39.1
SCH-112,Western,Rural,36.5,Yes,3.0,88.4,59.2`;

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-01',
    title: 'Research Brief Peer Review Completed',
    message: 'Prof. Nana Ama Serwaa completed supervisory audit on "STEM Pedagogy Western Region Brief".',
    category: 'research',
    timestamp: '2 hours ago',
    read: false,
    linkTab: 'research',
  },
  {
    id: 'notif-02',
    title: 'New Institutional Document Indexed',
    message: 'NaCCA National Pre-Tertiary Curriculum Framework uploaded to Knowledge Centre.',
    category: 'document',
    timestamp: '1 day ago',
    read: false,
    linkTab: 'knowledge',
  },
  {
    id: 'notif-03',
    title: 'Midline Project Milestone Approaching',
    message: 'STEM Pedagogy project milestone "Validate bilingual observation schedule" due in 7 days.',
    category: 'project',
    timestamp: '2 days ago',
    read: true,
    linkTab: 'projects',
  },
  {
    id: 'notif-04',
    title: 'System Security Protocol Updated',
    message: 'Firebase Firestore security rules verified and RBAC isolation active.',
    category: 'system',
    timestamp: '3 days ago',
    read: true,
    linkTab: 'settings',
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'aud-01',
    timestamp: '2026-03-16T15:40:12Z',
    actorName: 'Dr. Kwame Mensah-Bonsu',
    actorEmail: 'kwame.mensah@educateafricainstitute.org',
    actorRole: 'administrator',
    action: 'System Security & Diagnostic Check',
    details: 'Verified Firebase Auth readiness and role-based permissions matrix.',
  },
  {
    id: 'aud-02',
    timestamp: '2026-03-15T11:22:04Z',
    actorName: 'Dr. Kofi Boateng',
    actorEmail: 'kofi.boateng@educateafricainstitute.org',
    actorRole: 'researcher',
    action: 'Research Brief Saved',
    details: 'Saved "Assessing the Impact of Science Kit Provisioning" to Research Library.',
  },
  {
    id: 'aud-03',
    timestamp: '2026-03-14T09:12:30Z',
    actorName: 'Prof. Nana Ama Serwaa',
    actorEmail: 'nana.serwaa@educateafricainstitute.org',
    actorRole: 'supervisor',
    action: 'Ethics Clearance Endorsement',
    details: 'Endorsed IRB clearance protocol for Western Region fieldwork.',
  },
];

export const INITIAL_EVIDENCE: EvidenceItem[] = [
  {
    id: 'evi-01',
    title: 'Hands-On Science Mini-Kit Impact on Science Instruction & Performance',
    sourceType: 'Dataset',
    sourceId: 'doc-03',
    sourceTitle: 'Baseline Rural Basic School Teacher Survey 2026',
    finding: 'Basic schools equipped with practical science kits conduct an average of 3.5 weekly science hours compared to 1.1 hours in unequipped schools, correlating with an 18.2 point higher average score.',
    indicator: 'Weekly Science Instruction Hours & Mean Performance',
    value: 3.5,
    unit: 'hours/week',
    geographicScope: 'Western, Ashanti, and Central Regions, Ghana',
    populationScope: '384 primary school educators across 12 cluster schools',
    strategicPillar: 'Education',
    projectId: 'prj-01',
    datasetId: 'doc-03',
    methodology: 'Empirical cross-sectional survey microdata (n=384 educators)',
    evidenceStatus: 'Verified',
    limitations: 'Survey sample limited to 3 administrative regions; self-reported instruction hours spot-checked across 20% of sampled circuits.',
    citation: 'EAI Baseline Rural Basic School Teacher Survey Dataset (2026), Western Region Cluster.',
    createdAt: '2026-03-02T10:00:00Z',
    updatedAt: '2026-03-05T14:30:00Z',
    createdById: 'usr-04',
    createdByName: 'Akosua Appiah',
    verifiedBy: 'Prof. Nana Ama Serwaa',
    verifiedAt: '2026-03-05T14:30:00Z',
  },
  {
    id: 'evi-02',
    title: 'Decentralized Capitation Grant Disbursement Operational Delays',
    sourceType: 'Institutional Knowledge',
    sourceId: 'kno-02',
    sourceTitle: 'Decentralized Financing and School Performance Improvement Plans (SPIP) in Ghana',
    finding: 'Capitation grant disbursements to public basic schools experience an average operational delay of 4.2 months per academic cycle, severely disrupting instructional supplies.',
    indicator: 'Capitation Grant Disbursement Delay',
    value: 4.2,
    unit: 'months',
    geographicScope: 'Nationwide (120 District Directorates), Ghana',
    populationScope: '120 District Education Directorates and School Management Committees',
    strategicPillar: 'Policy Reform & Advocacy',
    projectId: 'prj-02',
    knowledgeId: 'kno-02',
    methodology: 'Public financial expenditure review and district accounting audit',
    evidenceStatus: 'Verified',
    limitations: 'Based on central treasury warrant dates; rural community bank clearing cycles add an estimated 2 to 3 weeks.',
    citation: 'EAI-KNO-002: Decentralized Financing and School Performance Improvement Plans (SPIP) in Ghana (2024).',
    createdAt: '2026-01-15T09:00:00Z',
    updatedAt: '2026-02-01T11:20:00Z',
    createdById: 'usr-03',
    createdByName: 'Dr. Kofi Boateng',
    verifiedBy: 'Dr. Kwame Mensah-Bonsu',
    verifiedAt: '2026-02-01T11:20:00Z',
  },
  {
    id: 'evi-03',
    title: 'Mother-Tongue Vernacular Scaffolding and Second-Language Literacy Acquisition',
    sourceType: 'Research Dossier',
    sourceId: 'res-01',
    sourceTitle: 'Assessing the Impact of Science Kit Provisioning and Bilingual Instruction in Primary Classrooms',
    finding: 'Early-grade vernacular grounding in mother tongue accelerates English second-language literacy acquisition by 34% compared to non-scaffolded classrooms.',
    indicator: 'Literacy Acquisition Acceleration Rate',
    value: 34,
    unit: 'percent gain',
    geographicScope: 'Western and Central Regions, Ghana',
    populationScope: 'Early grade cohorts (Primary 1-3) across 24 basic schools',
    strategicPillar: 'Education',
    projectId: 'prj-01',
    researchId: 'res-01',
    methodology: 'Quasi-experimental pedagogical observation and diagnostic phonics evaluation',
    evidenceStatus: 'Verified',
    limitations: 'Conducted in Asante Twi and Fante language zones; replication in Gur-language speaking districts is ongoing.',
    citation: 'EAI Research Dossier RES-2026-01: Assessing the Impact of Science Kit Provisioning (2026).',
    createdAt: '2026-02-12T14:00:00Z',
    updatedAt: '2026-02-18T16:00:00Z',
    createdById: 'usr-03',
    createdByName: 'Dr. Kofi Boateng',
    verifiedBy: 'Prof. Nana Ama Serwaa',
    verifiedAt: '2026-02-18T16:00:00Z',
  },
  {
    id: 'evi-04',
    title: 'Off-Grid Educational Solar Telemetry and Connectivity Uptime Disparity',
    sourceType: 'Project Evidence',
    sourceId: 'prj-03',
    sourceTitle: 'Educational Broadband and AI Readiness Initiative',
    finding: 'Over 82% of rural schools in northern pilot districts experience zero daily broadband connectivity; solar micro-grids with satellite connectivity demonstrated a 99.2% uptime rate.',
    indicator: 'Rural Basic School Broadband Connectivity Access Rate',
    value: 18,
    unit: 'percent connected',
    geographicScope: 'Northern, Savannah, and Upper East Regions, Ghana',
    populationScope: '30 rural pilot basic schools and telecommunication hubs',
    strategicPillar: 'AI & Emerging Technology',
    projectId: 'prj-03',
    methodology: 'Automated remote telemetry logging and school-level infrastructure audits',
    evidenceStatus: 'Verified',
    limitations: 'Pilot scope limited to 30 facilities; long-term battery degradation over 3+ years requires ongoing tracking.',
    citation: 'EAI Project PRJ-03 Telemetry Repository: Northern Educational Broadband Pilot (2026).',
    createdAt: '2026-03-10T08:30:00Z',
    updatedAt: '2026-03-12T12:00:00Z',
    createdById: 'usr-04',
    createdByName: 'Akosua Appiah',
    verifiedBy: 'Prof. Nana Ama Serwaa',
    verifiedAt: '2026-03-12T12:00:00Z',
  },
  {
    id: 'evi-05',
    title: 'Technical Vocational Education Apprenticeship Alignment and Labor Absorption',
    sourceType: 'Document',
    sourceId: 'doc-01',
    sourceTitle: 'Ghana Education Strategic Plan (ESP 2018–2030)',
    finding: 'Aligning technical vocational curriculum with structured industry apprenticeships cuts youth post-graduation job search duration from 14.0 months to 5.2 months.',
    indicator: 'Post-Graduation Transition Duration to Employment',
    value: 5.2,
    unit: 'months',
    geographicScope: 'West Africa Regional (Ghana, Nigeria, Côte d’Ivoire)',
    populationScope: '1,200 technical institute graduates',
    strategicPillar: 'Social Equality & Justice',
    documentId: 'doc-01',
    methodology: 'Tracer study across technical training institutes and industrial partners',
    evidenceStatus: 'Extracted',
    limitations: 'Informal trade apprenticeships were under-represented in the primary tracer cohort.',
    citation: 'Ministry of Education & EAI: Youth Employment Trajectories in TVET (2025).',
    createdAt: '2026-03-14T11:00:00Z',
    updatedAt: '2026-03-14T11:00:00Z',
    createdById: 'usr-03',
    createdByName: 'Dr. Kofi Boateng',
  },
  {
    id: 'evi-06',
    title: 'Rural Teacher-Pupil Ratio and Learning Progression Disparities',
    sourceType: 'Dataset',
    sourceId: 'doc-03',
    sourceTitle: 'Baseline Rural Basic School Teacher Survey 2026',
    finding: 'Rural educational circuits exhibit average teacher-pupil ratios of 42.5:1, exceeding the Ghana Education Service statutory norm of 30:1, with math competency scores averaging 44.2%.',
    indicator: 'Teacher-Pupil Ratio (Rural Basic Schools)',
    value: 42.5,
    unit: 'pupils per teacher',
    geographicScope: 'Western and Northern Regions, Ghana',
    populationScope: 'Basic school classrooms across 12 circuits',
    strategicPillar: 'Education',
    datasetId: 'doc-03',
    methodology: 'Quantitative survey microdata',
    evidenceStatus: 'Draft',
    limitations: 'Seasonal attendance variations during harvest periods impact observed classroom ratios.',
    citation: 'EAI Baseline Rural Teacher Survey (2026).',
    createdAt: '2026-03-16T10:15:00Z',
    updatedAt: '2026-03-16T10:15:00Z',
    createdById: 'usr-04',
    createdByName: 'Akosua Appiah',
  },
];

export const INITIAL_ISSUES: InstitutionalIssue[] = [
  {
    id: 'iss-01',
    title: 'Basic School Practical Science Apparatus & STEM Pedagogical Infrastructure Deficit',
    description: 'Chronic infrastructure disparity and lack of science laboratory apparatus in non-urban basic schools, creating acute deficits in practical science instruction and hands-on experimentation.',
    strategicPillar: 'Education',
    policyArea: 'STEM Infrastructure & Practical Science Instruction',
    geographicScope: 'Western and Northern Regions, Ghana',
    affectedPopulation: 'Basic school educators, headteachers, and primary/JHS learners',
    status: 'Evidence Sufficient',
    relatedProjectIds: ['prj-01'],
    relatedResearchIds: ['res-01'],
    relatedEvidenceIds: ['evi-01', 'evi-06'],
    relatedReportIds: ['rep-01'],
    relatedKnowledgeIds: ['kno-01'],
    relatedDocumentIds: ['doc-01', 'doc-03'],
    relatedDatasetIds: ['doc-03'],
    createdById: 'usr-01',
    createdByName: 'Dr. Kwame Mensah-Bonsu',
    createdAt: '2026-03-01T09:00:00Z',
    updatedAt: '2026-03-15T14:30:00Z',
    evidenceGapNotes: 'Primary STEM kit efficacy verified across 40 circuits; longitudinal retention effects across junior high transitions remain an empirical question.',
  },
  {
    id: 'iss-02',
    title: 'Decentralized Capitation Grant Disbursement Delays & Rural School Equity Weighting',
    description: 'Systemic delays in quarterly capitation grant tranches from the central treasury to district education directorates, resulting in unauthorized school-level fee collections and severe resource constraints.',
    strategicPillar: 'Policy Reform & Advocacy',
    policyArea: 'Fiscal Decentralization & Public Financial Management in Education',
    geographicScope: 'National / 16 Administrative Regions, Ghana',
    affectedPopulation: 'Public basic schools, circuit supervisors, and impoverished households',
    status: 'Monitoring',
    relatedProjectIds: ['prj-02'],
    relatedResearchIds: ['res-02'],
    relatedEvidenceIds: ['evi-02'],
    relatedReportIds: ['rep-02'],
    relatedKnowledgeIds: ['kno-02'],
    relatedDocumentIds: ['doc-02'],
    createdById: 'usr-02',
    createdByName: 'Prof. Nana Ama Serwaa',
    createdAt: '2026-03-02T10:00:00Z',
    updatedAt: '2026-03-14T11:20:00Z',
    evidenceGapNotes: 'Disbursement lag verified at 14.8 months average; financial impact on teaching and learning materials procurement documented, monitoring ongoing legislative petition.',
  },
  {
    id: 'iss-03',
    title: 'Off-Grid Educational Broadband, Solar Micro-Power Telemetry & AI Literacy Equity',
    description: 'Severe digital divide in instructional connectivity between urban centers and off-grid basic schools, where computer labs sit idle without reliable power or sustainable universal service funding.',
    strategicPillar: 'AI & Emerging Technology',
    policyArea: 'Universal Service Fund Allocation, Broadband Access & Digital Readiness',
    geographicScope: 'Northern, Savanna & Upper East Regions, Ghana',
    affectedPopulation: 'Rural Junior High Schools, teachers, and basic education pupils',
    status: 'Evidence Sufficient',
    relatedProjectIds: ['prj-03'],
    relatedResearchIds: ['res-03'],
    relatedEvidenceIds: ['evi-04'],
    relatedReportIds: ['rep-04'],
    relatedKnowledgeIds: ['kno-04'],
    relatedDocumentIds: ['doc-04'],
    createdById: 'usr-03',
    createdByName: 'Dr. Kofi Boateng',
    createdAt: '2026-03-05T08:30:00Z',
    updatedAt: '2026-03-16T16:00:00Z',
    evidenceGapNotes: 'Verified solar micro-grid telemetry (99.2% uptime); ongoing investigation into satellite backhaul latency and localized curriculum caching.',
  },
  {
    id: 'iss-04',
    title: 'Informal TVET Apprenticeship Standardization and Labor Market Absorption',
    description: 'Informal sector TVET apprentices face certification gaps and non-standardized competency verification, leading to prolonged transitions into formal employment despite practical trade mastery.',
    strategicPillar: 'Social Equality & Justice',
    policyArea: 'Workforce Transition, Competency-Based Training & Inclusive Labor Markets',
    geographicScope: 'West Africa Regional (Ghana, Nigeria, Côte d’Ivoire)',
    affectedPopulation: 'Informal apprentices, master craftspersons, and technical school leavers',
    status: 'Evidence Gap',
    relatedProjectIds: ['prj-04'],
    relatedResearchIds: ['res-04'],
    relatedEvidenceIds: ['evi-05'],
    relatedReportIds: ['rep-03'],
    relatedKnowledgeIds: ['kno-03'],
    relatedDocumentIds: ['doc-01'],
    createdById: 'usr-04',
    createdByName: 'Akosua Appiah',
    createdAt: '2026-03-08T12:00:00Z',
    updatedAt: '2026-03-14T11:00:00Z',
    evidenceGapNotes: 'Currently supported only by Extracted tracer study evidence (evi-05); verified institutional field survey data is required to substantiate informal sector wage differentials.',
  },
];
