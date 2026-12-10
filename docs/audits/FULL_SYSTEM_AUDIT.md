# LOGOS — FULL SYSTEM AUDIT (PROMPT 0: DELTA AUDIT & READINESS DIAGNOSTIC)

- **Phiên bản mã nguồn được kiểm toán:** `LOGOS_modular_v3.8.0` (`package.json`: `"version": "3.8.0"`, `schemaVersion: 2`) — tải từ `LOGOS_modular_v3.8.0.zip` trên Google Drive.
- **Đối chiếu lộ trình Protocol:** Bộ `LOGOS_Refinement_Protocol_4_Prompts.docx` được biên soạn từ nền `v3.7.0 → v3.8.0`. Qua đọc mã nguồn thực tế, bản `v3.8.0` hiện tại **đã hoàn thành** nhánh nâng cấp đồ họa Editorial, 4 biểu đồ SVG, Icon SVG và các bản vá Gia sư AI (`v3.7.1` + `v3.8.0`), **nhưng chưa triển khai** nội dung của Prompt 1, Prompt 2 và Prompt 3 (chưa có `docs/audits/`, chưa có `CHANGELOG.md`, còn nguyên `outcomeScore`, chưa có 6 năng lực/Rubric 0–3, chưa có metadata nguồn 7 mức, chưa có mục Minh bạch Dữ liệu & Bảo mật).
- **Ghi chú số phiên bản mục tiêu:** Giữ nguyên `3.8.0` trong quá trình kiểm toán; sau khi hoàn tất Prompt 1–3, người dùng quyết định số phiên bản phát hành kế tiếp (ví dụ `3.8.1` hoặc `3.9.0`).
- **Phạm vi thực hiện Prompt 0:** Chỉ kiểm toán và xuất báo cáo duy nhất này; **0 tệp mã nguồn bị chỉnh sửa**.

---

## 1. Đánh giá Công tâm: Những gì v3.7.0–v3.8.0 đã làm tốt

Nhìn tổng thể từ mã nguồn thực tế, LOGOS v3.8.0 là một dự án giáo dục zero-build được xây dựng nghiêm túc và có kỷ luật kỹ thuật cao hơn mặt bằng chung các ứng dụng HTML/CSS/JS thuần:

1. **Kiến trúc một chiều & Zero-build sạch:**
   - Mở trực tiếp `index.html` không cần bundler; toàn bộ 14 bài học (`L1–L14`), 94 khái niệm, 88 thẻ Active Recall, 30 tình huống Lab, 10 hồ sơ Di sản 10 phương diện, 8 dạng logic và 12 thử thách logic chạy hoàn toàn cục bộ.
   - Tầng lõi (`js/core/events.js`, `store.js`, `logic-engine.js`, `ai-tutor.js`) có **0 tham chiếu trực tiếp tới `UI`**, giao tiếp một chiều qua `BUS`.
2. **CSP chặt ở tầng style & phòng thủ XSS tốt:**
   - `index.html:6` đã bỏ hoàn toàn `'unsafe-inline'` trong `style-src` (`style-src 'self' https://fonts.googleapis.com`).
   - **0 thuộc tính `style="..."` / `style='...'`**, **0 phép gán `.style.`**, **0 `setAttribute('style', ...)`**, **0 thuộc tính `data-a/b/c` chưa escape** trên toàn bộ `index.html` và `js/*`.
   - `STORE.normalize()` (`js/core/store.js:129-416`) chặn prototype pollution (`hasOwnKey`, `isSafeKey`), giới hạn import 5 MB, giới hạn 500 bản ghi/mảng và 10.000 ký tự/trường.
3. **Độ tin cậy dữ liệu & Mã hóa sao lưu vững:**
   - `STORE.migrate()` (`js/core/store.js:80-127`) nâng cấp sạch `v0 → v1 → v2` mà không làm đột biến đầu vào gốc.
   - Hàng đợi ghi tuần tự IndexedDB (`queueIdbSave`, `store.js:587-607`) và `hydrateFromIDB()` (`views-review.js:1182-1188`) tránh ghi đè trạng thái khi dùng deep link.
   - Mã hóa sao lưu AES-GCM v4 (`store.js:675-741`) dùng PBKDF2-SHA256 600.000 vòng + AAD xác thực metadata, giữ tương thích ngược v3 và không xuất API key vào bản sao lưu.
