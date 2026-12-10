# LOGOS v4.0.0 — Minh bạch Dữ liệu & Bảo mật (Privacy & Data Transparency)

Tài liệu này mô tả trung thực 100% hành vi lưu trữ cục bộ, kết nối mạng, xử lý khóa API và quyền kiểm soát dữ liệu trong mã nguồn thực tế của LOGOS v4.0.0. LOGOS là ứng dụng web tĩnh miễn phí, không thu thập telemetry/analytics và không có máy chủ trung gian lưu dữ liệu người dùng.

---

## 1. Dữ liệu lưu cục bộ trên thiết bị của bạn

| Kho lưu trữ | Khóa / Tên kho | Nội dung lưu trữ | Thời gian tồn tại |
|---|---|---|---|
| `localStorage` | `logos_v12_state` | Toàn bộ trạng thái học tập (`schemaVersion: 4`): bài học đã xong, đánh dấu, ghi chú bài học, tự kiểm chứng Rubric bài học, tiến độ 12 Thử thách Logic & phản ví dụ kiểm định bằng máy, kết quả Luyện Hiệu chỉnh Brier Score (`calibrationAnswers`), hồ sơ bằng chứng 6 năng lực, bài tự phản biện Thinking Lab, Vấn đề cá nhân (Toulmin/SIFT), Tiền tử thi, Nhật ký hiệu chỉnh, Suy ngẫm, Hồ sơ phản biện, Bài tập Di sản 9 bước, trạng thái Active Recall/Heatmap, phiên đối thoại AI đã lưu và gói nội dung mở rộng. | Cho đến khi bạn đặt lại dữ liệu hoặc xóa dữ liệu trình duyệt. |
| `IndexedDB` | `logos_v3_db` (store `kv`, key `state`) | Bản gương dự phòng tuần tự (`queueIdbSave`) cho `logos_v12_state`, chống mất dữ liệu khi `localStorage` đầy hoặc bị xóa. | Giống `localStorage`; bị xóa khi chạy `hardReset()` hoặc xóa dữ liệu trang web. |
| `sessionStorage` *(mặc định)* | `logos_v12_apikey` | Khóa API Gia sư AI khi bật tùy chọn khuyến nghị *"Chỉ lưu khóa trong phiên trình duyệt hiện tại"*. | Tự động xóa ngay khi đóng tab/trình duyệt. |
| `localStorage` *(tùy chọn)* | `logos_v12_apikey`, `logos_v12_model`, `logos_v12_provider`, `logos_v12_endpoint`, `logos_v12_thinking_level` | Cấu hình Gia sư AI; riêng `logos_v12_apikey` **chỉ** lưu ở `localStorage` nếu bạn chủ động bỏ chọn chế độ lưu theo phiên. | Cho đến khi bấm **Xóa cấu hình AI** hoặc **Đặt lại toàn bộ dữ liệu** (kèm tùy chọn xóa khóa AI). |

> **Khẳng định đã xác minh trong mã nguồn (`js/core/store.js` & `js/ui/view-lab.js`):**
> - Khóa API (`logos_v12_apikey`) **không bao giờ** được đưa vào tệp xuất JSON (`exportJSON()`), tệp mã hóa AES-GCM (`encryptBackup()`), tệp Markdown, tệp Anki TSV hay thuộc tính HTML `value="..."` của DOM.
> - Khóa API được truyền qua HTTP header (`x-goog-api-key` cho Gemini hoặc `Authorization: Bearer` cho OpenAI-compatible), không truyền trên query string URL.

---

## 2. Dữ liệu gửi ra ngoài khi có mạng & khi bật Gia sư AI bên thứ ba

LOGOS **không** tuyên bố "100% không gửi dữ liệu ra ngoài" vì có 2 kết nối mạng bên ngoài minh bạch sau:

### 2.1. Khi KHÔNG cấu hình AI (chế độ mặc định)
- Không có bất kỳ nội dung học tập, nhật ký hay ghi chú nào được gửi ra khỏi thiết bị.
- Khi có Internet, trình duyệt tải bộ phông chữ *Be Vietnam Pro* và *Newsreader* từ `fonts.googleapis.com` / `fonts.gstatic.com` (được Service Worker đệm bằng chiến lược *Stale-While-Revalidate* để giữ nguyên hiển thị khi ngoại tuyến). Nếu ngắt mạng hoàn toàn, toàn bộ ứng dụng vẫn chạy bằng phông hệ thống dự phòng.

### 2.2. Khi bạn CHỦ ĐỘNG bật Gia sư AI bên thứ ba
- **Điểm đến:** Trình duyệt gọi trực tiếp (client-side `fetch`) tới nhà cung cấp bạn chọn trong danh sách được phép của CSP chặt:
  - Google Gemini (`https://generativelanguage.googleapis.com`)
  - OpenAI (`https://api.openai.com`), OpenRouter (`https://openrouter.ai`), Groq (`https://api.groq.com`), Together (`https://api.together.xyz`), DeepSeek (`https://api.deepseek.com`), Mistral (`https://api.mistral.ai`), xAI (`https://api.x.ai`)
  - Hoặc máy chủ cục bộ trên chính máy bạn như Ollama/LM Studio (`http://localhost:*`, `http://127.0.0.1:*` — không gửi dữ liệu lên Internet).
