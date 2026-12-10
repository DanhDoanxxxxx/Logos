# CHANGELOG — LOGOS

Mọi thay đổi đáng chú ý của dự án LOGOS được ghi nhận theo thứ tự phiên bản giảm dần.

## [4.0.0] — 2026-12-09 (Vá toàn diện P0 + Nâng cấp Kiến trúc, UX/A11y & Kiểm định Năng lực Bằng Máy)

### Kiểm định Năng lực Bằng Máy & Công cụ Tương tác Mới (`schemaVersion: 3 → 4`)
- **Máy Kiểm định Phản ví dụ Tương tác (`js/core/logic-engine.js`, `js/data/logic-lab.js`, `js/ui/view-logic.js`):** Bổ sung `LOGIC.verifyCounterexample()` cho phép người học trực tiếp gán chân trị Đúng/Sai cho các mệnh đề (`P, Q`) trong Thử thách Logic để máy kiểm định toán học 100% và ghi nhận bằng chứng `verifiedBy: 'engine'` cho **NL3**.
- **Tab E. Hiệu chỉnh Định lượng & Đường cong Brier Score (`js/data/logic-lab.js`, `js/core/store.js`, `js/ui/view-lab.js`):** Bổ sung 15 câu hỏi đã kiểm chứng (`DATA.CALIBRATION_QUESTIONS`), bộ tính `STORE.calcCalibrationStats()` (Brier Score, chênh lệch quá tự tin, các nhóm tin cậy 50%–99%), biểu đồ **Calibration Curve SVG** (0 inline style) và bằng chứng máy cho **NL6** sau mỗi đợt 5 câu.
- **Sơ đồ Lập luận Toulmin SVG (`js/ui/view-lab.js`):** Trực quan hóa 5 mắt xích `Grounds → Warrant → Claim ← Rebuttal / Falsifier` ngay trong Tab Vấn đề Cá nhân.
- **Trình dựng Gói Nội dung Không cần viết JSON (`js/ui/views-review.js`):** Thêm modal **+ Dựng gói mới** cho phép tạo, cài trực tiếp hoặc xuất `.json` gói khái niệm & thẻ Active Recall.

### Bản vá Bảo mật, Chống lách Đánh giá & Ổn định CI (từ Kiểm toán Độc lập v3.8.1)
- **Vá 7 assertion bản cũ trong `tests/run-tests.js`:** Đọc phiên bản động từ `package.json` (`PKG_VER`), bổ sung Pha 23, Nhóm 15 (`browser-tests.html`) và kịch bản E2E v4.0.0 (`e2e-browser.spec.mjs`).
- **Chống rò khóa API chéo nhà cung cấp (`js/ui/view-lab.js`, `js/core/ai-tutor.js`):** Tự xóa khóa cũ nếu đổi provider mà không nhập khóa mới; thêm checkbox xóa riêng khóa API cho Ollama cục bộ; chặn sớm endpoint ngoài CSP bằng `CSP_BLOCKED` ngay đầu `callProvider()` (0 retry thừa); cô lập stream preview theo `labLoadingScenarioId`; tách phiên AI Vấn đề cá nhân theo mã hồ sơ (`custom:<id>`); gửi kèm `draft.rebuttal` cho AI; sắp xếp preset Gemini ưu tiên model GA (`gemini-2.5-flash` / `2.5-pro`).
- **Bịt lỗ hổng Đánh giá Năng lực, Migration & PWA Subpath (`js/core/store.js`, `js/core/ai-tutor.js`, `sw.js`, `js/ui/view-logic.js`, `js/ui/views-learn.js`, `js/ui/views-review.js`, `js/ui/view-heritage.js`, `js/ui/shell.js`):** Khóa chẩn đoán Thử thách Logic sau khi mở đáp án; chống cộng dồn bằng chứng khi bấm lưu trùng bằng `contentHash` & `originKey`; chặn hoàn toàn bằng chứng giả mạo không gắn artifact thật khi import JSON; khoanh vùng xóa cache theo tiền tố `logos-` trong `sw.js` (an toàn trên cùng origin GitHub Pages); khớp chặt `isLocalEndpoint()` với CSP `http://localhost:*`; cảnh báo forward-compat khi nhập schema mới hơn; bảo vệ `MIGRATIONS[1]` trước `null` và `rateRecallCard()` trước `grade` lạ; hiển thị lại nhãn `[PRIMARY]` cho trích dẫn Francis Bacon và danh sách bằng chứng truy vết trong thẻ 6 Năng lực; loại `j_seed` khỏi `pulse-bar` Manifesto và thống kê *Xu hướng hiệu chỉnh*.