4. **WCAG 2.1 AA & Tương tác chất lượng cao:**
   - **0 thẻ `<label>` thiếu liên kết `for=`** trong toàn bộ `js/ui/*`. Có `skip-link`, focus trap cho Modal/Drawer, `aria-labelledby`, điều hướng phím mũi tên trên `role="tablist"`, `@media (forced-colors: active)` và `prefers-reduced-motion`.
   - Bộ kiểm định tam đoạn luận 256 mô hình Venn (`logic-engine.js:305-499`), parser biểu thức mệnh đề có giới hạn độ dài/độ sâu ngoặc (`500` ký tự / `32` lớp), mô phỏng Bayes 100 chấm tần suất tự nhiên, và Gia sư AI hỗ trợ SSE streaming + hủy yêu cầu + lọc fallback ngoại tuyến (`sanitizeHistoryForApi`).
5. **Nền tảng học thuật thận trọng đáng ghi nhận:**
   - Các bản rà soát v3.2.2–v3.5 đã sửa nhiều sai sót phổ biến (phân tầng 5 tầng Nho học, 4 tầng Phật giáo, 4 tầng Lý trí phương Tây, 18 liên kết SEP hợp lệ, làm rõ bối cảnh Wood & Porter 2019 đối trọng Nyhan & Reifler 2010, làm rõ phê bình thống kê Dunning–Kruger).

---

## 2. Kết quả Kiểm thử Thực tế trong Môi trường Hiện tại

| Hạng mục kiểm thử | Trạng thái | Bằng chứng & Giới hạn môi trường |
|---|---|---|
| **8 Cổng kiểm định (`scripts/verify-release.mjs`) — bản đối chiếu PowerShell** | **Đạt (94/94, 0 lỗi)** | Đã chạy thực tế bằng PowerShell đối chiếu đủ 8 Gate + mở rộng quét `js/data/*`, `style='`, `setAttribute('style')`, `cssText`, thuộc tính `data-a/b/c` chưa escape và 18 `sepUrl`. |
| `node scripts/verify-release.mjs` | **Không chạy được** | Máy hiện tại **chưa cài Node.js** (`Get-Command node` trả rỗng, khớp `AGENTS.md`). |
| `node tests/run-tests.js` (~318 assertions) | **Không chạy được** | Thiếu Node.js trong môi trường hiện tại. |
| `npm run lint` / `npm run typecheck` / `npx playwright test` | **Không chạy được** | Thiếu Node.js/npm và `node_modules`. |
| `tests/browser-tests.html` (85 lệnh `ok()`) qua Edge Headless | **Không hoàn tất được trong sandbox** | `msedge.exe` có mặt tại `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`, nhưng chạy `--headless=new --dump-dom` bị treo trong sandbox hệ thống (xung đột sandbox tiến trình Chromium). **Chưa ghi nhận đạt** cho đến khi chạy được ngoài sandbox hoặc trên trình duyệt người dùng. |

---

## 3. Danh sách Khoảng trống & Phát hiện (Phân loại Rạch ròi)

### 3.1. Lỗi thực tế (Actual Bugs)

#### [BUG-1] [P2 — Medium] Nhãn thứ (`T2 / T4 / T6`) của Heatmap 91 ngày bị lệch với ngày thực tế trong tuần
- **File & vị trí:** `js/ui/views-review.js:387-407`
- **Bằng chứng:**
  - Dòng 387–393 tính `row = i % 7` theo chỉ số chạy từ `(today - 90 ngày)`, không dùng `d.getDay()`.
  - Dòng 403–407 gắn cứng `{ row: 1, t: 'T2' }, { row: 3, t: 'T4' }, { row: 5, t: 'T6' }`.
- **Tác động:** `row 1` chỉ là Thứ 2 khi ngày hôm nay rơi đúng vào Thứ 7. Vào **6/7 ngày trong tuần**, toàn bộ nhãn `T2/T4/T6` hiển thị sai thứ thật của các ô hoạt động ôn tập.
- **Hướng xử lý:** Căn cột đầu tiên về Chủ nhật (hoặc Thứ 2) theo `d.getDay()` rồi mới điền 91 ngày kết thúc ở `today`, hoặc tính nhãn hàng động theo thứ thực tế của `i = 0..6`.
- **Cách kiểm thử:** Bổ sung unit test giả lập nhiều ngày `today` khác nhau trong tuần (CN, T2, T4, T7), kiểm tra mọi `<rect>` ở hàng `T2` đều có `new Date(dateKey).getDay() === 1`.

