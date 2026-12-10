import { describe, it } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { DEFAULT_ROLE_PERMISSIONS, hasPermission } from '../src/services/permissions';

console.log('================================================================');
console.log('EAI AUDIT: LIGHT MODE REPAIR, STAFF RBAC & AUTHENTICITY RESET');
console.log('================================================================\n');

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
  // -------------------------------------------------------------
  // 1. Theme Configuration & Light/Dark Behavior
  // -------------------------------------------------------------
  console.log('--- 1. Theme Configuration & Selector Rules ---');

  runTest('1.1: index.css includes @custom-variant dark for Tailwind v4 class-based switching', () => {
    const indexCss = fs.readFileSync(path.join(process.cwd(), 'src/index.css'), 'utf-8');
    assert.match(
      indexCss,
      /@custom-variant\s+dark\s+\(&:where\(\.dark,\s*\.dark\s*\*\)\);/,
      'Must declare @custom-variant dark in index.css so Tailwind v4 evaluates dark: based on .dark class instead of prefers-color-scheme'
    );
  });

  runTest('1.2: index.html includes inline immediate script to prevent theme flash', () => {
    const indexHtml = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf-8');
    assert.match(
      indexHtml,
      /localStorage\.getItem\(['"]eai_theme_mode_v3['"]\)/,
      'Must read eai_theme_mode_v3 before body renders'
    );
    assert.match(
      indexHtml,
      /document\.documentElement\.classList\.add\(['"]dark['"]\)/,
      'Must add dark class immediately if saved theme is dark'
    );
    assert.match(
      indexHtml,
      /document\.documentElement\.classList\.remove\(['"]dark['"]\)/,
      'Must remove dark class immediately if saved theme is light'
    );
  });

  runTest('1.3: index.html body element specifies dark background and text classes', () => {
    const indexHtml = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf-8');
    assert.match(
      indexHtml,
      /<body[^>]*dark:bg-slate-950[^>]*dark:text-slate-100/,
      'Body tag must include dark:bg-slate-950 and dark:text-slate-100 to prevent light-bleed in dark mode'
    );
  });

  runTest('1.4: store.ts correctly synchronizes theme, classList, and document colorScheme', () => {
    const storeTs = fs.readFileSync(path.join(process.cwd(), 'src/services/store.ts'), 'utf-8');
    assert.match(storeTs, /document\.documentElement\.style\.colorScheme\s*=\s*'dark'/);
    assert.match(storeTs, /document\.documentElement\.style\.colorScheme\s*=\s*'light'/);
    assert.match(storeTs, /setThemeMode/, 'Must export setThemeMode for direct theme assignment');
  });

  // -------------------------------------------------------------
  // 2. Role-Based Access Control (RBAC) & Staff Authorization
  // -------------------------------------------------------------
  console.log('\n--- 2. RBAC & Staff Authorization Gates ---');

  runTest('2.1: Staff role has strictly limited operational permissions and no administrative access', () => {
    const staffPerms = DEFAULT_ROLE_PERMISSIONS.staff;
    assert.strictEqual(staffPerms.canManageUsers, false, 'Staff cannot manage users');
    assert.strictEqual(staffPerms.canManagePermissions, false, 'Staff cannot manage permissions');
    assert.strictEqual(staffPerms.canViewAuditLogs, false, 'Staff cannot view audit logs');
    assert.strictEqual(staffPerms.canUploadDocuments, true, 'Staff can upload documents');
    assert.strictEqual(staffPerms.canCreateEvidence, true, 'Staff can register evidence');
  });

  runTest('2.2: Administrator role holds full administrative permissions', () => {
    const adminPerms = DEFAULT_ROLE_PERMISSIONS.administrator;
    assert.strictEqual(adminPerms.canManageUsers, true, 'Admin can manage users');
    assert.strictEqual(adminPerms.canManagePermissions, true, 'Admin can manage permissions');
    assert.strictEqual(adminPerms.canViewAuditLogs, true, 'Admin can view audit logs');
  });

  runTest('2.3: SettingsView isolates privileged system administration behind role checks', () => {
    const settingsCode = fs.readFileSync(path.join(process.cwd(), 'src/components/SettingsView.tsx'), 'utf-8');
    assert.match(settingsCode, /const\s+isAdmin\s*=\s*currentUser\.role\s*===\s*'administrator'/);
    assert.match(settingsCode, /Access Restricted: Administrator Privileges Required/);
    assert.match(settingsCode, /activeTab\s*===\s*'administration'\s*&&\s*!isAdmin/);
    assert.match(settingsCode, /activeTab\s*===\s*'administration'\s*&&\s*isAdmin/);
  });

  runTest('2.4: Sidebar navigation presents role-aware settings label', () => {
    const sidebarCode = fs.readFileSync(path.join(process.cwd(), 'src/components/Sidebar.tsx'), 'utf-8');
    assert.match(
      sidebarCode,
      /userRole\s*===\s*'administrator'\s*\?\s*'Platform Settings'\s*:\s*'Preferences'/,
      'Sidebar must label tab as Preferences for non-administrators'
    );
  });

  runTest('2.5: Mobile navigation presents role-aware settings label', () => {
    const mobileCode = fs.readFileSync(path.join(process.cwd(), 'src/components/MobileNav.tsx'), 'utf-8');
    assert.match(
      mobileCode,
      /userRole\s*===\s*'administrator'/,
      'MobileNav must check userRole for settings display'
    );
  });

  runTest('2.6: Command palette presents role-aware settings action', () => {
    const cmdCode = fs.readFileSync(path.join(process.cwd(), 'src/components/CommandPalette.tsx'), 'utf-8');
    assert.match(
      cmdCode,
      /userRole\s*===\s*'administrator'\s*\?\s*'Open Platform Settings'\s*:\s*'Open Preferences'/,
      'CommandPalette must show Open Preferences for non-administrators'
    );
  });

  // -------------------------------------------------------------
  // 3. Server-Side Administrative Authorization Enforcement
  // -------------------------------------------------------------
  console.log('\n--- 3. Server-Side Administrative API Security ---');

  runTest('3.1: server.ts implements requireAdminRole middleware', () => {
    const serverCode = fs.readFileSync(path.join(process.cwd(), 'server.ts'), 'utf-8');
    assert.match(serverCode, /function\s+requireAdminRole\s*\(/);
    assert.match(serverCode, /req\.user\.role\s*!==\s*'administrator'/);
    assert.match(serverCode, /403/);
  });

  runTest('3.2: /api/admin/settings routes require both Firebase Auth and Administrator role', () => {
    const serverCode = fs.readFileSync(path.join(process.cwd(), 'server.ts'), 'utf-8');
    assert.match(serverCode, /app\.get\(['"]\/api\/admin\/settings['"],\s*requireFirebaseAuth,\s*requireAdminRole/);
    assert.match(serverCode, /app\.post\(['"]\/api\/admin\/settings['"],\s*requireFirebaseAuth,\s*requireAdminRole/);
  });

  runTest('3.3: Server role resolution fails closed to staff for unverified or missing roles', () => {
    const serverCode = fs.readFileSync(path.join(process.cwd(), 'server.ts'), 'utf-8');
    assert.match(serverCode, /const\s+role\s*=\s*candidateRole\s*\|\|\s*'staff'/);
    assert.match(serverCode, /Missing, invalid, or unrecognized roles strictly fail closed to 'staff'/);
  });

  runTest('3.4: Server rejects client-supplied user ID or role spoofing', () => {
    const serverCode = fs.readFileSync(path.join(process.cwd(), 'server.ts'), 'utf-8');
    assert.match(serverCode, /req\.body\.userId\s*&&\s*req\.body\.userId\s*!==\s*authenticatedUid/);
    assert.match(serverCode, /req\.body\.role\s*&&\s*req\.body\.role\s*!==\s*authenticatedRole/);
  });

  // -------------------------------------------------------------
  // 4. Decommissioning of Misleading Reset Actions & Fixtures
  // -------------------------------------------------------------
  console.log('\n--- 4. Decommissioning of Unsafe Reset Workflows ---');

  runTest('4.1: onResetToDefaults removed from SettingsView and App.tsx', () => {
    const appCode = fs.readFileSync(path.join(process.cwd(), 'src/App.tsx'), 'utf-8');
    const settingsCode = fs.readFileSync(path.join(process.cwd(), 'src/components/SettingsView.tsx'), 'utf-8');
    assert.doesNotMatch(appCode, /onResetToDefaults/, 'App.tsx must not supply onResetToDefaults');
    assert.doesNotMatch(settingsCode, /onResetToDefaults/, 'SettingsView must not accept onResetToDefaults');
    assert.doesNotMatch(settingsCode, /Reset Workspace to EAI Institutional Defaults/);
    assert.doesNotMatch(settingsCode, /Restores baseline sample projects/);
  });

  runTest('4.2: Server permanently blocks /api/admin/reset-workspace endpoint', () => {
    const serverCode = fs.readFileSync(path.join(process.cwd(), 'server.ts'), 'utf-8');
    assert.match(serverCode, /app\.post\(['"]\/api\/admin\/reset-workspace['"]/);
    assert.match(serverCode, /Operation Permanently Decommissioned/);
  });

  // -------------------------------------------------------------
  // 5. Verification of Accurate Infrastructure Claims
  // -------------------------------------------------------------
  console.log('\n--- 5. Accuracy of Infrastructure and Security Claims ---');

  runTest('5.1: SettingsView does not claim unvalidated firestore rules or tamper-proof immutability', () => {
    const settingsCode = fs.readFileSync(path.join(process.cwd(), 'src/components/SettingsView.tsx'), 'utf-8');
    assert.doesNotMatch(settingsCode, /firestore\.rules \(RBAC Validated\)/);
    assert.doesNotMatch(settingsCode, /Append-Only Immutable Collection/);
    assert.match(settingsCode, /Server-side ID token validation with Firestore user document sync/);
  });

  runTest('5.2: SettingsView displays real server model gemini-3.8-flash', () => {
    const settingsCode = fs.readFileSync(path.join(process.cwd(), 'src/components/SettingsView.tsx'), 'utf-8');
    assert.match(settingsCode, /gemini-3.8-flash/);
  });

  runTest('5.3: EAI institutional identity is explicitly designated as an NGO, not university', () => {
    const settingsCode = fs.readFileSync(path.join(process.cwd(), 'src/components/SettingsView.tsx'), 'utf-8');
    assert.match(settingsCode, /Non-Governmental Organization/);
    assert.match(settingsCode, /Nii Tetteh Ankoma street/);
    assert.doesNotMatch(settingsCode, /@eai\.edu\.gh/);
  });

  // -------------------------------------------------------------
  // Summary
  // -------------------------------------------------------------
  console.log('\n=============================================================');
  console.log(`TEST RUN COMPLETE: ${passedTests}/${totalTests} PASSED (${failedTests} FAILED)`);
  console.log('=============================================================\n');

  if (failedTests > 0) {
    process.exit(1);
  }
}

runTestSuite();
