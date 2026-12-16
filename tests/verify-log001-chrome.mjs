#!/usr/bin/env node
/**
 * LOGOS LOG-001 (F01) — Real Chrome Verification Harness
 * Zero external dependencies (Node built-in http, fetch, WebSocket + Chrome DevTools Protocol).
 * Usage: node tests/verify-log001-chrome.mjs [--chrome "path/to/chrome.exe"] [--root "path/to/app"]
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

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
  for (const c of candidates) if (fs.existsSync(c)) return c;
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

const activeProcs = new Set();
const activeServers = new Set();
const activeTempDirs = new Set();

function killProc(proc) {
  if (!proc) return;
  try { proc.kill(); } catch (e) {}
  try { if (!proc.killed) proc.kill('SIGKILL'); } catch (e) {}
  activeProcs.delete(proc);
}

function cleanupAll() {
  for (const p of Array.from(activeProcs)) killProc(p);
  for (const s of Array.from(activeServers)) { try { s.close(); } catch (e) {} activeServers.delete(s); }
  for (const d of Array.from(activeTempDirs)) { try { fs.rmSync(d, { recursive: true, force: true }); } catch (e) {} activeTempDirs.delete(d); }
}

process.on('SIGINT', () => { cleanupAll(); process.exit(130); });
process.on('SIGTERM', () => { cleanupAll(); process.exit(143); });
process.on('exit', cleanupAll);

function isInsideRoot(realRoot, targetPath) {
  const rel = path.relative(realRoot, targetPath);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

function startServer(rootDir) {
  const realRoot = fs.realpathSync(rootDir);
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      let urlPath;
      try { urlPath = decodeURIComponent(String(req.url || '/').split('?')[0]); } catch (e) { res.writeHead(400); res.end('Bad Request'); return; }
      if (urlPath.includes('\0')) { res.writeHead(400); res.end('Bad Request'); return; }
      const rel = (urlPath === '/' || urlPath === '') ? 'index.html' : urlPath.replace(/^\/+/, '');
      const candidate = path.resolve(realRoot, rel);
      if (!isInsideRoot(realRoot, candidate)) { res.writeHead(403); res.end('Forbidden'); return; }
      fs.realpath(candidate, (err, realFile) => {
        if (err) { res.writeHead(404); res.end('Not found'); return; }
        if (!isInsideRoot(realRoot, realFile)) { res.writeHead(403); res.end('Forbidden'); return; }
        fs.readFile(realFile, (rErr, data) => {
          if (rErr) { res.writeHead(500); res.end('Error'); return; }
          res.writeHead(200, { 'Content-Type': MIME[path.extname(realFile).toLowerCase()] || 'application/octet-stream' });
          res.end(data);
        });
      });
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      activeServers.add(server);
      resolve({
        server,
        origin: `http://127.0.0.1:${server.address().port}`,
        close: () => { try { server.close(); } catch (e) {} activeServers.delete(server); }
      });
    });
  });
}

async function fetchJson(url, timeoutMs = 10000) {
  const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

class CDP {
  constructor(wsUrl) { this.wsUrl = wsUrl; this.id = 0; this.pending = new Map(); this.listeners = new Map(); }
  connect(timeoutMs = 10000) {
    return new Promise((res, rej) => {
      let settled = false;
      const timer = setTimeout(() => { if (!settled) { settled = true; rej(new Error('CDP connect timeout')); } }, timeoutMs);
      this.ws = new WebSocket(this.wsUrl);
      this.ws.addEventListener('open', () => { if (!settled) { settled = true; clearTimeout(timer); res(); } });
      this.ws.addEventListener('error', (e) => { if (!settled) { settled = true; clearTimeout(timer); rej(e); } });
      this.ws.addEventListener('message', (ev) => {
        const m = JSON.parse(String(ev.data));
        if (m.id && this.pending.has(m.id)) {
          const p = this.pending.get(m.id); clearTimeout(p.timer); this.pending.delete(m.id);
          if (m.error) p.rej(new Error(m.error.message)); else p.res(m.result);
        } else if (m.method) {
          for (const fn of (this.listeners.get(m.method) || [])) fn(m.params);
        }
      });
    });
  }
  on(m, fn) { if (!this.listeners.has(m)) this.listeners.set(m, []); this.listeners.get(m).push(fn); }
  send(method, params = {}, timeoutMs = 15000) {
    const id = ++this.id;
    return new Promise((res, rej) => {
      const timer = setTimeout(() => { if (this.pending.has(id)) { this.pending.delete(id); rej(new Error(`CDP timeout: ${method}`)); } }, timeoutMs);
      this.pending.set(id, { res, rej, timer });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression, awaitPromise = true, timeoutMs = 15000) {
    const out = await this.send('Runtime.evaluate', { expression, awaitPromise, returnByValue: true }, timeoutMs);
    if (out.exceptionDetails) throw new Error('JS Exception: ' + JSON.stringify(out.exceptionDetails));
    return out.result ? out.result.value : undefined;
  }
  close() {
    for (const [id, p] of Array.from(this.pending.entries())) { clearTimeout(p.timer); this.pending.delete(id); }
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
  let stderr = '';
  const wsUrl = await new Promise((res, rej) => {
    const t = setTimeout(() => { killProc(proc); rej(new Error('Chrome startup timeout: ' + stderr)); }, 15000);
    proc.stderr.on('data', c => { stderr += c; const m = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/); if (m) { clearTimeout(t); res(m[1]); } });
    proc.on('exit', (code) => { clearTimeout(t); activeProcs.delete(proc); rej(new Error(`Chrome exit ${code}: ${stderr}`)); });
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
      return { cdp, targetId: page.id };
    }
    await new Promise(r => setTimeout(r, 100));
  }
  throw new Error('Target not found');
}

async function navWait(cdp, url, waitMs = 1000) {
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

let pass = 0, fail = 0;
function check(cond, msg, detail = null) {
  if (cond) { pass++; console.log(`  ✓ ${msg}`); }
  else { fail++; console.error(`  ✗ ${msg}${detail ? ' :: ' + JSON.stringify(detail) : ''}`); }
}

async function withEnv(fn) {
  const tempProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'logos-log001-'));
  activeTempDirs.add(tempProfile);
  const srv = await startServer(APP_ROOT);
  let chrome;
  try {
    chrome = await launchChrome(tempProfile);
    return await fn({ chrome, origin: srv.origin });
  } finally {
    if (chrome) killProc(chrome.proc);
    srv.close();
    await new Promise(r => setTimeout(r, 350));
    try { fs.rmSync(tempProfile, { recursive: true, force: true }); activeTempDirs.delete(tempProfile); } catch (e) {}
  }
}

async function main() {
  console.log('=== LOGOS LOG-001 (F01) — REAL CHROME VERIFICATION ===');
  console.log(`Node: ${process.version} | App Root: ${APP_ROOT} | Chrome: ${CHROME_PATH}`);
  let browserVer = '';

  // Scenario 1: UI save after simulated old-version write (same _savedAt, mutated digest)
  console.log('\n• Scenario 1: Lưu từ UI sau khi fixture mô phỏng bản cũ ghi cùng _savedAt nhưng đổi digest');
  let exportedRecoveryJsonText = '';
  await withEnv(async ({ chrome, origin }) => {
    browserVer = chrome.browserVersion;
    const { cdp } = await connectTarget(chrome.port);
    try {
      await navWait(cdp, 'about:blank', 150);
      await navWait(cdp, `${origin}/index.html#/lesson/L1/4`, 1000);
      const res = await cdp.eval(`(async () => {
        const readAll = async () => {
          const db = await STORE.openIDB();
          const kv = await new Promise((resolve) => {
            const tx = db.transaction('kv', 'readonly');
            const out = {};
            const cur = tx.objectStore('kv').openCursor();
            cur.onsuccess = () => { if (cur.result) { out[String(cur.result.key)] = cur.result.value; cur.result.continue(); } else resolve(out); };
          });
          const ls = JSON.parse(localStorage.getItem('logos_v12_state') || 'null');
          return {
            idbNote: kv.state?.lessonInputs?.L1?.note ?? null,
            idbCompleted: kv.state?.completed ?? null,
            idbSavedAt: kv.state?._savedAt ?? null,
            idbMeta: kv['meta:state_rev'] || null,
            lsNote: ls?.lessonInputs?.L1?.note ?? null,
            lsSavedAt: ls?._savedAt ?? null,
            conflictPtr: kv['backup:conflict_active'] || null,
            isRO: STORE.isReadOnly(),
            roReason: STORE._readOnlyReason,
            roBannerText: document.querySelector('[role="alert"]')?.textContent?.trim() || null,
            hasRecoveryBtn: !!document.querySelector('[role="alert"] [data-act="exportRecoveryJSON"]')
          };
        };

        const timeline = [];
        const origToast = UI.toast.bind(UI);
        UI.toast = (msg, opts) => { timeline.push({ kind: 'toast', msg }); return origToast(msg, opts); };
        BUS.on('store:saved', p => timeline.push({ kind: 'store:saved', rev: p?.rev }));
        BUS.on('store:save-incomplete', p => timeline.push({ kind: 'store:save-incomplete', reason: p?.reason }));
        BUS.on('store:notify', p => timeline.push({ kind: 'store:notify', msg: p?.msg }));

        let downloadedRecoveryText = '';
        const origCreateObjectURL = URL.createObjectURL.bind(URL);
        URL.createObjectURL = (blob) => {
          if (blob && typeof blob.text === 'function') {
            blob.text().then(t => { if (t.includes('logosRecoveryBundle')) downloadedRecoveryText = t; });
          }
          return origCreateObjectURL(blob);
        };

        // Init UI save -> rev 1
        document.getElementById('ls-note').value = 'LOG001_INIT_NOTE_REV1';
        document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 120));
        const initTimeline = timeline.slice();
        const afterInit = await readAll();

        // Fixture simulating old version writing new note with identical _savedAt & unchanged meta:state_rev
        const db = await STORE.openIDB();
        const st1 = await new Promise(r => { const tx = db.transaction('kv', 'readonly'); const g = tx.objectStore('kv').get('state'); g.onsuccess = () => r(g.result); });
        const mutated = JSON.parse(JSON.stringify(st1));
        mutated.completed = ['L1'];
        mutated.lessonInputs.L1.note = 'LOG001_OLD_VERSION_NOTE_MUST_SURVIVE';
        await new Promise((r, j) => { const tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(mutated, 'state'); tx.oncomplete = r; tx.onerror = j; });
        const beforeUiSave = await readAll();
        timeline.length = 0;

        // Normal UI save -> must wait for commit and NOT toast "Đã lưu ghi chú."
        document.getElementById('ls-note').value = 'LOG001_CURRENT_TAB_OVERWRITE_ATTEMPT';
        document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 200));
        const conflictTimeline = timeline.slice();
        const afterUiSave = await readAll();

        // Click real "Xuất gói khôi phục (.json)" button
        document.querySelector('[role="alert"] [data-act="exportRecoveryJSON"]').click();
        await new Promise(r => setTimeout(r, 250));

        // Confirm hard_reset refuses to delete conflicting state
        const hrRes = await STORE.commitState(null, { mode: 'hard_reset' });
        const afterHardResetAttempt = await readAll();

        return { afterInit, initTimeline, beforeUiSave, afterUiSave, conflictTimeline, downloadedRecoveryText, hrRes, afterHardResetAttempt };
      })()`);

      exportedRecoveryJsonText = res.downloadedRecoveryText || '';
      const conflictToasts = res.conflictTimeline.filter(e => e.kind === 'toast').map(e => e.msg);
      const savedIdx = res.initTimeline.findIndex(e => e.kind === 'store:saved');
      const okToastIdx = res.initTimeline.findIndex(e => e.kind === 'toast' && e.msg === 'Đã lưu ghi chú.');

      check(savedIdx >= 0 && okToastIdx > savedIdx, `Ca lưu thành công chỉ báo "Đã lưu ghi chú." SAU khi store:saved xác nhận (savedIdx=${savedIdx}, toastIdx=${okToastIdx})`, res.initTimeline);
      check(res.afterUiSave.isRO && res.afterUiSave.roReason === 'confirmed_out_of_protocol_state', 'Phát hiện xung đột cùng _savedAt / lệch digest và khóa Read-Only', res.afterUiSave);
      check(
        res.afterUiSave.idbNote === 'LOG001_OLD_VERSION_NOTE_MUST_SURVIVE' &&
        JSON.stringify(res.afterUiSave.idbCompleted) === JSON.stringify(['L1']) &&
        res.afterUiSave.idbMeta.rev === 1 &&
        res.afterUiSave.idbMeta.stateDigest === res.beforeUiSave.idbMeta.stateDigest &&
        res.afterUiSave.lsNote === 'LOG001_INIT_NOTE_REV1',
        'Giữ nguyên ghi chú bản cũ trong IDB, giữ nguyên meta rev=1 và giữ nguyên localStorage mirror',
        { before: res.beforeUiSave, after: res.afterUiSave }
      );
      check(
        !conflictToasts.includes('Đã lưu ghi chú.') &&
        conflictToasts.some(m => /Lưu chưa hoàn tất/i.test(m)) &&
        res.conflictTimeline.some(e => e.kind === 'store:save-incomplete' && e.reason === 'confirmed_out_of_protocol_state') &&
        res.afterUiSave.hasRecoveryBtn,
        `Ca xung đột KHÔNG báo "Đã lưu ghi chú.", chỉ báo "Lưu chưa hoàn tất" + banner Read-Only (toasts=${JSON.stringify(conflictToasts)})`,
        res.conflictTimeline
      );
      check(
        exportedRecoveryJsonText.includes('logosRecoveryBundle') &&
        exportedRecoveryJsonText.includes('LOG001_OLD_VERSION_NOTE_MUST_SURVIVE') &&
        exportedRecoveryJsonText.includes('LOG001_CURRENT_TAB_OVERWRITE_ATTEMPT'),
        'Bấm nút thật "Xuất gói khôi phục (.json)" tải ra tệp chứa cả ghi chú bản cũ trong IDB lẫn ghi chú đang nhập'
      );
      check(!res.hrRes.ok && res.afterHardResetAttempt.idbNote === 'LOG001_OLD_VERSION_NOTE_MUST_SURVIVE', 'hard_reset từ chối xóa nhầm dữ liệu xung đột', res.hrRes);
    } finally { cdp.close(); }
  });

  // Scenario 2: No-metadata state appears after tab booted on empty IDB
  console.log('\n• Scenario 2: Bản ghi không có metadata xuất hiện sau khi tab đã khởi tạo');
  await withEnv(async ({ chrome, origin }) => {
    const { cdp } = await connectTarget(chrome.port);
    try {
      // Full page reload onto legacy profile (navigating via about:blank avoids same-document hashchange)
      await navWait(cdp, 'about:blank', 150);
      await navWait(cdp, `${origin}/index.html#/lesson/L1/4`, 1000);
      const res = await cdp.eval(`(async () => {
        const db = await STORE.openIDB();
        const lateSt = Object.assign(STORE.defaults(), { _savedAt: 1700000088888, completed: ['L2'] });
        lateSt.lessonInputs.L1 = { initText: '', initConf: 60, postText: '', postConf: 60, note: 'LOG001_NO_META_LATE_WRITE' };
        await new Promise((r, j) => { const tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(lateSt, 'state'); tx.oncomplete = r; tx.onerror = j; });

        document.getElementById('ls-note').value = 'LOG001_OVERWRITE_NO_META';
        document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 150));

        const stAfter = await STORE.idbGet('state');
        return { isRO: STORE.isReadOnly(), roReason: STORE._readOnlyReason, idbNote: stAfter?.lessonInputs?.L1?.note ?? null };
      })()`);
      check(res.isRO && res.roReason === 'confirmed_out_of_protocol_state' && res.idbNote === 'LOG001_NO_META_LATE_WRITE', 'Chặn ghi đè bản ghi không có metadata xuất hiện sau boot và giữ nguyên ghi chú', res);
    } finally { cdp.close(); }
  });

  // Scenario 3: Data reappears after tombstone (deleted: true)
  console.log('\n• Scenario 3: Dữ liệu xuất hiện lại sau tombstone (deleted: true)');
  await withEnv(async ({ chrome, origin }) => {
    const { cdp } = await connectTarget(chrome.port);
    try {
      // Full page reload onto legacy profile (navigating via about:blank avoids same-document hashchange)
      await navWait(cdp, 'about:blank', 150);
      await navWait(cdp, `${origin}/index.html#/lesson/L1/4`, 1000);
      const res = await cdp.eval(`(async () => {
        document.getElementById('ls-note').value = 'BEFORE_RESET';
        document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click();
        if (STORE._commitChain) await STORE._commitChain;
        await STORE.commitState(null, { mode: 'hard_reset' });

        // Old version writes state back while meta:state_rev has deleted: true
        const db = await STORE.openIDB();
        const revived = Object.assign(STORE.defaults(), { _savedAt: 1700000099999, completed: ['L4'] });
        revived.lessonInputs.L1 = { initText: '', initConf: 60, postText: '', postConf: 60, note: 'LOG001_REVIVED_AFTER_TOMBSTONE' };
        await new Promise((r, j) => { const tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(revived, 'state'); tx.oncomplete = r; tx.onerror = j; });

        document.getElementById('ls-note').value = 'OVERWRITE_REVIVED';
        document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 150));

        const stAfter = await STORE.idbGet('state');
        return { isRO: STORE.isReadOnly(), roReason: STORE._readOnlyReason, idbNote: stAfter?.lessonInputs?.L1?.note ?? null };
      })()`);
      check(res.isRO && res.roReason === 'confirmed_out_of_protocol_state' && res.idbNote === 'LOG001_REVIVED_AFTER_TOMBSTONE', 'Chặn lưu khi dữ liệu tái xuất sau tombstone và giữ nguyên dữ liệu', res);

      // Reload fresh tab to confirm hydrateFromIDB also catches tombstone violation
      // Full page reload onto legacy profile (navigating via about:blank avoids same-document hashchange)
      await navWait(cdp, 'about:blank', 150);
      await navWait(cdp, `${origin}/index.html#/lesson/L1/4`, 1000);
      const bootRes = await cdp.eval(`({ isRO: STORE.isReadOnly(), roReason: STORE._readOnlyReason })`);
      check(bootRes.isRO && bootRes.roReason === 'confirmed_out_of_protocol_state', 'Tab mới mở lại cũng phát hiện dữ liệu tái xuất sau tombstone và khóa Read-Only', bootRes);
    } finally { cdp.close(); }
  });

  // Scenario 4: Two tabs same protocol + single-tab regression
  console.log('\n• Scenario 4: Hai tab cùng giao thức (Tab 1 lưu hợp lệ, Tab 2 cũ bị chặn) + hồi quy đơn tab');
  await withEnv(async ({ chrome, origin }) => {
    const browserCdp = new CDP(chrome.browserWsUrl);
    await browserCdp.connect();
    const { cdp: tab1 } = await connectTarget(chrome.port);
    let tab2;
    try {
      await navWait(tab1, `${origin}/index.html#/lesson/L1/4`, 1000);
      await tab1.eval(`(async () => {
        document.getElementById('ls-note').value = 'TAB1_REV1';
        document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click();
        if (STORE._commitChain) await STORE._commitChain;
      })()`);

      const created = await browserCdp.send('Target.createTarget', { url: 'about:blank' });
      ({ cdp: tab2 } = await connectTarget(chrome.port, created.targetId));
      await navWait(tab2, `${origin}/index.html#/lesson/L1/4`, 1000);

      // Tab 1 commits rev 2
      const t1Res = await tab1.eval(`(async () => {
        document.getElementById('ls-note').value = 'TAB1_REV2_VALID';
        document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click();
        if (STORE._commitChain) await STORE._commitChain;
        return { isRO: STORE.isReadOnly(), meta: await STORE.idbGet('meta:state_rev') };
      })()`);

      // Tab 2 (still on rev 1) attempts UI save
      const t2Res = await tab2.eval(`(async () => {
        document.getElementById('ls-note').value = 'TAB2_STALE_OVERWRITE';
        document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 150));
        const st = await STORE.idbGet('state');
        const meta = await STORE.idbGet('meta:state_rev');
        const ls = JSON.parse(localStorage.getItem('logos_v12_state') || 'null');
        return { isRO: STORE.isReadOnly(), roReason: STORE._readOnlyReason, idbNote: st?.lessonInputs?.L1?.note, lsNote: ls?.lessonInputs?.L1?.note, rev: meta?.rev };
      })()`);

      check(!t1Res.isRO && t1Res.meta?.rev === 2, 'Tab 1 lưu hợp lệ lên rev=2', t1Res);
      check(t2Res.isRO && t2Res.roReason === 'stale_tab' && t2Res.idbNote === 'TAB1_REV2_VALID' && t2Res.lsNote === 'TAB1_REV2_VALID' && t2Res.rev === 2, 'Tab 2 giữ rev=1 bị chặn stale_tab, không ghi đè rev=2 của Tab 1', t2Res);

      // Close Tab 2 and verify single tab opening with current profile continues saving normally
      tab2.close(); tab2 = null;
      await browserCdp.send('Target.closeTarget', { targetId: created.targetId });
      await navWait(tab1, `${origin}/index.html#/lesson/L1/4`, 1000);
      const singleRes = await tab1.eval(`(async () => {
        document.getElementById('ls-note').value = 'SINGLE_TAB_REV3_OK';
        document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click();
        if (STORE._commitChain) await STORE._commitChain;
        const st = await STORE.idbGet('state');
        const meta = await STORE.idbGet('meta:state_rev');
        return { isRO: STORE.isReadOnly(), idbNote: st?.lessonInputs?.L1?.note, rev: meta?.rev };
      })()`);
      check(!singleRes.isRO && singleRes.idbNote === 'SINGLE_TAB_REV3_OK' && singleRes.rev === 3, 'Hồi quy đơn tab mở hồ sơ hiện hành tiếp tục lưu bình thường lên rev=3', singleRes);
    } finally {
      if (tab2) tab2.close();
      tab1.close();
      browserCdp.close();
    }
  });

  // Scenario 5: Consistent legacy profile upgrade + confirmed hardReset keeping rescue backup
  console.log('\n• Scenario 5: Hồ sơ legacy nhất quán nâng cấp giao thức + hardReset giữ backup cứu hộ');
  await withEnv(async ({ chrome, origin }) => {
    const { cdp } = await connectTarget(chrome.port);
    try {
      await navWait(cdp, `${origin}/index.html`, 800);
      await cdp.eval(`(async () => {
        const legacy = Object.assign(STORE.defaults(), { _savedAt: 1700000055555, theme: 'dark', completed: ['L1'] });
        legacy.lessonInputs.L1 = { initText: '', initConf: 60, postText: '', postConf: 60, note: 'LEGACY_CHROME_NOTE' };
        legacy.journal.push({ id: 'j_leg_chrome', date: '2026-12-01', topic: 'Legacy', before: 'B', beforeConf: 70, evidence: 'E', after: 'A', afterConf: 50, falsifier: 'F' });
        localStorage.setItem('logos_v12_state', JSON.stringify(legacy));
        const db = await STORE.openIDB();
        await new Promise((r, j) => {
          const tx = db.transaction('kv', 'readwrite');
          tx.objectStore('kv').delete('meta:state_rev');
          tx.objectStore('kv').put(legacy, 'state');
          tx.objectStore('kv').put({ marker: 'LOG001_RESCUE_BACKUP', savedAt: 1 }, 'backup:log001_chrome_rescue');
          tx.oncomplete = r; tx.onerror = j;
        });
      })()`);

      // Full page reload onto legacy profile (navigating via about:blank avoids same-document hashchange)
      await navWait(cdp, 'about:blank', 150);
      await navWait(cdp, `${origin}/index.html#/lesson/L1/4`, 1000);
      const upg = await cdp.eval(`(async () => {
        document.getElementById('ls-note').value = 'LEGACY_UPGRADED_NOTE';
        document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click();
        if (STORE._commitChain) await STORE._commitChain;
        const st = await STORE.idbGet('state');
        const meta = await STORE.idbGet('meta:state_rev');
        const bk = await STORE.idbGet('backup:log001_chrome_rescue');
        return {
          isRO: STORE.isReadOnly(),
          rev: meta?.rev,
          hasValidEpoch: /^re1_[0-9a-f]{32}$/.test(meta?.revEpochId || ''),
          theme: st?.theme,
          note: st?.lessonInputs?.L1?.note,
          hasLegacyJournal: (st?.journal || []).some(j => j.id === 'j_leg_chrome'),
          backupMarker: bk?.marker ?? null
        };
      })()`);
      check(
        !upg.isRO && upg.rev === 1 && upg.hasValidEpoch && upg.theme === 'dark' &&
        upg.note === 'LEGACY_UPGRADED_NOTE' && upg.hasLegacyJournal && upg.backupMarker === 'LOG001_RESCUE_BACKUP',
        'Hồ sơ legacy nhất quán chuyển sang giao thức rev=1, giữ nguyên ghi chú/nhật ký/theme và backup cứu hộ',
        upg
      );

      // Confirmed hard_reset via commitState('hard_reset') (same path as UI.ACTIONS.hardReset without racing reload)
      const hr = await cdp.eval(`(async () => {
        const r = await STORE.commitState(null, { mode: 'hard_reset' });
        const st = await STORE.idbGet('state');
        const meta = await STORE.idbGet('meta:state_rev');
        const bk = await STORE.idbGet('backup:log001_chrome_rescue');
        const ls = localStorage.getItem('logos_v12_state');
        return { ok: r?.ok, st, meta, bk, ls };
      })()`);
      check(
        hr.ok === true && hr.st === null && hr.meta?.deleted === true && hr.meta?.rev === 2 &&
        hr.ls === null && hr.bk?.marker === 'LOG001_RESCUE_BACKUP',
        'hard_reset có chủ đích xóa state & localStorage, ghi tombstone rev=2 và bảo toàn backup cứu hộ',
        hr
      );
    } finally { cdp.close(); }
  });

  // Scenario 6 (R2): Importing downloaded recovery bundle via real "Khôi phục (.json)" input MUST be rejected without overwriting existing profile; regular JSON backup control succeeds
  console.log('\n• Scenario 6 (R2): Nhập gói khôi phục qua input "Khôi phục (.json)" bị từ chối & giữ nguyên hồ sơ; đối chứng nhập backup JSON thường');
  await withEnv(async ({ chrome, origin }) => {
    const { cdp } = await connectTarget(chrome.port);
    try {
      await navWait(cdp, 'about:blank', 150);
      await navWait(cdp, `${origin}/index.html#/lesson/L1/4`, 1000);
      const res = await cdp.eval(`(async () => {
        const readSnapshot = async () => {
          const db = await STORE.openIDB();
          const kv = await new Promise((resolve) => {
            const tx = db.transaction('kv', 'readonly');
            const out = {};
            const cur = tx.objectStore('kv').openCursor();
            cur.onsuccess = () => { if (cur.result) { out[String(cur.result.key)] = cur.result.value; cur.result.continue(); } else resolve(out); };
          });
          return {
            kv,
            lsRaw: localStorage.getItem('logos_v12_state'),
            memNote: STORE.state?.lessonInputs?.L1?.note ?? null
          };
        };

        // Seed existing learner profile at rev 1 + control backup
        document.getElementById('ls-note').value = 'EXISTING_LEARNER_NOTE';
        document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click();
        if (STORE._commitChain) await STORE._commitChain;
        await STORE.idbPut('backup:log001_s6_ctrl', { marker: 'KEEP_S6', savedAt: 1 });
        const before = await readSnapshot();

        const toasts = [];
        const origToast = UI.toast.bind(UI);
        UI.toast = (msg, opts) => { toasts.push(msg); return origToast(msg, opts); };

        const feedImportFile = async (filename, text) => {
          const inp = document.getElementById('import-json-input');
          const dt = new DataTransfer();
          dt.items.add(new File([text], filename, { type: 'application/json' }));
          inp.files = dt.files;
          inp.dispatchEvent(new Event('change', { bubbles: true }));
          await new Promise(r => setTimeout(r, 350));
          if (STORE._commitChain) await STORE._commitChain;
          await new Promise(r => setTimeout(r, 150));
        };

        // 1. Feed the real downloaded recovery bundle from Scenario 1
        await feedImportFile('logos-v4.0.0-recovery.json', ${JSON.stringify(exportedRecoveryJsonText)});
        const afterBundle = await readSnapshot();
        const bundleToasts = toasts.slice();

        // 2. Control: feed a regular JSON backup
        toasts.length = 0;
        const regObj = Object.assign(STORE.defaults(), { theme: 'dark', completed: ['L1'] });
        regObj.lessonInputs.L1 = { initText: '', initConf: 60, postText: '', postConf: 60, note: 'CONTROL_REGULAR_BACKUP_NOTE' };
        await feedImportFile('logos-v4.0.0-backup.json', JSON.stringify(regObj));
        const afterRegular = await readSnapshot();
        const regularToasts = toasts.slice();

        return { before, afterBundle, bundleToasts, afterRegular, regularToasts };
      })()`);

      check(
        res.bundleToasts.some(m => /Từ chối nhập trực tiếp|logosRecoveryBundle/i.test(m)) &&
        !res.bundleToasts.some(m => /Đã khôi phục dữ liệu/i.test(m)),
        `Từ chối rõ ràng khi chọn gói khôi phục qua "Khôi phục (.json)" (toasts=${JSON.stringify(res.bundleToasts)})`
      );
      check(
        JSON.stringify(res.afterBundle.kv) === JSON.stringify(res.before.kv) &&
        res.afterBundle.lsRaw === res.before.lsRaw &&
        res.afterBundle.memNote === 'EXISTING_LEARNER_NOTE' &&
        res.afterBundle.kv['meta:state_rev'].rev === 1,
        'Toàn bộ bản ghi IDB, metadata rev=1, localStorage mirror và nội dung đang mở giữ nguyên 100%'
      );
      check(
        res.regularToasts.some(m => /Đã khôi phục dữ liệu/i.test(m)) &&
        res.afterRegular.kv.state?.lessonInputs?.L1?.note === 'CONTROL_REGULAR_BACKUP_NOTE' &&
        res.afterRegular.kv['meta:state_rev']?.rev === 2 &&
        res.afterRegular.memNote === 'CONTROL_REGULAR_BACKUP_NOTE',
        `Đối chứng tệp JSON backup thông thường vẫn nhập thành công lên rev=2 (toasts=${JSON.stringify(res.regularToasts)})`
      );
    } finally { cdp.close(); }
  });

  // Scenario 7 (R2): saveLessonFinal toast order & read-back when primary IDB succeeds but localStorage mirror fails
  console.log('\n• Scenario 7 (R2): Thứ tự thông báo & hồi đọc khi nơi lưu chính (IDB) thành công nhưng localStorage mirror thất bại');
  await withEnv(async ({ chrome, origin }) => {
    const { cdp } = await connectTarget(chrome.port);
    try {
      await navWait(cdp, 'about:blank', 150);
      await navWait(cdp, `${origin}/index.html#/lesson/L1/4`, 1000);
      const res = await cdp.eval(`(async () => {
        const timeline = [];
        const origToast = UI.toast.bind(UI);
        UI.toast = (msg, opts) => { timeline.push({ kind: 'toast', msg }); return origToast(msg, opts); };
        BUS.on('store:saved', p => timeline.push({ kind: 'store:saved', rev: p?.rev }));
        BUS.on('store:save-incomplete', p => timeline.push({ kind: 'store:save-incomplete', reason: p?.reason }));

        // Step 1: Normal save -> rev 1
        document.getElementById('ls-note').value = 'MIRROR_TEST_REV1';
        document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 120));

        // Step 2: Force localStorage.setItem to throw QuotaExceededError on next mirror write
        timeline.length = 0;
        const origSetItem = Storage.prototype.setItem;
        Storage.prototype.setItem = function(k, v) {
          if (String(k) === STORE.KEY) throw new DOMException('Quota exceeded', 'QuotaExceededError');
          return origSetItem.call(this, k, v);
        };
        try {
          document.getElementById('ls-note').value = 'MIRROR_FAIL_IDB_OK_REV2';
          document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click();
          if (STORE._commitChain) await STORE._commitChain;
          await new Promise(r => setTimeout(r, 150));
        } finally {
          Storage.prototype.setItem = origSetItem;
        }

        const idbSt = await STORE.idbGet('state');
        const idbMeta = await STORE.idbGet('meta:state_rev');
        const lsSt = JSON.parse(localStorage.getItem('logos_v12_state') || 'null');
        return {
          timeline,
          idbNote: idbSt?.lessonInputs?.L1?.note ?? null,
          idbRev: idbMeta?.rev ?? null,
          lsNote: lsSt?.lessonInputs?.L1?.note ?? null
        };
      })()`);

      const toasts = res.timeline.filter(e => e.kind === 'toast').map(e => e.msg);
      check(
        !toasts.includes('Đã lưu ghi chú.') &&
        toasts.some(m => /localStorage đầy.*IndexedDB/i.test(m)) &&
        res.timeline.some(e => e.kind === 'store:save-incomplete' && e.reason === 'ls_mirror_failed') &&
        !res.timeline.some(e => e.kind === 'store:saved'),
        `Mirror thất bại: phản hồi đúng cảnh báo riêng (KHÔNG phát "Đã lưu ghi chú." hay store:saved; toasts=${JSON.stringify(toasts)})`,
        res.timeline
      );
      check(
        res.idbNote === 'MIRROR_FAIL_IDB_OK_REV2' && res.idbRev === 2 && res.lsNote === 'MIRROR_TEST_REV1',
        `Hồi đọc xác nhận IDB đã lưu rev=2 (${res.idbNote}) còn LS mirror vẫn giữ bản cũ (${res.lsNote})`,
        res
      );
    } finally { cdp.close(); }
  });

  // Scenario 8 (R3): Typing while saveLessonFinal is waiting on held Web Lock (success, conflict, mirror fail + complete, switch to L2)
  console.log('\n• Scenario 8 (R3): Gõ thêm chữ trong lúc chờ khóa Web Locks (thành công, xung đột, mirror lỗi + Hoàn thành, chuyển bài)');

  // 8a: Lock held -> submit "SUBMITTED NOTE" -> type "NEW TEXT TYPED WHILE SAVING" -> release -> IDB has SUBMITTED NOTE (rev 2), input keeps NEW TEXT, next save commits NEW TEXT (rev 3)
  await withEnv(async ({ chrome, origin }) => {
    const { cdp } = await connectTarget(chrome.port);
    try {
      await navWait(cdp, 'about:blank', 150);
      await navWait(cdp, `${origin}/index.html#/lesson/L1/4`, 1000);
      const res = await cdp.eval(`(async () => {
        const timeline = [];
        const origToast = UI.toast.bind(UI);
        UI.toast = (msg, opts) => { timeline.push({ kind: 'toast', msg }); return origToast(msg, opts); };
        BUS.on('store:saved', p => timeline.push({ kind: 'store:saved', rev: p?.rev }));

        // Step 1: Save "LAST CONFIRMED" -> rev 1
        document.getElementById('ls-note').value = 'LAST CONFIRMED';
        document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 80));
        timeline.length = 0;

        // Step 2: Hold Web Lock, submit "SUBMITTED NOTE", type "NEW TEXT TYPED WHILE SAVING" while held
        let releaseLock;
        const lockAcquired = new Promise((acq) => {
          navigator.locks.request('logos_v4_storage_lock', () => new Promise((rel) => {
            releaseLock = rel;
            acq();
          }));
        });
        await lockAcquired;

        document.getElementById('ls-note').value = 'SUBMITTED NOTE';
        document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click();
        await new Promise(r => setTimeout(r, 50));
        document.getElementById('ls-note').value = 'NEW TEXT TYPED WHILE SAVING';
        const toastBeforeRelease = timeline.filter(e => e.kind === 'toast').length;

        // Release lock & wait for commit + UI update
        releaseLock();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 150));

        const idbAfterFirst = await STORE.idbGet('state');
        const metaAfterFirst = await STORE.idbGet('meta:state_rev');
        const inputAfterFirst = document.getElementById('ls-note')?.value ?? null;
        const firstTimeline = timeline.slice();

        // Step 3: Next Save commits "NEW TEXT TYPED WHILE SAVING" -> rev 3
        timeline.length = 0;
        document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 150));
        const idbAfterSecond = await STORE.idbGet('state');
        const metaAfterSecond = await STORE.idbGet('meta:state_rev');

        return {
          toastBeforeRelease,
          idbNote1: idbAfterFirst?.lessonInputs?.L1?.note ?? null,
          rev1: metaAfterFirst?.rev ?? null,
          inputAfterFirst,
          firstTimeline,
          idbNote2: idbAfterSecond?.lessonInputs?.L1?.note ?? null,
          rev2: metaAfterSecond?.rev ?? null
        };
      })()`);

      const savedIdx = res.firstTimeline.findIndex(e => e.kind === 'store:saved' && e.rev === 2);
      const toastIdx = res.firstTimeline.findIndex(e => e.kind === 'toast' && e.msg === 'Đã lưu ghi chú.');
      check(
        res.toastBeforeRelease === 0 && savedIdx >= 0 && toastIdx > savedIdx &&
        res.idbNote1 === 'SUBMITTED NOTE' && res.rev1 === 2 &&
        res.inputAfterFirst === 'NEW TEXT TYPED WHILE SAVING' &&
        res.idbNote2 === 'NEW TEXT TYPED WHILE SAVING' && res.rev2 === 3,
        '8a (Thành công khi giữ khóa): IDB lưu SUBMITTED NOTE (rev 2), ô nhập giữ NEW TEXT TYPED WHILE SAVING, lần bấm sau lưu lên rev 3 và toast đúng sau xác nhận',
        res
      );
    } finally { cdp.close(); }
  });

  // 8b: Conflict while lock held -> old version state & mirror preserved, live typed text kept in input AND in downloaded recovery bundle
  await withEnv(async ({ chrome, origin }) => {
    const { cdp } = await connectTarget(chrome.port);
    try {
      await navWait(cdp, 'about:blank', 150);
      await navWait(cdp, `${origin}/index.html#/lesson/L1/4`, 1000);
      const res = await cdp.eval(`(async () => {
        const toasts = [];
        const origToast = UI.toast.bind(UI);
        UI.toast = (msg, opts) => { toasts.push(msg); return origToast(msg, opts); };

        let downloadedRecovery = '';
        const origCreateObjectURL = URL.createObjectURL.bind(URL);
        URL.createObjectURL = (blob) => {
          if (blob && typeof blob.text === 'function') {
            blob.text().then(t => { if (t.includes('logosRecoveryBundle')) downloadedRecovery = t; });
          }
          return origCreateObjectURL(blob);
        };

        document.getElementById('ls-note').value = 'LAST CONFIRMED';
        document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 80));

        // Fixture simulating old version mutating IDB state with same _savedAt & unchanged meta
        const db = await STORE.openIDB();
        const st1 = await new Promise(r => { const tx = db.transaction('kv', 'readonly'); const g = tx.objectStore('kv').get('state'); g.onsuccess = () => r(g.result); });
        const oldVer = JSON.parse(JSON.stringify(st1));
        oldVer.lessonInputs.L1.note = 'OLD VERSION NOTE R3';
        await new Promise((r, j) => { const tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(oldVer, 'state'); tx.oncomplete = r; tx.onerror = j; });
        toasts.length = 0;

        // Hold lock, submit "SUBMITTED NOTE", type "NEW TEXT TYPED WHILE SAVING"
        let releaseLock;
        const lockAcquired = new Promise((acq) => {
          navigator.locks.request('logos_v4_storage_lock', () => new Promise((rel) => { releaseLock = rel; acq(); }));
        });
        await lockAcquired;

        document.getElementById('ls-note').value = 'SUBMITTED NOTE';
        document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click();
        await new Promise(r => setTimeout(r, 50));
        document.getElementById('ls-note').value = 'NEW TEXT TYPED WHILE SAVING';
        releaseLock();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 200));

        const inputAfterRo = document.getElementById('ls-note')?.value ?? null;
        const idbAfter = await STORE.idbGet('state');
        const metaAfter = await STORE.idbGet('meta:state_rev');
        const lsAfter = JSON.parse(localStorage.getItem('logos_v12_state') || 'null');

        // Download recovery bundle via real button
        document.querySelector('[role="alert"] [data-act="exportRecoveryJSON"]').click();
        await new Promise(r => setTimeout(r, 250));

        return {
          toasts,
          isRO: STORE.isReadOnly(),
          inputAfterRo,
          idbNote: idbAfter?.lessonInputs?.L1?.note ?? null,
          rev: metaAfter?.rev ?? null,
          lsNote: lsAfter?.lessonInputs?.L1?.note ?? null,
          downloadedRecovery
        };
      })()`);

      let parsedBundle = null;
      try { parsedBundle = JSON.parse(res.downloadedRecovery); } catch (e) {}
      check(
        res.isRO &&
        !res.toasts.includes('Đã lưu ghi chú.') &&
        res.idbNote === 'OLD VERSION NOTE R3' &&
        res.rev === 1 &&
        res.lsNote === 'LAST CONFIRMED' &&
        res.inputAfterRo === 'NEW TEXT TYPED WHILE SAVING' &&
        parsedBundle?.currentMemoryState?.lessonInputs?.L1?.note === 'NEW TEXT TYPED WHILE SAVING' &&
        parsedBundle?.idb?.state?.lessonInputs?.L1?.note === 'OLD VERSION NOTE R3',
        '8b (Xung đột khi giữ khóa): giữ nguyên IDB/mirror bản cũ, ô nhập & gói khôi phục tải từ nút thật chứa đúng NEW TEXT TYPED WHILE SAVING',
        { isRO: res.isRO, inputAfterRo: res.inputAfterRo, idbNote: res.idbNote, lsNote: res.lsNote, memInBundle: parsedBundle?.currentMemoryState?.lessonInputs?.L1?.note }
      );
    } finally { cdp.close(); }
  });

  // 8c: Mirror fail + Complete (saveLessonFinal(true)) while lock held & typing
  await withEnv(async ({ chrome, origin }) => {
    const { cdp } = await connectTarget(chrome.port);
    try {
      await navWait(cdp, 'about:blank', 150);
      await navWait(cdp, `${origin}/index.html#/lesson/L1/4`, 1000);
      const res = await cdp.eval(`(async () => {
        const toasts = [];
        const origToast = UI.toast.bind(UI);
        UI.toast = (msg, opts) => { toasts.push(msg); return origToast(msg, opts); };

        document.getElementById('ls-note').value = 'LAST CONFIRMED';
        document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 80));

        // Part 1: Mirror fail on Complete while typing
        toasts.length = 0;
        let releaseLock1;
        await new Promise((acq) => {
          navigator.locks.request('logos_v4_storage_lock', () => new Promise((rel) => { releaseLock1 = rel; acq(); }));
        });
        const origSetItem = Storage.prototype.setItem;
        Storage.prototype.setItem = function(k, v) {
          if (String(k) === STORE.KEY) throw new DOMException('Quota exceeded', 'QuotaExceededError');
          return origSetItem.call(this, k, v);
        };
        document.getElementById('ls-note').value = 'SUBMITTED COMPLETE MIRROR FAIL';
        document.querySelector('[data-act="saveLessonFinal"][data-a="true"]').click();
        await new Promise(r => setTimeout(r, 50));
        document.getElementById('ls-note').value = 'TYPED DURING MIRROR FAIL COMPLETE';
        releaseLock1();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 150));
        Storage.prototype.setItem = origSetItem;

        const mirrorFailSnap = {
          toasts: toasts.slice(),
          inputVal: document.getElementById('ls-note')?.value ?? null,
          idbNote: (await STORE.idbGet('state'))?.lessonInputs?.L1?.note ?? null,
          idbCompleted: (await STORE.idbGet('state'))?.completed ?? null,
          lsNote: JSON.parse(localStorage.getItem('logos_v12_state') || 'null')?.lessonInputs?.L1?.note ?? null
        };

        // Part 2: Complete succeeds while typing -> keeps newly typed text and opens recall checkpoint modal
        toasts.length = 0;
        let releaseLock2;
        await new Promise((acq) => {
          navigator.locks.request('logos_v4_storage_lock', () => new Promise((rel) => { releaseLock2 = rel; acq(); }));
        });
        document.querySelector('[data-act="saveLessonFinal"][data-a="true"]').click();
        await new Promise(r => setTimeout(r, 50));
        document.getElementById('ls-note').value = 'TYPED DURING COMPLETE OK';
        releaseLock2();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 150));

        const completeOkSnap = {
          toasts: toasts.slice(),
          inputVal: document.getElementById('ls-note')?.value ?? null,
          idbNote: (await STORE.idbGet('state'))?.lessonInputs?.L1?.note ?? null,
          modalOpen: document.getElementById('modal-root')?.classList.contains('open') || false
        };
        return { mirrorFailSnap, completeOkSnap };
      })()`);

      check(
        !res.mirrorFailSnap.toasts.some(m => /Đã hoàn thành|Đã lưu ghi chú/i.test(m)) &&
        res.mirrorFailSnap.toasts.some(m => /localStorage đầy.*IndexedDB/i.test(m)) &&
        res.mirrorFailSnap.idbNote === 'SUBMITTED COMPLETE MIRROR FAIL' &&
        res.mirrorFailSnap.lsNote === 'LAST CONFIRMED' &&
        res.mirrorFailSnap.inputVal === 'TYPED DURING MIRROR FAIL COMPLETE',
        '8c.1 (IDB ok / mirror lỗi khi Hoàn thành): giữ chữ vừa gõ, báo đúng lỗi mirror, không báo thành công giả',
        res.mirrorFailSnap
      );
      check(
        res.completeOkSnap.toasts.some(m => /Đã hoàn thành/i.test(m)) &&
        res.completeOkSnap.idbNote === 'TYPED DURING MIRROR FAIL COMPLETE' &&
        res.completeOkSnap.inputVal === 'TYPED DURING COMPLETE OK' &&
        res.completeOkSnap.modalOpen === true,
        '8c.2 (Hoàn thành thành công khi giữ khóa): IDB lưu bản bấm lưu, ô nhập giữ chữ gõ thêm và mở checkpoint',
        res.completeOkSnap
      );
    } finally { cdp.close(); }
  });

  // 8d: Switch to lesson L2 while L1's saveLessonFinal(true) is pending on lock
  await withEnv(async ({ chrome, origin }) => {
    const { cdp } = await connectTarget(chrome.port);
    try {
      await navWait(cdp, 'about:blank', 150);
      await navWait(cdp, `${origin}/index.html#/lesson/L1/4`, 1000);
      const res = await cdp.eval(`(async () => {
        let releaseLock;
        await new Promise((acq) => {
          navigator.locks.request('logos_v4_storage_lock', () => new Promise((rel) => { releaseLock = rel; acq(); }));
        });

        document.getElementById('ls-note').value = 'L1 PENDING NOTE';
        document.querySelector('[data-act="saveLessonFinal"][data-a="true"]').click();
        await new Promise(r => setTimeout(r, 50));

        // Switch to L2 tab 4 and type a live draft while L1 save is still waiting
        UI.openLesson('L2');
        UI.setLessonTab(4);
        document.getElementById('ls-note').value = 'L2 ACTIVE DRAFT WHILE L1 COMMITS';

        releaseLock();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 200));

        const idbSt = await STORE.idbGet('state');
        return {
          currentLesson: STORE.state.lessonId,
          l2InputVal: document.getElementById('ls-note')?.value ?? null,
          l1SavedNote: idbSt?.lessonInputs?.L1?.note ?? null,
          modalOpen: document.getElementById('modal-root')?.classList.contains('open') || false
        };
      })()`);

      check(
        res.currentLesson === 'L2' &&
        res.l2InputVal === 'L2 ACTIVE DRAFT WHILE L1 COMMITS' &&
        res.l1SavedNote === 'L1 PENDING NOTE' &&
        res.modalOpen === false,
        '8d (Chuyển sang L2 khi L1 đang chờ lưu): L1 lưu đúng, không vẽ đè bản đang gõ ở L2 và không bật nhầm checkpoint L1',
        res
      );
    } finally { cdp.close(); }
  });

  console.log(`\n=== KẾT QUẢ LOG-001 R3 CHROME (${browserVer}): ${pass} đạt, ${fail} lỗi ===`);
  process.exit(fail ? 1 : 0);
}

main().catch((e) => { console.error(e); cleanupAll(); process.exit(1); });
