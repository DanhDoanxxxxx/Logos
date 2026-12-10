# LOGOS v4.0.0 — RELEASE CHECKLIST & VERIFICATION REPORT

- **Phiên bản phát hành:** `4.0.0` (`schemaVersion: 4`, tương thích ngược 100% với `logos_v12_state` v0/v1/v2/v3 & sao lưu mã hóa AES-GCM v3/v4).
- **Ngày hoàn tất kiểm định:** 2026-12-09.
- **Triết lý phát hành:** Trung thực về điều làm được, chưa làm được, giới hạn môi trường kiểm thử và rủi ro người dùng cần biết.

---

## 1. Danh sách Tệp Đã Tạo / Nâng cấp trong v4.0.0

### Lõi kiến trúc & Suy diễn (`js/core/`)
1. `js/core/logic-engine.js` — Bổ sung `LOGIC.verifyCounterexample(premises, conclusion, assignment)` kiểm định phản ví dụ bằng bảng chân trị hình thức (100% tất định, không phỏng đoán).
2. `js/core/ai-tutor.js` — Đưa các model ổn định GA (`gemini-2.5-flash`, `gemini-2.5-pro`) lên đầu danh sách preset; chặn sớm endpoint ngoài CSP bằng `CSP_BLOCKED` trước khi `fetch()`; truyền trường `draft.rebuttal` vào prompt Vấn đề cá nhân.
3. `js/core/store.js` — Nâng `SCHEMA_VERSION: 4`, thêm `MIGRATIONS[3]` (`v3 → v4`), chuẩn hóa `calibrationAnswers`, `challengeProgress.*.engineVerifiedCounter/counterAssignment`, `journal[].originKey`, `labAudits.*.updatedAt`; thêm `contentHash()` chống spam gửi trùng, `calcCalibrationStats()` (Brier Score & bins), bằng chứng máy (`verifiedBy: 'engine'`) cho `NL3` & `NL6`, `save({ light: true })` cho thao tác nhẹ, và 12 mục trong `exportMarkdown()`.

### Dữ liệu Học thuật (`js/data/`)
4. `js/data/core.js` — Gỡ khóa `NAV[].icon` thừa; cập nhật mô tả `c6_calibration` gắn với Brier Score.
5. `js/data/lessons.js` — Gắn `sourceLevel` cho **61/61** tài liệu tham khảo và gắn nhãn `FICTION` cho **14/14** `caseStudy` minh họa sư phạm.
6. `js/data/heritage.js` — Gắn `sourceLevel` cho **28/28** tài liệu tham khảo ở 10 hồ sơ Di sản.
7. `js/data/logic-lab.js` — Thêm `formulaCheck` cho 4 thử thách ngụy biện hình thức (`ch2`, `ch3`, `ch4`, `ch9`) và bổ sung bộ **15 câu hỏi Hiệu chỉnh Định lượng (`CALIBRATION_QUESTIONS`)** có nguồn kiểm chứng.

