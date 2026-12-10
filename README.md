# LOGOS v4.0.0 — Kiểm định Năng lực Bằng Máy, Brier Score SVG, Sơ đồ Toulmin & Kiến trúc Tối ưu

Phiên bản nâng cấp toàn diện **v4.0.0** (`schemaVersion: 4`, tương thích ngược **100% dữ liệu cũ `logos_v12_state` v0/v1/v2/v3 → v4**), giữ nguyên triết lý **Zero-build Local-first PWA** (chạy trực tiếp bằng cách nhấp đúp mở `index.html` hoặc trên GitHub Pages subpath `https://<username>.github.io/<repo>/`).

> **Minh bạch chi phí & ngoại tuyến:** LOGOS hoàn toàn miễn phí và chạy ngoại tuyến đầy đủ với 14 bài học, Xưởng Logic (gồm Máy kiểm định Phản ví dụ tự động), Thinking Lab (30 tình huống, Sơ đồ Toulmin SVG, Bayes 100 chấm, Pre-mortem, Hiệu chỉnh Brier Score 15 câu), Di sản Tư tưởng, Thư viện 94 khái niệm và 88 thẻ Active Recall. Nếu bạn chủ động bật **Gia sư AI bên thứ ba**, chi phí, hạn mức và chính sách xử lý dữ liệu phụ thuộc vào nhà cung cấp API đó; bạn cũng có thể dùng **Ollama chạy cục bộ** (`localhost`) mà không gửi dữ liệu lên Internet.
>
> **Lưu ý khi mở bằng `file://`:** ứng dụng chạy bình thường, nhưng **Service Worker/PWA ngoại tuyến không hoạt động** và Web Crypto (mã hóa sao lưu AES-GCM) có thể bị trình duyệt tắt. Để dùng đủ PWA + Web Crypto, hãy phục vụ qua `http://localhost` hoặc HTTPS.

Xem lịch sử thay đổi đầy đủ tại [CHANGELOG.md](CHANGELOG.md) và các báo cáo kiểm toán chi tiết trong thư mục [`docs/audits/`](docs/audits/).

## Thay đổi nổi bật trong v4.0.0 (Vá P0 + Nâng cấp Kiến trúc & Công cụ Kiểm định Bằng Máy)
- **Đánh giá Năng lực Khách quan Bằng Máy (`verifiedBy: 'engine'` · `schemaVersion: 3 → 4`):**
  - **Máy Kiểm định Phản ví dụ Tương tác (`js/core/logic-engine.js`, `js/ui/view-logic.js`):** Trong Xưởng Logic → Thử thách, người học trực tiếp gán chân trị Đúng/Sai cho các mệnh đề (`P, Q`) và chạy `LOGIC.verifyCounterexample()` kiểm định toán học 100%, tự động ghi nhận bằng chứng **NL3 (Mức 3, `verifiedBy: 'engine'`)** khi dựng đúng phản ví dụ.
  - **Phòng luyện Hiệu chỉnh Định lượng & Brier Score (`js/data/logic-lab.js`, `js/ui/view-lab.js`, `js/core/store.js`):** Thêm Tab **E. Hiệu chỉnh (Brier)** với 15 câu hỏi đã kiểm chứng, tính **Brier Score**, **Chênh lệch Quá tự tin (Overconfidence Gap)**, vẽ **Đường cong Calibration Curve SVG** (0 inline style) và ghi nhận bằng chứng máy cho **NL6** sau mỗi đợt 5 câu.
  - **Sơ đồ Lập luận Toulmin SVG & Trình dựng Gói Nội dung Không cần JSON (`js/ui/view-lab.js`, `js/ui/views-review.js`):** Vẽ trực quan 5 mắt xích `Grounds → Warrant → Claim ← Rebuttal / Falsifier` bằng SVG trong Tab Vấn đề Cá nhân, và thêm hộp thoại **+ Dựng gói mới** để tạo/cài/tải gói khái niệm & thẻ ôn tập không cần viết JSON tay.
- **Vá triệt để các lỗi P0 & Chống lách từ Kiểm toán Độc lập:**
  - **CI & Kiểm thử:** Đọc động phiên bản từ `package.json` trong `tests/run-tests.js` (vá 7 assertion cũ cứng `3.8.0`), bổ sung Pha 23, Nhóm 15 và kịch bản E2E v4.0.0.
  - **Bảo mật API Key & CSP AI:** Ngăn rò khóa API cũ sang provider khác khi đổi nhà cung cấp/sang Ollama cục bộ (`view-lab.js`), thêm checkbox xóa riêng khóa API, và kiểm tra `isAllowedEndpoint()` ngay đầu `AI_TUTOR.callProvider()` trả `CSP_BLOCKED` tức thì (0 retry thừa). Cô lập stream preview theo từng tình huống Lab, tách phiên AI theo từng hồ sơ cá nhân và gửi kèm `draft.rebuttal`.
  - **Liêm chính Đánh giá & KPI:** Khóa chẩn đoán ban đầu sau khi đã mở đáp án Thử thách Logic; chống bấm lưu trùng bằng dấu vân tay nội dung (`contentHash`) & `originKey`; lưu ngày thực `updatedAt` cho `labAudits`; loại hoàn toàn bản mẫu `j_seed` khỏi `pulse-bar` trang chủ và thống kê *Xu hướng hiệu chỉnh*.
