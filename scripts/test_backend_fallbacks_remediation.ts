import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';

console.log('========================================================================');
console.log('EAI REGRESSION TEST: BACKEND FALLBACK REMEDIATION & ETHICS ACCURACY');
console.log('========================================================================\n');

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function runTest(name: string, fn: () => void | Promise<void>) {
  totalTests++;
  try {
    const result = fn();
    if (result instanceof Promise) {
      return result
        .then(() => {
          passedTests++;
          console.log(`[PASS] ${name}`);
        })
        .catch((err) => {
          failedTests++;
          console.error(`[FAIL] ${name}:`, err.message);
        });
    } else {
      passedTests++;
      console.log(`[PASS] ${name}`);
    }
  } catch (err: any) {
    failedTests++;
    console.error(`[FAIL] ${name}:`, err.message);
  }
}

async function runTestSuite() {
  const serverCode = fs.readFileSync(path.join(process.cwd(), 'server.ts'), 'utf-8');
  const aiCode = fs.readFileSync(path.join(process.cwd(), 'src/services/ai.ts'), 'utf-8');
  const heuristicsCode = fs.readFileSync(path.join(process.cwd(), 'src/services/intelligenceHeuristics.ts'), 'utf-8');

  // -------------------------------------------------------------
  // 1. Research Intelligence Hub Fallback (/api/intelligence-hub/matrix-analytics)
  // -------------------------------------------------------------
  console.log('--- 1. Research Intelligence Hub Fallback Remediation ---');

  runTest('1.1: server.ts implements buildOfflineIntelligenceMatrixScaffold helper', () => {
    assert.match(
      serverCode,
      /function\s+buildOfflineIntelligenceMatrixScaffold\s*\(/,
      'Must define dedicated authentic offline matrix scaffold generator'
    );
  });

  runTest('1.2: Hardcoded 1,420 data points completely eliminated from server.ts fallback', () => {
    assert.doesNotMatch(
      serverCode,
      /totalDataPointsAnalyzed:\s*1420/,
      'Must not return fabricated 1420 data points count'
    );
    assert.match(
      serverCode,
      /totalDataPointsAnalyzed:\s*0/,
      'Must report 0 data points analyzed for unverified offline scaffold'
    );
  });

  runTest('1.3: Fictional 42 school clusters and 186 classroom logs eliminated from server.ts', () => {
    assert.doesNotMatch(
      serverCode,
      /42\s+monitored\s+school\s+clusters/i,
      'Must not claim 42 monitored school clusters'
    );
    assert.doesNotMatch(
      serverCode,
      /186\s+verified\s+classroom/i,
      'Must not claim 186 verified classroom logs'
    );
  });

  runTest('1.4: Unsupported dossier reference Doc-EAI-2026-02-B eliminated from server.ts', () => {
    assert.doesNotMatch(
      serverCode,
      /Doc-EAI-2026-02-B/,
      'Must not reference unsupported field dossier Doc-EAI-2026-02-B'
    );
  });

  runTest('1.5: Fabricated SHA-256 verification hash eliminated from server.ts', () => {
    assert.doesNotMatch(
      serverCode,
      /SHA256:7e91a4b82c0f993d18e244b7a199e4f2c002/,
      'Must not return fake SHA-256 verification hash'
    );
    assert.match(
      serverCode,
      /auditVerificationHash:\s*null/,
      'auditVerificationHash must be null for unverified offline scaffold'
    );
  });

  runTest('1.6: Matrix analytics fallback is visibly labelled as offline draft scaffold with 0% confidence', () => {
    assert.match(
      serverCode,
      /DRAFT\s+ANALYTICAL\s+SCAFFOLD\s+—\s+OFFLINE\s+MODE\s+\(UNVERIFIED\)/,
      'Classification must explicitly state unverified offline scaffold'
    );
    assert.match(
      serverCode,
      /source:\s*['"]eai-offline-scaffold\s*\(rule-based-framework\)['"]/,
      'Response source must explicitly reflect offline scaffold'
    );
  });

  // -------------------------------------------------------------
  // 2. Policy & Advocacy Fallback (/api/policy-advocacy/generate-brief)
  // -------------------------------------------------------------
  console.log('\n--- 2. Policy & Advocacy Fallback Remediation ---');

  runTest('2.1: server.ts implements buildOfflinePolicyBriefScaffold helper', () => {
    assert.match(
      serverCode,
      /function\s+buildOfflinePolicyBriefScaffold\s*\(/,
      'Must define dedicated authentic offline policy brief generator'
    );
  });

  runTest('2.2: Unsupported 14.2% science-equipment statistic eliminated from server.ts', () => {
    assert.doesNotMatch(
      serverCode,
      /14\.2%\s+of\s+public\s+rural\s+basic\s+schools/i,
      'Must not claim 14.2% access in policy brief fallback'
    );
    assert.doesNotMatch(
      serverCode,
      /14\.2%\s+functional\s+access/i,
      'Must not claim 14.2% functional access in matrix fallback'
    );
  });

  runTest('2.3: Fictional certification seal EAI-SEAL-GH-2026-CERTIFIED eliminated', () => {
    assert.doesNotMatch(
      serverCode,
      /EAI-SEAL-GH-2026-CERTIFIED/,
      'Must not return fake EAI certification seal'
    );
    assert.match(
      serverCode,
      /verificationSeal:\s*null/,
      'verificationSeal must be null on unverified policy brief fallback'
    );
  });

  runTest('2.4: Policy brief fallback produces empty evidence fields without fabricated citations', () => {
    assert.match(
      serverCode,
      /empiricalFindingsCited:\s*\[\s*\]/,
      'empiricalFindingsCited must be empty in offline fallback to prevent fake citation generation'
    );
  });

  runTest('2.5: Policy brief fallback is visibly labelled as draft framework', () => {
    assert.match(
      serverCode,
      /DRAFT\s+POLICY\s+ADVOCACY\s+FRAMEWORK\s+—\s+UNVERIFIED\s+DRAFT/,
      'Classification must state unverified draft'
    );
    assert.match(
      serverCode,
      /source:\s*['"]eai-offline-advocacy\s*\(draft-scaffold\)['"]/,
      'Response source must explicitly reflect offline draft scaffold'
    );
  });

  // -------------------------------------------------------------
  // 3. Research Ethics and Data Protection Wording
  // -------------------------------------------------------------
  console.log('\n--- 3. Research Ethics & Data Protection Disambiguation ---');

  runTest('3.1: server.ts separates Act 843 data privacy compliance from IRB ethics review', () => {
    assert.doesNotMatch(
      serverCode,
      /Institutional Ethics Review adhering to Ghana Data Protection Act 2012 \(Act 843\)/,
      'Must not state that Act 843 constitutes research ethics review'
    );
    assert.match(
      serverCode,
      /Ghana Data Protection Act,\s*2012\s*\(Act 843\)/,
      'Must reference Act 843 for data protection compliance'
    );
    assert.match(
      serverCode,
      /Institutional Review Board \(IRB\) ethics review/,
      'Must explicitly require separate IRB ethics review for human subjects'
    );
  });

  runTest('3.2: src/services/ai.ts separates Act 843 from research ethics review', () => {
    assert.doesNotMatch(
      aiCode,
      /Confirms adherence to ethical review standards under the Ghana Data Protection Act \(Act 843\)/,
      'Must not claim Act 843 is an ethical review standard'
    );
    assert.match(
      aiCode,
      /statutory data privacy requirements under the Ghana Data Protection Act \(Act 843\) and separate institutional research ethics review/,
      'Must differentiate data privacy from research ethics'
    );
  });

  runTest('3.3: intelligenceHeuristics.ts does not generate fictional seals or hashes', () => {
    assert.doesNotMatch(
      heuristicsCode,
      /EAI-POLICY-ADVOCACY-SEAL-2026/,
      'Must not output fictional advocacy seal'
    );
    assert.doesNotMatch(
      heuristicsCode,
      /sha256-eai-canonical-governance-audit-2026/,
      'Must not output fake sha256 verification hash'
    );
  });

  // -------------------------------------------------------------
  // 4. Security, Authentication & Role Enforcement Guarantees
  // -------------------------------------------------------------
  console.log('\n--- 4. Authentication, RBAC & Isolation Guarantees ---');

  runTest('4.1: requireFirebaseAuth is enforced on matrix-analytics and generate-brief endpoints', () => {
    assert.match(
      serverCode,
      /app\.post\(['"]\/api\/intelligence-hub\/matrix-analytics['"],\s*requireFirebaseAuth/,
      'matrix-analytics must be protected by requireFirebaseAuth'
    );
    assert.match(
      serverCode,
      /app\.post\(['"]\/api\/policy-advocacy\/generate-brief['"],\s*requireFirebaseAuth/,
      'generate-brief must be protected by requireFirebaseAuth'
    );
  });

  runTest('4.2: Anti-spoofing user and role verification checks remain intact in server.ts', () => {
    assert.match(
      serverCode,
      /req\.body\.userId\s*&&\s*req\.body\.userId\s*!==\s*authenticatedUid/,
      'Must reject caller spoofing foreign userId'
    );
    assert.match(
      serverCode,
      /req\.body\.role\s*&&\s*req\.body\.role\s*!==\s*authenticatedRole/,
      'Must reject caller spoofing privileged role in body'
    );
  });

  runTest('4.3: Staff access to restricted research context remains blocked on server', () => {
    assert.match(
      serverCode,
      /if\s*\(authenticatedRole\s*===\s*'staff'\)\s*\{\s*return res\.status\(403\)/,
      'Staff cannot access restricted research dossiers'
    );
  });

  // -------------------------------------------------------------
  // Summary
  // -------------------------------------------------------------
  console.log('\n========================================================================');
  console.log(`TEST RUN COMPLETE: ${passedTests}/${totalTests} PASSED (${failedTests} FAILED)`);
  console.log('========================================================================\n');

  if (failedTests > 0) {
    process.exit(1);
  }
}

runTestSuite();
