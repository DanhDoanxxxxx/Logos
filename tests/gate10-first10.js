'use strict';
/**
 * LOGOS GATE 10 — First-10-Minute Guided Experience Suite
 * Chạy: node tests/gate10-first10.js
 *
 * Kiểm chứng:
 * 1. Trang chủ người mới hiện lối vào bài trải nghiệm 10 phút đầu; cả 4 bước render sạch 0 inline style.
 * 2. Chặn nhảy sang Bước 2 nếu chưa chọn nhận định ban đầu ở Bước 1.
 * 3. Hoàn tất 4 bước -> lưu -> tải lại trên tab mới: giữ nguyên toàn bộ nội dung tiếng Việt,
 *    mức chắc chắn trước/sau (80% -> 50%), 3 dữ kiện thiếu, và không tạo điểm năng lực giả.
 * 4. Gửi sang Nhật ký Hiệu chỉnh không bị trùng lặp (dedup theo originKey) và lưu bền vững.
 * 5. Khi ở chế độ Chỉ đọc (Read-Only), chặn ghi và giữ nguyên bản nháp đang nhập.
 * 6. Tương thích bản sao lưu cũ (v3 không có first10) và bảo toàn round-trip xuất/nhập JSON.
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

const flush = (ms = 60) => new Promise(r => setTimeout(r, ms));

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
  console.log('\n=== LOGOS GATE 10 — First-10-Minute Experience ===');

  // ---------------------------------------------------------------------------
  // F10-1: Lối vào trang chủ, chặn bỏ qua Bước 1 & 0 inline style cả 4 bước
  // ---------------------------------------------------------------------------
  console.log('\n• F10-1: Lối vào trang chủ & giao diện 4 bước (0 inline style)');
  {
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    tab.STORE.load();
    await tab.STORE.hydrateFromIDB();

    const homeHtml = tab.UI.viewManifesto();
    assert(
      /btn-start-first10/.test(homeHtml) && /Bắt đầu bài thử 10 phút/.test(homeHtml) && !/style=/.test(homeHtml),
      'F10-1a',
      'Trang chủ người mới hiển thị nút "Bắt đầu bài thử 10 phút" và giữ 0 inline style'
    );

    tab.UI.openFirst10();
    tab.UI.setFirst10Step(2); // chưa chọn stance -> phải giữ ở bước 1
    assert(
      tab.UI.first10Open === true && tab.UI._getFirst10Draft().step === 1,
      'F10-1b',
      'Chưa chọn nhận định ban đầu ở Bước 1 thì không cho nhảy sang Bước 2'
    );

    tab.UI.setFirst10Stance('buy');
    let allClean = true;
    for (let st = 1; st <= 4; st++) {
      tab.UI.setFirst10Step(st);
      const html = tab.UI.renderFirst10Experience();
      if (/style=/.test(html) || !html.includes(`Bước ${st}/4`)) allClean = false;
    }
    assert(
      allClean,
      'F10-1c',
      'Cả 4 bước trải nghiệm 10 phút render đầy đủ và giữ 0 inline style (Strict CSP)'
    );
  }

  // ---------------------------------------------------------------------------
  // F10-2: Hoàn tất 4 bước -> lưu -> tải lại & không làm phình điểm năng lực giả
  // ---------------------------------------------------------------------------
  console.log('\n• F10-2: Lưu bền vững 4 bước, tải lại và giữ liêm chính năng lực');
  {
    const env = createSharedBrowserEnv();
    const tab1 = createLogosTab(env);
    tab1.STORE.load();
    await tab1.STORE.hydrateFromIDB();

    tab1.UI.openFirst10();
    tab1.UI.setFirst10Stance('buy');
    tab1.UI.setFirst10Conf('init', 80);
    tab1.UI._getFirst10Draft().reason = 'Thấy con số 85% nghe khá thuyết phục lúc đầu.';
    tab1.UI.setFirst10Step(2);
    tab1.UI.toggleFirst10Check('control_group');
    tab1.UI.toggleFirst10Check('sample_bias');
    tab1.UI.toggleFirst10Check('natural_fallacy');
    tab1.UI.setFirst10Step(3);
    tab1.UI._getFirst10Draft().selfCritique = 'Mình bị ấn tượng bởi phần trăm cao mà quên hỏi nhóm đối chứng.';
    tab1.UI._getFirst10Draft().changeCondition = 'Thử nghiệm ngẫu nhiên có nhóm giả dược độc lập.';
    tab1.UI.setFirst10Step(4);
    tab1.UI.setFirst10Conf('post', 50);
    tab1.UI._getFirst10Draft().conclusion = 'Chưa mua vội; cần dữ liệu đối chứng và nguồn kiểm định.';
    tab1.UI.completeFirst10();
    await flush(80);

    // Tải lại trên tab mới
    const tab2 = createLogosTab(env);
    tab2.STORE.load();
    await tab2.STORE.hydrateFromIDB();

    const saved = tab2.STORE.state.onboarding && tab2.STORE.state.onboarding.first10;
    const comp = tab2.STORE.evaluateCompetencies(tab2.STORE.state);
    assert(
      saved && saved.completed === true &&
      saved.stance === 'buy' && saved.initConf === 80 && saved.postConf === 50 &&
      saved.checks.length === 3 &&
      saved.reason.includes('85%') &&
      saved.selfCritique.includes('nhóm đối chứng') &&
      saved.changeCondition.includes('giả dược') &&
      saved.conclusion.includes('Chưa mua vội'),
      'F10-2a',
      'Sau lưu và tải lại trên tab mới: bảo toàn đủ 4 bước, tiếng Việt có dấu, 3 dữ kiện thiếu và mức chắc chắn 80% -> 50%'
    );
    assert(
      comp.assessedCount === 0 && comp.demonstratedCount === 0,
      'F10-2b',
      `Hoàn tất bài thử 10 phút không tự nâng bậc năng lực giả (assessed=${comp.assessedCount}, demonstrated=${comp.demonstratedCount})`
    );

    // F10-3: Gửi sang Nhật ký (2 lần không tạo trùng)
    tab2.UI.openFirst10();
    tab2.UI.sendFirst10ToJournal();
    tab2.UI.sendFirst10ToJournal();
    await flush(60);
    const f10Journals = tab2.STORE.state.journal.filter(j => j && j.originKey === 'first10_brainboost');
    assert(
      f10Journals.length === 1 && f10Journals[0].beforeConf === 80 && f10Journals[0].afterConf === 50 && f10Journals[0].falsifier.includes('giả dược'),
      'F10-3a',
      'Gửi bài 10 phút vào Nhật ký chỉ tạo 1 bản ghi (chống trùng theo originKey) với đủ 80% -> 50% và điều kiện đổi ý'
    );

    // Xuất JSON -> Nhập vào hồ sơ mới -> Bảo toàn first10
    const exportedStr = captureExportJSON(tab2);
    const envImp = createSharedBrowserEnv();
    const tabImp = createLogosTab(envImp);
    tabImp.STORE.load();
    await tabImp.STORE.hydrateFromIDB();
    const impRes = await tabImp.STORE.importJSON(exportedStr);
    await flush(60);
    const impF10 = tabImp.STORE.state.onboarding && tabImp.STORE.state.onboarding.first10;
    assert(
      impRes && impRes.ok === true && impF10 && impF10.completed === true && impF10.checks.length === 3 && impF10.conclusion.includes('Chưa mua vội'),
      'F10-3b',
      'Xuất rồi nhập lại JSON bảo toàn nguyên vẹn kết quả bài trải nghiệm 10 phút đầu'
    );
  }

  // ---------------------------------------------------------------------------
  // F10-4: Bảo vệ khi Read-Only & tương thích bản sao lưu cũ v3 không có first10
  // ---------------------------------------------------------------------------
  console.log('\n• F10-4: Chế độ Chỉ đọc & tương thích hồ sơ cũ');
  {
    const env = createSharedBrowserEnv();
    const tab = createLogosTab(env);
    tab.STORE.load();
    await tab.STORE.hydrateFromIDB();

    // Tương thích bản sao lưu v3 không có onboarding.first10
    const legacyV3 = { schemaVersion: 3, completed: ['L1'], onboarding: { goal: 'logic', done: true } };
    const impV3 = await tab.STORE.importJSON(JSON.stringify(legacyV3));
    await flush(50);
    assert(
      impV3 && impV3.ok === true && tab.STORE.state.onboarding.goal === 'logic' && tab.STORE.state.onboarding.first10 === null,
      'F10-4a',
      'Bản sao lưu v3 cũ không có trường first10 vẫn nhập sạch (onboarding.first10 === null)'
    );

    // Chế độ chỉ đọc: chặn ghi và giữ nguyên bản nháp
    tab.STORE._readOnlyReason = 'test_readonly';
    tab.UI.openFirst10();
    tab.UI.setFirst10Stance('skeptical');
    tab.UI._getFirst10Draft().conclusion = 'Nội dung đang gõ khi chỉ đọc';
    tab.UI.completeFirst10();
    await flush(40);
    assert(
      tab.STORE.state.onboarding.first10 === null &&
      tab.UI._getFirst10Draft().conclusion === 'Nội dung đang gõ khi chỉ đọc',
      'F10-4b',
      'Khi ở chế độ Chỉ đọc, completeFirst10() không ghi đè kho và vẫn giữ nguyên nội dung trong bản nháp'
    );
    // F10-5: R2 — Bấm gửi Nhật ký khi đang có lượt khôi phục chờ -> chặn trước khi đổi journal/sentToJournal,
    // không báo thành công, giữ nguyên nội dung để gửi lại sau khi khôi phục xong
    const envR2 = createSharedBrowserEnv();
    const tabR2 = createLogosTab(envR2);
    tabR2.STORE.load();
    await tabR2.STORE.hydrateFromIDB();
    const toasts = [];
    const origToast = tabR2.UI.toast;
    tabR2.UI.toast = function (msg, opts) {
      toasts.push(String(msg || ''));
      return origToast ? origToast.call(this, msg, opts) : undefined;
    };

    tabR2.UI.openFirst10();
    tabR2.UI.setFirst10Stance('buy');
    tabR2.UI.setFirst10Conf('init', 80);
    tabR2.UI._getFirst10Draft().reason = 'Lý do cần giữ lại sau restore';
    tabR2.UI.setFirst10Step(2);
    tabR2.UI.toggleFirst10Check('control_group');
    tabR2.UI.setFirst10Step(3);
    tabR2.UI._getFirst10Draft().changeCondition = 'Thử nghiệm đối chứng độc lập';
    tabR2.UI.setFirst10Step(4);
    tabR2.UI.setFirst10Conf('post', 50);
    tabR2.UI._getFirst10Draft().conclusion = 'Kết luận giữ nguyên để gửi lại';
    tabR2.UI.completeFirst10();
    await flush(60);

    // Giả lập đang có lượt khôi phục chờ khóa
    toasts.length = 0;
    tabR2.STORE._pendingImportCount = 1;
    tabR2.UI.sendFirst10ToJournal();
    await flush(40);
    const jDuringRestore = tabR2.STORE.state.journal.filter(j => j && j.originKey === 'first10_brainboost');
    const saidSuccessDuringRestore = toasts.some(m => /Đã gửi bài thử 10 phút vào Nhật ký/i.test(m));
    assert(
      jDuringRestore.length === 0 &&
      tabR2.UI._getFirst10Draft().sentToJournal === false &&
      tabR2.STORE.state.onboarding.first10.sentToJournal === false &&
      !saidSuccessDuringRestore &&
      tabR2.UI._getFirst10Draft().conclusion === 'Kết luận giữ nguyên để gửi lại',
      'F10-5a',
      'Khi đang khôi phục: chặn gửi trước khi đổi journal/sentToJournal, không báo đã gửi và giữ nguyên nội dung bài thử'
    );

    // Kết thúc khôi phục -> bấm gửi lại -> thành công, tải lại có đúng 1 bản ghi theo originKey
    tabR2.STORE._pendingImportCount = 0;
    toasts.length = 0;
    tabR2.UI.sendFirst10ToJournal();
    await flush(60);
    const saidSuccessAfter = toasts.some(m => /Đã gửi bài thử 10 phút vào Nhật ký/i.test(m));
    const tabR2Reload = createLogosTab(envR2);
    tabR2Reload.STORE.load();
    await tabR2Reload.STORE.hydrateFromIDB();
    const jAfterReload = tabR2Reload.STORE.state.journal.filter(j => j && j.originKey === 'first10_brainboost');
    assert(
      saidSuccessAfter && tabR2.UI._getFirst10Draft().sentToJournal === true &&
      jAfterReload.length === 1 && jAfterReload[0].after.includes('Kết luận giữ nguyên để gửi lại'),
      'F10-5b',
      'Sau khi khôi phục xong bấm gửi lại: báo thành công sau xác nhận và tải lại có đúng 1 bản ghi theo originKey'
    );
  }

  console.log(`\nKết quả Gate 10 (First-10-Min): ${pass} PASS, ${fail} FAIL`);
  if (fail > 0) {
    console.error('Danh sách lỗi:', failures);
    process.exit(1);
  }
})();
