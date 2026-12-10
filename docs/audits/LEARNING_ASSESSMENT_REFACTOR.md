# LOGOS — LEARNING ASSESSMENT & COMPETENCY REFACTOR (PROMPT 1)

- **Nền triển khai:** `LOGOS_modular_v3.8.0` (giữ nguyên số phiên bản `3.8.0` trong quá trình cải tiến; mục tiêu phát hành cuối sau Prompt 3 là `v3.8.1`).
- **Kiến trúc & Luật cứng:** Zero-build (`file://` + subpath), strict CSP (0 inline `style=`, 0 `.style.`), phân tầng một chiều (`js/core/` không gọi `UI`, phát sự kiện `assessment:updated` qua `BUS`), tương thích ngược 100% với `logos_v12_state` và sao lưu mã hóa AES-GCM v4.

---

## 1. Hệ thống Cũ vs Hệ thống Mới (3 Tầng Minh bạch)

| Khía cạnh | Hệ thống cũ (`schemaVersion: 2`) | Hệ thống mới (`schemaVersion: 3`) |
|---|---|---|
| **Chỉ số tổng hợp** | Nhãn `Đầu ra /100` (`outcomeScore`) gộp bài hoàn thành (40%) + Lab (25%) + Nhật ký (15%) + Recall (20%). | **Tầng 1 — Chỉ số hoạt động học tập (`/100`)**: giữ hàm tương thích ngược `STORE.calcLearningActivity()` (có trường `outcomeScore`), kèm chú thích rõ đây là mức độ tham gia/luyện tập, **không phải** điểm thành thạo. |
| **Tiến độ học tập** | Gộp chung trong thanh tiến trình và `Đầu ra /100`. | **Tầng 2 — Tiến độ học tập**: hiển thị tách bạch bài đã xong / đang học / còn lại, thẻ cần ôn và số ghi chép — không suy diễn tiến độ thành năng lực. |
| **Năng lực thực sự** | Không đo; Thử thách Logic mất tiến độ khi reload. | **Tầng 3 — 6 Năng lực được chứng minh (Rubric 0–3)**: gắn trực tiếp vào 4 điểm thực hành hiện có (Bài học Tab 5, Xưởng Logic, Phòng Thí nghiệm, Nhật ký hiệu chỉnh) + bền hóa Thử thách Logic. |
| **Heatmap 91 ngày** | Lệch nhãn thứ `T2/T4/T6` vào 6/7 ngày trong tuần (`BUG-1`). | Căn ô theo đúng `d.getDay()` (`data-dow="1"` luôn khớp Thứ 2). |

---

## 2. Sáu Năng lực & Rubric 4 Mức (0–3)

### Sáu Năng lực Được Chứng Minh (`DATA.COMPETENCIES`)
1. **NL1 (`c1_premises`) — Nhận diện tiền đề và kết luận:** Xưởng Logic (Thử thách cấu trúc) & Toulmin (Claim–Grounds–Warrant).
2. **NL2 (`c2_fact_infer`) — Phân biệt sự kiện, suy luận và ý kiến:** Bài học (Tab 5 + Rubric) & Tình huống Lab (Nhận định + Lý lẽ khác biệt).
3. **NL3 (`c3_falsifier`) — Tìm kiếm phản chứng và phản ví dụ:** Thử thách Logic (phản ví dụ tự xác nhận) & trường `Falsifier` / điều kiện đổi ý (Lab, Vấn đề cá nhân, Nhật ký, Di sản 9 bước).
4. **NL4 (`c4_assumptions`) — Nhận diện giới hạn & giả định ẩn của bản thân:** Thinking Lab (`hidden` + `steelman` + `check`), Vấn đề cá nhân (`warrant` + `rebuttal`) & Bài học Tab 5.
5. **NL5 (`c5_transfer`) — Vận dụng khung tư duy vào tình huống mới (Transfer):** Vấn đề cá nhân (Toulmin + SIFT), Hồ sơ Tiền tử thi & Bài tập 9 bước Di sản.
6. **NL6 (`c6_calibration`) — Điều chỉnh quan điểm có căn cứ:** Nhật ký hiệu chỉnh niềm tin (loại trừ hoàn toàn bản mẫu `j_seed`; yêu cầu bằng chứng mới thực chất + cập nhật quan điểm/mức chắc chắn).

### Rubric 4 Mức & Quy tắc Chống Đánh giá Giả
- **Mức 0 (`L0`) — Chưa đủ bằng chứng:** `< 2` bằng chứng độc lập hợp lệ (tối thiểu `>= 2` bằng chứng có `sourceKey` khác nhau). Không vẽ thanh/biểu đồ năng lực khi chưa đủ dữ liệu.
- **Mức 1 (`L1`) — Bước đầu (Emerging):** `>= 2` bằng chứng độc lập, trung bình `< 1.6`.
- **Mức 2 (`L2`) — Đang phát triển (Developing):** `>= 2` bằng chứng độc lập, trung bình `>= 1.6` đến `< 2.5` (hoặc chưa đạt điều kiện Mức 3).
- **Mức 3 (`L3`) — Thể hiện rõ (Demonstrated):** `>= 2` bằng chứng độc lập, trung bình `>= 2.5` và có ít nhất 2 bằng chứng đạt điểm rubric `3` (ghi rõ không đồng nhất với “chuyên gia”).
- **Chống đánh giá giả:**
  - Không tính: thời gian xem, bấm hoàn thành bài trống, độ dài ký tự, số lượt bấm Recall, số lượt chat AI, bản mẫu `j_seed`.
  - Lưu lặp lại cùng 1 bài/tình huống (`sourceKey`) ghi đè bản ghi cũ, không cộng dồn số bằng chứng.
  - Phản hồi AI công khai tiêu chí rubric, chỉ gợi mở tham khảo và **không** tự ý nâng bậc năng lực.