- **Hiệu năng, A11y & Độ phủ Học thuật 100%:**
  - Dùng `defer` cho 15 `<script>` trong `index.html`, cache chỉ mục tìm kiếm toàn cục (`getSearchIndex()`), tối ưu `STORE.save({ light: true })` bỏ lượt quét kép dư thừa.
  - Bảo toàn tiêu điểm bàn phím (Focus retention) khi tick Rubric bài học/Thử thách và giữ nguyên `<details data-acc-id="...">` đang mở khi re-render.
  - Gắn `sourceLevel` cho **100% tài liệu tham khảo** (61/61 ở 14 bài học + 28/28 ở Di sản, thêm `FICTION` cho 14 case study giả định), nâng cấp `STORE.exportMarkdown()` xuất đủ 12 mục (gồm 6 Năng lực, Thử thách Logic, Lab Audits và Brier Score), hỗ trợ khối mã ` ``` ` và trích dẫn `>` an toàn XSS trong `renderSafeMd()`.

## Thay đổi trong v3.8.1 (Hoàn thiện Sư phạm, Liêm chính Học thuật, Bảo mật & Minh bạch)
- **Tách 3 Tầng Đánh giá Học tập & 6 Năng lực (`js/data/core.js`, `js/core/store.js`, `js/ui/shell.js`, `js/ui/views-learn.js`, `js/ui/view-logic.js`, `js/ui/view-lab.js`, `js/ui/views-review.js`):**
  - Tách rạch ròi **Tầng 1 — Chỉ số hoạt động học tập (`/100`)** (thay nhãn cũ `"Đầu ra /100"`, chú thích rõ không phải điểm thành thạo), **Tầng 2 — Tiến độ học tập** và **Tầng 3 — 6 Năng lực Được Chứng Minh (NL1–NL6)** theo **Rubric 4 mức (0–3)** gắn trực tiếp vào Bài học Tab 5, Thử thách Logic, Thinking Lab và Nhật ký hiệu chỉnh.
  - Quy tắc chống đánh giá giả: tối thiểu `>= 2` bằng chứng độc lập (`sourceKey` khác nhau) mới rời Mức 0; không vẽ biểu đồ năng lực khi chưa đủ dữ liệu; không tính thời gian xem, bấm hoàn thành bài trống, độ dài chữ, lượt Recall hay lượt chat AI làm bằng chứng; AI chỉ gợi mở theo Rubric công khai.
  - Bổ sung migration không phá hủy `schemaVersion: 2 → 3` (`STORE.MIGRATIONS[2]`), bền hóa tiến độ 12 Thử thách Logic (`challengeProgress`) và sửa lỗi lệch nhãn thứ `T2/T4/T6` trên Heatmap 91 ngày.
- **Liêm chính Học thuật & Chuẩn 7 Mức Nguồn gốc (`js/data/core.js`, `js/data/heritage.js`, `js/data/lessons.js`, `js/ui/views-learn.js`, `js/ui/view-heritage.js`):**
  - Giữ gọn đúng **5 nhãn nhận thức bề mặt** (`DATA.BADGES`), bổ sung metadata **7 mức nguồn gốc** (`PRIMARY`, `SECONDARY`, `INTERPRETATION`, `PARAPHRASE`, `DISPUTED`, `UNVERIFIED`, `FICTION`) trong dữ liệu và chú thích kiểm chứng `<details>`.
  - Kiểm chứng & cập nhật 8 trường hợp trọng tâm: Goethe (nguyên văn Đức công bố năm 1829 tách bạch bản diễn ý mở rộng `PARAPHRASE`), William James (bản in sớm nhất *Zion’s Herald* 7/11/1906, dẫn lời W. F. Oldham, gắn `UNVERIFIED` cho việc gán tên James), Diogenes (`UNVERIFIED`), *Paideia* (đặt đúng bối cảnh *polis* cổ đại), Socrates–Plato (*Apology 38a* + phân biệt Socrates lịch sử với học thuyết Plato + SEP `socrates`), Tống Nho (bổ sung Trương Tải, sắc thái lịch sử Trình Di vs Minh–Thanh, chương Alexander Woodside 1998 cho Lê Quý Đôn), Phật học (tách giáo lý giải thoát *Nikāya*/*Abhidhamma*/*Theravāda*–*Mahāyāna* khỏi tâm lý học hiện đại + SEP `buddha`/`abhidharma`), và sửa diễn đạt Bias Blind Spot ở Manifesto khớp West, Meserve & Stanovich (2012).
- **Minh bạch Dữ liệu, Siết CSP `connect-src` & Vòng đời PWA Subpath (`index.html`, `sw.js`, `js/core/ai-tutor.js`, `js/ui/shell.js`, `js/ui/view-lab.js`, `js/ui/views-review.js`, `scripts/verify-release.mjs`):**
  - Thêm hộp thoại **Minh bạch Dữ liệu & Bảo mật** ngay trong giao diện (lưu cục bộ, trường dữ liệu gửi sang AI bên thứ ba, giới hạn bảo mật khóa API trên trình duyệt, quyền xuất/xóa dữ liệu) cùng tài liệu [`docs/audits/PRIVACY_DATA_TRANSPARENCY.md`](docs/audits/PRIVACY_DATA_TRANSPARENCY.md).
  - **Gỡ hoàn toàn wildcard `https://*`** khỏi CSP `connect-src` (chỉ cho phép tên miền AI chuẩn: Gemini, OpenAI, OpenRouter, Groq, Together, DeepSeek, Mistral, xAI + Google Fonts + `localhost/127.0.0.1`); ẩn raw API key khỏi HTML DOM (`value=""`); bổ sung `UI.safeExternalUrl()` chặn `javascript:`/`data:`/`http:`; bổ sung tùy chọn xóa kèm khóa API AI khi Đặt lại dữ liệu.
  - Nâng cấp `sw.js` (`logos-v3.8.1-static` / `logos-v3.8.1-fonts`) khoanh vùng cache theo `self.registration.scope`, hỗ trợ `{ ignoreSearch: true }` cho điều hướng HTML trên subpath GitHub Pages và thông báo cập nhật không làm mất dữ liệu qua `controllerchange`.
  - Bổ sung [CHANGELOG.md](CHANGELOG.md), [`docs/audits/RELEASE_CHECKLIST.md`](docs/audits/RELEASE_CHECKLIST.md) và siết chặt cổng `scripts/verify-release.mjs`.


