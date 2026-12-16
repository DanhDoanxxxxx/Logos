'use strict';
/* Chạy: node tests/run-tests.js  (không cần cài thêm gói nào) */
const fs = require('fs'), path = require('path'), vm = require('vm'), nodeCrypto = require('crypto');
const root = path.join(__dirname, '..');
const PKG_VER = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version;

function makeStorage() {
  const m = new Map();
  return {
    getItem(k) { return m.has(k) ? m.get(k) : null; },
    setItem(k, v) { m.set(k, String(v)); },
    removeItem(k) { m.delete(k); }
  };
}

const fakeDoc = {
  addEventListener() {},
  getElementById() { return null; },
  documentElement: { classList: { toggle() {} } }
};
const fakeWin = {
  addEventListener() {},
  scrollTo() {},
  location: { hash: '', protocol: 'file:', href: 'file:///index.html' },
  history: { replaceState(s, t, url) { fakeWin.location.hash = url; } }
};
const ctx = {
  console,
  localStorage: makeStorage(),
  sessionStorage: makeStorage(),
  document: fakeDoc,
  window: fakeWin,
  setTimeout,
  clearTimeout,
  AbortController,
  URL,
  TextDecoder,
  TextEncoder,
  btoa: str => Buffer.from(str, 'binary').toString('base64'),
  atob: b64 => { const clean = String(b64).replace(/\s+/g, ''); if (!/^[A-Za-z0-9+/]*={0,2}$/.test(clean) || clean.length % 4 === 1) throw new Error('Invalid Base64'); return Buffer.from(clean, 'base64').toString('binary'); },
  crypto: nodeCrypto.webcrypto,
  fetch: null
};
vm.createContext(ctx);

const files = [
  'data/core', 'data/lessons', 'data/heritage', 'data/logic-lab', 'data/library-recall',
  'core/events', 'core/store', 'core/store-storage', 'core/store-competency', 'core/store-export-recall', 'core/logic-engine', 'core/ai-tutor',
  'ui/shell', 'ui/shell-events', 'ui/shell-modals', 'ui/view-manifesto', 'ui/views-learn', 'ui/view-heritage', 'ui/view-logic', 'ui/view-logic-challenges',
  'ui/view-lab', 'ui/view-lab-tools', 'ui/view-lab-ai', 'ui/view-library', 'ui/views-review', 'ui/view-backup-packs'
].map(f => fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8'));
vm.runInContext(
  files.join('\n;\n') + '\n;this.DATA=DATA;this.BUS=BUS;this.LOGIC=LOGIC;this.STORE=STORE;this.AI_TUTOR=AI_TUTOR;this.UI=UI;this.hasOwnKey=hasOwnKey;',
  ctx
);
const { DATA, BUS, LOGIC, STORE, AI_TUTOR, UI, hasOwnKey } = ctx;

let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) pass++; else { fail++; console.error('  ✗ ' + msg); } };
const section = t => console.log('• ' + t);

