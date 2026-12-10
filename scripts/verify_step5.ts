import { evaluateEvidenceMaturity, analyzeEvidenceGaps, computeIndicatorIntelligence, assessComparabilitySafety } from '../src/services/intelligenceAnalysis';
import { INITIAL_EVIDENCE, INITIAL_RESEARCH_DRAFTS, INITIAL_PROJECTS, INITIAL_ISSUES } from '../src/data/mockData';
import { STRATEGIC_PILLARS } from '../src/data/strategicPillars';
import { DEFAULT_ROLE_PERMISSIONS, hasPermission } from '../src/services/permissions';
import { EvidenceItem, InstitutionalIssue, UserRole } from '../src/types';

async function runVerification() {
  console.log('=== STARTING TARGETED VERIFICATION: PHASE 2 STEP 5 ===\n');

  // TEST 1: Evidence Maturity Score
  console.log('--- TEST 1: Evidence Maturity Score ---');
  const testEvidenceSample: EvidenceItem[] = [
    {
      id: 'test-ev-1',
      sourceType: 'Research Dossier',
      sourceId: 'r-01',
      sourceTitle: 'Dossier 1',
      title: 'Teacher Attendance Audit',
      finding: 'Attendance increased',
      strategicPillar: 'Education',
      evidenceStatus: 'Verified',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'test-ev-2',
      sourceType: 'Research Dossier',
      sourceId: 'r-02',
      sourceTitle: 'Dossier 2',
      title: 'Pupil Retention Benchmark',
      finding: 'Retention up 12%',
      strategicPillar: 'Education',
      evidenceStatus: 'Verified',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'test-ev-3',
      sourceType: 'Document',
      sourceId: 'doc-01',
      sourceTitle: 'District Log',
      title: 'Textbook Delivery Rate',
      finding: '75% delivered',
      strategicPillar: 'Education',
      evidenceStatus: 'Extracted',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'test-ev-4',
      sourceType: 'Project Evidence',
      sourceId: 'p-01',
      sourceTitle: 'Field Project',
      title: 'Initial Survey Sample',
      finding: 'Early feedback',
      strategicPillar: 'Education',
      evidenceStatus: 'Draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  const maturityResult = evaluateEvidenceMaturity(testEvidenceSample);
  console.log('Factors included:', {
    verified: maturityResult.verified,
    extracted: maturityResult.extracted,
    draft: maturityResult.draft,
    superseded: maturityResult.superseded,
    total: maturityResult.total,
  });
  console.log('Formula: Math.round(((verified*1.0 + extracted*0.6 + draft*0.25) / total) * 100)');
  console.log('Expected: Math.round(((2*1.0 + 1*0.6 + 1*0.25) / 4) * 100) = Math.round(2.85 / 4 * 100) = 71%');
  console.log('Actual Result:', maturityResult.maturityScorePercent + '%');
  console.log('Test 1 Passed:', maturityResult.maturityScorePercent === 71 ? 'YES' : 'NO');
  console.log();

  // TEST 2: Deterministic Indicator Test
  console.log('--- TEST 2: Deterministic Indicator Test ---');
  // Use actual numeric items from INITIAL_EVIDENCE
  const numericItems = INITIAL_EVIDENCE.filter(e => e.value !== undefined && !isNaN(Number(e.value)));
  console.log(`Found ${numericItems.length} numeric evidence items in INITIAL_EVIDENCE.`);
  numericItems.forEach(e => console.log(`- [${e.id}] "${e.title}": ${e.value} ${e.unit || ''} (Indicator: ${e.indicator})`));

  const validMetricResult = computeIndicatorIntelligence(numericItems);
  console.log('Indicator Name:', validMetricResult.indicatorName);
  console.log('N (Sample Count):', validMetricResult.sampleCount);
  console.log('Mean:', validMetricResult.meanValue);
  console.log('Min:', validMetricResult.minValue);
  console.log('Max:', validMetricResult.maxValue);
  console.log('Summary Text:', validMetricResult.summaryText);
  console.log('Calculated by deterministic code: YES (computeIndicatorIntelligence)');

  // Incompatible data test
  const incompatibleSample: EvidenceItem[] = [
    {
      id: 'incomp-1',
      sourceType: 'Research Dossier',
      sourceId: 'r-x',
      sourceTitle: 'X',
      title: 'Pass rate',
      finding: 'Pass rate 64%',
      strategicPillar: 'Education',
      evidenceStatus: 'Verified',
      value: 64,
      unit: '%',
      indicator: 'Learning Outcome',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'incomp-2',
      sourceType: 'Research Dossier',
      sourceId: 'r-y',
      sourceTitle: 'Y',
      title: 'Learner Count',
      finding: '1500 students',
      strategicPillar: 'Education',
      evidenceStatus: 'Verified',
      value: 1500,
      unit: 'Learners',
      indicator: 'Learning Outcome',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];
  const incompResult = computeIndicatorIntelligence(incompatibleSample);
  console.log('Incompatible test summaryText:', incompResult.summaryText);
  console.log('Correctly returned "Insufficient comparable data":', incompResult.summaryText.includes('Insufficient comparable data') ? 'YES' : 'NO');
  console.log();

  // TEST 3: Comparability Safety Warnings
  console.log('--- TEST 3: Comparability Safety Warnings ---');
  const compSample: EvidenceItem[] = [
    {
      id: 'comp-1',
      sourceType: 'Research Dossier',
      sourceId: 'r-1',
      sourceTitle: 'T1',
      title: 'Western Basic Schools',
      finding: 'Literacy 45%',
      strategicPillar: 'Education',
      evidenceStatus: 'Verified',
      geographicScope: 'Western Region',
      populationScope: 'Primary Pupils (Grade 1-3)',
      methodology: 'Randomized Controlled Trial',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'comp-2',
      sourceType: 'Research Dossier',
      sourceId: 'r-2',
      sourceTitle: 'T2',
      title: 'Northern Adult Literacy',
      finding: 'Literacy 70%',
      strategicPillar: 'Education',
      evidenceStatus: 'Verified',
      geographicScope: 'Northern Region',
      populationScope: 'Adult Learners (Age 18+)',
      methodology: 'Qualitative Focus Groups',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];
  const compResult = assessComparabilitySafety(compSample);
  console.log('Is Comparable:', compResult.isComparable);
  console.log('Warnings count:', compResult.warnings.length);
  compResult.warnings.forEach((w, idx) => console.log(`  Warning ${idx + 1}: ${w}`));
  console.log('Test 3 Passed (emits warnings on differing geography, population, methodology):', compResult.warnings.length === 3 ? 'YES' : 'NO');
  console.log();

  // TEST 4: Four Strategic Pillars Check
  console.log('--- TEST 4: Strategic Pillars Canonical Verification ---');
  console.log('Canonical Pillars count:', STRATEGIC_PILLARS.length);
  STRATEGIC_PILLARS.forEach((p, idx) => console.log(`  ${idx + 1}. ${p.id}`));
  const hasNoFifthPillar = STRATEGIC_PILLARS.length === 4;
  console.log('Test 4 Passed (Strictly 4 canonical pillars):', hasNoFifthPillar ? 'YES' : 'NO');
  console.log();

  // TEST 5: RBAC Role & Permission Inspection
  console.log('--- TEST 5: RBAC Matrix Inspection ---');
  const roles: UserRole[] = ['administrator', 'supervisor', 'researcher', 'staff'];
  roles.forEach(role => {
    const perms = DEFAULT_ROLE_PERMISSIONS[role];
    console.log(`Role: ${role.toUpperCase()}`);
    console.log(`  - canManageIssues: ${perms.canManageIssues}`);
    console.log(`  - canGenerateBriefs: ${perms.canGenerateBriefs}`);
    console.log(`  - canManageUsers: ${perms.canManageUsers}`);
    console.log(`  - canAnalyzeData: ${perms.canAnalyzeData}`);
  });
  console.log();

  console.log('=== VERIFICATION SCRIPT EXECUTION FINISHED ===');
}

runVerification().catch(console.error);