#### [BUG-2] [P1 — High] Khẳng định về Bias Blind Spot ở trang Tuyên ngôn vượt quá bằng chứng nghiên cứu gốc và mâu thuẫn với Bài L11
- **File & vị trí:** `js/ui/views-learn.js:348` (đối chiếu với `js/data/lessons.js:1222`)
- **Bằng chứng:**
  - `views-learn.js:348` viết: *"nghiên cứu thực nghiệm cho thấy năng lực phân tích cao thậm chí có thể khiến ta dán nhãn người khác nhanh hơn trong khi mù trước thiên kiến của chính mình."*
  - Trong khi đó, `lessons.js:1222` viết thận trọng hơn: *"West, Meserve & Stanovich (2012) cho thấy người có điểm tư duy phân tích cao hơn vẫn thể hiện Điểm mù Thiên kiến mạnh ngang bằng — thậm chí nhỉnh hơn ở một số khía cạnh (một cách giải thích được đề xuất là họ giỏi hợp lý hóa hơn, nhưng đây là giả thuyết chứ chưa phải kết luận trực tiếp của nghiên cứu)."*
- **Tác động:** Diễn đạt tại trang mở đầu (Manifesto) suy diễn vượt phạm vi nghiên cứu gốc — West et al. (2012) đo chênh lệch tự đánh giá thiên kiến bản thân vs người khác, **không** chứng minh người có năng lực nhận thức cao "dán nhãn người khác nhanh hơn".
- **Hướng xử lý:** Sửa câu diễn đạt ở `views-learn.js:348` trong **Prompt 2 (Pha 2A → 2B)** để khớp chính xác phát hiện của Pronin et al. (2002) & West et al. (2012), tách rạch ròi kết quả thực nghiệm với giả thuyết giải thích.
- **Cách kiểm thử:** Rà soát đối chiếu câu chữ giữa `views-learn.js`, `core.js`, `lessons.js`, `library-recall.js`; kiểm tra trong Pha 2A/2B.

#### [BUG-3] [P1 — High] Chỉ số “Đầu ra /100” (`outcomeScore`) đánh đồng mức độ tham gia với năng lực thực sự
- **File & vị trí:** `js/ui/views-learn.js:55-64`, `js/ui/views-learn.js:841-855`, `js/core/store.js:755-757`
- **Bằng chứng:**
  - `views-learn.js:57`: `const outcomeScore = Math.min(100, Math.round((doneCount / total) * 40 + Math.min(1, labDone / 4) * 25 + Math.min(1, customBeliefCount / 3) * 15 + Math.min(1, reviewCount / 15) * 20));`
  - `views-learn.js:64`: hiển thị nhãn `Đầu ra: <strong>${outcomeScore}/100</strong>`.
  - `views-learn.js:841-855`: `saveLessonFinal(true)` đánh dấu hoàn thành bài học ngay cả khi ô bài tập `postText` hoàn toàn rỗng → người học bấm hoàn thành 14 bài trống vẫn được `40/100`.
  - `store.js:755-757`: `isLabAuditCompleted()` chỉ kiểm tra `stance.trim().length > 0`, bỏ qua `premises`, `hidden`, `steelman`, `falsifier`, `check`.
  - `reviewCount / 15` cộng dồn mọi lượt bấm đánh giá Recall — kể cả bấm "Còn mờ" 15 lần trên cùng 1 thẻ vẫn đạt tối đa 20 điểm.
- **Tác động:** Tạo cảm giác thành thạo giả tạo (đi ngược triết lý sư phạm của LOGOS); trộn lẫn 3 khái niệm khác nhau (Hoạt động học tập, Tiến độ và Năng lực được chứng minh).
- **Hướng xử lý:** Thực hiện toàn diện trong **Prompt 1**: đổi tên thành *Chỉ số hoạt động học tập* (kèm chú thích rõ), tách riêng *Tiến độ học tập* và *6 Năng lực được chứng minh* dùng Rubric 0–3 với ngưỡng `>= 2` bằng chứng độc lập và luật chống đánh giá giả.
- **Cách kiểm thử:** Unit test + browser test cho trạng thái rỗng, 1 bằng chứng (phải giữ Level 0), >= 2 bằng chứng hợp lệ, migration `schemaVersion 2 → 3`, không tính thời gian xem/độ dài chữ/số bài bấm xong làm bằng chứng năng lực.

