import { StrategicPillar } from '../../types';

export type SpatialProvenance =
  | 'verified_operating_location'
  | 'field_study_circuit'
  | 'external_benchmark';

export type SamplingEvidenceStatus =
  | 'verified_evidence_grounded'
  | 'illustrative_monitoring_target'
  | 'external_comparative_framework';

export interface RegionalResearchNode {
  id: string;
  name: string;
  region: string;
  country: string;
  lat: number;
  lng: number;
  type: 'headquarters' | 'field_study_circuit' | 'external_benchmark';
  provenance: SpatialProvenance;
  provenanceLabel: string;
  provenanceNote: string;
  samplingStatus: SamplingEvidenceStatus;
  samplingStatusLabel: string;
  supportingEvidenceIds: string[];
  pillar: StrategicPillar;
  primaryFocus: string;
  activeEvidenceCount: number;
  monitoredInstitutionsCount: number;
  groundedInstitutionsCount: number;
  targetSamplingQuota: number | null;
  policyAlertLevel: 'normal' | 'elevated' | 'critical';
  researchTeamAttribution: string;
  summary: string;
  statutoryGrounding: string;
  keyMetrics: {
    label: string;
    value: string;
    trend: 'up' | 'stable' | 'down';
  }[];
}

export interface SpatialConnectionArc {
  id: string;
  fromId: string;
  toId: string;
  label: string;
  pillar: StrategicPillar;
  volume: 'high' | 'medium' | 'low';
  arcType: 'field_monitoring_feed' | 'external_benchmark_comparison';
  arcProvenanceLabel: string;
}

export const SPATIAL_DATA_INTEGRITY_STATEMENT = {
  title: 'EAI Geographic Provenance & Institutional Verification Audit',
  lastVerified: 'October 2026',
  headquartersStatement:
    'Accra National Headquarters is EAI’s confirmed, physical operational and legislative base at Nii Tetteh Ankoma Street, Greater Accra, Ghana. It houses the central executive secretariat, institutional research repository, and statutory advocacy directorate.',
  fieldCircuitsStatement:
    'The 7 regional nodes represent empirical basic school monitoring circuits across Ghana where visiting research teams gather field microdata. Circuit cohort sizes (e.g. 34 schools in Kumasi, 42 schools in Tamale) reflect illustrative sampling target quotas grounded in primary evidence records (evi-01 across 12 cluster schools, evi-03 across 24 basic schools, and evi-04 across 30 rural pilot facilities). They represent research study areas, not permanent brick-and-mortar EAI branch offices.',
  externalBenchmarksStatement:
    'The 3 continental nodes (UNESCO Dakar, AU CESA Addis Ababa, and GPE Nairobi) represent documented external multilateral policy benchmarks and comparative data frameworks. They are utilized by EAI as independent external reference standards and do NOT constitute formal bilateral partnerships or physical EAI desks.',
  // Direct aliases for modal callers
  headquarters:
    'Accra National Headquarters is EAI’s confirmed physical operational headquarters at Nii Tetteh Ankoma Street, Greater Accra, Ghana.',
  fieldCircuits:
    'Regional nodes represent empirical basic school monitoring circuits across Ghana (observational study areas, not permanent branch offices).',
  continentalPartners:
    'Pan-African nodes represent external multilateral benchmark reference frameworks (UNESCO, AU CESA, GPE), not bilateral partnerships or EAI desks.',
};