- **Trường dữ liệu cụ thể được gửi (`js/core/ai-tutor.js:528-573`):**
  - *Tại Thinking Lab — Tình huống:* `scenario.title`, `scenario.context`, `stance` (lập trường), `premises` (lý lẽ), `conf` (mức chắc chắn %) và các lượt phản hồi trực tuyến trong phiên đối thoại đó (các lượt fallback ngoại tuyến được lọc bỏ bởi `sanitizeHistoryForApi()`).
  - *Tại Thinking Lab — Vấn đề cá nhân:* `title`, `claim`, `grounds`, `warrant`, `rebuttal`, `sources`, `steelman`, `falsifier`, `conf` và các lượt đối thoại trực tuyến tiếp theo của phiên đó.
- **Chống rò khóa chéo nhà cung cấp & chéo máy chủ (`js/ui/view-lab.js`):** Khi đổi nhà cung cấp AI hoặc đổi tên miền máy chủ đích trong `openai_compat` (ví dụ OpenAI → Groq hoặc Ollama cục bộ) mà không nhập khóa mới, hoặc khi đánh dấu *"Xóa khóa API hiện tại"*, khóa cũ được xóa hoàn toàn thay vì gửi sang endpoint mới. Endpoint ngoài danh sách CSP bị chặn sớm với mã `CSP_BLOCKED` trước khi gọi `fetch()`.
- **Dữ liệu KHÔNG BAO GIỜ gửi sang AI:** Nhật ký hiệu chỉnh niềm tin, Suy ngẫm Tuyên ngôn/Trích dẫn, Hồ sơ phản biện, Bài tập Di sản 9 bước, Hồ sơ Tiền tử thi, Ghi chú bài học, thẻ Active Recall và các tệp sao lưu.
- **Cách tắt hẳn:** Bấm **Xóa cấu hình AI** trong Thinking Lab (hoặc hộp thoại *Minh bạch & Bảo mật*), hoặc dùng tab **Tự phản biện (Offline)**.
- **Chi phí & hạn mức:** LOGOS miễn phí; chi phí, hạn mức tốc độ (rate limit) và chính sách lưu dữ liệu của các API AI bên thứ ba hoàn toàn tuân theo điều khoản của nhà cung cấp mà bạn sử dụng.

---

## 3. Đánh giá Bảo mật: CSP `connect-src` & Giới hạn Khóa API trên Trình duyệt

1. **Gỡ bỏ wildcard `https://*` trong CSP `connect-src` (`index.html:6`):**
   - Ở `v3.8.0`, `connect-src` có wildcard `https://*` để hỗ trợ endpoint OpenAI-compatible tùy ý, nhưng đánh đổi bằng rủi ro rò rỉ dữ liệu tới tên miền bất kỳ nếu xảy ra XSS.
   - Từ **`v3.8.1`**, LOGOS **gỡ bỏ hoàn toàn `https://*`** và chỉ cho phép danh sách tên miền AI chuẩn + `fonts.googleapis.com` / `fonts.gstatic.com` + `http://localhost:*` / `http://127.0.0.1:*`.
   - *Giới hạn trên static hosting:* Vì CSP nằm trong thẻ `<meta>` tĩnh, trình duyệt không thể tự mở thêm tên miền tùy biến tại thời điểm chạy. Nếu bạn muốn dùng một máy chủ tự host riêng ngoài danh sách chuẩn, hãy chạy qua proxy cục bộ `localhost` hoặc tự chỉnh thẻ `<meta>` trên bản fork của riêng mình.
2. **Mô hình đe dọa đối với khóa API lưu trên trình duyệt:**
   - Lưu khóa ở `sessionStorage` và không nhồi khóa vào DOM HTML giúp giảm đáng kể rủi ro lưu trữ dài ngày và lộ qua kiểm tra DOM.
   - Tuy nhiên, **không có ứng dụng web phía trình duyệt nào có thể bảo vệ khóa API trước tiện ích mở rộng (browser extension) độc hại có quyền đọc trang hoặc thiết bị đã nhiễm mã độc**. Do đó, luôn đặt giới hạn chi tiêu/hạn mức trên khóa API cá nhân và thu hồi khóa ngay nếu nghi ngờ lộ.
3. **Phòng thủ đầu vào & Mã hóa sao lưu:**
   - Mọi đường dẫn render HTML đều escape qua `UI.esc()` / `UI.renderSafeMd()`; mọi liên kết ngoài động (`sepUrl`) qua `UI.safeExternalUrl()` chỉ chấp nhận `https:` (chặn `javascript:`/`data:`).
   - Sao lưu mã hóa AES-GCM v4 dùng `PBKDF2-SHA256` 600.000 vòng + AAD chống chỉnh sửa metadata, giới hạn tệp nhập 5 MB và giới hạn biên dữ liệu trong `STORE.normalize()`.

---

## 4. Quyền Kiểm soát Dữ liệu của Người dùng

Ngay trong ứng dụng (Tab **Nhật ký → D. Sao lưu**, hộp thoại **Minh bạch & Bảo mật**, và **Thinking Lab → Cấu hình AI**), bạn có toàn quyền:
- **Xem trực tiếp** toàn bộ nhật ký, suy ngẫm, hồ sơ 6 năng lực và trạng thái khóa API.
- **Xuất dữ liệu** ra JSON thường, JSON mã hóa AES-GCM 256-bit (v4), Sổ tay Markdown (`.md`) hoặc thẻ Anki (`.tsv`).
- **Xóa riêng khóa API AI** bất cứ lúc nào (`clearAiConfig`).
- **Xóa toàn bộ dữ liệu** học tập (kèm tùy chọn xóa luôn khóa API & cấu hình AI mặc định bật) hoặc khôi phục sạch cả `localStorage` lẫn `IndexedDB`.