(async function main() {
  section('Cú pháp mọi tệp JS & Service Worker');
  (function walk(d) {
    fs.readdirSync(d).forEach(n => {
      const p = path.join(d, n);
      if (fs.statSync(p).isDirectory()) return walk(p);
      if (p.endsWith('.js') && !p.includes('tests')) {
        try { new vm.Script(fs.readFileSync(p, 'utf8'), { filename: p }); pass++; }
        catch (e) { fail++; console.error('  ✗ ' + p + ': ' + e.message); }
      }
    });
  })(path.join(root, 'js'));
  try { new vm.Script(fs.readFileSync(path.join(root, 'sw.js'), 'utf8'), { filename: 'sw.js' }); pass++; }
  catch (e) { fail++; console.error('  ✗ sw.js: ' + e.message); }

  section('Tam đoạn luận: 256 mô hình');
  let b = 0, a = 0, c = 0;
  for (let f = 1; f <= 4; f++) for (const x of 'AEIO') for (const y of 'AEIO') for (const z of 'AEIO') {
    const r = LOGIC.evaluateSyllogism(x, y, z, f);
    if (r.boolValid) b++; if (r.arisValid) a++; if (r.conditionalOnly) c++;
  }
  ok(b === 15, `Boole hợp lệ phải = 15 (được ${b})`);
  ok(a === 24, `Aristotle hợp lệ phải = 24 (được ${a})`);
  ok(c === 9, `Có điều kiện phải = 9 (được ${c})`);
  ok(LOGIC.evaluateSyllogism('A', 'A', 'A', 1).boolValid, 'Barbara AAA-1 hợp lệ');
  ok(!LOGIC.evaluateSyllogism('A', 'A', 'A', 2).boolValid, 'AAA-2 không hợp lệ');

  section('Parser, Bảng chân trị & Kiểm định 0 tiền đề');
  const V = (p, q) => LOGIC.evaluateCustom(p, q);
  ok(V('P -> Q', 'Q -> P').valid === false, 'Khẳng định hệ quả không hợp lệ');
  ok(V('P -> Q\nP', 'Q').valid === true, 'Modus Ponens hợp lệ');
  ok(V('!P || Q', 'P -> Q').valid === true, 'Kéo theo ≡ ¬P ∨ Q');
  ok(V('P -> Q -> R', 'P -> (Q -> R)').valid === true, '→ kết hợp phải');
  ok(V('P ^ ~P', 'Q').contradictoryPremises === true, 'Tiền đề mâu thuẫn được nhận diện');
  ok(LOGIC.formatAst(LOGIC.parseExpr('P v Q & R')) === 'P ∨ Q ∧ R', '∧ ưu tiên hơn ∨');
  ok(LOGIC.formatAst(LOGIC.parseExpr('P V Q')) === 'P ∨ Q', 'Chữ V hoa giữa 2 toán hạng hiểu là ∨');
  ok(V('V -> Q', 'Q').vars.includes('V'), 'Chữ V ở vị trí biến vẫn là biến V');
  ok(V('P', 'A & B & C & D & E').ok === false, 'Từ chối > 4 biến');

  const taut0 = V('', 'P v ¬P');
  ok(taut0.ok && taut0.zeroPremises && taut0.tautologyConclusion && taut0.valid, '0 tiền đề: P ∨ ¬P là Hằng đúng');
  const contra0 = V('', 'P & ¬P');
  ok(contra0.ok && contra0.zeroPremises && contra0.contradictionConclusion && !contra0.valid, '0 tiền đề: P ∧ ¬P là Hằng sai');
  const cont0 = V('', 'P -> Q');
  ok(cont0.ok && cont0.zeroPremises && !cont0.tautologyConclusion && !cont0.contradictionConclusion && cont0.counterRows.length === 1, '0 tiền đề: P → Q là Ngẫu nhiên (1 dòng Sai)');
  ok(V('', '').ok === false, 'Từ chối khi cả tiền đề và kết luận đều trống');

  for (const f of DATA.LOGIC_FORMS) {
    const r = LOGIC.evaluate(f.id);
    ok((r.counterRows.length === 0) === !!f.valid, `Dạng ${f.id}: nhãn hợp lệ khớp bảng chân trị`);
  }
  DATA.LOGIC_PRESETS.forEach(p => ok(V(p.premises, p.conclusion).ok, `Preset ${p.id} phân tích được`));
  DATA.SYLLOGISM_PRESETS.forEach(p => ok(!!LOGIC.evaluateSyllogism(p.m1, p.m2, p.mc, p.fig).code, `Preset ${p.id} đánh giá được`));

  section('Toàn vẹn dữ liệu');
  const dup = arr => arr.filter((x, i) => arr.indexOf(x) !== i);
  ok(JSON.stringify(DATA.LESSON_ORDER.slice().sort()) === JSON.stringify(Object.keys(DATA.LESSONS).sort()), 'LESSON_ORDER khớp LESSONS');
  DATA.MODULES.forEach(m => { if (m.target && m.target.type === 'lesson') ok(!!DATA.LESSONS[m.target.id], `Phân hệ ${m.id} trỏ tới bài có thật`); });
  const cid = DATA.CONCEPTS.map(x => x.id);
  ok(!dup(cid).length, 'ID khái niệm không trùng');
  DATA.CONCEPTS.forEach(x => (x.links || []).forEach(t => ok(cid.includes(t), `Liên kết ${x.id} → ${t} tồn tại`)));
  DATA.LESSON_ORDER.forEach(id => (DATA.LESSONS[id].relatedConcepts || []).forEach(r => ok(cid.includes(r), `Bài ${id} → khái niệm ${r} tồn tại`)));
  ok(!dup(DATA.RECALL_DECK.map(x => x.id)).length, 'ID thẻ ôn tập không trùng');
  DATA.LAB_SCENARIOS.forEach(s => {
    ok((s.offlineQuestions || []).length === 3, `Tình huống ${s.id} đủ 3 câu hỏi ngoại tuyến`);
    (s.relatedLessons || []).forEach(l => ok(!!DATA.LESSONS[l], `Tình huống ${s.id} → bài ${l} tồn tại`));
  });
  DATA.LOGIC_CHALLENGES.forEach(ch => ok(['valid_check', 'invalid'].includes(ch.answer), `Thử thách ${ch.id} có đáp án hợp lệ`));

  section('Store.normalize (nhập JSON, kiểm định sâu & reviewLog)');
  const evil = STORE.normalize({
    completed: ['L1', 'L1', 'FAKE'],
    bookmarks: ['L2', 'L2'],
    journal: [{ id: '"><img src=x onerror=alert(1)>', date: 'bad-date', topic: 12345, before: null, after: { x: 1 }, beforeConf: '<script>1</script>', afterConf: 999 }],
    customLabCases: [{ id: 'ok', title: 999, claim: ['bad'], conf: 'bad' }],
    premortems: [{ id: 'pm1', title: 'Test', s1: 'EXTREME', s2: 'low', s3: 123, conf: -10 }],
    customRecallCards: [{ q: { bad: 1 } }, { q: 'Hợp lệ', a: 42 }],
    heritageDraft: { target: 999, s1: null, stance: 'HACKED', rubric: { ev: 1 } },
    heritageWorks: [{ id: 'hw1', date: '2026-01-01', data: { target: ['x'], stance: 'BAD' } }],
    reviewLog: { '2026-12-01': 5, 'bad-key': 10, '2026-12-02': -3 },
    theme: 'x', lessonId: 'NOPE', view: 'hack'
  });
  ok(evil.completed.length === 1 && evil.completed[0] === 'L1', 'Khử trùng lặp và lọc completed hợp lệ');
  ok(evil.bookmarks.length === 1 && evil.bookmarks[0] === 'L2', 'Khử trùng lặp bookmarks');
  ok(evil.journal[0].beforeConf === 75 && evil.journal[0].afterConf === 100, 'Độ chắc chắn ngoài biên/độc hại được chuẩn hóa');
  ok(evil.journal[0].topic === '' && evil.journal[0].before === '' && evil.journal[0].after === '', 'Ép kiểu chuỗi rỗng cho các trường sai kiểu trong journal');
  ok(/^\d{4}-\d{2}-\d{2}$/.test(evil.journal[0].date), 'Ngày không hợp lệ được đưa về định dạng YYYY-MM-DD');
  ok(evil.customLabCases[0].conf === 65 && evil.customLabCases[0].title === '' && evil.customLabCases[0].claim === '', 'Chuẩn hóa sâu customLabCases');
  ok(evil.premortems[0].s1 === 'high' && evil.premortems[0].s2 === 'low' && evil.premortems[0].s3 === 'med' && evil.premortems[0].conf === 0, 'Chuẩn hóa enum mức độ và conf trong premortems');
  ok(evil.customRecallCards.length === 1 && evil.customRecallCards[0].q === 'Hợp lệ' && evil.customRecallCards[0].a === '', 'Lọc & chuẩn hóa customRecallCards');
  ok(evil.heritageDraft.target === STORE.defaults().heritageDraft.target && evil.heritageDraft.s1 === '' && evil.heritageDraft.stance === 'conditional', 'Chuẩn hóa sâu heritageDraft');
  ok(evil.heritageWorks[0].data.target === '' && evil.heritageWorks[0].data.stance === 'conditional', 'Chuẩn hóa sâu heritageWorks');
  ok(evil.reviewLog['2026-12-01'] === 5 && !evil.reviewLog['bad-key'] && !evil.reviewLog['2026-12-02'], 'Chuẩn hóa reviewLog lọc ngày hợp lệ và số dương');
  ok(/^[a-zA-Z0-9_-]{1,64}$/.test(evil.journal[0].id), 'ID độc hại bị thay thế');
  ok(evil.theme === 'light' && evil.lessonId === 'L1' && evil.view === 'manifesto', 'Giá trị ngoài danh sách bị đưa về mặc định');
  ok(STORE.normalize(null).view === 'manifesto', 'Đầu vào null trả về mặc định');

  const deepEvil = STORE.normalize({
    lessonInputs: { L1: { initText: 123, initConf: 'bad', postConf: -50, note: 'ok' }, FAKE: { note: 'drop' }, L2: null },
    labAudits: { sc1: { stance: 'A', conf: 150, postConf: 'x' }, 'bad<id>': { stance: 'drop' } },
    recallState: { r1: { days: -5, streak: 'nan', reviews: 2.7, nextReview: 'bad', ease: 99, lapses: -2 }, 'bad<id>': { days: 1 } }
  });
  ok(deepEvil.lessonInputs.L1.initText === '' && deepEvil.lessonInputs.L1.initConf === 60 && deepEvil.lessonInputs.L1.postConf === 0 && !deepEvil.lessonInputs.FAKE && !deepEvil.lessonInputs.L2, 'Chuẩn hóa sâu lessonInputs');
  ok(deepEvil.labAudits.sc1.conf === 100 && deepEvil.labAudits.sc1.postConf === 100 && !deepEvil.labAudits['bad<id>'], 'Chuẩn hóa sâu labAudits');
  ok(deepEvil.recallState.r1.days === 1 && deepEvil.recallState.r1.streak === 0 && deepEvil.recallState.r1.reviews === 3 && deepEvil.recallState.r1.ease === 3.2 && deepEvil.recallState.r1.lapses === 0 && !deepEvil.recallState['bad<id>'], 'Chuẩn hóa sâu recallState (kèm ease & lapses)');

  section('Lặp lại ngắt quãng SM-2 / FSRS-lite & Biểu đồ nhiệt 91 ngày');
  STORE.state = STORE.defaults();
  const r1 = STORE.rateRecallCard('rc1', 'good');
  const r2 = STORE.rateRecallCard('rc1', 'good');
  const r3 = STORE.rateRecallCard('rc1', 'easy');
  const r4 = STORE.rateRecallCard('rc1', 'hard');
  ok(r1.days === 3 && r1.streak === 1 && r1.ease >= 2.5, 'Lần 1 good: 3 ngày, streak = 1');
  ok(r2.days === 6 && r2.streak === 2, 'Lần 2 good: tăng lên 6 ngày, streak = 2');
  ok(r3.days > r2.days && r3.streak === 4 && r3.ease > r2.ease, `Lần 3 easy từ streak 2: tăng thích ứng (${r3.days} ngày), ease tăng`);
  ok(r4.days === 1 && r4.streak === 0 && r4.reviews === 4 && r4.lapses === 1 && r4.ease < r3.ease, 'Lần 4 hard: về 1 ngày, streak = 0, lapses = 1, ease giảm');
  ok(STORE.getReviewStreak() >= 1, 'reviewLog ghi nhận chuỗi ôn tập hôm nay >= 1 ngày');

  const hmHtml = UI.renderRecallHeatmap();
  const rectCount = (hmHtml.match(/<rect\b/g) || []).length;
  ok(rectCount === 91 && hmHtml.includes('role="img"'), `Biểu đồ nhiệt SVG hiển thị đủ 91 ngày (${rectCount} ô)`);

  section('Hash Routing & Liên kết sâu');
  STORE.state = STORE.defaults();
  ok(UI.applyHashRoute('#/lesson/L7/2', false) && STORE.state.view === 'lesson' && STORE.state.lessonId === 'L7' && STORE.state.lessonTab === 2, 'Hash #/lesson/L7/2 định tuyến đúng bài & tab');
  ok(UI.buildHash() === '#/lesson/L7/2', 'buildHash() tái tạo chính xác #/lesson/L7/2');
  ok(UI.applyHashRoute('#/concept/base_rate', false) && STORE.state.view === 'library' && UI.buildHash() === '#/concept/base_rate', 'Hash #/concept/base_rate mở đúng khái niệm');
  ok(UI.applyHashRoute('#/heritage/aspects', false) && STORE.state.view === 'heritage' && UI.heritageTab === 'aspects', 'Hash #/heritage/aspects mở đúng tab 10 phương diện');
  ok(UI.applyHashRoute('#/logic/syllogism', false) && STORE.state.view === 'logic' && UI.logicTab === 'syllogism', 'Hash #/logic/syllogism mở đúng tab Tam đoạn luận');
  ok(UI.applyHashRoute('#/lab/bayes', false) && STORE.state.view === 'lab' && UI.labTab === 'bayes', 'Hash #/lab/bayes mở đúng tab Mô phỏng Bayes');
  ok(UI.applyHashRoute('#/journal/recall', false) && STORE.state.view === 'journal' && UI.journalTab === 'recall', 'Hash #/journal/recall mở đúng tab Ôn tập');
  ok(UI.applyHashRoute('#/invalid/route', false) === false, 'Hash không hợp lệ bị từ chối an toàn');

  section('Tìm kiếm tiếng Việt không dấu (normVi) & UI');
  ok(UI.normVi('Ngụy biện Đọc Ngang — Đạo đức') === 'nguy bien doc ngang — dao duc', 'UI.normVi bỏ dấu và chuyển đ/Đ -> d chính xác');
  const hitsNoDia = UI.collectGlobalSearchHits('nguy bien');
  ok(hitsNoDia.length > 0, `Tìm toàn cục "nguy bien" không dấu trả về kết quả (${hitsNoDia.length})`);
  const hitsTongNho = UI.collectGlobalSearchHits('tong nho');
  ok(hitsTongNho.some(h => h.type.includes('Di sản')), 'Tìm toàn cục "tong nho" tìm ra Di sản Tống Nho');
  UI.libCat = 'Tất cả';
  UI.libSearch = 'doc ngang';
  ok(UI.renderLibraryCards().includes('Đọc ngang'), 'Thư viện Tri thức tìm không dấu "doc ngang" khớp "Đọc ngang"');
  UI.libSearch = '';

  section('Mô phỏng Bayes (UI.calcBayes)');
  const by = UI.calcBayes({ N: 1000, prior: 1, sens: 90, spec: 90 });
  ok(Math.abs(by.ppv - 8.3333) < 0.05, `Bayes PPV chuẩn ≈ 8.33% (được ${by.ppv.toFixed(2)}%)`);
  ok(Math.abs(by.npv - 99.8877) < 0.05, `Bayes NPV chuẩn ≈ 99.89% (được ${by.npv.toFixed(2)}%)`);
  ok(Math.abs(by.ppv2 - 45.0) < 0.1, `Bayes kiểm tra độc lập lần 2 ≈ 45.0% (được ${by.ppv2.toFixed(2)}%)`);

  section('Hoàn tác xóa bản ghi (Undo)');
  STORE.state = STORE.defaults();
  const initialLen = STORE.state.journal.length;
  let capturedUndo = null;
  const origToast = UI.toast;
  UI.toast = (msg, opts) => { if (opts && opts.onAction) capturedUndo = opts.onAction; };
  UI.deleteJournal('j_seed');
  ok(STORE.state.journal.length === initialLen - 1 && typeof capturedUndo === 'function', 'Xóa bản ghi nhật ký và tạo hàm Hoàn tác');
  capturedUndo();
  ok(STORE.state.journal.length === initialLen && STORE.state.journal[0].id === 'j_seed', 'Gọi Hoàn tác khôi phục đúng bản ghi về vị trí ban đầu');
  UI.toast = origToast;

  section('AI_TUTOR (NO_KEY, HTTP 403, OK, Timeout & Cancel)');
  AI_TUTOR.clearConfig();
  const rNoKey = await AI_TUTOR.callGemini('sys', 'usr');
  ok(!rNoKey.ok && rNoKey.reason === 'NO_KEY', 'Không có khóa API trả về NO_KEY ngay lập tức');

  AI_TUTOR.saveConfig('fake-key-123', 'gemini-2.5-flash', true);
  ok(AI_TUTOR.isSessionOnly() === true && AI_TUTOR.getApiKey() === 'fake-key-123', 'Lưu khóa API vào sessionStorage mặc định');

  let fetchCalls = 0;
  ctx.fetch = async () => { fetchCalls++; return { ok: false, status: 403 }; };
  const r403 = await AI_TUTOR.callGemini('sys', 'usr');
  ok(!r403.ok && r403.reason === 'HTTP_403' && fetchCalls === 1, 'HTTP 403 không thử lại lãng phí');

  ctx.fetch = async () => ({
    ok: true,
    status: 200,
    json: async () => ({ candidates: [{ content: { parts: [{ text: 'Phản hồi Socratic thử nghiệm' }] } }] })
  });
  const rOk = await AI_TUTOR.callGemini('sys', 'usr');
  ok(rOk.ok && rOk.text === 'Phản hồi Socratic thử nghiệm', 'Phản hồi Gemini hợp lệ được trích xuất đúng');

  const origTimeout = AI_TUTOR.REQUEST_TIMEOUT_MS;
  AI_TUTOR.REQUEST_TIMEOUT_MS = 40;
  ctx.fetch = (url, opts) => new Promise((resolve, reject) => {
    opts.signal.addEventListener('abort', () => reject(new Error('Aborted')));
  });
  const cancelPromise = AI_TUTOR.callGemini('sys', 'usr');
  setTimeout(() => AI_TUTOR.cancelActiveRequest(), 10);
  const rCancel = await cancelPromise;
  ok(!rCancel.ok && rCancel.reason === 'ABORTED', 'cancelActiveRequest() hủy yêu cầu đang chạy và trả về ABORTED');
  AI_TUTOR.REQUEST_TIMEOUT_MS = origTimeout;
  AI_TUTOR.clearConfig();

  section('PWA & Kiểm toán Tiếp cận (A11y)');
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
  ok(manifest.short_name === 'LOGOS' && manifest.display === 'standalone', 'manifest.webmanifest hợp lệ');
  ok(fs.existsSync(path.join(root, 'assets/icon.svg')), 'assets/icon.svg tồn tại');
  const swSrc = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  const assetMatches = swSrc.match(/'\.\/[^']+'/g) || [];
  ok(assetMatches.length >= 18, `sw.js khai báo đủ tài nguyên cốt lõi (${assetMatches.length})`);
  assetMatches.forEach(tok => {
    const rel = tok.slice(3, -1);
    if (!rel) return; // './'
    ok(fs.existsSync(path.join(root, rel)), `Tài nguyên PWA trong sw.js tồn tại: ${rel}`);
  });

  const a11yFiles = ['index.html', ...fs.readdirSync(path.join(root, 'js/ui')).filter(f => f.endsWith('.js')).sort().map(f => 'js/ui/' + f)];
  a11yFiles.forEach(rel => {
    const src = fs.readFileSync(path.join(root, rel), 'utf8');
    const noType = (src.match(/<button(?![^>]*\btype=)[^>]*>/g) || []).length;
    ok(noType === 0, `${rel}: 100% thẻ <button> có type="button" (thiếu: ${noType})`);
    const badTabBar = (src.match(/<div class="tab-bar"(?![^>]*role="tablist")/g) || []).length;
    ok(badTabBar === 0, `${rel}: mọi .tab-bar đều có role="tablist"`);
    const badTabBtn = (src.match(/<button(?![^>]*role="tab")[^>]*class="tab-btn/g) || []).length;
    ok(badTabBtn === 0, `${rel}: mọi .tab-btn đều có role="tab"`);
  });
  const idxHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  ok(idxHtml.includes('class="skip-link"') && idxHtml.includes('aria-live="polite"'), 'index.html có skip-link và aria-live="polite"');


  section('Pha 3: Markdown an toàn, AI Đa lượt/Đa nhà cung cấp, Bản đồ SVG & Anki TSV');
  const mdHtml = UI.renderSafeMd('**Đậm** *nghiêng* `code` <script>alert(1)</script>\n- Mục 1\n- Mục 2');
  ok(mdHtml.includes('<strong>Đậm</strong>') && mdHtml.includes('<em>nghiêng</em>') && mdHtml.includes('<code>code</code>'), 'renderSafeMd định dạng đúng đậm/nghiêng/code');
  ok(mdHtml.includes('<ul><li>Mục 1</li><li>Mục 2</li></ul>'), 'renderSafeMd định dạng đúng danh sách gạch đầu dòng');
  ok(!mdHtml.includes('<script>') && mdHtml.includes('&lt;script&gt;'), 'renderSafeMd chặn XSS tuyệt đối');

  // aiSessions normalization
  const normAi = STORE.normalize({
    aiSessions: {
      'lab:sc1': [
        { role: 'user', text: 'Lập trường A' },
        { role: 'model', text: 'Câu hỏi Socratic', mode: 'Gemini' },
        { role: 'bad', text: '' }
      ],
      'bad<key>': [{ role: 'user', text: 'drop' }]
    }
  });
  ok(normAi.aiSessions['lab:sc1'].length === 2 && !normAi.aiSessions['bad<key>'], 'STORE.normalize chuẩn hóa sâu aiSessions và lọc khóa độc hại');

  // Multi-provider Ollama localhost without key + OpenAI-compatible mock
  AI_TUTOR.clearConfig();
  AI_TUTOR.saveConfig('', 'llama3.1', true, 'openai_compat', 'http://localhost:11434/v1/chat/completions');
  ok(AI_TUTOR.getProvider() === 'openai_compat' && AI_TUTOR.isConfigured() === true, 'Ollama localhost hợp lệ không cần API Key');
  ctx.fetch = async (url, opts) => {
    const parsed = JSON.parse(opts.body);
    ok(parsed.messages.length === 4 && parsed.messages[0].role === 'system', 'OpenAI-compat gửi đủ system + lịch sử đa lượt');
    return {
      ok: true,
      status: 200,
      headers: { get: () => 'application/json' },
      json: async () => ({ choices: [{ message: { content: 'Phản hồi đa lượt từ Ollama' } }] })
    };
  };
  const rCont = await AI_TUTOR.continueDialogue(false, [
    { role: 'user', text: 'Lượt 1' },
    { role: 'model', text: 'Hỏi 1' }
  ], 'Trả lời lượt 2');
  ok(rCont.ok !== false && rCont.text === 'Phản hồi đa lượt từ Ollama', 'continueDialogue đa lượt qua OpenAI-compat/Ollama thành công');

  // Offline multi-turn fallback
  AI_TUTOR.clearConfig();
  const rOffCont = await AI_TUTOR.continueDialogue(false, [
    { role: 'user', text: 'Lượt 1' },
    { role: 'model', text: 'Hỏi 1' }
  ], 'Tôi nghĩ nguồn A đủ tin cậy');
  ok(rOffCont.text.includes('Lượt 2') && rOffCont.mode.includes('Ngoại tuyến'), 'Đối thoại đa lượt ngoại tuyến sinh câu hỏi đào sâu theo lượt');

  // Interactive SVG Knowledge Graph (43 nodes)
  UI.libCat = 'Tất cả';
  UI.libSearch = '';
  UI.graphSelectedId = 'bayesian_updating';
  const graphHtml = UI.renderKnowledgeGraph();
  const nodeCount = (graphHtml.match(/class="kg-node/g) || []).length;
  ok(nodeCount === DATA.CONCEPTS.length && graphHtml.includes('kg-edge hi'), `Bản đồ Khái niệm SVG hiển thị đủ ${DATA.CONCEPTS.length} nút (được ${nodeCount}) và làm nổi bật liên kết`);

  // Anki TSV export
  STORE.state = STORE.defaults();
  const tsv = STORE.buildAnkiTSV();
  const tsvLines = tsv.trim().split('\n');
  ok(tsvLines[0] === '#separator:tab' && tsvLines[1] === '#html:false' && tsvLines[2] === '#tags column:3', 'Anki TSV có đủ 3 dòng chỉ thị chuẩn Anki');
  ok(tsvLines.length === 3 + DATA.RECALL_DECK.length, `Anki TSV xuất đủ ${DATA.RECALL_DECK.length} thẻ mặc định`);
  ok(tsvLines.slice(3).every(ln => ln.split('\t').length === 3), 'Mọi dòng thẻ Anki TSV có đúng 3 cột ngăn bởi TAB');


  section('Pha 4: Event Delegation (0 inline), CSP, AES-GCM, Schema v2 & Plugin JSON');
  const uiAll = ['index.html', ...fs.readdirSync(path.join(root, 'js/ui')).filter(f => f.endsWith('.js')).sort().map(f => 'js/ui/' + f)];
  const usedActs = new Set(), usedIns = new Set(), usedChgs = new Set(), usedFocs = new Set();
  uiAll.forEach(rel => {
    const src = fs.readFileSync(path.join(root, rel), 'utf8');
    const inlineEvs = (src.match(/<[^>]*\bon(?:click|input|change|focus|blur|load|submit)\s*=/gi) || []).length;
    ok(inlineEvs === 0, `${rel}: 0 inline event handlers (còn ${inlineEvs})`);
    for (const m of src.matchAll(/data-act="([a-zA-Z0-9_]+)"/g)) usedActs.add(m[1]);
    for (const m of src.matchAll(/data-in="([a-zA-Z0-9_]+)"/g)) usedIns.add(m[1]);
    for (const m of src.matchAll(/data-chg="([a-zA-Z0-9_]+)"/g)) usedChgs.add(m[1]);
    for (const m of src.matchAll(/data-foc="([a-zA-Z0-9_]+)"/g)) usedFocs.add(m[1]);
  });
  const missingActs = [...usedActs].filter(a => typeof UI.ACTIONS[a] !== 'function');
  const missingIns = [...usedIns].filter(a => typeof UI.INPUT_ACTIONS[a] !== 'function');
  const missingChgs = [...usedChgs].filter(a => typeof UI.CHANGE_ACTIONS[a] !== 'function');
  const missingFocs = [...usedFocs].filter(a => typeof UI.FOCUS_ACTIONS[a] !== 'function');
  ok(missingActs.length === 0, `100% data-act (${usedActs.size}) đều có trong UI.ACTIONS (thiếu: ${missingActs.join(', ')})`);
  ok(missingIns.length === 0, `100% data-in (${usedIns.size}) đều có trong UI.INPUT_ACTIONS (thiếu: ${missingIns.join(', ')})`);
  ok(missingChgs.length === 0, `100% data-chg (${usedChgs.size}) đều có trong UI.CHANGE_ACTIONS (thiếu: ${missingChgs.join(', ')})`);
  ok(missingFocs.length === 0, `100% data-foc (${usedFocs.size}) đều có trong UI.FOCUS_ACTIONS (thiếu: ${missingFocs.join(', ')})`);

  ok(idxHtml.includes('Content-Security-Policy') && idxHtml.includes("script-src 'self'"), 'index.html bật CSP chặt script-src self');

  // Schema v3 migration
  const mig = STORE.normalize({ view: 'path', completed: ['L1'] });
  ok(mig.schemaVersion === STORE.SCHEMA_VERSION && Array.isArray(mig.contentPacks) && Array.isArray(mig.competencyEvidence) && mig.calibrationAnswers && typeof mig.calibrationAnswers === 'object', `Tự động nâng cấp dữ liệu cũ lên schemaVersion ${STORE.SCHEMA_VERSION}`);

  // AES-GCM Encryption / Decryption round-trip
  STORE.state = STORE.defaults();
  STORE.state.journal.push({ id: 'j_secret', date: '2026-12-01', topic: 'Bí mật thử nghiệm', before: 'A', beforeConf: 70, evidence: 'E', after: 'B', afterConf: 60, falsifier: 'F' });
  const encStr = await STORE.encryptBackup('MatKhauTest123!');
  const encObj = JSON.parse(encStr);
  ok(encObj.logosEncrypted === true && encObj.alg === 'AES-GCM' && !encStr.includes('Bí mật thử nghiệm'), 'Sao lưu mã hóa AES-GCM ẩn hoàn toàn dữ liệu gốc');

  let wrongPassFailed = false;
  try { await STORE.decryptBackup(encStr, 'SaiMatKhau'); } catch (e) { wrongPassFailed = true; }
  ok(wrongPassFailed, 'Giải mã bằng mật khẩu sai bị từ chối');

  STORE.state = STORE.defaults();
  const decState = await STORE.decryptBackup(encStr, 'MatKhauTest123!');
  ok(decState.journal.some(j => j.id === 'j_secret' && j.topic === 'Bí mật thử nghiệm'), 'Giải mã AES-GCM bằng mật khẩu đúng khôi phục trọn vẹn dữ liệu');

  // Content Pack (Plugin JSON) lifecycle
  STORE.state = STORE.defaults();
  STORE.applyContentPacks();
  const baseCCount = DATA.CONCEPTS.length;
  const baseRCount = DATA.RECALL_DECK.length;
  const installed = STORE.installContentPack(STORE.sampleContentPackJSON());
  ok(installed.id === 'pack_sample_custom' && DATA.CONCEPTS.length === baseCCount + 1 && DATA.RECALL_DECK.length === baseRCount + 1, 'Nạp gói nội dung Plugin JSON thêm khái niệm & thẻ ôn tập thành công');
  STORE.installContentPack(STORE.sampleContentPackJSON());
  ok(DATA.CONCEPTS.length === baseCCount + 1, 'Nạp lại cùng gói nội dung không gây trùng lặp');
  STORE.removeContentPack('pack_sample_custom');
  ok(DATA.CONCEPTS.length === baseCCount && DATA.RECALL_DECK.length === baseRCount, 'Gỡ gói nội dung khôi phục nguyên trạng dữ liệu gốc');


  section('Pha 4.1 (v3.0.1): Bản vá Ổn định, SSE Abort, IDB Sync & Dynamic Graph');
  ok(!idxHtml.includes('[::1]'), 'CSP không chứa nguồn IPv6 không hợp lệ (trình duyệt báo lỗi console)');
  ok(idxHtml.includes('http://localhost:*') && idxHtml.includes('http://127.0.0.1:*'), 'CSP connect-src cho phép localhost & 127.0.0.1');

  // 1. AI_TUTOR SSE trailing buffer flush & abort mid-stream
  const sseChunks = [
    Buffer.from('data: {"candidates":[{"content":{"parts":[{"text":"Xin "}]}}]}\n'),
    Buffer.from('data: {"candidates":[{"content":{"parts":[{"text":"chào"}]}}]}') // no trailing newline
  ];
  let chunkIdx = 0;
  const fakeRes = {
    body: {
      getReader() {
        return {
          async read() {
            if (chunkIdx < sseChunks.length) return { done: false, value: sseChunks[chunkIdx++] };
            return { done: true, value: undefined };
          }
        };
      }
    }
  };
  const flushedText = await AI_TUTOR.readSSEStream(fakeRes, o => o?.candidates?.[0]?.content?.parts?.[0]?.text || '');
  ok(flushedText === 'Xin chào', 'readSSEStream xử lý đủ dòng cuối không có ký tự xuống dòng');

  let abortedDuringStream = false;
  AI_TUTOR.saveConfig('AIzaTestKey', 'gemini-2.5-flash', true, 'gemini');
  ctx.fetch = async (url, opts) => ({
    ok: true,
    status: 200,
    headers: { get: () => 'text/event-stream' },
    body: {
      getReader() {
        let step = 0;
        return {
          async read() {
            if (step === 0) {
              step++;
              return { done: false, value: Buffer.from('data: {"candidates":[{"content":{"parts":[{"text":"Một phần"}]}}]}\n') };
            }
            abortedDuringStream = AI_TUTOR.cancelActiveRequest();
            if (opts.signal && opts.signal.aborted) throw new Error('Aborted');
            return { done: true, value: undefined };
          }
        };
      }
    }
  });
  const abortRes = await AI_TUTOR.callGemini('sys', 'user', () => {});
  ok(abortedDuringStream && abortRes.reason === 'ABORTED', 'Có thể hủy yêu cầu AI ngay trong khi đang stream SSE');
  AI_TUTOR.clearConfig();

  // 2. STORE.hydrateFromIDB prefers newer IDB state over stale localStorage
  STORE.state = STORE.defaults();
  STORE.state._savedAt = 1000;
  ctx.localStorage.setItem(STORE.KEY, JSON.stringify(STORE.state));
  const newerIdb = STORE.defaults();
  newerIdb._savedAt = 2000;
  newerIdb.completed = ['L1', 'L2'];
  STORE.idbGet = async () => newerIdb;
  const restoredNewer = await STORE.hydrateFromIDB();
  ok(restoredNewer && STORE.state.completed.includes('L2'), 'hydrateFromIDB ưu tiên bản ghi IndexedDB mới hơn khi localStorage cũ hơn');

  // 3. Dynamic category in SVG Knowledge Graph & Library + A11y
  STORE.state = STORE.defaults();
  STORE.installContentPack(JSON.stringify({
    id: 'pack_dyn_cat',
    name: 'Gói Danh mục Mới',
    concepts: [{ id: 'custom_sys_1', cat: 'Kinh tế học', vi: 'Chi phí cơ hội', en: 'Opportunity Cost', origin: 'O', mech: 'M', confused: 'C', links: ['sunk_cost'] }]
  }));
  const graphHtmlDyn = UI.renderKnowledgeGraph();
  const libHtmlDyn = UI.viewLibrary();
  ok(graphHtmlDyn.includes('data-a="custom_sys_1"') && graphHtmlDyn.includes('Kinh tế học'), 'Bản đồ SVG hiển thị cả khái niệm thuộc danh mục mới từ Plugin');
  ok(graphHtmlDyn.includes('tabindex="0" role="button"'), 'Nút khái niệm trong SVG hỗ trợ điều hướng bàn phím');
  ok(libHtmlDyn.includes('data-a="Kinh tế học"'), 'Bộ lọc Thư viện tự động thêm nút lọc danh mục mới từ Plugin');
  STORE.removeContentPack('pack_dyn_cat');

  // 4. Academic accuracy checks (v3.0.1)
  const syTwoNeg = DATA.SYLLOGISM_PRESETS.find(p => p.id === 'sy_two_neg');
  const ch10 = DATA.LOGIC_CHALLENGES.find(c => c.id === 'ch10');
  const ch12 = DATA.LOGIC_CHALLENGES.find(c => c.id === 'ch12');
  ok(syTwoNeg && syTwoNeg.fig === 2, 'Preset sy_two_neg dùng đúng Hình 2 (EEE-2) với 2 tiền đề đúng thực tế');
  ok(ch10 && ch10.formula.includes('EEE-2'), 'Thử thách ch10 ghi đúng mã hình EEE-2');
  ok(ch12 && ch12.text.includes('không cần vay nóng'), 'Thử thách ch12 chứa đủ vị từ P trong kết luận AAI-1');
  ok(DATA.LESSONS.L1.researchBadge === 'theory', 'Nhãn nhận thức của L1 là theory (đồng thuận rộng rãi về Validity vs Soundness)');
  ok(DATA.CONCEPTS.length >= 53 && DATA.RECALL_DECK.length >= 43, `Đã bổ sung đủ khái niệm (${DATA.CONCEPTS.length}) và thẻ Recall (${DATA.RECALL_DECK.length}) Đợt 1 & Đợt 2`);
  const sepLessons = DATA.LESSON_ORDER.flatMap(id => (DATA.LESSONS[id].refs || []).map(r => r.sepUrl).filter(Boolean));
  const sepProfiles = Object.values(DATA.HERITAGE_PROFILES).flatMap(p => (p.refs || []).map(r => r.sepUrl).filter(Boolean));
  ok(sepLessons.length >= 8 && sepProfiles.length >= 5 && sepLessons.concat(sepProfiles).every(u => u.startsWith('https://plato.stanford.edu/entries/')), 'Đợt 3: Đã gắn liên kết chuẩn Stanford Encyclopedia of Philosophy (SEP) cho bài học & hồ sơ Di sản');
  ok(DATA.LAB_SCENARIOS.length >= 14 && DATA.BAYES_PRESETS.some(b => b.id === 'bp_phacking') && DATA.RECALL_DECK.length >= 47, `Đợt 4: Đã bổ sung đủ ${DATA.LAB_SCENARIOS.length} tình huống Lab, mẫu Bayes Ioannidis và ${DATA.RECALL_DECK.length} thẻ Recall`);

  section('Pha 5 (v3.2): Bảo mật Plugin JSON (Chống HTML Injection), AES-GCM v4 AAD, CSP & Onboarding');
  // 1. Malicious Plugin JSON XSS & Prototype Pollution tests
  STORE.state = STORE.defaults();
  const xssPayload = '"><img src=x onerror=alert(1)><svg onload=alert(2)>';
  STORE.installContentPack(JSON.stringify({
    id: 'pack_xss_test',
    name: 'Pack ' + xssPayload,
    author: '<script>alert(3)</script>',
    concepts: [{
      id: 'xss_c1',
      cat: xssPayload,
      vi: 'Khái niệm ' + xssPayload,
      en: xssPayload,
      origin: xssPayload,
      mech: xssPayload,
      confused: xssPayload,
      links: ['validity']
    }],
    labScenarios: [{
      id: 'xss_sc1',
      tag: xssPayload,
      title: 'Tình huống ' + xssPayload,
      context: xssPayload,
      question: xssPayload,
      offlineQuestions: [xssPayload, xssPayload, xssPayload],
      perspectives: [{ title: xssPayload, text: xssPayload }]
    }],
    recallCards: [{ id: 'xss_rc1', topic: xssPayload, q: xssPayload, a: xssPayload }]
  }));
  const libXssHtml = UI.viewLibrary();
  const graphXssHtml = UI.renderKnowledgeGraph();
  UI.labTab = 'scenarios';
  UI.labScenarioId = 'xss_sc1';
  const labXssHtml = UI.viewLab();
  UI.journalTab = 'backup';
  const jXssHtml = UI.viewJournal();
  const combinedXss = libXssHtml + graphXssHtml + labXssHtml + jXssHtml;
  ok(!/<img\s/i.test(combinedXss) && !/<script/i.test(combinedXss) && !/<svg[^>]*onload/i.test(combinedXss) && combinedXss.includes('&lt;img src=x'), 'Plugin JSON độc hại bị escape 100%, không có HTML injection trên Library/Graph/Lab/Backup');
  STORE.removeContentPack('pack_xss_test');

  const polluted = STORE.normalize(JSON.parse('{"labAudits":{"__proto__":{"stance":"hack"}},"aiSessions":{"constructor":[{"role":"user","text":"x"}]}}'));
  ok(!Object.prototype.hasOwnProperty.call(polluted.labAudits, '__proto__') && ({}).stance === undefined, 'STORE.normalize chặn prototype pollution (__proto__/constructor)');

  // 2. Hardened CSP & AES-GCM v4 (600k iterations + AAD + tamper rejection + min 8 chars)
  ok(idxHtml.includes("base-uri 'self'") && idxHtml.includes("form-action 'self'") && idxHtml.includes("object-src 'none'"), 'CSP bổ sung base-uri, form-action và object-src none');
  let shortPassRejected = false;
  try { await STORE.encryptBackup('1234567'); } catch (e) { shortPassRejected = true; }
  ok(shortPassRejected, 'Mật khẩu dưới 8 ký tự bị từ chối');

  STORE.state = STORE.defaults();
  const encV4Str = await STORE.encryptBackup('MatKhauManh2026!');
  const encV4 = JSON.parse(encV4Str);
  ok(encV4.version === 4 && encV4.iterations === 600000, 'Sao lưu mã hóa nâng cấp lên v4 với PBKDF2 600.000 vòng');

  let tamperRejected = false;
  try {
    const tampered = Object.assign({}, encV4, { iterations: 599999 });
    await STORE.decryptBackup(JSON.stringify(tampered), 'MatKhauManh2026!');
  } catch (e) { tamperRejected = true; }
  ok(tamperRejected, 'Chỉnh sửa metadata (iterations) trong gói mã hóa v4 bị AAD phát hiện và từ chối');

  // 3. Adaptive Onboarding & Outcome Readiness
  STORE.state = STORE.defaults();
  const obHtml0 = UI.renderQuickDashboard();
  ok(obHtml0.includes('Khởi động Thích ứng') && obHtml0.includes('setOnboardingGoal'), 'Người học mới thấy khối Onboarding chọn mục tiêu');
  UI.setOnboardingGoal('decision');
  const obHtml1 = UI.renderQuickDashboard();
  ok(obHtml1.includes('L6') && obHtml1.includes('L10') && obHtml1.includes('L11'), 'Onboarding thích ứng đề xuất đúng lộ trình Xác suất & Ra quyết định');
  STORE.state.completed = ['L1', 'L2'];
  const dashHtml = UI.renderQuickDashboard();
  ok(dashHtml.includes('Chỉ số hoạt động học tập:'), 'Bảng nhịp học hiển thị Chỉ số hoạt động học tập tách biệt với năng lực');

  section('Pha 6 (v3.2.2): Chống khóa prototype, escape thuộc tính data-*, CSP hợp lệ');
  const protoKeys = ['constructor', '__proto__', 'toString', 'hasOwnProperty', 'valueOf'];
  const nProto = STORE.normalize({
    lessonId: 'constructor',
    completed: protoKeys.concat(['L1']),
    bookmarks: protoKeys,
    lessonInputs: { constructor: { note: 'x' }, toString: { note: 'y' }, L2: { note: 'ok' } }
  });
  ok(nProto.lessonId === 'L1', 'normalize từ chối lessonId là khóa prototype');
  ok(nProto.completed.length === 1 && nProto.completed[0] === 'L1', 'completed chỉ giữ ID bài học thật');
  ok(nProto.bookmarks.length === 0, 'bookmarks loại bỏ khóa prototype');
  ok(!('constructor' in Object.assign({}, nProto.lessonInputs)) || Object.keys(nProto.lessonInputs).join() === 'L2', 'lessonInputs chỉ giữ ID bài học thật');
  const protoPack = STORE.normalize({ contentPacks: [{ name: 'P', concepts: [{ id: 'pp1', vi: 'a', lessonId: 'constructor' }],
    labScenarios: [{ id: 'ps1', title: 't', relatedLessons: ['__proto__', 'toString', ['L1'], 'L1'] }] }] }).contentPacks[0];
  ok(protoPack.concepts[0].lessonId === '', 'Gói plugin: lessonId prototype bị loại');
  ok(protoPack.labScenarios[0].relatedLessons.join() === 'L1', 'Gói plugin: relatedLessons chỉ giữ ID bài học thật (không nhận mảng/khóa prototype)');
  ok(hasOwnKey(DATA.LESSONS, 'L1') && !hasOwnKey(DATA.LESSONS, 'constructor') && !hasOwnKey(DATA.LESSONS, ['L1']), 'hasOwnKey phân biệt đúng khóa riêng');
  STORE.state.lessonId = 'constructor';
  ok(!UI.viewLesson().includes('undefined'), 'View bài học không hiện "undefined" khi lessonId bất thường');
  STORE.state.lessonId = 'L2';
  UI.openLesson('constructor');
  ok(STORE.state.lessonId === 'L2', 'openLesson từ chối khóa prototype');
  STORE.state.lessonId = 'L1';

  const attrPayload = '"><img src=x onerror=alert(1)>';
  STORE.state.customRecallCards = [{ id: 'crc_1', topic: 't', q: 'q', a: 'a', custom: true }];
  const xssPack = { id: 'p6x', name: 'X', concepts: [{ id: 'p6c', cat: 'constructor', vi: attrPayload, links: [attrPayload, 'validity'] }],
    labScenarios: [{ id: 'p6s', title: attrPayload, relatedLessons: [attrPayload, 'L1'] }], recallCards: [{ id: 'p6r', q: attrPayload, a: attrPayload }] };
  STORE.installContentPack(JSON.stringify(xssPack));
  UI.libViewMode = 'graph';
  const rendered = [UI.viewLibrary(), UI.renderKnowledgeGraph(), UI.viewLab(), UI.viewJournal(), UI.viewPath()].join('\n');
  ok(!/<img[^>]*src=x/.test(rendered), 'Không có thẻ <img> bị chèn thật trong các view chính');
  ok(!/fill="(undefined|function[^"]*|\[object[^"]*)"/.test(rendered), 'Bản đồ Khái niệm không sinh fill không hợp lệ cho nhóm lạ');
  const unescapedDataAttrs = fs.readdirSync(path.join(root, 'js', 'ui')).reduce((n, f) => {
    const src = fs.readFileSync(path.join(root, 'js', 'ui', f), 'utf8');
    return n + (src.match(/data-(?:a|b|c)="\$\{(?![^}"]*esc\()[^}"]*\}"/g) || []).length;
  }, 0);
  ok(unescapedDataAttrs === 0, `Mọi data-a/b/c động đều qua esc() (còn lại: ${unescapedDataAttrs})`);
  STORE.removeContentPack('p6x');
  UI.libViewMode = 'list';

  section('Pha 6b (v3.2.2): Hiển thị markdown bài học & rà soát nội dung');
  let litStars = 0;
  DATA.LESSON_ORDER.forEach(id => {
    STORE.state.lessonId = id;
    [0, 1, 2, 3, 4].forEach(tb => ['basic', 'intermediate', 'advanced'].forEach(dp => {
      STORE.state.lessonTab = tb; STORE.state.depth = dp;
      litStars += (UI.viewLesson().match(/\*\*/g) || []).length;
    }));
  });
  ok(litStars === 0, `Không còn dấu ** markdown hiển thị nguyên văn trong bài học (còn: ${litStars})`);
  STORE.state.lessonId = 'L1'; STORE.state.lessonTab = 0; STORE.state.depth = 'intermediate';
  const lessonSrc = JSON.stringify(DATA.LESSONS);
  ok(!lessonSrc.includes('dưới 60 giây'), 'L8 không còn con số "dưới 60 giây" chưa có nguồn');
  ok(DATA.LESSONS.L8.refs.some(r => r.cite.includes('Bail')), 'L8 có tham chiếu Bail và cs. (2018) cho khẳng định về phân cực');

  section('Pha 7 (v3.3): Bài học mở rộng — cấu trúc, tham chiếu, tích hợp');
  const NEW_LESSONS = ['L12', 'L13', 'L14'];
  const refKeys = Object.keys(DATA.LESSONS.L6).sort().join();
  const conceptIds = new Set(DATA.CONCEPTS.map(c => c.id));
  NEW_LESSONS.forEach(id => {
    const L = DATA.LESSONS[id];
    ok(!!L && DATA.LESSON_ORDER.includes(id), `${id}: có trong LESSONS và LESSON_ORDER`);
    ok(Object.keys(L).sort().join() === refKeys, `${id}: đủ đúng các trường như bài mẫu L6`);
    ok(L.mechanism.length === 4 && L.examples.length >= 3 && L.boundaries.length >= 3 && L.exceptions.length >= 3, `${id}: đủ cơ chế/ví dụ/ranh giới/ngoại lệ`);
    ok(L.refs.length >= 4 && L.refs.every(r => /\(\d{4}\)|\b(1[5-9]|20)\d\d\b/.test(r.cite) && r.q && r.note), `${id}: mọi tham chiếu có năm, ghi chú và từ khóa tra cứu`);
    ok(L.relatedConcepts.every(c => conceptIds.has(c)), `${id}: mọi khái niệm liên quan đều tồn tại`);
    ok(DATA.MODULES.some(m => m.target && m.target.id === id), `${id}: có phân hệ trong Lộ trình`);
    ok(DATA.CONCEPTS.filter(c => c.lessonId === id).length >= 3 && DATA.RECALL_DECK.filter(c => c.topic.startsWith(id)).length >= 4, `${id}: có đủ khái niệm và thẻ ôn tập riêng`);
    ok(DATA.LAB_SCENARIOS.filter(sc => sc.relatedLessons.includes(id)).length >= 1, `${id}: có ít nhất 1 tình huống Lab`);
    ok(L.examples.every(e => ['verified', 'theory', 'hypothesis', 'debated', 'example'].includes(e.badge)), `${id}: mọi ví dụ có nhãn bằng chứng hợp lệ`);
  });
  ok(new Set(DATA.CONCEPTS.map(c => c.id)).size === DATA.CONCEPTS.length && new Set(DATA.RECALL_DECK.map(c => c.id)).size === DATA.RECALL_DECK.length, 'Không trùng ID khái niệm hoặc thẻ ôn tập sau khi mở rộng');

  section('Pha 7b (v3.3): Rà soát độ chính xác phần ngoài 11 bài học');
  const sc4 = DATA.LAB_SCENARIOS.find(x => x.id === 'sc4');
  ok(Math.round(400 * 0.005 + 1400 * 0.05) === 72 && Math.round(1800 * 0.01 + 300 * 0.08) === 42, 'sc4: các tỷ lệ theo tầng cộng khớp đúng số ca tử vong gộp (72 và 42)');
  ok(sc4.context.includes('72 ca/1.800') && sc4.context.includes('42 ca/2.100') && sc4.context.includes('1.400 ca nặng'), 'sc4: văn bản dùng đúng bộ số đã tính lại');
  ok(72 / 1800 === 0.04 && Math.abs(42 / 2100 - 0.02) < 1e-12, 'sc4: tỷ lệ gộp đúng 4% và 2%');
  DATA.BAYES_PRESETS.forEach(bp => {
    const sick = bp.N * bp.prior / 100, tp = sick * bp.sens / 100, fp = (bp.N - sick) * (100 - bp.spec) / 100;
    ok(tp / (tp + fp) > 0 && tp / (tp + fp) <= 1, `Bayes preset ${bp.id}: PPV tính được hợp lệ (${(100 * tp / (tp + fp)).toFixed(1)}%)`);
  });
  const gewu = DATA.CONCEPTS.find(c => c.id === 'gewu_zhizhi');
  ok(gewu.origin.includes('Đại học') && !/đặt ra nhằm/.test(gewu.origin), 'Cách vật trí tri: ghi nhận cụm từ có sẵn trong sách Đại học, không gán "đặt ra" cho Trình–Chu');
  ok(/Strathern/.test(JSON.stringify(DATA.RECALL_DECK.find(r => r.id === 'rc29'))) && /Strathern/.test(DATA.CONCEPTS.find(c => c.id === 'goodhart_law').mech), 'Goodhart: ghi nhận cách diễn đạt phổ biến là của Strathern');
  ok(!/Aristotle phê phán quan niệm/.test(JSON.stringify(DATA.HERITAGE_PROFILES.stoicism)), 'Khắc kỷ: không còn lỗi niên đại "Aristotle phê phán Khắc kỷ"');
  ok(!/Đặt nền tảng trực tiếp cho Liệu pháp/.test(JSON.stringify(DATA.HERITAGE_PROFILES.stoicism)), 'Khắc kỷ: không còn nói quá về nguồn gốc CBT');
  ok(!/Utilitarianism\) chỉ đo lợi ích – thiệt hại ngắn hạn/.test(JSON.stringify(DATA.CONCEPTS)), 'Mệnh lệnh Tuyệt đối: không còn mô tả sai thuyết vị lợi là chỉ đo ngắn hạn');
  const chExist = DATA.LOGIC_CHALLENGES.find(x => x.id === 'ch12');
  ok(!chExist.text.includes('Mọi người tự do tài chính'), 'ch12: thuật ngữ giữa của tam đoạn luận đã nhất quán');

  section('Pha 8 (v3.4): Mở rộng khái niệm, thẻ ôn tập và tình huống Lab');
  const newConcepts = ['circular_reasoning', 'equivocation', 'red_herring', 'appeal_popularity', 'tu_quoque', 'no_true_scotsman', 'post_hoc', 'cherry_picking', 'availability_heuristic', 'conjunction_fallacy', 'overconfidence', 'fundamental_attribution_error', 'planning_fallacy', 'loss_aversion', 'groupthink', 'prosecutors_fallacy', 'occams_razor', 'gettier_problem', 'effect_size', 'information_disorder', 'false_balance', 'illusory_truth'];
  const allCids = new Set(DATA.CONCEPTS.map(c => c.id));
  ok(newConcepts.every(id => allCids.has(id)), 'Đủ 22 khái niệm mở rộng');
  ok(DATA.CONCEPTS.every(c => c.vi && c.en && c.cat && c.origin && c.mech && c.confused && (c.links || []).length >= 2), 'Mọi khái niệm đủ trường và có ít nhất 2 liên kết');
  ok(DATA.CONCEPTS.every(c => hasOwnKey(DATA.LESSONS, c.lessonId) && (c.links || []).every(l => allCids.has(l) && l !== c.id)), 'Mọi khái niệm trỏ đúng bài học và liên kết tồn tại (không tự liên kết)');
  ok(DATA.RECALL_DECK.every(r => r.id && r.topic && r.q && r.a && r.a.length > 40), 'Mọi thẻ ôn tập có đủ câu hỏi và đáp án');
  ok(DATA.LAB_SCENARIOS.every(sc => sc.context && sc.question && sc.offlineQuestions.length >= 3 && sc.perspectives.length >= 3 && sc.relatedLessons.every(l => hasOwnKey(DATA.LESSONS, l))), 'Mọi tình huống Lab có ngữ cảnh, câu hỏi, 3 câu gợi ý, 3 góc nhìn và bài học liên quan hợp lệ');
  const binomCdf = (n, p, k) => { let c = 1, tot = 0; for (let i = 0; i <= k; i++) { if (i > 0) c = c * (n - i + 1) / i; tot += c * Math.pow(p, i) * Math.pow(1 - p, n - i); } return tot; };
  ok(Math.abs(binomCdf(10, 0.9, 6) - 0.0128) < 0.0005, 'sc23: P(đúng ≤ 6 trên 10 | 90%) ≈ 1,3%');
  ok(JSON.stringify(DATA.LAB_SCENARIOS.find(x => x.id === 'sc23')).includes('1,3%'), 'sc23: văn bản nêu đúng 1,3%');
  ok(Math.abs(1 / (1 + 4999999 * 1e-6) - 1 / 6) < 1e-3 && JSON.stringify(DATA.LAB_SCENARIOS.find(x => x.id === 'sc21')).includes('1 trên 6'), 'sc21: xác suất là nguồn mẫu ≈ 1/6 và văn bản khớp');
  ok([5, 6, 8, 7, 9].reduce((a, b) => a + b, 0) / 5 === 7 && JSON.stringify(DATA.LAB_SCENARIOS.find(x => x.id === 'sc22')).includes('7 tháng'), 'sc22: trung bình lớp tham chiếu là 7 tháng và văn bản khớp');
  ok(Math.round((84 - 60) / 60 * 100) === 40 && Math.round((84 - 100) / 100 * 100) === -16 && JSON.stringify(DATA.LAB_SCENARIOS.find(x => x.id === 'sc27')).includes('−16%'), 'sc27: +40% (đáy quý 2) và −16% (đầu năm) tính đúng');
  ok(!JSON.stringify(DATA.RECALL_DECK.find(r => r.id === 'rc64')).includes('ánh sáng'), 'rc64: ví dụ đánh tráo nghĩa dùng từ đồng âm có thật trong tiếng Việt');

  section('Pha 9 (v3.5): Mở rộng Di sản Tư tưởng (Lão–Trang, Mặc gia, Ibn al-Haytham, Lê Quý Đôn)');
  const ASPECT_TITLES = DATA.HERITAGE_PROFILES.song_neo.aspects.map(a => a.k);
  const profileList = Object.values(DATA.HERITAGE_PROFILES);
  ok(profileList.length >= 10 && ['daoism', 'mohism', 'ibn_haytham', 'le_quy_don'].every(id => hasOwnKey(DATA.HERITAGE_PROFILES, id)), 'Có đủ 10 hồ sơ Di sản, gồm 4 hồ sơ mới');
  profileList.forEach(p => {
    ok(p.aspects.length === 10 && p.aspects.every((a, i) => a.n === i + 1 && a.k === ASPECT_TITLES[i] && ['verified', 'theory', 'debated'].includes(a.b) && a.t && a.t.length > 60), `Hồ sơ ${p.id}: đủ 10 phương diện đúng thứ tự, đúng tiêu đề và nhãn bằng chứng`);
    ok(p.refs.length >= 2 && p.refs.every(r => r.cite && r.q) && p.name && p.era, `Hồ sơ ${p.id}: có tên, thời kỳ và tham chiếu đầy đủ`);
  });
  ok(new Set(profileList.map(p => p.id)).size === profileList.length, 'Không trùng ID hồ sơ Di sản');
  ok(DATA.CONCEPTS.filter(c => c.cat === 'Di sản tư tưởng').length >= 12 && ['san_biao_mozi', 'qiwu_perspective', 'ibn_haytham_doubt', 'khao_bien_thuc_hoc'].every(id => DATA.CONCEPTS.some(c => c.id === id)), 'Có 4 khái niệm Di sản mới');
  ok(DATA.MODULES.length >= 14 && DATA.LAB_SCENARIOS.some(sc => sc.id === 'sc28'), 'Có tình huống Lab sc28 liên hệ Di sản');
  const mo = JSON.stringify(DATA.HERITAGE_PROFILES.mohism);
  ok(mo.includes('tiền lệ') && mo.includes('kinh nghiệm cảm quan') && mo.includes('lợi ích thực tế'), 'Mặc gia: nêu đủ ba chuẩn của tam biểu');
  const ibnAsp = DATA.HERITAGE_PROFILES.ibn_haytham.aspects.filter(a => /cha đẻ/.test(a.t));
  ok(ibnAsp.length >= 1 && ibnAsp.every(a => a.b === 'debated' && /tranh luận/.test(a.t)), 'Ibn al-Haytham: danh hiệu “cha đẻ phương pháp khoa học” chỉ xuất hiện trong phương diện gắn nhãn debated và nêu rõ còn tranh luận');
  ok(/Giải nguyên/.test(JSON.stringify(DATA.HERITAGE_PROFILES.le_quy_don)) && /1752/.test(JSON.stringify(DATA.HERITAGE_PROFILES.le_quy_don)) && !/Vân đài loại ngữ \(\d+ quyển/.test(JSON.stringify(DATA.HERITAGE_PROFILES.le_quy_don)), 'Lê Quý Đôn: có mốc thi cử 1743/1752 và không nêu số quyển Vân đài loại ngữ (nguồn mâu thuẫn)');
  UI.heritageTab = 'aspects';
  ok(new RegExp('đối chiếu ' + profileList.length + ' hồ sơ').test(UI.viewHeritage()), 'Phần giới thiệu Di sản hiển thị đúng số hồ sơ thực tế (không ghi cứng)');
  ok(profileList.every(p => { UI.profileId = p.id; UI.heritageTab = 'aspects'; const h = UI.viewHeritage(); return !/undefined|\[object/.test(h); }), 'Mọi hồ sơ Di sản hiển thị không có "undefined"');

  section('Pha 10 (v3.5.1): Rà soát chuyên gia theo mảng — hồi quy các lỗi chuyên môn đã sửa');
  const LJ = id => JSON.stringify(DATA.LESSONS[id]);
  ok(!/Malinformation — Ảnh thật, ngữ cảnh giả/.test(LJ('L8')) && /Ngữ cảnh sai \(False Context\)/.test(LJ('L8')) && /không phải malinformation/.test(LJ('L8')), 'L8: ví dụ ảnh thật–ngữ cảnh giả được xếp đúng vào thông tin sai (false context), không phải malinformation');
  ok(/rò rỉ thông tin riêng tư, quấy rối hoặc ngôn từ thù ghét/.test(LJ('L8')), 'L8: định nghĩa malinformation theo đúng Wardle & Derakhshan (thông tin thật dùng để gây hại)');
  ok(/Qualifier: “nhiều khả năng”/.test(LJ('L7')) && /Qualifier của Toulmin là từ chỉ mức chắc chắn/.test(LJ('L7')), 'L7: ví dụ Qualifier dùng đúng nghĩa của Toulmin (từ chỉ mức chắc chắn)');
  ok(/suy luận tu từ dựa trên điều khả dĩ/.test(LJ('L7')), 'L7: phân biệt enthymeme của Aristotle với nghĩa “khuyết tiền đề” về sau');
  ok(!/vi phạm hai chuẩn mực: tính liên quan \(relevance\) và tính cân xứng \(proportionality\)/.test(LJ('L2')) && /không phải thuật ngữ của Walton/.test(LJ('L2')), 'L2: không gán “tính cân xứng” cho Walton');
  ok(/sáu câu hỏi/.test(LJ('L4')) && !/thỏa mãn 5 câu hỏi kiểm định/.test(LJ('L4')), 'L4: nêu đúng khung sáu câu hỏi của Walton và nói rõ LOGOS rút gọn thành 5');
  ok(DATA.LESSONS.L3.refs.some(r => /Stanovich/.test(r.cite) && /259–264/.test(r.cite)) && !/người càng thông minh và nhiều kiến thức đôi khi càng lập luận theo động cơ tinh vi hơn: họ không bớt/.test(LJ('L3')), 'L3: thiên lệch về phía mình độc lập với trí thông minh (Stanovich và cs., 2013) có tham chiếu; bỏ khẳng định nhân quả không nguồn');
  ok(/Gilovich, 1991/.test(LJ('L3')), 'L3: ghi nhận cặp “có thể tin / bắt buộc phải tin” là của Gilovich');
  ok(!/để mọi yếu tố nền \(tuổi, sức khỏe, tâm lý kỳ vọng\) cân bằng nhau giữa hai nhóm\./.test(LJ('L6')) && /về mặt kỳ vọng/.test(LJ('L6')), 'L6: không nói quá việc phân bổ ngẫu nhiên làm mọi yếu tố nền cân bằng');
  ok(/biến thể dựa trên bài toán thủ thư – nông dân/.test(LJ('L10')), 'L10: ví dụ thủ thư được ghi rõ là biến thể');
  ok(/Theo triết gia Charles Sanders Peirce/.test(LJ('L11')) && /không phải mọi triết gia đồng ý/.test(LJ('L11')), 'L11: nêu abduction như quan điểm của Peirce, không như sự thật chung');
  ok(!/Rất nhiều cổ phiếu bong bóng tăng gấp đôi một năm rồi sụp đổ 80%/.test(LJ('L1')), 'L1: bỏ thống kê cổ phiếu không nguồn');

  const idxHtml2 = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  ok(!idxHtml2.includes('[::1]'), 'CSP không chứa nguồn IPv6 không hợp lệ');
  ok(!AI_TUTOR.isLocalEndpoint('http://[::1]:11434/v1/chat/completions') && AI_TUTOR.isLocalEndpoint('http://localhost:11434/v1/chat/completions'), 'isLocalEndpoint khớp với CSP (localhost/127.0.0.1)');
  const swSrc2 = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  ok(swSrc2.includes(`'logos-v${PKG_VER}-static'`) && swSrc2.includes('fetch(req).then'), `Service Worker dùng network-first, cache v${PKG_VER}`);

  section('Pha 11 (P1): Đồ thị SVG không chồng lấn, Gemini multi-part/thought & SW navigate fallback');
  // 1. Đồ thị Tri thức SVG: kiểm tra khoảng cách giữa mọi cặp nút tròn
  UI.libViewMode = 'graph';
  UI.libCat = 'Tất cả';
  UI.libSearch = '';
  const kgHtml = UI.renderKnowledgeGraph();
  const circleCoords = [];
  const cRe = /<circle cx="(\d+(?:\.\d+)?)" cy="(\d+(?:\.\d+)?)" r="(\d+(?:\.\d+)?)"/g;
  let cm;
  while ((cm = cRe.exec(kgHtml)) !== null) {
    circleCoords.push({ x: Number(cm[1]), y: Number(cm[2]), r: Number(cm[3]) });
  }
  ok(circleCoords.length === DATA.CONCEPTS.length, `Đồ thị SVG vẽ đủ ${DATA.CONCEPTS.length} nút khái niệm`);
  let minPairDist = Infinity;
  let overlapPairs = 0;
  for (let i = 0; i < circleCoords.length; i++) {
    for (let j = i + 1; j < circleCoords.length; j++) {
      const d = Math.hypot(circleCoords[i].x - circleCoords[j].x, circleCoords[i].y - circleCoords[j].y);
      if (d < minPairDist) minPairDist = d;
      if (d < 16) overlapPairs++;
    }
  }
  ok(overlapPairs === 0 && minPairDist >= 18, `Đồ thị SVG không còn nút chồng lấn (0 cặp < 16px, khoảng cách nhỏ nhất ${minPairDist.toFixed(1)}px)`);

  // 2. AI_TUTOR.extractGeminiText: bỏ qua part thought và ghép đủ nhiều part text
  ok(AI_TUTOR.extractGeminiText({ candidates: [{ content: { parts: [{ thought: true, text: 'suy nghĩ nội bộ' }, { text: 'Phần 1. ' }, { text: 'Phần 2.' }] } }] }) === 'Phần 1. Phần 2.', 'extractGeminiText lọc bỏ thought part và ghép đầy đủ multi-part');
  ok(AI_TUTOR.extractGeminiText({ candidates: [{ content: { parts: [{ thought: true, text: 'chỉ có thought' }] } }] }) === '', 'extractGeminiText trả chuỗi rỗng nếu chỉ có thought part');
  ok(AI_TUTOR.extractGeminiText({}) === '', 'extractGeminiText an toàn với payload rỗng');

  // 3. Service Worker: chỉ fallback index.html cho navigate/HTML, trả 503 cho asset thiếu
  ok(swSrc2.includes("req.mode === 'navigate'") && swSrc2.includes('status: 503'), 'Service Worker giới hạn fallback index.html cho navigate/HTML và trả 503 cho asset thiếu');

  section('Pha 12 (P2): Hủy AI khi đang chờ retry, giữ text SSE gián đoạn, cân bằng Lab L1–L2 & bước lộ trình');
  // 1. Hủy AI đúng lúc đang ngủ giữa 2 lần retry -> trả ABORTED ngay và không gọi fetch lần 2
  AI_TUTOR.saveConfig('fake-key-p2', 'gemini-2.5-flash', true);
  const origRetryDelays = AI_TUTOR.RETRY_DELAYS_MS;
  AI_TUTOR.RETRY_DELAYS_MS = [80, 120];
  let retryFetchCalls = 0;
  ctx.fetch = async () => {
    retryFetchCalls++;
    throw new Error('Simulated transient network error');
  };
  const retryCancelProm = AI_TUTOR.callGemini('sys', 'usr');
  setTimeout(() => AI_TUTOR.cancelActiveRequest(), 20);
  const rRetryCancel = await retryCancelProm;
  ok(!rRetryCancel.ok && rRetryCancel.reason === 'ABORTED' && retryFetchCalls === 1, 'Hủy yêu cầu trong lúc đang chờ retry dừng ngay với ABORTED và không gọi fetch lần 2');

  // 2. Rớt mạng giữa chừng khi SSE đã stream một phần -> giữ nguyên phần đã nhận (PARTIAL)
  let sseCalls = 0;
  ctx.fetch = async () => {
    sseCalls++;
    let step = 0;
    return {
      ok: true,
      status: 200,
      headers: { get: (k) => (k.toLowerCase() === 'content-type' ? 'text/event-stream' : '') },
      body: {
        getReader: () => ({
          read: async () => {
            if (step === 0) {
              step++;
              const chunk = 'data: {"candidates":[{"content":{"parts":[{"text":"Đoạn phản hồi 1."}]}}]}\n\n';
              return { done: false, value: new TextEncoder().encode(chunk) };
            }
            throw new Error('Mid-stream drop');
          }
        })
      }
    };
  };
  let lastStreamed = '';
  const rPartial = await AI_TUTOR.callGemini('sys', 'usr', (t) => { lastStreamed = t; });
  ok(rPartial.ok && rPartial.reason === 'PARTIAL' && rPartial.text.includes('Đoạn phản hồi 1.') && sseCalls === 1, 'Gián đoạn giữa chừng SSE giữ lại nội dung đã stream (PARTIAL) thay vì xóa trắng');
  AI_TUTOR.RETRY_DELAYS_MS = origRetryDelays;
  AI_TUTOR.clearConfig();

  // 3. Độ phủ Lab cho L1 và L2
  const l1Labs = DATA.LAB_SCENARIOS.filter(sc => sc.relatedLessons.includes('L1'));
  const l2Labs = DATA.LAB_SCENARIOS.filter(sc => sc.relatedLessons.includes('L2'));
  ok(l1Labs.length >= 1 && DATA.LAB_SCENARIOS.some(sc => sc.id === 'sc29'), 'L1 đã có ít nhất 1 tình huống Lab (sc29)');
  ok(l2Labs.length >= 2 && DATA.LAB_SCENARIOS.some(sc => sc.id === 'sc30'), 'L2 đã có ít nhất 2 tình huống Lab (sc30)');
  ok(DATA.LAB_SCENARIOS.length >= 30, `Tổng tình huống Lab đạt ${DATA.LAB_SCENARIOS.length}`);

  // 4. Hiển thị số bước tuần tự trong bài học (tránh bối rối thứ tự L5 trước L4)
  STORE.state.lessonId = 'L5';
  ok(UI.viewLesson().includes('Bước 4/14'), 'Bài L5 hiển thị rõ vị trí tuần tự Bước 4/14');
  STORE.state.lessonId = 'L4';
  ok(UI.viewLesson().includes('Bước 5/14'), 'Bài L4 hiển thị rõ vị trí tuần tự Bước 5/14');

  section(`Pha 13 (P3): Đồng bộ phiên bản v${PKG_VER} & biểu tượng PNG cho PWA`);
  const readPngDims = (p) => {
    const b = fs.readFileSync(p);
    if (b.slice(0, 8).toString('hex') !== '89504e470d0a1a0a') return null;
    return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  };
  const d192 = readPngDims(path.join(root, 'assets/icon-192.png'));
  const d512 = readPngDims(path.join(root, 'assets/icon-512.png'));
  ok(d192 && d192.w === 192 && d192.h === 192, 'assets/icon-192.png là PNG hợp lệ đúng 192×192');
  ok(d512 && d512.w === 512 && d512.h === 512, 'assets/icon-512.png là PNG hợp lệ đúng 512×512');
  const mf3 = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
  ok(mf3.icons.some(i => i.src === 'assets/icon-192.png' && i.sizes === '192x192') && mf3.icons.some(i => i.src === 'assets/icon-512.png' && i.sizes === '512x512'), 'manifest.webmanifest khai báo đủ icon PNG 192 và 512');
  ok(idxHtml2.includes('apple-touch-icon') && idxHtml2.includes(`LOGOS v${PKG_VER}`), `index.html có apple-touch-icon và đồng bộ phiên bản v${PKG_VER}`);
  ok(swSrc2.includes("'./assets/icon-192.png'") && swSrc2.includes("'./assets/icon-512.png'"), 'sw.js cache sẵn cả 2 icon PNG');
  const storeSrc3 = fs.readdirSync(path.join(root, 'js/core')).filter(f => f.startsWith('store') && f.endsWith('.js')).sort()
    .map(f => fs.readFileSync(path.join(root, 'js/core', f), 'utf8')).join('\n');
  const vrSrc3 = fs.readdirSync(path.join(root, 'js/ui')).filter(f => f.endsWith('.js')).sort()
    .map(f => fs.readFileSync(path.join(root, 'js/ui', f), 'utf8')).join('\n');
  const e2eSrc3 = fs.readFileSync(path.join(root, 'tests/e2e-browser.spec.mjs'), 'utf8');
  const rmSrc3 = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  const cssSrc3 = fs.readFileSync(path.join(root, 'css/styles.css'), 'utf8');
  ok(!storeSrc3.includes('logos-v3.2-') && storeSrc3.includes(`logos-v${PKG_VER}-backup-`), `store.js đồng bộ tên tệp sao lưu v${PKG_VER}`);
  ok(!vrSrc3.includes('logos-v3.2-') && !vrSrc3.includes('v3.5.1') && vrSrc3.includes(`logos-v${PKG_VER}-encrypted-`) && vrSrc3.includes(`LOGOS v${PKG_VER}`), `views-review.js đồng bộ tên tệp mã hóa & thông báo lỗi v${PKG_VER}`);
  ok(!e2eSrc3.includes('LOGOS v3.2') && e2eSrc3.includes(`logos-v${PKG_VER}-static`), `e2e-browser.spec.mjs đồng bộ phiên bản v${PKG_VER}`);
  ok(rmSrc3.includes(`# LOGOS v${PKG_VER}`) && !rmSrc3.includes('734 phép kiểm'), `README.md đồng bộ tiêu đề v${PKG_VER}`);

  section('Pha 14 (v3.6.0): Vá lỗi Bayes slider, AI 429/5xx/PARTIAL, Venn ∃, Logic ≡, Dark Contrast & UX');
  // 1. Bayes slider supports bp_fraud prior = 0.2% without clamping
  UI.labTab = 'bayes';
  UI.applyBayesPreset('bp_fraud');
  const bayesHtml = UI.viewLab();
  ok(bayesHtml.includes('id="by-prior" type="range" min="0.1"') && bayesHtml.includes('value="0.2"'), 'Bayes slider min=0.1 không kẹp mẫu bp_fraud (prior=0.2%)');
  ok(bayesHtml.includes('value="100000"'), 'Bayes simulator hỗ trợ quy mô quần thể N=100.000');

  // 2. AI_TUTOR preserves HTTP_429 / HTTP_503 after retries and preserves PARTIAL in reviewLab
  AI_TUTOR.saveConfig('fake-key-429', 'gemini-2.5-flash', true);
  const savedDelays14 = AI_TUTOR.RETRY_DELAYS_MS;
  AI_TUTOR.RETRY_DELAYS_MS = [5];
  ctx.fetch = async () => ({ ok: false, status: 429 });
  const r429 = await AI_TUTOR.callGemini('sys', 'usr');
  ok(!r429.ok && r429.reason === 'HTTP_429', `HTTP 429 sau retry vẫn giữ nguyên mã HTTP_429 (được ${r429.reason})`);
  ok(AI_TUTOR.formatFallbackReason('HTTP_429', false).includes('HTTP_429'), 'formatFallbackReason có thông báo riêng cho HTTP_429');
  ctx.fetch = async () => ({ ok: false, status: 503 });
  const r503 = await AI_TUTOR.callGemini('sys', 'usr');
  ok(!r503.ok && r503.reason === 'HTTP_503', `HTTP 503 sau retry vẫn giữ nguyên mã HTTP_503 (được ${r503.reason})`);
  ctx.fetch = async () => {
    let st = 0;
    return {
      ok: true, status: 200,
      headers: { get: (k) => (k.toLowerCase() === 'content-type' ? 'text/event-stream' : '') },
      body: {
        getReader: () => ({
          read: async () => {
            if (st === 0) { st++; return { done: false, value: new TextEncoder().encode('data: {"candidates":[{"content":{"parts":[{"text":"Ý 1"}]}}]}\n\n') }; }
            throw new Error('drop');
          }
        })
      }
    };
  };
  const rLabPartial = await AI_TUTOR.reviewLab(DATA.LAB_SCENARIOS[0], 'Lập trường', 'Lý lẽ', 70, () => {});
  ok(rLabPartial.reason === 'PARTIAL' && rLabPartial.text.includes('Ý 1'), 'reviewLab giữ nguyên reason PARTIAL khi rớt mạng giữa chừng');
  AI_TUTOR.RETRY_DELAYS_MS = savedDelays14;
  AI_TUTOR.clearConfig();

  // 3. Logic Engine: length/depth guard, logical equivalence ≡, and Venn existential mark ∃
  let longRejected = false;
  try { LOGIC.parseExpr('P & '.repeat(200) + 'Q'); } catch (e) { longRejected = true; }
  ok(longRejected, 'LOGIC.parseExpr từ chối biểu thức vượt quá 500 ký tự');
  let deepRejected = false;
  try { LOGIC.parseExpr('('.repeat(40) + 'P' + ')'.repeat(40)); } catch (e) { deepRejected = true; }
  ok(deepRejected, 'LOGIC.parseExpr từ chối lồng ngoặc quá 32 lớp');
  const eqRes = LOGIC.evaluateCustom('P -> Q', '¬Q -> ¬P');
  ok(eqRes.ok && eqRes.valid && eqRes.isEquivalent === true, 'evaluateCustom nhận diện Tương đương logic (P → Q ≡ ¬Q → ¬P)');
  const nonEqRes = LOGIC.evaluateCustom('P', 'P ∨ Q');
  ok(nonEqRes.ok && nonEqRes.valid && nonEqRes.isEquivalent === false, 'evaluateCustom phân biệt kéo theo 1 chiều không phải tương đương');
  const darii = LOGIC.evaluateSyllogism('A', 'I', 'I', 1);
  ok(darii.boolValid && darii.existentialForced.has(7) && LOGIC.renderVennSVG(darii, 'S', 'M', 'P').includes('∃'), 'Venn SVG hiển thị dấu tồn tại xanh (∃) cho tam đoạn luận hợp lệ có tiền đề bộ phận (Darii AII-1)');

  // 4. Knowledge Graph deep link & filter sync + Library clear filter
  UI.libViewMode = 'graph';
  ok(UI.applyHashRoute('#/library/graph', false) && UI.libViewMode === 'graph' && UI.buildHash() === '#/library/graph', 'Hash #/library/graph mở đúng chế độ Đồ thị Tri thức');
  UI.openConceptFromLesson('base_rate');
  ok(UI.libViewMode === 'list' && UI.graphSelectedId === 'base_rate', 'openConceptFromLesson chuyển về danh sách và đồng bộ graphSelectedId');
  UI.libViewMode = 'graph';
  UI.libCat = 'Ngụy biện';
  UI.libSearch = '';
  UI.graphSelectedId = 'bayesian_updating';
  const filteredGraph = UI.renderKnowledgeGraph();
  const selObj = DATA.CONCEPTS.find(c => c.id === UI.graphSelectedId);
  ok(selObj && selObj.cat === 'Ngụy biện' && filteredGraph.includes('Ngụy biện'), 'Đồ thị SVG tự đồng bộ nút đang chọn theo bộ lọc danh mục');
  UI.libCat = 'Tất cả'; UI.libViewMode = 'list';

  // 5. Lab filter, Active Recall topic filter & custom card deletion fallback
  STORE.state = STORE.defaults();
  UI.labTab = 'scenarios';
  UI.labLessonFilter = 'L1';
  ok(UI.getFilteredLabScenarios().every(s => s.relatedLessons.includes('L1')) && UI.getFilteredLabScenarios().length >= 1, 'Bộ lọc Lab theo bài học hoạt động chính xác');
  UI.labLessonFilter = 'all'; UI.labFilter = 'all';

  STORE.state.customRecallCards = [{ id: 'crc_last', topic: 'Tự tạo', q: 'Q?', a: 'A!', custom: true }];
  UI.recallFilter = 'custom';
  UI.deleteCustomRecallCard('crc_last');
  ok(UI.recallFilter === 'due', 'Xóa thẻ tự tạo cuối cùng tự động chuyển recallFilter từ custom về due');
  UI.recallTopicFilter = 'L6';
  const l6Pool = UI.getRecallPool();
  ok(l6Pool.length >= 5 && l6Pool.every(c => c.topic.startsWith('L6 ') || c.topic.includes('(L6)')), 'Bộ lọc chủ đề Active Recall lọc đúng thẻ theo bài học');
  UI.recallTopicFilter = 'all';

  // 6. Heritage 9-step presets include all 4 v3.5 thinkers & Dashboard counts non-seed journal entries
  UI.heritageTab = 'exercise';
  const herExHtml = UI.viewHeritage();
  ok(herExHtml.includes('Lê Quý Đôn') && herExHtml.includes('Ibn al-Haytham') && herExHtml.includes('Mặc Tử'), 'Bài tập 9 bước Di sản có đủ nút chọn nhanh cho các nhân vật v3.5');
  STORE.state = STORE.defaults();
  STORE.state.journal = [{ id: 'j_user_1', date: '2026-12-07', topic: 'T', before: 'A', beforeConf: 70, evidence: 'E', after: 'B', afterConf: 60, falsifier: 'F' }];
  ok(UI.renderQuickDashboard().includes('1 ghi chép'), 'QuickDashboard đếm đúng bản ghi thật kể cả khi đã xóa bản mẫu j_seed');

  // 7. Dark-mode WCAG button contrast tokens in CSS
  ok(cssSrc3.includes('--accent-btn:') && cssSrc3.includes('--danger-btn:'), 'CSS định nghĩa token màu nút riêng (--accent-btn, --danger-btn) bảo đảm độ tương phản Dark Mode');

  // 8. Gemini 4 model presets, thinking_level & backward compatibility
  ok(Array.isArray(AI_TUTOR.GEMINI_MODEL_PRESETS) && AI_TUTOR.GEMINI_MODEL_PRESETS.some(p => p.id === 'gemini-4-hydrogen') && AI_TUTOR.GEMINI_MODEL_PRESETS.some(p => p.id === 'gemini-4-neon'), 'AI_TUTOR có preset Gemini 4 (gemini-4-hydrogen, gemini-4-neon)');
  ok(AI_TUTOR.supportsThinkingLevel('gemini-4-hydrogen') && AI_TUTOR.supportsThinkingLevel('gemini-4-neon') && !AI_TUTOR.supportsThinkingLevel('gemini-2.5-flash') && !AI_TUTOR.supportsThinkingLevel('llama3.1'), 'supportsThinkingLevel chỉ bật cho dòng Gemini 4');
  AI_TUTOR.clearConfig();
  AI_TUTOR.saveConfig('AIzaG4Key', 'gemini-4-neon', true, 'gemini', '', 'high');
  ok(AI_TUTOR.getThinkingLevel() === 'high' && AI_TUTOR.providerLabel().includes('thinking: high'), 'saveConfig lưu thinking_level=high và hiển thị trong providerLabel');
  let g4CapturedBody = null, g4CapturedHeaders = null;
  ctx.fetch = async (url, opts) => {
    g4CapturedBody = JSON.parse(opts.body);
    g4CapturedHeaders = opts.headers;
    return { ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ thought: true, text: 'nháp' }, { text: 'Phản hồi Gemini 4' }] } }] }) };
  };
  const rG4 = await AI_TUTOR.callGemini('sys', 'usr');
  ok(rG4.ok && rG4.text === 'Phản hồi Gemini 4' && g4CapturedHeaders['x-goog-api-key'] === 'AIzaG4Key', 'Gemini 4 gửi khóa qua header x-goog-api-key và lọc thought part');
  ok(g4CapturedBody?.generationConfig?.thinkingConfig?.thinkingLevel === 'high', 'Gemini 4 gắn đúng generationConfig.thinkingConfig.thinkingLevel=high');

  // Backward compatibility: older Gemini 2.5 model must NOT attach thinkingLevel
  let g25CapturedBody = null;
  AI_TUTOR.saveConfig('AIzaG25Key', 'gemini-2.5-flash', true, 'gemini');
  ctx.fetch = async (url, opts) => {
    g25CapturedBody = JSON.parse(opts.body);
    return { ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: 'OK 2.5' }] } }] }) };
  };
  const rG25 = await AI_TUTOR.callGemini('sys', 'usr');
  ok(rG25.ok && !g25CapturedBody?.generationConfig, 'Model cũ gemini-2.5-flash giữ nguyên payload cũ (không chèn generationConfig)');
  AI_TUTOR.clearConfig();

  // Lab AI Settings UI includes Gemini 4 presets & thinking_level selector
  UI.labTab = 'scenarios'; UI.labMode = 'ai';
  const labAiSettingsHtml = UI.viewLab();
  ok(labAiSettingsHtml.includes('gemini-4-hydrogen') && labAiSettingsHtml.includes('gemini-4-neon') && labAiSettingsHtml.includes('id="ai-thinking-input"'), 'Giao diện cài đặt AI có nút chọn nhanh Gemini 4 và ô chọn Thinking Level');

  // 9. SW Stale-While-Revalidate for Google Fonts + strict AI bypass + CSP worker-src/manifest-src
  ok(swSrc2.includes(`logos-v${PKG_VER}-fonts`) && swSrc2.includes('fonts.googleapis.com') && swSrc2.includes('fonts.gstatic.com') && swSrc2.includes('api.openai.com'), 'sw.js cache Google Fonts (Stale-While-Revalidate) và bỏ qua mọi API AI');
  ok(idxHtml2.includes("worker-src 'self'") && idxHtml2.includes("manifest-src 'self'"), 'index.html bổ sung chỉ thị CSP worker-src và manifest-src');

  // 10. Heritage inline markdown renders cleanly (no raw *italic* markers) & Mobile header nowrap
  UI.heritageTab = 'aspects'; UI.profileCompareMode = false; UI.profileId = 'han_feizi';
  const hfHtml = UI.viewHeritage();
  ok(hfHtml.includes('<em>Pháp trị chuyên chế</em>') && !hfHtml.includes('*Pháp trị chuyên chế*'), 'Di sản render đúng chữ nghiêng <em> thay vì lộ dấu * thô');
  ok(cssSrc3.includes('white-space: nowrap') && cssSrc3.includes('.hide-xs'), 'CSS bảo đảm thanh tiêu đề mobile không gãy dòng hay cắt nút');
  ok(cssSrc3.includes('prefers-reduced-motion: reduce') && cssSrc3.includes('scroll-behavior: auto !important'), 'CSS có đầy đủ khối prefers-reduced-motion tắt chuyển động & scroll-behavior');

  section('Pha 15 (P0): Chống mất IDB khi mở Deep Link, Hàng đợi IDB, Hủy AI giữ phiên & Đầu ra chính xác');
  // 1. Deep link startup with empty localStorage must NOT overwrite IDB before hydrateFromIDB()
  ctx.localStorage.removeItem(STORE.KEY);
  fakeWin.location.hash = '#/lesson/L5';
  const origIdbGet15 = STORE.idbGet;
  const origIdbPut15 = STORE.idbPut;
  let idbPutsDuringInit = 0;
  STORE.idbPut = async () => { idbPutsDuringInit++; return true; };
  UI.init();
  ok(ctx.localStorage.getItem(STORE.KEY) === null && idbPutsDuringInit === 0, 'UI.init() với deep link không ghi đè localStorage/IDB trước khi hydrateFromIDB()');
  ok(UI._initialHash === '#/lesson/L5' && STORE.state.lessonId === 'L5', 'UI.init() vẫn áp dụng route deep link ban đầu');
  const idbBackup15 = STORE.defaults();
  idbBackup15._savedAt = 12345;
  idbBackup15.completed = ['L1', 'L2', 'L3'];
  STORE.idbGet = async () => idbBackup15;
  const hydratedDeep = await STORE.hydrateFromIDB();
  if (hydratedDeep && UI._initialHash) UI.applyHashRoute(UI._initialHash, false, false);
  ok(hydratedDeep && STORE.state.completed.length === 3 && STORE.state.lessonId === 'L5', 'hydrateFromIDB() cứu trọn tiến trình IDB và vẫn giữ đúng deep link #/lesson/L5');
  fakeWin.location.hash = '';

  // 2. Serialized & coalesced IDB write queue (never concurrent, always writes latest state)
  let inFlightIdb = 0, maxConcurrentIdb = 0;
  const writtenOrder = [];
  STORE.idbPut = (k, v) => new Promise((resolve) => {
    inFlightIdb++;
    maxConcurrentIdb = Math.max(maxConcurrentIdb, inFlightIdb);
    setTimeout(() => {
      writtenOrder.push(v.seq);
      inFlightIdb--;
      resolve(true);
    }, 10);
  });
  const q1 = STORE.queueIdbSave({ seq: 1 });
  STORE.queueIdbSave({ seq: 2 });
  const q3 = STORE.queueIdbSave({ seq: 3 });
  await Promise.all([q1, q3]);
  ok(maxConcurrentIdb === 1 && writtenOrder.length === 2 && writtenOrder[0] === 1 && writtenOrder[1] === 3, `Hàng đợi IDB tuần tự & gộp bản trung gian (maxConcurrent=${maxConcurrentIdb}, written=${writtenOrder.join(',')})`);
  STORE.idbGet = origIdbGet15;
  STORE.idbPut = origIdbPut15;

  // 3. Aborting AI Tutor request in Lab must NOT overwrite existing session or lose followup draft
  STORE.state = STORE.defaults();
  STORE.state.aiSessions = {
    'lab:sc1': [{ role: 'user', text: 'Câu hỏi cũ', mode: '', ts: 1 }, { role: 'model', text: 'Phản hồi cũ', mode: 'Gemini', ts: 2 }],
    'custom:active': [{ role: 'user', text: 'Toulmin cũ', mode: '', ts: 1 }, { role: 'model', text: 'Soi cũ', mode: 'Gemini', ts: 2 }]
  };
  const origGetEl15 = fakeDoc.getElementById;
  const origReviewLab15 = AI_TUTOR.reviewLab;
  const origContinue15 = AI_TUTOR.continueDialogue;
  const origReviewCustom15 = AI_TUTOR.reviewCustomCase;
  const mockEls15 = {
    'lb-stance': { value: 'Lập trường mới' },
    'lb-prem': { value: 'Lý lẽ mới' },
    'lb-conf': { value: '70' },
    'lb-followup': { value: 'Phản hồi đang viết dở' },
    'cl-followup': { value: 'Phản hồi custom đang viết dở' }
  };
  fakeDoc.getElementById = (id) => mockEls15[id] || null;
  AI_TUTOR.reviewLab = async () => ({ mode: 'Offline', reason: 'ABORTED', text: 'Đã hủy' });
  await UI.askLabAI('sc1');
  ok(STORE.state.aiSessions['lab:sc1'].length === 2 && STORE.state.aiSessions['lab:sc1'][1].text === 'Phản hồi cũ', 'Hủy askLabAI không ghi đè phiên đối thoại cũ');
  AI_TUTOR.continueDialogue = async () => ({ mode: 'Offline', reason: 'ABORTED', text: 'Đã hủy' });
  UI.labFollowupDraft = '';
  await UI.sendLabFollowup('sc1');
  ok(STORE.state.aiSessions['lab:sc1'].length === 2 && UI.labFollowupDraft === 'Phản hồi đang viết dở', 'Hủy sendLabFollowup không chèn rác vào phiên và khôi phục bản nháp');
  UI.customLabDraft = { title: 'Test', claim: 'Claim', grounds: '', warrant: '', rebuttal: '', sources: '', steelman: '', falsifier: '', conf: 65 };
  AI_TUTOR.reviewCustomCase = async () => ({ mode: 'Offline', reason: 'ABORTED', text: 'Đã hủy' });
  await UI.askCustomLabAI();
  ok(STORE.state.aiSessions['custom:active'].length === 2 && STORE.state.aiSessions['custom:active'][1].text === 'Soi cũ', 'Hủy askCustomLabAI không ghi đè phiên custom cũ');
  UI.customFollowupDraft = '';
  await UI.sendCustomFollowup();
  ok(STORE.state.aiSessions['custom:active'].length === 2 && UI.customFollowupDraft === 'Phản hồi custom đang viết dở', 'Hủy sendCustomFollowup không chèn rác và khôi phục bản nháp');
  AI_TUTOR.reviewLab = origReviewLab15;
  AI_TUTOR.continueDialogue = origContinue15;
  AI_TUTOR.reviewCustomCase = origReviewCustom15;

  // 4. flushActiveInputs skips untouched empty forms & outcomeScore ignores empty labAudits
  STORE.state = STORE.defaults();
  UI.labScenarioId = 'sc2';
  STORE.state.lessonId = 'L2';
  const emptyEls15 = {
    'ls-init-text': { value: '' }, 'ls-init-conf': { value: '60' },
    'lb-stance': { value: '' }, 'lb-prem': { value: '' }, 'lb-conf': { value: '65' }, 'lb-post-conf': { value: '65' },
    'lb-hidden': { value: '' }, 'lb-steel': { value: '' }, 'lb-fals': { value: '' }, 'lb-check': { value: '' }
  };
  fakeDoc.getElementById = (id) => emptyEls15[id] || null;
  UI.flushActiveInputs();
  ok(!STORE.state.labAudits.sc2 && !STORE.state.lessonInputs.L2, 'flushActiveInputs không tạo bản ghi rỗng khi người dùng chỉ xem lướt');
  fakeDoc.getElementById = origGetEl15;

  STORE.state = STORE.defaults();
  STORE.state.completed = ['L1'];
  STORE.state.labAudits = {
    sc1: { stance: '', premises: '', conf: 65, postConf: 65 },
    sc2: { stance: '   ', premises: '', conf: 65, postConf: 65 },
    sc3: { stance: '', premises: '', conf: 65, postConf: 65 },
    sc4: { stance: '', premises: '', conf: 65, postConf: 65 }
  };
  const dashEmptyLabs = UI.renderQuickDashboard();
  const expectedScoreOnlyL1 = Math.round((1 / DATA.LESSON_ORDER.length) * 40);
  ok(dashEmptyLabs.includes(`Chỉ số hoạt động học tập: <strong>${expectedScoreOnlyL1}/100</strong>`), `QuickDashboard không cộng Chỉ số hoạt động cho labAudits rỗng (kỳ vọng ${expectedScoreOnlyL1}/100)`);
  STORE.state.labAudits.sc1.stance = 'Phân tích thật';
  const dashWithWork = UI.renderQuickDashboard();
  const expectedScoreWith1Lab = Math.round((1 / DATA.LESSON_ORDER.length) * 40 + (1 / 4) * 25);
  ok(dashWithWork.includes(`Chỉ số hoạt động học tập: <strong>${expectedScoreWith1Lab}/100</strong>`), `QuickDashboard cộng đúng Chỉ số hoạt động khi có lập trường thật (${expectedScoreWith1Lab}/100)`);

  section('Pha 16 (P1): Strict CSP (0 inline style), WCAG A11y, Graph Cache, Lab Empty State, Bounds & FSRS-lite');
  // 1. Strict CSP without 'unsafe-inline' and zero inline style= across index.html & js/
  const idxHtmlP1 = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  ok(!idxHtmlP1.includes('unsafe-inline') && idxHtmlP1.includes("style-src 'self' https://fonts.googleapis.com"), 'index.html dùng CSP style-src chặt (đã gỡ hoàn toàn unsafe-inline)');
  const uiJsFilesP1 = fs.readdirSync(path.join(root, 'js/ui')).map(n => fs.readFileSync(path.join(root, 'js/ui', n), 'utf8'));
  const coreJsFilesP1 = fs.readdirSync(path.join(root, 'js/core')).map(n => fs.readFileSync(path.join(root, 'js/core', n), 'utf8'));
  const totalInlineStyles = [idxHtmlP1].concat(uiJsFilesP1, coreJsFilesP1).reduce((s, src) => s + (src.match(/style="/g) || []).length, 0);
  const totalDotStyles = uiJsFilesP1.concat(coreJsFilesP1).reduce((s, src) => s + (src.match(/\.style\./g) || []).length, 0);
  ok(totalInlineStyles === 0 && totalDotStyles === 0, `0 thuộc tính style= nội tuyến và 0 .style. trong toàn bộ HTML/JS (${totalInlineStyles}/${totalDotStyles})`);

  // 2. WCAG 2.1 AA: 0 unassociated <label class="flabel">, ARIA tabpanel + roving tabindex, forced-colors focus
  const unassocLabels = uiJsFilesP1.reduce((s, src) => s + (src.match(/<label\b(?![^>]*\bfor=)(?![^>]*check-row)[^>]*>/g) || []).length, 0);
  ok(unassocLabels === 0, `100% thẻ <label> đều có for= hoặc bọc input (còn thiếu: ${unassocLabels})`);
  UI.logicTab = 'forms';
  const lgA11y = UI.viewLogic();
  ok(lgA11y.includes('role="tabpanel"') && lgA11y.includes('aria-controls="lg-panel"') && lgA11y.includes('tabindex="-1"'), 'Xưởng Logic có đủ ARIA tabpanel, aria-controls và roving tabindex');
  const cssP1 = fs.readFileSync(path.join(root, 'css/styles.css'), 'utf8');
  ok(cssP1.includes('outline: 2px solid transparent') && cssP1.includes('.prog-bar'), 'CSS hỗ trợ focus High Contrast (forced-colors) và .prog-bar không cần inline style');

  // 3. Knowledge Graph SVG layout cache hit & invalidation on content pack change
  UI.libViewMode = 'graph'; UI.libCat = 'Tất cả'; UI.libSearch = '';
  UI._graphCache = null; UI._graphCacheBuilds = 0;
  UI.renderKnowledgeGraph();
  const buildsAfterFirst = UI._graphCacheBuilds;
  UI.libSearch = 'bayes';
  UI.renderKnowledgeGraph();
  UI.graphSelectedId = 'validity';
  UI.renderKnowledgeGraph();
  ok(buildsAfterFirst === 1 && UI._graphCacheBuilds === 1, `Đồ thị SVG dùng lại cache layout khi tìm kiếm/chọn nút (builds=${UI._graphCacheBuilds})`);
  STORE.state = STORE.defaults();
  STORE.installContentPack(JSON.stringify({
    id: 'pack_p1_cache', name: 'Gói Cache P1',
    concepts: [{ id: 'p1_c1', cat: 'Logic', vi: 'Khái niệm P1', en: 'P1', origin: 'O', mech: 'M', confused: 'C', links: ['validity'] }],
    recallCards: [{ id: 'p1_rc1', topic: 'Gói P1', q: 'Câu hỏi P1?', a: 'Đáp án P1 đầy đủ dài hơn bốn mươi ký tự để kiểm thử lọc gói mở rộng.' }]
  }));
  UI.libSearch = '';
  UI.renderKnowledgeGraph();
  ok(UI._graphCacheBuilds === 2, `Cài Content Pack làm mới cache đồ thị đúng 1 lần (builds=${UI._graphCacheBuilds})`);

  // 4. Content pack Recall topic filter ('Gói mở rộng')
  UI.recallFilter = 'all';
  UI.recallTopicFilter = 'Gói mở rộng';
  const packRecallPool = UI.getRecallPool();
  ok(packRecallPool.length === 1 && packRecallPool[0].id === 'p1_rc1', 'Active Recall lọc được thẻ thuộc Gói mở rộng');
  STORE.removeContentPack('pack_p1_cache');
  UI.recallTopicFilter = 'all';

  // 5. Lab empty filter state when 0 completed scenarios
  STORE.state = STORE.defaults();
  UI.labTab = 'scenarios'; UI.labFilter = 'done'; UI.labLessonFilter = 'all';
  const labEmptyHtml = UI.viewLab();
  ok(labEmptyHtml.includes('Không có tình huống nào khớp bộ lọc hiện tại') && labEmptyHtml.includes('data-act="resetLabFilters"'), 'Bộ lọc Lab "Đã làm (0)" hiển thị trạng thái rỗng rõ ràng và nút đặt lại bộ lọc');
  UI.resetLabFilters();
  ok(UI.labFilter === 'all' && UI.labLessonFilter === 'all', 'resetLabFilters đưa bộ lọc Lab về mặc định');

  // 6. Import size guard (5 MB) & normalize bounds (MAX_LIST_ITEMS, MAX_TEXT_LEN)
  let bigRejected = false;
  try { STORE.importJSON(' '.repeat(STORE.MAX_IMPORT_BYTES + 10)); } catch (e) { bigRejected = true; }
  ok(bigRejected, 'STORE.importJSON từ chối chuỗi vượt quá 5 MB');
  const hugeJournal = Array.from({ length: 600 }, (_, i) => ({ id: 'j_' + i, date: '2026-12-07', topic: 'T'.repeat(500), before: 'B'.repeat(12000), after: 'A', evidence: 'E', falsifier: '' }));
  const normBounded = STORE.normalize({ journal: hugeJournal });
  ok(normBounded.journal.length === STORE.MAX_LIST_ITEMS && normBounded.journal[0].topic.length === 300 && normBounded.journal[0].before.length === STORE.MAX_TEXT_LEN, 'STORE.normalize giới hạn số bản ghi (500) và độ dài chuỗi (10.000)');

  // 7. FSRS-lite calcRecallIntervals incorporates lapses & stability
  STORE.state = STORE.defaults();
  STORE.state.recallState.c_clean = { days: 10, streak: 2, reviews: 3, ease: 2.5, stability: 10, lapses: 0 };
  STORE.state.recallState.c_lapsed = { days: 10, streak: 2, reviews: 6, ease: 2.5, stability: 10, lapses: 4 };
  const ivClean = STORE.calcRecallIntervals('c_clean');
  const ivLapsed = STORE.calcRecallIntervals('c_lapsed');
  ok(ivLapsed.good < ivClean.good && ivLapsed.easy < ivClean.easy, `FSRS-lite giảm nhịp giãn cách khi số lần quên (lapses) cao (${ivLapsed.good}n < ${ivClean.good}n)`);

  // 8. AI Tutor resets stale lastHttpReason when final retry fails with network error
  AI_TUTOR.saveConfig('fake-key-p1', 'gemini-2.5-flash', true);
  const savedDelaysP1 = AI_TUTOR.RETRY_DELAYS_MS;
  AI_TUTOR.RETRY_DELAYS_MS = [5];
  let p1Attempt = 0;
  ctx.fetch = async () => {
    p1Attempt++;
    if (p1Attempt === 1) return { ok: false, status: 429 };
    throw new Error('Network dropped on retry');
  };
  const rNetAfter429 = await AI_TUTOR.callGemini('sys', 'usr');
  ok(!rNetAfter429.ok && rNetAfter429.reason === 'NETWORK', `Không dính mã HTTP_429 cũ khi lần thử cuối rớt mạng (được ${rNetAfter429.reason})`);
  AI_TUTOR.RETRY_DELAYS_MS = savedDelaysP1;
  AI_TUTOR.clearConfig();

  // 9. PWA manifest splits 'any' & 'maskable', SW calls waitUntil synchronously
  const mfP1 = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
  ok(mfP1.icons.every(ic => ic.purpose !== 'any maskable') && mfP1.icons.some(ic => ic.purpose === 'maskable'), 'manifest.webmanifest tách riêng purpose any và maskable');
  const swP1 = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  ok(swP1.includes('event.respondWith(swrPromise);\n    event.waitUntil(') || swP1.includes('event.respondWith(swrPromise);\r\n    event.waitUntil('), 'sw.js gọi event.waitUntil đồng bộ ngay trong fetch listener');

  section('Pha 17 (P2): Event Bus, Kiến trúc Một chiều, Migration Pipeline & Hạ tầng CI/CD');
  // 1. Event Bus Pub-Sub: on/once/off/emit, prototype-safe event names, exception isolation
  let busCount = 0, onceCount = 0;
  const unsubBus = BUS.on('p2:test', (v) => { busCount += v; });
  BUS.once('p2:test', (v) => { onceCount += v; });
  BUS.on('p2:test', () => { throw new Error('Isolated listener failure'); });
  const origConsoleErr = ctx.console.error;
  ctx.console.error = () => {};
  BUS.emit('p2:test', 5);
  BUS.emit('p2:test', 7);
  ctx.console.error = origConsoleErr;
  unsubBus();
  BUS.off('p2:test');
  ok(busCount === 12 && onceCount === 5 && BUS.listenerCount('p2:test') === 0, 'BUS hỗ trợ on/once/off/emit và cô lập lỗi listener');
  let protoBusHit = false;
  const unsubProto = BUS.on('constructor', () => { protoBusHit = true; });
  BUS.emit('constructor');
  unsubProto();
  ok(protoBusHit === true, 'BUS an toàn với tên sự kiện trùng prototype (constructor)');

  // 2. Unidirectional architecture: ZERO UI references in js/core/
  const coreUiRefs = coreJsFilesP1.reduce((s, src) => s + (src.match(/\bUI\b/g) || []).length, 0);
  ok(coreUiRefs === 0, `Tầng js/core/ không còn bất kỳ tham chiếu ngược nào tới UI (còn: ${coreUiRefs})`);

  // 3. Schema Migration Pipeline (v0 -> v1 -> v2 -> v3)
  const v0Legacy = { completed: ['L1'], recallState: { rc1: { days: 6, streak: 2, reviews: 2, nextReview: 999999 } } };
  const migratedV0 = STORE.migrate(v0Legacy);
  ok(migratedV0.schemaVersion === STORE.SCHEMA_VERSION && migratedV0.recallState.rc1.stability === 6 && migratedV0.recallState.rc1.lapses === 0 && migratedV0.onboarding && migratedV0.onboarding.done === false && Array.isArray(migratedV0.competencyEvidence), `STORE.migrate() nâng cấp dữ liệu v0 → v${STORE.SCHEMA_VERSION} và bảo toàn tiến trình`);
  ok(v0Legacy.schemaVersion === undefined, 'STORE.migrate() không làm biến đổi trực tiếp đối tượng đầu vào');

  // 4. Every local script in index.html is cached in sw.js CORE_ASSETS
  const idxLocalScripts = Array.from(idxHtmlP1.matchAll(/<script\s+src="([^"]+)"/g)).map(m => m[1]);
  ok(idxLocalScripts.includes('js/core/events.js') && idxLocalScripts.every(s => swP1.includes(`'./${s}'`)), 'Mọi <script> trong index.html (gồm events.js) đều được khai báo trong sw.js CORE_ASSETS');

  // 5. DX, TypeScript checkJs, ESLint & CI/CD infrastructure files exist and parse cleanly
  const pkgP2 = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const tscP2 = JSON.parse(fs.readFileSync(path.join(root, 'tsconfig.json'), 'utf8'));
  ok(pkgP2.version === PKG_VER && pkgP2.scripts && pkgP2.scripts.ci && tscP2.compilerOptions.checkJs === true, `package.json (v${PKG_VER}) và tsconfig.json (checkJs) hợp lệ`);
  ok(fs.existsSync(path.join(root, 'types/logos.d.ts')) && fs.existsSync(path.join(root, 'eslint.config.mjs')) && fs.existsSync(path.join(root, 'scripts/verify-release.mjs')) && fs.existsSync(path.join(root, '.github/workflows/ci.yml')), 'Có đủ types/logos.d.ts, eslint.config.mjs, scripts/verify-release.mjs và .github/workflows/ci.yml');

  section('Pha 18 (v3.7.1): Markdown Heading/Code, AI finishReason/xhigh/History, Recall Empty, Pack Cap, Venn & SW');
  // 1. renderSafeMd heading support & inline code protection against *italic*
  const mdHeadingHtml = UI.renderSafeMd('### 1. Điểm mạnh\n- Giữ nguyên `a * b * c` và *chữ nghiêng*.');
  ok(mdHeadingHtml.includes('<h4 class="md-h">1. Điểm mạnh</h4>') && !mdHeadingHtml.includes('###'), 'renderSafeMd render tiêu đề ### thành <h4 class="md-h">');
  ok(mdHeadingHtml.includes('<code>a * b * c</code>') && mdHeadingHtml.includes('<em>chữ nghiêng</em>'), 'renderSafeInlineMd bảo vệ * bên trong <code> không bị bẻ thành <em>');

  // 2. Lab perspectives inline markdown renders cleanly (no raw *phễu sàng lọc bước 1*)
  UI.labTab = 'scenarios'; UI.labFilter = 'all'; UI.labLessonFilter = 'all'; UI.labScenarioId = 'sc6';
  const sc6Html = UI.viewLab();
  ok(sc6Html.includes('<em>phễu sàng lọc bước 1</em>') && !sc6Html.includes('*phễu sàng lọc bước 1*'), 'Thinking Lab render đúng <em> và không còn lộ dấu sao thô trong phần 3 góc nhìn cạnh tranh');

  // 3. AI Tutor: xhigh, gemini-3, adaptive timeout, finishReason & offline history sanitization
  ok(AI_TUTOR.VALID_THINKING_LEVELS.includes('xhigh') && AI_TUTOR.supportsThinkingLevel('gemini-3.1-pro'), 'AI_TUTOR hỗ trợ mức xhigh và dòng gemini-3/4');
  AI_TUTOR.saveConfig('AIzaTestTimeout', 'gemini-4-neon', true, 'gemini', '', 'high');
  ok(AI_TUTOR.getRequestTimeoutMs() === 45000, 'Timeout thích ứng nâng lên 45s cho suy luận sâu high/xhigh');
  AI_TUTOR.saveConfig('AIzaTestSafety', 'gemini-2.5-flash', true, 'gemini');
  ctx.fetch = async () => ({ ok: true, status: 200, json: async () => ({ candidates: [{ finishReason: 'SAFETY', content: { parts: [] } }] }) });
  const rSafe = await AI_TUTOR.callGemini('sys', 'usr');
  ok(!rSafe.ok && rSafe.reason === 'FINISH_SAFETY' && AI_TUTOR.formatFallbackReason('FINISH_SAFETY', false).includes('FINISH_SAFETY'), 'AI_TUTOR nhận diện và giải thích rõ finishReason=SAFETY');
  const sanHist = AI_TUTOR.sanitizeHistoryForApi([
    { role: 'user', text: 'U1' },
    { role: 'model', text: 'M1', mode: 'Gemini', offline: false },
    { role: 'user', text: 'U2' },
    { role: 'model', text: 'Offline fallback', mode: 'Gợi ý Socratic Ngoại tuyến (Đa lượt)', offline: true }
  ]);
  ok(sanHist.length === 2 && sanHist[0].text === 'U1' && sanHist[1].text === 'M1', 'sanitizeHistoryForApi lọc sạch cặp lượt fallback ngoại tuyến trước khi gửi lên API');
  AI_TUTOR.clearConfig();

  // 4. Lab AI mode includes postConf slider & sendLabToJournal button when session exists
  STORE.state = STORE.defaults();
  STORE.state.aiSessions['lab:sc1'] = [{ role: 'user', text: 'U' }, { role: 'model', text: 'M', mode: 'AI' }];
  UI.labTab = 'scenarios'; UI.labMode = 'ai'; UI.labScenarioId = 'sc1';
  const labAiCalibHtml = UI.viewLab();
  ok(labAiCalibHtml.includes('id="lb-post-conf"') && labAiCalibHtml.includes('data-act="sendLabToJournal"'), 'Chế độ Gia sư AI có thanh hiệu chỉnh độ chắc chắn và nút Gửi sang Nhật ký');

  // 5. Active Recall empty state respects topic filter & resetRecallFilters
  STORE.state = STORE.defaults();
  UI.journalTab = 'recall'; UI.recallFilter = 'custom'; UI.recallTopicFilter = 'L1';
  const rcEmptyFiltered = UI.viewJournal();
  ok(rcEmptyFiltered.includes('Không có thẻ nào khớp bộ lọc hiện tại') && rcEmptyFiltered.includes('data-act="resetRecallFilters"'), 'Active Recall hiển thị đúng trạng thái rỗng theo bộ lọc chủ đề');
  UI.resetRecallFilters();
  ok(UI.recallFilter === 'all' && UI.recallTopicFilter === 'all', 'resetRecallFilters xóa sạch cả bộ lọc trạng thái và chủ đề');

  // 6. STORE: MAX_CONTENT_PACKS cap (20), decryptBackup bad Base64 message, Anki TSV without BOM
  STORE.state = STORE.defaults();
  for (let i = 0; i < STORE.MAX_CONTENT_PACKS; i++) {
    STORE.installContentPack(JSON.stringify({ id: 'cap_pk_' + i, name: 'Pack ' + i, concepts: [{ id: 'cap_c_' + i, cat: 'Logic', vi: 'C ' + i, en: 'C', origin: 'O', mech: 'M', confused: 'X', links: [] }] }));
  }
  let capRejected = false;
  try {
    STORE.installContentPack(JSON.stringify({ id: 'cap_pk_21', name: 'Pack 21', concepts: [{ id: 'cap_c_21', cat: 'Logic', vi: 'C 21', en: 'C', origin: 'O', mech: 'M', confused: 'X', links: [] }] }));
  } catch (e) { capRejected = e.message.includes('20'); }
  ok(capRejected, 'STORE.installContentPack chặn vượt quá giới hạn 20 gói ngay lúc cài');
  STORE.reset();
  let badB64Msg = '';
  try { await STORE.decryptBackup(JSON.stringify({ logosEncrypted: true, version: 4, salt: '!!!bad!!!', iv: '!!!', ciphertext: '!!!' }), 'Pass12345!'); } catch (e) { badB64Msg = e.message; }
  ok(badB64Msg.includes('Base64') || badB64Msg.includes('Web Crypto'), 'decryptBackup báo lỗi rõ ràng khi Base64 bị hỏng');
  ok(!storeSrc3.includes("'\\uFEFF'") && storeSrc3.includes('_revokeUrlSoon'), 'store.js bỏ BOM trước #separator:tab và hoãn revokeObjectURL');

  // 7. Venn SVG displays escaped user terms, SW same-origin waitUntil, forced-colors CSS & navigate('library', { sub: 'graph' })
  const vennCustom = LOGIC.renderVennSVG(LOGIC.evaluateSyllogism('A', 'A', 'A', 1), 'Mèo <test>', 'Thú', 'Động vật');
  ok(vennCustom.includes('S: Mèo &lt;test&gt;') && vennCustom.includes('M: Thú') && vennCustom.includes('P: Động vật'), 'renderVennSVG hiển thị tên tập S/M/P thực tế và escape an toàn');
  ok(swSrc2.includes('event.waitUntil(netFirst.then(() => cacheWrite)'), 'sw.js bọc event.waitUntil cho cả nhánh cache same-origin');
  ok(cssSrc3.includes('@media (forced-colors: active)') && !cssSrc3.includes('.prog-track'), 'CSS có khối @media (forced-colors: active) và đã dọn .prog-track thừa');
  UI.navigate('library', { sub: 'graph' });
  ok(STORE.state.view === 'library' && UI.libViewMode === 'graph', 'UI.navigate hỗ trợ opts.sub cho library (graph)');

  section('Pha 19 (v3.8.0): Đồ họa Editorial, Icon SVG, 4 Biểu đồ SVG Nâng cấp, Chặng Lộ trình & Type Scale');
  // 1. Crisp inline SVG icon system
  ok(UI.icon('manifesto').includes('class="ui-ico"') && UI.icon('lab').includes('<svg') && UI.icon('sun').includes('<circle'), 'UI.icon() trả về bộ biểu tượng SVG nét đều đồng bộ');
  // 2. Bayes 100-dot Natural Frequency waffle grid
  UI.labTab = 'bayes'; UI.applyBayesPreset('bp_fraud');
  const bayesWaffleHtml = UI.renderBayesOutput();
  ok(bayesWaffleHtml.includes('class="bayes-waffle"') && (bayesWaffleHtml.match(/class="bw-(?:tp|fp)"/g) || []).length === 100, 'Mô phỏng Bayes có lưới 100 chấm Tần suất Tự nhiên (Waffle SVG)');
  // 3. Venn diagram diagonal hatching for empty regions
  const vennHatched = LOGIC.renderVennSVG(LOGIC.evaluateSyllogism('A', 'A', 'A', 1), 'S', 'M', 'P');
  ok(vennHatched.includes('id="venn-hatch"') && vennHatched.includes('class="venn-empty"'), 'Biểu đồ Venn tô gạch chéo (hatching) cho các vùng rỗng bị loại trừ');
  // 4. Knowledge Graph zoom controls & concentric guide rings
  UI.libViewMode = 'graph'; UI.libCat = 'Tất cả'; UI.libSearch = '';
  UI.setGraphZoom(1.7);
  const kgZoomHtml = UI.renderKnowledgeGraph();
  ok(UI.graphZoom === 1.7 && kgZoomHtml.includes('170%') && kgZoomHtml.includes('class="kg-guide"') && kgZoomHtml.includes('data-act="graphZoomIn"'), 'Đồ thị Tri thức SVG hỗ trợ phóng to/thu nhỏ và vòng dẫn hướng đồng tâm');
  UI.setGraphZoom(1);
  // 5. Heatmap weekday/month labels & editorial swatch legend
  const hmHtmlEd = UI.renderRecallHeatmap();
  ok(hmHtmlEd.includes('class="hm-label"') && hmHtmlEd.includes('class="hm-legend"') && hmHtmlEd.includes('T2'), 'Heatmap 91 ngày có nhãn thứ/tháng và chú giải ô màu editorial');
  // 6. Manifesto 3-pillar strip & 4-phase syllabus grouping
  ok(UI.viewManifesto().includes('class="pillars-grid"'), 'Trang Tư tưởng có dải 3 trụ cột editorial');
  const pathPhasesHtml = UI.viewPath();
  ok(pathPhasesHtml.includes('Chặng I') && pathPhasesHtml.includes('Chặng IV') && pathPhasesHtml.includes('class="phase-head"'), 'Lộ trình 14 phân hệ được chia thành 4 chặng trực quan');
  // 7. Proportional type scale & tabular-nums in CSS
  ok(cssSrc3.includes('calc(var(--base-fs)') && cssSrc3.includes('tabular-nums') && cssSrc3.includes('.chip-rail'), 'CSS dùng thang chữ tỷ lệ theo --base-fs, tabular-nums và .chip-rail');

  section('Pha 20 (Prompt 1): Tách 3 tầng chỉ số, 6 Năng lực + Rubric 0–3, Chống đánh giá giả, Migration v2→v3 & Heatmap');
  // 1. Empty state: all 6 competencies at Level 0, no progress bar drawn for Level 0
  STORE.state = STORE.defaults();
  const compEmpty = STORE.evaluateCompetencies();
  ok(compEmpty.competencies.length === 6 && compEmpty.assessedCount === 0 && compEmpty.hasAnyAssessed === false, 'Trạng thái rỗng: 6/6 năng lực ở Mức 0 (Chưa đủ bằng chứng)');
  const compPanelEmpty = UI.renderCompetencyPanel(false);
  ok(compPanelEmpty.includes('Chưa đủ bằng chứng') && !compPanelEmpty.includes('<progress class="prog-bar"'), 'Không vẽ thanh/biểu đồ năng lực khi chưa đủ bằng chứng');

  // 2. Anti-gaming: 14 empty completed lessons + 20 recall clicks + AI chat + j_seed => still 0 competency evidence
  STORE.state = STORE.defaults();
  STORE.state.completed = DATA.LESSON_ORDER.slice();
  STORE.state.recallState = { rc1: { days: 1, streak: 0, reviews: 25, nextReview: 0, ease: 2.0, stability: 1, lapses: 5, lastReview: Date.now() } };
  STORE.state.aiSessions = { 'lab:sc1': [{ role: 'user', text: 'A'.repeat(2000), mode: '', ts: 1 }, { role: 'model', text: 'B'.repeat(2000), mode: 'AI', ts: 2 }] };
  const actGamed = STORE.calcLearningActivity();
  const compGamed = STORE.evaluateCompetencies();
  ok(actGamed.score === actGamed.outcomeScore && actGamed.score > 0 && compGamed.totalEvidences === 0 && compGamed.assessedCount === 0, 'Chống đánh giá giả: hoàn thành 14 bài trống, 25 lượt Recall, chat AI dài và j_seed tạo 0 bằng chứng năng lực');

  // 3. >= 2 independent evidences rule & deduplication by sourceKey
  STORE.state = STORE.defaults();
  STORE.state.labAudits.sc1 = { stance: 'Lập trường A', premises: 'Dữ kiện X', conf: 70, postConf: 55, hidden: 'Giả định H1', steelman: 'Steelman S1', falsifier: 'Phản chứng F1', check: 'Kết luận điều chỉnh 1' };
  STORE.save();
  const comp1 = STORE.evaluateCompetencies();
  const nl2One = comp1.competencies.find(c => c.id === 'c2_fact_infer');
  const nl4One = comp1.competencies.find(c => c.id === 'c4_assumptions');
  ok(nl2One.evidenceCount === 1 && nl2One.level === 0 && nl4One.evidenceCount === 1 && nl4One.level === 0, '1 bằng chứng độc lập vẫn giữ Mức 0 (chưa đủ ngưỡng >= 2)');
  // Re-saving same sc1 must not inflate evidence count
  STORE.state.labAudits.sc1.check = 'Chỉnh sửa lại cùng tình huống sc1';
  STORE.save();
  ok(STORE.evaluateCompetencies().competencies.find(c => c.id === 'c2_fact_infer').evidenceCount === 1, 'Lưu lặp lại cùng 1 tình huống (sourceKey) không cộng dồn số bằng chứng');
  // Adding a 2nd independent scenario upgrades to Level 3
  STORE.state.labAudits.sc2 = { stance: 'Lập trường B', premises: 'Dữ kiện Y', conf: 65, postConf: 50, hidden: 'Giả định H2', steelman: 'Steelman S2', falsifier: 'Phản chứng F2', check: 'Kết luận điều chỉnh 2' };
  STORE.save();
  const comp2 = STORE.evaluateCompetencies();
  ok(comp2.competencies.find(c => c.id === 'c2_fact_infer').level === 3 && comp2.competencies.find(c => c.id === 'c4_assumptions').level === 3 && comp2.competencies.find(c => c.id === 'c3_falsifier').level === 3, 'Đủ >= 2 bằng chứng độc lập mức 3 nâng bậc hợp lệ lên Mức 3 (Thể hiện rõ)');

  // 4. Corrupted/spoofed evidence & prototype keys rejected in STORE.normalize()
  const badNorm = STORE.normalize({
    schemaVersion: 2,
    completed: ['L1', 'L2'],
    challengeProgress: { constructor: { choice: 'invalid' }, ch1: { choice: 'valid_check', note: 'Kiểm tra TĐ1', revealed: true, matched: true, selfVerifiedCounter: true, updatedAt: 100 } },
    competencyEvidence: [
      { id: 'e1', competencyId: 'fake_comp', sourceType: 'lesson', sourceKey: 'x:1', rubricScore: 3 },
      { id: 'e2', competencyId: 'c1_premises', sourceType: 'ai_chat', sourceKey: 'x:2', rubricScore: 3 },
      { id: 'e3', competencyId: 'c1_premises', sourceType: 'lesson', sourceKey: 'x:3', rubricScore: 9 },
      { id: 'e4', competencyId: 'c1_premises', sourceType: 'lesson', sourceKey: 'ext:ok1', rubricScore: 2, summary: 'Hợp lệ', date: '2026-12-09', verifiedBy: 'structural' }
    ]
  });
  ok(badNorm.schemaVersion === STORE.SCHEMA_VERSION && badNorm.completed.join() === 'L1,L2' && !hasOwnKey(badNorm.challengeProgress, 'constructor') && hasOwnKey(badNorm.challengeProgress, 'ch1'), `Migration v2 → v${STORE.SCHEMA_VERSION} bảo toàn dữ liệu v2 và chặn khóa prototype trong challengeProgress`);
  ok(badNorm.competencyEvidence.some(e => e.sourceKey === 'logic:ch1') && !badNorm.competencyEvidence.some(e => e.sourceKey === 'ext:ok1' || e.sourceType === 'ai_chat' || e.competencyId === 'fake_comp' || e.rubricScore > 3), 'STORE.normalize chỉ giữ bằng chứng gắn artifact thật và loại bỏ bằng chứng giả mạo (ext:ok1, ai_chat, ID sai, điểm ngoài 1..3)');

  // 5. Logic Challenge persistence & Journal NL6 calibration (excluding j_seed)
  STORE.state = STORE.defaults();
  UI.setChallengeChoice('ch1', 'valid_check');
  UI.revealChallenge('ch1');
  UI.setChallengeChoice('ch2', 'invalid');
  UI.revealChallenge('ch2');
  const nl1AfterCh = STORE.evaluateCompetencies().competencies.find(c => c.id === 'c1_premises');
  ok(STORE.state.challengeProgress.ch1.matched === true && nl1AfterCh.evidenceCount === 2 && nl1AfterCh.level === 2, 'Thử thách Logic bền hóa vào STORE và ghi nhận NL1 đạt Mức 2 sau 2 tình huống đúng');
  STORE.state.journal.push(
    { id: 'j_r1', date: '2026-12-09', topic: 'T1', before: 'A', beforeConf: 80, evidence: 'Nghiên cứu thực nghiệm mới 1', after: 'A1', afterConf: 60, falsifier: 'F1' },
    { id: 'j_r2', date: '2026-12-09', topic: 'T2', before: 'B', beforeConf: 75, evidence: 'Bằng chứng đối chứng 2', after: 'B1', afterConf: 50, falsifier: 'F2' }
  );
  STORE.save();
  ok(STORE.evaluateCompetencies().competencies.find(c => c.id === 'c6_calibration').level === 2, 'Nhật ký hiệu chỉnh thật (>=2 bản ghi có bằng chứng + điều kiện đổi ý) đạt NL6 Mức 2 (khóa trần C5 v4)');

  // 6. Heatmap weekday alignment (every data-dow="1" cell must be Monday) & 0 inline style in new UI
  const hmAligned = UI.renderRecallHeatmap();
  const monMatches = Array.from(hmAligned.matchAll(/data-dow="1" data-date="(\d{4}-\d{2}-\d{2})"/g));
  const allMonValid = monMatches.length >= 12 && monMatches.every(m => {
    const [yy, mm, dd] = m[1].split('-').map(Number);
    return new Date(yy, mm - 1, dd).getDay() === 1;
  });
  ok(allMonValid, `Heatmap 91 ngày căn đúng thứ thực tế (${monMatches.length} ô T2 đều đúng Thứ 2)`);
  const prompt1Html = UI.renderCompetencyPanel(true) + UI.viewPath() + UI.viewLesson() + UI.viewLogic() + UI.viewLab() + UI.viewJournal();
  ok(!/style=/.test(prompt1Html), 'Toàn bộ giao diện nâng cấp Prompt 1 giữ 0 inline style (strict CSP)');

  section('Pha 21 (Prompt 2B): Liêm chính Học thuật, Metadata Nguồn 7 mức & 8 Trường hợp Kiểm chứng');
  const slKeys = Object.keys(DATA.SOURCE_LEVELS || {});
  ok(slKeys.length === 7 && ['PRIMARY', 'SECONDARY', 'INTERPRETATION', 'PARAPHRASE', 'DISPUTED', 'UNVERIFIED', 'FICTION'].every(k => slKeys.includes(k)), 'DATA.SOURCE_LEVELS đủ chuẩn 7 mức nguồn gốc');
  ok(Object.keys(DATA.BADGES).length === 5, 'Giữ gọn đúng 5 nhãn nhận thức bề mặt DATA.BADGES (không chồng chéo nhãn)');
  const qGoethe = DATA.HERITAGE_QUOTES.find(q => q.id === 'hq_goethe');
  const qJames = DATA.HERITAGE_QUOTES.find(q => q.id === 'hq_james');
  const qDiogenes = DATA.HERITAGE_QUOTES.find(q => q.id === 'hq_diogenes');
  ok(qGoethe && qGoethe.sourceLevel === 'PRIMARY' && qGoethe.paraphraseLevel === 'PARAPHRASE' && qGoethe.origText.includes('Alles Gescheite ist schon gedacht worden') && qGoethe.sourceLabel.includes('1829'), 'Goethe tách bạch nguyên văn Đức 1829 (PRIMARY) và bản mở rộng (PARAPHRASE)');
  ok(qJames && qJames.sourceLevel === 'UNVERIFIED' && qJames.origNote.includes('1906') && qJames.origNote.includes('Oldham'), 'William James ghi đúng bản in sớm nhất 1906 (Zion’s Herald / Oldham) và gắn UNVERIFIED');
  ok(qDiogenes && qDiogenes.sourceLevel === 'UNVERIFIED', 'Diogenes gắn rõ UNVERIFIED (không có nguyên văn Hy Lạp cổ)');
  const manHtml2 = UI.viewManifesto();
  ok(manHtml2.includes('Apology</em> 38a') && manHtml2.includes('Alles Gescheite ist schon gedacht worden') && manHtml2.includes('1906') && manHtml2.includes('UNVERIFIED'), 'Manifesto cập nhật chuẩn xác Socrates 38a, Goethe Đức 1829, James 1906 và Diogenes UNVERIFIED');
  ok(!manHtml2.includes('dán nhãn người khác nhanh hơn') && manHtml2.includes('West, Meserve'), 'Manifesto sửa lỗi suy diễn vượt phạm vi nghiên cứu gốc ở Bias Blind Spot');
  ok(manHtml2.includes('công dân nam giới tự do') && !/style=/.test(manHtml2 + UI.viewHeritage()), 'Paideia đặt đúng bối cảnh polis cổ đại và toàn bộ giao diện giữ 0 inline style');
  ok(DATA.HERITAGE_PROFILES.song_neo.aspects[2].t.includes('Trương Tải') && !DATA.HERITAGE_PROFILES.early_buddhism.aspects[1].t.includes('thực chứng'), 'Tống Nho bổ sung Trương Tải và Phật học không khoa học hóa giáo lý giải thoát');
  ok(DATA.LESSONS.L4.refs.some(r => r.sepUrl === 'https://plato.stanford.edu/entries/socrates/') && DATA.HERITAGE_PROFILES.early_buddhism.refs.some(r => r.sepUrl === 'https://plato.stanford.edu/entries/buddha/'), 'Các liên kết SEP mới (Socrates, Buddha) tồn tại hợp lệ');

  section('Pha 22 (Prompt 3 / v3.8.1): Minh bạch Dữ liệu, Siết CSP connect-src, Ẩn API Key DOM, URL Guard & Subpath PWA');
  // 1. Strict CSP connect-src removes https://* wildcard
  const idxHtml381 = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  ok(!idxHtml381.includes('https://*') && idxHtml381.includes('https://generativelanguage.googleapis.com') && idxHtml381.includes('http://localhost:*'), 'CSP connect-src đã gỡ wildcard https://* và dùng danh sách tên miền chuẩn + localhost');
  ok(idxHtml381.includes(`LOGOS v${PKG_VER}`) && idxHtml381.includes('data-a="privacy"'), `index.html đồng bộ v${PKG_VER} và có lối mở Minh bạch dữ liệu & Bảo mật`);

  // 2. API Key never rendered into HTML DOM value attribute & endpoint allowlist works
  AI_TUTOR.saveConfig('AIzaSecretKeyShouldNotRenderInDom123', 'gemini-2.5-flash', true, 'gemini');
  UI.labTab = 'scenarios'; UI.labMode = 'ai'; UI.labScenarioId = 'sc1';
  const labAiHtml381 = UI.viewLab();
  ok(!labAiHtml381.includes('AIzaSecretKeyShouldNotRenderInDom123') && labAiHtml381.includes('Đã lưu khóa API'), 'API Key không bao giờ xuất hiện trong HTML thuộc tính value="" của DOM');
  ok(AI_TUTOR.isAllowedEndpoint('https://api.openai.com/v1/chat/completions') && AI_TUTOR.isAllowedEndpoint('http://localhost:11434/v1/chat/completions') && !AI_TUTOR.isAllowedEndpoint('https://evil-exfil.example/v1/chat'), 'AI_TUTOR.isAllowedEndpoint nhận diện đúng nhà cung cấp chuẩn + localhost và cảnh báo domain lạ');
  AI_TUTOR.clearConfig();

  // 3. safeExternalUrl blocks javascript:/data:/http: and allows https://
  ok(UI.safeExternalUrl('https://plato.stanford.edu/entries/kant/') === 'https://plato.stanford.edu/entries/kant/', 'safeExternalUrl cho phép https:// hợp lệ');
  const unsafeJsUrl = ['javascript', ':alert(1)'].join('');
  ok(UI.safeExternalUrl(unsafeJsUrl) === '' && UI.safeExternalUrl('data:text/html,<script>alert(1)</script>') === '' && UI.safeExternalUrl('http://insecure.example') === '', 'safeExternalUrl chặn tuyệt đối javascript:, data: và http:');

  // 4. Privacy & Data Transparency modal renders truthful 3 groups (no false "100% riêng tư" claim)
  let capturedModal381 = '';
  const origOpenModal381 = UI.openModal;
  UI.openModal = (h) => { capturedModal381 = h; };
  UI.openBadgesModal('privacy');
  UI.openModal = origOpenModal381;
  ok(capturedModal381.includes('Minh bạch Dữ liệu & Bảo mật') && capturedModal381.includes('sessionStorage') && capturedModal381.includes('tiện ích mở rộng') && !capturedModal381.includes('100% riêng tư'), 'Hộp thoại Minh bạch Dữ liệu nêu đủ 3 nhóm trung thực và không tuyên bố 100% riêng tư giả');
  ok(!/style=/.test(capturedModal381), 'Hộp thoại Minh bạch Dữ liệu giữ 0 inline style');

  // 5. SW subpath, scoped cache, ignoreSearch & release docs exist
  const sw381 = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  ok(sw381.includes(`logos-v${PKG_VER}-static`) && sw381.includes(`logos-v${PKG_VER}-fonts`) && sw381.includes('ignoreSearch: true') && sw381.includes('self.registration'), `sw.js đồng bộ v${PKG_VER}, khoanh vùng scope subpath và hỗ trợ ignoreSearch cho điều hướng`);
  ok(fs.existsSync(path.join(root, 'CHANGELOG.md')) && fs.existsSync(path.join(root, 'docs/audits/PRIVACY_DATA_TRANSPARENCY.md')) && fs.existsSync(path.join(root, 'docs/audits/RELEASE_CHECKLIST.md')), 'Đủ tài liệu phát hành CHANGELOG.md, PRIVACY_DATA_TRANSPARENCY.md và RELEASE_CHECKLIST.md');

  section('Pha 23 (v4.0.0): Máy Kiểm định Phản ví dụ, Brier Score SVG, Toulmin SVG, Chống Lách, API Key Isolation & Pack Builder');
  // 1. LOGIC.verifyCounterexample mathematical accuracy
  const ceGood = LOGIC.verifyCounterexample(['P -> Q', 'Q'], 'P', { P: false, Q: true });
  const ceBad = LOGIC.verifyCounterexample(['P -> Q', 'Q'], 'P', { P: true, Q: true });
  ok(ceGood.ok && ceGood.isCounterexample === true && ceBad.ok && ceBad.isCounterexample === false, 'LOGIC.verifyCounterexample xác nhận đúng phản ví dụ và loại bỏ phép gán sai');

  // 2. Challenge diagnosis locked after reveal + Engine-verified NL3 counterexample
  STORE.state = STORE.defaults();
  UI.challengeState = {};
  UI.setChallengeChoice('ch2', 'valid_check');
  UI.revealChallenge('ch2');
  ok(STORE.state.challengeProgress.ch2.revealed === true && STORE.state.challengeProgress.ch2.matched === false, 'Chẩn đoán sai ban đầu được ghi nhận trung thực');
  UI.setChallengeChoice('ch2', 'invalid');
  ok(STORE.state.challengeProgress.ch2.choice === 'valid_check' && STORE.state.challengeProgress.ch2.matched === false, 'Khóa chẩn đoán sau khi đã mở lời giải — chống sửa đáp án nâng bậc NL1');
  // Hồi quy: STORE.reset() phải mở khóa sạch trạng thái thử thách cũ (không rò từ UI.challengeState)
  STORE.reset();
  ok(UI.getChallengeProgress('ch2').revealed === false && UI.getChallengeProgress('ch2').choice === '', 'Sau STORE.reset(), getChallengeProgress không đọc lại trạng thái khóa cũ từ UI.challengeState');
  UI.setChallengeChoice('ch2', 'valid_check');
  UI.revealChallenge('ch2');
  UI.toggleCounterVar('ch2', 'P', false);
  UI.toggleCounterVar('ch2', 'Q', true);
  UI.verifyCounterexample('ch2');
  ok(STORE.state.challengeProgress.ch2.engineVerifiedCounter === true, 'Máy Logic xác nhận phản ví dụ ch2 và lưu engineVerifiedCounter = true');
  UI.toggleCounterVar('ch3', 'P', true);
  UI.toggleCounterVar('ch3', 'Q', true);
  UI.verifyCounterexample('ch3');
  const nl3Eng = STORE.evaluateCompetencies().competencies.find(c => c.id === 'c3_falsifier');
  ok(nl3Eng.engineCount === 2 && nl3Eng.level === 3, '2 phản ví dụ được Máy Logic xác nhận nâng NL3 lên Mức 3 (verifiedBy: engine)');

  // 3. Anti-gaming duplicate submit & j_seed exclusion from KPIs
  STORE.state = STORE.defaults();
  ok(UI.viewManifesto().includes('Nhật ký tư duy: <strong>0</strong>') && UI.renderCalibrationSummary().includes('0 bản ghi của bạn'), 'Bản ghi mẫu j_seed bị loại khỏi cả pulse-bar Manifesto lẫn thống kê Xu hướng hiệu chỉnh');
  STORE.state.journal.push(
    { id: 'j_dup1', date: '2026-12-09', topic: 'Cùng chủ đề', before: 'A', beforeConf: 80, evidence: 'Dữ kiện thật 1', after: 'B', afterConf: 50, falsifier: 'F' },
    { id: 'j_dup2', date: '2026-12-09', topic: 'Cùng chủ đề', before: 'A', beforeConf: 80, evidence: 'Dữ kiện thật 1', after: 'B', afterConf: 50, falsifier: 'F' }
  );
  STORE.save();
  ok(STORE.evaluateCompetencies().competencies.find(c => c.id === 'c6_calibration').evidenceCount === 1, 'Gửi trùng cùng nội dung Nhật ký không tạo thành 2 bằng chứng độc lập');

  // 4. AI_TUTOR pre-flight CSP_BLOCKED check & cross-host key isolation
  AI_TUTOR.saveConfig('AIzaCloudSecret', 'gemini-2.5-flash', true, 'gemini');
  AI_TUTOR.saveConfig('sk-bad', 'gpt-4o-mini', true, 'openai_compat', 'https://evil-unlisted.example/v1/chat/completions');
  let fetchCalledBlocked = 0;
  const prevFetch23 = ctx.fetch;
  ctx.fetch = async () => { fetchCalledBlocked++; throw new Error('Should not fetch'); };
  const cspRes = await AI_TUTOR.callProvider('sys', [{ role: 'user', text: 'hi' }]);
  ctx.fetch = prevFetch23;
  ok(!cspRes.ok && cspRes.reason === 'CSP_BLOCKED' && fetchCalledBlocked === 0, 'AI_TUTOR chặn ngay endpoint ngoài CSP bằng CSP_BLOCKED mà không lãng phí retry');
  AI_TUTOR.saveConfig('sk-openai-secret', 'gpt-4o-mini', true, 'openai_compat', 'https://api.openai.com/v1/chat/completions');
  const prevGetEl23 = fakeDoc.getElementById;
  const mockInputs23 = {
    'ai-provider-input': { value: 'openai_compat' },
    'ai-endpoint-input': { value: 'https://api.groq.com/openai/v1/chat/completions' },
    'ai-model-input': { value: 'llama-3.3-70b-versatile' },
    'ai-key-input': { value: '' },
    'ai-clear-key': { checked: false },
    'ai-session-only': { checked: true },
    'ai-thinking-input': { value: 'medium' }
  };
  fakeDoc.getElementById = (id) => mockInputs23[id] || null;
  UI.saveAiConfig();
  fakeDoc.getElementById = prevGetEl23;
  ok(AI_TUTOR.getApiKey() === '', 'Đổi máy chủ đích (OpenAI → Groq) trong openai_compat tự xóa khóa cũ chống rò rỉ');
  AI_TUTOR.clearConfig();

  // 5. Quantitative Calibration Lab (15 questions), Brier Score & Engine-verified NL6
  ok(Array.isArray(DATA.CALIBRATION_QUESTIONS) && DATA.CALIBRATION_QUESTIONS.length >= 15, 'Bộ câu hỏi Hiệu chỉnh Định lượng có tối thiểu 15 câu đã kiểm chứng');
  STORE.state = STORE.defaults();
  UI.setCalConf(80);
  DATA.CALIBRATION_QUESTIONS.slice(0, 10).forEach(q => UI.submitCalAnswer(q.id, q.answer));
  const calSt = STORE.calcCalibrationStats(STORE.state);
  const nl6Cal = STORE.evaluateCompetencies().competencies.find(c => c.id === 'c6_calibration');
  ok(calSt.answeredCount === 10 && calSt.brierScore === 0.04 && nl6Cal.machinePracticeCount === 2 && nl6Cal.engineCount === 0 && nl6Cal.level === 2, 'Hiệu chỉnh định lượng tính đúng Brier Score (0.040), gắn 2 đợt machine_checked_practice và khóa trần NL6 Mức 2 (D-8/C5)');
  UI.labTab = 'calibration';
  const calHtml = UI.viewLab();
  UI.labTab = 'custom';
  const toulminHtml = UI.viewLab();
  ok(calHtml.includes('class="cal-svg"') && toulminHtml.includes('class="toulmin-svg"') && !/style=/.test(calHtml + toulminHtml), 'Biểu đồ Calibration Curve SVG và Sơ đồ Toulmin SVG render sạch 0 inline style');

  // 6. renderSafeMd fenced code & blockquote + 100% sourceLevel coverage + schema v3->v4 migration
  const md4 = UI.renderSafeMd('> Trích dẫn\n```\nP -> Q <script>x</script>\n```');
  ok(md4.includes('<blockquote class="md-quote">') && md4.includes('<pre class="md-pre"><code>') && !md4.includes('<script>'), 'renderSafeMd hỗ trợ blockquote và khối mã ``` an toàn XSS');
  const allLessonRefsTagged = Object.values(DATA.LESSONS).every(l => Array.isArray(l.refs) && l.refs.every(r => hasOwnKey(DATA.SOURCE_LEVELS, r.sourceLevel)));
  const allHerRefsTagged = Object.values(DATA.HERITAGE_PROFILES).every(p => Array.isArray(p.refs) && p.refs.every(r => hasOwnKey(DATA.SOURCE_LEVELS, r.sourceLevel)));
  ok(allLessonRefsTagged && allHerRefsTagged, '100% tài liệu tham khảo ở 14 bài học và 10 hồ sơ Di sản đều có sourceLevel chuẩn');
  const migV3to4 = STORE.migrate({ schemaVersion: 3, completed: ['L1'] });
  ok(migV3to4.schemaVersion === 4 && migV3to4.calibrationAnswers && typeof migV3to4.calibrationAnswers === 'object', 'Migration v3 → v4 nâng cấp an toàn không phá hủy');

  console.log(`\n${pass} đạt, ${fail} lỗi`);
  process.exit(fail ? 1 : 0);
})();
