'use strict';
/**
 * LOGOS GATE 4 — Step 0 Regression Suite (R1–R4)
 * Chạy: node tests/gate4-r1-r4.js
 *
 * Kỷ luật test-first:
 * - Trên mã gốc v4.0.0 (Bước 0), toàn bộ R1–R4 PHẢI FAIL (chứng minh test bắt được lỗi thật).
 * - Kết quả khi pass sau khi sửa chỉ là PASS-FAKE-IDB (KHÔNG thay thế PASS-BROWSER).
 */
const { createSharedBrowserEnv, createLogosTab } = require('./helpers/fake-idb');

let pass = 0;
let fail = 0;
const failures = [];

function assert(cond, id, msg) {
  if (cond) {
    pass++;
    console.log(`  ✓ [${id}] ${msg}`);
  } else {
    fail++;
    failures.push(`[${id}] ${msg}`);
    console.log(`  ✗ [${id}] ${msg}`);
  }
}

const flush = () => new Promise(r => setTimeout(r, 25));

(async function main() {
  console.log('=== LOGOS GATE 4 — R1..R4 REGRESSION SUITE (PASS-FAKE-IDB ≠ PASS-BROWSER) ===\n');

  // ---------------------------------------------------------------------------
  // R1 — Future Schema Protection (AUD-04 / D-4, D-5, D-6)
  // ---------------------------------------------------------------------------
  console.log('• R1: Bảo vệ schema tương lai (schemaVersion > 4)');
  {
    // R1a: Boot khi localStorage chứa schemaVersion = 5 không được hạ cấp về 4
    const env = createSharedBrowserEnv();
    const futureState = { schemaVersion: 5, _savedAt: 1700000001000, theme: 'dark', v5Extra: { keep: true } };
    env.localStorage.setItem('logos_v12_state', JSON.stringify(futureState));
    const tab = createLogosTab(env);
    tab.STORE.load();
    await tab.STORE.hydrateFromIDB();
    tab.STORE.save();
    await flush();
    const afterLs = JSON.parse(env.localStorage.getItem('logos_v12_state'));
    assert(
      afterLs && afterLs.schemaVersion === 5 && afterLs.v5Extra && afterLs.v5Extra.keep === true,
      'R1a',
      'Boot/save khi LS có schemaVersion=5 không được hạ cấp về v4 hoặc xóa v5Extra'
    );
  }
  {
    // R1b: importJSON với schemaVersion = 5 phải từ chối trước normalize() và không ghi đè LS
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    tab.STORE.load();
    tab.STORE.state.theme = 'light';
    tab.STORE.save();
    await flush();
    const beforeLs = env.localStorage.getItem('logos_v12_state');
    const futurePayload = JSON.stringify({ schemaVersion: 5, theme: 'dark', v5Field: 123 });
    let rejected = false;
    try {
      const res = tab.STORE.importJSON(futurePayload);
      if (res && res.ok === false) rejected = true;
    } catch (e) {
      rejected = true;
    }
    await flush();
    const afterLs = env.localStorage.getItem('logos_v12_state');
    assert(
      rejected && afterLs === beforeLs,
      'R1b',
      'importJSON với schemaVersion=5 phải từ chối trước normalize() và không ghi đè kho'
    );
  }
  {
    // R1d: decryptBackup với payload mã hóa chứa schemaVersion = 5 phải từ chối trước normalize() và không ghi đè LS
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    tab.STORE.load();
    tab.STORE.state = { schemaVersion: 5, _savedAt: 1700000005000, theme: 'dark', v5Secret: true };
    const encV5 = await tab.STORE.encryptBackup('MatKhauTest123!');
    // Reset tab về v4 hợp lệ
    tab.STORE.state = Object.assign(tab.STORE.defaults(), { theme: 'light' });
    tab.STORE.save();
    await flush();
    const beforeLs = env.localStorage.getItem('logos_v12_state');
    let decRejected = false;
    try {
      await tab.STORE.decryptBackup(encV5, 'MatKhauTest123!');
    } catch (e) {
      decRejected = true;
    }
    await flush();
    const afterLs = env.localStorage.getItem('logos_v12_state');
    assert(
      decRejected && afterLs === beforeLs,
      'R1d',
      'decryptBackup với schemaVersion=5 phải từ chối trước normalize() và không ghi đè kho'
    );
  }
  {
    // R1c: hardReset khi có dữ liệu future v5 phải từ chối xóa LS & IDB
    const env = createSharedBrowserEnv();
    const futureState = { schemaVersion: 5, _savedAt: 1700000002000, v5Extra: 'preserve' };
    env.localStorage.setItem('logos_v12_state', JSON.stringify(futureState));
    env.idbEnv.seedRaw('logos_v3_db', 1, 'kv', { state: futureState });
    const tab = createLogosTab(env, { confirmResult: true });
    tab.STORE.load();
    tab.UI.ACTIONS.hardReset();
    await flush();
    const lsRaw = env.localStorage.getItem('logos_v12_state');
    const idbRaw = env.idbEnv.readRaw('logos_v3_db', 'kv', 'state');
    assert(
      lsRaw !== null && idbRaw.exists && idbRaw.value.schemaVersion === 5,
      'R1c',
      'hardReset khi có schemaVersion=5 phải từ chối xóa cả LS lẫn IDB'
    );
  }

  // ---------------------------------------------------------------------------
  // R2 — Silent Truncation & Validation / Edge Bugs (AUD-05, AUD-07, AUD-08 / D-10, D-11)
  // ---------------------------------------------------------------------------
  console.log('\n• R2: Chống cắt dữ liệu âm thầm & lỗi kiểm định biên (D-10, AUD-07, AUD-08)');
  {
    // R2a: normalize persisted với 505 reflections không được cắt về 500
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    const bigReflections = Array.from({ length: 505 }, (_, i) => ({
      id: `rf_${i}`, date: '2026-01-01', qId: 'q1', question: 'Q', answer: `A${i}`
    }));
    const norm = tab.STORE.normalize({ schemaVersion: 4, reflections: bigReflections }, { source: 'persisted' });
    assert(
      norm.reflections.length === 505,
      'R2a',
      `normalize(..., {source:'persisted'}) phải giữ đủ 505 reflections (thực tế: ${norm.reflections.length})`
    );
  }
  {
    // R2b: importJSON với 505 reflections phải phát cảnh báo store:notify về cắt dữ liệu
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    tab.STORE.load();
    const notifies = [];
    tab.BUS.on('store:notify', p => notifies.push(p));
    const bigReflections = Array.from({ length: 505 }, (_, i) => ({
      id: `rf_${i}`, date: '2026-01-01', qId: 'q1', question: 'Q', answer: `A${i}`
    }));
    tab.STORE.importJSON(JSON.stringify({ schemaVersion: 4, reflections: bigReflections }));
    const hasTruncWarn = notifies.some(n => {
      const txt = typeof n === 'string' ? n : JSON.stringify(n);
      return /500|cắt|giới hạn|reflections/i.test(txt);
    });
    assert(
      hasTruncWarn,
      'R2b',
      'importJSON vượt 500 bản ghi phải phát cảnh báo store:notify nêu rõ việc cắt dữ liệu'
    );
  }
  {
    // R2c: LOGIC.verifyCounterexample phải từ chối assignment rỗng / thiếu biến / sai kiểu
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    const rEmpty = tab.LOGIC.verifyCounterexample('P -> Q', 'Q -> P', {});
    const rBadType = tab.LOGIC.verifyCounterexample('P -> Q', 'Q -> P', { P: 'false', Q: 1 });
    assert(
      rEmpty && rEmpty.ok === false && rBadType && rBadType.ok === false,
      'R2c',
      `LOGIC.verifyCounterexample phải trả ok:false khi thiếu biến/sai kiểu (rEmpty.ok=${rEmpty && rEmpty.ok}, rBadType.ok=${rBadType && rBadType.ok})`
    );
  }
  {
    // R2d: Falsy-zero cho brier === 0 và conf === 0 (AUD-07)
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    const calState = tab.STORE.defaults();
    const qs5 = tab.DATA.CALIBRATION_QUESTIONS.slice(0, 5);
    qs5.forEach((q, idx) => {
      calState.calibrationAnswers[q.id] = { answer: !!q.answer, conf: 0, correct: true, brier: 0, ts: idx + 1 };
    });
    const stats = tab.STORE.calcCalibrationStats(calState);
    assert(
      stats.meanConfPct === 50,
      'R2d',
      `calcCalibrationStats không được ép conf===0 thành 70 (kẹp biên đúng về 50; thực tế meanConfPct=${stats.meanConfPct})`
    );
    // R2e: Whitelist DATA.CALIBRATION_QUESTIONS + không bị falsy-zero ở brier nhỏ/0
    const calStateHi = tab.STORE.defaults();
    qs5.forEach((q, idx) => {
      calStateHi.calibrationAnswers[q.id] = { answer: !!q.answer, conf: 99, correct: true, brier: 0, ts: idx + 1 };
    });
    const evsZeroBrier = tab.STORE.deriveArtifactEvidences(calStateHi).filter(e => e.sourceType === 'calibration');
    const summaryZero = evsZeroBrier[0] ? evsZeroBrier[0].summary : '';
    assert(
      evsZeroBrier.length === 1 && /0.000/.test(summaryZero) && evsZeroBrier[0].rubricScore === 3 && evsZeroBrier[0].verifiedBy === 'machine_checked_practice',
      'R2e',
      `deriveArtifactEvidences không bị falsy-zero ở brier gần 0 và gắn nhãn machine_checked_practice (summary="${summaryZero}", score=${evsZeroBrier[0] && evsZeroBrier[0].rubricScore}, vb=${evsZeroBrier[0] && evsZeroBrier[0].verifiedBy})`
    );
    // R2f: safeDate và reviewLog phải chặn ngày lịch không tồn tại (2026-02-31, 2026-99-99)
    const badDateNorm = tab.STORE.normalize({
      schemaVersion: 4,
      reflections: [{ id: 'rf_bd', date: '2026-02-31', question: 'Q', answer: 'A' }],
      reviewLog: { '2026-02-31': 3, '2026-99-99': 2, '2026-02-28': 4 }
    }, { source: 'import' });
    const rlKeys = Object.keys(badDateNorm.reviewLog);
    assert(
      badDateNorm.reflections[0].date !== '2026-02-31' && rlKeys.length === 1 && rlKeys[0] === '2026-02-28',
      'R2f',
      `safeDate và reviewLog phải loại ngày ảo 2026-02-31 / 2026-99-99 (rf.date=${badDateNorm.reflections[0].date}, reviewLogKeys=${rlKeys.join(',')})`
    );
    // R2g: D-11 import loại mục calibrationAnswers có conf ngoài {50,60,70,80,90,99} và báo số lượng
    const tabD11 = createLogosTab(createSharedBrowserEnv());
    tabD11.STORE.load();
    const d11Notifies = [];
    tabD11.BUS.on('store:notify', p => d11Notifies.push(typeof p === 'string' ? p : JSON.stringify(p)));
    const q1Id = tabD11.DATA.CALIBRATION_QUESTIONS[0].id;
    const q2Id = tabD11.DATA.CALIBRATION_QUESTIONS[1].id;
    tabD11.STORE.importJSON(JSON.stringify({
      schemaVersion: 4,
      calibrationAnswers: {
        [q1Id]: { answer: true, conf: 42, correct: true, brier: 0.1, ts: 1 },
        [q2Id]: { answer: true, conf: 80, correct: true, brier: 0.04, ts: 2 }
      }
    }));
    const hasD11Warn = d11Notifies.some(m => /1|conf|hiệu chỉnh|loại/i.test(m));
    assert(
      !tabD11.STORE.state.calibrationAnswers[q1Id] && !!tabD11.STORE.state.calibrationAnswers[q2Id] && hasD11Warn,
      'R2g',
      `D-11 import phải loại mục conf=42 và thông báo số lượng (hasQ1=${!!tabD11.STORE.state.calibrationAnswers[q1Id]}, hasWarn=${hasD11Warn})`
    );
  }

  // ---------------------------------------------------------------------------
  // R3 — Competency Integrity & NL6 Cap (AUD-06, AUD-12 / D-8, D-9, C5)
  // ---------------------------------------------------------------------------
  console.log('\n• R3: Liêm chính đánh giá năng lực & khóa trần NL6 (D-8, D-9, C5)');
  {
    // R3a: Giả mạo challengeProgress.engineVerifiedCounter: true không có phản ví dụ thật không được cấp nhãn 'engine'
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    const s = tab.STORE.defaults();
    s.challengeProgress = {
      fake_ch_999: {
        choice: 'invalid',
        revealed: true,
        matched: true,
        engineVerifiedCounter: true,
        counterAssignment: {},
        updatedAt: 100
      }
    };
    const evs = tab.STORE.deriveArtifactEvidences(s);
    const forged = evs.filter(e => e.sourceKey && e.sourceKey.includes('fake_ch_999') && e.verifiedBy === 'engine');
    assert(
      forged.length === 0,
      'R3a',
      `Giả mạo challengeProgress không hợp lệ không được nhận verifiedBy:'engine' (nhận được ${forged.length} bằng chứng giả)`
    );
  }
  {
    // R3b: NL6 khóa trần ở L2, Brier là chỉ số phụ, không tính NL6 vào demonstratedCount, và calibration không gắn nhãn 'engine'
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    const s = tab.STORE.defaults();
    s.journal = [
      { id: 'j1', date: '2026-01-01', topic: 'T1', before: 'A', beforeConf: 80, evidence: 'E1', after: 'B', afterConf: 40, falsifier: '' },
      { id: 'j2', date: '2026-01-02', topic: 'T2', before: 'C', beforeConf: 85, evidence: 'E2', after: 'D', afterConf: 35, falsifier: '' }
    ];
    const qIds = (tab.DATA.CALIBRATION_QUESTIONS || []).slice(0, 10).map(q => q.id);
    qIds.forEach((qid, idx) => {
      const q = tab.DATA.CALIBRATION_QUESTIONS.find(x => x.id === qid);
      s.calibrationAnswers[qid] = { answer: !!q.answer, conf: 90, correct: true, brier: 0.01, ts: idx + 1 };
    });
    const evalRes = tab.STORE.evaluateCompetencies(s);
    const nl6 = evalRes.competencies.find(c => c.id === 'c6_calibration');
    const calEvs = tab.STORE.deriveArtifactEvidences(s).filter(e => e.sourceType === 'calibration');
    const anyEngineCal = calEvs.some(e => e.verifiedBy === 'engine');
    assert(
      nl6 && nl6.level <= 2 && !anyEngineCal && evalRes.demonstratedCount === 0,
      'R3b',
      `NL6 phải khóa trần <= L2 (thực tế L${nl6 && nl6.level}), calibration không gắn nhãn 'engine' (anyEngineCal=${anyEngineCal}), demonstratedCount không tính NL6 (thực tế ${evalRes.demonstratedCount})`
    );
  }

  // ---------------------------------------------------------------------------
  // R4 — Storage Safety: Hard Reset, Multi-Tab Stale Write, beforeunload, Corrupted LS Backup
  // ---------------------------------------------------------------------------
  console.log('\n• R4: An toàn lưu trữ (hardReset, đa tab stale write, beforeunload, backup LS hỏng)');
  {
    // R4a: hardReset khi có tab khác mở IDB (onblocked) không được xóa LS rồi reload để IDB cũ hồi sinh
    const env = createSharedBrowserEnv();
    const tabOther = createLogosTab(env);
    tabOther.STORE.load();
    await tabOther.STORE.openIDB();
    env.idbEnv.blockDelete = true; // mô phỏng onblocked thật khi tab khác chưa đóng kịp
    const savedState = Object.assign(tabOther.STORE.defaults(), { _savedAt: 1700000010000, theme: 'dark' });
    env.localStorage.setItem('logos_v12_state', JSON.stringify(savedState));
    env.idbEnv.seedRaw('logos_v3_db', 1, 'kv', { state: savedState });

    const tabReset = createLogosTab(env, { confirmResult: true });
    tabReset.STORE.load();
    tabReset.UI.ACTIONS.hardReset();
    await flush();

    // Giả lập reload: mở tab mới đọc lại
    const tabAfter = createLogosTab(env);
    tabAfter.STORE.load();
    await tabAfter.STORE.hydrateFromIDB();
    const resurrected = tabAfter.STORE.state.theme === 'dark' && tabReset.reloadCount > 0;
    assert(
      !resurrected,
      'R4a',
      `hardReset khi IDB onblocked không được reload mù quáng khiến state cũ hồi sinh (reloadCount=${tabReset.reloadCount}, afterTheme=${tabAfter.STORE.state.theme})`
    );
  }
  {
    // R4b: Multi-tab stale write — Tab B đang giữ R1 không được ghi đè R2 mà Tab A vừa commit
    const env = createSharedBrowserEnv();
    const initState = { schemaVersion: 4, _savedAt: 1700000020000, theme: 'light', completed: [] };
    env.localStorage.setItem('logos_v12_state', JSON.stringify(initState));
    env.idbEnv.seedRaw('logos_v3_db', 1, 'kv', { state: initState });

    const tabA = createLogosTab(env);
    const tabB = createLogosTab(env);
    tabA.STORE.load(); await tabA.STORE.hydrateFromIDB();
    tabB.STORE.load(); await tabB.STORE.hydrateFromIDB();

    // Tab A lưu R2
    tabA.STORE.state.theme = 'dark';
    tabA.STORE.state.completed = ['l01'];
    tabA.STORE.save();
    await flush();

    // Tab B (cũ, đang giữ theme='light', completed=[]) lưu đè
    tabB.STORE.state.fontScale = 'lg';
    tabB.STORE.save();
    await flush();

    const idbFinal = env.idbEnv.readRaw('logos_v3_db', 'kv', 'state').value;
    const lsFinal = JSON.parse(env.localStorage.getItem('logos_v12_state'));
    assert(
      idbFinal && idbFinal.theme === 'dark' && lsFinal && lsFinal.theme === 'dark',
      'R4b',
      `Tab B cũ không được ghi đè R2 của Tab A (idb.theme=${idbFinal && idbFinal.theme}, ls.theme=${lsFinal && lsFinal.theme})`
    );
  }
  {
    // R4c: beforeunload / flushActiveInputs không được gọi STORE.save() gián tiếp khi đóng trang (D-2 / C2)
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    tab.STORE.load();
    let saveCalls = 0;
    const origSave = tab.STORE.save.bind(tab.STORE);
    tab.STORE.save = function () { saveCalls++; return origSave(); };
    // Giả lập đang có bản nháp heritage bẩn
    tab.setDomElement('ls-init-text', { value: 'Suy nghĩ mới chưa kịp lưu' });
    tab.UI.bindGlobalEvents();
    tab.window.dispatchEvent('beforeunload');
    assert(
      saveCalls === 0,
      'R4c',
      `flushActiveInputs() ở đường đóng trang không được gọi STORE.save() (thực tế gọi ${saveCalls} lần)`
    );
  }
  {
    // R4d: localStorage chứa JSON hỏng phải được sao lưu thô vào IDB backup:ls_corrupt trước khi reset (D-7)
    const env = createSharedBrowserEnv();
    const corruptRaw = '{"schemaVersion":4,"broken":';
    env.localStorage.setItem('logos_v12_state', corruptRaw);
    const tab = createLogosTab(env);
    tab.STORE.load();
    await tab.STORE.hydrateFromIDB();
    await flush();
    const backup = env.idbEnv.readRaw('logos_v3_db', 'kv', 'backup:ls_corrupt');
    assert(
      backup.exists && (backup.value === corruptRaw || (backup.value && backup.value.raw === corruptRaw)),
      'R4d',
      `JSON hỏng trong LS phải được sao lưu thô vào IDB backup:ls_corrupt (exists=${backup.exists})`
    );
  }

  console.log(`\n=== KẾT QUẢ R1..R4 (FAKE-IDB): ${pass} đạt, ${fail} lỗi ===`);
  if (fail > 0) {
    process.exit(1);
  }
})();
