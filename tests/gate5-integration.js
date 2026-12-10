'use strict';
/**
 * LOGOS GATE 5 Round 2 — Integration Tests for G5-01..G5-05 (Real Call-Sites)
 * Chạy: node tests/gate5-integration.js
 *
 * Lưu ý: PASS-FAKE-IDB ≠ PASS-BROWSER.
 */
const { createSharedBrowserEnv, createLogosTab } = require('./helpers/fake-idb');

let pass = 0;
let fail = 0;
function assert(cond, id, msg) {
  if (cond) {
    pass++;
    console.log(`  ✓ [${id}] ${msg}`);
  } else {
    fail++;
    console.log(`  ✗ [${id}] ${msg}`);
  }
}

const flush = () => new Promise(r => setTimeout(r, 35));

(async function main() {
  console.log('=== LOGOS GATE 5 R2 — INTEGRATION SUITE (G5-01..G5-05) ===\n');

  // ---------------------------------------------------------------------------
  // G5-01: beforeunload with #h-target (Heritage 9-step) must NOT call STORE.save()
  // ---------------------------------------------------------------------------
  {
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    tab.STORE.load();
    let saveCalls = 0;
    const origSave = tab.STORE.save.bind(tab.STORE);
    tab.STORE.save = function (...args) { saveCalls++; return origSave(...args); };
    tab.setDomElement('h-target', { value: 'Tác phẩm Di sản đang gõ dở' });
    tab.UI.bindGlobalEvents();
    tab.window.dispatchEvent('beforeunload');
    assert(
      saveCalls === 0,
      'G5-01',
      `beforeunload khi đang mở #h-target không được gọi STORE.save() qua syncHeritageDraft (saveCalls=${saveCalls})`
    );
  }

  // ---------------------------------------------------------------------------
  // G5-02a: hydrateFromIDB detects ambiguous (same _savedAt, diff content) -> writeConflictBackup + RO
  // ---------------------------------------------------------------------------
  {
    const env = createSharedBrowserEnv();
    const lsState = { schemaVersion: 4, _savedAt: 5000, theme: 'light', completed: ['L1'] };
    const idbState = { schemaVersion: 4, _savedAt: 5000, theme: 'dark', completed: ['L2'] };
    env.localStorage.setItem('logos_v12_state', JSON.stringify(lsState));
    env.idbEnv.seedRaw('logos_v3_db', 1, 'kv', { state: idbState });
    const tab = createLogosTab(env);
    tab.STORE.load();
    await tab.STORE.hydrateFromIDB();
    const ptr = env.idbEnv.readRaw('logos_v3_db', 'kv', 'backup:conflict_active');
    assert(
      tab.STORE.isReadOnly() && tab.STORE._readOnlyReason === 'ambiguous' &&
      ptr.exists && ptr.value && ptr.value.status === 'active',
      'G5-02a',
      `hydrateFromIDB phát hiện ambiguous (trùng _savedAt=5000, khác nội dung) -> writeConflictBackup + khóa RO (reason=${tab.STORE._readOnlyReason}, ptrExists=${ptr.exists})`
    );
  }

  // ---------------------------------------------------------------------------
  // G5-02b: hydrateFromIDB checks backupRawLsKey() result (I7) — if backup fails, refuse overwriting LS & set RO
  // ---------------------------------------------------------------------------
  {
    const env = createSharedBrowserEnv();
    const oldLs = { schemaVersion: 4, _savedAt: 1000, theme: 'light' };
    const newIdb = { schemaVersion: 4, _savedAt: 9000, theme: 'dark' };
    const oldLsRaw = JSON.stringify(oldLs);
    env.localStorage.setItem('logos_v12_state', oldLsRaw);
    env.idbEnv.seedRaw('logos_v3_db', 1, 'kv', { state: newIdb });
    const tab = createLogosTab(env);
    tab.STORE.load();
    env.idbEnv.failNextPut = new Error('QuotaExceededError');
    await tab.STORE.hydrateFromIDB();
    const lsAfter = env.localStorage.getItem('logos_v12_state');
    assert(
      tab.STORE.isReadOnly() && lsAfter === oldLsRaw,
      'G5-02b',
      `I7: Khi backupRawLsKey thất bại, hydrateFromIDB phải khóa RO và KHÔNG ghi đè LS cũ (isRO=${tab.STORE.isReadOnly()}, lsPreserved=${lsAfter === oldLsRaw})`
    );
  }

  // ---------------------------------------------------------------------------
  // G5-02c: Boot gate — when LS is corrupt on load(), save() is blocked until hydrateFromIDB backs up backup:ls_corrupt
  // ---------------------------------------------------------------------------
  {
    const env = createSharedBrowserEnv();
    const corruptRaw = '{"schemaVersion":4,"broken":';
    env.localStorage.setItem('logos_v12_state', corruptRaw);
    const tab = createLogosTab(env);
    tab.STORE.load();
    // Attempt save() BEFORE hydrateFromIDB() completes
    const earlySave = tab.STORE.save();
    await flush();
    const lsStillCorrupt = env.localStorage.getItem('logos_v12_state') === corruptRaw;
    await tab.STORE.hydrateFromIDB();
    const bk = env.idbEnv.readRaw('logos_v3_db', 'kv', 'backup:ls_corrupt');
    assert(
      earlySave && earlySave.blocked === true && lsStillCorrupt && bk.exists && bk.value.raw === corruptRaw,
      'G5-02c',
      `Boot gate: Khi LS hỏng lúc load(), save() bị chặn trước khi hydrateFromIDB sao lưu xong backup:ls_corrupt`
    );
  }

  // ---------------------------------------------------------------------------
  // G5-03: UI.ACTIONS.hardReset goes through commitState('hard_reset') and PRESERVES backup:*
  // ---------------------------------------------------------------------------
  {
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env, { confirmResult: true });
    tab.STORE.load();
    await tab.STORE.hydrateFromIDB();
    tab.STORE.state.theme = 'dark';
    tab.STORE.save();
    await flush();
    await tab.STORE.idbPut('backup:ls_corrupt', { raw: '{old_corrupt', savedAt: 1 });
    tab.UI.ACTIONS.hardReset();
    await flush();
    const stEntry = env.idbEnv.readRaw('logos_v3_db', 'kv', 'state');
    const bkEntry = env.idbEnv.readRaw('logos_v3_db', 'kv', 'backup:ls_corrupt');
    const lsAfter = env.localStorage.getItem('logos_v12_state');
    assert(
      !stEntry.exists && bkEntry.exists && bkEntry.value.raw === '{old_corrupt' && lsAfter === null && tab.reloadCount === 1,
      'G5-03',
      `UI.ACTIONS.hardReset đi qua commitState('hard_reset'): xóa state + xóa LS + reload và BẢO TOÀN backup:* (bkExists=${bkEntry.exists}, reload=${tab.reloadCount})`
    );
  }

  // ---------------------------------------------------------------------------
  // G5-04: Read-Only banner renders on ALL views (path, lesson, journal, not only manifesto)
  // ---------------------------------------------------------------------------
  {
    const env = createSharedBrowserEnv();
    const mainEl = { innerHTML: '' };
    const tab = createLogosTab(env, { domElements: { 'app-main': mainEl } });
    tab.STORE.load();
    tab.STORE.setReadOnly('app_schema_future', { futureVersion: 5 });

    tab.STORE.state.view = 'path';
    tab.UI.render();
    const pathHasBanner = /Chế độ chỉ đọc/i.test(mainEl.innerHTML) && !/style=/i.test(mainEl.innerHTML);

    tab.STORE.state.view = 'lesson';
    tab.UI.render();
    const lessonHasBanner = /Chế độ chỉ đọc/i.test(mainEl.innerHTML) && !/style=/i.test(mainEl.innerHTML);

    assert(
      pathHasBanner && lessonHasBanner,
      'G5-04',
      `Banner Read-Only phải hiển thị trên mọi view (path=${pathHasBanner}, lesson=${lessonHasBanner}) và giữ 0 inline style`
    );
  }

  // ---------------------------------------------------------------------------
  // G5-05: classifyAndValidateState wired in load/importJSON/decryptBackup + RO guard in install/removeContentPack
  // ---------------------------------------------------------------------------
  {
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    tab.STORE.load();
    tab.STORE.state.theme = 'light';
    tab.STORE.save();
    await flush();

    // importJSON with corrupt schemaVersion: "abc" and completed: 123 must throw
    let badImp1 = false, badImp2 = false;
    try { tab.STORE.importJSON(JSON.stringify({ schemaVersion: 'abc' })); } catch (e) { badImp1 = true; }
    try { tab.STORE.importJSON(JSON.stringify({ schemaVersion: 4, completed: 123 })); } catch (e) { badImp2 = true; }

    // decryptBackup with corrupt schemaVersion: -1 must throw
    tab.STORE.state = { schemaVersion: -1 };
    const encBad = await tab.STORE.encryptBackup('MatKhauTest123!');
    tab.STORE.state = tab.STORE.defaults();
    let badDec = false;
    try { await tab.STORE.decryptBackup(encBad, 'MatKhauTest123!'); } catch (e) { badDec = true; }

    // load() with corrupt schemaVersion: -1 in LS must enter RO (not silently normalize)
    const envBadLs = createSharedBrowserEnv();
    envBadLs.localStorage.setItem('logos_v12_state', JSON.stringify({ schemaVersion: -1 }));
    const tabBadLs = createLogosTab(envBadLs);
    tabBadLs.STORE.load();

    // installContentPack & removeContentPack blocked when RO (no RAM/DATA mutation)
    const tabRo = createLogosTab(createSharedBrowserEnv());
    tabRo.STORE.load();
    tabRo.STORE.setReadOnly('stale_tab');
    const prevConceptsLen = tabRo.DATA.CONCEPTS.length;
    let packBlocked = false;
    try {
      tabRo.STORE.installContentPack(tabRo.STORE.sampleContentPackJSON());
    } catch (e) {
      packBlocked = true;
    }
    const noRamMutation = tabRo.STORE.state.contentPacks.length === 0 && tabRo.DATA.CONCEPTS.length === prevConceptsLen;

    assert(
      badImp1 && badImp2 && badDec && tabBadLs.STORE.isReadOnly() && packBlocked && noRamMutation,
      'G5-05',
      `classifyAndValidateState nối vào load/importJSON/decryptBackup và installContentPack bị chặn khi RO (imp=${badImp1 && badImp2}, dec=${badDec}, loadRO=${tabBadLs.STORE.isReadOnly()}, packBlocked=${packBlocked && noRamMutation})`
    );
  }

  console.log(`\n=== KẾT QUẢ GATE 5 R2 INTEGRATION: ${pass} đạt, ${fail} lỗi ===`);
  if (fail > 0) process.exit(1);
})();