#### [BUG-4] [P2 — Medium] Kết quả thực hành Thử thách Logic bị mất hoàn toàn sau khi tải lại trang
- **File & vị trí:** `js/ui/shell.js:46`, `js/ui/view-logic.js:238-253`, `js/ui/shell.js:782-788`
- **Bằng chứng:** `UI.challengeState = {}` chỉ tồn tại trong RAM của đối tượng `UI`, không được lưu vào `STORE.state` hay chuẩn hóa trong `STORE.normalize()`.
- **Tác động:** Toàn bộ chẩn đoán cấu trúc và phản ví dụ người học tự viết trong 12 tình huống Thử thách Logic biến mất khi đóng tab/tải lại trang; đồng thời cản trở việc gắn bằng chứng cho Năng lực 1 (Nhận diện tiền đề & kết luận) và Năng lực 3 (Tìm kiếm phản chứng & phản ví dụ) ở **Prompt 1**.
- **Hướng xử lý:** Bền hóa kết quả Thử thách Logic (hoặc ghi nhận bằng chứng năng lực có cấu trúc) vào `STORE.state` khi nâng cấp schema ở **Prompt 1** (có giới hạn biên trong `STORE.normalize()`).
- **Cách kiểm thử:** Lưu 2 bài Thử thách Logic, gọi `STORE.save()` → `STORE.load()` và xác minh dữ liệu + bằng chứng năng lực được giữ nguyên.

#### [BUG-5] [P2 — Medium] Nhãn nhận thức trên một số trích dẫn bị gán lệch ngữ nghĩa do thiếu metadata nguồn gốc 7 mức
- **File & vị trí:** `js/data/heritage.js:1033-1079`, `js/ui/views-learn.js:326, 391, 434`
- **Bằng chứng:**
  - `heritage.js:1036` & `views-learn.js:391`: Bản diễn giải mở rộng tiếng Anh của câu Goethe được gắn `badge: 'theory'` (*"Lý thuyết học thuật"*), đồng thời ở trang Manifesto (`views-learn.js:389-391`) **không hiển thị nguyên văn tiếng Đức** `"Alles Gescheite ist schon gedacht worden..."` mà chỉ hiển thị bản diễn giải tiếng Anh.
  - `heritage.js:1072` & `views-learn.js:434`: Câu gắn tên Diogenes (chưa tìm thấy nguyên văn Hy Lạp cổ) đang dùng nhãn `'debated'` (*"Còn tranh luận"*) thay vì có trường metadata nguồn gốc `UNVERIFIED`.
- **Tác động:** Làm mờ ranh giới giữa lý thuyết học thuật, bản diễn ý mở rộng (`PARAPHRASE`), nguồn tranh luận (`DISPUTED`) và nguồn chưa xác minh (`UNVERIFIED`).
- **Hướng xử lý:** Thực hiện ở **Prompt 2 (Pha 2A → 2B)**: giữ gọn bộ 5 nhãn bề mặt `DATA.BADGES`, bổ sung trường metadata nguồn gốc chuẩn hóa 7 mức (`PRIMARY`, `SECONDARY`, `INTERPRETATION`, `PARAPHRASE`, `DISPUTED`, `UNVERIFIED`, `FICTION`) và hiển thị nguyên văn tiếng Đức tách bạch với bản dịch sát nghĩa & diễn giải mở rộng cho Goethe.
- **Cách kiểm thử:** Kiểm tra toàn bộ `HERITAGE_QUOTES` và trích dẫn Manifesto có trường `sourceLevel` hợp lệ thuộc tập 7 giá trị chuẩn; không vỡ giao diện 5 nhãn `DATA.BADGES`.

---

### 3.2. Nguy cơ tiềm ẩn (Latent Risks — Bảo mật, Quyền riêng tư & PWA)

#### [RISK-1] [P1 — High] Wildcard `https://*` trong CSP `connect-src` làm vô hiệu hóa danh sách domain cho phép
- **File & vị trí:** `index.html:6`, `js/core/ai-tutor.js:252-254`, `js/ui/view-lab.js:429-435`
- **Bằng chứng:**
  - `index.html:6`: `connect-src 'self' https://generativelanguage.googleapis.com https://api.openai.com http://localhost:* http://127.0.0.1:* https://*;`
  - `view-lab.js:429`: Gắn trực tiếp giá trị API key thật vào thuộc tính HTML `value="${this.esc(AI_TUTOR.getApiKey())}"` trong DOM mỗi lần render tab AI.
  - `view-lab.js:434`: Cho phép nhập bất kỳ Endpoint OpenAI-compatible nào nhưng không hiển thị cảnh báo rủi ro khi gửi khóa/dữ liệu tới domain bên thứ ba ngoài danh sách chuẩn.
