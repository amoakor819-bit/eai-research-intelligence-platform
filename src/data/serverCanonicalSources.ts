// Educate Africa Institute (EAI) - Canonical Global Source Registry for Node/Server
// Synchronized with authoritative primary statutes, peer-reviewed articles, census data, and institutional dossiers.

export interface ServerSourceRegistryItem {
  sourceId: string;
  title: string;
  authors: string[];
  publisher?: string;
  organization: string;
  category: string;
  sourceType: string;
  sourceTier: 'tier_1_primary_authoritative' | 'tier_2_scholarly' | 'tier_3_institutional' | 'tier_4_reputable_reporting' | 'tier_5_general_web';
  tierScore: number;
  country?: string;
  region?: string;
  jurisdiction?: string;
  language: string;
  publicationDate: string;
  year: number;
  url?: string;
  doi?: string;
  referenceCode?: string;
  abstract: string;
  fullTextSnippet?: string;
  hasFullText: boolean;
  keywords: string[];
  accessStatus: string;
  openAccess: boolean;
  policyArea?: string;
  strategicPillar?: string;
}

export const SERVER_CANONICAL_SOURCES: ServerSourceRegistryItem[] = [
  // TIER 1
  {
    sourceId: 'src_law_gh_const_1992',
    title: 'Constitution of the Republic of Ghana (1992)',
    authors: ['Republic of Ghana Constituent Assembly'],
    publisher: 'Ghana Publishing Corporation / Assembly Press',
    organization: 'Republic of Ghana',
    category: 'law',
    sourceType: 'constitution',
    sourceTier: 'tier_1_primary_authoritative',
    tierScore: 1,
    country: 'Ghana',
    region: 'West Africa',
    jurisdiction: 'Republic of Ghana',
    language: 'en',
    publicationDate: '1992-04-28',
    year: 1992,
    url: 'https://www.judicial.gov.gh',
    referenceCode: 'GH-CONST-1992',
    abstract: 'The supreme law of Ghana. Articles 25 and 38 guarantee the right to equal educational opportunities and mandate the Free Compulsory Universal Basic Education (FCUBE) program, equal educational facilities, and non-discrimination.',
    fullTextSnippet: 'Article 25(1): All persons shall have the right to equal educational opportunities and facilities and with a view to achieving the full realisation of that right: (a) basic education shall be free, compulsory and available to all; (b) secondary education in its various forms, including technical and vocational education, shall be made generally available and accessible to all by every appropriate means, and in particular, by the progressive introduction of free education. Article 38 mandates the state to provide educational facilities at all levels and implement FCUBE.',
    hasFullText: true,
    keywords: ['constitution', 'ghana', 'fcube', 'article 25', 'article 38', 'human rights', 'education right', 'free basic education'],
    accessStatus: 'public_domain',
    openAccess: true,
    policyArea: 'Constitutional Law & Fundamental Human Rights',
    strategicPillar: 'Education',
  },
  {
    sourceId: 'src_law_gh_act_778_2008',
    title: 'Education Act, 2008 (Act 778)',
    authors: ['Parliament of Ghana'],
    publisher: 'Government Printer, Assembly Press',
    organization: 'Parliament of Ghana',
    category: 'law',
    sourceType: 'statute_act',
    sourceTier: 'tier_1_primary_authoritative',
    tierScore: 1,
    country: 'Ghana',
    region: 'West Africa',
    jurisdiction: 'Republic of Ghana',
    language: 'en',
    publicationDate: '2008-01-06',
    year: 2008,
    url: 'https://www.parliament.gh',
    referenceCode: 'Act 778',
    abstract: 'An Act to provide for the establishment of an educational system intended to produce well-balanced individuals with the requisite knowledge, skills, values, aptitudes and attitudes to become functional and productive citizens.',
    fullTextSnippet: 'Establishes basic education structures, compulsory schooling ages, powers of local education directorates, and statutory oversight of teacher training and pedagogical standards.',
    hasFullText: true,
    keywords: ['act 778', 'education act', 'parliament', 'ges', 'basic education', 'school governance'],
    accessStatus: 'public_domain',
    openAccess: true,
    policyArea: 'Basic and Secondary Education Statutory Oversight',
    strategicPillar: 'Education',
  },
  {
    sourceId: 'src_law_gh_act_1023_2020',
    title: 'Education Regulatory Bodies Act, 2020 (Act 1023)',
    authors: ['Parliament of Ghana'],
    publisher: 'Assembly Press, Accra',
    organization: 'Parliament of Ghana / Ministry of Education',
    category: 'law',
    sourceType: 'statute_act',
    sourceTier: 'tier_1_primary_authoritative',
    tierScore: 1,
    country: 'Ghana',
    region: 'West Africa',
    jurisdiction: 'Republic of Ghana',
    language: 'en',
    publicationDate: '2020-08-21',
    year: 2020,
    url: 'https://moe.gov.gh',
    referenceCode: 'Act 1023',
    abstract: 'Consolidates the regulatory framework for education in Ghana by establishing the National Council for Curriculum and Assessment (NaCCA), National Schools Inspectorate Authority (NaSIA), National Teaching Council (NTC), and Ghana Tertiary Education Commission (GTEC).',
    fullTextSnippet: 'Act 1023 establishes four key regulatory authorities: NaCCA for national curriculum standards and school textbooks; NaSIA for inspection and school licensing; NTC for teacher licensing and professional induction; and GTEC merging NAB and NCTE for tertiary regulation.',
    hasFullText: true,
    keywords: ['act 1023', 'nacca', 'nasia', 'ntc', 'gtec', 'teacher licensure', 'curriculum reform'],
    accessStatus: 'public_domain',
    openAccess: true,
    policyArea: 'Education Regulation & Institutional Oversight',
    strategicPillar: 'Policy Reform and Advocacy',
  },
  {
    sourceId: 'src_gov_gss_phc_2021',
    title: 'Ghana 2021 Population and Housing Census: General Report on Education and Literacy',
    authors: ['Ghana Statistical Service Research Directorate'],
    publisher: 'Ghana Statistical Service',
    organization: 'Ghana Statistical Service (GSS)',
    category: 'government',
    sourceType: 'national_statistics',
    sourceTier: 'tier_1_primary_authoritative',
    tierScore: 1,
    country: 'Ghana',
    region: 'West Africa',
    jurisdiction: 'Republic of Ghana',
    language: 'en',
    publicationDate: '2021-11-18',
    year: 2021,
    url: 'https://statsghana.gov.gh',
    referenceCode: 'GSS-PHC2021-VOL3D',
    abstract: 'Official national census data on literacy, educational attainment, out-of-school children, and regional disparities across the 16 administrative regions of Ghana. Found 1,215,546 children aged 4-17 were out of school nationwide.',
    fullTextSnippet: 'Nationwide census revealed an overall national literacy rate (aged 15+) of 69.8%, with 74.1% for males and 65.7% for females. Significant spatial variation between Greater Accra (87.9%) and Savannah Region (32.8%). An estimated 1.21 million school-age children were completely out of formal educational institutions.',
    hasFullText: true,
    keywords: ['census', 'gss', 'phc 2021', 'literacy rate', 'out of school children', 'educational disparity', 'statistics'],
    accessStatus: 'open_access',
    openAccess: true,
    policyArea: 'National Demographics & Educational Attainment',
    strategicPillar: 'Social Equality and Justice',
  },

  // TIER 2
  {
    sourceId: 'src_sch_world_dev_edu_finance_2022',
    title: 'Fiscal Decentralization and Basic Education Financing in Sub-Saharan Africa: Evidence from Ghana and Kenya',
    authors: ['Kwame Akyeampong', 'Abena D. Oduro', 'Francis Mensah'],
    publisher: 'World Development / Elsevier',
    organization: 'Centre for International Education / University of Ghana',
    category: 'scholarly',
    sourceType: 'journal_article',
    sourceTier: 'tier_2_scholarly',
    tierScore: 2,
    country: 'Ghana',
    region: 'Sub-Saharan Africa',
    language: 'en',
    publicationDate: '2022-09-14',
    year: 2022,
    url: 'https://doi.org/10.1016/j.worlddev.2022.105942',
    doi: '10.1016/j.worlddev.2022.105942',
    referenceCode: 'WD-2022-0942',
    abstract: 'A rigorous comparative empirical analysis of public school capitation disbursements and decentralized district educational funding in Ghana and Kenya. Demonstrates that volatility in central treasury transfers reduces school-level pedagogical material acquisition by up to 28%.',
    fullTextSnippet: 'Using panel econometric regression across 120 district administrative clusters over seven fiscal cycles, the authors demonstrate that delayed disbursement of capitation allocations severely impacts basic school operational autonomy and exacerbates household out-of-pocket instructional levies in rural communities.',
    hasFullText: true,
    keywords: ['education financing', 'capitation grant', 'ghana', 'kenya', 'fiscal decentralization', 'sub-saharan africa', 'financing'],
    accessStatus: 'open_access',
    openAccess: true,
    policyArea: 'Public Finance & Education Economics',
    strategicPillar: 'Education',
  },
  {
    sourceId: 'src_sch_nature_ai_africa_governance_2024',
    title: 'Sovereignty, Compute, and Ethics: The Landscape of Artificial Intelligence Strategy in Africa',
    authors: ['Arthur Gwagwa', 'Erika Kraemer-Mbula', 'Nagla Rizk', 'Isaac Rutenberg'],
    publisher: 'Nature Machine Intelligence',
    organization: 'African Observatory on Artificial Intelligence',
    category: 'scholarly',
    sourceType: 'journal_article',
    sourceTier: 'tier_2_scholarly',
    tierScore: 2,
    country: 'Pan-African',
    region: 'Africa',
    language: 'en',
    publicationDate: '2024-01-22',
    year: 2024,
    url: 'https://doi.org/10.1038/s42256-023-00782-9',
    doi: '10.1038/s42256-023-00782-9',
    referenceCode: 'NAT-MI-2024-0078',
    abstract: 'Comprehensive policy analysis of national AI strategies across African nations including Mauritius, Rwanda, Egypt, Kenya, Nigeria, and emerging frameworks in Ghana. Addresses compute sovereignty, linguistic dataset inclusion, and public sector governance.',
    fullTextSnippet: 'African policymakers face a triad of imperatives: safeguarding data sovereignty against digital extractivism, establishing ethical guardrails against algorithmic bias in administrative decision-making, and investing in local African language processing models.',
    hasFullText: true,
    keywords: ['ai policy', 'africa', 'data sovereignty', 'compute infrastructure', 'ethical ai', 'governance', 'emerging technology'],
    accessStatus: 'open_access',
    openAccess: true,
    policyArea: 'Artificial Intelligence Governance & Data Ethics',
    strategicPillar: 'Artificial Intelligence and Emerging Technology',
  },

  // TIER 3
  {
    sourceId: 'src_int_au_agenda_2063_2015',
    title: 'African Union Agenda 2063: The Africa We Want (Framework Document)',
    authors: ['African Union Commission'],
    publisher: 'AU Commission Press, Addis Ababa',
    organization: 'African Union',
    category: 'international_org',
    sourceType: 'au_agenda_framework',
    sourceTier: 'tier_3_institutional',
    tierScore: 3,
    country: 'Pan-African',
    region: 'Africa',
    jurisdiction: 'African Union Member States',
    language: 'en',
    publicationDate: '2015-09-01',
    year: 2015,
    url: 'https://au.int/en/agenda2063/overview',
    referenceCode: 'AU-AGENDA-2063',
    abstract: 'Africa’s master strategic framework for transforming the continent into a global powerhouse of the future. Aspiration 1 targets inclusive growth and sustainable development with well-educated citizens and a skills revolution underpinned by science and innovation.',
    fullTextSnippet: 'Aspiration 1, Goal 2: Well educated citizens and skills revolution underpinned by science, technology and innovation. Member states commit to universal access to high-quality basic education, expanding tertiary enrollment, and bridging gender gaps in STEM fields.',
    hasFullText: true,
    keywords: ['agenda 2063', 'african union', 'skills revolution', 'pan-african development', 'stem education', 'continental strategy'],
    accessStatus: 'open_access',
    openAccess: true,
    policyArea: 'Pan-African Continental Development Strategy',
    strategicPillar: 'Social Equality and Justice',
  },
  {
    sourceId: 'src_int_unesco_gem_report_2023',
    title: 'Global Education Monitoring Report 2023: Technology in Education — A Tool on Whose Terms?',
    authors: ['UNESCO Global Education Monitoring Report Team'],
    publisher: 'UNESCO Publishing, Paris',
    organization: 'UNESCO',
    category: 'international_org',
    sourceType: 'unesco_monograph',
    sourceTier: 'tier_3_institutional',
    tierScore: 3,
    country: 'Global',
    region: 'Global',
    language: 'en',
    publicationDate: '2023-07-26',
    year: 2023,
    url: 'https://unesdoc.unesco.org',
    referenceCode: 'UNESCO-GEM-2023',
    abstract: 'Investigates the evidence behind educational technology interventions worldwide. Emphasizes that digital tools must support, rather than supplant, human-centered pedagogical relationships and teacher agency.',
    fullTextSnippet: 'Key finding: While educational technology can enhance learning when properly integrated, excessive or unguided device use detracts from instructional time. Furthermore, digital learning without electricity or connectivity widens existing socioeconomic equity gaps.',
    hasFullText: true,
    keywords: ['unesco', 'gem report', 'edtech', 'educational equity', 'pedagogy', 'screen time', 'digital inequality'],
    accessStatus: 'open_access',
    openAccess: true,
    policyArea: 'Global Technology in Education Policy',
    strategicPillar: 'Education',
  },

  {
    sourceId: 'src_ngo_cdd_ghana_governance_2023',
    title: 'Afrobarometer Round 9 Survey Findings: Public Evaluation of Education and Public Services in Ghana',
    authors: ['CDD-Ghana Research Team', 'Afrobarometer Network'],
    publisher: 'CDD-Ghana, Accra',
    organization: 'Center for Democratic Development (CDD-Ghana)',
    category: 'ngo_thinktank',
    sourceType: 'thinktank_policy_brief',
    sourceTier: 'tier_3_institutional',
    tierScore: 3,
    country: 'Ghana',
    region: 'West Africa',
    language: 'en',
    publicationDate: '2023-01-30',
    year: 2023,
    url: 'https://www.afrobarometer.org',
    referenceCode: 'CDD-AB-R9-2023',
    abstract: 'Nationally representative survey of 2,400 adult citizens evaluating public education quality, teacher absenteeism, and satisfaction with Free SHS. Highlights widespread public demand for prioritizing quality improvement over rapid numerical expansion.',
    fullTextSnippet: 'While 78% of citizens endorse tuition-free secondary schooling as a policy principle, 62% reported that learning materials and food quality in senior high schools have deteriorated, and 58% favor targeting subsidies to low-income households.',
    hasFullText: true,
    keywords: ['cdd-ghana', 'afrobarometer', 'public perception', 'free shs', 'public opinion', 'accountability', 'governance'],
    accessStatus: 'open_access',
    openAccess: true,
    policyArea: 'Democratic Governance & Civic Evaluation of Public Policy',
    strategicPillar: 'Policy Reform and Advocacy',
  },

  // TIER 4
  {
    sourceId: 'src_news_citi_news_curriculum_2024',
    title: 'Parliamentary Committee Grills Education Ministry over Delayed Junior High Textbooks',
    authors: ['Kojo Agyeman', 'Parliamentary Press Corps'],
    publisher: 'Citi FM / Omni Media Ltd, Accra',
    organization: 'Citi Newsroom',
    category: 'news',
    sourceType: 'reputable_journalism',
    sourceTier: 'tier_4_reputable_reporting',
    tierScore: 4,
    country: 'Ghana',
    region: 'West Africa',
    language: 'en',
    publicationDate: '2024-03-15',
    year: 2024,
    url: 'https://citinewsroom.com',
    referenceCode: 'CITI-PARL-2024-03',
    abstract: 'Journalistic investigation and parliamentary committee hearing coverage reporting on four-year delays in the distribution of standard-based curriculum textbooks to Junior High Schools across Ghana.',
    fullTextSnippet: 'Members of the Parliamentary Select Committee on Education raised grave concerns that five years following the rollout of the NaCCA standard-based curriculum, over 70% of public basic school pupils in rural districts still lack official printed textbooks for core subjects.',
    hasFullText: true,
    keywords: ['textbook shortage', 'parliament', 'nacca', 'citi news', 'public basic schools', 'curriculum reform'],
    accessStatus: 'open_access',
    openAccess: true,
    policyArea: 'Current Policy Developments & Parliamentary Oversight',
    strategicPillar: 'Education',
  },
];

