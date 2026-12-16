'use strict';
/**
 * LOGOS LOG-007 (F07) — Real Chrome Backup Round-Trip & Safety Verification
 * Tests real UI export/import (plain JSON & AES-GCM encrypted modal), 9.999/10.000/10.003 chars
 * (Vietnamese + newlines + tails), 499/500/501 list items, 5 MB threshold (plain & encrypted),
 * legacy backup, recovery bundle, future schema, wrong password, corrupt JSON, commit failure & mirror failure.
 */
import http from 'http';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { spawn, execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const APP_ROOT = path.resolve(__dirname, '..');
const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  process.env.CHROME_PATH
].filter(Boolean);
const CHROME_PATH = CHROME_CANDIDATES.find(p => fs.existsSync(p));
if (!CHROME_PATH) { console.error('Chrome not found'); process.exit(2); }

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json; charset=utf-8'
};

const activeProcs = new Set();
const activeTempDirs = new Set();
function killProc(proc) {
  if (!proc || proc.killed || proc.exitCode !== null) return;
  try {
    if (process.platform === 'win32') {
      execFileSync('taskkill', ['/PID', String(proc.pid), '/T', '/F'], { stdio: 'ignore' });
    } else { proc.kill('SIGKILL'); }
  } catch (e) { try { proc.kill(); } catch (_) {} }
  activeProcs.delete(proc);
}
function cleanupAll() {
  for (const p of Array.from(activeProcs)) killProc(p);
  for (const d of Array.from(activeTempDirs)) {
    try { fs.rmSync(d, { recursive: true, force: true }); activeTempDirs.delete(d); } catch (e) {}
  }
}
process.on('SIGINT', () => { cleanupAll(); process.exit(130); });
process.on('SIGTERM', () => { cleanupAll(); process.exit(143); });
process.on('exit', cleanupAll);

function startServer(rootDir) {
  const realRoot = fs.realpathSync(rootDir);
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let decodedPath;
      try { decodedPath = decodeURIComponent((req.url || '/').split('?')[0]); }
      catch (e) { res.writeHead(400); res.end('Bad Request'); return; }
      const rel = decodedPath.replace(/^\/+/, '') || 'index.html';
      const candidate = path.resolve(realRoot, rel);
      let realTarget;
      try { realTarget = fs.realpathSync(candidate); }
      catch (e) { res.writeHead(404); res.end('Not Found'); return; }
      const r = path.relative(realRoot, realTarget);
      if (r.startsWith('..') || path.isAbsolute(r) || !fs.statSync(realTarget).isFile()) {
        res.writeHead(403); res.end('Forbidden'); return;
      }
      const ext = path.extname(realTarget).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(realTarget).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, origin: `http://127.0.0.1:${port}`, close: () => server.close() });
    });
  });
}

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let buf = '';
      res.on('data', c => buf += c);
      res.on('end', () => { try { resolve(JSON.parse(buf)); } catch (e) { reject(e); } });
    }).on('error', reject);
  });
}

class CDP {
  constructor(wsUrl) { this.wsUrl = wsUrl; this.id = 0; this.pending = new Map(); this.listeners = new Map(); }
  connect() {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(this.wsUrl);
      this.ws = ws;
      const t = setTimeout(() => reject(new Error('CDP connect timeout')), 10000);
      ws.addEventListener('open', () => { clearTimeout(t); resolve(); });
      ws.addEventListener('error', (e) => { clearTimeout(t); reject(e); });
      ws.addEventListener('message', (ev) => {
        const msg = JSON.parse(String(ev.data));
        if (msg.id && this.pending.has(msg.id)) {
          const p = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          clearTimeout(p.timer);
          if (msg.error) p.rej(new Error(msg.error.message || JSON.stringify(msg.error)));
          else p.res(msg.result);
        } else if (msg.method && this.listeners.has(msg.method)) {
          for (const fn of this.listeners.get(msg.method)) fn(msg.params);
        }
      });
    });
  }
  on(method, fn) { if (!this.listeners.has(method)) this.listeners.set(method, []); this.listeners.get(method).push(fn); }
  send(method, params = {}, timeoutMs = 20000) {
    return new Promise((res, rej) => {
      const id = ++this.id;
      const timer = setTimeout(() => { this.pending.delete(id); rej(new Error(`CDP timeout: ${method}`)); }, timeoutMs);
      this.pending.set(id, { res, rej, timer });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expr, awaitPromise = true, timeoutMs = 20000) {
    const out = await this.send('Runtime.evaluate', { expression: expr, awaitPromise, returnByValue: true }, timeoutMs);
    if (out.exceptionDetails) throw new Error('JS Exception: ' + JSON.stringify(out.exceptionDetails));
    return out.result ? out.result.value : undefined;
  }
  close() {
    for (const [id, p] of Array.from(this.pending.entries())) { clearTimeout(p.timer); this.pending.delete(id); }
    try { this.ws.close(); } catch (e) {}
  }
}

async function launchChrome(profileDir) {
  const proc = spawn(CHROME_PATH, [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profileDir}`,
    '--no-first-run', '--no-default-browser-check', '--disable-background-networking',
    '--disable-sync', '--disable-extensions', 'about:blank'
  ], { stdio: ['ignore', 'pipe', 'pipe'] });
  activeProcs.add(proc);
  let stderr = '';
  const wsUrl = await new Promise((resolve, reject) => {
    const t = setTimeout(() => { killProc(proc); reject(new Error('Chrome startup timeout')); }, 15000);
    proc.stderr.on('data', c => {
      stderr += c.toString();
      const m = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) { clearTimeout(t); resolve(m[1]); }
    });
    proc.on('exit', code => { clearTimeout(t); activeProcs.delete(proc); reject(new Error(`Chrome exit ${code}: ${stderr}`)); });
  });
  const port = Number(wsUrl.match(/:(\d+)\//)[1]);
  const ver = await fetchJson(`http://127.0.0.1:${port}/json/version`);
  return { proc, port, browserWsUrl: wsUrl, browserVersion: ver.Browser };
}

async function connectTarget(port, targetId = null) {
  const deadline = Date.now() + 10000;
  while (Date.now() < deadline) {
    const list = await fetchJson(`http://127.0.0.1:${port}/json/list`);
    const page = targetId
      ? list.find(t => t.id === targetId && t.webSocketDebuggerUrl)
      : list.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
    if (page) {
      const cdp = new CDP(page.webSocketDebuggerUrl);
      await cdp.connect();
      await cdp.send('Page.enable');
      await cdp.send('Runtime.enable');
      await cdp.send('DOM.enable');
      return { cdp, targetId: page.id };
    }
    await new Promise(r => setTimeout(r, 100));
  }
  throw new Error('Target not found');
}

async function navFull(cdp, url, waitMs = 900) {
  const loaded = new Promise(r => {
    let done = false;
    const f = () => { if (!done) { done = true; r(); } };
    cdp.on('Page.loadEventFired', f);
    setTimeout(f, 15000);
  });
  await cdp.send('Page.navigate', { url });
  await loaded;
  await new Promise(r => setTimeout(r, waitMs));
}

async function reloadPage(cdp, waitMs = 900) {
  const loaded = new Promise(r => {
    let done = false;
    const f = () => { if (!done) { done = true; r(); } };
    cdp.on('Page.loadEventFired', f);
    setTimeout(f, 15000);
  });
  await cdp.send('Page.reload', {});
  await loaded;
  await new Promise(r => setTimeout(r, waitMs));
}

async function uploadToImportInput(cdp, filePath) {
  const doc = await cdp.send('DOM.getDocument', { depth: -1 });
  const q = await cdp.send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '#import-json-input' });
  if (!q.nodeId) throw new Error('#import-json-input not found');
  await cdp.send('DOM.setFileInputFiles', { nodeId: q.nodeId, files: [filePath] });
}

async function waitForDownload(dir, prevSet, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const files = fs.readdirSync(dir).filter(f => f.endsWith('.json') && !f.endsWith('.crdownload') && !prevSet.has(f));
    if (files.length > 0) {
      const full = path.join(dir, files[0]);
      if (fs.statSync(full).size > 0) return full;
    }
    await new Promise(r => setTimeout(r, 150));
  }
  throw new Error('Download timeout in ' + dir);
}

let pass = 0, fail = 0;
function check(cond, msg, detail = null) {
  if (cond) { pass++; console.log(`  ✓ ${msg}`); }
  else { fail++; console.error(`  ✗ ${msg}${detail ? ' :: ' + JSON.stringify(detail) : ''}`); }
}

async function withEnv(fn) {
  const tempProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'logos-log007-'));
  const dlDir = fs.mkdtempSync(path.join(os.tmpdir(), 'logos-log007-dl-'));
  activeTempDirs.add(tempProfile);
  activeTempDirs.add(dlDir);
  const srv = await startServer(APP_ROOT);
  let chrome;
  try {
    chrome = await launchChrome(tempProfile);
    return await fn({ chrome, origin: srv.origin, dlDir });
  } finally {
    if (chrome) killProc(chrome.proc);
    srv.close();
    await new Promise(r => setTimeout(r, 350));
    try { fs.rmSync(tempProfile, { recursive: true, force: true }); activeTempDirs.delete(tempProfile); } catch (e) {}
    try { fs.rmSync(dlDir, { recursive: true, force: true }); activeTempDirs.delete(dlDir); } catch (e) {}
  }
}

