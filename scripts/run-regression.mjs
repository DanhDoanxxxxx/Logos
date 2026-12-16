#!/usr/bin/env node
/**
 * LOGOS Zero-Dependency Regression Runner (10 suites)
 * Usage: npm run test:regression  (or: node scripts/run-regression.mjs)
 *
 * Runs verify-release, core run-tests, and all 8 Gate suites sequentially.
 * Exits with code 1 if ANY suite fails or cannot be executed.
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const SUITES = [
  'scripts/verify-release.mjs',
  'tests/run-tests.js',
  'tests/gate4-r1-r4.js',
  'tests/gate4-p1-01.js',
  'tests/gate5-integration.js',
  'tests/gate6-log001.js',
  'tests/gate7-f03-brier.js',
  'tests/gate8-f04-competency.js',
  'tests/gate9-f05-brier-bank.js',
  'tests/gate10-first10.js'
];

const results = [];
let failedCount = 0;

console.log(`=== LOGOS Regression Suite (${SUITES.length} suites · Node ${process.version}) ===`);

for (let i = 0; i < SUITES.length; i++) {
  const rel = SUITES[i];
  const abs = path.resolve(rootDir, rel);
  console.log(`\n[${i + 1}/${SUITES.length}] Running ${rel} ...`);
  const t0 = Date.now();
  const res = spawnSync(process.execPath, [abs], {
    cwd: rootDir,
    stdio: 'inherit'
  });
  const ms = Date.now() - t0;
  const code = res.error ? 1 : (typeof res.status === 'number' ? res.status : 1);
  if (res.error) {
    console.error(`ERROR spawning ${rel}:`, res.error.message);
  }
  const ok = code === 0;
  if (!ok) failedCount++;
  results.push({ rel, ok, code, ms });
}

console.log('\n=== LOGOS Regression Summary ===');
for (const r of results) {
  console.log(`  ${r.ok ? 'PASS' : 'FAIL'} [${r.code}] ${r.rel} (${r.ms} ms)`);
}
const passedCount = results.length - failedCount;
console.log(`Total: ${passedCount}/${results.length} suites passed, ${failedCount} failed.`);

if (failedCount > 0) {
  process.exit(1);
}
