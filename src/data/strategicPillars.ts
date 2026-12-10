// Strategic Pillar System for Educate Africa Institute (EAI) - NGO
// EAI is a Non-Governmental Organization based in Ghana, focused on:
// 1. Research and Policy Analysis
// 2. Program Development and Implementation
// 3. Advocacy and Community Engagement
// 4. Capacity Building and Collaborations
// 5. Monitoring, Evaluation, and Learning (MEL)
// 6. AI & Emerging Technologies

export type StrategicPillar =
  | 'Research and Policy Analysis'
  | 'Program Development and Implementation'
  | 'Advocacy and Community Engagement'
  | 'Capacity Building and Collaborations'
  | 'Monitoring, Evaluation, and Learning'
  | 'AI & Emerging Technologies'
  // Legacy aliases preserved for backward compatibility:
  | 'Education'
  | 'Social Equality & Justice'
  | 'Policy Reform & Advocacy'
  | 'AI & Emerging Technology';

export interface StrategicPillarDefinition {
  id: StrategicPillar;
  displayName: StrategicPillar;
  title?: string;
  shortName: string;
  description: string;
  colorClass: {
    badge: string;
    text: string;
    border: string;
    bg: string;
    accent: string;
  };
}

export const STRATEGIC_PILLARS: StrategicPillarDefinition[] = [
  {
    id: 'Research and Policy Analysis',
    displayName: 'Research and Policy Analysis',
    shortName: 'Research & Policy',
    description:
      'Rigorous empirical inquiry, baseline assessments, education policy analyses, legislative memorandums, and data-driven evidence informing systemic educational governance.',
    colorClass: {
      badge: 'bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 border-blue-200 dark:border-blue-800',
      text: 'text-blue-700 dark:text-blue-400',
      border: 'border-blue-300 dark:border-blue-700',
      bg: 'bg-blue-50/50 dark:bg-blue-950/20',
      accent: '#2563EB',
    },
  },
  {
    id: 'Program Development and Implementation',
    displayName: 'Program Development and Implementation',
    shortName: 'Programs & Implementation',
    description:
      'Designing, piloting, operationalizing, and scaling high-impact educational interventions, foundational learning tools, practical STEM curricula, and school-level projects.',
    colorClass: {
      badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
      text: 'text-emerald-700 dark:text-emerald-400',
      border: 'border-emerald-300 dark:border-emerald-700',
      bg: 'bg-emerald-50/50 dark:bg-emerald-950/20',
      accent: '#059669',
    },
  },
  {
    id: 'Advocacy and Community Engagement',
    displayName: 'Advocacy and Community Engagement',
    shortName: 'Advocacy & Engagement',
    description:
      'Mobilizing communities, civil society coalitions, grassroots campaigns, citizen petitions, and plain-language education rights dissemination for social justice.',
    colorClass: {
      badge: 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 border-rose-200 dark:border-rose-800',
      text: 'text-rose-700 dark:text-rose-400',
      border: 'border-rose-300 dark:border-rose-700',
      bg: 'bg-rose-50/50 dark:bg-rose-950/20',
      accent: '#E11D48',
    },
  },
  {
    id: 'Capacity Building and Collaborations',
    displayName: 'Capacity Building and Collaborations',
    shortName: 'Capacity & Collaborations',
    description:
      'Educator professional training, instructional coaching, multi-stakeholder symposiums, cross-sector consortiums, and institutional development across Ghana.',
    colorClass: {
      badge: 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border-amber-200 dark:border-amber-800',
      text: 'text-amber-700 dark:text-amber-400',
      border: 'border-amber-300 dark:border-amber-700',
      bg: 'bg-amber-50/50 dark:bg-amber-950/20',
      accent: '#D49A3D',
    },
  },
  {
    id: 'Monitoring, Evaluation, and Learning',
    displayName: 'Monitoring, Evaluation, and Learning',
    shortName: 'MEL & Learning',
    description:
      'Systematic longitudinal evaluations, data-backed indicator tracking, empirical impact auditing, adaptive management feedback loops, and learning registries.',
    colorClass: {
      badge: 'bg-teal-100 text-teal-800 dark:bg-teal-950/80 dark:text-teal-300 border-teal-200 dark:border-teal-800',
      text: 'text-teal-700 dark:text-teal-400',
      border: 'border-teal-300 dark:border-teal-700',
      bg: 'bg-teal-50/50 dark:bg-teal-950/20',
      accent: '#0D9488',
    },
  },
  {
    id: 'AI & Emerging Technologies',
    displayName: 'AI & Emerging Technologies',
    shortName: 'AI & Tech',
    description:
      'Ethical civic artificial intelligence, digital pedagogy, automated evidence matrices, predictive educational analytics, and emerging technology tools for African progress.',
    colorClass: {
      badge: 'bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300 border-purple-200 dark:border-purple-800',
      text: 'text-purple-700 dark:text-purple-400',
      border: 'border-purple-300 dark:border-purple-700',
      bg: 'bg-purple-50/50 dark:bg-purple-950/20',
      accent: '#8B5CF6',
    },
  },
];

