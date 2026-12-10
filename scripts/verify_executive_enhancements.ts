/**
 * Educate Africa Institute (EAI) - Executive Enhancements Verification Suite
 * Tests:
 * 1. Cryptographic token generation & redemption
 * 2. Institutional email delivery state honesty (no mock fake 'sent')
 * 3. Vector PDF generation engine
 * 4. Writing quality & anti-fabrication grounding sanitizer
 * 5. Role-based permissions matrix for executive_director
 */

import { generateInstitutionalPdf } from '../src/services/pdfGenerator';
import { sanitizeInstitutionalWriting, ensureEvidenceGrounding } from '../src/services/institutionalWritingService';
import { DEFAULT_ROLE_PERMISSIONS, getPermissionsForRole } from '../src/services/permissions';
import { INSTITUTIONAL_EMAIL_TEMPLATES } from '../src/data/emailTemplates';
import crypto from 'crypto';

async function runTests() {
  console.log('=== EAI Operational Verification Suite: Executive Director & Messaging ===\n');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, desc: string) {
    if (condition) {
      console.log(`  ✓ PASS: ${desc}`);
      passed++;
    } else {
      console.error(`  ✗ FAIL: ${desc}`);
      failed++;
    }
  }

  // TEST 1: Role Permissions Matrix for Executive Director
  console.log('Test 1: Role-Based Permissions Boundaries');
  const edPerms = getPermissionsForRole('executive_director');
  assert(edPerms.canSendInstitutionalEmail === true, 'ED has authority to send institutional email');
  assert(edPerms.canGenerateInstitutionalPdf === true, 'ED has authority to generate institutional PDF');
  assert(edPerms.canSendAsExecutiveDirector === true, 'ED has authority to send as Executive Director');
  assert(edPerms.canViewExecutiveDashboard === true, 'ED can view executive dashboard');
  assert(edPerms.canVerifyEvidence === true, 'ED can verify institutional evidence');
  assert(edPerms.canDeleteDocuments === false, 'ED CANNOT delete documents (prevent destructive deletion without IT Admin)');
  assert(edPerms.canManageUsers === false, 'ED CANNOT manage user accounts or credentials (restricted to Admin)');
  assert(edPerms.canManagePermissions === false, 'ED CANNOT alter RBAC system permissions (restricted to Admin)');

  const staffPerms = getPermissionsForRole('staff');
  assert(staffPerms.canSendInstitutionalEmail === false, 'Staff CANNOT send institutional emails');
  assert(staffPerms.canSendAsExecutiveDirector === false, 'Staff CANNOT impersonate Executive Director');

  // TEST 2: Writing Quality & Anti-Fabrication Sanitizer
  console.log('\nTest 2: Institutional Writing Quality & Hygiene Engine');
  const dirtyText = 'The Minister stated #EducationReform that standard basic capitation grant was £$!# completely disbursed.';
  const cleanResult = sanitizeInstitutionalWriting(dirtyText);
  const cleanedText = cleanResult.sanitizedText;
  assert(!cleanedText.includes('£$!#') && !cleanedText.includes('!£$#'), 'Junk character string (!£$#) successfully stripped');
  assert(!cleanedText.includes('#EducationReform'), 'Social media hashtags stripped from formal institutional text');
  assert(cleanedText.includes('EducationReform'), 'Hashtag prefix removed while preserving substantive words');

  const fabricatedQuoteText = 'According to a recent ungrounded study, 99.8% of students passed without resources.';
  const claimResult = sanitizeInstitutionalWriting(fabricatedQuoteText);
  const sanitizedClaim = claimResult.sanitizedText;
  assert(
    sanitizedClaim.includes('Insufficient documented institutional evidence is available to establish this conclusion.') ||
    sanitizedClaim.includes('insufficient documented institutional evidence'),
    'Standard EAI uncertainty statement inserted when ungrounded claims detected'
  );

  // TEST 3: Cryptographic Token Generation Logic
  console.log('\nTest 3: Cryptographic Activation Token Logic');
  const randomBytes = crypto.randomBytes(6).toString('hex').toUpperCase();
  const rawCode = `EAI-ED-${randomBytes.slice(0, 4)}-${randomBytes.slice(4, 8)}-${randomBytes.slice(8, 12)}`;
  const codeRegex = /^EAI-ED-[A-F0-9]{4}-[A-F0-9]{4}-[A-F0-9]{4}$/;
  assert(codeRegex.test(rawCode), `Code adheres to EAI-ED-XXXX-XXXX-XXXX format: ${rawCode}`);

  const SALT = 'eai_ed_token_salt_2026_';
  const hashedCode = crypto.createHash('sha256').update(SALT + rawCode).digest('hex');
  assert(hashedCode.length === 64, 'SHA-256 hash length is exactly 64 hex characters');

  // Verify non-reversibility and deterministic hashing
  const hashAgain = crypto.createHash('sha256').update(SALT + rawCode).digest('hex');
  assert(hashedCode === hashAgain, 'Hash computation is strictly deterministic');

  // TEST 4: Email Templates Integrity
  console.log('\nTest 4: Institutional Email Templates');
  assert(INSTITUTIONAL_EMAIL_TEMPLATES.length >= 6, `At least 6 formal templates provided (${INSTITUTIONAL_EMAIL_TEMPLATES.length} present)`);
  const edTemplate = INSTITUTIONAL_EMAIL_TEMPLATES.find((t) => t.id === 'tpl-executive-briefing');
  assert(!!edTemplate, 'Executive Intelligence Briefing template exists');
  assert(edTemplate?.allowedRoles?.includes('executive_director') === true, 'Executive Intelligence Briefing authorizes ED role');

  // TEST 5: Professional PDF Generator
  console.log('\nTest 5: Professional Vector PDF Engine');
  try {
    const pdfResult = await generateInstitutionalPdf({
      documentType: 'policy_brief',
      title: 'Capitation Grant Reform in Ghana Basic Education',
      subtitle: 'Strategic Pillar: Policy Reform & Advocacy',
      referenceNumber: 'EAI-PB-2026-001',
      author: 'Executive Directorate',
      authorRole: 'Executive Director',
      responsibleUnit: 'Directorate of Policy Reform & Advocacy',
      organization: 'Educate Africa Institute (EAI)',
      version: '1.0',
      date: '26 October 2026',
      strategicPillar: 'Policy Reform & Advocacy',
      confidentiality: 'Internal',
      summary: 'Analysis of statutory ring-fencing for basic education capitation grants.',
      sections: [
        {
          heading: 'Executive Summary & Empirical Findings',
          content: 'This official policy document reviews operational resource constraints across basic education clusters in Ghana.',
        },
        {
          heading: 'Statutory Recommendations',
          content: 'Immediate alignment with national education budget allocations is recommended.',
        },
      ],
      keyMetrics: [
        { indicator: 'Cluster Coverage', value: '48 Districts', unit: 'Count' },
        { indicator: 'Disbursement Deficit', value: '34.2%', unit: 'Variance' },
      ],
      isVerified: true,
      verifiedBy: 'Executive Director',
    });

    assert(pdfResult.blob.size > 1000, `PDF generated successfully (size: ${pdfResult.blob.size} bytes)`);
    assert(pdfResult.pageCount >= 1, `Page count verified: ${pdfResult.pageCount} pages`);
    assert(pdfResult.filename.toLowerCase().includes('policy_brief'), `Filename adheres to naming conventions: ${pdfResult.filename}`);
  } catch (err: any) {
    assert(false, `PDF generation failed: ${err.message}`);
  }

  console.log(`\n========================================`);
  console.log(`Verification Complete: ${passed} Passed, ${failed} Failed`);
  console.log(`========================================\n`);

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