### Hiệu năng, A11y & Hoàn thiện Học thuật 100%
- Thêm `defer` cho 15 `<script>` trong `index.html`, cache chỉ mục Tìm kiếm toàn cục (`getSearchIndex()`), tối ưu `STORE.save({ light: true })` loại bỏ lần tính kép `evaluateCompetencies()` dư thừa, và bảo vệ `hydrateFromIDB()` không ghi đè thao tác sớm của người dùng.
- Cập nhật DOM cục bộ giữ nguyên tiêu điểm bàn phím cho checkbox Rubric bài học (`#ls-rb-badge`), Thử thách (`#ch-ev-status`) và chọn nút/zoom Đồ thị SVG; hỗ trợ `UI.render({ preserveFocus: true })` và giữ trạng thái `<details data-acc-id="...">`; chuyển màu nút Đồ thị SVG sang CSS tokens `--kg-c0..10` đạt tương phản cao trong Dark Mode (`>= 5.5:1`) kèm vùng chạm `kg-hit`; bổ sung `<label for>` hiển thị ở Lab/Nhật ký và `aria-pressed` cho nhóm `.seg`.
- Hoàn thiện 100% metadata `sourceLevel` cho toàn bộ 61 tài liệu trong 14 bài học + 28 tài liệu/trích dẫn Di sản + `FICTION` cho 14 case study giả định; mở rộng `STORE.exportMarkdown()` lên 12 mục; nâng cấp `renderSafeMd()` hỗ trợ khối mã ` ``` ` và trích dẫn `>` an toàn XSS; dọn lớp CSS/trường `NAV.icon` thừa và nâng cấp `types/logos.d.ts` (`LogosUI`).

## [3.8.1] — 2026-12-09 (Hoàn thiện Quy trình 4 Prompt: Sư phạm, Liêm chính Học thuật, Bảo mật & Minh bạch)

### Sư phạm & Đánh giá Học tập (Prompt 1 · `schemaVersion: 2 → 3`)
- Tách minh bạch **3 tầng chỉ số**: (1) **Chỉ số hoạt động học tập (`/100`)** thay nhãn cũ `"Đầu ra /100"` (giữ hàm tương thích ngược `STORE.calcLearningActivity()` / `outcomeScore` kèm chú thích rõ không phải điểm thành thạo); (2) **Tiến độ học tập** (bài xong / đang học / thẻ đến hạn); (3) **6 Năng lực Được Chứng Minh** (NL1–NL6) với **Rubric 4 mức (0–3)** gắn trực tiếp vào Bài học Tab 5, Xưởng Logic, Phòng Thí nghiệm và Nhật ký hiệu chỉnh.
- Áp dụng quy tắc **chống đánh giá giả**: yêu cầu tối thiểu `>= 2` bằng chứng độc lập (trùng `sourceKey` không cộng dồn); không tính thời gian xem, bấm hoàn thành bài trống, độ dài chữ, số lượt Recall, số lượt chat AI hay bản mẫu `j_seed`; không vẽ thanh/biểu đồ năng lực khi chưa đủ bằng chứng; công khai giới hạn AI theo Rubric.
- Bổ sung `STORE.MIGRATIONS[2]` nâng cấp không phá hủy `v2 → v3` (chuỗi đầy đủ `v0 → v1 → v2 → v3`).
- Bền hóa tiến độ 12 **Thử thách Logic** vào `STORE.state.challengeProgress` (sửa lỗi mất tiến độ khi tải lại trang) và sửa lỗi lệch nhãn thứ `T2/T4/T6` của **Heatmap 91 ngày** (`d.getDay()`).

### Liêm chính Học thuật & Metadata Nguồn 7 Mức (Prompt 2A → 2B)
- Giữ gọn bộ **5 nhãn nhận thức bề mặt** (`DATA.BADGES`) và bổ sung chuẩn **7 mức nguồn gốc tư liệu** (`DATA.SOURCE_LEVELS`: `PRIMARY`, `SECONDARY`, `INTERPRETATION`, `PARAPHRASE`, `DISPUTED`, `UNVERIFIED`, `FICTION`) trong dữ liệu & chú thích kiểm chứng `<details>`.
- Chuẩn hóa đủ 8 trường hợp trọng tâm:
  - **William James:** cập nhật mốc in sớm nhất *Zion’s Herald* (7/11/1906, dẫn lại lời W. F. Oldham năm 1904), gắn `UNVERIFIED` cho việc gán tên James.
  - **Diogenes:** gắn rõ `UNVERIFIED` (không có nguyên văn Hy Lạp cổ trong Diogenes Laërtius hay tư liệu cổ đại).
  - **Goethe:** tách bạch nguyên văn Đức công bố năm **1829** (*Wilhelm Meisters Wanderjahre*, `PRIMARY`), bản dịch sát nghĩa và bản diễn giải mở rộng tiếng Anh (`PARAPHRASE`).
  - **Paideia:** đặt đúng bối cảnh thành bang *polis* Hy Lạp cổ đại (công dân nam giới tự do, loại trừ phụ nữ/nô lệ/ngoại kiều; không đồng nhất với giáo dục khai phóng bình đẳng hiện đại).
  - **Socrates & Plato:** ghi rõ *Apology 38a*, tách Socrates lịch sử (không viết sách), nhân vật Socrates trong đối thoại sớm Plato và học thuyết riêng của Plato (*Republic*); thêm SEP `socrates`.
  - **Nho học & Tống Nho:** bổ sung **Trương Tải (Zhang Zai)** vào *Khí chất chi tính*, tinh chỉnh sắc thái lịch sử Trình Di/Chu Hi vs thể chế hóa Minh–Thanh, chuẩn hóa trích dẫn chương Alexander Woodside (1998) cho Lê Quý Đôn.
  - **Phật học:** bỏ diễn đạt khoa học hóa giáo lý giải thoát (*"chẩn đoán thực chứng"*, *"thực nghiệm nội quán"*), tách rõ kinh điển sơ kỳ *Nikāya* (giải thoát), *Abhidhamma*, *Theravāda/Mahāyāna* và tâm lý học lâm sàng hiện đại; thêm 2 link SEP đã xác minh (`buddha`, `abhidharma`).
  - **Bias Blind Spot:** sửa câu suy diễn vượt phạm vi nghiên cứu gốc West, Meserve & Stanovich (2012) ở Manifesto.

### Bảo mật, Minh bạch Dữ liệu, Subpath GitHub Pages & Phát hành (Prompt 3)
- Thêm hộp thoại **Minh bạch Dữ liệu & Bảo mật** (tab thứ 3 trong modal Quy ước + nút mở nhanh tại thanh bên, Tab Sao lưu và Cấu hình AI) và tài liệu `docs/audits/PRIVACY_DATA_TRANSPARENCY.md`.
- **Siết CSP `connect-src` (`index.html`):** gỡ bỏ hoàn toàn wildcard `https://*`, thay bằng danh sách tên miền nhà cung cấp AI chuẩn + Google Fonts + `localhost/127.0.0.1`; bổ sung `AI_TUTOR.isAllowedEndpoint()` và cảnh báo khi nhập endpoint ngoài danh sách.
- **Không render raw API key vào DOM HTML** (`#ai-key-input` luôn để `value=""`, giữ khóa cũ nếu không nhập mới); bổ sung `UI.safeExternalUrl()` chặn `javascript:`/`data:`/`http:`; bổ sung tùy chọn xóa kèm khóa API AI khi Đặt lại dữ liệu.
- **PWA & GitHub Pages Subpath (`sw.js`, `views-review.js`):** nâng cache lên `logos-v3.8.1-static` / `logos-v3.8.1-fonts`, khoanh vùng `caches.open(CACHE_NAME)` theo `self.registration.scope`, hỗ trợ `{ ignoreSearch: true }` cho điều hướng HTML, loại trừ `/tests/` và `/sw.js` khỏi cache động, và thêm thông báo cập nhật qua `controllerchange` bảo toàn dữ liệu người dùng.
- Mở rộng cổng kiểm định `scripts/verify-release.mjs` (kiểm tra 0 `https://*`, quét cả `js/data/`, `style='`, `setAttribute('style')`, `cssText` và tồn tại tài liệu phát hành), cập nhật `README.md`, tạo `CHANGELOG.md` và `docs/audits/RELEASE_CHECKLIST.md`.