- **Tác động:** Wildcard `https://*` khiến danh sách `generativelanguage.googleapis.com` / `api.openai.com` trở nên dư thừa — nếu có lỗ hổng XSS hoặc extension độc hại, dữ liệu nhật ký & API key có thể bị trích xuất ra bất kỳ máy chủ HTTPS nào. Đồng thời đưa raw API key vào thuộc tính `value=""` trong DOM làm tăng bề mặt lộ key qua công cụ kiểm tra/serialize DOM.
- **Hướng xử lý:** Thực hiện ở **Prompt 3 (Mục B)**:
  - Đánh giá rõ đánh đổi giữa tĩnh hóa `connect-src` theo danh sách nhà cung cấp chuẩn (Gemini, OpenAI, Anthropic/OpenRouter/Groq hoặc localhost) so với custom endpoint trên static hosting; thiết kế phương án an toàn nhất (cảnh báo nổi bật khi dùng endpoint ngoài + không nhồi raw API key vào HTML attribute `value="..."` nếu đã lưu, chỉ hiện trạng thái "Đã cấu hình" và cho nhập thay thế/xóa).
  - Xác nhận rõ trong tài liệu Minh bạch Dữ liệu rằng API key lưu trên trình duyệt không thể chống lại extension độc hại hoặc máy nhiễm mã độc.
- **Cách kiểm thử:** Kiểm tra CSP không báo lỗi console khi gọi Gemini/OpenAI/Ollama localhost, kiểm tra DOM không chứa raw API key dạng chuỗi trần trong HTML template, kiểm tra cảnh báo endpoint ngoài hoạt động.

#### [RISK-2] [P1 — High] Thiếu giao diện & tài liệu Minh bạch Dữ liệu và Quyền riêng tư; “Đặt lại dữ liệu” không xóa khóa API AI
- **File & vị trí:** `index.html:29-34`, `js/ui/views-review.js:690-703, 1164-1173`, `js/core/store.js:986-990`, `js/ui/shell.js:282-290`
- **Bằng chứng:**
  - Không có hộp thoại/mục "Minh bạch dữ liệu & Bảo mật" trong thanh đầu trang hay Tab D (Sao lưu); không có `docs/audits/PRIVACY_DATA_TRANSPARENCY.md`.
  - `STORE.reset()` (`store.js:986-990`) và `hardReset` (`shell.js:282-290`) chỉ xóa `logos_v12_state` (và IndexedDB), **không xóa** `logos_v12_apikey`, `logos_v12_model`, `logos_v12_provider`, `logos_v12_endpoint`, `logos_v12_thinking_level`.
- **Tác động:** Người dùng không thấy rõ trường dữ liệu nào được gửi ra ngoài khi bật AI bên thứ ba (`scenario.title`, `context`, `stance`, `premises`, `conf`, nội dung Toulmin/SIFT cá nhân, lịch sử đối thoại), cũng dễ hiểu nhầm "Đặt lại dữ liệu" đã xóa sạch cả API key.
- **Hướng xử lý:** Thực hiện ở **Prompt 3 (Mục A)**: thêm hộp thoại "Minh bạch dữ liệu & Bảo mật" dễ mở từ header và Tab D, bổ sung tùy chọn/nút xóa riêng API key hoặc xóa trọn gói (kèm xác nhận rõ), và viết `docs/audits/PRIVACY_DATA_TRANSPARENCY.md` khớp 100% hành vi mã nguồn.
- **Cách kiểm thử:** Kiểm tra đối chiếu từng khóa `localStorage`/`sessionStorage`/`IndexedDB` và từng trường payload trong `ai-tutor.js:505-549`; test nút xóa API key và nút xóa toàn bộ dữ liệu xác nhận `localStorage`/`sessionStorage`/`IndexedDB` đều sạch.

#### [RISK-3] [P2 — Medium] Service Worker lifecycle & cache matching khi chạy GitHub Pages subpath và nâng phiên bản
- **File & vị trí:** `sw.js:33-47, 83-101`, `js/ui/views-review.js:1189-1193`, `tests/e2e-browser.spec.mjs`
- **Bằng chứng:**
  - **Điểm đạt sẵn:** Đường dẫn tài nguyên trong `index.html`, `manifest.webmanifest` (`start_url: "./index.html"`, `scope: "./"`) và đăng ký `navigator.serviceWorker.register('./sw.js')` đều dùng đường dẫn tương đối, phù hợp nền tảng GitHub Pages subpath.
  - **Rủi ro còn tồn tại:**
    1. `sw.js:91`: `caches.match(req)` tra trên toàn bộ các cache thay vì khoanh vùng `CACHE_NAME`, và `caches.match('./index.html')` không có `{ ignoreSearch: true }` cho URL điều hướng có query string (ví dụ `?ref=...`).
    2. `sw.js:37,45`: `skipWaiting()` + `clients.claim()` kích hoạt ngay lập tức trong khi phía client (`views-review.js:1192`) không lắng nghe `controllerchange` để nhắc người dùng làm mới trang — có rủi ro trộn lẫn bản cũ/mới nếu người dùng đang mở tab cũ khi nâng cache version.
    3. `sw.js:83-90`: Nhánh `url.origin === self.location.origin` cache mọi request `GET` trả `200 OK` trên cùng origin (trên GitHub Pages subpath `https://user.github.io/repo/`, scope mặc định chặn đường dẫn ngoài `/repo/`, nhưng bên trong `/repo/` các tệp không thuộc app như `tests/*` hoặc tệp động vẫn bị ghi vào `CACHE_NAME`).
    4. `tests/e2e-browser.spec.mjs`: Chỉ test ở gốc `/index.html`, chưa có kịch bản kiểm thử ở subpath `/logos/` hay kiểm thử cache invalidation.