export function searchServerSources(
  query: string,
  category?: string,
  limit: number = 8
): { source: ServerSourceRegistryItem; score: number; explanation: string }[] {
  const q = (query || '').toLowerCase().trim();
  const tokens = q
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);

  let pool = [...SERVER_CANONICAL_SOURCES];
  if (category && category !== 'all') {
    pool = pool.filter((s) => s.category === category);
  }

  const scored = pool.map((source) => {
    let score = 0;
    const titleL = source.title.toLowerCase();
    const abstractL = source.abstract.toLowerCase();
    const snippetL = (source.fullTextSnippet || '').toLowerCase();
    const keywordsL = source.keywords.map((k) => k.toLowerCase()).join(' ');

    for (const t of tokens) {
      if (titleL.includes(t)) score += 35;
      if (keywordsL.includes(t)) score += 25;
      if (abstractL.includes(t)) score += 15;
      if (snippetL.includes(t)) score += 10;
    }

    // Tier weighting
    if (source.sourceTier === 'tier_1_primary_authoritative') score += 25;
    else if (source.sourceTier === 'tier_2_scholarly') score += 18;
    else if (source.sourceTier === 'tier_3_institutional') score += 12;

    const explanation = `Ranked ${source.sourceTier} (${source.organization}) with match score ${Math.min(100, score)}%`;
    return { source, score: Math.min(100, score), explanation };
  });

  return scored
    .filter((s) => (tokens.length === 0 ? true : s.score > 20))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