## Thay đổi trong v3.8.0 (nâng cấp đồ họa Editorial & trực quan hóa dữ liệu — 0 inline style)
- **Hệ thống Thị giác & Typography Tỷ lệ (`css/styles.css`, `index.html`, `manifest.webmanifest`, `assets/icon*`):**
  - Chuyển toàn bộ 18 lớp cỡ chữ rời rạc sang **thang chữ tỷ lệ theo `--base-fs`** (`calc(var(--base-fs) * ...)`), giúp nút **`A- / A / A+`** phóng to/thu nhỏ hài hòa toàn giao diện thay vì chỉ `.prose`; bổ sung `font-variant-numeric: tabular-nums` chống rung số khi kéo thanh trượt.
  - Tinh chỉnh bảng màu giấy lưu trữ (`--bg: #FCFCFA`, `--panel: #F3F4F6`, `--accent: #26465E`, Dark `--bg: #111316` / `--panel: #191C21` / `--accent: #82B1D6`) đạt chuẩn WCAG AA `>= 4.5:1` trên 27/27 cặp màu; làm dịu đường kẻ dọc lồng nhau để giảm cảm giác rối vạch.
  - Thiết kế lại biểu tượng thương hiệu **`Λ`** dạng vector hình học thuần túy ([assets/icon.svg](assets/icon.svg), `icon-192.png`, `icon-512.png`) nằm gọn trong vòng an toàn 72% `maskable`.
- **Bộ Icon SVG nét đều 1.65px (`index.html`, `js/ui/shell.js`):** Thay toàn bộ ký tự Unicode dễ lệch font/nhảy emoji ở thanh điều hướng và thanh trên bằng hệ thống `UI.icon()` SVG nội tuyến siêu nhẹ.
- **Nâng cấp toàn diện 4 Biểu đồ SVG (`js/ui/views-review.js`, `js/ui/view-lab.js`, `js/core/logic-engine.js`):**
  - **Bản đồ Khái niệm SVG:** Chuyển 11 màu lòe loẹt sang bảng mực in khoáng vật trầm hài hòa, thêm vòng đồng tâm dẫn hướng (`<ellipse class="kg-guide">`) và thanh **Phóng to / Thu nhỏ / 100%** (`graphZoomIn` / `graphZoomOut` / `graphZoomReset`) tự canh tâm vào khái niệm đang chọn.
  - **Mô phỏng Bayes:** Bổ sung **Lưới 100 chấm Tần suất Tự nhiên (Waffle Icon Array)** cập nhật tức thời theo thanh trượt để trực quan hóa ngay tỷ lệ dương tính thật vs báo nhầm.
  - **Biểu đồ Venn Tam đoạn luận:** Bổ sung **nền gạch chéo vùng rỗng (`#venn-hatch` + `<clipPath>`/`<mask>`)** chuẩn sách logic kèm tên tập S/M/P thực tế.
  - **Heatmap 91 ngày Active Recall:** Đổi sang thang xanh đá bảng đồng bộ `--accent`, thêm nhãn thứ (`T2/T4/T6`), nhãn tháng (`ThX`) và chú giải ô màu thật (`.hm-legend`).
- **Nhịp đọc & Chống tường nút (`js/ui/views-learn.js`, `js/ui/view-heritage.js`, `js/ui/view-logic.js`, `js/ui/views-review.js`):** Thêm dải **3 trụ cột** ngay đầu trang Tư tưởng, chia **Lộ trình 14 Phân hệ** thành **4 chặng có bộ đếm hoàn thành**, và dùng `.chip-rail` cuộn ngang gọn trên mobile cho các dãy lọc nhiều mục.


## Thay đổi trong v3.7.1 (bản vá tinh chỉnh sau kiểm toán chuyên sâu)
- **Markdown an toàn & Hiển thị Lab (`js/ui/shell.js`, `js/ui/view-lab.js`, `css/styles.css`):** `renderSafeMd()` hỗ trợ tiêu đề `#`–`####` (`.md-h`) từ phản hồi AI và bảo vệ nội dung bên trong `` `code` `` không bị regex `*italic*` cắt đứt; vá lỗi hiển thị dấu sao thô `*phễu sàng lọc bước 1*` ở mục 3 góc nhìn cạnh tranh trong Thinking Lab.
- **Gia sư AI Socratic (`js/core/ai-tutor.js`, `js/ui/view-lab.js`, `js/core/store.js`, `types/logos.d.ts`):**
  - Bổ sung mức suy luận `xhigh` (Extra High) và mở rộng `supportsThinkingLevel()` cho cả dòng `gemini-3` và `gemini-4`; thêm timeout thích ứng `getRequestTimeoutMs()` (`45s` cho suy luận sâu `high`/`xhigh`, dòng `pro` hoặc Ollama cục bộ; giữ `20s` cho tác vụ thường).
  - Nhận diện và giải thích rõ lý do dừng `finishReason` (`SAFETY`, `MAX_TOKENS`, `RECITATION`…) thay vì báo lỗi mạng chung.
  - Gắn cờ `offline: true` cho phản hồi ngoại tuyến và dùng `sanitizeHistoryForApi()` lọc sạch các lượt fallback ngoại tuyến trước khi gửi lịch sử lên API thật.
  - Bổ sung thanh trượt **Hiệu chỉnh độ chắc chắn sau đối thoại** và nút **Gửi sang Nhật ký Hiệu chỉnh →** ngay trong chế độ **Gia sư Socratic AI** (không cần chuyển ngược về tab Offline).