- **Tác động:** Có thể gây hành vi không nhất quán khi nâng cấp phiên bản cache giữa các bản phát hành hoặc mở liên kết kèm query params khi offline.
- **Hướng xử lý:** Thực hiện ở **Prompt 3 (Mục C)**: khoanh vùng `caches.open(CACHE_NAME)`, hỗ trợ `{ ignoreSearch: true }` cho điều hướng HTML, giới hạn cache tài nguyên hợp lệ trong scope, bổ sung thông báo cập nhật nhẹ qua `controllerchange` (giữ nguyên dữ liệu người dùng) và thêm kịch bản test subpath.
- **Cách kiểm thử:** Phục vụ thư mục dự án tại subpath giả lập (ví dụ `http://127.0.0.1:4173/logos/`), kiểm tra tải đủ asset, icon, manifest, SW scope, hash routing (`#/lesson/L1`), nâng cache version và chạy offline.

#### [RISK-4] [P3 — Low] Chưa có bộ lọc giao thức URL (`https://`) cho liên kết ngoài động & Cổng `verify-release.mjs` còn bỏ sót vài biến thể
- **File & vị trí:** `js/ui/views-learn.js:693`, `js/ui/view-heritage.js:159`, `scripts/verify-release.mjs:54-64`
- **Bằng chứng:**
  - `views-learn.js:693` và `view-heritage.js:159` render `href="${this.esc(r.sepUrl)}"` mà không có hàm `safeExternalUrl()` chặn `javascript:`/`data:` (hiện an toàn vì 18 `sepUrl` đều là chuỗi tĩnh `https://plato.stanford.edu/...`, nhưng tiềm ẩn rủi ro nếu sau này mở rộng dữ liệu/gói ngoài).
  - `scripts/verify-release.mjs:62` chỉ kiểm tra `/style="/` (dấu nháy kép) và không quét `js/data/*`, `style='`, `setAttribute('style', ...)` hay `cssText`.
- **Tác động:** Thấp ở hiện tại, nhưng dễ lọt hồi quy khi nhiều người/AI chỉnh sửa về sau.
- **Hướng xử lý:** Thêm helper `UI.safeExternalUrl(url)` chỉ cho phép `https://` (và `http://` nếu cần, chặn tuyệt đối `javascript:`/`data:`) ở **Prompt 3**; mở rộng Gate 4 trong `scripts/verify-release.mjs`.
- **Cách kiểm thử:** Unit test kiểm tra `safeExternalUrl('javascript:alert(1)') === ''`, `safeExternalUrl('data:text/html,...') === ''`, `safeExternalUrl('https://plato.stanford.edu/entries/kant/')` hợp lệ.

---

### 3.3. Kiểm toán Học thuật & Nguồn — Bảng Chuẩn bị cho Prompt 2 (8 Trường hợp Bắt buộc + Bổ sung)

> Lưu ý: Prompt 0 **chỉ lập danh mục rà soát & chỉ ra điểm cần kiểm chứng** (việc đối chiếu học thuật sâu và xuất `ACADEMIC_INTEGRITY_REPORT.md` thuộc **Prompt 2A**; chỉnh sửa nội dung thuộc **Prompt 2B**).

