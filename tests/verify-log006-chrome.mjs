#!/usr/bin/env node
/**
 * LOGOS LOG-006 R2 (F06) — Real Chrome Isolation & Hardening Verification Harness
 * Zero external dependencies (Node built-in http, fetch, WebSocket + Chrome DevTools Protocol).
 * Usage: node tests/verify-log006-chrome.mjs [--chrome "path/to/chrome.exe"] [--root "path/to/app"]
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function argVal(flag, fallback) {
  const idx = process.argv.indexOf(flag);
  return (idx >= 0 && process.argv[idx + 1]) ? process.argv[idx + 1] : fallback;
}

function findChrome() {
  const cli = argVal('--chrome', '');
  if (cli && fs.existsSync(cli)) return cli;
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  ].filter(Boolean);
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error('Không tìm thấy Chrome. Truyền đường dẫn bằng --chrome <path>.');
}

const APP_ROOT = fs.realpathSync(path.resolve(argVal('--root', path.resolve(__dirname, '..'))));
const CHROME_PATH = findChrome();

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png'
};

// Track spawned resources for guaranteed cleanup on timeout/interrupt
const activeProcs = new Set();
const activeServers = new Set();
const activeTempDirs = new Set();

function killProcessSync(proc) {
  if (!proc) return;
  try { proc.kill(); } catch (e) {}
  try { if (!proc.killed) proc.kill('SIGKILL'); } catch (e) {}
  activeProcs.delete(proc);
}

function cleanupAllSync() {
  for (const p of Array.from(activeProcs)) killProcessSync(p);
  for (const s of Array.from(activeServers)) { try { s.close(); } catch (e) {} activeServers.delete(s); }
  for (const d of Array.from(activeTempDirs)) { try { fs.rmSync(d, { recursive: true, force: true }); } catch (e) {} activeTempDirs.delete(d); }
}

process.on('SIGINT', () => { cleanupAllSync(); process.exit(130); });
process.on('SIGTERM', () => { cleanupAllSync(); process.exit(143); });
process.on('exit', cleanupAllSync);

function isInsideRoot(realRoot, targetPath) {
  const rel = path.relative(realRoot, targetPath);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

function startStaticServer(rootDir, opts = {}) {
  const mountPrefix = opts.mountPrefix || '';
  const onRequest = typeof opts.onRequest === 'function' ? opts.onRequest : null;
  const realRoot = fs.realpathSync(rootDir);

  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const rawUrl = String(req.url || '/');
      const rawPath = rawUrl.split('?')[0];
      let urlPath;
      try {
        urlPath = decodeURIComponent(rawPath);
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Bad Request: malformed URI encoding');
        return;
      }
      if (urlPath.includes('\0')) {
        res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Bad Request: invalid path');
        return;
      }
      if (onRequest && onRequest(urlPath, req, res) === true) return;

      let rel = urlPath;
      if (mountPrefix) {
        if (rel !== mountPrefix && !rel.startsWith(mountPrefix + '/')) {
          res.writeHead(404); res.end('Not found'); return;
        }
        rel = rel.slice(mountPrefix.length) || '/';
      }
      if (rel === '/' || rel === '') rel = '/index.html';

      // Normalize leading slashes and enforce lexical + realpath root boundary
      const safeRel = rel.replace(/^\/+/, '');
      const candidate = path.resolve(realRoot, safeRel);
      if (!isInsideRoot(realRoot, candidate)) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Forbidden');
        return;
      }

      fs.realpath(candidate, (rpErr, realFile) => {
        if (rpErr) {
          res.writeHead(404); res.end('Not found'); return;
        }
        if (!isInsideRoot(realRoot, realFile)) {
          res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Forbidden');
          return;
        }
        fs.stat(realFile, (stErr, stat) => {
          if (stErr || !stat.isFile()) {
            res.writeHead(403); res.end('Forbidden'); return;
          }
          fs.readFile(realFile, (err, data) => {
            if (err) { res.writeHead(500); res.end('Read error'); return; }
            res.writeHead(200, { 'Content-Type': MIME[path.extname(realFile).toLowerCase()] || 'application/octet-stream' });
            res.end(data);
          });
        });
      });
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      activeServers.add(server);
      const { port } = server.address();
      resolve({
        server,
        port,
        origin: `http://127.0.0.1:${port}`,
        close: () => { try { server.close(); } catch (e) {} activeServers.delete(server); }
      });
    });
  });
}

async function fetchJson(url, timeoutMs = 10000) {
  const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.id = 0;
    this.pending = new Map();
    this.listeners = new Map();
  }
  connect(timeoutMs = 10000) {
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) { settled = true; reject(new Error(`CDP connect timeout (${timeoutMs}ms)`)); }
      }, timeoutMs);
      this.ws = new WebSocket(this.wsUrl);
      this.ws.addEventListener('open', () => {
        if (!settled) { settled = true; clearTimeout(timer); resolve(); }
      });
      this.ws.addEventListener('error', (e) => {
        if (!settled) { settled = true; clearTimeout(timer); reject(e); }
      });
      this.ws.addEventListener('close', () => {
        for (const [id, entry] of Array.from(this.pending.entries())) {
          clearTimeout(entry.timer);
          this.pending.delete(id);
          entry.rej(new Error('CDP socket closed while awaiting response'));
        }
      });
      this.ws.addEventListener('message', (ev) => {
        const msg = JSON.parse(String(ev.data));
        if (msg.id && this.pending.has(msg.id)) {
          const entry = this.pending.get(msg.id);
          clearTimeout(entry.timer);
          this.pending.delete(msg.id);
          if (msg.error) entry.rej(new Error(msg.error.message || JSON.stringify(msg.error)));
          else entry.res(msg.result);
        } else if (msg.method) {
          for (const fn of (this.listeners.get(msg.method) || [])) fn(msg.params);
        }
      });
    });
  }
  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(fn);
  }
  send(method, params = {}, timeoutMs = 15000) {
    const id = ++this.id;
    return new Promise((res, rej) => {
      const timer = setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          rej(new Error(`CDP command timeout (${timeoutMs}ms): ${method}`));
        }
      }, timeoutMs);
      this.pending.set(id, { res, rej, timer });
      try {
        this.ws.send(JSON.stringify({ id, method, params }));
      } catch (e) {
        clearTimeout(timer);
        this.pending.delete(id);
        rej(e);
      }
    });
  }
  async eval(expression, awaitPromise = true, timeoutMs = 15000) {
    const out = await this.send('Runtime.evaluate', { expression, awaitPromise, returnByValue: true }, timeoutMs);
    if (out.exceptionDetails) throw new Error('JS Exception: ' + JSON.stringify(out.exceptionDetails));
    return out.result ? out.result.value : undefined;
  }
  close() {
    for (const [id, entry] of Array.from(this.pending.entries())) {
      clearTimeout(entry.timer);
      this.pending.delete(id);
    }
    try { this.ws.close(); } catch (e) {}
  }
}

async function launchChrome(userDataDir) {
  const proc = spawn(CHROME_PATH, [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${userDataDir}`,
    '--no-first-run', '--no-default-browser-check', '--disable-background-networking',
    '--disable-sync', '--disable-extensions', 'about:blank'
  ], { stdio: ['ignore', 'pipe', 'pipe'] });
  activeProcs.add(proc);
  let stderrBuf = '';
  const wsUrl = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      killProcessSync(proc);
      reject(new Error('Chrome startup timeout (15000ms): ' + stderrBuf));
    }, 15000);
    proc.stderr.on('data', (c) => {
      stderrBuf += c.toString();
      const m = stderrBuf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) { clearTimeout(timer); resolve(m[1]); }
    });
    proc.on('exit', (code) => {
      clearTimeout(timer);
      activeProcs.delete(proc);
      reject(new Error(`Chrome exit ${code}: ${stderrBuf}`));
    });
  });
  const debugPort = Number(wsUrl.match(/:(\d+)\//)[1]);
  const versionInfo = await fetchJson(`http://127.0.0.1:${debugPort}/json/version`);
  return { proc, debugPort, browserWsUrl: wsUrl, browserVersion: versionInfo.Browser };
}

async function connectFirstPage(debugPort) {
  const deadline = Date.now() + 10000;
  while (Date.now() < deadline) {
    const list = await fetchJson(`http://127.0.0.1:${debugPort}/json/list`);
    const page = list.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
    if (page) {
      const cdp = new CDPClient(page.webSocketDebuggerUrl);
      await cdp.connect();
      await cdp.send('Page.enable');
      await cdp.send('Runtime.enable');
      return { cdp, targetId: page.id };
    }
    await new Promise(r => setTimeout(r, 100));
  }
  throw new Error('No Chrome page target found within timeout');
}

async function navigateAndWait(cdp, url, waitMs = 900) {
  const loaded = new Promise((res) => {
    let settled = false;
    const done = () => { if (!settled) { settled = true; res(); } };
    cdp.on('Page.loadEventFired', done);
    setTimeout(done, 15000);
  });
  await cdp.send('Page.navigate', { url });
  await loaded;
  await new Promise(r => setTimeout(r, waitMs));
}

async function inspectStorage(cdp) {
  return cdp.eval(`(async () => {
    const ls = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); ls[k] = localStorage.getItem(k); }
    const ss = {}; for (let i = 0; i < sessionStorage.length; i++) { const k = sessionStorage.key(i); ss[k] = sessionStorage.getItem(k); }
    const idbList = indexedDB.databases
      ? (await indexedDB.databases()).map(d => ({ name: d.name, version: d.version })).sort((a, b) => String(a.name).localeCompare(String(b.name)))
      : [];
    const readDb = (name) => new Promise((resolve) => {
      const req = indexedDB.open(name);
      req.onerror = () => resolve({ error: String(req.error) });
      req.onupgradeneeded = () => { req.transaction.abort(); };
      req.onsuccess = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('kv')) { db.close(); resolve({ kv: null }); return; }
        const tx = db.transaction('kv', 'readonly');
        const out = {};
        const curReq = tx.objectStore('kv').openCursor();
        curReq.onsuccess = () => {
          const cur = curReq.result;
          if (cur) { out[String(cur.key)] = cur.value; cur.continue(); }
          else { db.close(); resolve({ kv: out }); }
        };
        curReq.onerror = () => { db.close(); resolve({ error: String(curReq.error) }); };
      };
    });
    const dbs = {};
    const names = new Set(['logos_v3_db', ...idbList.map(d => d.name).filter(Boolean)]);
    for (const n of names) dbs[n] = await readDb(n);
    return { href: location.href, origin: location.origin, ls, ss, idbList, dbs };
  })()`);
}

function canonicalize(v) {
  if (v === null || typeof v !== 'object') return v;
  if (Array.isArray(v)) return v.map(canonicalize);
  const out = {};
  for (const k of Object.keys(v).sort()) out[k] = canonicalize(v[k]);
  return out;
}

function summarize(snap) {
  const nonBtLs = {};
  for (const k of Object.keys(snap.ls).sort()) {
    if (!k.startsWith('logos_bt_')) nonBtLs[k] = snap.ls[k];
  }
  const nonBtSs = {};
  for (const k of Object.keys(snap.ss).sort()) {
    if (!k.startsWith('logos_bt_')) nonBtSs[k] = snap.ss[k];
  }
  const kv = snap.dbs?.logos_v3_db?.kv || {};
  let lsState = null;
  try { lsState = snap.ls.logos_v12_state ? JSON.parse(snap.ls.logos_v12_state) : null; } catch (e) {}
  return {
    nonBtLs,
    nonBtSs,
    lsNoteL1: lsState?.lessonInputs?.L1?.note ?? null,
    idbKvAll: canonicalize(kv),
    idbKvKeys: Object.keys(kv).sort(),
    idbMeta: kv['meta:state_rev'] ?? null,
    leftoverBtLs: Object.keys(snap.ls).filter(k => k.startsWith('logos_bt_')),
    leftoverBtSs: Object.keys(snap.ss).filter(k => k.startsWith('logos_bt_')),
    leftoverBtDbs: snap.idbList.filter(d => d.name && d.name.startsWith('logos_bt_'))
  };
}

function compareControlFull(before, after, checkSession = true) {
  const diffs = [];
  const eq = (name, a, b) => {
    if (JSON.stringify(a) !== JSON.stringify(b)) {
      diffs.push(`${name}: before=${JSON.stringify(a)} vs after=${JSON.stringify(b)}`);
    }
  };
  eq('localStorage(non-bt)', before.nonBtLs, after.nonBtLs);
  if (checkSession) eq('sessionStorage(non-bt)', before.nonBtSs, after.nonBtSs);
  eq('IndexedDB(logos_v3_db.kv ALL records)', before.idbKvAll, after.idbKvAll);
  return diffs;
}

async function seedControlProfile(cdp, mode = 'v4') {
  return cdp.eval(`(async () => {
    localStorage.setItem('user_unrelated_pref', 'KEEP_ME_LOG006');
    if (${JSON.stringify(mode)} === 'legacy_ollama') {
      const st = STORE.defaults();
      st._savedAt = 1700000012345;
      st.completed = ['L1'];
      st.lessonInputs.L1 = { initText: 'i', initConf: 60, postText: 'p', postConf: 70, note: 'LOG006_LEGACY_CONTROL_NOTE' };
      localStorage.setItem(STORE.KEY, JSON.stringify(st));
      const db = await STORE.openIDB();
      await new Promise((res, rej) => {
        const tx = db.transaction('kv', 'readwrite');
        tx.objectStore('kv').delete('meta:state_rev');
        tx.objectStore('kv').put(st, 'state');
        tx.objectStore('kv').put({ marker: 'LOG006_BACKUP_MARKER_7731', raw: '{"dummy":true}', savedAt: 1700000000001 }, 'backup:log006_control');
        tx.oncomplete = res; tx.onerror = rej;
      });
      AI_TUTOR.saveConfig('', 'llama3.1', true, 'openai_compat', 'http://localhost:11434/v1/chat/completions', 'high');
      return { seeded: 'legacy_ollama' };
    }
    if (STORE.hydrateFromIDB) await STORE.hydrateFromIDB();
    STORE.state.completed = ['L1'];
    STORE.state.lessonInputs.L1 = {
      initText: 'Dummy init LOG006',
      initConf: 65,
      postText: 'Dummy post LOG006',
      postConf: 70,
      note: 'LOG006_CONTROL_NOTE_MARKER_9481'
    };
    STORE.save();
    if (STORE._commitChain) await STORE._commitChain;
    await STORE.idbPut('backup:log006_control', {
      marker: 'LOG006_BACKUP_MARKER_7731',
      raw: '{"dummy":"backup"}',
      savedAt: 1700000000001
    });
    AI_TUTOR.saveConfig('DUMMY-KEY-LOG006-SESSION', 'gemini-4-neon', true, 'gemini', 'http://localhost:11434/v1/chat/completions', 'high');
    return { seeded: 'v4', knownMeta: STORE._knownMeta };
  })()`);
}

async function waitForSuiteDone(cdp, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const res = await cdp.eval(`(() => ({
      done: /^PASS:|^FAIL:/.test(document.title),
      title: document.title,
      summary: document.getElementById('summary')?.textContent || '',
      log: document.getElementById('log')?.textContent || ''
    }))()`);
    if (res.done) return res;
    await new Promise(r => setTimeout(r, 200));
  }
  throw new Error(`Suite did not finish within ${timeoutMs}ms`);
}

let passCount = 0;
let failCount = 0;
function check(cond, name, details = null) {
  if (cond) { passCount++; console.log(`  ✓ ${name}`); }
  else { failCount++; console.log(`  ✗ ${name}${details ? ' :: ' + JSON.stringify(details) : ''}`); }
}

async function runScenarioHttpServerHardening() {
  console.log('\n• Scenario 0: Kiểm tra ranh giới đường dẫn & URL lỗi mã hóa của HTTP server nội bộ (loopback)');
  const srv = await startStaticServer(APP_ROOT);
  try {
    const badUri = await fetch(`${srv.origin}/%E0%A4%A`, { signal: AbortSignal.timeout(5000) });
    const trav1 = await fetch(`${srv.origin}/..%2fpackage.json`, { signal: AbortSignal.timeout(5000) });
    const trav2 = await fetch(`${srv.origin}/..%2f..%2fWindows%2fwin.ini`, { signal: AbortSignal.timeout(5000) });
    const okRes = await fetch(`${srv.origin}/index.html`, { signal: AbortSignal.timeout(5000) });
    check(srv.origin.startsWith('http://127.0.0.1:'), `Server chỉ nghe trên loopback (${srv.origin})`);
    check(badUri.status === 400, `URL không giải mã được (/%E0%A4%A) trả HTTP 400 hữu hạn (thực tế: ${badUri.status})`);
    check((trav1.status === 403 || trav1.status === 404) && (trav2.status === 403 || trav2.status === 404), `Chặn thoát thư mục gốc bằng realpath boundary (statuses: ${trav1.status}, ${trav2.status})`);
    check(okRes.status === 200, `Server vẫn hoạt động bình thường sau yêu cầu lỗi (index.html HTTP ${okRes.status})`);
  } finally {
    srv.close();
  }
}

async function runScenarioStandard({ label, mountPrefix = '', mode = 'v4', useFileUrl = false }) {
  console.log(`\n• ${label}`);
  const tempProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'logos-log006-ver-'));
  activeTempDirs.add(tempProfile);
  const srv = useFileUrl ? null : await startStaticServer(APP_ROOT, { mountPrefix });
  let chrome, cdp;
  try {
    chrome = await launchChrome(tempProfile);
    ({ cdp } = await connectFirstPage(chrome.debugPort));
    const appUrl = useFileUrl
      ? pathToFileURL(path.join(APP_ROOT, 'index.html')).href
      : `${srv.origin}${mountPrefix}/index.html`;
    const testUrl = useFileUrl
      ? pathToFileURL(path.join(APP_ROOT, 'tests', 'browser-tests.html')).href
      : `${srv.origin}${mountPrefix}/tests/browser-tests.html`;

    await navigateAndWait(cdp, appUrl, 1000);
    await seedControlProfile(cdp, mode);
    await navigateAndWait(cdp, appUrl, 1000);
    const before = summarize(await inspectStorage(cdp));

    await navigateAndWait(cdp, testUrl, 400);
    const suite = await waitForSuiteDone(cdp);
    await new Promise(r => setTimeout(r, 1200));

    await navigateAndWait(cdp, appUrl, 1200);
    const afterReload = summarize(await inspectStorage(cdp));
    const appState = await cdp.eval(`(() => ({
      ro: STORE.isReadOnly(),
      roReason: STORE._readOnlyReason,
      noteL1: STORE.state?.lessonInputs?.L1?.note ?? null,
      aiThinking: AI_TUTOR.getThinkingLevel()
    }))()`);

    const fails = suite.log.split('\n').filter(l => l.includes('✗'));
    const diffs = compareControlFull(before, afterReload, mode !== 'legacy_ollama');

    check(/^PASS:/.test(suite.title) && fails.length === 0, `${label}: suite PASS (${suite.summary})`, fails.length ? fails : null);
    check(diffs.length === 0, `${label}: toàn bộ localStorage, sessionStorage và mọi bản ghi IDB đối chứng nguyên vẹn 100% sau reload`, diffs.length ? diffs : null);
    check(
      afterReload.leftoverBtLs.length === 0 && afterReload.leftoverBtSs.length === 0 && afterReload.leftoverBtDbs.length === 0,
      `${label}: dọn sạch 100% dữ liệu tạm của lượt test (0 key/DB logos_bt_* còn sót)`,
      { ls: afterReload.leftoverBtLs, ss: afterReload.leftoverBtSs, dbs: afterReload.leftoverBtDbs }
    );
    check(!appState.ro && appState.noteL1 === before.lsNoteL1 && appState.aiThinking === 'high', `${label}: app mở lại không Read-Only, giữ nguyên note & AI thinking=high`, appState);

    return { browserVersion: chrome.browserVersion, suiteTitle: suite.title };
  } finally {
    if (cdp) cdp.close();
    if (chrome) killProcessSync(chrome.proc);
    if (srv) srv.close();
    await new Promise(r => setTimeout(r, 350));
    try { fs.rmSync(tempProfile, { recursive: true, force: true }); activeTempDirs.delete(tempProfile); } catch (e) {}
  }
}

async function runScenarioIsolationFailure({ label, faultMode }) {
  console.log(`\n• ${label}`);
  const tempProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'logos-log006-fault-'));
  activeTempDirs.add(tempProfile);
  let helper404Hits = 0;
  const srv = await startStaticServer(APP_ROOT, {
    onRequest: faultMode === 'helper_404'
      ? (urlPath, req, res) => {
          if (urlPath === '/tests/helpers/browser-test-isolation.js') {
            helper404Hits++;
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('Simulated 404 for browser-test-isolation.js');
            return true;
          }
          return false;
        }
      : null
  });
  let chrome, browserCdp, appCdp, testCdp;
  try {
    chrome = await launchChrome(tempProfile);
    browserCdp = new CDPClient(chrome.browserWsUrl);
    await browserCdp.connect();

    ({ cdp: appCdp } = await connectFirstPage(chrome.debugPort));
    const appUrl = `${srv.origin}/index.html`;
    const testUrl = `${srv.origin}/tests/browser-tests.html`;

    // Seed full dummy control profile on same origin
    await navigateAndWait(appCdp, appUrl, 1000);
    await seedControlProfile(appCdp, 'v4');
    await navigateAndWait(appCdp, appUrl, 1000);
    const before = summarize(await inspectStorage(appCdp));

    // Open test tab and instrument BEFORE any script executes
    const created = await browserCdp.send('Target.createTarget', { url: 'about:blank' });
    const testTargetId = created.targetId;
    const list = await fetchJson(`http://127.0.0.1:${chrome.debugPort}/json/list`);
    const testTarget = list.find(t => t.id === testTargetId);
    testCdp = new CDPClient(testTarget.webSocketDebuggerUrl);
    await testCdp.connect();
    await testCdp.send('Page.enable');
    await testCdp.send('Runtime.enable');

    const freezeIdbOpen = faultMode === 'helper_init_error';
    await testCdp.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `(() => {
        const obs = { idbOpens: [], idbDeletes: [], storageWrites: [], domContentLoadedFired: false };
        window.__LOG006_FAULT_OBS__ = obs;
        document.addEventListener('DOMContentLoaded', () => { obs.domContentLoadedFired = true; });

        const origSet = Storage.prototype.setItem;
        const origRem = Storage.prototype.removeItem;
        const origClr = Storage.prototype.clear;
        Storage.prototype.setItem = function(k, v) { obs.storageWrites.push({ op: 'setItem', key: String(k) }); return origSet.call(this, k, v); };
        Storage.prototype.removeItem = function(k) { obs.storageWrites.push({ op: 'removeItem', key: String(k) }); return origRem.call(this, k); };
        Storage.prototype.clear = function() { obs.storageWrites.push({ op: 'clear' }); return origClr.call(this); };

        const origOpen = IDBFactory.prototype.open;
        const origDel = IDBFactory.prototype.deleteDatabase;
        const wrappedOpen = function(name, ver) { obs.idbOpens.push(String(name)); return arguments.length >= 2 ? origOpen.call(this, name, ver) : origOpen.call(this, name); };
        const wrappedDel = function(name) { obs.idbDeletes.push(String(name)); return origDel.call(this, name); };

        if (${JSON.stringify(freezeIdbOpen)}) {
          Object.defineProperty(IDBFactory.prototype, 'open', { value: wrappedOpen, writable: false, configurable: false });
          Object.defineProperty(IDBFactory.prototype, 'deleteDatabase', { value: wrappedDel, writable: false, configurable: false });
        } else {
          IDBFactory.prototype.open = wrappedOpen;
          IDBFactory.prototype.deleteDatabase = wrappedDel;
        }
      })();`
    });

    await navigateAndWait(testCdp, testUrl, 1200);
    const report = await testCdp.eval(`(() => ({
      title: document.title,
      summary: document.getElementById('summary')?.textContent || '',
      hasBtIso: !!window.__LOGOS_BT_ISOLATION__,
      btIsoReady: window.__LOGOS_BT_ISOLATION__ ? !!window.__LOGOS_BT_ISOLATION__.ready : null,
      btIsoInitError: window.__LOGOS_BT_ISOLATION__ ? window.__LOGOS_BT_ISOLATION__.initError : null,
      obs: window.__LOG006_FAULT_OBS__
    }))()`);

    testCdp.close();
    testCdp = null;
    await browserCdp.send('Target.closeTarget', { targetId: testTargetId });

    // Reload app tab and verify control snapshot is 100% untouched
    await navigateAndWait(appCdp, appUrl, 1000);
    const after = summarize(await inspectStorage(appCdp));
    const diffs = compareControlFull(before, after, true);

    if (faultMode === 'helper_404') {
      check(helper404Hits >= 1, `${label}: server đã trả 404 cho browser-test-isolation.js (hits=${helper404Hits})`);
    } else {
      check(report.hasBtIso && report.btIsoReady === false && !!report.btIsoInitError, `${label}: helper ghi nhận lỗi khởi tạo (initError="${report.btIsoInitError}")`, report);
    }
    check(report.title === 'FAIL:ISOLATION' && report.obs.domContentLoadedFired === true, `${label}: báo FAIL:ISOLATION sau khi DOMContentLoaded chạy xong (title="${report.title}")`, report);
    check(report.obs.idbOpens.length === 0 && report.obs.idbDeletes.length === 0, `${label}: 0 lần gọi indexedDB.open / deleteDatabase (opens=${JSON.stringify(report.obs.idbOpens)}, deletes=${JSON.stringify(report.obs.idbDeletes)})`, report.obs);
    check(report.obs.storageWrites.length === 0, `${label}: 0 thao tác ghi/xóa kho chính (writes=${JSON.stringify(report.obs.storageWrites)})`, report.obs);
    check(diffs.length === 0, `${label}: toàn bộ snapshot đối chứng (IDB kv, localStorage, sessionStorage) nguyên vẹn 100%`, diffs.length ? diffs : null);
  } finally {
    if (testCdp) testCdp.close();
    if (appCdp) appCdp.close();
    if (browserCdp) browserCdp.close();
    if (chrome) killProcessSync(chrome.proc);
    srv.close();
    await new Promise(r => setTimeout(r, 350));
    try { fs.rmSync(tempProfile, { recursive: true, force: true }); activeTempDirs.delete(tempProfile); } catch (e) {}
  }
}

async function runScenarioEarlyCloseActiveStateTx() {
  console.log('\n• Scenario 4: Đóng tab đột ngột khi transaction ghi state trong DB cô lập đang hoạt động (chưa complete/abort)');
  const tempProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'logos-log006-close-'));
  activeTempDirs.add(tempProfile);
  const srv = await startStaticServer(APP_ROOT);
  let chrome, browserCdp, appCdp, testCdp;
  try {
    chrome = await launchChrome(tempProfile);
    browserCdp = new CDPClient(chrome.browserWsUrl);
    await browserCdp.connect();

    ({ cdp: appCdp } = await connectFirstPage(chrome.debugPort));
    const appUrl = `${srv.origin}/index.html`;
    const testUrl = `${srv.origin}/tests/browser-tests.html`;

    await navigateAndWait(appCdp, appUrl, 1000);
    await seedControlProfile(appCdp, 'v4');
    await navigateAndWait(appCdp, appUrl, 1000);
    const before = summarize(await inspectStorage(appCdp));

    const created = await browserCdp.send('Target.createTarget', { url: 'about:blank' });
    const testTargetId = created.targetId;
    const list = await fetchJson(`http://127.0.0.1:${chrome.debugPort}/json/list`);
    const testTarget = list.find(t => t.id === testTargetId);
    testCdp = new CDPClient(testTarget.webSocketDebuggerUrl);
    await testCdp.connect();
    await testCdp.send('Page.enable');
    await testCdp.send('Runtime.enable');

    // Instrument isolated DB readwrite transaction putting 'state', keeping it genuinely open briefly so close fires mid-tx
    await testCdp.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `(() => {
        let txSeq = 0;
        const txMetaMap = new WeakMap();
        window.__LOG006_ACTIVE_STATE_TX__ = null;

        const origTx = IDBDatabase.prototype.transaction;
        IDBDatabase.prototype.transaction = function(storeNames, mode, options) {
          const tx = arguments.length >= 3
            ? origTx.call(this, storeNames, mode, options)
            : arguments.length >= 2
              ? origTx.call(this, storeNames, mode)
              : origTx.call(this, storeNames);
          const dbName = String(this.name || '');
          const txMode = String(mode || 'readonly');
          if (/^logos_bt_.*_db$/.test(dbName) && txMode === 'readwrite') {
            const rec = { id: ++txSeq, dbName, mode: txMode, wroteState: false, completed: false, aborted: false, errored: false, holdCount: 0 };
            txMetaMap.set(tx, rec);
            tx.addEventListener('complete', () => { rec.completed = true; });
            tx.addEventListener('abort', () => { rec.aborted = true; });
            tx.addEventListener('error', () => { rec.errored = true; });
          }
          return tx;
        };

        const origPut = IDBObjectStore.prototype.put;
        IDBObjectStore.prototype.put = function(value, key) {
          const req = arguments.length >= 2 ? origPut.call(this, value, key) : origPut.call(this, value);
          const rec = this.transaction ? txMetaMap.get(this.transaction) : null;
          if (rec && String(key) === 'state' && !window.__LOG006_ACTIVE_STATE_TX__) {
            rec.wroteState = true;
            window.__LOG006_ACTIVE_STATE_TX__ = rec;
            // Keep this real readwrite transaction genuinely active/uncommitted for up to 2000ms
            // via chained in-transaction reads so the harness can deterministically close the tab mid-transaction.
            const store = this;
            const holdUntil = Date.now() + 2000;
            const keepAlive = () => {
              if (rec.completed || rec.aborted || rec.errored || Date.now() >= holdUntil) return;
              rec.holdCount++;
              try {
                const r = store.get('meta:state_rev');
                r.onsuccess = keepAlive;
              } catch (e) {}
            };
            req.addEventListener('success', keepAlive);
          }
          return req;
        };
      })();`
    });

    await testCdp.send('Page.navigate', { url: testUrl });

    // Strictly wait for an active, uncommitted/unaborted readwrite state-write transaction on the isolated DB
    let capturedTx = null;
    const deadline = Date.now() + 12000;
    while (Date.now() < deadline) {
      try {
        const snap = await testCdp.eval(`(() => {
          const t = window.__LOG006_ACTIVE_STATE_TX__;
          const iso = window.__LOGOS_BT_ISOLATION__;
          return t ? {
            id: t.id,
            dbName: t.dbName,
            isolatedIdbName: iso ? iso.isolatedIdbName : null,
            mode: t.mode,
            wroteState: t.wroteState,
            completed: t.completed,
            aborted: t.aborted,
            errored: t.errored,
            holdCount: t.holdCount
          } : null;
        })()`, false, 3000);
        if (snap && snap.wroteState && !snap.completed && !snap.aborted && !snap.errored && snap.dbName === snap.isolatedIdbName) {
          capturedTx = snap;
          break;
        }
      } catch (e) {}
      await new Promise(r => setTimeout(r, 20));
    }

    // Re-confirm transaction is STILL active immediately prior to Target.closeTarget
    let stillActiveAtClose = false;
    if (capturedTx) {
      try {
        const rightBeforeClose = await testCdp.eval(`(() => {
          const t = window.__LOG006_ACTIVE_STATE_TX__;
          return t ? { completed: t.completed, aborted: t.aborted, errored: t.errored, holdCount: t.holdCount } : null;
        })()`, false, 3000);
        stillActiveAtClose = !!(rightBeforeClose && !rightBeforeClose.completed && !rightBeforeClose.aborted && !rightBeforeClose.errored);
        if (rightBeforeClose) capturedTx.holdCountAtClose = rightBeforeClose.holdCount;
      } catch (e) {}
    }

    testCdp.close();
    testCdp = null;
    await browserCdp.send('Target.closeTarget', { targetId: testTargetId });
    await new Promise(r => setTimeout(r, 1200));

    // Reload app tab and compare full control profile (all IDB kv records + localStorage + sessionStorage)
    await navigateAndWait(appCdp, appUrl, 1200);
    const afterEarlyClose = summarize(await inspectStorage(appCdp));
    const appState = await appCdp.eval(`(() => ({
      ro: STORE.isReadOnly(),
      roReason: STORE._readOnlyReason,
      noteL1: STORE.state?.lessonInputs?.L1?.note ?? null,
      aiThinking: AI_TUTOR.getThinkingLevel(),
      aiKey: AI_TUTOR.getApiKey()
    }))()`);

    const diffs = compareControlFull(before, afterEarlyClose, true);
    check(
      !!(capturedTx && stillActiveAtClose),
      `Bắt được transaction readwrite ghi 'state' trên DB cô lập đang mở (chưa complete/abort) đúng lúc đóng tab (${capturedTx ? `db=${capturedTx.dbName}, txId=${capturedTx.id}, holdCount=${capturedTx.holdCountAtClose}` : 'KHÔNG BẮT ĐƯỢC'})`,
      capturedTx
    );
    check(diffs.length === 0, 'Sau khi đóng tab giữa transaction ghi state & mở lại app, toàn bộ bản ghi IDB đối chứng, localStorage và sessionStorage nguyên vẹn 100%', diffs.length ? diffs : null);
    check(!appState.ro && appState.noteL1 === before.lsNoteL1 && appState.aiThinking === 'high' && appState.aiKey === 'DUMMY-KEY-LOG006-SESSION', 'App mở lại bình thường, không Read-Only', appState);
  } finally {
    if (testCdp) testCdp.close();
    if (appCdp) appCdp.close();
    if (browserCdp) browserCdp.close();
    if (chrome) killProcessSync(chrome.proc);
    srv.close();
    await new Promise(r => setTimeout(r, 350));
    try { fs.rmSync(tempProfile, { recursive: true, force: true }); activeTempDirs.delete(tempProfile); } catch (e) {}
  }
}

async function main() {
  console.log('=== LOGOS LOG-006 R2 (F06) — REAL CHROME ISOLATION & HARDENING VERIFICATION ===');
  console.log(`Node: ${process.version} | App Root: ${APP_ROOT} | Chrome: ${CHROME_PATH}`);

  await runScenarioHttpServerHardening();
  const s1 = await runScenarioStandard({ label: 'Scenario 1: HTTP Root Origin (v4 control profile + full run + reload)', mode: 'v4' });
  await runScenarioIsolationFailure({ label: 'Scenario 2: Helper 404 (HTTP, cùng origin có hồ sơ đối chứng)', faultMode: 'helper_404' });
  await runScenarioIsolationFailure({ label: 'Scenario 3: Helper khởi tạo lỗi (HTTP, IDBFactory.prototype.open bị khóa)', faultMode: 'helper_init_error' });
  await runScenarioEarlyCloseActiveStateTx();
  await runScenarioStandard({ label: 'Scenario 5: HTTP Subpath Origin (/logos-subpath/ — GitHub Pages style)', mountPrefix: '/logos-subpath', mode: 'v4' });
  await runScenarioStandard({ label: 'Scenario 6: Direct file:// Launch (file:///.../tests/browser-tests.html)', useFileUrl: true, mode: 'v4' });
  await runScenarioStandard({ label: 'Scenario 7: Legacy Control Profile (no meta:state_rev + Ollama AI without API key)', mode: 'legacy_ollama' });

  console.log(`\n=== KẾT QUẢ LOG-006 R2 CHROME (${s1.browserVersion}): ${passCount} đạt, ${failCount} lỗi ===`);
  process.exit(failCount ? 1 : 0);
}

main().catch((err) => {
  console.error(err);
  cleanupAllSync();
  process.exit(1);
});
