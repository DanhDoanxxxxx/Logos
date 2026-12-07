# LOGOS v3.6.0 — Bảo mật Plugin JSON, Mã hóa AES-GCM v4, Onboarding Thích ứng & Học thuật Mở rộng

Phiên bản nâng cấp hoàn chỉnh theo quy trình nhiều giai đoạn (từ v3.0 → **v3.6.0**), giữ nguyên **100% tương thích dữ liệu cũ (`logos_v12_state`, `schemaVersion: 2`)** và **chạy trực tiếp bằng cách nhấp đúp mở `index.html`** không cần máy chủ hay công cụ đóng gói.

> Lưu ý khi mở bằng `file://`: ứng dụng chạy bình thường, nhưng **Service Worker/PWA ngoại tuyến không hoạt động** và Web Crypto (mã hóa sao lưu) có thể không khả dụng tùy trình duyệt. Để dùng đầy đủ, hãy phục vụ qua `http://localhost` hoặc HTTPS.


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

### Về bảo mật (mô tả chính xác)
- Phòng thủ XSS gồm hai lớp: kiểm định ID bằng regex tại `STORE.normalize()` và `UI.esc()` khi dựng HTML; CSP `script-src 'self'` là lớp thứ ba.
- `connect-src` cho phép `https://*` để dùng được điểm cuối AI tùy chọn; đây là đánh đổi có chủ đích. `style-src` còn `'unsafe-inline'` vì giao diện dùng style nội tuyến.
- AAD của AES-GCM gắn siêu dữ liệu `version/alg/kdf/iterations` vào thẻ xác thực; `iterations` vốn đã gắn với khóa dẫn xuất. Đây là lớp bảo vệ bổ sung nhỏ, không phải cơ chế chính.

## Thay đổi trong v3.2
- **Giai đoạn 1 (P1 — Vá HTML Injection & Bảo mật Plugin JSON):** Escape 100% `cat` và mọi ID/thuộc tính động khi render Thư viện, Bản đồ SVG, Thinking Lab và Tab Sao lưu; chặn prototype pollution (`__proto__`, `constructor`, `prototype`) trong `STORE.normalize()`; bổ sung bộ kiểm thử Plugin JSON độc hại.
- **Giai đoạn 2 (P1 — Mã hóa Backup v4 & CSP chặt hơn):** Nâng PBKDF2-SHA256 từ 100.000 lên **600.000 vòng (chuẩn OWASP)**, yêu cầu mật khẩu tối thiểu **8 ký tự**, gắn **AES-GCM AAD (`additionalData`)** chống sửa đổi metadata gói sao lưu (vẫn tương thích ngược với bản sao lưu v3 cũ); siết CSP thêm `base-uri 'self'`, `form-action 'self'`, `object-src 'none'`.
- **Giai đoạn 3 (P1 — Kiểm thử Trình duyệt thật, Mobile, PWA & A11y):** Bổ sung bộ kịch bản Playwright `tests/e2e-browser.spec.mjs` kiểm tra desktop/mobile viewport, không tràn ngang, drawer phím `Escape`, `manifest.webmanifest`, `sw.js` (`logos-v3.2-static`) và XSS DOM thật.
- **Giai đoạn 4 (P2 — Học thuật & Nguồn mở SEP):** 53 khái niệm, 14 tình huống Thinking Lab, 7 mẫu Bayes (thêm *Ioannidis*), 47 thẻ Active Recall và liên kết **Stanford Encyclopedia of Philosophy (SEP)** song song Google Scholar.
- **Giai đoạn 5 (P2 — Onboarding Thích ứng & Đánh giá Đầu ra):** Thêm khối *Khởi động Thích ứng (30 giây)* đề xuất lộ trình theo 4 mục tiêu và chỉ số *Đánh giá Đầu ra (0–100)* tổng hợp bài học, thực hành Lab, hiệu chỉnh niềm tin và Active Recall.

## Kiểm thử
```bash
# 1. Kiểm thử lõi & bảo mật bằng Node.js (850+ phép kiểm, không cần cài thư viện ngoài)
node tests/run-tests.js

# 2. Hoặc mở trực tiếp trình kiểm thử ngay trên trình duyệt (không cần Node.js):
#    tests/browser-tests.html

# 3. Kiểm thử trình duyệt thật (cần Playwright + static server, ví dụ: python3 -m http.server 4173)
npx playwright test tests/e2e-browser.spec.mjs
```