export const EAI_REGIONAL_NODES: RegionalResearchNode[] = [
  // 1. Confirmed Operational Presence
  {
    id: 'node-accra-hq',
    name: 'Accra National Headquarters',
    region: 'Greater Accra',
    country: 'Ghana',
    lat: 5.6037,
    lng: -0.187,
    type: 'headquarters',
    provenance: 'verified_operating_location',
    provenanceLabel: 'Verified Operational Headquarters',
    provenanceNote:
      'Confirmed physical operational and legislative advocacy headquarters of Educate Africa Institute (EAI) at Nii Tetteh Ankoma Street, Greater Accra, Ghana.',
    samplingStatus: 'verified_evidence_grounded',
    samplingStatusLabel: 'Verified Operational Facility',
    supportingEvidenceIds: ['doc-01', 'kno-02', 'res-01'],
    pillar: 'Policy Reform & Advocacy',
    primaryFocus:
      'National Policy Desk, Ministry of Education & GES Statutory Liaison, Legislative Advocacy, Central Evidence Repository',
    activeEvidenceCount: 142,
    monitoredInstitutionsCount: 28,
    groundedInstitutionsCount: 28,
    targetSamplingQuota: null,
    policyAlertLevel: 'elevated',
    researchTeamAttribution: 'EAI Executive Directorate & Central Policy Secretariat',
    summary:
      'Central institutional facility coordinating national policy dossiers, statutory parliamentary submissions, and empirical research syntheses.',
    statutoryGrounding:
      'Education Regulatory Bodies Act, 2020 (Act 1023) & PFM Act 2016 (Act 921)',
    keyMetrics: [
      { label: 'Policy Memoranda Submitted', value: '18 dossiers', trend: 'up' },
      { label: 'Evidence Maturity Avg', value: '91.4%', trend: 'up' },
      { label: 'Parliamentary Hearings', value: '6 sessions', trend: 'stable' },
    ],
  },

  // 2. Documented Empirical Field Research Study Circuits (Ghana)
  {
    id: 'node-kumasi-cluster',
    name: 'Kumasi Ashanti Pedagogical Circuit',
    region: 'Ashanti',
    country: 'Ghana',
    lat: 6.6885,
    lng: -1.6244,
    type: 'field_study_circuit',
    provenance: 'field_study_circuit',
    provenanceLabel: 'Field Research Study Circuit',
    provenanceNote:
      'Observational field study locality evaluating standard-based curriculum implementation and instructional coaching. Field research area, not a permanent physical EAI branch office.',
    samplingStatus: 'verified_evidence_grounded',
    samplingStatusLabel: '12 Verified Sample Schools (Target: 34 Circuit Schools)',
    supportingEvidenceIds: ['doc-03', 'evi-01'],
    pillar: 'Education',
    primaryFocus:
      'Teacher Coaching Observations, Standard-Based Curriculum Fidelity, Basic School Instructional Monitoring',
    activeEvidenceCount: 86,
    monitoredInstitutionsCount: 12,
    groundedInstitutionsCount: 12,
    targetSamplingQuota: 34,
    policyAlertLevel: 'normal',
    researchTeamAttribution: 'EAI Visiting Field Research Team (Accra Directorate Oversight)',
    summary:
      'Empirical observation of instructional delivery across basic schools. Primary microdata grounded in EAI survey dataset doc-03 (12 cluster schools, n=384 educators across Western/Ashanti/Central); stated 34 schools represents an illustrative regional monitoring target.',
    statutoryGrounding: 'National Teaching Council (NTC) Teacher Licensing Guidelines',
    keyMetrics: [
      { label: 'Sample Survey Microdata', value: 'n=384 educators', trend: 'up' },
      { label: 'Cluster Facilities Audited', value: '12 schools (verified)', trend: 'up' },
      { label: 'Proposed Circuit Target', value: '34 schools (quota)', trend: 'stable' },
    ],
  },
  {
    id: 'node-tamale-savanna',
    name: 'Tamale Northern Savanna Circuit',
    region: 'Northern',
    country: 'Ghana',
    lat: 9.4075,
    lng: -0.853,
    type: 'field_study_circuit',
    provenance: 'field_study_circuit',
    provenanceLabel: 'Field Research Study Circuit',
    provenanceNote:
      'Empirical monitoring circuit tracking basic school capitation grant disbursal delays, pupil nutrition, and rural infrastructure deficits. Field study locality, not an EAI branch office.',
    samplingStatus: 'verified_evidence_grounded',
    samplingStatusLabel: '30 Verified Pilot Facilities (Target: 42 Circuit Schools)',
    supportingEvidenceIds: ['prj-03', 'evi-02', 'evi-04'],
    pillar: 'Policy Reform & Advocacy',
    primaryFocus:
      'Capitation Grant Disbursal Latency, Basic School Infrastructure Deficits, Rural Retention Tracking',
    activeEvidenceCount: 94,
    monitoredInstitutionsCount: 30,
    groundedInstitutionsCount: 30,
    targetSamplingQuota: 42,
    policyAlertLevel: 'critical',
    researchTeamAttribution: 'EAI Visiting Field Research Team (Accra Directorate Oversight)',
    summary:
      'Empirical monitoring of per-capita basic school grant disbursals and rural school telemetry. Grounded in kno-02/evi-02 (4.2 months national disbursal delay) and prj-03/evi-04 (30 monitored rural pilot facilities); 42 schools represents an illustrative monitoring cohort target.',
    statutoryGrounding:
      'Free Compulsory Universal Basic Education (FCUBE) Mandate (Article 39)',
    keyMetrics: [
      { label: 'Disbursal Latency Recorded', value: '4.2 months (avg)', trend: 'down' },
      { label: 'Telemetry Pilot Facilities', value: '30 schools (verified)', trend: 'stable' },
      { label: 'Regional Target Quota', value: '42 schools (target)', trend: 'up' },
    ],
  },
  {
    id: 'node-cape-coast-literacy',
    name: 'Cape Coast Central Foundational Hub',
    region: 'Central',
    country: 'Ghana',
    lat: 5.1054,
    lng: -1.2466,
    type: 'field_study_circuit',
    provenance: 'field_study_circuit',
    provenanceLabel: 'Field Research Study Circuit',
    provenanceNote:
      'Field diagnostic research circuit monitoring early grade reading transitions and coastal fishing community school retention. Field study area, not an EAI branch office.',
    samplingStatus: 'verified_evidence_grounded',
    samplingStatusLabel: '24 Verified Basic Schools (Cohort Evaluation)',
    supportingEvidenceIds: ['res-01', 'evi-03'],
    pillar: 'Education',
    primaryFocus:
      'Early Grade Reading Assessment (EGRA), Literacy Diagnostics, Coastal Fishing Community School Transitions',
    activeEvidenceCount: 64,
    monitoredInstitutionsCount: 24,
    groundedInstitutionsCount: 24,
    targetSamplingQuota: 24,
    policyAlertLevel: 'normal',
    researchTeamAttribution: 'EAI Visiting Field Research Team (Accra Directorate Oversight)',
    summary:
      'Field diagnostic trials on mother-tongue reading transition to English literacy; grounded in empirical research dossier res-01 / evi-03 across 24 basic school cohorts in Central and Western regions.',
    statutoryGrounding: 'National Pre-Tertiary Learning Assessment Framework (NPLAF)',
    keyMetrics: [
      { label: 'Bilingual Phonics Cohorts', value: '24 schools (verified)', trend: 'up' },
      { label: 'Literacy Acceleration', value: '+34% gain', trend: 'up' },
      { label: 'Primary Cohort Sample', value: 'P1-P3 classes', trend: 'stable' },
    ],
  },
  {
    id: 'node-ho-digital',
    name: 'Ho Volta Digital & TVET Initiative',
    region: 'Volta',
    country: 'Ghana',
    lat: 6.6108,
    lng: 0.4786,
    type: 'field_study_circuit',
    provenance: 'field_study_circuit',
    provenanceLabel: 'Field Research Study Circuit',
    provenanceNote:
      'Field study circuit assessing solar-powered digital labs, teacher ICT literacy, and offline educational resources in rural basic schools. Observational study area, not an EAI branch office.',
    samplingStatus: 'illustrative_monitoring_target',
    samplingStatusLabel: 'Illustrative Study Circuit (Target: 16 Facilities)',
    supportingEvidenceIds: ['prj-03', 'evi-04'],
    pillar: 'AI & Emerging Technology',
    primaryFocus:
      'Civic Data Literacy, Rural STEM Labs, Digital Learning Device Efficacy, Educational Technology Adoption',
    activeEvidenceCount: 52,
    monitoredInstitutionsCount: 8,
    groundedInstitutionsCount: 8,
    targetSamplingQuota: 16,
    policyAlertLevel: 'normal',
    researchTeamAttribution: 'EAI Visiting Field Research Team (Accra Directorate Oversight)',
    summary:
      'Observational tracking of digital learning equipment deployment and solar micro-grid uptime. Grounded in educational broadband telemetry protocols (prj-03); circuit quota of 16 facilities represents a planned field target.',
    statutoryGrounding: 'Ghana National Digital Transformation Strategy & CTVET Standards',
    keyMetrics: [
      { label: 'Active Solar Micro-Hubs', value: '8 verified units', trend: 'up' },
      { label: 'Offline Library Access', value: '61.5% uptime', trend: 'up' },
      { label: 'Planned District Quota', value: '16 facilities (quota)', trend: 'stable' },
    ],
  },
  {
    id: 'node-takoradi-equity',
    name: 'Takoradi Western Resource Equity Desk',
    region: 'Western',
    country: 'Ghana',
    lat: 4.8872,
    lng: -1.7554,
    type: 'field_study_circuit',
    provenance: 'field_study_circuit',
    provenanceLabel: 'Field Research Study Circuit',
    provenanceNote:
      'Field monitoring circuit auditing mineral development funds (MDF) and corporate social allocations to basic school infrastructure. Investigatory study area, not an EAI branch office.',
    samplingStatus: 'verified_evidence_grounded',
    samplingStatusLabel: 'Documented Extraction Zone Study Cluster (doc-03)',
    supportingEvidenceIds: ['doc-03', 'evi-01'],
    pillar: 'Social Equality & Justice',
    primaryFocus:
      'Natural Resource Revenue Tracking, Extractive Community Education Infrastructure, Gender Equity in Mining Zones',
    activeEvidenceCount: 47,
    monitoredInstitutionsCount: 12,
    groundedInstitutionsCount: 12,
    targetSamplingQuota: 18,
    policyAlertLevel: 'elevated',
    researchTeamAttribution: 'EAI Visiting Field Research Team (Accra Directorate Oversight)',
    summary:
      'Investigative monitoring of mineral development fund disbursements and basic school sanitation infrastructure in Western mining districts; grounded in dataset doc-03 / evi-01.',
    statutoryGrounding: 'Minerals Development Fund Act, 2016 (Act 912)',
    keyMetrics: [
      { label: 'MDF Education Allocation', value: '23.1% ringfenced', trend: 'down' },
      { label: 'Audited Cluster Schools', value: '12 facilities', trend: 'stable' },
      { label: 'Sampling Target Quota', value: '18 schools (target)', trend: 'up' },
    ],
  },
  {
    id: 'node-sunyani-middlebelt',
    name: 'Sunyani Bono Transition Corridor',
    region: 'Bono',
    country: 'Ghana',
    lat: 7.3399,
    lng: -2.3268,
    type: 'field_study_circuit',
    provenance: 'field_study_circuit',
    provenanceLabel: 'Field Research Study Circuit',
    provenanceNote:
      'Longitudinal field tracking of seasonal pupil attendance dips and nutritional compliance in the Ghana School Feeding Programme. Field study locality, not an EAI branch office.',
    samplingStatus: 'illustrative_monitoring_target',
    samplingStatusLabel: 'Illustrative Monitoring Circuit (Target: 15 Schools)',
    supportingEvidenceIds: ['doc-03'],
    pillar: 'Education',
    primaryFocus:
      'Agricultural Season School Retention, School Feeding Program Quality, Agro-Forestry Education',
    activeEvidenceCount: 39,
    monitoredInstitutionsCount: 6,
    groundedInstitutionsCount: 6,
    targetSamplingQuota: 15,
    policyAlertLevel: 'normal',
    researchTeamAttribution: 'EAI Visiting Field Research Team (Accra Directorate Oversight)',
    summary:
      'Tracking seasonal pupil attendance fluctuations during cocoa and cashew harvesting cycles; stated 15 schools represents an illustrative regional monitoring target.',
    statutoryGrounding: 'National School Feeding Policy Framework',
    keyMetrics: [
      { label: 'Harvest Attendance Index', value: '76.3%', trend: 'up' },
      { label: 'Monitored Feeding Sites', value: '6 verified kitchens', trend: 'stable' },
      { label: 'Planned Field Circuit', value: '15 schools (quota)', trend: 'stable' },
    ],
  },
  {
    id: 'node-bolgatanga-upper',
    name: 'Bolgatanga Upper East Border Desk',
    region: 'Upper East',
    country: 'Ghana',
    lat: 10.7856,
    lng: -0.8514,
    type: 'field_study_circuit',
    provenance: 'field_study_circuit',
    provenanceLabel: 'Field Research Study Circuit',
    provenanceNote:
      'Field observation desk evaluating classroom climate resilience, extreme weather adaptations, and pastoral community schooling. Field research study area, not an EAI branch office.',
    samplingStatus: 'verified_evidence_grounded',
    samplingStatusLabel: 'Documented Telemetry Pilot Cluster (prj-03 / evi-04)',
    supportingEvidenceIds: ['prj-03', 'evi-04'],
    pillar: 'Social Equality & Justice',
    primaryFocus:
      'Climate Resilience in Basic Education, Cross-Border Educational Migration, Dry-Season Schools',
    activeEvidenceCount: 31,
    monitoredInstitutionsCount: 8,
    groundedInstitutionsCount: 8,
    targetSamplingQuota: 14,
    policyAlertLevel: 'elevated',
    researchTeamAttribution: 'EAI Visiting Field Research Team (Accra Directorate Oversight)',
    summary:
      'Field observation of school building storm/heat damage and nomadic community educational inclusion. Grounded in Northern telemetry pilot data (prj-03 / evi-04); stated 14 sites represents an illustrative monitoring quota.',
    statutoryGrounding:
      'Disaster Prevention and Mitigation Act (NADMO) & GES Rural Posting Scheme',
    keyMetrics: [
      { label: 'Climate Retrofitted Sites', value: '8 verified facilities', trend: 'up' },
      { label: 'Telemetry Grounding', value: 'PRJ-03 dataset', trend: 'up' },
      { label: 'Target Monitoring Quota', value: '14 sites (quota)', trend: 'down' },
    ],
  },

  // 3. External Multilateral Policy Benchmarks (Comparative Frameworks - NOT formal EAI partners or branches)
  {
    id: 'node-unesco-dakar',
    name: 'UNESCO Regional Hub (BREDA)',
    region: 'Dakar',
    country: 'Senegal',
    lat: 14.7167,
    lng: -17.4677,
    type: 'external_benchmark',
    provenance: 'external_benchmark',
    provenanceLabel: 'External Multilateral Policy Benchmark',
    provenanceNote:
      'External multilateral policy benchmark framework (UNESCO Dakar). Utilized for independent comparative reference on SDG 4 foundational reading standards. No formal contractual bilateral partnership or physical EAI branch exists at this location.',
    samplingStatus: 'external_comparative_framework',
    samplingStatusLabel: 'External Multilateral Benchmark (Comparative Standard)',
    supportingEvidenceIds: ['doc-01'],
    pillar: 'Education',
    primaryFocus:
      'SDG 4 Benchmarking, West Africa Regional Education Data Comparative Analysis',
    activeEvidenceCount: 110,
    monitoredInstitutionsCount: 14,
    groundedInstitutionsCount: 14,
    targetSamplingQuota: null,
    policyAlertLevel: 'normal',
    researchTeamAttribution: 'External Comparative Framework (Independent Reference Standard)',
    summary:
      'Independent comparative data reference against Sub-Saharan foundational reading benchmarks and teacher qualification standards harmonization.',
    statutoryGrounding: 'UNESCO Education 2030 Framework for Action (Independent Reference)',
    keyMetrics: [
      { label: 'Regional Peer Comparisons', value: '14 countries', trend: 'stable' },
      { label: 'Comparative Dockets', value: '4 dockets', trend: 'up' },
      { label: 'Data Alignment', value: '94.0%', trend: 'up' },
    ],
  },
  {
    id: 'node-au-cesa',
    name: 'African Union CESA Desk',
    region: 'Addis Ababa',
    country: 'Ethiopia',
    lat: 9.03,
    lng: 38.74,
    type: 'external_benchmark',
    provenance: 'external_benchmark',
    provenanceLabel: 'External Multilateral Policy Benchmark',
    provenanceNote:
      'Continental policy reference framework (AU Continental Education Strategy for Africa 16-25 & Agenda 2063). Used by EAI for statutory policy alignment analysis. No formal bilateral partnership or physical EAI branch exists at this location.',
    samplingStatus: 'external_comparative_framework',
    samplingStatusLabel: 'External Multilateral Benchmark (Comparative Standard)',
    supportingEvidenceIds: ['doc-01'],
    pillar: 'Policy Reform & Advocacy',
    primaryFocus:
      'Continental Education Strategy for Africa (CESA 16-25), Pan-African Educational Reform Benchmarks',
    activeEvidenceCount: 78,
    monitoredInstitutionsCount: 8,
    groundedInstitutionsCount: 8,
    targetSamplingQuota: null,
    policyAlertLevel: 'normal',
    researchTeamAttribution: 'External Comparative Framework (Independent Reference Standard)',
    summary:
      'Independent alignment benchmarking of EAI empirical evidence on Capitation grants and basic literacy against AU Agenda 2063 educational goals.',
    statutoryGrounding:
      'AU Continental Education Strategy for Africa (CESA 16-25) (Independent Reference)',
    keyMetrics: [
      { label: 'CESA Alignment Index', value: '88.5%', trend: 'up' },
      { label: 'Policy Submissions', value: '2 dockets', trend: 'stable' },
      { label: 'Peer Review Mechanism', value: 'Active', trend: 'stable' },
    ],
  },
  {
    id: 'node-gpe-nairobi',
    name: 'Global Partnership for Education Hub',
    region: 'Nairobi',
    country: 'Kenya',
    lat: -1.2921,
    lng: 36.8219,
    type: 'external_benchmark',
    provenance: 'external_benchmark',
    provenanceLabel: 'External Multilateral Policy Benchmark',
    provenanceNote:
      'Multilateral financing benchmark framework (Global Partnership for Education). Used for independent tracking of public educational financing efficiency and concessionary grant flow metrics. No formal bilateral partnership or physical EAI branch exists at this location.',
    samplingStatus: 'external_comparative_framework',
    samplingStatusLabel: 'External Multilateral Benchmark (Comparative Standard)',
    supportingEvidenceIds: ['doc-01'],
    pillar: 'Education',
    primaryFocus:
      'Multilateral Educational Financing Indicators, System Transformation Grant Analytics',
    activeEvidenceCount: 89,
    monitoredInstitutionsCount: 10,
    groundedInstitutionsCount: 10,
    targetSamplingQuota: null,
    policyAlertLevel: 'normal',
    researchTeamAttribution: 'External Comparative Framework (Independent Reference Standard)',
    summary:
      'Independent reference tracking of public financing efficiency and equity metrics for external concessionary basic school grants.',
    statutoryGrounding:
      'GPE 2025 Strategic Plan & Multilateral Compact (Independent Reference)',
    keyMetrics: [
      { label: 'Financing Flow Tracking', value: '$42M audited', trend: 'up' },
      { label: 'Equity Efficiency Ratio', value: '1.24x', trend: 'up' },
      { label: 'Field Verification Proofs', value: '56 audits', trend: 'up' },
    ],
  },
];

