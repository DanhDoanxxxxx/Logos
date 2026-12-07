'use strict';
/* Chạy: node tests/run-tests.js  (không cần cài thêm gói nào) */
const fs = require('fs'), path = require('path'), vm = require('vm'), nodeCrypto = require('crypto');
const root = path.join(__dirname, '..');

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
  atob: b64 => Buffer.from(b64, 'base64').toString('binary'),
  crypto: nodeCrypto.webcrypto,
  fetch: null
};
vm.createContext(ctx);

const files = [
  'data/core', 'data/lessons', 'data/heritage', 'data/logic-lab', 'data/library-recall',
  'core/store', 'core/logic-engine', 'core/ai-tutor',
  'ui/shell', 'ui/views-learn', 'ui/view-heritage', 'ui/view-logic', 'ui/view-lab', 'ui/views-review'
].map(f => fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8'));
vm.runInContext(
  files.join('\n;\n') + '\n;this.DATA=DATA;this.LOGIC=LOGIC;this.STORE=STORE;this.AI_TUTOR=AI_TUTOR;this.UI=UI;this.hasOwnKey=hasOwnKey;',
  ctx
);
const { DATA, LOGIC, STORE, AI_TUTOR, UI, hasOwnKey } = ctx;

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

  const a11yFiles = ['index.html', 'js/ui/shell.js', 'js/ui/views-learn.js', 'js/ui/view-heritage.js', 'js/ui/view-logic.js', 'js/ui/view-lab.js', 'js/ui/views-review.js'];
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
  const uiAll = ['index.html', 'js/ui/shell.js', 'js/ui/views-learn.js', 'js/ui/view-heritage.js', 'js/ui/view-logic.js', 'js/ui/view-lab.js', 'js/ui/views-review.js'];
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

  // Schema v2 migration
  const mig = STORE.normalize({ view: 'path', completed: ['L1'] });
  ok(mig.schemaVersion === 2 && Array.isArray(mig.contentPacks), 'Tự động nâng cấp dữ liệu cũ lên schemaVersion 2');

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
  ok(dashHtml.includes('Đầu ra:'), 'Bảng tiến độ hiển thị chỉ số Đánh giá Đầu ra');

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
  ok(swSrc2.includes("'logos-v3.6.0-static'") && swSrc2.includes('fetch(req).then'), 'Service Worker dùng network-first, cache v3.6.0');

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

  section('Pha 13 (P3): Đồng bộ phiên bản v3.6.0 & biểu tượng PNG cho PWA');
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
  ok(idxHtml2.includes('apple-touch-icon') && idxHtml2.includes('LOGOS v3.6.0'), 'index.html có apple-touch-icon và đồng bộ phiên bản v3.6.0');
  ok(swSrc2.includes("'./assets/icon-192.png'") && swSrc2.includes("'./assets/icon-512.png'"), 'sw.js cache sẵn cả 2 icon PNG');
  const storeSrc3 = fs.readFileSync(path.join(root, 'js/core/store.js'), 'utf8');
  const vrSrc3 = fs.readFileSync(path.join(root, 'js/ui/views-review.js'), 'utf8');
  const e2eSrc3 = fs.readFileSync(path.join(root, 'tests/e2e-browser.spec.mjs'), 'utf8');
  const rmSrc3 = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  const cssSrc3 = fs.readFileSync(path.join(root, 'css/styles.css'), 'utf8');
  ok(!storeSrc3.includes('logos-v3.2-') && storeSrc3.includes('logos-v3.6.0-backup-'), 'store.js đồng bộ tên tệp sao lưu v3.6.0');
  ok(!vrSrc3.includes('logos-v3.2-') && !vrSrc3.includes('v3.5.1') && vrSrc3.includes('logos-v3.6.0-encrypted-') && vrSrc3.includes('LOGOS v3.6.0'), 'views-review.js đồng bộ tên tệp mã hóa & thông báo lỗi v3.6.0');
  ok(!e2eSrc3.includes('LOGOS v3.2') && e2eSrc3.includes('logos-v3.6.0-static'), 'e2e-browser.spec.mjs đồng bộ phiên bản v3.6.0');
  ok(rmSrc3.includes('# LOGOS v3.6.0') && !rmSrc3.includes('734 phép kiểm'), 'README.md đồng bộ tiêu đề v3.6.0');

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
  ok(swSrc2.includes('logos-v3.6.0-fonts') && swSrc2.includes('fonts.googleapis.com') && swSrc2.includes('fonts.gstatic.com') && swSrc2.includes('api.openai.com'), 'sw.js cache Google Fonts (Stale-While-Revalidate) và bỏ qua mọi API AI');
  ok(idxHtml2.includes("worker-src 'self'") && idxHtml2.includes("manifest-src 'self'"), 'index.html bổ sung chỉ thị CSP worker-src và manifest-src');

  // 10. Heritage inline markdown renders cleanly (no raw *italic* markers) & Mobile header nowrap
  UI.heritageTab = 'aspects'; UI.profileCompareMode = false; UI.profileId = 'han_feizi';
  const hfHtml = UI.viewHeritage();
  ok(hfHtml.includes('<em>Pháp trị chuyên chế</em>') && !hfHtml.includes('*Pháp trị chuyên chế*'), 'Di sản render đúng chữ nghiêng <em> thay vì lộ dấu * thô');
  ok(cssSrc3.includes('white-space: nowrap') && cssSrc3.includes('.hide-xs'), 'CSS bảo đảm thanh tiêu đề mobile không gãy dòng hay cắt nút');
  ok(cssSrc3.includes('prefers-reduced-motion: reduce') && cssSrc3.includes('scroll-behavior: auto !important'), 'CSS có đầy đủ khối prefers-reduced-motion tắt chuyển động & scroll-behavior');

  console.log(`\n${pass} đạt, ${fail} lỗi`);
  process.exit(fail ? 1 : 0);
})();