- **Trạng thái rỗng Active Recall, `STORE` & Xuất tệp (`js/ui/views-review.js`, `js/core/store.js`, `js/ui/shell.js`):**
  - Phân biệt rõ trạng thái rỗng theo bộ lọc chủ đề trong Ôn tập Chủ động (`resetRecallFilters()`) thay vì báo hoàn thành toàn bộ khi còn thẻ đến hạn ở chủ đề khác.
  - Thực thi giới hạn 20 gói nội dung (`MAX_CONTENT_PACKS`) ngay trong `installContentPack()`; bọc `try/catch` cho giải mã Base64 và kiểm tra giới hạn 5 MB trong `decryptBackup()`.
  - Hoãn `URL.revokeObjectURL()` 1 giây (`_revokeUrlSoon()`) để tránh Safari/iOS hủy tải tệp; bỏ UTF-8 BOM trước `#separator:tab` ở `exportAnkiTSV()` để tương thích tốt hơn với Anki; hỗ trợ `opts.sub` cho `navigate('library', { sub: 'graph' })`.
- **Venn SVG, Service Worker, High Contrast & Kiểm thử (`js/core/logic-engine.js`, `sw.js`, `css/styles.css`, `tests/*`):**
  - `renderVennSVG(evalRes, S, M, P)` hiển thị trực tiếp tên tập S/M/P người học nhập (đã escape an toàn) cùng `<title>` và `aria-label` chi tiết.
  - Bọc `event.waitUntil()` đồng bộ cho cả nhánh cache same-origin trong `sw.js`; bổ sung khối `@media (forced-colors: active)` tường minh và dọn CSS thừa `.prog-track`/`.prog-fill`.
  - Mở rộng `axe-core` E2E quét đủ 7 màn hình chính + Dark Mode, bổ sung Pha 18 trong `tests/run-tests.js` và Nhóm 10 trong `tests/browser-tests.html`.


## Thay đổi trong v3.7.0 (chuẩn hóa kỹ thuật P0 + P1 + P2 cho quy mô dự án lớn)
- **P0 — Độ tin cậy Dữ liệu & Concurrency (`js/core/store.js`, `js/ui/shell.js`, `js/ui/view-lab.js`, `js/ui/views-learn.js`, `js/ui/views-review.js`, `js/ui/view-heritage.js`):**
  - Vá race condition khi khởi chạy bằng deep link (`#/lesson/L5`) trên `localStorage` trống: `UI.init()` không còn ghi đè trạng thái rỗng lên `IndexedDB` trước khi `hydrateFromIDB()` hoàn tất; giữ đúng deep link sau khi khôi phục tiến trình.
  - Tái sử dụng 1 kết nối `IDBDatabase` (`openIDB`/`closeIDB`) kèm hàng đợi ghi tuần tự có gộp bản trung gian (`queueIdbSave`).
  - Bảo vệ phiên đối thoại AI Socratic khi người dùng bấm Hủy (`ABORTED`) hoặc gửi yêu cầu mới chồng lên: không ghi đè/chèn rác vào `aiSessions` và tự khôi phục bản nháp follow-up.
  - Chặn `flushActiveInputs()` tự sinh bản ghi rỗng khi xem lướt và thống nhất `STORE.isLabAuditCompleted()` để chỉ số `Đầu ra (0–100)` phản ánh chính xác thực hành thật.
- **P1 — CSP Chặt, WCAG 2.1 AA, Hiệu năng Đồ thị SVG & Bảo mật biên (`index.html`, `css/styles.css`, `sw.js`, `manifest.webmanifest`, `js/core/*`, `js/ui/*`):**
  - Chuyển toàn bộ **366 thuộc tính `style="..."`** và **4 phép gán `.style.display`** sang lớp CSS tiện ích, `<progress class="prog-bar">` và thanh Bayes `<svg class="split-bar">`; **gỡ hoàn toàn `'unsafe-inline'`** khỏi `style-src` CSP.
  - Đạt chuẩn WCAG 2.1 AA: liên kết `for="<id>"` cho 100% thẻ `<label>`, `aria-labelledby="modal-title"` + focus thông minh cho Modal, focus trap & khôi phục focus cho Mobile Drawer, đầy đủ ARIA `tabpanel`/`aria-controls`/roving `tabindex` và hỗ trợ High Contrast (`forced-colors`).
  - Cache bố cục & danh sách kề `O(1)` cho Đồ thị Tri thức SVG (`getGraphCache()`), loại bỏ tính lại 36 vòng khử va chạm trên mỗi phím gõ tìm kiếm.
  - Thêm trạng thái rỗng cho bộ lọc Lab `Đã làm (0)`, chống double-click khi chạy PBKDF2 600k vòng, giới hạn tệp import **5 MB** + giới hạn biên `STORE.normalize()` (500 bản ghi/mảng, 10.000 ký tự/trường), đưa `stability`/`lapses` vào FSRS-lite `calcRecallIntervals()`, lọc thẻ `Gói mở rộng` trong Active Recall, sửa lỗi dính `lastHttpReason` khi retry AI, tách icon `any`/`maskable` trong `manifest.webmanifest` và gọi `event.waitUntil()` đồng bộ trong `sw.js`.
