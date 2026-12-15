#!/usr/bin/env node
/**
 * LOGOS LOG-002 (F02) — Real Chrome Lesson Draft Recovery Verification Harness
 * Zero external dependencies (Node built-in http, fetch, WebSocket + Chrome DevTools Protocol).
 * Usage: node tests/verify-log002-chrome.mjs [--chrome "path/to/chrome.exe"] [--root "path/to/app"]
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

async function typeReal(cdp, selector, text) {
  await cdp.eval(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) throw new Error('Missing element ' + ${JSON.stringify(selector)});
    el.focus();
    el.value = ${JSON.stringify(text)};
    el.dispatchEvent(new Event('input', { bubbles: true }));
  })()`);
}

async function waitForDraftSaved(cdp, lessonId, field, expectedVal, timeoutMs = 4000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const cur = await cdp.eval(`STORE.getLessonDraft(${JSON.stringify(lessonId)}, ${JSON.stringify(field)})?.value ?? null`);
    if (cur === expectedVal) return true;
    await new Promise(r => setTimeout(r, 100));
  }
  return false;
}

let pass = 0, fail = 0;
function check(cond, msg, detail = null) {
  if (cond) { pass++; console.log(`  ✓ ${msg}`); }
  else { fail++; console.error(`  ✗ ${msg}${detail ? ' :: ' + JSON.stringify(detail) : ''}`); }
}

async function withEnv(fn) {
  const tempProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'logos-log002-'));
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
  console.log('=== LOGOS LOG-002 (F02) — REAL CHROME LESSON DRAFT RECOVERY VERIFICATION ===');
  console.log(`Node: ${process.version} | App Root: ${APP_ROOT} | Chrome: ${CHROME_PATH}`);
  let browserVer = '';

  // Scenario 1: All 3 fields (Vietnamese + newlines + intentional clear) across reload & close/reopen tab
  console.log('\n• Scenario 1: Cả 3 ô (ls-init-text, ls-post-text, ls-note) tiếng Việt + xuống dòng + xóa hết qua reload & đóng/mở lại tab');
  await withEnv(async ({ chrome, origin }) => {
    browserVer = chrome.browserVersion;
    const browserCdp = new CDP(chrome.browserWsUrl);
    await browserCdp.connect();
    let { cdp, targetId } = await connectTarget(chrome.port);
    try {
      // Seed confirmed baseline on L1 Tab 0 & Tab 4
      await navFull(cdp, `${origin}/index.html#/lesson/L1/0`, 900);
      await typeReal(cdp, '#ls-init-text', 'CONFIRMED INIT');
      await cdp.eval(`(async () => { document.querySelector('[data-act="saveLessonInit"][data-a="false"]').click(); if (STORE._commitChain) await STORE._commitChain; })()`);
      await new Promise(r => setTimeout(r, 100));

      await navFull(cdp, 'about:blank', 100);
      await navFull(cdp, `${origin}/index.html#/lesson/L1/4`, 900);
      await typeReal(cdp, '#ls-post-text', 'CONFIRMED POST');
      await typeReal(cdp, '#ls-note', 'CONFIRMED CONTROL');
      await cdp.eval(`(async () => { document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click(); if (STORE._commitChain) await STORE._commitChain; })()`);
      await new Promise(r => setTimeout(r, 150));

      // Now type real Vietnamese multi-line unsaved drafts in all 3 fields
      const initDraft = 'Suy nghĩ ban đầu tiếng Việt\nDòng 2: kiểm tra xuống dòng!';
      const postDraft = 'Bài tập vận dụng tiếng Việt\nDòng 2: giả định ẩn & phản ví dụ.';
      const noteDraft = 'Ghi chú riêng chưa lưu\nDòng 2: giữ sau đóng tab.';

      await typeReal(cdp, '#ls-post-text', postDraft);
      await typeReal(cdp, '#ls-note', noteDraft);
      await new Promise(r => setTimeout(r, 650)); // wait > 450ms debounce

      const tab4Status = await cdp.eval(`(async () => ({
        postSt: document.getElementById('ls-draft-status-postText')?.textContent || '',
        noteSt: document.getElementById('ls-draft-status-note')?.textContent || '',
        idbState: await STORE.idbGet('state'),
        idbMeta: await STORE.idbGet('meta:state_rev')
      }))()`);

      check(
        /Đã giữ bản nháp cục bộ/.test(tab4Status.postSt) && /chưa lưu vào bài/.test(tab4Status.postSt) &&
        /Đã giữ bản nháp cục bộ/.test(tab4Status.noteSt) && /chưa lưu vào bài/.test(tab4Status.noteSt),
        'Hiển thị rõ trạng thái "Đã giữ bản nháp cục bộ — chưa lưu vào bài" sau khi lưu nháp xác nhận',
        { postSt: tab4Status.postSt, noteSt: tab4Status.noteSt }
      );
      check(
        tab4Status.idbState?.lessonInputs?.L1?.postText === 'CONFIRMED POST' &&
        tab4Status.idbState?.lessonInputs?.L1?.note === 'CONFIRMED CONTROL' &&
        (tab4Status.idbState?.completed || []).length === 0,
        'Giữ bản nháp KHÔNG ghi đè bản chính trong IndexedDB và KHÔNG đánh dấu hoàn thành bài',
        { idbL1: tab4Status.idbState?.lessonInputs?.L1, completed: tab4Status.idbState?.completed }
      );

      // Type initText draft on Tab 0 (via fresh load so flushActiveInputs doesn't save Tab 4!)
      await navFull(cdp, 'about:blank', 100);
      await navFull(cdp, `${origin}/index.html#/lesson/L1/0`, 900);
      await typeReal(cdp, '#ls-init-text', initDraft);
      await new Promise(r => setTimeout(r, 650));

      // Reload Tab 0 -> verify initText restored
      await reloadPage(cdp, 900);
      const initAfterReload = await cdp.eval(`document.getElementById('ls-init-text')?.value ?? null`);
      check(initAfterReload === initDraft, 'ls-init-text khôi phục đúng tiếng Việt & xuống dòng sau reload', { actual: initAfterReload });

      // Close tab completely and open brand-new tab to L1 Tab 0 & Tab 4 in same profile
      cdp.close();
      await browserCdp.send('Target.closeTarget', { targetId });
      const created = await browserCdp.send('Target.createTarget', { url: `${origin}/index.html#/lesson/L1/0` });
      ({ cdp, targetId } = await connectTarget(chrome.port, created.targetId));
      await new Promise(r => setTimeout(r, 1000));
      const initAfterReopen = await cdp.eval(`document.getElementById('ls-init-text')?.value ?? null`);

      await navFull(cdp, 'about:blank', 100);
      await navFull(cdp, `${origin}/index.html#/lesson/L1/4`, 900);
      const tab4AfterReopen = await cdp.eval(`(async () => ({
        postVal: document.getElementById('ls-post-text')?.value ?? null,
        noteVal: document.getElementById('ls-note')?.value ?? null,
        idbNote: (await STORE.idbGet('state'))?.lessonInputs?.L1?.note ?? null
      }))()`);

      check(
        initAfterReopen === initDraft &&
        tab4AfterReopen.postVal === postDraft &&
        tab4AfterReopen.noteVal === noteDraft &&
        tab4AfterReopen.idbNote === 'CONFIRMED CONTROL',
        'Đóng tab rồi mở lại cùng hồ sơ: cả 3 ô khôi phục nguyên vẹn, bản chính IDB vẫn giữ CONFIRMED CONTROL',
        { initAfterReopen, tab4AfterReopen }
      );

      // Intentional clear ("") on #ls-note -> reload & close/reopen must restore "" (NOT CONFIRMED CONTROL)
      await typeReal(cdp, '#ls-note', '');
      await new Promise(r => setTimeout(r, 650));
      await reloadPage(cdp, 900);
      const noteAfterClearReload = await cdp.eval(`document.getElementById('ls-note')?.value`);
      check(noteAfterClearReload === '', 'Xóa hết chủ ý (#ls-note -> "") được khôi phục đúng rỗng sau reload (không rơi về CONFIRMED CONTROL)', { actual: noteAfterClearReload });
    } finally {
      cdp.close();
      browserCdp.close();
    }
  });

  // Scenario 2: Debounce window (<450ms), storage failure, and typing while main Save is in-flight
  console.log('\n• Scenario 2: Trong cửa sổ debounce (<450ms), lỗi kho nháp, và xóa/rebase nháp khi lưu chính');
  await withEnv(async ({ chrome, origin }) => {
    const { cdp } = await connectTarget(chrome.port);
    try {
      await navFull(cdp, `${origin}/index.html#/lesson/L1/4`, 900);
      await typeReal(cdp, '#ls-note', 'BASE_S2');
      await cdp.eval(`(async () => { document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click(); if (STORE._commitChain) await STORE._commitChain; })()`);
      await new Promise(r => setTimeout(r, 150));

      // 2a: Type inside 450ms debounce window -> status shows "Đang giữ bản nháp...", immediate reload triggers pagehide flush -> recovered!
      await typeReal(cdp, '#ls-note', 'TYPED_INSIDE_DEBOUNCE_WINDOW');
      const statusDuringDebounce = await cdp.eval(`document.getElementById('ls-draft-status-note')?.textContent || ''`);
      await reloadPage(cdp, 900);
      const valAfterQuickReload = await cdp.eval(`document.getElementById('ls-note')?.value ?? null`);
      check(
        statusDuringDebounce.includes('Đang giữ bản nháp') && !statusDuringDebounce.includes('Đã giữ bản nháp') &&
        valAfterQuickReload === 'TYPED_INSIDE_DEBOUNCE_WINDOW',
        '2a (Trong cửa sổ 450ms): hiện "Đang giữ bản nháp..." (chưa báo đã giữ), reload ngay vẫn được pagehide flush giữ lại chữ',
        { statusDuringDebounce, valAfterQuickReload }
      );

      // 2b: Draft storage failure -> keeps text in DOM, shows error status (never "Đã giữ bản nháp"), exportRecoveryJSON still has it
      const failSnap = await cdp.eval(`(async () => {
        const origSet = Storage.prototype.setItem;
        Storage.prototype.setItem = function(k, v) {
          if (String(k) === STORE.getLessonDraftKey()) throw new DOMException('Quota exceeded', 'QuotaExceededError');
          return origSet.call(this, k, v);
        };
        try {
          const el = document.getElementById('ls-note');
          el.value = 'DRAFT_WHEN_STORAGE_FAILS';
          el.dispatchEvent(new Event('input', { bubbles: true }));
          await new Promise(r => setTimeout(r, 600));
          const stText = document.getElementById('ls-draft-status-note')?.textContent || '';
          const domVal = document.getElementById('ls-note')?.value || '';
          const bundle = await STORE.buildRecoveryBundle();
          return { stText, domVal, memNote: bundle?.currentMemoryState?.lessonInputs?.L1?.note ?? null };
        } finally {
          Storage.prototype.setItem = origSet;
        }
      })()`);
      check(
        /Chưa giữ được bản nháp/.test(failSnap.stText) && !/Đã giữ bản nháp/.test(failSnap.stText) &&
        failSnap.domVal === 'DRAFT_WHEN_STORAGE_FAILS' && failSnap.memNote === 'DRAFT_WHEN_STORAGE_FAILS',
        '2b (Lỗi kho lưu nháp): không báo đã giữ, hiển thị lỗi rõ ràng, giữ chữ trên màn hình và trong gói khôi phục',
        failSnap
      );

      // 2c: Main save confirms & clears confirmed draft; typing more during held lock rebases & keeps newer draft across reload
      const saveReconcile = await cdp.eval(`(async () => {
        const el = document.getElementById('ls-note');
        el.value = 'CONFIRM_AND_CLEAR_DRAFT';
        el.dispatchEvent(new Event('input', { bubbles: true }));
        await new Promise(r => setTimeout(r, 550));
        const hadDraftBefore = !!STORE.getLessonDraft('L1', 'note');

        document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 150));
        const draftAfterConfirm = STORE.getLessonDraft('L1', 'note');

        // Now hold Web Lock, submit V2, type V3 while held, release lock
        let releaseLock;
        await new Promise((acq) => {
          navigator.locks.request('logos_v4_storage_lock', () => new Promise((rel) => { releaseLock = rel; acq(); }));
        });
        document.getElementById('ls-note').value = 'SUBMITTED_V2';
        document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click();
        await new Promise(r => setTimeout(r, 50));
        const el2 = document.getElementById('ls-note');
        el2.value = 'NEWER_TYPED_DURING_SAVE_V3';
        el2.dispatchEvent(new Event('input', { bubbles: true }));
        releaseLock();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 150));
        const idbV2 = (await STORE.idbGet('state'))?.lessonInputs?.L1?.note ?? null;
        const rebasedDraft = STORE.getLessonDraft('L1', 'note');
        return { hadDraftBefore, draftAfterConfirm, idbV2, rebasedDraft };
      })()`);
      await reloadPage(cdp, 900);
      const afterRebaseReload = await cdp.eval(`document.getElementById('ls-note')?.value ?? null`);
      check(
        saveReconcile.hadDraftBefore && saveReconcile.draftAfterConfirm === null &&
        saveReconcile.idbV2 === 'SUBMITTED_V2' &&
        saveReconcile.rebasedDraft?.value === 'NEWER_TYPED_DURING_SAVE_V3' &&
        saveReconcile.rebasedDraft?.baseValue === 'SUBMITTED_V2' &&
        afterRebaseReload === 'NEWER_TYPED_DURING_SAVE_V3',
        '2c (Đối soát sau lưu chính): xóa sạch nháp đã xác nhận, còn nháp gõ thêm khi chờ lưu được rebase và khôi phục đúng sau reload',
        { saveReconcile, afterRebaseReload }
      );
    } finally { cdp.close(); }
  });

  // Scenario 3: Two tabs (different lessons & same lesson stale draft recovery) + Backup import & Reset
  console.log('\n• Scenario 3: Hai tab (khác bài & cùng bài có nháp cũ), nhập backup và đặt lại không tự chèn nháp cũ');
  await withEnv(async ({ chrome, origin }) => {
    const browserCdp = new CDP(chrome.browserWsUrl);
    await browserCdp.connect();
    const { cdp: tab1 } = await connectTarget(chrome.port);
    let tab2, tab2Id;
    try {
      // Seed L1 rev 1
      await navFull(tab1, `${origin}/index.html#/lesson/L1/4`, 900);
      await typeReal(tab1, '#ls-note', 'SHARED_BASE_REV1');
      await tab1.eval(`(async () => { document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click(); if (STORE._commitChain) await STORE._commitChain; })()`);
      await new Promise(r => setTimeout(r, 150));

      // 3a: Open Tab 2 on L2; both tabs save drafts on different lessons without clobbering each other
      const created = await browserCdp.send('Target.createTarget', { url: `${origin}/index.html#/lesson/L2/4` });
      tab2Id = created.targetId;
      ({ cdp: tab2 } = await connectTarget(chrome.port, tab2Id));
      await new Promise(r => setTimeout(r, 900));

      await typeReal(tab1, '#ls-note', 'TAB1_L1_DRAFT');
      await typeReal(tab2, '#ls-note', 'TAB2_L2_DRAFT');
      await new Promise(r => setTimeout(r, 650));

      await reloadPage(tab1, 900);
      await reloadPage(tab2, 900);
      const t1L1 = await tab1.eval(`document.getElementById('ls-note')?.value ?? null`);
      const t2L2 = await tab2.eval(`document.getElementById('ls-note')?.value ?? null`);
      check(t1L1 === 'TAB1_L1_DRAFT' && t2L2 === 'TAB2_L2_DRAFT', '3a (2 tab 2 bài khác nhau): nháp L1 và L2 cùng được bảo toàn độc lập sau reload', { t1L1, t2L2 });

      // 3b: Same lesson L1 — Tab 1 saves confirmed rev 2 while Tab 2's older draft exists -> confirmed kept, stale draft recoverable
      await navFull(tab2, 'about:blank', 100);
      await navFull(tab2, `${origin}/index.html#/lesson/L1/4`, 900);
      await typeReal(tab2, '#ls-note', 'TAB2_STALE_DRAFT_FOR_L1');
      await new Promise(r => setTimeout(r, 650));

      // Tab 1 commits confirmed note to IDB (rev 2)
      await typeReal(tab1, '#ls-note', 'TAB1_CONFIRMED_REV2');
      await tab1.eval(`(async () => { document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click(); if (STORE._commitChain) await STORE._commitChain; })()`);
      await new Promise(r => setTimeout(r, 150));

      // Seed back Tab 2's stale draft on top of old base (simulating Tab 2 had written draft before Tab 1 saved)
      await tab2.eval(`(() => {
        const doc = STORE.readLessonDrafts();
        if (!doc.lessons.L1) doc.lessons.L1 = {};
        doc.lessons.L1.note = { value: 'TAB2_STALE_DRAFT_FOR_L1', baseValue: 'SHARED_BASE_REV1', baseSavedAt: 1, updatedAt: Date.now(), seq: 1 };
        STORE._writeLessonDrafts(doc);
      })()`);
      await reloadPage(tab2, 900);

      const staleCheck = await tab2.eval(`(async () => {
        const valBefore = document.getElementById('ls-note')?.value ?? null;
        const stText = document.getElementById('ls-draft-status-note')?.textContent || '';
        const applyBtn = document.querySelector('[data-act="applyStaleLessonDraft"][data-a="L1"][data-b="note"]');
        const hasApply = !!applyBtn;
        if (applyBtn) applyBtn.click();
        await new Promise(r => setTimeout(r, 100));
        const valAfterApply = document.getElementById('ls-note')?.value ?? null;
        const idbNote = (await STORE.idbGet('state'))?.lessonInputs?.L1?.note ?? null;
        return { valBefore, stText, hasApply, valAfterApply, idbNote };
      })()`);
      check(
        staleCheck.valBefore === 'TAB1_CONFIRMED_REV2' &&
        staleCheck.hasApply &&
        staleCheck.valAfterApply === 'TAB2_STALE_DRAFT_FOR_L1' &&
        staleCheck.idbNote === 'TAB1_CONFIRMED_REV2',
        '3b (2 tab cùng bài): không tự ghi đè bản đã lưu ở tab khác, hiển thị nút lấy lại bản nháp cũ và giữ nguyên IDB',
        staleCheck
      );

      // Close Tab 2 before 3c
      tab2.close(); tab2 = null;
      await browserCdp.send('Target.closeTarget', { targetId: tab2Id });

      // 3c: Backup import & Reset must NOT auto-insert old drafts
      await reloadPage(tab1, 900);
      await typeReal(tab1, '#ls-note', 'PRE_IMPORT_DRAFT');
      await new Promise(r => setTimeout(r, 600));
      await tab1.eval(`(async () => {
        const bk = Object.assign(STORE.defaults(), { theme: 'light', completed: ['L1'] });
        bk.lessonInputs.L1 = { initText: '', initConf: 60, postText: '', postConf: 60, note: 'IMPORTED_BACKUP_NOTE' };
        STORE.importJSON(JSON.stringify(bk));
        if (STORE._commitChain) await STORE._commitChain;
      })()`);
      await reloadPage(tab1, 900);
      const afterImport = await tab1.eval(`({
        noteVal: document.getElementById('ls-note')?.value ?? null,
        hasStaleNotice: !!document.querySelector('[data-act="applyStaleLessonDraft"][data-a="L1"][data-b="note"]')
      })`);

      await typeReal(tab1, '#ls-note', 'PRE_RESET_DRAFT');
      await new Promise(r => setTimeout(r, 600));
      await tab1.eval(`(async () => { STORE.reset(); if (STORE._commitChain) await STORE._commitChain; })()`);
      await navFull(tab1, 'about:blank', 100);
      await navFull(tab1, `${origin}/index.html#/lesson/L1/4`, 900);
      const afterReset = await tab1.eval(`({
        noteVal: document.getElementById('ls-note')?.value ?? null,
        rawDraftKey: localStorage.getItem(STORE.getLessonDraftKey())
      })`);

      check(
        afterImport.noteVal === 'IMPORTED_BACKUP_NOTE' && afterImport.hasStaleNotice &&
        afterReset.noteVal === '' && afterReset.rawDraftKey === null,
        '3c (Nhập backup & Đặt lại): bản nháp cũ không tự chèn đè sau nhập backup (vẫn có đường lấy lại nếu muốn) và bị xóa sạch sau reset',
        { afterImport, afterReset }
      );
    } finally {
      if (tab2) tab2.close();
      tab1.close();
      browserCdp.close();
    }
  });

  // Scenario 4 (R2 Bug 1): Untouched focusout in Tab B must NOT delete Tab A's draft (or stale draft); concurrent 2-tab edits preserve both
  console.log('\n• Scenario 4 (R2): Rời ô chưa sửa ở tab khác không xóa bản nháp; 2 tab cùng sửa 1 trường bảo toàn cả 2 bản');
  await withEnv(async ({ chrome, origin }) => {
    const browserCdp = new CDP(chrome.browserWsUrl);
    await browserCdp.connect();
    let { cdp: tabA, targetId: tabAId } = await connectTarget(chrome.port);
    let tabB, tabBId;
    try {
      await navFull(tabA, `${origin}/index.html#/lesson/L1/4`, 900);
      await typeReal(tabA, '#ls-note', 'CONFIRMED ORIGINAL');
      await tabA.eval(`(async () => { document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click(); if (STORE._commitChain) await STORE._commitChain; })()`);
      await new Promise(r => setTimeout(r, 150));

      const createdB = await browserCdp.send('Target.createTarget', { url: `${origin}/index.html#/lesson/L1/4` });
      tabBId = createdB.targetId;
      ({ cdp: tabB } = await connectTarget(chrome.port, tabBId));
      await new Promise(r => setTimeout(r, 900));

      // Tab A types draft, waits for confirmed draft status, then closes
      await typeReal(tabA, '#ls-note', 'UNSAVED TEXT FROM TAB A');
      await new Promise(r => setTimeout(r, 650));
      tabA.close(); tabA = null;
      await browserCdp.send('Target.closeTarget', { targetId: tabAId });

      // Tab B focuses #ls-note and blurs WITHOUT editing
      await tabB.eval(`(() => {
        const el = document.getElementById('ls-note');
        el.focus();
        el.blur();
      })()`);
      await new Promise(r => setTimeout(r, 150));
      const draftAfterUntouchedBlur = await tabB.eval(`STORE.getLessonDraft('L1', 'note')?.value ?? null`);
      await reloadPage(tabB, 900);
      const valAfterReloadB = await tabB.eval(`document.getElementById('ls-note')?.value ?? null`);

      // Also test untouched focus/blur when a stale draft banner is displayed
      await tabB.eval(`(() => {
        const doc = STORE.readLessonDrafts();
        if (!doc.lessons.L1) doc.lessons.L1 = {};
        doc.lessons.L1.note = { value: 'STALE_KEEP_ME', baseValue: 'OLD_BASE', baseSavedAt: 1, updatedAt: Date.now(), seq: 9, staleReason: 'after_import' };
        STORE._writeLessonDrafts(doc);
      })()`);
      await reloadPage(tabB, 900);
      await tabB.eval(`(() => {
        const el = document.getElementById('ls-note');
        el.focus();
        el.blur();
      })()`);
      await new Promise(r => setTimeout(r, 100));
      const staleStillPresent = await tabB.eval(`({
        draftVal: STORE.getLessonDraft('L1', 'note')?.value ?? null,
        hasBtn: !!document.querySelector('[data-act="applyStaleLessonDraft"][data-a="L1"][data-b="note"]')
      })`);

      check(
        draftAfterUntouchedBlur === 'UNSAVED TEXT FROM TAB A' &&
        valAfterReloadB === 'UNSAVED TEXT FROM TAB A' &&
        staleStillPresent.draftVal === 'STALE_KEEP_ME' && staleStillPresent.hasBtn,
        '4a: Tab B rời ô chưa sửa (cả khi có bản nháp từ Tab A lẫn khi có bản nháp cũ) KHÔNG xóa bản nháp',
        { draftAfterUntouchedBlur, valAfterReloadB, staleStillPresent }
      );

      // 4b: Two tabs BOTH actually edit L1.note -> both drafts preserved & switchable
      await tabB.eval(`STORE.clearAllLessonDrafts()`);
      await reloadPage(tabB, 900);
      const createdC = await browserCdp.send('Target.createTarget', { url: `${origin}/index.html#/lesson/L1/4` });
      tabAId = createdC.targetId;
      ({ cdp: tabA } = await connectTarget(chrome.port, tabAId));
      await new Promise(r => setTimeout(r, 900));

      await typeReal(tabA, '#ls-note', 'CONCURRENT_DRAFT_TAB_A');
      await waitForDraftSaved(tabA, 'L1', 'note', 'CONCURRENT_DRAFT_TAB_A');
      await typeReal(tabB, '#ls-note', 'CONCURRENT_DRAFT_TAB_B');
      await waitForDraftSaved(tabB, 'L1', 'note', 'CONCURRENT_DRAFT_TAB_B');

      const bothSnap = await tabB.eval(`(() => {
        const d = STORE.getLessonDraft('L1', 'note');
        const hasAdopt = !!document.querySelector('[data-act="adoptConflictLessonDraft"][data-a="L1"][data-b="note"]');
        if (hasAdopt) document.querySelector('[data-act="adoptConflictLessonDraft"][data-a="L1"][data-b="note"]').click();
        const afterAdoptVal = document.getElementById('ls-note')?.value ?? null;
        const afterAdoptDraft = STORE.getLessonDraft('L1', 'note');
        return {
          latestVal: d?.value ?? null,
          conflicts: (d?.conflictDrafts || []).map(x => x.value),
          hasAdopt,
          afterAdoptVal,
          afterAdoptConflicts: (afterAdoptDraft?.conflictDrafts || []).map(x => x.value)
        };
      })()`);
      check(
        bothSnap.latestVal === 'CONCURRENT_DRAFT_TAB_B' &&
        bothSnap.conflicts.includes('CONCURRENT_DRAFT_TAB_A') &&
        bothSnap.hasAdopt &&
        bothSnap.afterAdoptVal === 'CONCURRENT_DRAFT_TAB_A' &&
        bothSnap.afterAdoptConflicts.includes('CONCURRENT_DRAFT_TAB_B'),
        '4b: Hai tab cùng thực sự sửa 1 trường bảo toàn cả 2 bản và cho phép chuyển đổi qua lại không mất chữ',
        bothSnap
      );
    } finally {
      if (tabA) tabA.close();
      if (tabB) tabB.close();
      browserCdp.close();
    }
  });

  // Scenario 5 (R2 Bug 2): No silent truncation at 9.999 / 10.000 / 10.003 chars + Vietnamese
  console.log('\n• Scenario 5 (R2): Không cắt chữ âm thầm ở 9.999 / 10.000 / 10.003 ký tự (kèm tiếng Việt)');
  await withEnv(async ({ chrome, origin }) => {
    const { cdp } = await connectTarget(chrome.port);
    try {
      await navFull(cdp, `${origin}/index.html#/lesson/L1/4`, 900);
      const cases = [
        { label: '9999', text: 'x'.repeat(9996) + 'VIE' },
        { label: '10000', text: 'x'.repeat(9997) + 'END' },
        { label: '10003-ascii', text: 'x'.repeat(10000) + 'END' },
        { label: '10003-vi', text: 'ă'.repeat(10000) + 'KẾT' }
      ];
      const results = [];
      for (const tc of cases) {
        await typeReal(cdp, '#ls-note', tc.text);
        await new Promise(r => setTimeout(r, 600));
        const storedLen = await cdp.eval(`STORE.getLessonDraft('L1', 'note')?.value?.length ?? -1`);
        const storedTail = await cdp.eval(`(STORE.getLessonDraft('L1', 'note')?.value || '').slice(-3)`);
        await reloadPage(cdp, 900);
        const reloadedVal = await cdp.eval(`document.getElementById('ls-note')?.value ?? ''`);
        results.push({
          label: tc.label,
          expectedLen: tc.text.length,
          storedLen,
          reloadedLen: reloadedVal.length,
          exactMatch: reloadedVal === tc.text,
          storedTail
        });
      }
      check(
        results.every(r => r.storedLen === r.expectedLen && r.reloadedLen === r.expectedLen && r.exactMatch),
        '5: Giữ nguyên đầy đủ 9.999 / 10.000 / 10.003 ký tự (kèm tiếng Việt) khi lưu nháp, đọc lại và reload — 0 cắt âm thầm',
        results
      );
    } finally { cdp.close(); }
  });

  // Scenario 6 (R2 Bug 3): LOG-001 Read-Only before 450ms debounce (normal, draft-storage-error, switch-lesson)
  console.log('\n• Scenario 6 (R2): Hồi quy LOG-001 khi đổi sang chỉ đọc trước 450ms (bình thường, lỗi kho nháp & chuyển bài)');
  await withEnv(async ({ chrome, origin }) => {
    const { cdp } = await connectTarget(chrome.port);
    try {
      const dlDir = fs.mkdtempSync(path.join(os.tmpdir(), 'logos-log002-dl-'));
      activeTempDirs.add(dlDir);
      await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: dlDir });

      // 6a: Normal draft storage, release Web Lock before 450ms
      await navFull(cdp, `${origin}/index.html#/lesson/L1/4`, 900);
      await typeReal(cdp, '#ls-note', 'LAST CONFIRMED');
      await cdp.eval(`(async () => { document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click(); if (STORE._commitChain) await STORE._commitChain; })()`);
      await new Promise(r => setTimeout(r, 150));

      // Type SUBMITTED NOTE and wait >450ms so an older active draft "SUBMITTED NOTE" exists in localStorage
      await typeReal(cdp, '#ls-note', 'SUBMITTED NOTE');
      await new Promise(r => setTimeout(r, 550));

      const res6a = await cdp.eval(`(async () => {
        // Legacy writer mutates IDB state keeping _savedAt and meta:state_rev unchanged
        const st = await STORE.idbGet('state');
        st.lessonInputs.L1.note = 'OTHER VERSION NOTE';
        await STORE.idbPut('state', st);

        let releaseLock;
        await new Promise((acq) => {
          navigator.locks.request('logos_v4_storage_lock', () => new Promise((rel) => { releaseLock = rel; acq(); }));
        });
        document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click();
        await new Promise(r => setTimeout(r, 40));
        const el = document.getElementById('ls-note');
        el.value = 'NEW TEXT TYPED WHILE SAVING';
        el.dispatchEvent(new Event('input', { bubbles: true }));
        // Release BEFORE 450ms debounce!
        releaseLock();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 150));
        const domAfter = document.getElementById('ls-note')?.value ?? null;
        const memAfter = STORE.state?.lessonInputs?.L1?.note ?? null;
        const idbAfter = (await STORE.idbGet('state'))?.lessonInputs?.L1?.note ?? null;
        const ro = STORE.isReadOnly();
        const dlBtn = document.querySelector('[data-act="exportRecoveryJSON"]');
        if (dlBtn) dlBtn.click();
        return { domAfter, memAfter, idbAfter, ro, hasDlBtn: !!dlBtn };
      })()`);
      await new Promise(r => setTimeout(r, 500));
      const dlFiles6a = fs.readdirSync(dlDir).filter(f => f.endsWith('.json'));
      let bundle6a = null;
      if (dlFiles6a.length) {
        bundle6a = JSON.parse(fs.readFileSync(path.join(dlDir, dlFiles6a[dlFiles6a.length - 1]), 'utf8'));
      }
      check(
        res6a.ro && res6a.idbAfter === 'OTHER VERSION NOTE' &&
        res6a.domAfter === 'NEW TEXT TYPED WHILE SAVING' &&
        res6a.memAfter === 'NEW TEXT TYPED WHILE SAVING' &&
        bundle6a?.idb?.state?.lessonInputs?.L1?.note === 'OTHER VERSION NOTE' &&
        bundle6a?.currentMemoryState?.lessonInputs?.L1?.note === 'NEW TEXT TYPED WHILE SAVING',
        '6a (Đổi chỉ đọc trước 450ms): giữ đúng NEW TEXT TYPED WHILE SAVING ở ô nhập, RAM và gói khôi phục tải từ nút thật; IDB giữ OTHER VERSION NOTE',
        { res6a, bundleNote: bundle6a?.currentMemoryState?.lessonInputs?.L1?.note, bundleIdb: bundle6a?.idb?.state?.lessonInputs?.L1?.note }
      );

      // 6b: Same as 6a, PLUS draft storage throws QuotaExceededError!
      const dlDir6b = fs.mkdtempSync(path.join(os.tmpdir(), 'logos-log002-dl6b-'));
      activeTempDirs.add(dlDir6b);
      await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: dlDir6b });
      await cdp.eval(`(async () => { localStorage.clear(); await STORE.clearIDB(); })()`);
      await navFull(cdp, 'about:blank', 100);
      await navFull(cdp, `${origin}/index.html#/lesson/L1/4`, 900);
      await typeReal(cdp, '#ls-note', 'LAST CONFIRMED 6B');
      await cdp.eval(`(async () => { document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click(); if (STORE._commitChain) await STORE._commitChain; })()`);
      await new Promise(r => setTimeout(r, 150));
      await typeReal(cdp, '#ls-note', 'SUBMITTED NOTE 6B');
      await new Promise(r => setTimeout(r, 550));

      const res6b = await cdp.eval(`(async () => {
        const origSet = Storage.prototype.setItem;
        Storage.prototype.setItem = function(k, v) {
          if (String(k) === STORE.getLessonDraftKey()) throw new DOMException('Quota exceeded', 'QuotaExceededError');
          return origSet.call(this, k, v);
        };
        try {
          const st = await STORE.idbGet('state');
          st.lessonInputs.L1.note = 'OTHER VERSION NOTE 6B';
          await STORE.idbPut('state', st);

          let releaseLock;
          await new Promise((acq) => {
            navigator.locks.request('logos_v4_storage_lock', () => new Promise((rel) => { releaseLock = rel; acq(); }));
          });
          document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click();
          await new Promise(r => setTimeout(r, 40));
          const el = document.getElementById('ls-note');
          el.value = 'NEW TEXT 6B WITH DRAFT ERROR';
          el.dispatchEvent(new Event('input', { bubbles: true }));
          releaseLock();
          if (STORE._commitChain) await STORE._commitChain;
          await new Promise(r => setTimeout(r, 150));
          const domAfter = document.getElementById('ls-note')?.value ?? null;
          const memAfter = STORE.state?.lessonInputs?.L1?.note ?? null;
          const idbAfter = (await STORE.idbGet('state'))?.lessonInputs?.L1?.note ?? null;
          const dlBtn = document.querySelector('[data-act="exportRecoveryJSON"]');
          if (dlBtn) dlBtn.click();
          return { domAfter, memAfter, idbAfter, ro: STORE.isReadOnly() };
        } finally {
          Storage.prototype.setItem = origSet;
        }
      })()`);
      await new Promise(r => setTimeout(r, 500));
      const dlFiles6b = fs.readdirSync(dlDir6b).filter(f => f.endsWith('.json'));
      let bundle6b = null;
      if (dlFiles6b.length) {
        bundle6b = JSON.parse(fs.readFileSync(path.join(dlDir6b, dlFiles6b[dlFiles6b.length - 1]), 'utf8'));
      }
      check(
        res6b.ro && res6b.idbAfter === 'OTHER VERSION NOTE 6B' &&
        res6b.domAfter === 'NEW TEXT 6B WITH DRAFT ERROR' &&
        res6b.memAfter === 'NEW TEXT 6B WITH DRAFT ERROR' &&
        bundle6b?.idb?.state?.lessonInputs?.L1?.note === 'OTHER VERSION NOTE 6B' &&
        bundle6b?.currentMemoryState?.lessonInputs?.L1?.note === 'NEW TEXT 6B WITH DRAFT ERROR',
        '6b (Đổi chỉ đọc trước 450ms + kho nháp lỗi QuotaExceeded): vẫn giữ bản mới nhất ở DOM, RAM và gói cứu hộ tải từ nút thật',
        { res6b, bundleMem: bundle6b?.currentMemoryState?.lessonInputs?.L1?.note }
      );

      // 6c: Switch to L2 while L1 save is pending & conflicts before 450ms
      await cdp.eval(`(async () => { localStorage.clear(); await STORE.clearIDB(); })()`);
      await navFull(cdp, 'about:blank', 100);
      await navFull(cdp, `${origin}/index.html#/lesson/L1/4`, 900);
      await typeReal(cdp, '#ls-note', 'L1_BASE_6C');
      await cdp.eval(`(async () => { document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click(); if (STORE._commitChain) await STORE._commitChain; })()`);
      await new Promise(r => setTimeout(r, 150));

      const res6c = await cdp.eval(`(async () => {
        const st = await STORE.idbGet('state');
        st.lessonInputs.L1.note = 'OTHER_VERSION_L1_6C';
        await STORE.idbPut('state', st);

        let releaseLock;
        await new Promise((acq) => {
          navigator.locks.request('logos_v4_storage_lock', () => new Promise((rel) => { releaseLock = rel; acq(); }));
        });
        document.getElementById('ls-note').value = 'L1_SUBMITTED_6C';
        document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click();
        await new Promise(r => setTimeout(r, 40));
        // Switch to L2 while L1 commit is held
        UI.openLesson('L2');
        UI.setLessonTab(4);
        const l2El = document.getElementById('ls-note');
        l2El.value = 'L2_TYPED_WHILE_L1_CONFLICTS';
        l2El.dispatchEvent(new Event('input', { bubbles: true }));
        releaseLock();
        if (STORE._commitChain) await STORE._commitChain;
        await new Promise(r => setTimeout(r, 150));
        return {
          lessonId: STORE.state.lessonId,
          l2Dom: document.getElementById('ls-note')?.value ?? null,
          l2Draft: STORE.getLessonDraft('L2', 'note')?.value ?? null,
          idbL1: (await STORE.idbGet('state'))?.lessonInputs?.L1?.note ?? null,
          ro: STORE.isReadOnly()
        };
      })()`);
      check(
        res6c.ro && res6c.lessonId === 'L2' &&
        res6c.l2Dom === 'L2_TYPED_WHILE_L1_CONFLICTS' &&
        res6c.l2Draft === 'L2_TYPED_WHILE_L1_CONFLICTS' &&
        res6c.idbL1 === 'OTHER_VERSION_L1_6C',
        '6c (Chuyển sang L2 khi L1 chờ lưu gặp xung đột trước 450ms): L2 giữ nguyên chữ đang gõ, IDB giữ nguyên bản cũ L1',
        res6c
      );
    } finally { cdp.close(); }
  });

  // Scenario 7 (R2): LOG-006 isolation cross-check with seeded lesson draft at app origin & synced UI before baseline snapshot
  console.log('\n• Scenario 7 (R2): Đối chứng LOG-006 với hồ sơ đối chứng có cả bản nháp bài học (đồng bộ UI trước khi chụp mốc)');
  await withEnv(async ({ chrome, origin }) => {
    const { cdp } = await connectTarget(chrome.port);
    try {
      await navFull(cdp, `${origin}/index.html#/lesson/L1/4`, 900);
      await typeReal(cdp, '#ls-note', 'CONTROL_CONFIRMED_FOR_LOG006');
      await cdp.eval(`(async () => { document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click(); if (STORE._commitChain) await STORE._commitChain; })()`);
      await new Promise(r => setTimeout(r, 150));

      // Seed a lesson draft via real input and sync UI before capturing baseline snapshot
      await typeReal(cdp, '#ls-note', 'CONTROL_LESSON_DRAFT_FOR_LOG006');
      await new Promise(r => setTimeout(r, 600));
      await reloadPage(cdp, 900);

      const beforeSnap = await cdp.eval(`(async () => {
        const ls = {};
        for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); ls[k] = localStorage.getItem(k); }
        return {
          uiVal: document.getElementById('ls-note')?.value ?? null,
          draftKey: STORE.getLessonDraftKey(),
          draftRaw: localStorage.getItem(STORE.getLessonDraftKey()),
          idbState: await STORE.idbGet('state'),
          idbMeta: await STORE.idbGet('meta:state_rev'),
          lsKeys: Object.keys(ls).sort()
        };
      })()`);

      // Run tests/browser-tests.html on the SAME origin
      await navFull(cdp, `${origin}/tests/browser-tests.html`, 1500);
      const deadline = Date.now() + 30000;
      let btTitle = '';
      while (Date.now() < deadline) {
        btTitle = await cdp.eval(`document.title`);
        if (btTitle.startsWith('PASS:') || btTitle.startsWith('FAIL:')) break;
        await new Promise(r => setTimeout(r, 200));
      }

      // Return to app and verify control profile + control lesson draft 100% preserved & 0 logos_bt_* leftovers
      await navFull(cdp, `${origin}/index.html#/lesson/L1/4`, 900);
      const afterSnap = await cdp.eval(`(async () => {
        const lsKeys = [];
        for (let i = 0; i < localStorage.length; i++) lsKeys.push(localStorage.key(i));
        const dbs = indexedDB.databases ? (await indexedDB.databases()).map(d => d.name) : [];
        return {
          uiVal: document.getElementById('ls-note')?.value ?? null,
          draftRaw: localStorage.getItem(STORE.getLessonDraftKey()),
          idbState: await STORE.idbGet('state'),
          idbMeta: await STORE.idbGet('meta:state_rev'),
          ro: STORE.isReadOnly(),
          btLsLeft: lsKeys.filter(k => k.includes('logos_bt_')),
          btDbLeft: dbs.filter(n => String(n).includes('logos_bt_'))
        };
      })()`);

      check(
        beforeSnap.uiVal === 'CONTROL_LESSON_DRAFT_FOR_LOG006' &&
        btTitle.startsWith('PASS:') &&
        afterSnap.uiVal === 'CONTROL_LESSON_DRAFT_FOR_LOG006' &&
        afterSnap.draftRaw === beforeSnap.draftRaw &&
        afterSnap.idbState?.lessonInputs?.L1?.note === 'CONTROL_CONFIRMED_FOR_LOG006' &&
        afterSnap.idbMeta?.rev === beforeSnap.idbMeta?.rev &&
        !afterSnap.ro &&
        afterSnap.btLsLeft.length === 0 && afterSnap.btDbLeft.length === 0,
        '7 (Đối chứng LOG-006 có bản nháp bài học): browser-tests PASS, bảo toàn 100% bản chính + bản nháp đối chứng và dọn sạch kho tạm',
        { btTitle, beforeUi: beforeSnap.uiVal, afterUi: afterSnap.uiVal, draftSame: afterSnap.draftRaw === beforeSnap.draftRaw, btLsLeft: afterSnap.btLsLeft, btDbLeft: afterSnap.btDbLeft }
      );
    } finally { cdp.close(); }
  });

  // Scenario 8 (R3): Discard single draft keeps remaining drafts, guards stale-tab discard & storage-refused discard
  console.log('\n• Scenario 8 (R3): Bỏ một bản nháp giữ nguyên bản còn lại, chặn xóa nhầm từ tab cũ và xử lý lỗi kho từ chối xóa');
  await withEnv(async ({ chrome, origin }) => {
    const browserCdp = new CDP(chrome.browserWsUrl);
    await browserCdp.connect();
    let { cdp: tabA } = await connectTarget(chrome.port);
    let tabB, tabBId, tabC, tabCId;
    try {
      // 8a: Exact Codex reproduction: CONFIRMED ORIGINAL (rev 1) -> Tab A & Tab B both write -> Tab B discards B -> A remains recoverable!
      await navFull(tabA, `${origin}/index.html#/lesson/L1/4`, 900);
      await typeReal(tabA, '#ls-note', 'CONFIRMED ORIGINAL');
      await tabA.eval(`(async () => { document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click(); if (STORE._commitChain) await STORE._commitChain; })()`);
      await new Promise(r => setTimeout(r, 150));

      const createdB = await browserCdp.send('Target.createTarget', { url: `${origin}/index.html#/lesson/L1/4` });
      tabBId = createdB.targetId;
      ({ cdp: tabB } = await connectTarget(chrome.port, tabBId));
      await new Promise(r => setTimeout(r, 900));

      await typeReal(tabA, '#ls-note', 'UNSAVED TEXT FROM TAB A');
      await waitForDraftSaved(tabA, 'L1', 'note', 'UNSAVED TEXT FROM TAB A');
      await typeReal(tabB, '#ls-note', 'UNSAVED TEXT FROM TAB B');
      await waitForDraftSaved(tabB, 'L1', 'note', 'UNSAVED TEXT FROM TAB B');

      const afterDiscardB = await tabB.eval(`(async () => {
        const toasts = [];
        const origToast = UI.toast.bind(UI);
        UI.toast = (m, o) => { toasts.push(String(m)); return origToast(m, o); };
        try {
          const btn = document.querySelector('[data-act="discardLessonDraft"][data-a="L1"][data-b="note"]');
          if (btn) btn.click();
          const d = STORE.getLessonDraft('L1', 'note');
          const bundle = await STORE.buildRecoveryBundle();
          const idbState = await STORE.idbGet('state');
          const idbMeta = await STORE.idbGet('meta:state_rev');
          const lsState = JSON.parse(localStorage.getItem(STORE.KEY) || '{}');
          return {
            toasts,
            domVal: document.getElementById('ls-note')?.value ?? null,
            remainingVal: d?.value ?? null,
            remainingStaleReason: d?.staleReason ?? null,
            hasApplyBtn: !!document.querySelector('[data-act="applyStaleLessonDraft"][data-a="L1"][data-b="note"]'),
            bundleDraftVal: bundle?.lessonDrafts?.lessons?.L1?.note?.value ?? null,
            idbNote: idbState?.lessonInputs?.L1?.note ?? null,
            idbRev: idbMeta?.rev ?? null,
            lsNote: lsState?.lessonInputs?.L1?.note ?? null
          };
        } finally { UI.toast = origToast; }
      })()`);

      // Open a brand-new Tab C to verify A is still recoverable after reload/new tab
      const createdC = await browserCdp.send('Target.createTarget', { url: `${origin}/index.html#/lesson/L1/4` });
      tabCId = createdC.targetId;
      ({ cdp: tabC } = await connectTarget(chrome.port, tabCId));
      await new Promise(r => setTimeout(r, 900));
      const tabCRecover = await tabC.eval(`(() => {
        const btn = document.querySelector('[data-act="applyStaleLessonDraft"][data-a="L1"][data-b="note"]');
        if (btn) btn.click();
        return document.getElementById('ls-note')?.value ?? null;
      })()`);
      tabC.close(); tabC = null;
      await browserCdp.send('Target.closeTarget', { targetId: tabCId });

      check(
        afterDiscardB.domVal === 'CONFIRMED ORIGINAL' &&
        afterDiscardB.remainingVal === 'UNSAVED TEXT FROM TAB A' &&
        afterDiscardB.hasApplyBtn &&
        afterDiscardB.bundleDraftVal === 'UNSAVED TEXT FROM TAB A' &&
        afterDiscardB.idbNote === 'CONFIRMED ORIGINAL' &&
        afterDiscardB.idbRev === 1 &&
        afterDiscardB.lsNote === 'CONFIRMED ORIGINAL' &&
        tabCRecover === 'UNSAVED TEXT FROM TAB A',
        '8a (Bỏ B khi có A+B): A còn nguyên trong kho, lấy lại được ở tab mới và trong gói cứu hộ; IDB/rev/mirror giữ CONFIRMED ORIGINAL rev 1',
        { afterDiscardB, tabCRecover }
      );

      // 8b: Switch to A via "Áp bản nháp tab khác" then discard A -> B still preserved! Plus single-draft & stale-draft discard
      await tabB.eval(`STORE.clearAllLessonDrafts()`);
      await reloadPage(tabA, 900);
      await reloadPage(tabB, 900);
      await typeReal(tabA, '#ls-note', 'DRAFT_A_8B');
      await waitForDraftSaved(tabA, 'L1', 'note', 'DRAFT_A_8B');
      await typeReal(tabB, '#ls-note', 'DRAFT_B_8B');
      await waitForDraftSaved(tabB, 'L1', 'note', 'DRAFT_B_8B');
      const res8b = await tabB.eval(`(() => {
        document.querySelector('[data-act="adoptConflictLessonDraft"][data-a="L1"][data-b="note"]')?.click();
        const afterAdoptDom = document.getElementById('ls-note')?.value ?? null;
        document.querySelector('[data-act="discardLessonDraft"][data-a="L1"][data-b="note"]')?.click();
        const afterDiscardADraft = STORE.getLessonDraft('L1', 'note')?.value ?? null;
        const hasApplyB = !!document.querySelector('[data-act="applyStaleLessonDraft"][data-a="L1"][data-b="note"]');
        // Now discard the remaining single stale draft B -> field entry should be completely cleared
        document.querySelector('[data-act="discardLessonDraft"][data-a="L1"][data-b="note"]')?.click();
        const afterDiscardLast = STORE.getLessonDraft('L1', 'note');
        return { afterAdoptDom, afterDiscardADraft, hasApplyB, afterDiscardLast };
      })()`);
      check(
        res8b.afterAdoptDom === 'DRAFT_A_8B' &&
        res8b.afterDiscardADraft === 'DRAFT_B_8B' &&
        res8b.hasApplyB &&
        res8b.afterDiscardLast === null,
        '8b (Đổi sang A rồi bỏ A): B vẫn còn lấy lại được; bỏ bản cuối cùng thì xóa sạch mục nháp',
        res8b
      );

      // 8c: Stale tab clicks discard AFTER another tab saved a newer draft -> newer draft MUST NOT be deleted
      await reloadPage(tabA, 900);
      await reloadPage(tabB, 900);
      await typeReal(tabA, '#ls-note', 'OLD_DRAFT_V1_8C');
      await waitForDraftSaved(tabA, 'L1', 'note', 'OLD_DRAFT_V1_8C');
      // Tab B reloads so it sees OLD_DRAFT_V1_8C (seq 1)
      await reloadPage(tabB, 900);
      // Tab A writes a newer draft (seq 2)
      await typeReal(tabA, '#ls-note', 'NEWER_DRAFT_V2_8C');
      await waitForDraftSaved(tabA, 'L1', 'note', 'NEWER_DRAFT_V2_8C');
      // Now stale Tab B clicks its old "Bỏ bản nháp" button (carrying data-c="1")
      const res8c = await tabB.eval(`(() => {
        const toasts = [];
        const origToast = UI.toast.bind(UI);
        UI.toast = (m, o) => { toasts.push(String(m)); return origToast(m, o); };
        try {
          const btn = document.querySelector('[data-act="discardLessonDraft"][data-a="L1"][data-b="note"]');
          const oldSeqAttr = btn?.dataset?.c ?? null;
          if (btn) btn.click();
          const stored = STORE.getLessonDraft('L1', 'note')?.value ?? null;
          const domAfter = document.getElementById('ls-note')?.value ?? null;
          return { oldSeqAttr, toasts, stored, domAfter };
        } finally { UI.toast = origToast; }
      })()`);
      check(
        res8c.stored === 'NEWER_DRAFT_V2_8C' &&
        res8c.domAfter === 'NEWER_DRAFT_V2_8C' &&
        res8c.toasts.some(t => /Không bỏ bản nháp/.test(t)) &&
        !res8c.toasts.some(t => /Đã bỏ bản nháp/.test(t)),
        '8c (Bấm bỏ từ tab cũ sau khi tab khác lưu bản mới hơn): giữ nguyên bản mới nhất, không báo "Đã bỏ bản nháp"',
        res8c
      );

      // 8d: Storage refuses discard (removeItem/setItem throws) -> reports error, never "Đã bỏ bản nháp", snapshot intact
      const res8d = await tabB.eval(`(() => {
        const beforeRaw = localStorage.getItem(STORE.getLessonDraftKey());
        const toasts = [];
        const origToast = UI.toast.bind(UI);
        const origRemove = Storage.prototype.removeItem;
        const origSet = Storage.prototype.setItem;
        UI.toast = (m, o) => { toasts.push(String(m)); return origToast(m, o); };
        Storage.prototype.removeItem = function(k) {
          if (String(k) === STORE.getLessonDraftKey()) throw new DOMException('Denied', 'SecurityError');
          return origRemove.call(this, k);
        };
        Storage.prototype.setItem = function(k, v) {
          if (String(k) === STORE.getLessonDraftKey()) throw new DOMException('Denied', 'SecurityError');
          return origSet.call(this, k, v);
        };
        try {
          const btn = document.querySelector('[data-act="discardLessonDraft"][data-a="L1"][data-b="note"]');
          if (btn) btn.click();
          const afterRaw = localStorage.getItem(STORE.getLessonDraftKey());
          return { toasts, unchanged: afterRaw === beforeRaw, beforePresent: !!beforeRaw };
        } finally {
          Storage.prototype.removeItem = origRemove;
          Storage.prototype.setItem = origSet;
          UI.toast = origToast;
        }
      })()`);
      check(
        res8d.beforePresent && res8d.unchanged &&
        res8d.toasts.some(t => /Không thể bỏ bản nháp/.test(t)) &&
        !res8d.toasts.some(t => /Đã bỏ bản nháp/.test(t)),
        '8d (Kho từ chối xóa): báo lỗi chính xác, không báo "Đã bỏ bản nháp" và giữ nguyên snapshot kho nháp',
        res8d
      );
    } finally {
      if (tabC) tabC.close();
      if (tabB) tabB.close();
      if (tabA) tabA.close();
      browserCdp.close();
    }
  });

  // Scenario 9 (R4): ABA protection — stale discard button must NOT delete a recreated draft (even when seq=1 repeats, different or same content, or legacy draft)
  console.log('\n• Scenario 9 (R4): Chặn nút cũ xóa nhầm bản nháp tạo lại (seq=1 lặp lại, khác/cùng nội dung & bản nháp cũ không có draftId)');
  await withEnv(async ({ chrome, origin }) => {
    const browserCdp = new CDP(chrome.browserWsUrl);
    await browserCdp.connect();
    let { cdp: tabA } = await connectTarget(chrome.port);
    let tabB, tabBId;
    try {
      await navFull(tabA, `${origin}/index.html#/lesson/L1/4`, 900);
      await typeReal(tabA, '#ls-note', 'CONFIRMED CONTROL R4');
      await tabA.eval(`(async () => { document.querySelector('[data-act="saveLessonFinal"][data-a="false"]').click(); if (STORE._commitChain) await STORE._commitChain; })()`);
      await new Promise(r => setTimeout(r, 150));

      // 9a: Different content recreated with seq=1
      await typeReal(tabA, '#ls-note', 'ORIGINAL DRAFT FROM A');
      await waitForDraftSaved(tabA, 'L1', 'note', 'ORIGINAL DRAFT FROM A');
      const aBtn1 = await tabA.eval(`(() => {
        const b = document.querySelector('[data-act="discardLessonDraft"][data-a="L1"][data-b="note"]');
        return { seq: b?.dataset?.c ?? null, draftId: b?.dataset?.d ?? null };
      })()`);

      const createdB = await browserCdp.send('Target.createTarget', { url: `${origin}/index.html#/lesson/L1/4` });
      tabBId = createdB.targetId;
      ({ cdp: tabB } = await connectTarget(chrome.port, tabBId));
      await new Promise(r => setTimeout(r, 900));

      // Tab B discards A's draft (field becomes empty), then types NEW DRAFT FROM B (recreated with seq=1!)
      await tabB.eval(`document.querySelector('[data-act="discardLessonDraft"][data-a="L1"][data-b="note"]')?.click()`);
      await new Promise(r => setTimeout(r, 100));
      const afterClearB = await tabB.eval(`STORE.getLessonDraft('L1', 'note')`);
      await typeReal(tabB, '#ls-note', 'NEW DRAFT FROM B');
      await waitForDraftSaved(tabB, 'L1', 'note', 'NEW DRAFT FROM B');
      const bDraftInfo = await tabB.eval(`STORE.getLessonDraft('L1', 'note')`);

      // Tab A clicks its stale button (data-c="1", old data-d)
      const res9a = await tabA.eval(`(async () => {
        const toasts = [];
        const origToast = UI.toast.bind(UI);
        UI.toast = (m, o) => { toasts.push(String(m)); return origToast(m, o); };
        try {
          document.querySelector('[data-act="discardLessonDraft"][data-a="L1"][data-b="note"]')?.click();
          const stored = STORE.getLessonDraft('L1', 'note');
          const idbState = await STORE.idbGet('state');
          const idbMeta = await STORE.idbGet('meta:state_rev');
          return {
            toasts,
            storedVal: stored?.value ?? null,
            storedSeq: stored?.seq ?? null,
            storedId: stored?.draftId ?? null,
            idbNote: idbState?.lessonInputs?.L1?.note ?? null,
            idbRev: idbMeta?.rev ?? null
          };
        } finally { UI.toast = origToast; }
      })()`);
      await reloadPage(tabB, 900);
      const bReloadVal = await tabB.eval(`document.getElementById('ls-note')?.value ?? null`);
      // Verify the NEW button in Tab B CAN discard NEW DRAFT FROM B
      const res9aDiscardNew = await tabB.eval(`(() => {
        document.querySelector('[data-act="discardLessonDraft"][data-a="L1"][data-b="note"]')?.click();
        return STORE.getLessonDraft('L1', 'note');
      })()`);
      check(
        afterClearB === null &&
        aBtn1.seq === '1' && bDraftInfo?.seq === 1 && aBtn1.draftId !== bDraftInfo?.draftId &&
        res9a.storedVal === 'NEW DRAFT FROM B' &&
        res9a.toasts.some(t => /Không bỏ bản nháp/.test(t)) &&
        !res9a.toasts.some(t => /Đã bỏ bản nháp/.test(t)) &&
        res9a.idbNote === 'CONFIRMED CONTROL R4' && res9a.idbRev === 1 &&
        bReloadVal === 'NEW DRAFT FROM B' &&
        res9aDiscardNew === null,
        '9a (ABA khác nội dung, seq=1 lặp lại): nút cũ ở Tab A bị từ chối, bản mới B còn nguyên sau reload và xóa được bằng nút đúng',
        { aBtn1, bSeq: bDraftInfo?.seq, bId: bDraftInfo?.draftId, res9a, bReloadVal, res9aDiscardNew }
      );

      // 9b: SAME content recreated with seq=1
      await reloadPage(tabA, 900);
      await typeReal(tabA, '#ls-note', 'SAME CONTENT RECREATED');
      await waitForDraftSaved(tabA, 'L1', 'note', 'SAME CONTENT RECREATED');
      await reloadPage(tabB, 900);
      await tabB.eval(`document.querySelector('[data-act="discardLessonDraft"][data-a="L1"][data-b="note"]')?.click()`);
      await new Promise(r => setTimeout(r, 100));
      await typeReal(tabB, '#ls-note', 'SAME CONTENT RECREATED');
      await waitForDraftSaved(tabB, 'L1', 'note', 'SAME CONTENT RECREATED');
      const res9b = await tabA.eval(`(() => {
        const toasts = [];
        const origToast = UI.toast.bind(UI);
        UI.toast = (m, o) => { toasts.push(String(m)); return origToast(m, o); };
        try {
          document.querySelector('[data-act="discardLessonDraft"][data-a="L1"][data-b="note"]')?.click();
          return { toasts, storedVal: STORE.getLessonDraft('L1', 'note')?.value ?? null };
        } finally { UI.toast = origToast; }
      })()`);
      await reloadPage(tabB, 900);
      const bReload9b = await tabB.eval(`document.getElementById('ls-note')?.value ?? null`);
      await tabB.eval(`document.querySelector('[data-act="discardLessonDraft"][data-a="L1"][data-b="note"]')?.click()`);
      const afterDiscard9b = await tabB.eval(`STORE.getLessonDraft('L1', 'note')`);
      check(
        res9b.storedVal === 'SAME CONTENT RECREATED' &&
        res9b.toasts.some(t => /Không bỏ bản nháp/.test(t)) &&
        !res9b.toasts.some(t => /Đã bỏ bản nháp/.test(t)) &&
        bReload9b === 'SAME CONTENT RECREATED' &&
        afterDiscard9b === null,
        '9b (ABA cùng nội dung, seq=1 lặp lại): nút cũ vẫn bị từ chối, bản tạo lại còn nguyên sau reload và xóa được bằng nút mới',
        { res9b, bReload9b, afterDiscard9b }
      );

      // 9c: Legacy draft without draftId — normal discard works, stale legacy button cannot delete recreated draft with draftId
      await tabA.eval(`(() => {
        localStorage.setItem(STORE.getLessonDraftKey(), JSON.stringify({
          version: 1,
          lessons: { L1: { note: { value: 'LEGACY_NO_ID', baseValue: 'CONFIRMED CONTROL R4', baseSavedAt: 1, updatedAt: Date.now(), seq: 1 } } }
        }));
      })()`);
      await reloadPage(tabA, 900);
      await reloadPage(tabB, 900);
      await tabB.eval(`document.querySelector('[data-act="discardLessonDraft"][data-a="L1"][data-b="note"]')?.click()`);
      const legacyClearedOk = await tabB.eval(`STORE.getLessonDraft('L1', 'note') === null`);
      await typeReal(tabB, '#ls-note', 'NEW_AFTER_LEGACY_R4');
      await waitForDraftSaved(tabB, 'L1', 'note', 'NEW_AFTER_LEGACY_R4');
      const res9c = await tabA.eval(`(() => {
        const toasts = [];
        const origToast = UI.toast.bind(UI);
        UI.toast = (m, o) => { toasts.push(String(m)); return origToast(m, o); };
        try {
          document.querySelector('[data-act="discardLessonDraft"][data-a="L1"][data-b="note"]')?.click();
          return { toasts, storedVal: STORE.getLessonDraft('L1', 'note')?.value ?? null };
        } finally { UI.toast = origToast; }
      })()`);
      check(
        legacyClearedOk &&
        res9c.storedVal === 'NEW_AFTER_LEGACY_R4' &&
        res9c.toasts.some(t => /Không bỏ bản nháp/.test(t)) &&
        !res9c.toasts.some(t => /Đã bỏ bản nháp/.test(t)),
        '9c (Bản nháp cũ chưa có draftId): xóa bình thường được, nhưng nút cũ không có draftId không thể xóa bản mới tạo lại',
        { legacyClearedOk, res9c }
      );
    } finally {
      if (tabB) tabB.close();
      if (tabA) tabA.close();
      browserCdp.close();
    }
  });

  console.log(`\n=== KẾT QUẢ LOG-002 CHROME (${browserVer}): ${pass} đạt, ${fail} lỗi ===`);
  process.exit(fail ? 1 : 0);
}

main().catch((e) => { console.error(e); cleanupAll(); process.exit(1); });