| Mục | Vị trí hiện tại trong mã nguồn | Thực trạng trong v3.8.0 | Khoảng trống cần xử lý ở Prompt 2A / 2B |
|---|---|---|---|
| **A. William James** (*rearranging their prejudices*) | `views-learn.js:324-326`, `heritage.js:1045-1055` | Đã ghi nhận không tìm thấy trong tác phẩm William James, nêu báo chí Mỹ thập niên 1910, Quote Investigator (2017) & *Respectfully Quoted* (1989). Dùng `badge: 'debated'`. | Kiểm chứng lại mốc nguồn sớm nhất (báo chí Mỹ 1910s / nguồn sơ cấp nếu có thể xác minh, không lệ thuộc trang danh ngôn) và gắn metadata nguồn gốc (`DISPUTED` / `UNVERIFIED` cho gán tác giả) thay vì chỉ dùng nhãn `'debated'`. |
| **B. Diogenes** (*One original thought...*) | `views-learn.js:431-435`, `heritage.js:1069-1079` | Đã ghi *"chưa thấy nguyên văn Hy Lạp cổ"*, nhắc William Safire (2001). Dùng `badge: 'debated'`. | Không tìm thấy chứng cứ sơ cấp Hy Lạp cổ → cần gắn rõ metadata `UNVERIFIED` trong dữ liệu & chú thích kiểm chứng; kiểm tra lại tham chiếu William Safire (2001) xem chính xác tác phẩm/năm hay không. |
| **C. Goethe** (*Alles Gescheite...*) | `views-learn.js:388-392`, `heritage.js:1033-1043` | `heritage.js:1038` có nguyên văn tiếng Đức (dùng chính tả hiện đại `muss` và dấu `;`) kèm dịch sát; nhưng **trang Manifesto (`views-learn.js:389-391`) chỉ hiện bản diễn giải tiếng Anh** và gắn sai `badge: 'theory'`. | Tách bạch rõ 3 lớp ở cả Manifesto & Tab Trích dẫn: nguyên văn Đức (`PRIMARY`), bản dịch sát nghĩa và bản diễn giải tiếng Anh mở rộng (`PARAPHRASE`); sửa nhãn `theory` bất hợp lý. |
| **D. Paideia** | `views-learn.js:259` | Chỉ nêu ngắn gọn: *"quá trình hình thành nhân cách và chuẩn bị con người tham gia vào đời sống cộng đồng"*. | Đặt đúng bối cảnh *polis* Hy Lạp cổ đại (gắn với công dân tự do nam giới, loại trừ nô lệ/phụ nữ/ngoại kiều) và làm rõ **không đồng nhất hoàn toàn** với giáo dục khai phóng hiện đại. |
| **E. Socrates & Plato** | `views-learn.js:224-225`, `core.js:97-99`, `heritage.js:157-166`, `lessons.js:491,557` | `views-learn.js:225` ghi *"Socrates, theo Plato, Apology (diễn ý)"*; `heritage.js:165` có nhắc kiểm duyệt nghệ thuật của Plato. Nhưng `core.js:97-99` và `lessons.js:491` chưa tách rõ **vấn đề Socrates** (Socrates lịch sử không viết sách vs nhân vật Socrates trong đối thoại Plato vs quan điểm riêng của Plato trong *Republic*). | Bổ sung phân biệt minh bạch giữa Socrates lịch sử, nhân vật văn học Socrates của Plato (và nguồn Xenophon/Aristophanes) với học thuyết chính trị–siêu hình riêng của Plato. |
| **F. Nho học & Tống Nho** | `views-learn.js:263-271`, `core.js:105-106`, `heritage.js:9-85, 215-292`, `library-recall.js:670-677` | Đã có phân tầng 5 tầng tốt (Khổng Tử Tiên Tần → Mạnh/Tuân → Hán Nho → Tống–Minh Nho → Đông Á) và hồ sơ Tống Nho 10 phương diện kèm SEP `zhu-xi`. | Trong Pha 2A kiểm tra chi tiết: (1) phân biệt chính xác đóng góp của Trương Tải / Trình Di / Chu Hi ở cặp *Thiên mệnh chi tính – Khí chất chi tính* (`heritage.js:236`); (2) kiểm chứng bối cảnh học thuật câu chữ của Trình Di về tiết hạnh (`heritage.js:67`) tránh quy chụp một chiều; (3) bổ sung lưu ý ngắn ở Manifesto (`views-learn.js:268-270`) về tính nhiều tầng của Nho học. |
| **G. Phật học** | `core.js:113-114`, `heritage.js:86-148, 450-525`, `lessons.js:550`, `library-recall.js:689, 1644` | Đã phân 4 tầng (Sơ kỳ Nikāya/Āgama → Abhidharma → Đại thừa Trung Quán/Duy Thức → Tiếp biến Đông Á & MBSR) và cảnh báo cắt xén Kinh Kalama. | Kiểm tra & tiết chế lối gọi *"chẩn đoán thực chứng"* (`heritage.js:101`), *"con đường thực chứng"* (`heritage.js:464`), *"thực nghiệm nội quán"* (`heritage.js:476`) — tách rạch ròi kinh điển sơ kỳ (mục đích giải thoát/tu tập), hệ thống Abhidhamma, truyền thống Theravada/Mahayana và diễn giải tâm lý học hiện đại; không trình bày giáo lý/tín ngưỡng như kết luận thực nghiệm khoa học. |
| **H. Khẳng định khoa học & Bias Blind Spot** | `views-learn.js:348`, `core.js:18-83`, `lessons.js:250-1731`, `library-recall.js` | Nhiều bài (`L3`, `L5`, `L6`, `L11`, `L12`, `L13`, `L14`) đã thận trọng về tái lập và giới hạn. Tuy nhiên vẫn còn điểm quá đà ở `views-learn.js:348` (xem `[BUG-2]`) và một vài câu chưa tách rõ tương quan/giả thuyết/tổng quan. | Rà soát hệ thống trong Pha 2A: sửa `views-learn.js:348`; kiểm chứng độ chính xác trích dẫn `Kelly & Reid (1998)` trong hồ sơ Lê Quý Đôn (`heritage.js:1012`) xem có đề cập trực tiếp Lê Quý Đôn không; rà lại các mục gắn `badge: 'verified'` trong `lessons.js` (L3, L5, L6, L10, L11, L12, L13) để đảm bảo không vượt phạm vi nghiên cứu gốc. |