- **P2 — Kiến trúc Một chiều, Migration Pipeline & Hạ tầng Đội nhóm (`js/core/events.js`, `types/logos.d.ts`, `tsconfig.json`, `package.json`, `eslint.config.mjs`, `scripts/verify-release.mjs`, `.github/workflows/ci.yml`):**
  - Tách tầng bằng **Event Bus (`BUS`)** tại `js/core/events.js`, cắt đứt hoàn toàn vòng phụ thuộc `STORE → UI` (**0 tham chiếu `UI` trong toàn bộ `js/core/`**).
  - Bổ sung **Schema Migration Pipeline** có phiên bản (`STORE.MIGRATIONS`, `STORE.migrate()`) tự động nâng cấp dữ liệu v0/v1 lên v2 an toàn.
  - Bổ sung bộ khai báo kiểu TypeScript (`types/logos.d.ts`, `tsconfig.json` `checkJs`), cấu hình ESLint 9 cấm tầng `core` gọi `UI`, Prettier/EditorConfig, kịch bản kiểm định phát hành không phụ thuộc (`scripts/verify-release.mjs`), GitHub Actions CI/CD (`.github/workflows/ci.yml`) và mở rộng bộ E2E Playwright (`tests/e2e-browser.spec.mjs`).


## Thay đổi trong v3.6.0 (vá lỗi chuyên sâu & nâng cấp trải nghiệm hoàn chỉnh)
- **Bộ Mô phỏng Bayes (`js/ui/view-lab.js`):** Vá lỗi kẹp giá trị thanh trượt (`min="0.5"`) làm méo mẫu `Cảnh báo gian lận thẻ` (`prior: 0.2%`) sang `0.5%` mỗi khi chỉnh thông số khác; mở rộng thang trượt chính xác `0.1%–80%` (bước `0.1%`), độ nhạy/đặc hiệu `50%–99.9%` và thêm mốc quần thể `100.000`.
- **Gia sư AI Socratic (`js/core/ai-tutor.js`, `js/ui/view-lab.js`, `js/ui/shell.js`):** Bổ sung danh sách chọn nhanh model Gemini 4 (`gemini-4-hydrogen`, `gemini-4-neon`, kèm nhập tay model tùy chỉnh và tương thích OpenAI/Ollama) cùng tùy chọn `thinking_level` (`low` / `medium` / `high` qua `generationConfig.thinkingConfig.thinkingLevel`, tự động chỉ áp dụng cho dòng Gemini 4 để tương thích ngược 100%); giữ nguyên mã lỗi `HTTP_429` / `HTTP_5xx` sau retry và trạng thái `PARTIAL`; chống xung đột `_reqSeq`; lưu nháp ô đối thoại tiếp theo (`#lb-followup`, `#cl-followup`).
- **PWA Offline & CSP (`sw.js`, `index.html`):** Bổ sung chiến lược **Stale-While-Revalidate** (`logos-v3.6.0-fonts`) riêng cho Google Fonts (`fonts.googleapis.com`, `fonts.gstatic.com`) để giữ đúng typography khi ngoại tuyến, tuyệt đối không cache API AI (`generativelanguage.googleapis.com`, `api.openai.com`, `/v1/chat/completions`), và hoàn thiện CSP (`worker-src 'self'`, `manifest-src 'self'`).
- **Tương phản Dark Mode đạt chuẩn WCAG (`css/styles.css`):** Bổ sung token màu nút riêng (`--accent-btn`, `--danger-btn`) để `.btn-accent`, `.btn-danger`, `.skip-link` và `.toast-action:hover` đạt độ tương phản cao ở cả chế độ sáng và tối.
- **Xưởng Logic & Biểu đồ Venn (`js/core/logic-engine.js`, `js/ui/view-logic.js`):** Bổ sung giới hạn độ dài biểu thức (500 ký tự) và độ sâu lồng ngoặc (32 lớp); tự động nhận diện **Tương đương logic (`≡`)** và thống kê số dòng thỏa tiền đề; bổ sung chấm tồn tại xanh (`∃`) trên biểu đồ Venn cho các tam đoạn luận hợp lệ có tiền đề bộ phận (I/O); hỗ trợ phím `Enter` để chạy kiểm định ngay.
- **Điều hướng Thinking Lab, Thư viện & Ôn tập Chủ động (`js/ui/view-lab.js`, `js/ui/views-review.js`, `js/ui/views-learn.js`, `js/ui/view-heritage.js`, `js/ui/shell.js`):**
  - Bộ lọc + thanh chọn gọn cho 30 tình huống Lab (lọc theo trạng thái `Tất cả / Chưa làm / Đã làm`, lọc theo bài học `L1–L14`, nút `Trước / Tiếp` và danh sách mở nhanh).
  - Bộ lọc chủ đề trong Ôn tập Chủ động (theo bài `L1–L14`, `Di sản`, `Lab`, `Tự tạo`), phím tắt `Ctrl+Enter` mở đáp án, và vá lỗi kẹt bộ lọc khi xóa thẻ tự tạo cuối cùng.
  - Đồng bộ hoàn toàn Đồ thị Tri thức SVG với bộ lọc và liên kết sâu (`#/library/graph`, `#/concept/<id>`), thêm nút `Di sản →` ở thẻ chi tiết đồ thị và đếm kết quả + nút `Xóa bộ lọc`.
  - Bổ sung 4 nhân vật v3.5 (Lão–Trang, Mặc Tử, Ibn al-Haytham, Lê Quý Đôn) vào nút chọn nhanh Bài tập 9 bước Di sản; vá lỗi khôi phục focus khi chuyển tab trong modal, dọn `_pendingEncryptedBackup` khi đóng modal, đếm chính xác nhật ký hiệu chỉnh khi đã xóa bản mẫu `j_seed`, ưu tiên thẻ đến hạn trong Checkpoint cuối bài, và đồng bộ URL hash + cuộn lên đầu trang khi chuyển bước hoặc khôi phục sao lưu.
  - Hỗ trợ phím `↑ / ↓ / Enter` trong Tìm kiếm Toàn cục (`/`).