export const CANONICAL_STRATEGIC_PILLARS = STRATEGIC_PILLARS;

export function getPillarDefinition(pillar?: StrategicPillar | string | null): StrategicPillarDefinition | undefined {
  if (!pillar) return undefined;
  const directMatch = STRATEGIC_PILLARS.find((p) => p.id === pillar || p.displayName === pillar || p.shortName.toLowerCase() === String(pillar).toLowerCase());
  if (directMatch) return directMatch;

  const norm = String(pillar).trim().toLowerCase();
  if (norm.includes('policy') || norm.includes('research')) {
    return STRATEGIC_PILLARS.find((p) => p.id === 'Research and Policy Analysis');
  }
  if (norm.includes('program') || norm.includes('implementation') || norm === 'education') {
    return STRATEGIC_PILLARS.find((p) => p.id === 'Program Development and Implementation');
  }
  if (norm.includes('advocacy') || norm.includes('engagement') || norm.includes('equality') || norm.includes('justice') || norm.includes('community')) {
    return STRATEGIC_PILLARS.find((p) => p.id === 'Advocacy and Community Engagement');
  }
  if (norm.includes('capacity') || norm.includes('collaboration')) {
    return STRATEGIC_PILLARS.find((p) => p.id === 'Capacity Building and Collaborations');
  }
  if (norm.includes('monitoring') || norm.includes('evaluation') || norm.includes('learning') || norm.includes('mel')) {
    return STRATEGIC_PILLARS.find((p) => p.id === 'Monitoring, Evaluation, and Learning');
  }
  if (norm.includes('ai') || norm.includes('technology') || norm.includes('tech') || norm.includes('emerging')) {
    return STRATEGIC_PILLARS.find((p) => p.id === 'AI & Emerging Technologies');
  }
  return undefined;
}

// Project Types for NGO Operations
export type NGOProjectType =
  | 'Education Program'
  | 'Advocacy Campaign'
  | 'Policy Reform Initiative'
  | 'Social Justice Initiative'
  | 'Community/Field Initiative'
  | 'AI & Technology Initiative'
  | 'Research & Evidence Project'
  | 'Institutional Development';

export const NGO_PROJECT_TYPES: NGOProjectType[] = [
  'Education Program',
  'Advocacy Campaign',
  'Policy Reform Initiative',
  'Social Justice Initiative',
  'Community/Field Initiative',
  'AI & Technology Initiative',
  'Research & Evidence Project',
  'Institutional Development',
];

// Public Advocacy Status values
export type PublicAdvocacyStatus =
  | 'Internal Development'
  | 'Stakeholder Engagement'
  | 'Public Consultation'
  | 'Active Advocacy'
  | 'Policy Engagement'
  | 'Monitoring'
  | 'Completed';

export const PUBLIC_ADVOCACY_STATUSES: PublicAdvocacyStatus[] = [
  'Internal Development',
  'Stakeholder Engagement',
  'Public Consultation',
  'Active Advocacy',
  'Policy Engagement',
  'Monitoring',
  'Completed',
];

// Impact Milestone Status
export type MilestoneStatus = 'Planned' | 'In Progress' | 'Achieved';

export interface ImpactMilestone {
  id: string;
  title: string;
  description: string;
  targetDate: string;
  status: MilestoneStatus;
  evidence?: string;
}