---

## 3. Thay đổi Schema & Migration (`schemaVersion: 2 → 3`)

Trong `js/core/store.js`:
- Bổ sung `STORE.MIGRATIONS[2]` nâng cấp không phá hủy từ `v2 → v3` (chuỗi đầy đủ `v0 → v1 → v2 → v3`), bảo toàn 100% dữ liệu cũ và không làm đột biến đối tượng đầu vào.
- Bổ sung 3 trường mới được chuẩn hóa & chặn biên (`MAX_LIST_ITEMS = 500`, chặn khóa prototype) trong `STORE.normalize()`:
  - `challengeProgress`: bền hóa lựa chọn, ghi chú phản ví dụ, trạng thái đối chiếu và xác nhận phản ví dụ của 12 Thử thách Logic.
  - `lessonRubrics`: lưu 3 tiêu chí tự kiểm chứng Rubric cho bài tập vận dụng Tab 5 từng bài học.
  - `competencyEvidence`: mảng bằng chứng hợp lệ (chỉ chấp nhận 6 `competencyId` chuẩn, 7 `sourceType` thực hành, `rubricScore` nguyên `1..3`, loại bỏ hoàn toàn nguồn `ai_chat` hoặc dữ liệu hỏng).
- `STORE.syncCompetencyEvidence()` đồng bộ tự động trước mỗi lần `STORE.save()` (nếu người học xóa bản ghi Nhật ký/Lab, bằng chứng tương ứng tự cập nhật sạch) và phát sự kiện `assessment:updated` qua `BUS`.

---

## 4. Danh sách Tệp đã Sửa

1. `js/data/core.js`: thêm `DATA.COMPETENCY_RUBRIC` (0–3) và `DATA.COMPETENCIES` (6 năng lực).
2. `js/core/store.js`: nâng `SCHEMA_VERSION: 3`, thêm `MIGRATIONS[2]`, chuẩn hóa 3 trường mới trong `normalize()`, thêm `calcLearningActivity()`, `deriveArtifactEvidences()`, `syncCompetencyEvidence()`, `evaluateCompetencies()`.
3. `js/ui/shell.js`: thêm `renderCompetencyPanel()`, `openCompetencyModal()`, đăng ký action/change mới, bền hóa `challengeProgress` & `lessonRubrics` trong `flushActiveInputs()`, tự đóng modal khi điều hướng.
4. `js/ui/views-learn.js`: tách 3 tầng ở QuickDashboard & `viewPath()`, thêm khung tự kiểm chứng Rubric 3 tiêu chí ở Bài học Tab 5.
5. `js/ui/view-logic.js`: bền hóa Thử thách Logic vào `STORE.state.challengeProgress`, thêm xác nhận phản ví dụ `NL3` và liên kết xem 6 năng lực.
6. `js/ui/view-lab.js`: bổ sung chú thích bằng chứng năng lực cho Lab/Custom/Pre-mortem và thông báo công khai giới hạn AI theo Rubric.
7. `js/ui/views-review.js`: sửa lỗi lệch nhãn thứ Heatmap 91 ngày (`BUG-1`), thêm nút mở Hồ sơ 6 năng lực và hướng dẫn `NL6` ở Nhật ký.
8. `css/styles.css`: thêm `.tier-strip`, `.tier-cell`, `.comp-grid`, `.comp-card`, `.rubric-box` (tương thích Dark Mode, Responsive và `forced-colors`).
9. `types/logos.d.ts`: cập nhật khai báo kiểu TypeScript cho `AppState`, `DATA`, `BUS` và 6 năng lực.
10. `tests/run-tests.js` & `tests/browser-tests.html`: cập nhật assertion nhãn mới/`schemaVersion: 3` và bổ sung Pha 20 / Nhóm 12 kiểm thử đầy đủ Prompt 1.

---

## 5. Kết quả Kiểm thử & Giới hạn Còn lại

| Kiểm thử | Kết quả | Ghi chú |
|---|---|---|
| Kiểm định tĩnh PowerShell (toàn bộ 8 Gate `verify-release.mjs` + kiểm tra 100% ánh xạ `data-act`/`data-in`/`data-chg` + 0 unescaped `data-a/b/c`) | **Đạt 236/236 (0 lỗi)** | Đã xác nhận 0 inline `style=`, 0 `.style.`, 0 tham chiếu `UI` trong `js/core/`, 0 `<label>` thiếu `for=`. |
| `node scripts/verify-release.mjs`, `node tests/run-tests.js`, `npm run lint`, `npm run typecheck` | **Chưa chạy được** | Máy hiện tại chưa cài Node.js. |
| `tests/browser-tests.html` | **Chưa chạy được trong sandbox** | Edge headless treo do giới hạn sandbox Chromium; người dùng có thể mở trực tiếp tệp `tests/browser-tests.html` trên trình duyệt máy để chạy trọn 12–13 nhóm test. |

**Giới hạn còn lại:**
- Đánh giá văn bản tự do trong môi trường zero-build ngoại tuyến dựa trên tính đầy đủ cấu trúc bắt buộc + rubric tự kiểm chứng trung thực của người học (không chấm điểm ngữ nghĩa tự động bằng mô hình máy học nhằm tránh đánh giá giả/ảo giác AI).
- Các hạng mục học thuật (Prompt 2) và bảo mật/CSP `connect-src`/Minh bạch dữ liệu/nâng phiên bản `v3.8.1` (Prompt 3) chưa đụng tới ở giai đoạn này.

---
*Hoàn tất Prompt 1. Dừng lại chờ người dùng kiểm tra và xác nhận trước khi chuyển sang Prompt 2A.*