- **Kiểm thử & Đồng bộ phiên bản v3.6.0:** Bổ sung trình kiểm thử chạy thẳng trên trình duyệt (`tests/browser-tests.html`, không cần cài Node.js), mở rộng `tests/run-tests.js` (Pha 14) và đồng bộ chuỗi `v3.6.0` (bao gồm cả thông báo lỗi khởi chạy từng còn `v3.5.1`).


## Thay đổi trong v3.5.2 (bản vá kỹ thuật P1–P3)
- **Đồ thị Tri thức SVG (`js/ui/views-review.js`):** Mở rộng `viewBox` lên `860×640`, chia góc tỷ lệ theo quy mô từng nhóm khái niệm, rải nhiều vòng đồng tâm và thêm bước khử va chạm tất định — loại bỏ hoàn toàn 41 cặp nút chồng lấn ở mốc 94 khái niệm.
- **Gia sư AI Socratic (`js/core/ai-tutor.js`):** Thêm `extractGeminiText()` lọc bỏ `thought` part và ghép đủ mọi `parts` cho Gemini 2.5; vá race condition khi hủy yêu cầu đúng nhịp chờ retry; giữ nguyên phần nội dung đã stream (`PARTIAL`) nếu rớt mạng giữa chừng.
- **Service Worker & PWA (`sw.js`, `manifest.webmanifest`, `index.html`):** Chỉ fallback về `./index.html` khi `req.mode === 'navigate'` (trả 503 cho asset thiếu thay vì trả nhầm HTML); bổ sung icon PNG `192×192` và `512×512` cùng `apple-touch-icon`; nâng cache lên `logos-v3.5.2-static`.
- **Cân bằng Lab & Điều hướng bài học (`js/data/logic-lab.js`, `js/ui/views-learn.js`):** Thêm 2 tình huống Lab `sc29` (L1: Hợp lệ vs Đúng đắn) và `sc30` (L2: Ranh giới Ad Hominem vs Đánh giá Nguồn), nâng tổng lên **30 tình huống Lab**; hiển thị rõ `Bước X/14` ở tiêu đề bài học.
- **Đồng bộ phiên bản:** Cập nhật nhất quán chuỗi `v3.5.2` ở tên tệp sao lưu/mã hóa, `README.md`, `index.html`, `sw.js` và kịch bản E2E.

## Thay đổi trong v3.5 (mở rộng Di sản Tư tưởng)
Hồ sơ 10 phương diện tăng từ 6 lên **10**, cùng 4 khái niệm, 4 thẻ ôn tập và 1 tình huống Lab (sc28) nối Di sản với phương pháp kiểm chứng:
- **Lão Tử, Trang Tử & Đạo gia:** khiêm tốn nhận thức, tính tương đối của góc nhìn (Tề vật luận), giới hạn của ngôn ngữ; ghi rõ học giả còn tranh luận Trang Tử là hoài nghi, tương đối hay thấu thị.
- **Mặc Tử & Mặc gia:** "tam biểu" (tiền lệ, kinh nghiệm cảm quan, lợi ích thực tế), logic và khoa học của Hậu Mặc gia, và vì sao tam biểu chưa phải chuẩn bằng chứng hiện đại.
- **Ibn al-Haytham:** hoài nghi có phương pháp (Nghi vấn về Ptolemy), thí nghiệm quang học lặp lại được; danh hiệu "cha đẻ phương pháp khoa học" được gắn nhãn còn tranh luận.
- **Lê Quý Đôn:** khảo biện, phân loại và ghi chép thực địa (Vân đài loại ngữ, Phủ biên tạp lục), kèm lưu ý đọc như tư liệu của một quan chức triều Lê – Trịnh.
- Các sự kiện chính đã tra nguồn (Stanford Encyclopedia of Philosophy cho Mặc gia và Trang Tử; tiểu sử và tác phẩm của Lê Quý Đôn; Sabra và Britannica cho Ibn al-Haytham). Với Lê Quý Đôn, số quyển của Vân đài loại ngữ không được nêu vì các nguồn mâu thuẫn nhau (4 hay 9).

## Thay đổi trong v3.4 (mở rộng khái niệm, thẻ ôn tập và tình huống Lab)
Từ 68 lên **90 khái niệm**, từ 62 lên **84 thẻ ôn tập**, từ 20 lên **27 tình huống Lab**, lấp các khoảng trống của 14 bài hiện có:
- **Ngụy biện thường gặp (L2, L6):** lập luận vòng tròn, đánh tráo nghĩa, lạc đề, viện dẫn số đông, tu quoque, "không phải người Scotland chân chính", post hoc.
- **Thiên kiến và xác suất đời thường (L3, L5, L10):** heuristic sẵn có, ngụy biện hội (bài toán Linda), quá tự tin, sai lầm quy kết cơ bản, ngụy biện lập kế hoạch, né tránh mất mát, ngụy biện công tố viên.
- **Nhận thức luận và khoa học (L9, L11, L13):** vấn đề Gettier, dao cạo Occam, cỡ hiệu ứng, chọn lọc dữ liệu.
- **Truyền thông và nhóm (L8, L14):** rối loạn thông tin (mis-/dis-/mal-), cân bằng giả, ảo giác chân lý, tư duy bầy đàn.
- **7 tình huống Lab mới** có số liệu đã tính lại và kiểm bằng test: chứng cứ DNA 1/1.000.000 trong thành phố 5 triệu dân (≈ 1/6), ước lượng dự án 3 tháng so với lớp tham chiếu 7 tháng, quá tự tin 6/10 ở mức 90% (≈ 1,3%), heuristic sẵn có và tin tức, ảo giác chân lý và sửa tin đồn, tư duy bầy đàn trong cuộc họp, chọn lọc dữ liệu (+40% từ đáy so với −16% từ đầu năm).
- Các khái niệm còn tranh luận được gắn rõ: né tránh mất mát (Gal & Rucker, 2018), tư duy bầy đàn (bằng chứng thực nghiệm không đồng đều), sai lầm quy kết cơ bản (độ phổ quát liên văn hóa), ngụy biện hội (cách hiểu câu hỏi).
- Các sự kiện then chốt đã tra nguồn: bài toán Linda (khoảng 85% mắc lỗi; khoảng 20% khi hỏi bằng tần suất), vụ Sally Clark (1/73 triệu = 8.543², giả định độc lập; Hiệp hội Thống kê Hoàng gia nhận định không có cơ sở thống kê; bản án 1999 bị hủy năm 2003).
- Tự sửa một lỗi của chính bản mở rộng: ví dụ "ánh sáng nhẹ" chỉ đúng trong tiếng Anh, đã thay bằng từ đồng âm có thật trong tiếng Việt ("đường").