---

### 3.4. Đề xuất Cải tiến & Khoảng trống Hoàn thiện Phát hành (Chuẩn bị Prompt 3)

#### [GAP-1] [P2 — Medium] Thiếu `CHANGELOG.md`, `docs/audits/RELEASE_CHECKLIST.md` và cập nhật trung thực `README.md`
- **File & vị trí:** Gốc dự án (chưa có `CHANGELOG.md`), `README.md:1-151`
- **Bằng chứng:** Toàn bộ lịch sử thay đổi v3.2 → v3.8.0 hiện đang dồn dài trong `README.md`; chưa có `CHANGELOG.md` chuẩn; `README.md` chưa nêu rõ chi phí/hạn mức API AI bên thứ ba do nhà cung cấp quyết định (dù LOGOS miễn phí) và chưa phản ánh trang Minh bạch Dữ liệu hay hệ thống 3 tầng chỉ số học tập.
- **Tác động:** Thiếu chuẩn quản trị phát hành rõ ràng và minh bạch quyền lợi/chi phí cho người dùng cuối.
- **Hướng xử lý:** Thực hiện ở **Prompt 3 (Mục D)** sau khi hoàn tất Prompt 1 & 2.
- **Cách kiểm thử:** Rà soát 100% tuyên bố trong `README.md` và `CHANGELOG.md` đối chiếu mã nguồn thực tế; cập nhật `scripts/verify-release.mjs` kiểm tra tồn tại tài liệu phát hành.

---

## 4. Tóm tắt Mức độ Ưu tiên & Lộ trình Khuyến nghị

| Mức ưu tiên | Số lượng | Hạng mục chính | Giai đoạn xử lý |
|---|---:|---|---|
| **P0 Critical** | **0** | Không phát hiện lỗi mất dữ liệu nghiêm trọng, XSS thực thi được hay sập ứng dụng trên nền v3.8.0. | — |
| **P1 High** | **4** | `BUG-2` (Bias Blind Spot overclaim ở Manifesto), `BUG-3` (`outcomeScore` trộn tham gia với năng lực), `RISK-1` (wildcard `https://*` trong CSP + raw API key trong DOM), `RISK-2` (thiếu Minh bạch Dữ liệu & reset chưa xóa API key). | Prompt 1 (`BUG-3`), Prompt 2 (`BUG-2`), Prompt 3 (`RISK-1`, `RISK-2`) |
| **P2 Medium** | **5** | `BUG-1` (lệch nhãn thứ Heatmap 91 ngày), `BUG-4` (mất tiến độ Thử thách Logic khi reload), `BUG-5` (thiếu metadata nguồn gốc 7 mức trên trích dẫn), `RISK-3` (SW cache matching/lifecycle & test subpath), `GAP-1` (`CHANGELOG.md`, `RELEASE_CHECKLIST.md`, `README.md`). | Prompt 1 (`BUG-1`, `BUG-4`), Prompt 2 (`BUG-5`), Prompt 3 (`RISK-3`, `GAP-1`) |
| **P3 Low** | **1** | `RISK-4` (chưa có `safeExternalUrl()` cho `sepUrl`, mở rộng Gate 4 `verify-release.mjs`). | Prompt 3 |

**Trạng thái sẵn sàng:** Nền tảng `LOGOS_modular_v3.8.0` đủ sạch và ổn định (0 lỗi P0) để triển khai tuần tự **Prompt 1 → Prompt 2A → Prompt 2B → Prompt 3** mà không cần viết lại từ đầu.

---
*Kết thúc báo cáo Prompt 0. Chờ người dùng rà soát và xác nhận trước khi chuyển sang Prompt 1.*
