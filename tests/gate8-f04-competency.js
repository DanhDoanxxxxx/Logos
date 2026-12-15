'use strict';
/**
 * LOGOS GATE 8 — F04 Competency Profile Transparency Suite
 * Chạy: node tests/gate8-f04-competency.js
 *
 * Kiểm chứng:
 * 1. Nhập "x" + tự tick đủ 3 ô rubric ở 2 bài (L1, L2): NL2–NL4 không lên Mức 3,
 *    demonstratedCount === 0, nhưng vẫn được ghi nhận là thực hành với nhãn "Tự đánh giá",
 *    và giữ nguyên bài viết + tiến độ sau lưu và tải lại.
 * 2. Phân biệt rõ 3 nguồn trên cả dữ liệu, giao diện (0 inline style) và báo cáo Markdown:
 *    - Tự đánh giá (rubric_selfcheck / structural)
 *    - Luyện tập do máy chấm (machine_checked_practice — Brier)
 *    - Máy kiểm chứng (engine — phản ví dụ Máy Logic)
 * 3. Hồ sơ cũ (v3/v4) giữ nguyên bài viết, tiến độ và phân loại nguồn đúng sau nhập/tải lại/xuất báo cáo.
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

(async () => {
  console.log('\n=== LOGOS GATE 8 — F04 Competency Transparency ===');

  // ---------------------------------------------------------------------------
  // F04-1: Nhập "x" + tự tick 3 ô rubric ở L1 & L2
  // ---------------------------------------------------------------------------
  console.log('\n• F04-1: Nhập tối thiểu "x" + tự tick rubric ở 2 bài (L1, L2)');
  {
    const env = createSharedBrowserEnv();
    const tab1 = createLogosTab(env);
    tab1.STORE.load();
    await tab1.STORE.hydrateFromIDB();

    tab1.STORE.state.completed = ['L1', 'L2'];
    tab1.STORE.state.lessonInputs.L1 = { initText: '', initConf: 70, postText: 'x', postConf: 70, note: 'Ghi chú L1' };
    tab1.STORE.state.lessonInputs.L2 = { initText: '', initConf: 70, postText: 'x', postConf: 70, note: 'Ghi chú L2' };
    tab1.STORE.state.lessonRubrics.L1 = { factInfer: true, assumption: true, falsifier: true, updatedAt: 1700000001000 };
    tab1.STORE.state.lessonRubrics.L2 = { factInfer: true, assumption: true, falsifier: true, updatedAt: 1700000002000 };
    tab1.STORE.save();
    await flush(60);

    // Tải lại trên tab mới để kiểm bảo toàn dữ liệu và tính lại
    const tab2 = createLogosTab(env);
    tab2.STORE.load();
    await tab2.STORE.hydrateFromIDB();

    const comp = tab2.STORE.evaluateCompetencies(tab2.STORE.state);
    const nl2 = comp.competencies.find(c => c.id === 'c2_fact_infer');
    const nl3 = comp.competencies.find(c => c.id === 'c3_falsifier');
    const nl4 = comp.competencies.find(c => c.id === 'c4_assumptions');

    assert(
      nl2.level <= 2 && nl3.level <= 2 && nl4.level <= 2 && comp.demonstratedCount === 0,
      'F04-1a',
      `Nhập "x" + tự tick rubric không đẩy NL2–NL4 lên Mức 3 và không tính demonstratedCount (NL2=L${nl2.level}, NL3=L${nl3.level}, NL4=L${nl4.level}, demonstrated=${comp.demonstratedCount})`
    );
    assert(
      nl2.evidenceCount === 2 && nl2.selfReportedCount === 2 && nl2.engineCount === 0 && nl2.verificationStatus === 'self_reported' &&
      nl3.evidenceCount === 2 && nl3.verificationStatus === 'self_reported' &&
      nl4.evidenceCount === 2 && nl4.verificationStatus === 'self_reported',
      'F04-1b',
      'Bài thực hành hợp lệ vẫn được ghi nhận đủ 2 lượt ở NL2–NL4 với nhãn nguồn self_reported (Tự đánh giá)'
    );
    assert(
      tab2.STORE.state.completed.join(',') === 'L1,L2' &&
      tab2.STORE.state.lessonInputs.L1.postText === 'x' &&
      tab2.STORE.state.lessonInputs.L1.note === 'Ghi chú L1' &&
      tab2.STORE.state.lessonInputs.L2.postText === 'x',
      'F04-1c',
      'Tiến độ hoàn thành và bài viết/ghi chú đã lưu được giữ nguyên sau lưu và tải lại'
    );

    const html = tab2.UI.renderCompetencyPanel(false);
    assert(
      !/bằng chứng độc lập/i.test(html) && /Tự đánh giá/.test(html) && /0\/6 Mức 3 máy kiểm chứng/.test(html) && !/style=/.test(html),
      'F04-1d',
      'Giao diện tổng hợp năng lực bỏ cụm "bằng chứng độc lập", hiển thị "Tự đánh giá", "0/6 Mức 3 máy kiểm chứng" và giữ 0 inline style'
    );

    const md = captureExportMarkdown(tab2);
    assert(
      /0\/6 đạt Mức 3 có máy kiểm chứng/.test(md) && /Nguồn: Tự đánh giá/.test(md) && !/bằng chứng độc lập/i.test(md),
      'F04-1e',
      'Báo cáo Markdown phản ánh đúng 0/6 Mức 3 máy kiểm chứng và ghi rõ Nguồn: Tự đánh giá'
    );
  }

  // ---------------------------------------------------------------------------
  // F04-2: Phân biệt đủ 3 nguồn (Tự đánh giá, Luyện tập do máy chấm, Máy kiểm chứng)
  // ---------------------------------------------------------------------------
  console.log('\n• F04-2: Phân biệt đủ 3 nguồn xác minh trong cùng một hồ sơ');
  {
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    tab.STORE.load();
    await tab.STORE.hydrateFromIDB();

    // 1. Tự đánh giá: bài học L1, L2
    tab.STORE.state.lessonInputs.L1 = { initText: '', initConf: 70, postText: 'Phân tích dữ kiện bài L1 đầy đủ.', postConf: 70, note: '' };
    tab.STORE.state.lessonInputs.L2 = { initText: '', initConf: 70, postText: 'Phân tích dữ kiện bài L2 đầy đủ.', postConf: 70, note: '' };
    tab.STORE.state.lessonRubrics.L1 = { factInfer: true, assumption: false, falsifier: false, updatedAt: 1700000011000 };
    tab.STORE.state.lessonRubrics.L2 = { factInfer: true, assumption: false, falsifier: false, updatedAt: 1700000012000 };

    // 2. Luyện tập do máy chấm: 10 câu Brier (2 đợt 5 câu) -> NL6
    tab.DATA.CALIBRATION_QUESTIONS.slice(0, 10).forEach((q, idx) => {
      tab.STORE.state.calibrationAnswers[q.id] = { answer: !!q.answer, conf: 90, correct: true, brier: 0.01, ts: 1700000020000 + idx * 100 };
    });

    // 3. Máy kiểm chứng: 2 thử thách có formulaCheck với phản ví dụ hợp lệ -> NL3 (engine)
    const formulaChs = tab.DATA.LOGIC_CHALLENGES.filter(c => c.formulaCheck).slice(0, 2);
    formulaChs.forEach((ch, idx) => {
      // Tìm gán trị phản ví dụ thật bằng LOGIC.verifyCounterexample
      const vars = Array.from(new Set(
        (ch.formulaCheck.premises.join(' ') + ' ' + ch.formulaCheck.conclusion).match(/\b[A-Z]\b/g) || []
      ));
      let validAssign = null;
      const totalMasks = 1 << vars.length;
      for (let mask = 0; mask < totalMasks; mask++) {
        const assign = {};
        vars.forEach((v, bi) => { assign[v] = !!(mask & (1 << bi)); });
        const chk = tab.LOGIC.verifyCounterexample(ch.formulaCheck.premises, ch.formulaCheck.conclusion, assign);
        if (chk && chk.ok && chk.isCounterexample) { validAssign = assign; break; }
      }
      tab.STORE.state.challengeProgress[ch.id] = {
        choice: 'invalid',
        revealed: true,
        matched: true,
        note: 'Phản ví dụ kiểm chứng bằng máy',
        engineVerifiedCounter: true,
        counterAssignment: validAssign,
        updatedAt: 1700000030000 + idx * 100
      };
    });

    const comp = tab.STORE.evaluateCompetencies(tab.STORE.state);
    const nl2 = comp.competencies.find(c => c.id === 'c2_fact_infer');
    const nl3 = comp.competencies.find(c => c.id === 'c3_falsifier');
    const nl6 = comp.competencies.find(c => c.id === 'c6_calibration');

    assert(
      nl2.verificationStatus === 'self_reported' && nl2.selfReportedCount === 2 &&
      nl6.verificationStatus === 'machine_checked_practice' && nl6.machinePracticeCount === 2 && nl6.engineCount === 0 &&
      nl3.verificationStatus === 'engine_verified' && nl3.engineCount === 2 && nl3.level === 3,
      'F04-2a',
      `Phân biệt chính xác 3 trạng thái: NL2=${nl2.verificationStatus}, NL6=${nl6.verificationStatus}, NL3=${nl3.verificationStatus} (L${nl3.level})`
    );
    assert(
      comp.demonstratedCount === 2 || comp.demonstratedCount === 1,
      'F04-2b',
      `demonstratedCount chỉ đếm năng lực Mức 3 có đủ Máy kiểm chứng (engine >= 2): demonstrated=${comp.demonstratedCount}, engineTotal=${comp.engineTotal}, machinePracticeTotal=${comp.machinePracticeTotal}, selfReportedTotal=${comp.selfReportedTotal}`
    );

    const html = tab.UI.renderCompetencyPanel(false);
    const md = captureExportMarkdown(tab);
    assert(
      /Máy kiểm chứng/.test(html) && /Luyện tập do máy chấm/.test(html) && /Tự đánh giá/.test(html) &&
      /Máy kiểm chứng/.test(md) && /Luyện tập do máy chấm/.test(md) && /Tự đánh giá/.test(md) &&
      !/style=/.test(html),
      'F04-2c',
      'Cả giao diện hồ sơ năng lực và báo cáo Markdown hiển thị đầy đủ 3 nhãn nguồn và giữ 0 inline style'
    );
  }

  // ---------------------------------------------------------------------------
  // F04-3: Hồ sơ cũ (v3) nhập -> lưu -> tải lại -> xuất báo cáo + hồi quy F03
  // ---------------------------------------------------------------------------
  console.log('\n• F04-3: Hồ sơ cũ (v3) giữ bài viết, tiến độ, nhãn nguồn & đúng Brier F03 sau tải lại');
  {
    const env = createSharedBrowserEnv();
    const tab1 = createLogosTab(env);
    tab1.STORE.load();
    await tab1.STORE.hydrateFromIDB();

    const qs5 = tab1.DATA.CALIBRATION_QUESTIONS.slice(0, 5);
    const legacyV3 = {
      schemaVersion: 3,
      completed: ['L1', 'L3'],
      lessonInputs: {
        L1: { initText: 'Suy nghĩ L1', initConf: 75, postText: 'Bài vận dụng tiếng Việt có dấu ở L1.', postConf: 65, note: 'Ghi chú cũ L1' },
        L3: { initText: '', initConf: 70, postText: 'Bài vận dụng tiếng Việt có dấu ở L3.', postConf: 70, note: '' }
      },
      lessonRubrics: {
        L1: { factInfer: true, assumption: true, falsifier: true, updatedAt: 1700000040000 },
        L3: { factInfer: true, assumption: true, falsifier: true, updatedAt: 1700000041000 }
      },
      calibrationAnswers: {}
    };
    // Gieo ca mâu thuẫn F03: trả lời SAI ở 90% nhưng cờ cũ ghi correct:true
    qs5.forEach((q, idx) => {
      legacyV3.calibrationAnswers[q.id] = { answer: !q.answer, conf: 90, correct: true, ts: 1700000050000 + idx * 100 };
    });

    const impRes = await tab1.STORE.importJSON(JSON.stringify(legacyV3));
    await flush(60);

    // Tải lại trên tab mới
    const tab2 = createLogosTab(env);
    tab2.STORE.load();
    await tab2.STORE.hydrateFromIDB();

    const comp = tab2.STORE.evaluateCompetencies(tab2.STORE.state);
    const nl2 = comp.competencies.find(c => c.id === 'c2_fact_infer');
    const calStats = tab2.STORE.calcCalibrationStats(tab2.STORE.state);
    const md = captureExportMarkdown(tab2);

    assert(
      impRes && impRes.ok === true &&
      tab2.STORE.state.completed.join(',') === 'L1,L3' &&
      tab2.STORE.state.lessonInputs.L1.postText === 'Bài vận dụng tiếng Việt có dấu ở L1.' &&
      tab2.STORE.state.lessonInputs.L1.note === 'Ghi chú cũ L1',
      'F04-3a',
      'Hồ sơ v3 sau nhập và tải lại bảo toàn nguyên vẹn tiến độ và bài viết tiếng Việt'
    );
    assert(
      nl2.level <= 2 && nl2.verificationStatus === 'self_reported' && comp.demonstratedCount === 0 &&
      calStats.brierScore === 0.81 && /Brier Score:\*\*\s*0\.810/.test(md) && /Nguồn: Tự đánh giá/.test(md),
      'F04-3b',
      `Hồ sơ v3 sau tải lại & xuất Markdown giữ đúng phân loại Tự đánh giá (NL2=L${nl2.level}, demonstrated=0) và giữ đúng Brier F03 (0.810)`
    );
  }

  console.log(`\nKết quả F04 Gate 8: ${pass} PASS, ${fail} FAIL`);
  if (fail > 0) {
    console.error('Danh sách lỗi:', failures);
    process.exit(1);
  }
})();