async function main() {
  console.log('=== LOGOS LOG-007 (F07) — REAL CHROME BACKUP ROUND-TRIP & SAFETY VERIFICATION ===');
  console.log(`Node: ${process.version} | App Root: ${APP_ROOT} | Chrome: ${CHROME_PATH}`);
  let browserVer = '';

  // Scenario 1: Plain JSON export -> real UI import -> reload (9.999 / 10.000 / 10.003 Vietnamese+newlines+tail & 499/500/501 journal items)
  console.log('\n• Scenario 1: JSON thường (xuất thật -> nhập qua UI -> reload) với 9.999 / 10.000 / 10.003 ký tự tiếng Việt & 499 / 500 / 501 mục');
  await withEnv(async ({ chrome, origin, dlDir }) => {
    browserVer = chrome.browserVersion;
    const { cdp } = await connectTarget(chrome.port);
    await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: dlDir });
    try {
      const textCases = [
        { label: '9999', len: 9999, listCount: 499, tail: '\nĐUÔI_9999' },
        { label: '10000', len: 10000, listCount: 500, tail: '\nĐUÔI_10000' },
        { label: '10003', len: 10003, listCount: 501, tail: '\nĐUÔI_10003_END' }
      ];
      for (const tc of textCases) {
        const expectedText = 'ă'.repeat(tc.len - tc.tail.length) + tc.tail;
        await cdp.eval(`(async () => { localStorage.clear(); await STORE.clearIDB(); })()`).catch(() => {});
        await navFull(cdp, 'about:blank', 100);
        await navFull(cdp, `${origin}/index.html#/journal/backup`, 900);

        // Seed state with exact text + listCount journal entries and commit to IDB
        await cdp.eval(`(async () => {
          STORE.state.lessonInputs.L1 = { initText: 'INIT_' + ${JSON.stringify(tc.label)}, initConf: 65, postText: 'POST_' + ${JSON.stringify(tc.label)}, postConf: 75, note: ${JSON.stringify(expectedText)} };
          STORE.state.journal = Array.from({ length: ${tc.listCount} }, (_, i) => ({
            id: 'j_rt_' + i,
            date: '2026-12-13',
            topic: 'Chủ đề kiểm thử #' + i,
            before: 'Trước #' + i,
            beforeConf: 80,
            evidence: 'Bằng chứng #' + i,
            after: 'Sau #' + i,
            afterConf: 60,
            falsifier: 'Phản chứng #' + i
          }));
          const s = STORE.save();
          if (s && s.commitPromise) await s.commitPromise;
        })()`);

        for (const f of fs.readdirSync(dlDir)) { try { fs.unlinkSync(path.join(dlDir, f)); } catch (e) {} }
        const prevFiles = new Set();
        await cdp.eval(`document.querySelector('[data-act="exportJSON"]').click()`);
        const downloaded = await waitForDownload(dlDir, prevFiles);

        // Wipe profile completely to simulate restoring into a fresh browser profile
        await cdp.eval(`(async () => { localStorage.clear(); await STORE.clearIDB(); })()`);
        await navFull(cdp, 'about:blank', 100);
        await navFull(cdp, `${origin}/index.html#/journal/backup`, 900);

        await uploadToImportInput(cdp, downloaded);
        await new Promise(r => setTimeout(r, 800));
        await cdp.eval(`(async () => { if (STORE._commitChain) await STORE._commitChain; })()`);
        await reloadPage(cdp, 900);

        const after = await cdp.eval(`(async () => {
          const st = await STORE.idbGet('state');
          const note = st?.lessonInputs?.L1?.note ?? '';
          const j = st?.journal || [];
          return {
            noteLen: note.length,
            noteExact: note === ${JSON.stringify(expectedText)},
            noteTail: note.slice(-16),
            jLen: j.length,
            firstId: j[0]?.id,
            firstTopic: j[0]?.topic,
            lastId: j[j.length - 1]?.id,
            lastTopic: j[j.length - 1]?.topic,
            uiNoteLen: (STORE.state?.lessonInputs?.L1?.note || '').length
          };
        })()`);

        check(
          after.noteLen === tc.len && after.noteExact && after.uiNoteLen === tc.len &&
          after.jLen === tc.listCount &&
          after.firstId === 'j_rt_0' && after.firstTopic === 'Chủ đề kiểm thử #0' &&
          after.lastId === `j_rt_${tc.listCount - 1}` && after.lastTopic === `Chủ đề kiểm thử #${tc.listCount - 1}`,
          `1 (${tc.label} ký tự + ${tc.listCount} mục journal): JSON thường round-trip nguyên vẹn 100% qua UI và sau reload`,
          after
        );
      }
    } finally { cdp.close(); }
  });

  // Scenario 2: Encrypted AES-GCM export via UI modal -> real UI decrypt modal -> reload (10.003 chars + 501 items)
  console.log('\n• Scenario 2: Gói mã hóa AES-GCM (hộp thoại xuất -> hộp thoại giải mã -> reload) với 10.003 ký tự & 501 mục');
  await withEnv(async ({ chrome, origin, dlDir }) => {
    const { cdp } = await connectTarget(chrome.port);
    await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: dlDir });
    try {
      const tail = '\nMÃ_HÓA_10003_END';
      const expectedText = 'ê'.repeat(10003 - tail.length) + tail;
      await navFull(cdp, `${origin}/index.html#/journal/backup`, 900);
      await cdp.eval(`(async () => {
        STORE.state.lessonInputs.L1 = { initText: 'ENC_INIT', initConf: 55, postText: 'ENC_POST', postConf: 85, note: ${JSON.stringify(expectedText)} };
        STORE.state.journal = Array.from({ length: 501 }, (_, i) => ({
          id: 'j_enc_' + i, date: '2026-12-13', topic: 'Mã hóa #' + i,
          before: 'B' + i, beforeConf: 70, evidence: 'E' + i, after: 'A' + i, afterConf: 65, falsifier: 'F' + i
        }));
        const s = STORE.save();
        if (s && s.commitPromise) await s.commitPromise;
      })()`);

      const prevFiles = new Set(fs.readdirSync(dlDir));
      await cdp.eval(`(() => {
        document.querySelector('[data-act="openEncryptModal"]').click();
        document.getElementById('enc-pass-1').value = 'MatKhauLOG007!';
        document.getElementById('enc-pass-2').value = 'MatKhauLOG007!';
        document.getElementById('enc-submit-btn').click();
      })()`);
      const encFile = await waitForDownload(dlDir, prevFiles, 30000);

      // Fresh profile -> import via #import-json-input -> decrypt modal opens -> enter password -> click submit -> reload
      await cdp.eval(`(async () => { localStorage.clear(); await STORE.clearIDB(); })()`);
      await navFull(cdp, 'about:blank', 100);
      await navFull(cdp, `${origin}/index.html#/journal/backup`, 900);
      await uploadToImportInput(cdp, encFile);
      await new Promise(r => setTimeout(r, 500));

      const modalOpened = await cdp.eval(`!!document.getElementById('dec-pass')`);
      await cdp.eval(`(() => {
        document.getElementById('dec-pass').value = 'MatKhauLOG007!';
        document.getElementById('dec-submit-btn').click();
      })()`);
      // Wait for PBKDF2 600k decrypt + IDB commit
      const decDeadline = Date.now() + 25000;
      while (Date.now() < decDeadline) {
        const done = await cdp.eval(`!document.getElementById('dec-pass') && (STORE.state?.lessonInputs?.L1?.note?.length === 10003)`);
        if (done) break;
        await new Promise(r => setTimeout(r, 200));
      }
      await cdp.eval(`(async () => { if (STORE._commitChain) await STORE._commitChain; })()`);
      await reloadPage(cdp, 900);

      const afterEnc = await cdp.eval(`(async () => {
        const st = await STORE.idbGet('state');
        const note = st?.lessonInputs?.L1?.note ?? '';
        const j = st?.journal || [];
        return {
          noteLen: note.length,
          noteExact: note === ${JSON.stringify(expectedText)},
          jLen: j.length,
          firstId: j[0]?.id,
          lastId: j[j.length - 1]?.id
        };
      })()`);

      check(
        modalOpened && afterEnc.noteLen === 10003 && afterEnc.noteExact &&
        afterEnc.jLen === 501 && afterEnc.firstId === 'j_enc_0' && afterEnc.lastId === 'j_enc_500',
        '2: Gói mã hóa AES-GCM round-trip qua hộp thoại UI nguyên vẹn 10.003 ký tự tiếng Việt & 501 mục sau reload',
        { modalOpened, afterEnc }
      );
    } finally { cdp.close(); }
  });

  // Scenario 3: 5 MB threshold (below & above for plain JSON and encrypted) + hard field limit
  console.log('\n• Scenario 3: Ngưỡng 5 MB (dưới & trên ngưỡng cho JSON thường và mã hóa) & chặn vượt giới hạn an toàn');
  await withEnv(async ({ chrome, origin, dlDir }) => {
    const { cdp } = await connectTarget(chrome.port);
    await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: dlDir });
    try {
      await navFull(cdp, `${origin}/index.html#/journal/backup`, 900);
      await cdp.eval(`(async () => {
        STORE.state.lessonInputs.L1 = { initText: '', initConf: 60, postText: '', postConf: 60, note: 'CONTROL_BEFORE_LIMIT_TEST' };
        const s = STORE.save();
        if (s && s.commitPromise) await s.commitPromise;
        STORE.saveLessonDraft('L1', 'note', 'ACTIVE_DRAFT_BEFORE_LIMIT', 'CONTROL_BEFORE_LIMIT_TEST', STORE.state._savedAt);
      })()`);

      // 3a: Build a valid ~4.2 MB JSON (under 5 MB) -> export restorable & import OK
      // Build a ~5.1 MB JSON (over 5 MB) -> export warns restorable=false, import rejected & control state/draft intact
      // Build a ~3.9 MB plain JSON that becomes ~5.2 MB when Base64-encrypted -> checkBackupExportRestorable detects > 5 MB!
      const limitRes = await cdp.eval(`(async () => {
        const chunk = 'z'.repeat(100000);
        // ~4.1 MB state (41 reflections * 100KB): plain JSON < 5 MiB (5,242,880), encrypted > 5 MiB (~5.47 MB Base64)
        const st39 = STORE.defaults();
        st39.reflections = Array.from({ length: 41 }, (_, i) => ({ id: 'r_' + i, date: '2026-12-13', qId: 'q1', question: 'Q', answer: chunk }));
        const plain39 = JSON.stringify(st39, null, 2);
        const plain39Check = STORE.checkBackupExportRestorable(plain39, st39);
        const prevState = STORE.state;
        STORE.state = st39;
        const enc39 = await STORE.encryptBackup('MatKhauTest123!');
        const enc39Check = STORE.checkBackupExportRestorable(enc39, st39);
        STORE.state = prevState;

        // ~5.41 MB plain JSON (54 reflections * 100KB > 5,242,880 bytes)
        const st52 = STORE.defaults();
        st52.reflections = Array.from({ length: 54 }, (_, i) => ({ id: 'r_' + i, date: '2026-12-13', qId: 'q1', question: 'Q', answer: chunk }));
        const plain52 = JSON.stringify(st52, null, 2);
        const plain52Check = STORE.checkBackupExportRestorable(plain52, st52);

        // Try importing > 5 MB plain JSON -> must reject BEFORE touching control state or draft
        let err52Code = null;
        try { STORE.importJSON(plain52); } catch (e) { err52Code = e.code || e.message; }

        // Try importing > 250.000 chars in a single field -> must reject BEFORE touching state (no silent truncation)
        const stHugeField = STORE.defaults();
        stHugeField.lessonInputs.L1 = { initText: '', initConf: 60, postText: '', postConf: 60, note: 'h'.repeat(250005) };
        let errHugeCode = null;
        try { STORE.importJSON(JSON.stringify(stHugeField)); } catch (e) { errHugeCode = e.code || e.message; }

        const afterNote = (await STORE.idbGet('state'))?.lessonInputs?.L1?.note ?? null;
        const afterRev = (await STORE.idbGet('meta:state_rev'))?.rev ?? null;
        const afterDraft = STORE.getLessonDraft('L1', 'note');
        return {
          plain39Restorable: plain39Check.restorable, plain39Bytes: plain39Check.byteLength,
          enc39Restorable: enc39Check.restorable, enc39Bytes: enc39Check.byteLength,
          plain52Restorable: plain52Check.restorable, plain52Bytes: plain52Check.byteLength,
          err52Code, errHugeCode, afterNote, afterRev,
          draftIntact: afterDraft?.value === 'ACTIVE_DRAFT_BEFORE_LIMIT' && !afterDraft?.staleReason
        };
      })()`);

      check(
        limitRes.plain39Restorable === true &&
        limitRes.enc39Restorable === false && limitRes.enc39Bytes > 5 * 1024 * 1024 &&
        limitRes.plain52Restorable === false && limitRes.plain52Bytes > 5 * 1024 * 1024 &&
        limitRes.err52Code === 'IMPORT_LIMIT_EXCEEDED' &&
        limitRes.errHugeCode === 'IMPORT_LIMIT_EXCEEDED' &&
        limitRes.afterNote === 'CONTROL_BEFORE_LIMIT_TEST' &&
        limitRes.afterRev === 1 && limitRes.draftIntact,
        '3: Phát hiện đúng ngưỡng 5 MB (gồm cả gói mã hóa ~3,9 MB -> >5 MB Base64), chặn nhập vượt ngưỡng không cắt âm thầm và giữ nguyên hồ sơ/nháp',
        limitRes
      );
    } finally { cdp.close(); }
  });

  // Scenario 4: Negative & error cases (legacy backup, recovery bundle, future v5, wrong password, corrupt JSON, commit rejected, mirror fail)
  console.log('\n• Scenario 4: Sao lưu cũ, gói cứu hộ, schema tương lai, sai mật khẩu, JSON hỏng, commit bị từ chối & lỗi mirror');
  await withEnv(async ({ chrome, origin, dlDir }) => {
    const { cdp } = await connectTarget(chrome.port);
    try {
      await navFull(cdp, `${origin}/index.html#/journal/backup`, 900);
      await cdp.eval(`(async () => {
        STORE.state.lessonInputs.L1 = { initText: '', initConf: 60, postText: '', postConf: 60, note: 'CONTROL_S4_NOTE' };
        const s = STORE.save();
        if (s && s.commitPromise) await s.commitPromise;
        STORE.saveLessonDraft('L1', 'note', 'CONTROL_S4_DRAFT', 'CONTROL_S4_NOTE', STORE.state._savedAt);
      })()`);

      // Write temp test files for UI upload
      const fBundle = path.join(dlDir, 'recovery-bundle.json');
      const fFuture = path.join(dlDir, 'future-v5.json');
      const fCorrupt = path.join(dlDir, 'corrupt.json');
      const fEnc = path.join(dlDir, 'enc-wrongpass.json');
      const fLegacy = path.join(dlDir, 'legacy-v0.json');

      const bundleObj = await cdp.eval(`STORE.buildRecoveryBundle()`);
      fs.writeFileSync(fBundle, JSON.stringify(bundleObj, null, 2));
      fs.writeFileSync(fFuture, JSON.stringify({ schemaVersion: 5, theme: 'dark', lessonInputs: { L1: { note: 'V5' } } }));
      fs.writeFileSync(fCorrupt, '{ broken json !!!');
      const encText = await cdp.eval(`STORE.encryptBackup('CorrectPass99!')`);
      fs.writeFileSync(fEnc, encText);
      fs.writeFileSync(fLegacy, JSON.stringify({
        theme: 'dark',
        lessonInputs: { L1: { initText: 'OLD_INIT', initConf: 70, postText: 'OLD_POST', postConf: 80, note: 'LEGACY_V0_NOTE' } }
      }));

      // 4a: Recovery bundle, future v5, corrupt JSON via real UI input -> all rejected, control intact
      for (const [name, fp] of [['recoveryBundle', fBundle], ['futureV5', fFuture], ['corruptJSON', fCorrupt]]) {
        await uploadToImportInput(cdp, fp);
        await new Promise(r => setTimeout(r, 300));
        const snap = await cdp.eval(`(async () => ({
          idbNote: (await STORE.idbGet('state'))?.lessonInputs?.L1?.note ?? null,
          rev: (await STORE.idbGet('meta:state_rev'))?.rev ?? null,
          lsNote: JSON.parse(localStorage.getItem(STORE.KEY) || '{}')?.lessonInputs?.L1?.note ?? null,
          draft: STORE.getLessonDraft('L1', 'note')
        }))()`);
        check(
          snap.idbNote === 'CONTROL_S4_NOTE' && snap.rev === 1 && snap.lsNote === 'CONTROL_S4_NOTE' &&
          snap.draft?.value === 'CONTROL_S4_DRAFT' && !snap.draft?.staleReason,
          `4a (${name}): bị từ chối tại UI, giữ nguyên IDB, rev=1, mirror và nháp hoạt động`,
          snap
        );
      }

      // 4b: Wrong password on encrypted backup via real UI modal
      await uploadToImportInput(cdp, fEnc);
      await new Promise(r => setTimeout(r, 400));
      await cdp.eval(`(() => {
        document.getElementById('dec-pass').value = 'WrongPass00!';
        document.getElementById('dec-submit-btn').click();
      })()`);
      await new Promise(r => setTimeout(r, 2500));
      const snapWrongPass = await cdp.eval(`(async () => ({
        modalStillOpen: !!document.getElementById('dec-pass'),
        idbNote: (await STORE.idbGet('state'))?.lessonInputs?.L1?.note ?? null,
        rev: (await STORE.idbGet('meta:state_rev'))?.rev ?? null,
        draft: STORE.getLessonDraft('L1', 'note')
      }))()`);
      await cdp.eval(`UI.closeModal()`);
      check(
        snapWrongPass.modalStillOpen && snapWrongPass.idbNote === 'CONTROL_S4_NOTE' &&
        snapWrongPass.rev === 1 && snapWrongPass.draft?.value === 'CONTROL_S4_DRAFT' && !snapWrongPass.draft?.staleReason,
        '4b (Sai mật khẩu mã hóa): từ chối giải mã, giữ nguyên IDB, rev=1 và nháp',
        snapWrongPass
      );

      // 4c: Legacy v0 backup -> migrates to v4 and restores cleanly!
      await uploadToImportInput(cdp, fLegacy);
      await new Promise(r => setTimeout(r, 700));
      await cdp.eval(`(async () => { if (STORE._commitChain) await STORE._commitChain; })()`);
      const snapLegacy = await cdp.eval(`(async () => ({
        idbNote: (await STORE.idbGet('state'))?.lessonInputs?.L1?.note ?? null,
        schemaVer: (await STORE.idbGet('state'))?.schemaVersion ?? null,
        rev: (await STORE.idbGet('meta:state_rev'))?.rev ?? null,
        draftStale: STORE.getLessonDraft('L1', 'note')?.staleReason ?? null
      }))()`);
      check(
        snapLegacy.idbNote === 'LEGACY_V0_NOTE' && snapLegacy.schemaVer === 4 &&
        snapLegacy.rev === 2 && snapLegacy.draftStale === 'after_import',
        '4c (Bản sao lưu cũ v0): nâng cấp schema v4 thành công, giữ nội dung và đánh dấu nháp cũ after_import',
        snapLegacy
      );

      // 4d: Commit rejected (out-of-protocol conflict) -> state, IDB, rev, mirror & active draft preserved, NO success toast!
      await cdp.eval(`(() => {
        STORE.saveLessonDraft('L1', 'note', 'DRAFT_BEFORE_CONFLICT_IMPORT', 'LEGACY_V0_NOTE', STORE.state._savedAt);
      })()`);
      const fValid = path.join(dlDir, 'valid-import.json');
      fs.writeFileSync(fValid, JSON.stringify({
        schemaVersion: 4,
        lessonInputs: { L1: { initText: '', initConf: 60, postText: '', postConf: 60, note: 'SHOULD_NOT_OVERWRITE_ON_CONFLICT' } }
      }));
      await cdp.eval(`(async () => {
        // Legacy writer mutates IDB state keeping _savedAt and meta:state_rev unchanged
        const st = await STORE.idbGet('state');
        st.lessonInputs.L1.note = 'OTHER_VERSION_IN_IDB';
        await STORE.idbPut('state', st);
        window.__s4dToasts = [];
        const origT = UI.toast.bind(UI);
        UI.toast = (m, o) => { window.__s4dToasts.push(String(m)); return origT(m, o); };
      })()`);
      await uploadToImportInput(cdp, fValid);
      await new Promise(r => setTimeout(r, 700));
      await cdp.eval(`(async () => { if (STORE._commitChain) await STORE._commitChain; })()`);
      const snapConflict = await cdp.eval(`(async () => ({
        ro: STORE.isReadOnly(),
        idbNote: (await STORE.idbGet('state'))?.lessonInputs?.L1?.note ?? null,
        rev: (await STORE.idbGet('meta:state_rev'))?.rev ?? null,
        memNote: STORE.state?.lessonInputs?.L1?.note ?? null,
        draft: STORE.getLessonDraft('L1', 'note'),
        toasts: window.__s4dToasts || []
      }))()`);
      check(
        snapConflict.ro &&
        snapConflict.idbNote === 'OTHER_VERSION_IN_IDB' &&
        snapConflict.rev === 2 &&
        snapConflict.memNote === 'LEGACY_V0_NOTE' &&
        snapConflict.draft?.value === 'DRAFT_BEFORE_CONFLICT_IMPORT' && !snapConflict.draft?.staleReason &&
        !snapConflict.toasts.some(t => /Đã khôi phục dữ liệu/.test(t)),
        '4d (Commit nhập bị từ chối do xung đột): giữ nguyên IDB, RAM, rev=2 và nháp chưa bị đánh dấu stale; KHÔNG báo khôi phục thành công',
        snapConflict
      );

      // 4e: Primary IDB commit OK, LS mirror fails -> IDB updated, specific mirror warning shown, NO misleading full-success toast
      await cdp.eval(`(async () => { localStorage.clear(); await STORE.clearIDB(); })()`);
      await navFull(cdp, 'about:blank', 100);
      await navFull(cdp, `${origin}/index.html#/journal/backup`, 900);
      await cdp.eval(`(async () => {
        STORE.state.lessonInputs.L1 = { initText: '', initConf: 60, postText: '', postConf: 60, note: 'BEFORE_MIRROR_FAIL' };
        const s = STORE.save();
        if (s && s.commitPromise) await s.commitPromise;
      })()`);
      const fMirror = path.join(dlDir, 'mirror-test.json');
      fs.writeFileSync(fMirror, JSON.stringify({
        schemaVersion: 4,
        lessonInputs: { L1: { initText: '', initConf: 60, postText: '', postConf: 60, note: 'IDB_OK_MIRROR_FAIL_NOTE' } }
      }));
      await cdp.eval(`(() => {
        window.__s4eToasts = [];
        const origT = UI.toast.bind(UI);
        UI.toast = (m, o) => { window.__s4eToasts.push(String(m)); return origT(m, o); };
        window.__origLsSet = Storage.prototype.setItem;
        Storage.prototype.setItem = function(k, v) {
          if (String(k) === STORE.KEY) throw new DOMException('Quota exceeded', 'QuotaExceededError');
          return window.__origLsSet.call(this, k, v);
        };
      })()`);
      await uploadToImportInput(cdp, fMirror);
      await new Promise(r => setTimeout(r, 700));
      await cdp.eval(`(async () => {
        if (STORE._commitChain) await STORE._commitChain;
        Storage.prototype.setItem = window.__origLsSet;
      })()`);
      const snapMirror = await cdp.eval(`(async () => ({
        idbNote: (await STORE.idbGet('state'))?.lessonInputs?.L1?.note ?? null,
        lsNote: JSON.parse(localStorage.getItem(STORE.KEY) || '{}')?.lessonInputs?.L1?.note ?? null,
        toasts: window.__s4eToasts || []
      }))()`);
      check(
        snapMirror.idbNote === 'IDB_OK_MIRROR_FAIL_NOTE' &&
        snapMirror.lsNote === 'BEFORE_MIRROR_FAIL' &&
        snapMirror.toasts.some(t => /localStorage đầy/.test(t)) &&
        !snapMirror.toasts.some(t => /Đã khôi phục dữ liệu/.test(t)),
        '4e (IDB ghi thành công nhưng LS mirror lỗi): phân biệt rõ lỗi mirror, IDB đã nhận dữ liệu mới, KHÔNG báo thành công giả',
        snapMirror
      );
    } finally { cdp.close(); }
  });

  // Scenario 5 (R2): Restore-vs-Save race with real Web Locks (JSON & Encrypted, Save-during-restore, Save-before-restore, and Rejected-restore)
  console.log('\n• Scenario 5 (R2): Tranh chấp lưu/khôi phục với Web Locks thật (JSON thường, mã hóa, hai thứ tự & restore bị từ chối)');
  await withEnv(async ({ chrome, origin, dlDir }) => {
    const { cdp } = await connectTarget(chrome.port);
    try {
      // 5a: Exact Codex reproduction — Plain JSON restore waiting on Web Lock, then user types & clicks Lưu nháp on L1
      await navFull(cdp, `${origin}/index.html#/lesson/L1/0`, 900);
      await cdp.eval(`(async () => {
        STORE.state.lessonInputs.L1 = { initText: 'ORIGINAL INIT', initConf: 60, postText: '', postConf: 60, note: 'ORIGINAL PROFILE' };
        const s = STORE.save();
        if (s && s.commitPromise) await s.commitPromise;
      })()`);

      const fBackup5a = path.join(dlDir, 'backup-5a.json');
      fs.writeFileSync(fBackup5a, JSON.stringify({
        schemaVersion: 4,
        view: 'lesson',
        lessonId: 'L1',
        lessonTab: 0,
        lessonInputs: {
          L1: { initText: 'RESTORED INIT', initConf: 70, postText: '', postConf: 60, note: 'RESTORED PROFILE' },
          L2: { initText: '', initConf: 60, postText: '', postConf: 60, note: 'L2 FROM BACKUP' }
        }
      }));

      await cdp.eval(`(async () => {
        window.__r2Toasts = [];
        const origT = UI.toast.bind(UI);
        UI.toast = (m, o) => { window.__r2Toasts.push(String(m)); return origT(m, o); };
        window.__prevChain5a = STORE._commitChain;
        await new Promise((acq) => {
          navigator.locks.request('logos_v4_storage_lock', () => new Promise((rel) => { window.__relLock5a = rel; acq(); }));
        });
      })()`);

      await uploadToImportInput(cdp, fBackup5a);
      // Wait for _commitChain to change so restore is queued and waiting on Web Lock
      const waitQ = Date.now() + 5000;
      while (Date.now() < waitQ) {
        const queued = await cdp.eval(`STORE._commitChain !== window.__prevChain5a && STORE._pendingImportCount > 0`);
        if (queued) break;
        await new Promise(r => setTimeout(r, 50));
      }

      // While restore is waiting, type into L1 initText and click real "Lưu nháp" button
      await cdp.eval(`(() => {
        const el = document.getElementById('ls-init-text');
        el.value = 'SAVED WHILE RESTORE IS WAITING';
        el.dispatchEvent(new Event('input', { bubbles: true }));
        document.querySelector('[data-act="saveLessonInit"][data-a="false"]').click();
      })()`);
      await new Promise(r => setTimeout(r, 150));

      // Release Web Lock and wait for queue to drain
      await cdp.eval(`(async () => {
        if (window.__relLock5a) window.__relLock5a();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 200));
      })()`);

      const snap5aBeforeReload = await cdp.eval(`(async () => ({
        toasts: window.__r2Toasts,
        rev: (await STORE.idbGet('meta:state_rev'))?.rev ?? null,
        idbL1: (await STORE.idbGet('state'))?.lessonInputs?.L1?.note ?? null,
        idbL2: (await STORE.idbGet('state'))?.lessonInputs?.L2?.note ?? null,
        lsL2: JSON.parse(localStorage.getItem(STORE.KEY) || '{}')?.lessonInputs?.L2?.note ?? null,
        ramL2: STORE.state?.lessonInputs?.L2?.note ?? null,
        draftInit: STORE.getLessonDraft('L1', 'initText')
      }))()`);

      await reloadPage(cdp, 900);
      const snap5aAfterReload = await cdp.eval(`(async () => ({
        idbL1: (await STORE.idbGet('state'))?.lessonInputs?.L1?.note ?? null,
        idbL2: (await STORE.idbGet('state'))?.lessonInputs?.L2?.note ?? null,
        ramL2: STORE.state?.lessonInputs?.L2?.note ?? null,
        draftInit: STORE.getLessonDraft('L1', 'initText')
      }))()`);

      check(
        snap5aBeforeReload.rev === 2 &&
        snap5aBeforeReload.idbL1 === 'RESTORED PROFILE' &&
        snap5aBeforeReload.idbL2 === 'L2 FROM BACKUP' &&
        snap5aBeforeReload.lsL2 === 'L2 FROM BACKUP' &&
        snap5aBeforeReload.ramL2 === 'L2 FROM BACKUP' &&
        snap5aAfterReload.idbL2 === 'L2 FROM BACKUP' &&
        snap5aAfterReload.ramL2 === 'L2 FROM BACKUP' &&
        snap5aAfterReload.draftInit?.value === 'SAVED WHILE RESTORE IS WAITING' &&
        snap5aAfterReload.draftInit?.staleReason === 'after_import' &&
        snap5aBeforeReload.toasts.some(t => /Đang khôi phục bản sao lưu/.test(t)) &&
        snap5aBeforeReload.toasts.some(t => /Đã khôi phục dữ liệu từ bản sao lưu JSON/.test(t)) &&
        !snap5aBeforeReload.toasts.some(t => /Đã lưu suy nghĩ ban đầu/.test(t)),
        '5a (JSON thường chờ khóa + bấm Lưu nháp ở L1): chặn lưu cũ không ghi đè, giữ nguyên L2 từ backup ở rev=2 qua reload, giữ chữ vừa gõ trong nháp cũ',
        { snap5aBeforeReload, snap5aAfterReload }
      );

      // 5b: Encrypted backup waiting on Web Lock + Save clicked during restore
      await cdp.eval(`(async () => { localStorage.clear(); await STORE.clearIDB(); })()`);
      await navFull(cdp, 'about:blank', 100);
      await navFull(cdp, `${origin}/index.html#/lesson/L1/0`, 900);
      const enc5bSetup = await cdp.eval(`(async () => {
        const tmp = Object.assign(STORE.defaults(), { view: 'lesson', lessonId: 'L1', lessonTab: 0 });
        tmp.lessonInputs.L1 = { initText: 'ENC_RESTORED_INIT', initConf: 60, postText: '', postConf: 60, note: 'ENC_RESTORED_L1' };
        tmp.lessonInputs.L2 = { initText: '', initConf: 60, postText: '', postConf: 60, note: 'L2_FROM_ENCRYPTED_BACKUP' };
        const orig = STORE.state;
        STORE.state = tmp;
        const enc = await STORE.encryptBackup('MatKhau5bTest!');
        STORE.state = orig;
        STORE.state.lessonInputs.L1 = { initText: 'ORIG_5B', initConf: 60, postText: '', postConf: 60, note: 'ORIG_5B_NOTE' };
        const s = STORE.save();
        if (s && s.commitPromise) await s.commitPromise;
        const beforeRev = (await STORE.idbGet('meta:state_rev'))?.rev ?? 0;
        return { enc, beforeRev };
      })()`);
      const fEnc5b = path.join(dlDir, 'backup-5b-enc.json');
      fs.writeFileSync(fEnc5b, enc5bSetup.enc);

      await uploadToImportInput(cdp, fEnc5b);
      await new Promise(r => setTimeout(r, 400));
      await cdp.eval(`(async () => {
        window.__toasts5b = [];
        const origT = UI.toast.bind(UI);
        UI.toast = (m, o) => { window.__toasts5b.push(String(m)); return origT(m, o); };
        await new Promise((acq) => {
          navigator.locks.request('logos_v4_storage_lock', () => new Promise((rel) => { window.__relLock5b = rel; acq(); }));
        });
        document.getElementById('dec-pass').value = 'MatKhau5bTest!';
        document.getElementById('dec-submit-btn').click();
      })()`);
      // Wait for PBKDF2 to finish and queue _commitImportedState on Web Lock
      const waitEnc = Date.now() + 20000;
      while (Date.now() < waitEnc) {
        const pend = await cdp.eval(`STORE._pendingImportCount > 0`);
        if (pend) break;
        await new Promise(r => setTimeout(r, 150));
      }
      // Attempt Save while encrypted restore is waiting on lock
      await cdp.eval(`(() => {
        const el = document.getElementById('ls-init-text');
        if (el) { el.value = 'TYPED_DURING_ENC_RESTORE'; el.dispatchEvent(new Event('input', { bubbles: true })); }
        UI.saveLessonInit(false);
      })()`);
      await new Promise(r => setTimeout(r, 100));
      await cdp.eval(`(async () => {
        if (window.__relLock5b) window.__relLock5b();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 200));
      })()`);
      const toasts5b = await cdp.eval(`window.__toasts5b || []`);
      await reloadPage(cdp, 900);
      const snap5b = await cdp.eval(`(async () => ({
        rev: (await STORE.idbGet('meta:state_rev'))?.rev ?? null,
        idbL2: (await STORE.idbGet('state'))?.lessonInputs?.L2?.note ?? null,
        lsL2: JSON.parse(localStorage.getItem(STORE.KEY) || '{}')?.lessonInputs?.L2?.note ?? null,
        draftInit: STORE.getLessonDraft('L1', 'initText')
      }))()`);
      check(
        snap5b.rev === enc5bSetup.beforeRev + 1 &&
        snap5b.idbL2 === 'L2_FROM_ENCRYPTED_BACKUP' &&
        snap5b.lsL2 === 'L2_FROM_ENCRYPTED_BACKUP' &&
        snap5b.draftInit?.value === 'TYPED_DURING_ENC_RESTORE' &&
        snap5b.draftInit?.staleReason === 'after_import' &&
        toasts5b.some(t => /Đang khôi phục bản sao lưu/.test(t)) &&
        !toasts5b.some(t => /Đã lưu suy nghĩ ban đầu/.test(t)),
        '5b (Gói mã hóa chờ khóa + bấm Lưu ở L1): chặn lưu cũ, bảo toàn L2 từ bản mã hóa ở rev+1 sau reload và giữ nháp vừa gõ',
        { beforeRev: enc5bSetup.beforeRev, snap5b, toasts5b }
      );

      // 5c: Reverse order — Save queued BEFORE restore starts while Web Lock is held -> Save commits rev 2, Restore wins cleanly at rev 3!
      await cdp.eval(`(async () => { localStorage.clear(); await STORE.clearIDB(); })()`);
      await navFull(cdp, 'about:blank', 100);
      await navFull(cdp, `${origin}/index.html#/lesson/L1/0`, 900);
      await cdp.eval(`(async () => {
        STORE.state.lessonInputs.L1 = { initText: 'BASE_5C', initConf: 60, postText: '', postConf: 60, note: 'BASE_5C_NOTE' };
        const s = STORE.save();
        if (s && s.commitPromise) await s.commitPromise;
        await new Promise((acq) => {
          navigator.locks.request('logos_v4_storage_lock', () => new Promise((rel) => { window.__relLock5c = rel; acq(); }));
        });
        // Queue Save FIRST while lock is held
        const el = document.getElementById('ls-init-text');
        el.value = 'SAVED_BEFORE_RESTORE_5C';
        el.dispatchEvent(new Event('input', { bubbles: true }));
        document.querySelector('[data-act="saveLessonInit"][data-a="false"]').click();
      })()`);
      await new Promise(r => setTimeout(r, 100));
      const fBackup5c = path.join(dlDir, 'backup-5c.json');
      fs.writeFileSync(fBackup5c, JSON.stringify({
        schemaVersion: 4, view: 'lesson', lessonId: 'L1', lessonTab: 0,
        lessonInputs: {
          L1: { initText: 'RESTORED_5C_INIT', initConf: 60, postText: '', postConf: 60, note: 'RESTORED_5C_L1' },
          L2: { initText: '', initConf: 60, postText: '', postConf: 60, note: 'L2_AFTER_SAVE_5C' }
        }
      }));
      await uploadToImportInput(cdp, fBackup5c);
      await new Promise(r => setTimeout(r, 250));
      await cdp.eval(`(async () => {
        if (window.__relLock5c) window.__relLock5c();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 250));
      })()`);
      await reloadPage(cdp, 900);
      const snap5c = await cdp.eval(`(async () => ({
        rev: (await STORE.idbGet('meta:state_rev'))?.rev ?? null,
        idbL1: (await STORE.idbGet('state'))?.lessonInputs?.L1?.note ?? null,
        idbL2: (await STORE.idbGet('state'))?.lessonInputs?.L2?.note ?? null,
        lsL2: JSON.parse(localStorage.getItem(STORE.KEY) || '{}')?.lessonInputs?.L2?.note ?? null,
        ramL2: STORE.state?.lessonInputs?.L2?.note ?? null
      }))()`);
      check(
        snap5c.rev === 3 && snap5c.idbL1 === 'RESTORED_5C_L1' &&
        snap5c.idbL2 === 'L2_AFTER_SAVE_5C' && snap5c.lsL2 === 'L2_AFTER_SAVE_5C' && snap5c.ramL2 === 'L2_AFTER_SAVE_5C',
        '5c (Lưu chờ khóa TRƯỚC khi khôi phục): Lưu ghi rev=2 rồi Khôi phục ghi rev=3 sạch sẽ, L2 từ backup nguyên vẹn sau reload',
        snap5c
      );

      // 5d: Restore REJECTED by conflict while Save was attempted during wait -> existing IDB intact, typed text kept in draft, NO false success
      await cdp.eval(`(async () => { localStorage.clear(); await STORE.clearIDB(); })()`);
      await navFull(cdp, 'about:blank', 100);
      await navFull(cdp, `${origin}/index.html#/lesson/L1/0`, 900);
      await cdp.eval(`(async () => {
        STORE.state.lessonInputs.L1 = { initText: 'BASE_5D', initConf: 60, postText: '', postConf: 60, note: 'BASE_5D_NOTE' };
        const s = STORE.save();
        if (s && s.commitPromise) await s.commitPromise;
        // Legacy writer mutates IDB keeping _savedAt & meta unchanged
        const st = await STORE.idbGet('state');
        st.lessonInputs.L1.note = 'OTHER_VER_5D';
        await STORE.idbPut('state', st);
        window.__toasts5d = [];
        const origT = UI.toast.bind(UI);
        UI.toast = (m, o) => { window.__toasts5d.push(String(m)); return origT(m, o); };
        await new Promise((acq) => {
          navigator.locks.request('logos_v4_storage_lock', () => new Promise((rel) => { window.__relLock5d = rel; acq(); }));
        });
      })()`);
      await uploadToImportInput(cdp, fBackup5a);
      const wait5d = Date.now() + 5000;
      while (Date.now() < wait5d) {
        const pend = await cdp.eval(`STORE._pendingImportCount > 0`);
        if (pend) break;
        await new Promise(r => setTimeout(r, 50));
      }
      await cdp.eval(`(() => {
        const el = document.getElementById('ls-init-text');
        el.value = 'TYPED_WHILE_CONFLICT_RESTORE';
        el.dispatchEvent(new Event('input', { bubbles: true }));
        document.querySelector('[data-act="saveLessonInit"][data-a="false"]').click();
      })()`);
      await new Promise(r => setTimeout(r, 150));
      await cdp.eval(`(async () => {
        if (window.__relLock5d) window.__relLock5d();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 200));
      })()`);
      const snap5d = await cdp.eval(`(async () => ({
        ro: STORE.isReadOnly(),
        pending: STORE._pendingImportCount,
        rev: (await STORE.idbGet('meta:state_rev'))?.rev ?? null,
        idbL1: (await STORE.idbGet('state'))?.lessonInputs?.L1?.note ?? null,
        idbL2: (await STORE.idbGet('state'))?.lessonInputs?.L2?.note ?? null,
        draftInit: STORE.getLessonDraft('L1', 'initText'),
        toasts: window.__toasts5d
      }))()`);
      check(
        snap5d.ro && snap5d.pending === 0 && snap5d.rev === 1 &&
        snap5d.idbL1 === 'OTHER_VER_5D' && snap5d.idbL2 === null &&
        snap5d.draftInit?.value === 'TYPED_WHILE_CONFLICT_RESTORE' && !snap5d.draftInit?.staleReason &&
        !snap5d.toasts.some(t => /Đã khôi phục dữ liệu/.test(t)) &&
        !snap5d.toasts.some(t => /Đã lưu suy nghĩ ban đầu/.test(t)),
        '5d (Restore bị từ chối do xung đột khi có thao tác Lưu chờ): IDB giữ OTHER_VER_5D rev=1, nháp vừa gõ còn nguyên chưa stale, 0 báo thành công giả',
        snap5d
      );
    } finally { cdp.close(); }
  });

  // Scenario 6 (R3): Journal form submit while restore is pending (Plain JSON success, Encrypted success, Conflict reject, and intentional save after)
  console.log('\n• Scenario 6 (R3): Giữ toàn bộ 7 trường Nhật ký khi đang khôi phục (JSON thường, mã hóa, restore bị từ chối & lưu lại chủ ý)');
  await withEnv(async ({ chrome, origin, dlDir }) => {
    const { cdp } = await connectTarget(chrome.port);
    try {
      // 6a: Plain JSON restore succeeds while Journal is submitted
      await navFull(cdp, `${origin}/index.html#/journal/beliefs`, 900);
      await cdp.eval(`(async () => {
        STORE.state.lessonInputs.L1 = { initText: '', initConf: 60, postText: '', postConf: 60, note: 'ORIG_S6' };
        const s = STORE.save();
        if (s && s.commitPromise) await s.commitPromise;
      })()`);

      const fBackup6a = path.join(dlDir, 'backup-6a.json');
      fs.writeFileSync(fBackup6a, JSON.stringify({
        schemaVersion: 4,
        view: 'journal',
        lessonInputs: {
          L1: { initText: '', initConf: 60, postText: '', postConf: 60, note: 'RESTORED_S6_L1' },
          L2: { initText: '', initConf: 60, postText: '', postConf: 60, note: 'L2_FROM_JOURNAL_RESTORE' }
        },
        journal: [{ id: 'j_bk_1', date: '2026-12-13', topic: 'Từ bản sao lưu', before: 'B0', beforeConf: 70, evidence: 'E0', after: 'A0', afterConf: 60, falsifier: 'F0' }]
      }));

      await cdp.eval(`(async () => {
        window.__toasts6a = [];
        const origT = UI.toast.bind(UI);
        UI.toast = (m, o) => { window.__toasts6a.push(String(m)); return origT(m, o); };
        await new Promise((acq) => {
          navigator.locks.request('logos_v4_storage_lock', () => new Promise((rel) => { window.__relLock6a = rel; acq(); }));
        });
      })()`);

      await uploadToImportInput(cdp, fBackup6a);
      const wait6a = Date.now() + 5000;
      while (Date.now() < wait6a) {
        if (await cdp.eval(`STORE._pendingImportCount === 1`)) break;
        await new Promise(r => setTimeout(r, 50));
      }

      // Fill all 7 journal fields and click "Lưu vào Nhật ký"
      const during6a = await cdp.eval(`(() => {
        document.getElementById('j-topic').value = 'JOURNAL DURING RESTORE';
        document.getElementById('j-before').value = 'Before text';
        document.getElementById('j-after').value = 'After text';
        document.getElementById('j-bc').value = '85';
        document.getElementById('j-ac').value = '45';
        document.getElementById('j-ev').value = 'Evidence text';
        document.getElementById('j-fals').value = 'Falsifier text';
        document.querySelector('[data-act="addJournal"]').click();
        return {
          toasts: window.__toasts6a.slice(),
          draft: JSON.parse(JSON.stringify(UI.journalDraft)),
          domTopic: document.getElementById('j-topic')?.value ?? null
        };
      })()`);

      // Release lock -> restore completes
      await cdp.eval(`(async () => {
        if (window.__relLock6a) window.__relLock6a();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 250));
      })()`);

      const afterRestore6a = await cdp.eval(`(async () => ({
        idbL2: (await STORE.idbGet('state'))?.lessonInputs?.L2?.note ?? null,
        idbJournalTopics: ((await STORE.idbGet('state'))?.journal || []).map(x => x.topic),
        domTopic: document.getElementById('j-topic')?.value ?? null,
        domBefore: document.getElementById('j-before')?.value ?? null,
        domAfter: document.getElementById('j-after')?.value ?? null,
        domBc: document.getElementById('j-bc')?.value ?? null,
        domAc: document.getElementById('j-ac')?.value ?? null,
        domEv: document.getElementById('j-ev')?.value ?? null,
        domFals: document.getElementById('j-fals')?.value ?? null
      }))()`);

      // Now intentionally save the preserved journal entry onto the restored profile
      await cdp.eval(`(async () => {
        document.querySelector('[data-act="addJournal"]').click();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 150));
      })()`);
      await reloadPage(cdp, 900);
      const afterIntentionalSave6a = await cdp.eval(`(async () => {
        const st = await STORE.idbGet('state');
        const hit = (st?.journal || []).find(x => x.topic === 'JOURNAL DURING RESTORE');
        return {
          idbL2: st?.lessonInputs?.L2?.note ?? null,
          hit: hit ? { topic: hit.topic, before: hit.before, after: hit.after, beforeConf: hit.beforeConf, afterConf: hit.afterConf, evidence: hit.evidence, falsifier: hit.falsifier } : null
        };
      })()`);

      check(
        !during6a.toasts.some(t => /Đã lưu bản ghi hiệu chỉnh/.test(t)) &&
        during6a.toasts.some(t => /Đang khôi phục bản sao lưu/.test(t)) &&
        during6a.draft.topic === 'JOURNAL DURING RESTORE' && during6a.draft.beforeConf === 85 && during6a.draft.afterConf === 45 &&
        afterRestore6a.idbL2 === 'L2_FROM_JOURNAL_RESTORE' &&
        !afterRestore6a.idbJournalTopics.includes('JOURNAL DURING RESTORE') &&
        afterRestore6a.domTopic === 'JOURNAL DURING RESTORE' && afterRestore6a.domBefore === 'Before text' &&
        afterRestore6a.domAfter === 'After text' && afterRestore6a.domEv === 'Evidence text' && afterRestore6a.domFals === 'Falsifier text' &&
        afterIntentionalSave6a.idbL2 === 'L2_FROM_JOURNAL_RESTORE' &&
        afterIntentionalSave6a.hit?.topic === 'JOURNAL DURING RESTORE' &&
        afterIntentionalSave6a.hit?.beforeConf === 85 && afterIntentionalSave6a.hit?.afterConf === 45 &&
        afterIntentionalSave6a.hit?.evidence === 'Evidence text' && afterIntentionalSave6a.hit?.falsifier === 'Falsifier text',
        '6a (JSON thường + bấm Lưu Nhật ký khi restore chờ): chặn xóa biểu mẫu & báo thành công giả, giữ đủ 7 trường sau restore và lưu lại chủ ý thành công',
        { during6a, afterRestore6a, afterIntentionalSave6a }
      );

      // 6b: Encrypted backup via decrypt modal while Journal is submitted
      const enc6b = await cdp.eval(`(async () => {
        const tmp = Object.assign(STORE.defaults(), { view: 'journal' });
        tmp.lessonInputs.L2 = { initText: '', initConf: 60, postText: '', postConf: 60, note: 'L2_ENC_JOURNAL_6B' };
        const orig = STORE.state;
        STORE.state = tmp;
        const enc = await STORE.encryptBackup('MatKhau6bTest!');
        STORE.state = orig;
        return enc;
      })()`);
      const fEnc6b = path.join(dlDir, 'backup-6b-enc.json');
      fs.writeFileSync(fEnc6b, enc6b);

      await uploadToImportInput(cdp, fEnc6b);
      await new Promise(r => setTimeout(r, 400));
      await cdp.eval(`(async () => {
        window.__toasts6b = [];
        const origT = UI.toast.bind(UI);
        UI.toast = (m, o) => { window.__toasts6b.push(String(m)); return origT(m, o); };
        await new Promise((acq) => {
          navigator.locks.request('logos_v4_storage_lock', () => new Promise((rel) => { window.__relLock6b = rel; acq(); }));
        });
        document.getElementById('dec-pass').value = 'MatKhau6bTest!';
        document.getElementById('dec-submit-btn').click();
      })()`);
      const wait6b = Date.now() + 20000;
      while (Date.now() < wait6b) {
        if (await cdp.eval(`STORE._pendingImportCount === 1`)) break;
        await new Promise(r => setTimeout(r, 150));
      }
      await cdp.eval(`(() => {
        document.getElementById('j-topic').value = 'JOURNAL DURING ENC RESTORE';
        document.getElementById('j-before').value = 'Enc before';
        document.getElementById('j-after').value = 'Enc after';
        UI.addJournal();
      })()`);
      await cdp.eval(`(async () => {
        if (window.__relLock6b) window.__relLock6b();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 250));
      })()`);
      const snap6b = await cdp.eval(`(async () => ({
        toasts: window.__toasts6b,
        idbL2: (await STORE.idbGet('state'))?.lessonInputs?.L2?.note ?? null,
        draftTopic: UI.journalDraft?.topic ?? null,
        domTopic: document.getElementById('j-topic')?.value ?? null
      }))()`);
      check(
        snap6b.idbL2 === 'L2_ENC_JOURNAL_6B' &&
        snap6b.draftTopic === 'JOURNAL DURING ENC RESTORE' &&
        snap6b.domTopic === 'JOURNAL DURING ENC RESTORE' &&
        !snap6b.toasts.some(t => /Đã lưu bản ghi hiệu chỉnh/.test(t)),
        '6b (Gói mã hóa qua hộp thoại + bấm Lưu Nhật ký khi restore chờ): giữ nguyên dữ liệu Nhật ký và bảo toàn L2 từ bản mã hóa',
        snap6b
      );

      // 6c: Restore rejected by conflict while Journal is submitted -> existing IDB intact, Journal draft preserved, 0 false success
      await cdp.eval(`(async () => {
        const st = await STORE.idbGet('state');
        st.lessonInputs.L2.note = 'OTHER_VER_6C';
        await STORE.idbPut('state', st);
        window.__toasts6c = [];
        const origT = UI.toast.bind(UI);
        UI.toast = (m, o) => { window.__toasts6c.push(String(m)); return origT(m, o); };
        await new Promise((acq) => {
          navigator.locks.request('logos_v4_storage_lock', () => new Promise((rel) => { window.__relLock6c = rel; acq(); }));
        });
      })()`);
      await uploadToImportInput(cdp, fBackup6a);
      const wait6c = Date.now() + 5000;
      while (Date.now() < wait6c) {
        if (await cdp.eval(`STORE._pendingImportCount === 1`)) break;
        await new Promise(r => setTimeout(r, 50));
      }
      await cdp.eval(`(() => {
        document.getElementById('j-topic').value = 'JOURNAL ON CONFLICT RESTORE';
        document.getElementById('j-before').value = 'Conflict before';
        document.getElementById('j-after').value = 'Conflict after';
        UI.addJournal();
      })()`);
      await cdp.eval(`(async () => {
        if (window.__relLock6c) window.__relLock6c();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 250));
      })()`);
      const snap6c = await cdp.eval(`(async () => ({
        ro: STORE.isReadOnly(),
        idbL2: (await STORE.idbGet('state'))?.lessonInputs?.L2?.note ?? null,
        draftTopic: UI.journalDraft?.topic ?? null,
        domTopic: document.getElementById('j-topic')?.value ?? null,
        toasts: window.__toasts6c
      }))()`);
      check(
        snap6c.ro && snap6c.idbL2 === 'OTHER_VER_6C' &&
        snap6c.draftTopic === 'JOURNAL ON CONFLICT RESTORE' &&
        snap6c.domTopic === 'JOURNAL ON CONFLICT RESTORE' &&
        !snap6c.toasts.some(t => /Đã lưu bản ghi hiệu chỉnh/.test(t)) &&
        !snap6c.toasts.some(t => /Đã khôi phục dữ liệu/.test(t)),
        '6c (Restore bị từ chối do xung đột khi bấm Lưu Nhật ký): IDB giữ OTHER_VER_6C, biểu mẫu Nhật ký giữ nguyên, 0 báo thành công giả',
        snap6c
      );
    } finally { cdp.close(); }
  });

  // Scenario 7 (R4): Heritage 9-step form submit while restore is pending (Success + Rejected + intentional save after)
  console.log('\n• Scenario 7 (R4): Giữ trọn biểu mẫu Di sản 9 bước (Đối tượng, 9 bước, lập trường, 4 tiêu chí) khi đang khôi phục');
  await withEnv(async ({ chrome, origin, dlDir }) => {
    const { cdp } = await connectTarget(chrome.port);
    try {
      // 7a: Plain JSON restore succeeds while Heritage 9-step form is submitted via real button
      await navFull(cdp, `${origin}/index.html#/heritage/exercise`, 900);
      await cdp.eval(`(async () => {
        STORE.state.lessonInputs.L1 = { initText: '', initConf: 60, postText: '', postConf: 60, note: 'ORIG_S7' };
        const s = STORE.save();
        if (s && s.commitPromise) await s.commitPromise;
      })()`);

      const fBackup7a = path.join(dlDir, 'backup-7a.json');
      fs.writeFileSync(fBackup7a, JSON.stringify({
        schemaVersion: 4,
        view: 'heritage',
        lessonInputs: {
          L2: { initText: '', initConf: 60, postText: '', postConf: 60, note: 'L2_HERITAGE_BACKUP' }
        },
        heritageDraft: {
          target: 'BACKUP_HERITAGE_TARGET',
          s1: 'BK_S1', s2: '', s3: '', s4: '', s5: '', s6: '', s7: '',
          stance: 'conditional', s8: 'BK_S8', s9: '',
          rubric: { ev: false, steel: false, hist: false, fals: false }
        },
        heritageWorks: []
      }));

      await cdp.eval(`(async () => {
        window.__toasts7a = [];
        const origT = UI.toast.bind(UI);
        UI.toast = (m, o) => { window.__toasts7a.push(String(m)); return origT(m, o); };
        await new Promise((acq) => {
          navigator.locks.request('logos_v4_storage_lock', () => new Promise((rel) => { window.__relLock7a = rel; acq(); }));
        });
      })()`);

      await uploadToImportInput(cdp, fBackup7a);
      const wait7a = Date.now() + 5000;
      while (Date.now() < wait7a) {
        if (await cdp.eval(`STORE._pendingImportCount === 1`)) break;
        await new Promise(r => setTimeout(r, 50));
      }

      // Fill ALL 15 fields (target, s1..s9, stance=critique_focus, rubric=ev/steel/fals) and click real submit button
      const during7a = await cdp.eval(`(() => {
        document.getElementById('h-target').value = 'HERITAGE DURING RESTORE';
        for (let i = 1; i <= 9; i++) document.getElementById('h-s' + i).value = 'STEP_' + i + '_DRAFT';
        document.getElementById('h-stance-critique_focus').click();
        document.getElementById('rb-ev').checked = true;
        document.getElementById('rb-steel').checked = true;
        document.getElementById('rb-hist').checked = false;
        document.getElementById('rb-fals').checked = true;
        document.querySelector('[data-act="submitHeritageWork"]').click();
        return {
          toasts: window.__toasts7a.slice(),
          pendingDraft: UI._pendingHeritageDraft
        };
      })()`);

      // Release Web Lock -> restore completes
      await cdp.eval(`(async () => {
        if (window.__relLock7a) window.__relLock7a();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 250));
      })()`);

      // Check IDB & UI BEFORE clicking "Đưa bản nháp vào biểu mẫu"
      const afterRestore7a = await cdp.eval(`(async () => {
        const st = await STORE.idbGet('state');
        const rev = (await STORE.idbGet('meta:state_rev'))?.rev ?? null;
        return {
          rev,
          idbL2: st?.lessonInputs?.L2?.note ?? null,
          idbHeritageTarget: st?.heritageDraft?.target ?? null,
          idbWorksLen: (st?.heritageWorks || []).length,
          hasBanner: !!document.getElementById('h-pending-draft-banner'),
          hasRestoreBtn: !!document.querySelector('[data-act="restorePendingHeritageDraft"]')
        };
      })()`);

      // Click real "Đưa bản nháp vào biểu mẫu", THEN edit text, change stance, tick checkbox #rb-hist, switch Heritage tab & back
      // -> verify IDB backup target AND revision are 100% UNCHANGED before intentional Save!
      const afterStage7a = await cdp.eval(`(async () => {
        document.querySelector('[data-act="restorePendingHeritageDraft"]').click();
        // Edit text, change stance, tick 4th rubric checkbox (#rb-hist), switch Heritage tab away & back
        document.getElementById('h-target').value = 'HERITAGE EDITED IN STAGING';
        document.getElementById('h-s1').value = 'STEP_1_EDITED_STAGED';
        document.getElementById('h-stance-support_cond').click();
        document.getElementById('rb-hist').click();
        document.querySelector('[data-act="setHeritageTab"][data-a="stratify"]').click();
        document.querySelector('[data-act="setHeritageTab"][data-a="exercise"]').click();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 150));
        const st = await STORE.idbGet('state');
        const revAfterEdits = (await STORE.idbGet('meta:state_rev'))?.rev ?? null;
        const steps = {};
        for (let i = 1; i <= 9; i++) steps['s' + i] = document.getElementById('h-s' + i)?.value ?? null;
        return {
          domTarget: document.getElementById('h-target')?.value ?? null,
          steps,
          stanceActive: document.querySelector('#her-panel [data-act="setHeritageStance"].active')?.dataset?.a ?? null,
          rbEv: !!document.getElementById('rb-ev')?.checked,
          rbSteel: !!document.getElementById('rb-steel')?.checked,
          rbHist: !!document.getElementById('rb-hist')?.checked,
          rbFals: !!document.getElementById('rb-fals')?.checked,
          revAfterEdits,
          idbStillBackupTarget: st?.heritageDraft?.target ?? null,
          idbWorksStillZero: (st?.heritageWorks || []).length === 0
        };
      })()`);

      // Now intentionally click real "Lưu vào Hồ sơ Phản biện ✓" -> reload -> verify all 15 edited fields persisted in IDB + backup L2 intact
      await cdp.eval(`(async () => {
        document.querySelector('[data-act="submitHeritageWork"]').click();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 200));
      })()`);
      await reloadPage(cdp, 900);
      const afterSave7a = await cdp.eval(`(async () => {
        const st = await STORE.idbGet('state');
        const w = (st?.heritageWorks || [])[0]?.data || null;
        return {
          idbL2: st?.lessonInputs?.L2?.note ?? null,
          worksLen: (st?.heritageWorks || []).length,
          w
        };
      })()`);

      const all9StepsAfterEdit = (obj) => obj && obj.s1 === 'STEP_1_EDITED_STAGED' && [2,3,4,5,6,7,8,9].every(i => obj['s' + i] === `STEP_${i}_DRAFT`);
      check(
        !during7a.toasts.some(t => /Đã lưu bài phân tích 9 bước/.test(t)) &&
        during7a.toasts.some(t => /Đang khôi phục bản sao lưu/.test(t)) &&
        afterRestore7a.idbL2 === 'L2_HERITAGE_BACKUP' &&
        afterRestore7a.idbHeritageTarget === 'BACKUP_HERITAGE_TARGET' &&
        afterRestore7a.idbWorksLen === 0 &&
        afterRestore7a.hasBanner && afterRestore7a.hasRestoreBtn &&
        afterStage7a.domTarget === 'HERITAGE EDITED IN STAGING' && all9StepsAfterEdit(afterStage7a.steps) &&
        afterStage7a.stanceActive === 'support_cond' &&
        afterStage7a.rbEv && afterStage7a.rbSteel && afterStage7a.rbHist && afterStage7a.rbFals &&
        afterStage7a.revAfterEdits === afterRestore7a.rev &&
        afterStage7a.idbStillBackupTarget === 'BACKUP_HERITAGE_TARGET' && afterStage7a.idbWorksStillZero &&
        afterSave7a.idbL2 === 'L2_HERITAGE_BACKUP' && afterSave7a.worksLen === 1 &&
        afterSave7a.w?.target === 'HERITAGE EDITED IN STAGING' && all9StepsAfterEdit(afterSave7a.w) &&
        afterSave7a.w?.stance === 'support_cond' &&
        afterSave7a.w?.rubric?.ev && afterSave7a.w?.rubric?.steel && afterSave7a.w?.rubric?.hist && afterSave7a.w?.rubric?.fals,
        '7a (Di sản 9 bước R5): sửa chữ, đổi lập trường, tick tiêu chí & chuyển tab sau khi đưa nháp vào biểu mẫu KHÔNG ghi đè IDB/rev; bấm Lưu chủ ý lưu đủ 15 trường qua reload',
        { afterRestore7a, afterStage7a, afterSave7a }
      );

      // 7b: Restore rejected by conflict while Heritage form is submitted -> IDB keeps other version, pending draft still recoverable
      await cdp.eval(`(async () => {
        const st = await STORE.idbGet('state');
        st.lessonInputs.L2.note = 'OTHER_VER_HERITAGE_7B';
        await STORE.idbPut('state', st);
        window.__toasts7b = [];
        const origT = UI.toast.bind(UI);
        UI.toast = (m, o) => { window.__toasts7b.push(String(m)); return origT(m, o); };
        await new Promise((acq) => {
          navigator.locks.request('logos_v4_storage_lock', () => new Promise((rel) => { window.__relLock7b = rel; acq(); }));
        });
      })()`);
      await uploadToImportInput(cdp, fBackup7a);
      const wait7b = Date.now() + 5000;
      while (Date.now() < wait7b) {
        if (await cdp.eval(`STORE._pendingImportCount === 1`)) break;
        await new Promise(r => setTimeout(r, 50));
      }
      await cdp.eval(`(() => {
        document.getElementById('h-target').value = 'HERITAGE ON CONFLICT 7B';
        document.getElementById('h-s1').value = 'CONFLICT_S1';
        document.getElementById('h-s8').value = 'CONFLICT_S8';
        document.getElementById('h-stance-support_cond').click();
        document.querySelector('[data-act="submitHeritageWork"]').click();
      })()`);
      await cdp.eval(`(async () => {
        if (window.__relLock7b) window.__relLock7b();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 250));
      })()`);
      const snap7b = await cdp.eval(`(async () => ({
        ro: STORE.isReadOnly(),
        idbL2: (await STORE.idbGet('state'))?.lessonInputs?.L2?.note ?? null,
        pendingTarget: UI._pendingHeritageDraft?.target ?? null,
        pendingStance: UI._pendingHeritageDraft?.stance ?? null,
        hasBanner: !!document.getElementById('h-pending-draft-banner'),
        toasts: window.__toasts7b
      }))()`);
      check(
        snap7b.ro && snap7b.idbL2 === 'OTHER_VER_HERITAGE_7B' &&
        snap7b.pendingTarget === 'HERITAGE ON CONFLICT 7B' &&
        snap7b.pendingStance === 'support_cond' &&
        snap7b.hasBanner &&
        !snap7b.toasts.some(t => /Đã lưu bài phân tích 9 bước/.test(t)) &&
        !snap7b.toasts.some(t => /Đã khôi phục dữ liệu/.test(t)),
        '7b (Di sản 9 bước + restore bị từ chối do xung đột): IDB giữ OTHER_VER_HERITAGE_7B, nháp tạm Di sản vẫn còn để lấy lại, 0 báo thành công giả',
        snap7b
      );

      // 7c (R6): Immediate history.back() / history.forward() after clicking Heritage tab A from tab D (5/5 trials)
      await navFull(cdp, 'about:blank', 100);
      await navFull(cdp, `${origin}/index.html#/heritage/exercise`, 900);
      const backResults = [];
      for (let i = 0; i < 5; i++) {
        const trial = await cdp.eval(`(async () => {
          document.querySelector('[data-act="setHeritageTab"][data-a="stratify"]').click();
          history.back();
          await new Promise(r => setTimeout(r, 120));
          const hashAfterBack = window.location.hash;
          const tabAfterBack = UI.heritageTab;
          const hasTargetAfterBack = !!document.getElementById('h-target');
          history.forward();
          await new Promise(r => setTimeout(r, 120));
          const hashAfterFwd = window.location.hash;
          const tabAfterFwd = UI.heritageTab;
          history.back();
          await new Promise(r => setTimeout(r, 120));
          return { hashAfterBack, tabAfterBack, hasTargetAfterBack, hashAfterFwd, tabAfterFwd };
        })()`);
        backResults.push(trial);
      }
      check(
        backResults.every(r =>
          r.hashAfterBack === '#/heritage/exercise' && r.tabAfterBack === 'exercise' && r.hasTargetAfterBack &&
          r.hashAfterFwd === '#/heritage/stratify' && r.tabAfterFwd === 'stratify'
        ),
        '7c (R6 điều hướng Back/Forward sát chuyển tab): 5/5 lần history.back() & history.forward() cập nhật đúng cả URL lẫn giao diện tab Di sản',
        backResults
      );
    } finally { cdp.close(); }
  });

  console.log(`\n=== KẾT QUẢ LOG-007 CHROME (${browserVer}): ${pass} đạt, ${fail} lỗi ===`);
  process.exit(fail ? 1 : 0);
}

main().catch((e) => { console.error(e); cleanupAll(); process.exit(1); });
