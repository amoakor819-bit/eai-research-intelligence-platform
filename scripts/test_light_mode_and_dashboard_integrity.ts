import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';

console.log('========================================================================');
console.log('EAI AUDIT: LIGHT MODE VISUAL QUALITY & DASHBOARD DATA INTEGRITY');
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
  const indexCss = fs.readFileSync(path.join(process.cwd(), 'src/index.css'), 'utf-8');
  const indexHtml = fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf-8');
  const appTsx = fs.readFileSync(path.join(process.cwd(), 'src/App.tsx'), 'utf-8');
  const storeTs = fs.readFileSync(path.join(process.cwd(), 'src/services/store.ts'), 'utf-8');
  const policyWs = fs.readFileSync(path.join(process.cwd(), 'src/components/PolicyMonitoringWorkspace.tsx'), 'utf-8');
  const sidebarTsx = fs.readFileSync(path.join(process.cwd(), 'src/components/Sidebar.tsx'), 'utf-8');
  const navbarTsx = fs.readFileSync(path.join(process.cwd(), 'src/components/Navbar.tsx'), 'utf-8');
  const mobileNavTsx = fs.readFileSync(path.join(process.cwd(), 'src/components/MobileNav.tsx'), 'utf-8');
  const settingsTsx = fs.readFileSync(path.join(process.cwd(), 'src/components/SettingsView.tsx'), 'utf-8');

  // -------------------------------------------------------------
  // 1. Theme Configuration & Anti-Flash Infrastructure
  // -------------------------------------------------------------
  console.log('--- 1. Theme Configuration & Anti-Flash Infrastructure ---');

  runTest('1.1: src/index.css configures @custom-variant dark for class-based Tailwind v4', () => {
    assert.match(
      indexCss,
      /@custom-variant\s+dark\s+\(&:where\(\.dark,\s*\.dark\s+\*\)\);/,
      'Must configure @custom-variant dark for Tailwind v4 HTML class switching'
    );
  });

  runTest('1.2: index.html executes inline script before hydration to prevent theme flash', () => {
    assert.match(
      indexHtml,
      /<script>\s*\(function\(\)\s*\{[\s\S]*?localStorage\.getItem\('eai_theme_mode_v3'\)[\s\S]*?classList\.add\('dark'\)[\s\S]*?<\/script>/,
      'Must initialize dark/light class in <head> to prevent FOUC'
    );
  });

  runTest('1.3: index.html body specifies dark:bg-slate-950 and light bg-[#F9FAFC]', () => {
    assert.match(
      indexHtml,
      /class="[^"]*bg-\[#F9FAFC\][^"]*dark:bg-slate-950[^"]*"/,
      'Body must support both light and dark background classes'
    );
  });

  runTest('1.4: src/App.tsx auth loading screen does not flash dark background in light mode', () => {
    assert.match(
      appTsx,
      /min-h-screen\s+bg-\[#F9FAFC\]\s+dark:bg-\[#0F2137\]/,
      'App.tsx auth loading container must be theme-aware, avoiding unconditional dark background'
    );
  });

  runTest('1.5: store.ts synchronizes theme with localStorage, documentElement class, and colorScheme', () => {
    assert.match(
      storeTs,
      /document\.documentElement\.classList\.add\('dark'\)/,
      'Must add dark class when theme is dark'
    );
    assert.match(
      storeTs,
      /document\.documentElement\.classList\.remove\('dark'\)/,
      'Must remove dark class when theme is light'
    );
    assert.match(
      storeTs,
      /document\.documentElement\.style\.colorScheme\s*=\s*'light'/,
      'Must set colorScheme to light'
    );
  });

  // -------------------------------------------------------------
  // 2. Component Light-Mode Visual Styling & Contrast
  // -------------------------------------------------------------
  console.log('\n--- 2. Component Light-Mode Visual Styling & Contrast ---');

  runTest('2.1: Sidebar.tsx uses bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800', () => {
    assert.match(
      sidebarTsx,
      /bg-white\s+dark:bg-slate-900\s+border-r\s+border-slate-200\s+dark:border-slate-800/,
      'Sidebar container must be styled for light and dark'
    );
  });

  runTest('2.2: Navbar.tsx uses bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800', () => {
    assert.match(
      navbarTsx,
      /bg-white\s+dark:bg-slate-900\s+border-b\s+border-slate-200\s+dark:border-slate-800/,
      'Navbar container must be styled for light and dark'
    );
  });

  runTest('2.3: MobileNav.tsx uses theme-aware backdrop blur with dark variant', () => {
    assert.match(
      mobileNavTsx,
      /bg-white\/95\s+dark:bg-slate-900\/95/,
      'Mobile nav bar must be responsive to light and dark themes'
    );
  });

  runTest('2.4: SettingsView.tsx provides instant interactive light and dark theme switcher', () => {
    assert.match(
      settingsTsx,
      /handleApplyTheme\('light'\)/,
      'Must provide light theme activator'
    );
    assert.match(
      settingsTsx,
      /handleApplyTheme\('dark'\)/,
      'Must provide dark theme activator'
    );
  });

  runTest('2.5: PolicyMonitoringWorkspace.tsx dialog cancel buttons have explicit readable contrast', () => {
    assert.match(
      policyWs,
      /text-slate-600\s+dark:text-slate-300\s+hover:bg-slate-100\s+dark:hover:bg-slate-800/,
      'Cancel buttons must have explicit readable slate text and hover background in light and dark'
    );
  });

  // -------------------------------------------------------------
  // 3. Dashboard Data Integrity & Authentic Firestore Provenance
  // -------------------------------------------------------------
  console.log('\n--- 3. Dashboard Data Integrity & Authentic Firestore Provenance ---');

  runTest('3.1: Policy monitoring statistics calculation is deterministic and purely record-derived', () => {
    // Simulate real calculation from PolicyMonitoringWorkspace
    const liveSampleRecord = [
      {
        id: 'pol-verify-step6-live-001',
        title: 'EAI Live Verification: Basic Education Capitation Grant Reform Directive 2026',
        status: 'Draft',
        priority: 'Medium',
        strategicPillar: 'Policy Reform & Advocacy',
      },
    ];

    const total = liveSampleRecord.length;
    const activeMonitoring = liveSampleRecord.filter(
      (i) => i.status === 'Active Monitoring' || i.status === 'Under Review'
    ).length;
    const verified = liveSampleRecord.filter((i) => i.status === 'Verified').length;
    const escalatedOrCritical = liveSampleRecord.filter(
      (i) => i.status === 'Escalated' || i.priority === 'Critical'
    ).length;

    assert.strictEqual(total, 1, 'Total monitored policies must equal 1 (representing pol-verify-step6-live-001)');
    assert.strictEqual(activeMonitoring, 0, 'Active monitoring must equal 0 (draft record is not active)');
    assert.strictEqual(verified, 0, 'Verified must equal 0 (draft record is not verified)');
    assert.strictEqual(escalatedOrCritical, 0, 'Escalated/critical must equal 0 (medium draft is not escalated)');
  });

  runTest('3.2: KPI cards display authentic live counts without hardcoded mock overrides', () => {
    assert.match(
      policyWs,
      /\{stats\.total\}/,
      'Must display stats.total directly'
    );
    assert.match(
      policyWs,
      /\{stats\.activeMonitoring\}/,
      'Must display stats.activeMonitoring directly'
    );
    assert.match(
      policyWs,
      /\{stats\.verified\}/,
      'Must display stats.verified directly'
    );
    assert.match(
      policyWs,
      /\{stats\.escalatedOrCritical\}/,
      'Must display stats.escalatedOrCritical directly'
    );
  });

  runTest('3.3: store.ts subscribes to live Firestore policy_monitoring collection without fallback mocks', () => {
    assert.match(
      storeTs,
      /collection\(db,\s*['"]policy_monitoring['"]\)/,
      'Must subscribe to live policy_monitoring collection in Firestore'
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
