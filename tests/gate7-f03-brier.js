'use strict';
/**
 * LOGOS GATE 7 — F03 Unified Brier Score & NL6 Verification Suite
 * Chạy: node tests/gate7-f03-brier.js
 *
 * Kiểm chứng:
 * 1. Câu trả lời mâu thuẫn với cờ `correct`/`brier` đã lưu + ID câu hỏi không tồn tại:
 *    Thinking Lab (calcCalibrationStats + renderCalibrationLab), báo cáo Markdown và NL6
 *    (deriveArtifactEvidences + evaluateCompetencies) đều trả về cùng kết quả đối chiếu đáp án.
 * 2. Hai mốc chuẩn: tự tin 90% trả lời đúng -> Brier = 0.01 (0.010); trả lời sai -> Brier = 0.81 (0.810).
 * 3. Giữ tương thích bản sao lưu cũ (v0/v3/v4 thiếu trường hoặc lệch cờ `correct`).
 * 4. Giữ nhất quán sau lưu, tải lại, xuất/nhập JSON thường và bản sao lưu mã hóa AES-GCM.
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
    console.error(`  ✗ [${id}] FAIL: ${msg}`);
  }
}

const flush = (ms = 40) => new Promise(r => setTimeout(r, ms));

function captureExportMarkdown(tab) {
  let mdText = '';
  const vmGlobal = tab.ctx || {};
  const origBlob = vmGlobal.Blob;
  vmGlobal.Blob = function MockBlob(parts, opts) {
    if (opts && /markdown/i.test(String(opts.type || ''))) {
      mdText = Array.isArray(parts) ? parts.join('') : String(parts || '');
    }
    return new origBlob(parts, opts);
  };
  try {
    tab.STORE.exportMarkdown();
  } finally {
    vmGlobal.Blob = origBlob;
  }
  return mdText;
}

function captureExportJSON(tab) {
  let jsonText = '';
  const vmGlobal = tab.ctx || {};
  const origBlob = vmGlobal.Blob;
  vmGlobal.Blob = function MockBlob(parts, opts) {
    if (opts && /json/i.test(String(opts.type || ''))) {
      jsonText = Array.isArray(parts) ? parts.join('') : String(parts || '');
    }
    return new origBlob(parts, opts);
  };
  try {
    tab.STORE.exportJSON();
  } finally {
    vmGlobal.Blob = origBlob;
  }
  return jsonText;
}

(async () => {
  console.log('\n=== LOGOS GATE 7 — F03 Unified Brier Score & NL6 ===');

  // ---------------------------------------------------------------------------
  // F03-1: Mâu thuẫn answer vs correct + ID giả -> 3 nguồn thống nhất (90% sai = 0.81)
  // ---------------------------------------------------------------------------
  console.log('\n• F03-1: Mâu thuẫn cờ correct & ID câu hỏi không tồn tại (mốc 90% sai = 0,81)');
  {
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    tab.STORE.load();
    const qs5 = tab.DATA.CALIBRATION_QUESTIONS.slice(0, 5);

    const rawState = tab.STORE.defaults();
    qs5.forEach((q, idx) => {
      rawState.calibrationAnswers[q.id] = {
        answer: !q.answer,
        conf: 90,
        correct: true, // Cố tình mâu thuẫn với đáp án
        brier: 0.01,   // Cố tình mâu thuẫn với đáp án
        ts: 1700000000000 + idx * 1000
      };
    });
    rawState.calibrationAnswers['fake_q_999'] = {
      answer: true,
      conf: 90,
      correct: true,
      brier: 0.01,
      ts: 1700000009000
    };

    // Kiểm tra ngay cả trên state chưa qua normalize()
    tab.STORE.state = rawState;
    const rawStats = tab.STORE.calcCalibrationStats(rawState);
    const rawEvs = tab.STORE.deriveArtifactEvidences(rawState).filter(e => e.sourceType === 'calibration');
    const rawMd = captureExportMarkdown(tab);
    const deck1 = typeof tab.UI.getCalibrationDeck === 'function' ? tab.UI.getCalibrationDeck(false) : tab.DATA.CALIBRATION_QUESTIONS;
    tab.UI.calIdx = Math.max(0, deck1.findIndex(q => q.id === qs5[0].id));
    const rawLabHtml = tab.UI.renderCalibrationLab();

    assert(
      rawStats.answeredCount === 5 && rawStats.correctCount === 0 && rawStats.accuracyPct === 0 && rawStats.brierScore === 0.81,
      'F03-1a',
      `calcCalibrationStats trên state mâu thuẫn phải bỏ ID giả và tính Brier=0.81 (thực tế: n=${rawStats.answeredCount}, ok=${rawStats.correctCount}, brier=${rawStats.brierScore})`
    );
    assert(
      rawEvs.length === 1 && /Brier: 0\.810/.test(rawEvs[0].summary) && rawEvs[0].rubricScore === 1,
      'F03-1b',
      `NL6 deriveArtifactEvidences khớp Brier 0.810 và rubricScore=1 (summary="${rawEvs[0] && rawEvs[0].summary}")`
    );
    assert(
      /Số câu đã trả lời:\*\*\s*5\s*\(Đúng 0 · Độ chính xác 0%\)/.test(rawMd) && /Brier Score:\*\*\s*0\.810/.test(rawMd),
      'F03-1c',
      'exportMarkdown khớp Thinking Lab & NL6 (5 câu, Đúng 0, 0%, Brier 0.810)'
    );
    assert(
      /Chưa đúng ✕/.test(rawLabHtml) && /Brier câu này:\s*<strong>0\.810<\/strong>/.test(rawLabHtml),
      'F03-1d',
      'Thẻ câu hỏi đơn trong Thinking Lab (renderCalibrationLab) hiển thị Chưa đúng ✕ và Brier 0.810'
    );

    // Kiểm tra sau normalize()
    const norm = tab.STORE.normalize(rawState, { source: 'import' });
    assert(
      !norm.calibrationAnswers['fake_q_999'] &&
      Object.keys(norm.calibrationAnswers).length === 5 &&
      qs5.every(q => norm.calibrationAnswers[q.id].correct === false && norm.calibrationAnswers[q.id].brier === 0.81),
      'F03-1e',
      'normalize() loại bỏ ID không tồn tại và chuẩn hóa lại correct=false, brier=0.81 cho đủ 5 câu'
    );
  }

  // ---------------------------------------------------------------------------
  // F03-2: Mốc chuẩn 90% đúng = 0,01 (dù cờ lưu là correct:false, brier:0.81)
  // ---------------------------------------------------------------------------
  console.log('\n• F03-2: Mốc chuẩn 90% trả lời đúng -> Brier = 0,01');
  {
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    tab.STORE.load();
    const qs5 = tab.DATA.CALIBRATION_QUESTIONS.slice(0, 5);

    const stateRight = tab.STORE.defaults();
    qs5.forEach((q, idx) => {
      stateRight.calibrationAnswers[q.id] = {
        answer: !!q.answer,
        conf: 90,
        correct: false, // Mâu thuẫn ngược
        brier: 0.81,
        ts: 1700000100000 + idx * 1000
      };
    });
    const normRight = tab.STORE.normalize(stateRight, { source: 'import' });
    tab.STORE.state = normRight;
    const stats = tab.STORE.calcCalibrationStats(normRight);
    const evs = tab.STORE.deriveArtifactEvidences(normRight).filter(e => e.sourceType === 'calibration');
    const md = captureExportMarkdown(tab);
    const deck2 = typeof tab.UI.getCalibrationDeck === 'function' ? tab.UI.getCalibrationDeck(false) : tab.DATA.CALIBRATION_QUESTIONS;
    tab.UI.calIdx = Math.max(0, deck2.findIndex(q => q.id === qs5[0].id));
    const html = tab.UI.renderCalibrationLab();

    assert(
      stats.answeredCount === 5 && stats.correctCount === 5 && stats.accuracyPct === 100 && stats.brierScore === 0.01,
      'F03-2a',
      `90% đúng: Thinking Lab Brier=0.01, đúng 5/5 (thực tế: brier=${stats.brierScore}, ok=${stats.correctCount}/${stats.answeredCount})`
    );
    assert(
      evs.length === 1 && /Brier: 0\.010/.test(evs[0].summary) && evs[0].rubricScore === 3,
      'F03-2b',
      `90% đúng: NL6 Brier=0.010, rubricScore=3 (summary="${evs[0] && evs[0].summary}")`
    );
    assert(
      /Số câu đã trả lời:\*\*\s*5\s*\(Đúng 5 · Độ chính xác 100%\)/.test(md) && /Brier Score:\*\*\s*0\.010/.test(md) &&
      /Trả lời đúng ✓/.test(html) && /Brier câu này:\s*<strong>0\.010<\/strong>/.test(html),
      'F03-2c',
      '90% đúng: Markdown và thẻ câu hỏi UI đều khớp Brier 0.010 và Trả lời đúng ✓'
    );
  }

  // ---------------------------------------------------------------------------
  // F03-3: Hỗn hợp 90% (3 đúng + 2 sai => Brier = (3*0.01 + 2*0.81)/5 = 0.330)
  // ---------------------------------------------------------------------------
  console.log('\n• F03-3: Hỗn hợp 3 đúng + 2 sai ở mức tự tin 90% (Brier = 0,330)');
  {
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    tab.STORE.load();
    const qs5 = tab.DATA.CALIBRATION_QUESTIONS.slice(0, 5);
    const mixed = tab.STORE.defaults();
    qs5.forEach((q, idx) => {
      const isRight = idx < 3;
      mixed.calibrationAnswers[q.id] = {
        answer: isRight ? !!q.answer : !q.answer,
        conf: 90,
        correct: !isRight, // Đảo ngược toàn bộ cờ lưu
        brier: isRight ? 0.81 : 0.01,
        ts: 1700000200000 + idx * 1000
      };
    });
    const normMixed = tab.STORE.normalize(mixed, { source: 'import' });
    tab.STORE.state = normMixed;
    const stats = tab.STORE.calcCalibrationStats(normMixed);
    const evs = tab.STORE.deriveArtifactEvidences(normMixed).filter(e => e.sourceType === 'calibration');
    const md = captureExportMarkdown(tab);
    assert(
      stats.answeredCount === 5 && stats.correctCount === 3 && stats.accuracyPct === 60 && stats.brierScore === 0.33 &&
      evs.length === 1 && /Brier: 0\.330/.test(evs[0].summary) && /Brier Score:\*\*\s*0\.330/.test(md),
      'F03-3a',
      `Hỗn hợp 3 đúng + 2 sai ở 90% đồng bộ 0.330 ở cả Thinking Lab, NL6 và Markdown (brier=${stats.brierScore})`
    );
  }

  // ---------------------------------------------------------------------------
  // F03-4: Vòng đời đầy đủ: submitCalAnswer -> lưu -> tải lại -> xuất/nhập JSON & mã hóa
  // ---------------------------------------------------------------------------
  console.log('\n• F03-4: Vòng đời lưu, tải lại, xuất/nhập JSON thường và sao lưu mã hóa AES-GCM');
  {
    const env = createSharedBrowserEnv();
    const tab1 = createLogosTab(env);
    tab1.STORE.load();
    await tab1.STORE.hydrateFromIDB();
    const qs5 = tab1.DATA.CALIBRATION_QUESTIONS.slice(0, 5);

    tab1.UI.setCalConf(90);
    qs5.forEach(q => tab1.UI.submitCalAnswer(q.id, !!q.answer));
    await flush(60);

    // Tải lại trên tab mới
    const tab2 = createLogosTab(env);
    tab2.STORE.load();
    await tab2.STORE.hydrateFromIDB();
    const reloadStats = tab2.STORE.calcCalibrationStats(tab2.STORE.state);
    const reloadEvs = tab2.STORE.deriveArtifactEvidences(tab2.STORE.state).filter(e => e.sourceType === 'calibration');
    const reloadMd = captureExportMarkdown(tab2);
    assert(
      reloadStats.answeredCount === 5 && reloadStats.correctCount === 5 && reloadStats.brierScore === 0.01 &&
      reloadEvs.length === 1 && /Brier: 0\.010/.test(reloadEvs[0].summary) && /Brier Score:\*\*\s*0\.010/.test(reloadMd),
      'F03-4a',
      'Sau submitCalAnswer -> lưu -> tải lại: Thinking Lab, NL6 và Markdown đều khớp 0.010'
    );

    // Xuất JSON, sửa cờ mâu thuẫn + bơm ID giả, nhập vào hồ sơ mới
    const exportedStr = captureExportJSON(tab2);
    const parsedExport = JSON.parse(exportedStr);
    qs5.forEach(q => {
      parsedExport.calibrationAnswers[q.id].correct = false;
      parsedExport.calibrationAnswers[q.id].brier = 0.81;
    });
    parsedExport.calibrationAnswers['ghost_q_404'] = { answer: true, conf: 90, correct: true, brier: 0.01, ts: 999 };

    const envImport = createSharedBrowserEnv();
    const tabImp = createLogosTab(envImport);
    tabImp.STORE.load();
    await tabImp.STORE.hydrateFromIDB();
    const okImp = await tabImp.STORE.importJSON(JSON.stringify(parsedExport));
    await flush(60);

    // Tải lại sau khi nhập JSON
    const tabImpReload = createLogosTab(envImport);
    tabImpReload.STORE.load();
    await tabImpReload.STORE.hydrateFromIDB();
    const impStats = tabImpReload.STORE.calcCalibrationStats(tabImpReload.STORE.state);
    const impEvs = tabImpReload.STORE.deriveArtifactEvidences(tabImpReload.STORE.state).filter(e => e.sourceType === 'calibration');
    const impMd = captureExportMarkdown(tabImpReload);
    assert(
      okImp && okImp.ok === true && !tabImpReload.STORE.state.calibrationAnswers['ghost_q_404'] &&
      impStats.answeredCount === 5 && impStats.correctCount === 5 && impStats.brierScore === 0.01 &&
      impEvs.length === 1 && /Brier: 0\.010/.test(impEvs[0].summary) && /Brier Score:\*\*\s*0\.010/.test(impMd),
      'F03-4b',
      'Nhập JSON có cờ mâu thuẫn + ID giả rồi tải lại: tự chữa lành về 0.010 ở cả 3 nơi và loại ID giả'
    );

    // Sao lưu mã hóa AES-GCM từ state mâu thuẫn (5 sai @ 90% nhưng cờ ghi correct:true) -> giải mã ở hồ sơ mới
    const envEnc = createSharedBrowserEnv();
    const tabSrcEnc = createLogosTab(envEnc);
    tabSrcEnc.STORE.load();
    tabSrcEnc.STORE.state = tabSrcEnc.STORE.defaults();
    qs5.forEach((q, idx) => {
      tabSrcEnc.STORE.state.calibrationAnswers[q.id] = {
        answer: !q.answer,
        conf: 90,
        correct: true,
        brier: 0.01,
        ts: 1700000300000 + idx * 1000
      };
    });
    const encStr = await tabSrcEnc.STORE.encryptBackup('PassF03Test#2026');

    const envDec = createSharedBrowserEnv();
    const tabDec = createLogosTab(envDec);
    tabDec.STORE.load();
    await tabDec.STORE.hydrateFromIDB();
    await tabDec.STORE.decryptBackup(encStr, 'PassF03Test#2026');
    await flush(60);

    const tabDecReload = createLogosTab(envDec);
    tabDecReload.STORE.load();
    await tabDecReload.STORE.hydrateFromIDB();
    const decStats = tabDecReload.STORE.calcCalibrationStats(tabDecReload.STORE.state);
    const decEvs = tabDecReload.STORE.deriveArtifactEvidences(tabDecReload.STORE.state).filter(e => e.sourceType === 'calibration');
    const decMd = captureExportMarkdown(tabDecReload);
    assert(
      decStats.answeredCount === 5 && decStats.correctCount === 0 && decStats.brierScore === 0.81 &&
      decEvs.length === 1 && /Brier: 0\.810/.test(decEvs[0].summary) && /Brier Score:\*\*\s*0\.810/.test(decMd),
      'F03-4c',
      'Giải mã sao lưu AES-GCM có cờ mâu thuẫn rồi tải lại: tự chữa lành về 0.810 ở cả Thinking Lab, NL6 và Markdown'
    );
  }

  // ---------------------------------------------------------------------------
  // F03-5: Tương thích bản sao lưu cũ (v3 & v0 thiếu brier / lệch correct)
  // ---------------------------------------------------------------------------
  console.log('\n• F03-5: Đọc bản sao lưu cũ (v3 và bản không schemaVersion)');
  {
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    tab.STORE.load();
    await tab.STORE.hydrateFromIDB();
    const qs5 = tab.DATA.CALIBRATION_QUESTIONS.slice(0, 5);

    const legacyV3 = {
      schemaVersion: 3,
      completed: ['L1'],
      calibrationAnswers: {}
    };
    qs5.forEach((q, idx) => {
      legacyV3.calibrationAnswers[q.id] = {
        answer: !q.answer,
        conf: 90,
        correct: true, // cờ cũ sai, lại thiếu brier và ts
      };
    });
    const okV3 = await tab.STORE.importJSON(JSON.stringify(legacyV3));
    await flush(40);
    const sV3 = tab.STORE.calcCalibrationStats(tab.STORE.state);
    const evV3 = tab.STORE.deriveArtifactEvidences(tab.STORE.state).filter(e => e.sourceType === 'calibration');
    assert(
      okV3 && okV3.ok === true && tab.STORE.state.completed.includes('L1') &&
      sV3.answeredCount === 5 && sV3.correctCount === 0 && sV3.brierScore === 0.81 &&
      evV3.length === 1 && /Brier: 0\.810/.test(evV3[0].summary),
      'F03-5a',
      'Bản sao lưu v3 cũ thiếu brier và lệch cờ correct được nhập sạch và thống nhất 0.810'
    );

    const legacyV0 = {
      completed: ['L2'],
      calibrationAnswers: {}
    };
    qs5.forEach(q => {
      legacyV0.calibrationAnswers[q.id] = { answer: !!q.answer, conf: 90 };
    });
    const okV0 = await tab.STORE.importJSON(JSON.stringify(legacyV0));
    await flush(40);
    const sV0 = tab.STORE.calcCalibrationStats(tab.STORE.state);
    const evV0 = tab.STORE.deriveArtifactEvidences(tab.STORE.state).filter(e => e.sourceType === 'calibration');
    assert(
      okV0 && okV0.ok === true && tab.STORE.state.completed.includes('L2') &&
      sV0.answeredCount === 5 && sV0.correctCount === 5 && sV0.brierScore === 0.01 &&
      evV0.length === 1 && /Brier: 0\.010/.test(evV0[0].summary),
      'F03-5b',
      'Bản sao lưu v0 không schemaVersion & thiếu correct/brier được nhập sạch và thống nhất 0.010'
    );
  }

  console.log(`\nKết quả F03 Gate 7: ${pass} PASS, ${fail} FAIL`);
  if (fail > 0) {
    console.error('Danh sách lỗi:', failures);
    process.exit(1);
  }
})();