## Thay đổi trong v3.3 (mở rộng nội dung: 3 phân hệ nâng cao)
Từ 11 lên **14 bài học**, thêm 15 khái niệm, 15 thẻ ôn tập và 6 tình huống Lab. Ba bài mới là phân hệ mở rộng đứng sau L11 (Tổng hợp & Ranh giới):
- **L12 · Phản thực, Thiết kế Thực nghiệm & Cái bẫy Chọn mẫu:** phản thực, phân bổ ngẫu nhiên, giấu phân bổ và làm mù, phân tích ITT, hồi quy về trung bình, collider, thí nghiệm tự nhiên (Snow 1854, Card & Krueger 1994).
- **L13 · Đọc Số liệu Có Phản biện:** nguy cơ tương đối và tuyệt đối, bộ tứ Anscombe, ý nghĩa thống kê và thực tiễn, biểu đồ méo, ngụy biện sinh thái (Robinson 1950).
- **L14 · Tranh luận Thiện chí:** tranh luận như khảo cứu hợp tác, thuyết phục và thao túng, bất đồng giữa người ngang tài, hiệu ứng phản tác dụng (Nyhan & Reifler 2010 và Wood & Porter 2019), tiêu chí đổi ý.
- Số liệu lịch sử then chốt đã được đối chiếu nguồn (Snow: 315 và 37 ca trên 10.000 hộ; Robinson: −0,53 và +0,12, kèm lưu ý phân tích lại về sai sót dữ liệu cấp bang; Wood & Porter: hơn 10.100 người, 52 vấn đề).
- **Rà soát độ chính xác phần ngoài 11 bài** (53 khái niệm gốc, 47 thẻ ôn tập, 14 tình huống Lab, 3 truyền thống và 6 hồ sơ Di sản, 5 trích dẫn, bộ dữ liệu logic hình thức, 8 phương pháp khoa học, 7 mẫu Bayes, Tuyên ngôn). Kết quả: **số liệu Bayes, bảng chân trị, tên–cấu trúc tam đoạn luận, thư mục phương pháp học tập đều đúng**; đã sửa:
  - **Sai số học ở tình huống sc4 (Simpson):** các tỷ lệ theo tầng không cộng ra đúng số ca gộp; tính lại thành 72/1.800 (4%) và 42/2.100 (2%).
  - **Lỗi niên đại ở hồ sơ Khắc kỷ:** Aristotle không thể phê phán Khắc kỷ (mất trước khi trường phái này ra đời); sửa thành truyền thống Aristotle/phái Tiêu dao. Bỏ cách nói Khắc kỷ "đặt nền tảng trực tiếp" cho CBT (đổi thành nguồn cảm hứng được Ellis và Beck thừa nhận).
  - **"Cách vật trí tri":** cụm từ có sẵn trong sách *Đại học*, Trình Di và Chu Hi diễn giải chứ không "đặt ra".
  - **Mô tả sai thuyết vị lợi** trong khái niệm Mệnh lệnh Tuyệt đối; **Goodhart:** ghi nhận cách diễn đạt phổ biến là của Strathern (1997); **Sapere aude:** mượn từ Horace; **câu trích Hồ Chí Minh:** khôi phục đúng nguyên văn ("càng thấy càng phải học thêm").
  - Hạ các khẳng định vượt bằng chứng (Dunning–Kruger "chữ U", phong cách học, Kahan 2013, tuyên bố số liệu về doanh nghiệp ở sc7, ảnh hưởng của giáo hội đến cách mạng khoa học, Hán Vũ Đế "độc tôn Nho học") và thêm nhãn "còn tranh luận" đúng chỗ.
- Lộ trình khởi động thích ứng: L12 và L13 được thêm vào hướng "Xác suất & Ra quyết định"; L13 vào "Chống Thiên kiến & Tin giả"; L14 vào "Logic & Tranh luận" và "Di sản & Đạo đức Trí tuệ".
- Test: khối kiểm tra cấu trúc dùng chung cho mọi bài mở rộng (đủ trường, tham chiếu có năm, khái niệm liên quan tồn tại, có thẻ ôn tập và tình huống Lab).

## Thay đổi trong v3.2.2 (rà soát độ chính xác nội dung)
- Đối chiếu 41 tham chiếu thư mục và 143 câu có số liệu/năm/tên riêng trong 11 bài học; **không phát hiện sai sót thư mục**, sửa 18 chỗ diễn đạt vượt quá bằng chứng (ví dụ: bỏ con số "dưới 60 giây" không có nguồn ở L8; nêu rõ khẳng định "4 đức hạnh" ở L9 là lựa chọn của LOGOS chứ không phải danh mục của Zagzebski/Baehr; tách phát hiện khỏi giả thuyết giải thích ở L11).
- Thêm tham chiếu Bail và cs. (2018) cho lập luận về phân cực ở L8, đồng thời trình bày cả hai mặt kết quả của Flaxman và cs. (2016).
- **Sửa lỗi hiển thị:** `**đậm**` và gạch đầu dòng `•` ở L9–L11 trước đây hiện nguyên dấu sao; nay được render đúng qua bộ markdown an toàn.

