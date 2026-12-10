# LOGOS — Quy tắc làm việc cho AI

## Dự án là gì
LOGOS là web học tư duy phản biện, logic hình thức, di sản triết học và ôn tập ngắt quãng.
Viết bằng HTML/CSS/JS thuần, không cần build. Mở thẳng `index.html` (file://) là chạy.

## Bản nào là bản chính
- Thư mục này là **bản làm việc chính**. Số phiên bản thật nằm trong `package.json`.
- Các file `.zip` trong `Documents` và trên Google Drive (thư mục `Logos`) chỉ là **bản lưu**. Không lấy chúng làm bản gốc khi chưa hỏi người dùng.
- Khi người dùng nói "bản mới nhất", hãy đối chiếu số phiên bản trong `package.json`, rồi nói rõ bạn đang dùng bản nào.

## Quy tắc cứng (không được phá)
1. Giữ nguyên cách chạy zero-build: mở `index.html` trực tiếp phải chạy được, và chạy được ở đường dẫn con (GitHub Pages).
2. Giữ CSP nghiêm: không dùng `unsafe-inline`, không viết `style="..."` trong HTML hay template, không sửa `.style.` bằng JS. Dùng class trong `css/styles.css`.
3. `js/core/` không được gọi `UI`. Muốn báo cho giao diện thì phát sự kiện qua `BUS` (`js/core/events.js`).
4. Tương thích ngược dữ liệu cũ (`logos_v12_state`) và định dạng sao lưu mã hóa. Không xóa hay ghi đè dữ liệu người dùng.
5. Không bịa trích dẫn, nguồn, DOI hay số trang. Nội dung chưa kiểm chứng phải ghi là chưa kiểm chứng.

## Cách làm việc
- Chỉ sửa đúng phần được yêu cầu. Việc lớn thì hỏi trước.
- Máy này **chưa cài Node.js**. Dùng trình duyệt Edge headless và PowerShell để kiểm tra. Đừng chạy `npm` hay `node`.
- Sau khi sửa, kiểm tra bằng `tests/browser-tests.html` và các mục trong `scripts/verify-release.mjs`.
- Chỉ báo "đã đạt" khi đã chạy thật. Việc nào không chạy được thì nói rõ.
- Không tự xóa file của người dùng. Muốn xóa phải hỏi, ưu tiên đưa vào Thùng rác.
- Không tự tăng số phiên bản khi người dùng chưa đồng ý.

## Cách báo cáo
Trả lời bằng tiếng Việt, ngắn gọn. Nêu: đã sửa file nào, đã kiểm tra thế nào, còn giới hạn gì.