## [3.8.0] — 2026-12-08
- Nâng cấp đồ họa Editorial: thang chữ tỷ lệ theo `--base-fs`, bảng màu lưu trữ WCAG AA `>= 4.5:1`, biểu tượng thương hiệu `Λ` vector maskable, bộ icon SVG nét đều `UI.icon()`.
- Nâng cấp 4 biểu đồ SVG: Bản đồ khái niệm (zoom + vòng đồng tâm), Bayes 100 chấm tần suất tự nhiên (Waffle), Venn gạch chéo vùng rỗng, Heatmap 91 ngày với nhãn thứ/tháng và chú giải.
- Thêm dải 3 trụ cột Manifesto, chia Lộ trình 14 phân hệ thành 4 chặng và `.chip-rail` cuộn ngang gọn trên di động.

## [3.7.1] — 2026-12-08
- Hỗ trợ tiêu đề `#`–`####` và bảo vệ `<code>` trong `renderSafeMd()`, bổ sung Thinking Level `xhigh` & dòng Gemini 3/4, timeout thích ứng 45s, nhận diện `finishReason`, lọc fallback ngoại tuyến `sanitizeHistoryForApi()`, thanh hiệu chỉnh sau đối thoại AI, trạng thái rỗng theo chủ đề trong Active Recall, trần 20 gói nội dung, bỏ BOM Anki TSV, tên tập S/M/P trong Venn SVG.