## Thay đổi trong v3.2.1 (bản vá sau đánh giá)
- **Chặn khóa prototype thật sự:** mọi tra cứu theo ID (`DATA.LESSONS[...]`, `HERITAGE_*`, `BADGES`, `SCIENCE_METHODS`, màu nhóm khái niệm) dùng `hasOwnKey()`. Trước đây `constructor`, `__proto__`, `toString` lọt qua `normalize()`, gói plugin và cả đường dẫn `#/lesson/constructor`.
- **Escape thuộc tính `data-a/b/c`:** 74 chỗ nội suy ID giờ đều qua `UI.esc()` (trước đó chỉ dựa vào regex ở `normalize`). Có test tĩnh để không ai thêm chỗ mới mà quên escape.
- **CSP hợp lệ:** bỏ nguồn `http://[::1]:*` mà trình duyệt báo là không hợp lệ (gây lỗi console). Điểm cuối AI cục bộ dùng `localhost` hoặc `127.0.0.1`.
- **Test trình duyệt:** sửa `window.STORE`/`window.UI` (không tồn tại vì khai báo `const`) thành `STORE`/`UI`; cập nhật tên cache.
- **Service Worker:** chuyển sang *network-first* có dự phòng cache (không còn phục vụ bản cũ ở lần tải đầu); cache `logos-v3.2.1-static`.

### Về bảo mật (mô tả chính xác từ v3.8.1)
- Phòng thủ XSS gồm ba lớp: kiểm định ID & dữ liệu tại `STORE.normalize()`, escape 100% qua `UI.esc()` / `UI.renderSafeMd()` / `UI.safeExternalUrl()` khi dựng HTML, và CSP chặt (`script-src 'self'`, `style-src 'self' https://fonts.googleapis.com`, không có `'unsafe-inline'`).
- `connect-src` từ v3.8.1 đã **gỡ bỏ hoàn toàn wildcard `https://*`** và chỉ cho phép danh sách nhà cung cấp AI chuẩn (Gemini, OpenAI, OpenRouter, Groq, Together, DeepSeek, Mistral, xAI), Google Fonts và `http://localhost:*` / `http://127.0.0.1:*`. Chi tiết giới hạn trên static hosting và rủi ro khóa API trên trình duyệt xem tại [`docs/audits/PRIVACY_DATA_TRANSPARENCY.md`](docs/audits/PRIVACY_DATA_TRANSPARENCY.md).
- AAD của AES-GCM v4 gắn siêu dữ liệu `version/alg/kdf/iterations` vào thẻ xác thực kết hợp PBKDF2-SHA256 600.000 vòng.

## Thay đổi trong v3.2
- **Giai đoạn 1 (P1 — Vá HTML Injection & Bảo mật Plugin JSON):** Escape 100% `cat` và mọi ID/thuộc tính động khi render Thư viện, Bản đồ SVG, Thinking Lab và Tab Sao lưu; chặn prototype pollution (`__proto__`, `constructor`, `prototype`) trong `STORE.normalize()`; bổ sung bộ kiểm thử Plugin JSON độc hại.
- **Giai đoạn 2 (P1 — Mã hóa Backup v4 & CSP chặt hơn):** Nâng PBKDF2-SHA256 từ 100.000 lên **600.000 vòng (chuẩn OWASP)**, yêu cầu mật khẩu tối thiểu **8 ký tự**, gắn **AES-GCM AAD (`additionalData`)** chống sửa đổi metadata gói sao lưu (vẫn tương thích ngược với bản sao lưu v3 cũ); siết CSP thêm `base-uri 'self'`, `form-action 'self'`, `object-src 'none'`.
- **Giai đoạn 3 (P1 — Kiểm thử Trình duyệt thật, Mobile, PWA & A11y):** Bổ sung bộ kịch bản Playwright `tests/e2e-browser.spec.mjs` kiểm tra desktop/mobile viewport, không tràn ngang, drawer phím `Escape`, `manifest.webmanifest`, `sw.js` (`logos-v3.2-static`) và XSS DOM thật.
- **Giai đoạn 4 (P2 — Học thuật & Nguồn mở SEP):** 53 khái niệm, 14 tình huống Thinking Lab, 7 mẫu Bayes (thêm *Ioannidis*), 47 thẻ Active Recall và liên kết **Stanford Encyclopedia of Philosophy (SEP)** song song Google Scholar.
- **Giai đoạn 5 (P2 — Onboarding Thích ứng & Đánh giá Đầu ra):** Thêm khối *Khởi động Thích ứng (30 giây)* đề xuất lộ trình theo 4 mục tiêu và chỉ số *Đánh giá Đầu ra (0–100)* tổng hợp bài học, thực hành Lab, hiệu chỉnh niềm tin và Active Recall.

## Kiểm thử & Kiểm định Phát hành
```bash
# 1. Cổng kiểm định kiến trúc, CSP chặt, A11y & đồng bộ phiên bản (không cần thư viện ngoài)
node scripts/verify-release.mjs

# 2. Kiểm thử lõi, bảo mật, P0/P1/P2 bằng Node.js (900+ phép kiểm, không cần thư viện ngoài)
node tests/run-tests.js

# 3. Hoặc mở trực tiếp trình kiểm thử ngay trên trình duyệt (không cần Node.js):
#    tests/browser-tests.html

# 4. Lint, Type-check (checkJs) & Kiểm thử trình duyệt thật Playwright + A11y
npm install
npm run ci
npx playwright test tests/e2e-browser.spec.mjs
```
