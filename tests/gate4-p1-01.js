'use strict';
/**
 * LOGOS GATE 4 — P1-01 Comprehensive Storage & Protocol Suite (Test-First)
 * Chạy: node tests/gate4-p1-01.js
 *
 * Lưu ý: PASS-FAKE-IDB KHÔNG thay thế PASS-BROWSER.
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

const flush = () => new Promise(r => setTimeout(r, 30));

(async function main() {
  console.log('=== LOGOS GATE 4 — P1-01 STORAGE CORE SUITE (PASS-FAKE-IDB ≠ PASS-BROWSER) ===\n');

  // ---------------------------------------------------------------------------
  // SUB-STEP 1: Pure Primitives (AUD-02 7 UTF-8 vectors, AUD-11a, AUD-11b)
  // ---------------------------------------------------------------------------
  console.log('• P1-01.1: Primitives (UTF-8 Digest 7 vectors, isEqualIdbRecord, classifyAndValidateState)');
  {
    const tab = createLogosTab(createSharedBrowserEnv());
    const S = tab.STORE;
    const hasPrims = typeof S.computeRawDigest === 'function'
      && typeof S.computeStateDigest === 'function'
      && typeof S.isEqualIdbRecord === 'function'
      && typeof S.classifyAndValidateState === 'function';

    if (!hasPrims) {
      assert(false, 'T1', 'Thiếu các hàm primitive (computeRawDigest, computeStateDigest, isEqualIdbRecord, classifyAndValidateState)');
      assert(false, 'T2', 'Thiếu isEqualIdbRecord để kiểm AUD-11b');
      assert(false, 'T3', 'Thiếu classifyAndValidateState để kiểm AUD-11a');
    } else {
      // T1: AUD-02 — 7 UTF-8 test vectors khớp 100% Rev 4.1.3.6
      const vietNFC = '{"t":"Việt"}';
      const vietNFD = '{"t":"' + 'Việt'.normalize('NFD') + '"}';
      const emoji = '{"e":"🧠🚀"}';
      const rEmpty = S.computeRawDigest('');
      const rAscii = S.computeRawDigest('abc');
      const rNfc = S.computeRawDigest(vietNFC);
      const rNfd = S.computeRawDigest(vietNFD);
      const rEmoji = S.computeRawDigest(emoji);
      const sA = S.computeStateDigest({ theme: 'light', schemaVersion: 4, _savedAt: 1700000000000 });
      const sB = S.computeStateDigest({ _savedAt: 1700000000000, schemaVersion: 4, theme: 'dark' });

      const vOk =
        rEmpty.byteLength === 0 && rEmpty.rawDigest === 'fnv1a2_raw_v1_0_811c9dc59e3779b1' &&
        rAscii.byteLength === 3 && rAscii.rawDigest === 'fnv1a2_raw_v1_3_1a47e90bc90411c7' &&
        rNfc.byteLength === 14 && rNfc.rawDigest === 'fnv1a2_raw_v1_14_9a930ca54b599d7d' &&
        rNfd.byteLength === 16 && rNfd.rawDigest === 'fnv1a2_raw_v1_16_d657ba1adb41ced8' &&
        rEmoji.byteLength === 16 && rEmoji.rawDigest === 'fnv1a2_raw_v1_16_2f82e7fbb6624197' &&
        sA.byteLength === 60 && sA.stateDigest === 'fnv1a2_state_v1_60_084f893626389ee4' &&
        sB.byteLength === 59 && sB.stateDigest === 'fnv1a2_state_v1_59_a272e950f64e7df4';
      assert(vOk, 'T1', 'AUD-02: Khớp trọn vẹn 7/7 test vector UTF-8 (byteLength + rawDigest + stateDigest)');

      // T2: AUD-11b — isEqualIdbRecord độc lập thứ tự khóa, DAG an toàn, circular & non-JSON -> unverifiable
      const shared = { x: 1, y: 2 };
      const dag1 = { a: shared, b: shared };
      const dag2 = { b: { y: 2, x: 1 }, a: { y: 2, x: 1 } };
      const cyc = { a: 1 }; cyc.self = cyc;
      const eqKeyOrder = S.isEqualIdbRecord({ b: 2, a: 1, c: { z: 3, y: 4 } }, { a: 1, c: { y: 4, z: 3 }, b: 2 });
      const eqDag = S.isEqualIdbRecord(dag1, dag2);
      const eqArrDiff = S.isEqualIdbRecord([1, 2], [2, 1]);
      const eqCyc = S.isEqualIdbRecord(cyc, { a: 1 });
      const eqNan = S.isEqualIdbRecord({ x: NaN }, { x: NaN });
      const eqNegZero = S.isEqualIdbRecord({ x: -0 }, { x: 0 });
      assert(
        eqKeyOrder === 'equal' && eqDag === 'equal' && eqArrDiff === 'not_equal' &&
        eqCyc === 'unverifiable' && eqNan === 'unverifiable' && eqNegZero === 'unverifiable',
        'T2',
        `AUD-11b: isEqualIdbRecord độc lập thứ tự khóa, DAG không báo giả, circular/NaN/-0 -> unverifiable`
      );

      // T3: AUD-11a — classifyAndValidateState tương thích ngược v0..v3, future > 4, corrupt
      const v0Input = { completed: ['L1'] }; // schemaVersion === undefined
      const cV0 = S.classifyAndValidateState(v0Input);
      const cV2 = S.classifyAndValidateState({ schemaVersion: 2, completed: ['L1'] });
      const cV4 = S.classifyAndValidateState({ schemaVersion: 4, completed: ['L1'] });
      const cV5 = S.classifyAndValidateState({ schemaVersion: 5, completed: ['L1'] });
      const cNeg = S.classifyAndValidateState({ schemaVersion: -1 });
      const cFloat = S.classifyAndValidateState({ schemaVersion: 3.5 });
      const cStr = S.classifyAndValidateState({ schemaVersion: '4' });
      const cArr = S.classifyAndValidateState([]);
      assert(
        cV0.status === 'valid' && v0Input.schemaVersion === undefined &&
        cV2.status === 'valid' && cV2.state.schemaVersion === 4 &&
        cV4.status === 'valid' &&
        cV5.status === 'future' &&
        cNeg.status === 'corrupt' && cFloat.status === 'corrupt' && cStr.status === 'corrupt' && cArr.status === 'corrupt',
        'T3',
        'AUD-11a: Phân loại chuẩn v0..v3 (migrate bản sao RAM), v4 valid, >4 future, giá trị khác corrupt'
      );
    }
  }

  // ---------------------------------------------------------------------------
  // SUB-STEP 2: IDB Lifecycle, Epochs, db.onversionchange, C2 beforeunload ban
  // ---------------------------------------------------------------------------
  console.log('\n• P1-01.2: IDB Lifecycle, VersionError, db.onversionchange & C2 beforeunload');
  {
    // T4a: VersionError -> db_version_newer sticky RO
    const env = createSharedBrowserEnv();
    env.idbEnv.seedRaw('logos_v3_db', 2, 'kv', { state: { schemaVersion: 4 } });
    const tab = createLogosTab(env);
    await tab.STORE.openIDB();
    assert(
      tab.STORE.isReadOnly() && tab.STORE._readOnlyReason === 'db_version_newer',
      'T4a',
      `VersionError phải chuyển sang sticky RO db_version_newer (actual=${tab.STORE._readOnlyReason})`
    );
  }
  {
    // T4b: open_error -> sticky RO (D-3 B)
    const env = createSharedBrowserEnv();
    env.idbEnv.failOpenError = new Error('IDB disk error');
    const tab = createLogosTab(env);
    await tab.STORE.openIDB();
    assert(
      tab.STORE.isReadOnly() && tab.STORE._readOnlyReason === 'open_error',
      'T4b',
      `IDB open_error phải chuyển sang sticky RO open_error theo D-3 B (actual=${tab.STORE._readOnlyReason})`
    );
  }
  {
    // T5: db.onversionchange -> sticky RO db_version_changed + bump epochs
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    const db = await tab.STORE.openIDB();
    const prevOpenEp = tab.STORE._openEpoch || 0;
    const prevStateEp = tab.STORE._stateEpoch || 0;
    if (db && typeof db.onversionchange === 'function') {
      db.onversionchange({ oldVersion: 1, newVersion: 2 });
    }
    assert(
      tab.STORE.isReadOnly() && tab.STORE._readOnlyReason === 'db_version_changed' &&
      (tab.STORE._openEpoch || 0) > prevOpenEp && (tab.STORE._stateEpoch || 0) > prevStateEp,
      'T5',
      `db.onversionchange phải khóa RO db_version_changed và tăng openEpoch/stateEpoch`
    );
  }

  // ---------------------------------------------------------------------------
  // SUB-STEP 3: commitState, (revEpochId, rev) CAS, C4, hard_reset, recovery
  // ---------------------------------------------------------------------------
  console.log('\n• P1-01.3: commitState CAS, CSPRNG revEpochId, C4, hard_reset & metadata recovery');
  {
    // T7: CSPRNG revEpochId + entropy_unavailable fail-closed
    const tabOk = createLogosTab(createSharedBrowserEnv());
    const tabNoCrypto = createLogosTab(createSharedBrowserEnv(), { disableCrypto: true });
    const ep = typeof tabOk.STORE.generateRevEpochId === 'function' ? tabOk.STORE.generateRevEpochId() : null;
    const epFail = typeof tabNoCrypto.STORE.generateRevEpochId === 'function' ? tabNoCrypto.STORE.generateRevEpochId() : 'missing';
    assert(
      typeof ep === 'string' && /^re1_[0-9a-f]{32}$/.test(ep) && epFail === null,
      'T7',
      `generateRevEpochId sinh token CSPRNG re1_<32-hex> và trả null (fail-closed) khi thiếu crypto.getRandomValues`
    );
  }
  {
    // T9: revision_exhausted tại Number.MAX_SAFE_INTEGER
    const env = createSharedBrowserEnv();
    const initSt = { schemaVersion: 4, _savedAt: 1700000000000, theme: 'light' };
    const tab = createLogosTab(env);
    const digest = typeof tab.STORE.computeStateDigest === 'function'
      ? tab.STORE.computeStateDigest(initSt).stateDigest : 'd';
    env.idbEnv.seedRaw('logos_v3_db', 1, 'kv', {
      state: initSt,
      'meta:state_rev': { revEpochId: 're1_0123456789abcdef0123456789abcdef', rev: Number.MAX_SAFE_INTEGER, savedAt: 1700000000000, stateDigest: digest }
    });
    tab.STORE.load();
    await tab.STORE.hydrateFromIDB();
    const res = typeof tab.STORE.commitState === 'function'
      ? await tab.STORE.commitState(Object.assign({}, tab.STORE.state, { theme: 'dark' }), { mode: 'normal' })
      : { ok: true };
    assert(
      res && res.ok === false && res.reason === 'revision_exhausted' && tab.STORE.isReadOnly(),
      'T9',
      `Đạt MAX_SAFE_INTEGER phải fail-closed revision_exhausted, không tự vòng về 1 (reason=${res && res.reason})`
    );
  }
  {
    // T10: C4 — IDB thành công nhưng LS QuotaExceededError -> phát store:save-incomplete (không phát store:saved)
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    tab.STORE.load();
    await tab.STORE.hydrateFromIDB();
    const savedEvs = [];
    const incEvs = [];
    tab.BUS.on('store:saved', e => savedEvs.push(e));
    tab.BUS.on('store:save-incomplete', e => incEvs.push(e));
    env.localStorage.failNextSet = new Error('QuotaExceededError');
    tab.STORE.state.theme = 'dark';
    tab.STORE.save();
    await flush();
    assert(
      savedEvs.length === 0 && incEvs.length >= 1,
      'T10',
      `C4: Khi IDB commit nhưng LS lỗi phải phát store:save-incomplete và KHÔNG phát store:saved (saved=${savedEvs.length}, incomplete=${incEvs.length})`
    );
  }
  {
    // T11: commitState hard_reset nguyên tử xóa state + tăng rev + giữ nguyên backup:*
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    tab.STORE.load();
    await tab.STORE.hydrateFromIDB();
    tab.STORE.state.theme = 'dark';
    tab.STORE.save();
    await flush();
    // Ghi thử 1 backup trong kv
    await tab.STORE.idbPut('backup:ls_corrupt', { raw: '{bad', savedAt: 1 });
    const snap = JSON.parse(JSON.stringify(tab.STORE.state));
    const hrRes = typeof tab.STORE.commitState === 'function'
      ? await tab.STORE.commitState(null, { mode: 'hard_reset', expectedStateSnapshot: snap })
      : { ok: false };
    await flush();
    const stEntry = env.idbEnv.readRaw('logos_v3_db', 'kv', 'state');
    const bkEntry = env.idbEnv.readRaw('logos_v3_db', 'kv', 'backup:ls_corrupt');
    const lsAfter = env.localStorage.getItem('logos_v12_state');
    assert(
      hrRes && hrRes.ok === true && !stEntry.exists && bkEntry.exists && lsAfter === null,
      'T11',
      `hard_reset qua commitState xóa state nguyên tử, tăng rev, xóa LS sau commit và bảo toàn backup:*`
    );
  }
  {
    // T12: authorized_metadata_recovery phá deadlock khi meta:state_rev bị hỏng
    const env = createSharedBrowserEnv();
    const goodSt = { schemaVersion: 4, _savedAt: 1700000050000, theme: 'dark' };
    env.idbEnv.seedRaw('logos_v3_db', 1, 'kv', {
      state: goodSt,
      'meta:state_rev': { revEpochId: 'bad_token', rev: -99 }
    });
    const tab = createLogosTab(env);
    tab.STORE.load();
    await tab.STORE.hydrateFromIDB();
    const wasRO = tab.STORE.isReadOnly();
    const recRes = typeof tab.STORE.commitState === 'function'
      ? await tab.STORE.commitState(goodSt, { mode: 'authorized_metadata_recovery' })
      : { ok: false };
    const metaAfter = env.idbEnv.readRaw('logos_v3_db', 'kv', 'meta:state_rev').value;
    assert(
      wasRO && recRes && recRes.ok === true && !tab.STORE.isReadOnly() &&
      metaAfter && /^re1_[0-9a-f]{32}$/.test(metaAfter.revEpochId) && metaAfter.rev === 1,
      'T12',
      `authorized_metadata_recovery phá deadlock metadata hỏng bằng revEpochId CSPRNG mới và rev=1`
    );
  }

  // ---------------------------------------------------------------------------
  // SUB-STEP 4: 2-Slot Backup CAS (C3) & BackupVerificationManifest
  // ---------------------------------------------------------------------------
  console.log('\n• P1-01.4: 2-Slot Conflict Backup (C3) & Resolved Manual Restore');
  {
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    const has2Slot = typeof tab.STORE.writeConflictBackup === 'function'
      && typeof tab.STORE.markConflictResolved === 'function';
    if (!has2Slot) {
      assert(false, 'T13', 'Thiếu writeConflictBackup / markConflictResolved (C3 2-slot)');
    } else {
      const b1 = await tab.STORE.writeConflictBackup('{"a":1}', { schemaVersion: 4, _savedAt: 100 });
      const b2 = await tab.STORE.writeConflictBackup('{"a":2}', { schemaVersion: 4, _savedAt: 100 });
      const ptr1 = env.idbEnv.readRaw('logos_v3_db', 'kv', 'backup:conflict_active').value;
      const resolved = await tab.STORE.markConflictResolved(ptr1.backupId);
      const ptr2 = env.idbEnv.readRaw('logos_v3_db', 'kv', 'backup:conflict_active').value;
      const slotA = env.idbEnv.readRaw('logos_v3_db', 'kv', 'backup:conflict_a');
      const slotB = env.idbEnv.readRaw('logos_v3_db', 'kv', 'backup:conflict_b');
      assert(
        b1.ok && b2.ok && b1.slot !== b2.slot && b1.backupId !== b2.backupId &&
        ptr1.status === 'active' && ptr1.generation === 2 &&
        resolved.ok && ptr2.status === 'resolved_manual_restore' && slotA.exists && slotB.exists,
        'T13',
        `C3: 2-slot a/b luân phiên với backupId duy nhất, generation tăng dần và markConflictResolved giữ nguyên khe a/b`
      );
    }
  }

  // ---------------------------------------------------------------------------
  // SUB-STEP 5: AUD-01 Legacy Writer Same _savedAt, C6 Pre-Hydrate Backup, UI Banner
  // ---------------------------------------------------------------------------
  console.log('\n• P1-01.5: AUD-01 Legacy Writer trùng _savedAt, C6 Backup & UI RO Banner');
  {
    // T15: AUD-01 — Legacy writer ghi đè state B trùng _savedAt = T với state A -> bị phát hiện qua stateDigest
    const env = createSharedBrowserEnv();
    const tabA = createLogosTab(env);
    tabA.STORE.load();
    await tabA.STORE.hydrateFromIDB();
    tabA.STORE.state.theme = 'light';
    tabA.STORE.save();
    await flush();

    const meta = env.idbEnv.readRaw('logos_v3_db', 'kv', 'meta:state_rev').value;
    const savedA = env.idbEnv.readRaw('logos_v3_db', 'kv', 'state').value;
    // Giả lập legacy writer v4.0.0 ghi đè state B KHÁC nội dung nhưng TRÙNG hệt _savedAt = savedA._savedAt!
    const stateB = Object.assign({}, savedA, { theme: 'dark', completed: ['L1'] });
    env.idbEnv.seedRaw('logos_v3_db', 1, 'kv', {
      state: stateB,
      'meta:state_rev': meta
    });

    const tabBoot = createLogosTab(env);
    tabBoot.STORE.load();
    await tabBoot.STORE.hydrateFromIDB();
    assert(
      tabBoot.STORE.isReadOnly() && tabBoot.STORE._readOnlyReason === 'confirmed_out_of_protocol_state',
      'T15',
      `AUD-01: Legacy writer ghi state B trùng _savedAt=${savedA && savedA._savedAt} bị phát hiện qua stateDigest -> confirmed_out_of_protocol_state (actual=${tabBoot.STORE._readOnlyReason})`
    );
  }
  {
    // T16: C6 — Sao lưu thô LS hợp lệ cũ hơn trước khi hydrate ghi đè
    const env = createSharedBrowserEnv();
    const oldLs = { schemaVersion: 4, _savedAt: 1000, theme: 'light' };
    const newIdb = { schemaVersion: 4, _savedAt: 5000, theme: 'dark', completed: ['L1'] };
    const oldLsRaw = JSON.stringify(oldLs);
    env.localStorage.setItem('logos_v12_state', oldLsRaw);
    env.idbEnv.seedRaw('logos_v3_db', 1, 'kv', { state: newIdb });
    const tab = createLogosTab(env);
    tab.STORE.load();
    await tab.STORE.hydrateFromIDB();
    const bk = env.idbEnv.readRaw('logos_v3_db', 'kv', 'backup:ls_pre_hydrate');
    assert(
      bk.exists && bk.value && bk.value.raw === oldLsRaw,
      'T16',
      `C6: Trước khi hydrate ghi đè LS hợp lệ cũ hơn phải sao lưu thô vào backup:ls_pre_hydrate (exists=${bk.exists})`
    );
  }
  {
    // T17: UI render banner chỉ đọc không có inline style (strict CSP)
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    tab.STORE.load();
    tab.STORE.setReadOnly('app_schema_future', { futureVersion: 5 });
    const banner = typeof tab.UI.renderReadOnlyBanner === 'function' ? tab.UI.renderReadOnlyBanner() : '';
    assert(
      banner.length > 0 && /chỉ đọc|read-only|v5/i.test(banner) && !/style=/i.test(banner),
      'T17',
      `UI hiển thị banner chỉ đọc rõ lý do và giữ 0 inline style`
    );
  }

  console.log(`\n=== KẾT QUẢ P1-01 (FAKE-IDB): ${pass} đạt, ${fail} lỗi ===`);
  if (fail > 0) process.exit(1);
})();
