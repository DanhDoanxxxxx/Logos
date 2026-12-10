#!/usr/bin/env node
/**
 * LOGOS Release & Architecture Gate Verifier (Zero dependencies)
 * Usage: node scripts/verify-release.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

let pass = 0;
let fail = 0;
const check = (cond, msg) => {
  if (cond) {
    pass++;
  } else {
    fail++;
    console.error('  ✗ ' + msg);
  }
};

const pkg = JSON.parse(read('package.json'));
const ver = pkg.version;
const indexHtml = read('index.html');
const swJs = read('sw.js');
const manifest = JSON.parse(read('manifest.webmanifest'));
const readme = read('README.md');
const coreFiles = fs.readdirSync(path.join(root, 'js/core')).filter((f) => f.endsWith('.js')).sort();
const uiFiles = fs.readdirSync(path.join(root, 'js/ui')).filter((f) => f.endsWith('.js')).sort();
const dataFiles = fs.readdirSync(path.join(root, 'js/data')).filter((f) => f.endsWith('.js')).sort();
const allCoreJs = coreFiles.map((f) => read(`js/core/${f}`)).join('\n');
const allUiJs = uiFiles.map((f) => read(`js/ui/${f}`)).join('\n');
const browserTestsHtml = read('tests/browser-tests.html');

// Gate 1: Version sync
check(indexHtml.includes(`LOGOS v${ver}`), `index.html synchronized to v${ver}`);
check(swJs.includes(`logos-v${ver}-static`) && swJs.includes(`logos-v${ver}-fonts`), `sw.js caches synchronized to v${ver}`);
check(allCoreJs.includes(`logos-v${ver}-backup-`), `js/core/* backup filename synchronized to v${ver}`);
check(allUiJs.includes(`logos-v${ver}-encrypted-`) && allUiJs.includes(`LOGOS v${ver}`), `js/ui/* synchronized to v${ver}`);
check(readme.includes(`# LOGOS v${ver}`), `README.md title synchronized to v${ver}`);
check(browserTestsHtml.includes(`LOGOS v${ver}`), `tests/browser-tests.html synchronized to v${ver}`);

// Gate 2: Every local script & stylesheet in index.html exists, uses defer, and is cached in sw.js CORE_ASSETS
const localScriptTags = Array.from(indexHtml.matchAll(/<script\s+[^>]*src="([^"]+)"[^>]*>/g));
const localScripts = localScriptTags.map((m) => m[1]);
const localStyles = Array.from(indexHtml.matchAll(/<link[^>]+href="((?!https?:)[^"]+)"/g)).map((m) => m[1]);
for (const tag of localScriptTags) {
  check(/\bdefer\b/.test(tag[0]), `Script uses defer attribute: ${tag[1]}`);
}
for (const asset of [...localScripts, ...localStyles]) {
  check(fs.existsSync(path.join(root, asset)), `Asset exists on disk: ${asset}`);
  check(swJs.includes(`'./${asset}'`), `sw.js CORE_ASSETS caches: ./${asset}`);
}
const allDiskJs = [
  ...dataFiles.map((f) => `js/data/${f}`),
  ...coreFiles.map((f) => `js/core/${f}`),
  ...uiFiles.map((f) => `js/ui/${f}`)
];
for (const jsRel of allDiskJs) {
  check(localScripts.includes(jsRel), `Disk module loaded in index.html: ${jsRel}`);
}

// Gate 3: Strict CSP (no unsafe-inline & no https://* connect-src wildcard)
check(!indexHtml.includes('unsafe-inline'), 'CSP does not contain unsafe-inline');
check(indexHtml.includes("style-src 'self' https://fonts.googleapis.com"), 'CSP enforces strict style-src');
check(indexHtml.includes("worker-src 'self'") && indexHtml.includes("manifest-src 'self'"), 'CSP declares worker-src and manifest-src');
check(!indexHtml.includes('https://*'), 'CSP connect-src does not contain arbitrary https://* wildcard');

// Gate 4: Zero inline style= and zero .style. mutations in index.html & js/ (including js/data)
const codeSources = [
  ['index.html', indexHtml],
  ...coreFiles.map((f) => [`js/core/${f}`, read(`js/core/${f}`)]),
  ...uiFiles.map((f) => [`js/ui/${f}`, read(`js/ui/${f}`)]),
  ...dataFiles.map((f) => [`js/data/${f}`, read(`js/data/${f}`)])
];
for (const [name, src] of codeSources) {
  check(!/style\s*=\s*["']/.test(src), `Zero inline style= in ${name}`);
  if (name.endsWith('.js')) {
    check(!/\.style\./.test(src), `Zero .style. mutation in ${name}`);
    check(!/setAttribute\s*\(\s*["']style["']/.test(src), `Zero setAttribute('style') in ${name}`);
    check(!/\bcssText\b/.test(src), `Zero cssText mutation in ${name}`);
  }
}

// Gate 5: Zero unassociated <label> in js/ui/
for (const f of uiFiles) {
  const src = read(`js/ui/${f}`);
  const unassoc = (src.match(/<label\b(?![^>]*\bfor=)(?![^>]*check-row)[^>]*>/g) || []).length;
  check(unassoc === 0, `All <label> associated with controls in js/ui/${f} (missing: ${unassoc})`);
}

// Gate 6: Unidirectional architecture — zero UI references inside js/core/
for (const f of coreFiles) {
  const src = read(`js/core/${f}`);
  check(!/\bUI\b/.test(src), `Unidirectional layering: js/core/${f} has zero references to UI`);
}

// Gate 7: Manifest icons split 'any' & 'maskable' and files exist
check(manifest.icons.every((ic) => ic.purpose !== 'any maskable'), 'manifest.webmanifest separates any and maskable purposes');
for (const ic of manifest.icons) {
  check(fs.existsSync(path.join(root, ic.src)), `Manifest icon exists: ${ic.src}`);
}

// Gate 8: Zero dead symbols & Release Governance Docs
const allAppJs = codeSources.filter(([n]) => n.endsWith('.js') && !n.startsWith('js/data/')).map(([, s]) => s).join('\n');
check(!/\b(labAiReply|customLabAiReply|layerCount)\b/.test(allAppJs), 'Zero known dead symbols in js/');
check(fs.existsSync(path.join(root, 'CHANGELOG.md')), 'CHANGELOG.md exists at project root');
check(fs.existsSync(path.join(root, 'docs/audits/PRIVACY_DATA_TRANSPARENCY.md')), 'docs/audits/PRIVACY_DATA_TRANSPARENCY.md exists');
check(fs.existsSync(path.join(root, 'docs/audits/RELEASE_CHECKLIST.md')), 'docs/audits/RELEASE_CHECKLIST.md exists');

console.log(`LOGOS v${ver} Release Gate: ${pass} passed, ${fail} failed.`);
process.exit(fail ? 1 : 0);