## [3.7.0] — 2026-12-08
- Vá race condition deep link + `hydrateFromIDB()`, hàng đợi ghi tuần tự IndexedDB, hủy yêu cầu AI an toàn.
- Gỡ bỏ hoàn toàn `'unsafe-inline'` khỏi CSP `style-src` (0 inline `style=`, 0 `.style.`), chuẩn WCAG 2.1 AA, cache bố cục Đồ thị SVG `O(1)`, giới hạn import 5 MB, FSRS-lite `stability`/`lapses`.
- Kiến trúc một chiều qua Event Bus `js/core/events.js`, pipeline `STORE.migrate()` (v0 → v2), `types/logos.d.ts`, ESLint 9, `scripts/verify-release.mjs`, GitHub Actions CI.

## [3.6.0] — 2026-12-07
- Mở rộng thang trượt Bayes (`0.1%–80%`), hỗ trợ Gemini 4 & `thinking_level`, Stale-While-Revalidate Google Fonts trong `sw.js`, nhận diện tương đương logic `≡` & chấm tồn tại `∃` Venn, bộ lọc Lab/Recall, `tests/browser-tests.html`.

## [3.5.0 – 3.5.2] — 2026-12-06
- Mở rộng Di sản Tư tưởng từ 6 lên 10 hồ sơ (thêm Lão–Trang, Mặc Tử, Ibn al-Haytham, Lê Quý Đôn); khử chồng lấn Đồ thị SVG; bổ sung `sc29`, `sc30` (tổng 30 tình huống Lab).

## [3.2.0 – 3.4.0] — 2026-12-05
- Mở rộng lên 14 bài học (`L1–L14`), 90+ khái niệm, 84+ thẻ ôn tập; rà soát độ chính xác nội dung học thuật; mã hóa sao lưu AES-GCM v4 (PBKDF2 600.000 vòng + AAD), chặn prototype pollution, Playwright E2E.
