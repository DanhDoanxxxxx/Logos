'use strict';

/**
 * LOGOS LOG-001 (F01) — Storage Integrity & Dual-Version Write Protection Suite (Fake-IDB)
 * Usage: node tests/gate6-log001.js
 */
const { createSharedBrowserEnv, createLogosTab } = require('./helpers/fake-idb');

const flush = () => new Promise(r => setTimeout(r, 40));

(async () => {
  let pass = 0, fail = 0;
  const assert = (cond, id, msg) => {
    if (cond) { pass++; console.log(`  ✓ [${id}] ${msg}`); }
    else { fail++; console.error(`  ✗ [${id}] ${msg}`); }
  };

  console.log('=== LOGOS LOG-001 (F01) — STORAGE INTEGRITY SUITE (FAKE-IDB) ===');

  // L1-01: Same _savedAt, mutated digest after tab initialized -> normal save rejects, preserves state/meta/LS, writes conflict backup without nested lock
  {
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    let heldLock = false;
    let nestedLockDetected = false;
    const origWithLock = tab.STORE._withStorageLock.bind(tab.STORE);
    tab.STORE._withStorageLock = async (fn) => {
      if (heldLock) { nestedLockDetected = true; throw new Error('NESTED_LOCK_DEADLOCK'); }
      heldLock = true;
      try { return await origWithLock(fn); } finally { heldLock = false; }
    };

    const incompleteEvs = [];
    const notifyEvs = [];
    tab.BUS.on('store:save-incomplete', p => incompleteEvs.push(p));
    tab.BUS.on('store:notify', p => notifyEvs.push(p));

    tab.STORE.load();
    await tab.STORE.hydrateFromIDB();
    tab.STORE.state.lessonInputs.L1 = { initText: '', initConf: 60, postText: '', postConf: 60, note: 'INIT_NOTE' };
    tab.STORE.save();
    await flush();

    const metaBefore = env.idbEnv.readRaw('logos_v3_db', 'kv', 'meta:state_rev').value;
    const lsBefore = env.localStorage.getItem('logos_v12_state');
    const st1 = env.idbEnv.readRaw('logos_v3_db', 'kv', 'state').value;
    const oldVerSt = Object.assign({}, JSON.parse(JSON.stringify(st1)), { completed: ['L1'] });
    oldVerSt.lessonInputs.L1.note = 'OLD_VERSION_NOTE';
    env.idbEnv.seedRaw('logos_v3_db', 1, 'kv', { state: oldVerSt, 'meta:state_rev': metaBefore });

    tab.STORE.state.lessonInputs.L1.note = 'CURRENT_TAB_OVERWRITE';
    tab.STORE.save();
    await flush();

    const stAfter = env.idbEnv.readRaw('logos_v3_db', 'kv', 'state').value;
    const metaAfter = env.idbEnv.readRaw('logos_v3_db', 'kv', 'meta:state_rev').value;
    const lsAfter = env.localStorage.getItem('logos_v12_state');
    const conflictPtr = env.idbEnv.readRaw('logos_v3_db', 'kv', 'backup:conflict_active');
    const bundle = await tab.STORE.buildRecoveryBundle();

    assert(
      tab.STORE.isReadOnly() &&
      tab.STORE._readOnlyReason === 'confirmed_out_of_protocol_state' &&
      !nestedLockDetected &&
      stAfter.lessonInputs.L1.note === 'OLD_VERSION_NOTE' &&
      stAfter.completed.join(',') === 'L1' &&
      metaAfter.rev === 1 &&
      lsAfter === lsBefore &&
      incompleteEvs.length === 1 &&
      notifyEvs.length >= 1 &&
      conflictPtr.exists &&
      bundle.idb.state.lessonInputs.L1.note === 'OLD_VERSION_NOTE',
      'L1-01',
      'Cùng _savedAt nhưng digest đổi -> chặn lưu, giữ nguyên state/meta/LS, báo save-incomplete, ghi conflict backup không khóa lồng nhau'
    );
  }

  // L1-02: hard_reset MUST NOT delete conflicting out-of-protocol state
  {
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    tab.STORE.load();
    await tab.STORE.hydrateFromIDB();
    tab.STORE.state.theme = 'light';
    tab.STORE.save();
    await flush();

    const meta = env.idbEnv.readRaw('logos_v3_db', 'kv', 'meta:state_rev').value;
    const st = JSON.parse(JSON.stringify(env.idbEnv.readRaw('logos_v3_db', 'kv', 'state').value));
    st.theme = 'dark';
    env.idbEnv.seedRaw('logos_v3_db', 1, 'kv', { state: st, 'meta:state_rev': meta });

    const hrRes = await tab.STORE.commitState(null, { mode: 'hard_reset' });
    const stAfter = env.idbEnv.readRaw('logos_v3_db', 'kv', 'state');
    assert(
      !hrRes.ok && hrRes.reason === 'confirmed_out_of_protocol_state' && stAfter.exists && stAfter.value.theme === 'dark',
      'L1-02',
      'hard_reset không được xóa nhầm dữ liệu xung đột ngoài giao thức'
    );
  }

  // L1-03: No-metadata state written AFTER tab booted on empty IDB -> rejected by normal save
  {
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    tab.STORE.load();
    await tab.STORE.hydrateFromIDB();

    const lateLegacy = Object.assign(tab.STORE.defaults(), { _savedAt: 1700000099999, completed: ['L2'] });
    env.idbEnv.seedRaw('logos_v3_db', 1, 'kv', { state: lateLegacy });

    tab.STORE.state.completed = ['L3'];
    tab.STORE.save();
    await flush();

    const stAfter = env.idbEnv.readRaw('logos_v3_db', 'kv', 'state').value;
    assert(
      tab.STORE.isReadOnly() && tab.STORE._readOnlyReason === 'confirmed_out_of_protocol_state' && stAfter.completed.join(',') === 'L2',
      'L1-03',
      'Bản ghi không có metadata xuất hiện sau khi tab khởi tạo bị chặn ghi đè và giữ nguyên'
    );
  }

  // L1-04: Data reappears after tombstone (deleted: true) -> blocked both on commitState and on hydrateFromIDB
  {
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    tab.STORE.load();
    await tab.STORE.hydrateFromIDB();
    tab.STORE.state.theme = 'dark';
    tab.STORE.save();
    await flush();
    await tab.STORE.commitState(null, { mode: 'hard_reset' });
    const tombMeta = env.idbEnv.readRaw('logos_v3_db', 'kv', 'meta:state_rev').value;

    const revived = Object.assign(tab.STORE.defaults(), { _savedAt: 1700000123456, completed: ['L4'] });
    env.idbEnv.seedRaw('logos_v3_db', 1, 'kv', { state: revived, 'meta:state_rev': tombMeta });

    tab.STORE.state = Object.assign(tab.STORE.defaults(), { completed: ['L5'] });
    tab.STORE.save();
    await flush();
    const stAfterCommit = env.idbEnv.readRaw('logos_v3_db', 'kv', 'state').value;

    const tabFresh = createLogosTab(env);
    tabFresh.STORE.load();
    await tabFresh.STORE.hydrateFromIDB();

    assert(
      tab.STORE.isReadOnly() && tab.STORE._readOnlyReason === 'confirmed_out_of_protocol_state' &&
      stAfterCommit.completed.join(',') === 'L4' &&
      tabFresh.STORE.isReadOnly() && tabFresh.STORE._readOnlyReason === 'confirmed_out_of_protocol_state',
      'L1-04',
      'Dữ liệu xuất hiện lại sau tombstone (deleted:true) bị chặn ở cả commitState lẫn hydrateFromIDB'
    );
  }

  // L1-05: Consistent legacy profile upgrades cleanly to rev:1 preserving note/journal/theme/backup; confirmed hard_reset deletes state & keeps backup
  {
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    const legacy = Object.assign(tab.STORE.defaults(), {
      _savedAt: 1700000055555,
      theme: 'dark',
      completed: ['L1']
    });
    legacy.lessonInputs.L1 = { initText: '', initConf: 60, postText: '', postConf: 60, note: 'LEGACY_NOTE_OK' };
    legacy.journal.push({ id: 'j_leg', date: '2026-12-01', topic: 'T', before: 'B', beforeConf: 70, evidence: 'E', after: 'A', afterConf: 50, falsifier: 'F' });
    env.localStorage.setItem('logos_v12_state', JSON.stringify(legacy));
    env.idbEnv.seedRaw('logos_v3_db', 1, 'kv', {
      state: legacy,
      'backup:log001_rescue': { marker: 'KEEP_BACKUP', savedAt: 1 }
    });

    tab.STORE.load();
    await tab.STORE.hydrateFromIDB();
    tab.STORE.state.completed.push('L2');
    tab.STORE.save();
    await flush();

    const meta1 = env.idbEnv.readRaw('logos_v3_db', 'kv', 'meta:state_rev').value;
    const st1 = env.idbEnv.readRaw('logos_v3_db', 'kv', 'state').value;
    const bk1 = env.idbEnv.readRaw('logos_v3_db', 'kv', 'backup:log001_rescue');
    const upgradedOk = !tab.STORE.isReadOnly() && meta1 && meta1.rev === 1 &&
      st1.theme === 'dark' && st1.lessonInputs.L1.note === 'LEGACY_NOTE_OK' &&
      st1.journal.some(j => j.id === 'j_leg') && bk1.exists;

    tab.UI.ACTIONS.hardReset();
    await flush();
    const stAfterHr = env.idbEnv.readRaw('logos_v3_db', 'kv', 'state');
    const metaAfterHr = env.idbEnv.readRaw('logos_v3_db', 'kv', 'meta:state_rev').value;
    const bkAfterHr = env.idbEnv.readRaw('logos_v3_db', 'kv', 'backup:log001_rescue');
    const lsAfterHr = env.localStorage.getItem('logos_v12_state');

    assert(
      upgradedOk && !stAfterHr.exists && metaAfterHr.deleted === true && metaAfterHr.rev === 2 &&
      lsAfterHr === null && bkAfterHr.exists && bkAfterHr.value.marker === 'KEEP_BACKUP' && tab.reloadCount === 1,
      'L1-05',
      'Hồ sơ legacy nhất quán nâng cấp sang rev=1 giữ note/journal/theme/backup, và hardReset xóa state nhưng bảo toàn backup cứu hộ'
    );
  }

  // L1-06: Two tabs same protocol + authorized_metadata_recovery still works
  {
    const env = createSharedBrowserEnv();
    const tabA = createLogosTab(env);
    const tabB = createLogosTab(env);
    tabA.STORE.load(); await tabA.STORE.hydrateFromIDB();
    tabA.STORE.state.theme = 'light';
    tabA.STORE.save();
    await flush();

    tabB.STORE.load(); await tabB.STORE.hydrateFromIDB();
    tabA.STORE.state.theme = 'dark';
    tabA.STORE.save();
    await flush();

    tabB.STORE.state.theme = 'light';
    tabB.STORE.save();
    await flush();

    const stAfter = env.idbEnv.readRaw('logos_v3_db', 'kv', 'state').value;
    const metaAfter = env.idbEnv.readRaw('logos_v3_db', 'kv', 'meta:state_rev').value;
    assert(
      !tabA.STORE.isReadOnly() && tabB.STORE.isReadOnly() && tabB.STORE._readOnlyReason === 'stale_tab' &&
      stAfter.theme === 'dark' && metaAfter.rev === 2,
      'L1-06',
      'Hai tab cùng giao thức: Tab A lưu rev=2 hợp lệ, Tab B giữ rev=1 bị chặn stale_tab và không ghi đè'
    );
  }

  // L1-07: Recovery bundle rejected by importJSON & classifyAndValidateState; existing profile preserved; regular backup still imports
  {
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    tab.STORE.load();
    await tab.STORE.hydrateFromIDB();
    tab.STORE.state.lessonInputs.L1 = { initText: '', initConf: 60, postText: '', postConf: 60, note: 'EXISTING_LEARNER_NOTE' };
    tab.STORE.save();
    await flush();

    const bundle = await tab.STORE.buildRecoveryBundle();
    const bundleJson = JSON.stringify(bundle);
    const metaBefore = env.idbEnv.readRaw('logos_v3_db', 'kv', 'meta:state_rev').value;
    const lsBefore = env.localStorage.getItem('logos_v12_state');
    const notifies = [];
    tab.BUS.on('store:notify', p => notifies.push(p && p.msg ? p.msg : ''));

    let rejectedCode = null;
    try {
      tab.STORE.importJSON(bundleJson);
    } catch (e) {
      rejectedCode = e && e.code ? e.code : String(e);
    }
    await flush();

    const stAfterReject = env.idbEnv.readRaw('logos_v3_db', 'kv', 'state').value;
    const metaAfterReject = env.idbEnv.readRaw('logos_v3_db', 'kv', 'meta:state_rev').value;
    const lsAfterReject = env.localStorage.getItem('logos_v12_state');
    const clsDirect = tab.STORE.classifyAndValidateState(bundle);

    // Control: regular JSON backup still imports cleanly
    const regularBackup = Object.assign(tab.STORE.defaults(), { theme: 'dark', completed: ['L1'] });
    regularBackup.lessonInputs.L1 = { initText: '', initConf: 60, postText: '', postConf: 60, note: 'REGULAR_BACKUP_NOTE' };
    tab.STORE.importJSON(JSON.stringify(regularBackup));
    await flush();
    const stAfterReg = env.idbEnv.readRaw('logos_v3_db', 'kv', 'state').value;
    const metaAfterReg = env.idbEnv.readRaw('logos_v3_db', 'kv', 'meta:state_rev').value;

    assert(
      rejectedCode === 'RECOVERY_BUNDLE' &&
      clsDirect.status === 'corrupt' && clsDirect.reason === 'recovery_bundle_not_backup' &&
      stAfterReject.lessonInputs.L1.note === 'EXISTING_LEARNER_NOTE' &&
      metaAfterReject.rev === metaBefore.rev &&
      lsAfterReject === lsBefore &&
      notifies.some(m => /Gói khôi phục|logosRecoveryBundle/i.test(m)) &&
      stAfterReg.lessonInputs.L1.note === 'REGULAR_BACKUP_NOTE' &&
      metaAfterReg.rev === 2,
      'L1-07',
      'importJSON từ chối logosRecoveryBundle (không ghi đè hồ sơ hiện có), vẫn nhập bình thường bản sao lưu JSON chuẩn'
    );
  }

  // L1-08: STORE.save().commitPromise reflects primary success, conflict rejection, and IDB-ok/mirror-fail
  {
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    tab.STORE.load();
    await tab.STORE.hydrateFromIDB();
    tab.STORE.state.lessonInputs.L1 = { initText: '', initConf: 60, postText: '', postConf: 60, note: 'OK_1' };
    const r1 = await tab.STORE.save().commitPromise;

    // Simulate LS quota error on mirror while IDB succeeds
    const origSet = env.localStorage.setItem;
    env.localStorage.setItem = () => { throw new Error('QuotaExceededError'); };
    tab.STORE.state.lessonInputs.L1.note = 'MIRROR_FAIL_2';
    const r2 = await tab.STORE.save().commitPromise;
    env.localStorage.setItem = origSet;

    // Simulate out-of-protocol overwrite -> conflict rejection
    const meta2 = env.idbEnv.readRaw('logos_v3_db', 'kv', 'meta:state_rev').value;
    const st2 = JSON.parse(JSON.stringify(env.idbEnv.readRaw('logos_v3_db', 'kv', 'state').value));
    st2.lessonInputs.L1.note = 'OUT_OF_PROTO_NOTE';
    env.idbEnv.seedRaw('logos_v3_db', 1, 'kv', { state: st2, 'meta:state_rev': meta2 });
    tab.STORE.state.lessonInputs.L1.note = 'SHOULD_FAIL_3';
    const r3 = await tab.STORE.save().commitPromise;

    assert(
      r1 && r1.ok === true && !r1.incomplete &&
      r2 && r2.ok === true && r2.incomplete === true && r2.reason === 'ls_mirror_failed' &&
      r3 && r3.ok === false && r3.reason === 'confirmed_out_of_protocol_state',
      'L1-08',
      'STORE.save().commitPromise trả đúng kết quả cho 3 trạng thái: thành công, IDB ok/mirror lỗi, và xung đột bị từ chối'
    );
  }

  console.log(`\n=== KẾT QUẢ LOG-001 (FAKE-IDB): ${pass} đạt, ${fail} lỗi ===`);
  if (fail > 0) process.exit(1);
})();