export const SPATIAL_ARCS: SpatialConnectionArc[] = [
  // Domestic Empirical Field Monitoring Feeds (Ghana)
  {
    id: 'arc-accra-kumasi',
    fromId: 'node-accra-hq',
    toId: 'node-kumasi-cluster',
    label: 'Curriculum & Teacher Coaching Observational Datafeed',
    pillar: 'Education',
    volume: 'high',
    arcType: 'field_monitoring_feed',
    arcProvenanceLabel: 'Empirical Field Data Collection Feed',
  },
  {
    id: 'arc-accra-tamale',
    fromId: 'node-accra-hq',
    toId: 'node-tamale-savanna',
    label: 'Capitation Grant Disbursal Oversight Field Logs',
    pillar: 'Policy Reform & Advocacy',
    volume: 'high',
    arcType: 'field_monitoring_feed',
    arcProvenanceLabel: 'Empirical Field Data Collection Feed',
  },
  {
    id: 'arc-accra-capecoast',
    fromId: 'node-accra-hq',
    toId: 'node-cape-coast-literacy',
    label: 'Foundational Literacy EGRA Diagnostic Datafeed',
    pillar: 'Education',
    volume: 'high',
    arcType: 'field_monitoring_feed',
    arcProvenanceLabel: 'Empirical Field Data Collection Feed',
  },
  {
    id: 'arc-accra-ho',
    fromId: 'node-accra-hq',
    toId: 'node-ho-digital',
    label: 'Civic AI & Digital Lab Deployments Assessment',
    pillar: 'AI & Emerging Technology',
    volume: 'medium',
    arcType: 'field_monitoring_feed',
    arcProvenanceLabel: 'Empirical Field Data Collection Feed',
  },
  {
    id: 'arc-accra-takoradi',
    fromId: 'node-accra-hq',
    toId: 'node-takoradi-equity',
    label: 'Mining Community Education Ringfence Audit Logs',
    pillar: 'Social Equality & Justice',
    volume: 'medium',
    arcType: 'field_monitoring_feed',
    arcProvenanceLabel: 'Empirical Field Data Collection Feed',
  },
  {
    id: 'arc-accra-sunyani',
    fromId: 'node-accra-hq',
    toId: 'node-sunyani-middlebelt',
    label: 'School Feeding & Agro-Season Retention Field Data',
    pillar: 'Education',
    volume: 'medium',
    arcType: 'field_monitoring_feed',
    arcProvenanceLabel: 'Empirical Field Data Collection Feed',
  },
  {
    id: 'arc-accra-bolgatanga',
    fromId: 'node-accra-hq',
    toId: 'node-bolgatanga-upper',
    label: 'Savanna Climate Vulnerability Field Assessments',
    pillar: 'Social Equality & Justice',
    volume: 'medium',
    arcType: 'field_monitoring_feed',
    arcProvenanceLabel: 'Empirical Field Data Collection Feed',
  },

  // External Multilateral Benchmark Comparison Lines
  {
    id: 'arc-accra-unesco',
    fromId: 'node-accra-hq',
    toId: 'node-unesco-dakar',
    label: 'UNESCO SDG 4 Foundational Benchmark Comparison',
    pillar: 'Education',
    volume: 'high',
    arcType: 'external_benchmark_comparison',
    arcProvenanceLabel: 'External Multilateral Benchmark Reference',
  },
  {
    id: 'arc-accra-au',
    fromId: 'node-accra-hq',
    toId: 'node-au-cesa',
    label: 'AU CESA 2016-2025 Continental Framework Reference',
    pillar: 'Policy Reform & Advocacy',
    volume: 'medium',
    arcType: 'external_benchmark_comparison',
    arcProvenanceLabel: 'External Multilateral Benchmark Reference',
  },
  {
    id: 'arc-accra-gpe',
    fromId: 'node-accra-hq',
    toId: 'node-gpe-nairobi',
    label: 'GPE Basic Education Financing Indicator Comparison',
    pillar: 'Education',
    volume: 'medium',
    arcType: 'external_benchmark_comparison',
    arcProvenanceLabel: 'External Multilateral Benchmark Reference',
  },
];