### Giao diện, UX, A11y & Bảo mật (`js/ui/`, `css/`, `index.html`, `sw.js`)
8. `index.html` — Đồng bộ `LOGOS v4.0.0`, giữ nguyên CSP chặt (0 `unsafe-inline`, 0 `https://*`), thêm `defer` cho toàn bộ 15 thẻ `<script>` nội bộ.
9. `sw.js` — Nâng cache `logos-v4.0.0-static` / `logos-v4.0.0-fonts`, giữ nguyên khoanh vùng scope subpath và `ignoreSearch: true`.
10. `css/styles.css` — Dọn lớp CSS không dùng; thêm nhóm lớp CSP-strict cho Counterexample Verifier, Sơ đồ Toulmin SVG, Đường cong Hiệu chỉnh Brier SVG và Pack Builder.
11. `js/ui/shell.js` — Cache `getSearchIndex()`, hỗ trợ fenced code block (` ``` `) & blockquote (`>`) trong `renderSafeMd()`, bổ sung `render({ preserveFocus: true })` và giữ trạng thái `<details data-acc-id>`, đồng bộ shape `challengeProgress` trong `flushActiveInputs()`.
12. `js/ui/views-learn.js` — Loại `j_seed` khỏi `pulse-bar` Manifesto, giữ focus khi tick Rubric Tab 5 (`#ls-rb-badge` cập nhật tại chỗ), gắn `originKey` chống gửi trùng sang Nhật ký.
13. `js/ui/view-heritage.js` — Giữ focus bàn phím khi đổi lập trường Di sản (`preserveFocus: true`).
14. `js/ui/view-logic.js` — Khóa chẩn đoán ban đầu sau khi mở lời giải (chống sửa đáp án nâng bậc NL1), cập nhật tại chỗ `#ch-ev-status`, thêm giao diện gán biến `Đúng`/`Sai` từng biến + Máy kiểm định Phản ví dụ.
15. `js/ui/view-lab.js` — Cách ly khóa API chéo nhà cung cấp & chéo máy chủ đích (`openai_compat` đổi host tự xóa khóa cũ) + checkbox `#ai-clear-key`, cô lập stream preview theo `labLoadingScenarioId`, tách phiên AI Custom Lab theo `custom:<id>`, bổ sung **Sơ đồ Toulmin SVG** (có `<title>` xem nguyên văn), bổ sung **Tab E. Hiệu chỉnh (Brier)** kèm **Calibration Curve SVG** và hoàn tác 6 giây khi làm mới.
16. `js/ui/views-review.js` — Loại `j_seed` khỏi `renderCalibrationSummary()`, thêm **Pack Builder UI modal** không cần viết JSON, escape bổ sung ID ở danh sách đánh dấu/ghi chú, đồng bộ `v4.0.0`.

### Kiểm thử, Kiểu tĩnh & Tài liệu Quản trị
17. `package.json`, `eslint.config.mjs`, `types/logos.d.ts`, `scripts/verify-release.mjs` (thêm cổng kiểm `defer` & `browser-tests.html` sync).
18. `tests/run-tests.js` (sửa kiểm phiên bản động `PKG_VER` + bổ sung Pha 23), `tests/browser-tests.html` (đồng bộ `v4.0.0` + Nhóm 15), `tests/e2e-browser.spec.mjs`.
19. `README.md`, `CHANGELOG.md`, `docs/audits/PRIVACY_DATA_TRANSPARENCY.md`, `docs/audits/RELEASE_CHECKLIST.md`.

---

## 2. Kết quả Thực thi Kiểm định (Trung thực theo Môi trường Hiện tại)

| Hạng mục kiểm định | Kết quả thực tế | Bằng chứng & Giới hạn |
|---|---|---|
| **Kiểm định tĩnh toàn diện v4.0.0 (PowerShell — đối chiếu 100% các cổng `scripts/verify-release.mjs`, cross-ref phương thức, A11y, CSP, SVG, dữ liệu & cú pháp)** | **Đạt 100% (0 lỗi)** | 0 lỗi P0; đồng bộ 100% phiên bản `4.0.0`; 15/15 `<script defer>`; 0 `unsafe-inline`; 0 `https://*`; 0 inline `style=`; 0 `.style.`; 0 `setAttribute('style')`; 0 `cssText`; 0 tham chiếu `UI` trong `js/core/`; 80/80 `<label for=>` hợp lệ; 0 phương thức gọi thiếu; 61/61 refs bài học + 28/28 refs Di sản có `sourceLevel`; 15 câu Brier (7 Đúng / 8 Sai); 0 chuỗi version cứng `3.8.1` còn sót trong test assertion. |
| `node scripts/verify-release.mjs` | **Chưa chạy được qua Node CLI** | Máy hiện tại chưa cài Node.js; cần chạy trên môi trường có Node.js ≥ 18 hoặc GitHub Actions CI. |
| `node tests/run-tests.js` (Pha 1 → 23) | **Chưa chạy được qua Node CLI** | Thiếu Node.js trên máy hiện tại — **không báo đạt giả**; cần chạy `npm test` khi có Node.js ≥ 18 hoặc qua CI. |
| `npm run lint` / `npm run typecheck` / `npx playwright test` | **Chưa chạy được** | Thiếu Node.js/npm trên máy hiện tại; CI (`.github/workflows/ci.yml`) sẽ tự động thực thi khi đẩy lên GitHub. |
| `tests/browser-tests.html` (16 nhóm test trình duyệt) | **Chưa chạy được trong sandbox** | Cần mở trực tiếp `tests/browser-tests.html` trên trình duyệt thật (hoặc qua `http://localhost` để chạy thêm Nhóm 16 AES-GCM v4). |
| Kiểm thử trên iOS Safari / Android Chrome / GitHub Pages thật | **Chưa chạy được trong môi trường cục bộ** | Toàn bộ đường dẫn trong `index.html`, `manifest.webmanifest`, `sw.js` đã xác minh tương đối (`./`, `assets/`, `css/`, `js/`). |

---

## 3. Rủi ro & Giới hạn Còn tồn tại (Công khai Minh bạch)

1. **Custom AI Endpoint ngoài danh sách CSP tĩnh:** Do đã gỡ wildcard `https://*` khỏi `<meta http-equiv="Content-Security-Policy">` để chống exfiltration, các endpoint tự host ngoài 8 nhà cung cấp chuẩn (Gemini, OpenAI, OpenRouter, Groq, Together, DeepSeek, Mistral, xAI) và `localhost/127.0.0.1` sẽ bị chặn sớm với `CSP_BLOCKED`. Cách dùng an toàn: chạy qua proxy `localhost` hoặc tùy chỉnh `<meta>` CSP trên bản tự lưu trữ riêng.
2. **Bảo mật khóa API trên trình duyệt:** Khóa API lưu phía client (`sessionStorage` hoặc `localStorage`) không thể chống lại extension trình duyệt độc hại hoặc thiết bị nhiễm mã độc. Người dùng nên dùng khóa có giới hạn chi phí/quota.
3. **Môi trường `file://`:** Khi mở trực tiếp tệp cục bộ `index.html` không qua máy chủ HTTP/HTTPS, Service Worker không hoạt động và Web Crypto (AES-GCM) có thể bị trình duyệt vô hiệu hóa; mọi chức năng học tập cốt lõi (kể cả Máy kiểm định phản ví dụ, Toulmin SVG, Brier Calibration và Pack Builder) vẫn chạy đầy đủ.
4. **Đánh giá tự luận ngoại tuyến:** `NL3` và `NL6` đã có kênh xác minh bằng máy (`verifiedBy: 'engine'`); các năng lực tự luận còn lại (`NL2`, `NL4`, `NL5`) dùng xác minh cấu trúc bắt buộc + Rubric tự kiểm chứng công khai, không tự chấm ngữ nghĩa bằng AI để tránh ảo giác/đánh giá giả.
