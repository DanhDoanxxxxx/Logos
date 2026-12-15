'use strict';
/**
 * LOGOS GATE 9 — F05 Calibration Bank Anti-Pattern & NL6 Label Alignment
 * Chạy: node tests/gate9-f05-brier-bank.js
 *
 * Kiểm chứng:
 * 1. Giao diện Calibration Lab không còn nhãn "NL6 Mức 3" hay "verifiedBy: engine",
 *    phản ánh đúng khóa trần NL6 Mức 2 và "machine_checked_practice" (0 inline style).
 * 2. Giữ nguyên 100% ID (cal1..cal15) và đáp án gốc để hồ sơ/bản sao lưu cũ chấm đúng sau nâng cấp.
 * 3. Ngân hàng câu hỏi mở rộng lên 20 câu (10 ĐÚNG / 10 SAI), phá quy luật xen kẽ ở mảng gốc,
 *    và xáo trộn ổn định trong phiên học (kèm xáo trộn lại khi Làm lại từ đầu).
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

const flush = (ms = 50) => new Promise(r => setTimeout(r, ms));

const LEGACY_ANSWERS = {
  cal1: false, cal2: true, cal3: false, cal4: true, cal5: false,
  cal6: true, cal7: false, cal8: true, cal9: false, cal10: true,
  cal11: false, cal12: true, cal13: false, cal14: true, cal15: false
};

(async () => {
  console.log('\n=== LOGOS GATE 9 — F05 Calibration Bank & NL6 Label ===');

  const env = createSharedBrowserEnv();
  const tab = createLogosTab(env);
  tab.STORE.load();
  await tab.STORE.hydrateFromIDB();

  // ---------------------------------------------------------------------------
  // F05-1: Sửa nhãn "NL6 Mức 3" và "verifiedBy: engine" ở Calibration Lab
  // ---------------------------------------------------------------------------
  console.log('\n• F05-1: Nhãn NL6 & nguồn machine_checked_practice trên giao diện Brier Lab');
  {
    tab.DATA.CALIBRATION_QUESTIONS.slice(0, 5).forEach((q, idx) => {
      tab.STORE.state.calibrationAnswers[q.id] = {
        answer: !!q.answer,
        conf: 90,
        correct: true,
        brier: 0.01,
        ts: 1700000000000 + idx * 100
      };
    });
    const html = tab.UI.renderCalibrationLab();
    assert(
      !/NL6 Mức 3/.test(html) && !/verifiedBy:\s*engine/i.test(html),
      'F05-1a',
      'renderCalibrationLab() không còn nhãn sai "NL6 Mức 3" hay "verifiedBy: engine"'
    );
    assert(
      /NL6 khóa trần Mức 2/.test(html) && /machine_checked_practice/.test(html) && /Luyện tập do máy chấm/.test(html) && !/style=/.test(html),
      'F05-1b',
      'renderCalibrationLab() hiển thị rõ "NL6 khóa trần Mức 2", "Luyện tập do máy chấm" và giữ 0 inline style'
    );
  }

  // ---------------------------------------------------------------------------
  // F05-2: Giữ nguyên ID & đáp án cal1..cal15 để hồ sơ cũ chấm đúng sau nâng cấp
  // ---------------------------------------------------------------------------
  console.log('\n• F05-2: Bảo toàn ID và đáp án gốc của 15 câu cũ (cal1..cal15)');
  {
    const qMap = new Map(tab.DATA.CALIBRATION_QUESTIONS.map(q => [q.id, q]));
    const allLegacyPreserved = Object.entries(LEGACY_ANSWERS).every(([id, expectedAns]) => {
      const q = qMap.get(id);
      return q && q.answer === expectedAns;
    });
    assert(
      allLegacyPreserved,
      'F05-2a',
      'Toàn bộ 15 câu cũ (cal1..cal15) giữ nguyên ID và đáp án đúng/sai gốc'
    );

    const legacyBackup = {
      schemaVersion: 4,
      calibrationAnswers: {}
    };
    Object.entries(LEGACY_ANSWERS).forEach(([id, ans], idx) => {
      legacyBackup.calibrationAnswers[id] = { answer: ans, conf: 90, correct: ans, ts: 1700000100000 + idx * 100 };
    });
    const imp = await tab.STORE.importJSON(JSON.stringify(legacyBackup));
    await flush(50);
    const stats = tab.STORE.calcCalibrationStats(tab.STORE.state);
    const comp = tab.STORE.evaluateCompetencies(tab.STORE.state);
    const nl6 = comp.competencies.find(c => c.id === 'c6_calibration');
    assert(
      imp && imp.ok === true &&
      stats.answeredCount === 15 && stats.correctCount === 15 && stats.brierScore === 0.01 &&
      nl6.level === 2 && nl6.machinePracticeCount === 3 && comp.demonstratedCount === 0,
      'F05-2b',
      `Hồ sơ cũ 15 câu (cal1..cal15) chấm đúng 15/15, Brier 0.010, NL6 L2 (3 đợt machine_checked_practice), demonstrated=0`
    );
  }

  // ---------------------------------------------------------------------------
  // F05-3: Mở rộng ngân hàng lên 20 câu cân bằng & phá quy luật xen kẽ
  // ---------------------------------------------------------------------------
  console.log('\n• F05-3: Mở rộng ngân hàng 20 câu cân bằng và không xen kẽ');
  {
    const qs = tab.DATA.CALIBRATION_QUESTIONS;
    const ids = new Set(qs.map(q => q.id));
    const trueCount = qs.filter(q => q.answer === true).length;
    const falseCount = qs.filter(q => q.answer === false).length;
    const allComplete = qs.every(q =>
      typeof q.id === 'string' && q.id &&
      typeof q.topic === 'string' && q.topic.trim().length > 0 &&
      typeof q.statement === 'string' && q.statement.trim().length > 0 &&
      typeof q.answer === 'boolean' &&
      typeof q.source === 'string' && q.source.trim().length > 0 &&
      typeof q.explain === 'string' && q.explain.trim().length > 0
    );
    assert(
      qs.length === 20 && ids.size === 20 && trueCount === 10 && falseCount === 10 && allComplete,
      'F05-3a',
      `Ngân hàng có 20 câu duy nhất, đủ metadata (10 ĐÚNG / 10 SAI; thực tế ${qs.length} câu, ${trueCount}T/${falseCount}F)`
    );
    assert(
      !tab.UI._isStrictlyAlternating(qs),
      'F05-3b',
      'Mảng DATA.CALIBRATION_QUESTIONS gốc không còn xen kẽ ĐÚNG–SAI tuyệt đối'
    );
  }

  // ---------------------------------------------------------------------------
  // F05-4: Xáo trộn thứ tự hiển thị ổn định trong phiên & xáo lại khi reset
  // ---------------------------------------------------------------------------
  console.log('\n• F05-4: Xáo trộn thứ tự hiển thị và ổn định khi điều hướng');
  {
    const d1 = tab.UI.getCalibrationDeck(false).map(q => q.id);
    const d2 = tab.UI.getCalibrationDeck(false).map(q => q.id);
    assert(
      d1.length === 20 && new Set(d1).size === 20 && d1.join(',') === d2.join(','),
      'F05-4a',
      'Thứ tự hiển thị trong cùng phiên giữ ổn định giữa các lần render và chứa đủ 20 câu'
    );

    const seenOrders = new Set();
    let anyStrictAlt = false;
    for (let i = 0; i < 10; i++) {
      const deck = tab.UI.getCalibrationDeck(true);
      if (tab.UI._isStrictlyAlternating(deck)) anyStrictAlt = true;
      seenOrders.add(deck.map(q => q.id).join(','));
    }
    assert(
      seenOrders.size >= 2 && !anyStrictAlt,
      'F05-4b',
      `Xáo trộn tạo thứ tự mới qua các lượt (${seenOrders.size}/10 thứ tự khác nhau) và không sinh chuỗi xen kẽ tuyệt đối`
    );

    // Kiểm tra resetCalibration xáo lại nhưng vẫn cho phép bước tiến/lùi
    const beforeResetOrder = tab.UI.calOrder.slice();
    tab.UI.calIdx = 3;
    tab.UI.resetCalibration();
    assert(
      tab.UI.calIdx === 0 && Array.isArray(tab.UI.calOrder) && tab.UI.calOrder.length === 20 && Object.keys(tab.STORE.state.calibrationAnswers).length === 0,
      'F05-4c',
      `resetCalibration() đưa calIdx về 0, xóa câu đã trả lời và cấp bộ thứ tự 20 câu mới (đổi thứ tự: ${beforeResetOrder.join(',') !== tab.UI.calOrder.join(',')})`
    );
  }

  console.log(`\nKết quả F05 Gate 9: ${pass} PASS, ${fail} FAIL`);
  if (fail > 0) {
    console.error('Danh sách lỗi:', failures);
    process.exit(1);
  }
})();
