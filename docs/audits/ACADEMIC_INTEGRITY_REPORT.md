# LOGOS — ACADEMIC INTEGRITY & PHILOSOPHICAL VERIFICATION REPORT (PROMPT 2 — PHA 2A)

- **Phạm vi Pha 2A:** Chỉ kiểm chứng học thuật, nguồn sơ cấp/thứ cấp và lập đề xuất chỉnh sửa cho **Pha 2B**; **0 tệp mã nguồn hoặc dữ liệu bị chỉnh sửa trong pha này**.
- **Nguyên tắc kiểm chứng:** Ưu tiên văn bản gốc, nhà xuất bản đại học, Stanford Encyclopedia of Philosophy (SEP) và bài báo phản biện. Không lấy trang danh ngôn hay đầu ra AI làm nguồn sơ cấp; không bịa DOI, ISBN, số trang hay URL.
- **Triết lý:** Trung thực với tri thức quan trọng hơn bảo vệ một câu trích dẫn đẹp, kể cả khi câu nói hay quan điểm ấy thuộc chính LOGOS.

---

## 1. Thiết kế Metadata Nguồn gốc 7 Mức (Chống Chồng chéo Bộ 5 Nhãn UI)

Để tránh tạo 2 hệ thống nhãn song song gây rối giao diện:
- **Trên bề mặt thẻ/bài học:** Giữ nguyên bộ **5 nhãn nhận thức** `DATA.BADGES` (`verified`, `theory`, `hypothesis`, `debated`, `example`).
- **Trong dữ liệu nguồn & phần chú thích/mở rộng kiểm chứng (`<details>`):** Bổ sung trường chuẩn hóa `sourceLevel` thuộc bộ 7 mức `DATA.SOURCE_LEVELS`:
  1. `PRIMARY` — Văn bản gốc / nguồn sơ cấp đã xác minh (kèm tác phẩm, năm, vị trí chuẩn nếu có).
  2. `SECONDARY` — Nghiên cứu thứ cấp có căn cứ học thuật (SEP, NXB đại học, bài báo phản biện).
  3. `INTERPRETATION` — Diễn giải biên soạn / tổng hợp sư phạm (không phải trích nguyên văn).
  4. `PARAPHRASE` — Diễn ý hoặc bản dịch mở rộng, không phải nguyên văn gốc.
  5. `DISPUTED` — Còn tranh luận học thuật về tác giả, niên đại hoặc diễn giải.
  6. `UNVERIFIED` — Chưa tìm thấy bằng chứng văn bản gốc đáng tin cậy.
  7. `FICTION` — Tình huống minh họa hư cấu phục vụ sư phạm.

> **Lợi ích ngay lập tức:** Khắc phục tình trạng hiện nay ở v3.8.0 phải "mượn tạm" `badge: 'theory'` cho bản diễn ý Goethe (`heritage.js:1036`, `views-learn.js:391`) hoặc `badge: 'debated'` cho câu chưa có nguồn gốc Hy Lạp cổ của Diogenes (`heritage.js:1072`, `views-learn.js:434`).

---

## 2. Kiểm chứng Chi tiết 8 Trường hợp Bắt buộc (A → H)

### A. William James — *"A great many people think they are thinking when they are merely rearranging their prejudices."*
- **Vị trí hiện tại:** `js/ui/views-learn.js:324-326`, `js/data/heritage.js:1045-1055`.
- **Thực trạng v3.8.0:** Ghi *"Lưu hành trên báo chí Mỹ từ thập niên 1910 · Gán cho William James từ 1946"*, chú thích có nhắc Quote Investigator (2017) & *Respectfully Quoted* (1989); gắn `badge: 'debated'`.
- **Kết quả kiểm chứng học thuật:**
  - **Không có trong toàn bộ tác phẩm của William James** (được xác nhận trong tuyển tập *Respectfully Quoted: A Dictionary of Quotations Requested from the Congressional Research Service*, Thư viện Quốc hội Hoa Kỳ, 1989). Dù James có bàn ý gần tương tự về sức ì của định kiến cũ trong *Pragmatism* (1907), ông không hề viết câu này.
  - **Lỗi niên đại cần sửa trong v3.8.0:** Nguồn in sớm nhất được ghi nhận xuất hiện **trước thập niên 1910**, cụ thể trên tuần báo tôn giáo *Zion’s Herald* (Boston) ngày **7/11/1906**, dẫn lại lời phát biểu năm 1904 của Giám mục William Fitzjames Oldham: *"Some people think they are thinking when they are merely rearranging their prejudices."* Các biến thể khuyết danh tiếp tục lan truyền trên báo chí Mỹ (như *Buffalo Evening News* năm 1913) và bị gán nhầm cho nhiều nhân vật (Knute Rockne, William James, Edward R. Murrow) nhiều thập kỷ sau khi James mất (1910).
- **Đề xuất Pha 2B:**
  - Gắn `sourceLevel: 'UNVERIFIED'` cho **việc gán tên William James** (hoặc `DISPUTED` về nguồn gốc truyền miệng, nhưng khẳng định dứt khoát việc gán cho William James là **gán nhầm / không có cơ sở văn bản**).
  - Cập nhật `sourceLabel`, `origNote`, `verifyNote` theo mốc sơ cấp *Zion’s Herald* (7/11/1906, dẫn lại W. F. Oldham) và *Respectfully Quoted* (Library of Congress, 1989) — bỏ cách dẫn Quote Investigator như nguồn chính.
  - Ở Manifesto (`views-learn.js:326`), sửa ngắn gọn thành: `— Gán nhầm cho William James (bản in sớm nhất: Zion’s Herald, 1906 · Chưa xác minh gốc sơ cấp)`.

---

### B. Diogenes — *"One original thought is worth a thousand mindless quotings."*
- **Vị trí hiện tại:** `js/ui/views-learn.js:431-435`, `js/data/heritage.js:1069-1079`.
- **Thực trạng v3.8.0:** Ghi *"chưa thấy nguyên văn Hy Lạp cổ"*, nhắc William Safire (2001); gắn `badge: 'debated'`.
- **Kết quả kiểm chứng học thuật:**
  - Diogenes thành Sinope (thế kỷ IV TCN) **không để lại tác phẩm triết học nào còn tồn tại**; hầu hết giai thoại về ông đến từ các nguồn thứ cấp về sau, chủ yếu là Quyển VI bộ *Lives and Opinions of Eminent Philosophers* của Diogenes Laërtius.
  - **Không tìm thấy bất kỳ nguyên văn tiếng Hy Lạp cổ nào** tương ứng câu *"One original thought is worth a thousand mindless quotings"* trong Diogenes Laërtius hay các tuyển tập cổ đại còn lưu lại.
  - Dạng tiếng Anh hiện đại xuất hiện trong các tuyển tập danh ngôn cuối thế kỷ XX – đầu XXI (như William Safire, *Let a Simile Be Your Umbrella*, 2001) và lan rộng qua văn hóa đại chúng (tranh tường Banksy năm 2014).
- **Đề xuất Pha 2B:**
  - Gắn rõ **`sourceLevel: 'UNVERIFIED'`** (chưa có bằng chứng sơ cấp Hy Lạp cổ) cả trong `heritage.js` và phần chú thích kiểm chứng ở cuối Manifesto (`views-learn.js:434`).
  - Giữ câu kết ở Manifesto vì giá trị tự phản tỉnh phù hợp triết lý LOGOS, nhưng ghi minh bạch là **câu lưu hành hiện đại chưa xác minh nguồn Hy Lạp cổ** thay vì gắn nhãn "Còn tranh luận" dễ gây hiểu nhầm rằng học giới đang tranh cãi giữa hai dị bản cổ.

---

### C. Johann Wolfgang von Goethe — *„Alles Gescheite ist schon gedacht worden, man muß nur versuchen, es noch einmal zu denken.“*
- **Vị trí hiện tại:** `js/ui/views-learn.js:388-392`, `js/data/heritage.js:1033-1043`.
- **Thực trạng v3.8.0:**
  - `heritage.js:1035` và `views-learn.js:391` đều ghi xuất xứ là **"di cảo 1833"** (*Maximen und Reflexionen*, 1833).
  - Trang Manifesto (`views-learn.js:389-391`) **chỉ hiển thị bản diễn giải tiếng Anh mở rộng** (*"All truly wise thoughts have been thought already thousands of times..."*) mà không đưa nguyên văn tiếng Đức, đồng thời gắn lệch `badge: 'theory'` ("Lý thuyết học thuật").
- **Kết quả kiểm chứng học thuật:**
  - **Nguyên văn tiếng Đức (`PRIMARY`):** *„Alles Gescheite ist schon gedacht worden, man muß nur versuchen, es noch einmal zu denken.“* (Dịch sát nghĩa: *“Mọi điều sáng suốt đều đã được nghĩ ra, ta chỉ cần cố gắng suy nghĩ lại nó một lần nữa.”*)
  - **Lỗi niên đại xuất bản đầu tiên:** Câu này được Goethe công bố **khi còn sống** trong bản mở rộng năm **1829** của tiểu thuyết *Wilhelm Meisters Wanderjahre* (mục *„Betrachtungen im Sinne der Wanderer“*), sau đó mới được in lại trong tuyển tập di cảo *Maximen und Reflexionen* (1833).
  - Bản tiếng Anh quen thuộc (*"All truly wise thoughts have been thought already thousands of times; but to make them truly ours, we must think them over again honestly, till they take root in our personal experience"*) là **bản diễn giải/phóng tác mở rộng (`PARAPHRASE`)**, thêm nhiều hình ảnh không có trong câu gốc 14 từ của Goethe.
- **Đề xuất Pha 2B:**
  - Tách rạch ròi 3 lớp trong cả `heritage.js` (`hq_goethe`) và Manifesto (`views-learn.js:388-392`):
    1. **Nguyên văn tiếng Đức (`PRIMARY`):** *„Alles Gescheite ist schon gedacht worden, man muß nur versuchen, es noch einmal zu denken.“* (*Wilhelm Meisters Wanderjahre*, 1829; in lại trong *Maximen und Reflexionen*, 1833).
    2. **Bản dịch sát nghĩa tiếng Việt:** *“Mọi điều sáng suốt đều đã được nghĩ ra, ta chỉ cần cố gắng suy nghĩ lại nó một lần nữa.”*
    3. **Bản diễn giải mở rộng phổ biến (`PARAPHRASE`):** giữ bản diễn ý quen thuộc nhưng ghi rõ là **diễn giải mở rộng** chứ không phải dịch sát nguyên văn.
  - Sửa `badge` từ `'theory'` sang `'verified'` (cho phần nguyên văn 1829) kèm `sourceLevel: 'PRIMARY'` cho nguyên văn Đức và `paraphraseLevel: 'PARAPHRASE'` cho bản tiếng Anh mở rộng.

---

### D. Paideia (Hy Lạp cổ đại vs Giáo dục khai phóng hiện đại)
- **Vị trí hiện tại:** `js/ui/views-learn.js:259`.
- **Thực trạng v3.8.0:** Viết: *"Trong triết học Hy Lạp cổ đại, Paideia thể hiện một quan niệm giáo dục rộng hơn việc truyền đạt kiến thức: đó còn là quá trình hình thành nhân cách và chuẩn bị con người tham gia vào đời sống cộng đồng."*
- **Kết quả kiểm chứng học thuật:**
  - Theo sử học cổ đại (tiêu biểu là Werner Jaeger, *Paideia: The Ideals of Greek Culture*), *paideia* gắn hữu cơ với thể chế thành bang (*polis*) Hy Lạp cổ đại và lý tưởng công dân *kalos kagathos*.
  - Tuy nhiên, *paideia* cổ đại mang tính **loại trừ xã hội rõ rệt**: chủ yếu dành cho **công dân nam giới tự do** (dựa trên thời gian nhàn rỗi *schole* được nâng đỡ bởi nền kinh tế chiếm hữu nô lệ), loại trừ phụ nữ, nô lệ và ngoại kiều (*metics*).
  - Do đó, tuy truyền cảm hứng cho truyền thống giáo dục khai phóng, *paideia* cổ đại **không đồng nhất hoàn toàn** với giáo dục khai phóng hiện đại (vốn dựa trên bình đẳng phổ quát và quyền con người).
- **Đề xuất Pha 2B:**
  - Bổ sung 1 câu súc tích ngay tại `views-learn.js:259` đặt *Paideia* vào đúng bối cảnh thành bang (*polis*) Hy Lạp cổ đại (gắn với nam công dân tự do, loại trừ nô lệ và phụ nữ) và nêu rõ **không nên đồng nhất hoàn toàn** với giáo dục khai phóng bình đẳng hiện đại. Gắn chú thích `sourceLevel: 'SECONDARY'`.

---

### E. Socrates & Plato (Phân biệt 3 lớp: Socrates lịch sử · Nhân vật trong đối thoại Plato · Triết học riêng của Plato)
- **Vị trí hiện tại:** `js/ui/views-learn.js:224-225`, `js/data/core.js:97-99`, `js/data/heritage.js:157-166`, `js/data/lessons.js:491, 557`.
- **Thực trạng v3.8.0:**
  - `views-learn.js:225` ghi *"— Socrates, theo Plato, Apology (diễn ý)"* (khá cẩn thận, nhưng thiếu vị trí chuẩn `38a` và chưa nêu vấn đề Socrates).
  - `core.js:97-99` (mục Socrates trong 7 nhà tư tưởng Manifesto) gán thẳng câu và phương pháp cho Socrates mà chưa phân biệt Socrates lịch sử với nhân vật Socrates do Plato viết.
  - `heritage.js:163-165` có nhắc *Apology*, *Republic* và phê phán kiểm duyệt nghệ thuật của Plato, nhưng chưa giải thích rõ sự khác biệt giữa đối thoại thời kỳ đầu và thời kỳ giữa của Plato.
- **Kết quả kiểm chứng học thuật (SEP — *Socrates* & *Plato*):**
  - **Vấn đề Socrates (Socratic Problem):** Socrates lịch sử (k. 470–399 TCN) **không viết sách**. Ta chỉ biết ông qua các nguồn khác nhau (Plato, Xenophon, Aristophanes, và sau đó là Aristotle).
  - Câu nổi tiếng trong *Apology* **38a** (*ho de anexetastos bios ou biōtos anthrōpō* — *"một cuộc đời không được suy xét thì không đáng sống đối với một con người"*) thuộc nhóm đối thoại sớm của Plato, thường được học giới xem là gần với tinh thần chất vấn (*elenchos*) của Socrates lịch sử hơn, nhưng vẫn là **tái hiện văn học của Plato**.
  - Ở các đối thoại thời kỳ giữa (*Republic*, *Phaedo*, *Symposium*), nhân vật "Socrates" trở thành người phát ngôn cho **học thuyết riêng của Plato** (Thuyết Ý niệm/Forms, linh hồn ba phần, nhà nước triết gia–vua và kiểm duyệt nghệ thuật) — điều mà chính Aristotle xác nhận Socrates lịch sử không chủ trương.
- **Đề xuất Pha 2B:**
  - Cập nhật `views-learn.js:225` (ghi rõ `Plato, Apology 38a`), bổ sung 1–2 câu chuẩn xác vào `core.js:98` và `heritage.js:163-166` tách bạch 3 lớp: (1) Socrates lịch sử (không để lại văn bản), (2) nhân vật Socrates trong đối thoại sớm của Plato (cùng nguồn đối chiếu Xenophon), và (3) hệ thống triết học–chính trị riêng của Plato ở đối thoại thời kỳ giữa (*Republic*).
  - Bổ sung liên kết SEP đã xác minh `https://plato.stanford.edu/entries/socrates/` vào tài liệu tham khảo của Bài `L4` (`lessons.js:557`). Gắn `sourceLevel: 'PRIMARY'` (cho trích *Apology* 38a) / `'SECONDARY'` (cho phân tích vấn đề Socrates).

---

### F. Nho học & Tống Nho (Khổng Tử/Tiên Tần · Hán Nho · Tống Nho Trình–Chu · Tranh luận lịch sử)
- **Vị trí hiện tại:** `js/ui/views-learn.js:263-271`, `js/data/core.js:105-106`, `js/data/heritage.js:9-85, 215-292`, `js/data/library-recall.js:670-677`.
- **Thực trạng v3.8.0:** Đã có cấu trúc phân tầng 5 tầng rất tốt (`c1`–`c5`) và hồ sơ Tống Nho 10 phương diện kèm SEP `zhu-xi`. Tuy nhiên có 3 chi tiết học thuật cần tinh chỉnh cho thật chính xác:
  1. `heritage.js:236`: Gán cặp phạm trù *Thiên mệnh chi tính* (hay *Thiên địa chi tính*) vs *Khí chất chi tính* chung cho "Trình Di, Chu Hi" trong mục Nội dung cốt lõi Tống Nho mà **thiếu tên Trương Tải (Zhang Zai, 1020–1077)** — người đặt nền tảng trực tiếp cho khái niệm *khí chất chi tính* (氣質之性), rồi mới được Trình Di phát triển và Chu Hi tổng hợp (xác minh qua SEP *Zhang Zai* & *Zhu Xi*).
  2. `heritage.js:67`: Câu chữ về Trình Di và tiết hạnh quả phụ (*"câu chữ của Trình Di về tiết hạnh bị đẩy lên cực đoan sau này"*) đúng hướng tổng quát, nhưng nên nêu rõ hơn **sự phức tạp lịch sử** được SEP/học giới ghi nhận: câu gốc của Trình Di (*"chết đói là việc nhỏ, thất tiết là việc lớn"*) đặt trong lập luận đạo đức nghiêm khắc về *Lý – Khí*, nhưng thực tế lịch sử cho thấy ngay chính Trình Di hay Chu Hi đôi khi vẫn chấp nhận sự linh hoạt (*quyền* — *quan*) trong hoàn cảnh khốn cùng; sự cứng nhắc cực đoan hóa chủ yếu gắn với thể chế hóa đạo đức và chính sách khen thưởng tiết phụ thời **Minh – Thanh**.
  3. `views-learn.js:268-270` (Manifesto): Trình bày Khổng Tử & *Nhân* khá tốt (đã cẩn thận về cấu tạo chữ 仁), nên thêm 1 câu ngắn nhắc người đọc tách Khổng Tử thời Xuân Thu (*Luận Ngữ*, do học trò biên tập qua nhiều thế hệ) khỏi các tầng Hán Nho và Tống Nho về sau.
- **Đề xuất Pha 2B:**
  - Bổ sung Trương Tải vào `heritage.js:236` và nêu rõ độ sắc thái giữa câu chữ nguyên gốc của Trình Di/Chu Hi với quá trình thể chế hóa Minh–Thanh ở `heritage.js:67, 254, 260`.
  - Thêm 1 câu phân tầng ngắn vào `views-learn.js:270`. Gắn `sourceLevel: 'SECONDARY'` / `'DISPUTED'` phù hợp.

---

### G. Phật học (Kinh điển sơ kỳ Nikāya · Abhidhamma · Theravāda/Mahāyāna · Tâm lý học hiện đại)
- **Vị trí hiện tại:** `js/data/core.js:113-114`, `js/data/heritage.js:86-148, 450-525`, `js/data/lessons.js:550`, `js/data/library-recall.js:689, 1644`.
- **Thực trạng v3.8.0:** Đã phân 4 tầng (`b1`–`b4`) và tránh cắt xén Kinh Kalama (`AN 3.65`). **Tuy nhiên**, có 3 chỗ diễn đạt **làm mờ ranh giới giữa đạo giải thoát cổ đại với khoa học thực nghiệm hiện đại**:
  - `heritage.js:101`: *"Chẩn đoán thực chứng về khổ đau (Tứ Diệu Đế)"*
  - `heritage.js:464`: *"Tìm con đường thực chứng giải thoát khỏi khổ đau tâm lý – hiện sinh (Dukkha)"*
  - `heritage.js:476`: *"Thực nghiệm nội quán"*
  - Đồng thời, ở `heritage.js:108-117` (Tầng 2) và `heritage.js:122-132` (Tầng 3), chưa nêu rõ tên nhánh **Theravāda** song song với **Mahāyāna** trong mạch tiến triển, và `heritage.js:515-524` chưa có liên kết SEP đã xác minh (`buddha`, `abhidharma`).
- **Kết quả kiểm chứng học thuật (SEP — *Buddha* & *Abhidharma*; Bhikkhu Bodhi *AN 3.65*):**
  - Kinh điển sơ kỳ (*Nikāya* / *Āgama*) có mục tiêu cốt lõi là **giải thoát (soteriology)** khỏi khổ đau (*dukkha*) và luân hồi (*saṃsāra*) hướng tới *Nibbāna* — mang tinh thần kiểm nghiệm theo trải nghiệm và hệ quả đạo đức (thiện/bất thiện), **không phải** "khoa học thực nghiệm" theo chuẩn thực nghiệm định lượng hiện đại.
  - *Abhidhamma / Abhidharma* là truyền thống phân tích kinh viện hậu kỳ (phát triển rõ ở Theravāda và Sarvāstivāda), chia tách dòng tâm thức thành các *dhamma/cetasika* sát-na — có điểm tương đồng thú vị với tâm lý học mô tả hiện đại, nhưng vẫn phục vụ khung giải thoát truyền thống.
  - Các ứng dụng thế tục hiện đại (MBSR, ACT, chánh niệm lâm sàng) là **diễn giải và chuyển hóa lâm sàng đương đại** (mục tiêu sức khỏe tâm thần thế tục), cần tách bạch dứt khoát khỏi tín ngưỡng/giáo lý tôn giáo.
- **Đề xuất Pha 2B:**
  - Thay các cụm dễ gây hiểu lầm khoa học hóa (*"chẩn đoán thực chứng"*, *"thực nghiệm nội quán"*) ở `heritage.js:101, 464, 476` bằng diễn đạt chính xác học thuật: **khung tu tập/giải thoát dựa trên tự quán sát trải nghiệm và hệ quả thiện–bất thiện**, tách rõ mục tiêu giải thoát cổ đại (*Nikāya*, *Abhidhamma*, truyền thống *Theravāda* / *Mahāyāna*) khỏi các nghiên cứu tâm lý học lâm sàng hiện đại.
  - Bổ sung 2 liên kết SEP đã xác minh `https://plato.stanford.edu/entries/buddha/` và `https://plato.stanford.edu/entries/abhidharma/` vào `heritage.js:515-524`. Gắn `sourceLevel: 'PRIMARY'` (cho *AN 3.65*) / `'SECONDARY'` (cho diễn giải lịch sử–triết học).

---

### H. Khẳng định Khoa học & Điểm mù Thiên kiến (Bias Blind Spot) + Rà soát Dữ liệu Bổ sung
- **Vị trí cần sửa trực tiếp:**
  1. **`js/ui/views-learn.js:348` (Manifesto — Lỗi suy diễn quá nghiên cứu gốc, P1):**
     - *Hiện tại:* *"nghiên cứu thực nghiệm cho thấy năng lực phân tích cao thậm chí có thể khiến ta dán nhãn người khác nhanh hơn trong khi mù trước thiên kiến của chính mình."*
     - *Kiểm chứng (Pronin, Lin & Ross, 2002; West, Meserve & Stanovich, 2012, JPSP 103(3), 506–519):* West et al. (2012) phát hiện mức độ tinh thông nhận thức (cognitive sophistication) **không làm giảm** Điểm mù Thiên kiến, và trên một số thiên kiến nhận thức cổ điển còn có **tương quan thuận nhẹ** với khoảng cách tự đánh giá thiên kiến (bản thân ít lệch hơn người khác). Tuy nhiên, đây là **kết quả tương quan trên thang tự báo cáo trong mẫu sinh viên**, **không** chứng minh người có nhận thức cao "chắc chắn phán xét/dán nhãn người khác nhanh hơn" trong tranh luận đời thực.
     - *Đề xuất Pha 2B:* Sửa `views-learn.js:348` cho khớp chính xác phạm vi West et al. (2012) và đồng nhất với `lessons.js:1222, 1274`: *"nghiên cứu thực nghiệm cho thấy năng lực tư duy phân tích cao không tự động làm giảm Điểm mù Thiên kiến (và trong một số khảo sát còn gắn với khoảng cách tự đánh giá mình khách quan hơn người khác rộng hơn — dù cơ chế giải thích vẫn cần nghiên cứu thêm)."*
  2. **`js/data/heritage.js:1058-1065` (`hq_patton` — Patton / Walter Lippmann 1915):**
     - *Kiểm chứng:* Xác minh đúng câu của Walter Lippmann (*"Where all think alike, no one thinks very much"*) nằm trong tác phẩm ***The Stakes of Diplomacy*** **(1915)**. Hiện `heritage.js:1062` chỉ ghi `Walter Lippmann (1915)` mà thiếu tên sách và trích Quote Investigator (2022).
     - *Đề xuất Pha 2B:* Bổ sung tên tác phẩm gốc *The Stakes of Diplomacy* (1915) của Walter Lippmann, gắn `sourceLevel: 'DISPUTED'` (gán cho Patton là thứ cấp/truyền miệng qua Porter B. Williamson 1979; tiền thân sơ cấp xác minh là Lippmann 1915).
  3. **`js/data/heritage.js:1012` (Hồ sơ Lê Quý Đôn — tài liệu tham khảo Kelly & Reid 1998):**
     - *Kiểm chứng:* Đã xác minh cuốn *Asian Freedoms: The Idea of Freedom in East and Southeast Asia* (David Kelly & Anthony Reid, eds., Cambridge University Press, 1998) **thực sự có chương của Alexander Woodside** (*"Freedom and Elite Political Theory in Vietnam Before the French"*) bàn trực tiếp về Lê Quý Đôn và *Vân đài loại ngữ*.
     - *Đề xuất Pha 2B:* Ghi rõ tên tác giả chương & tên chương (`Alexander Woodside (1998). "Freedom and Elite Political Theory in Vietnam Before the French", in David Kelly & Anthony Reid (eds.), Asian Freedoms...`) thay vì chỉ ghi tên chủ biên.
  4. **`js/data/lessons.js` (L1–L14) & `js/data/library-recall.js`:**
     - Qua đối chiếu hệ thống các `researchNote` và `refs`: các bài học (`L3` Wason 1960 / Klayman & Ha 1987, `L5` System 1/2 tranh luận, `L6` Open Science Collaboration 2015, `L8` Bail 2018 & Flaxman 2016, `L11` West et al. 2012, `L12` Snow 1854 / Card & Krueger 1994, `L13` Robinson 1950, `L14` Nyhan & Reifler 2010 vs Wood & Porter 2019) và khái niệm (`dunning_kruger`, `loss_aversion`, `groupthink`, `conjunction_fallacy`) **đều đã phân biệt tương quan vs nhân quả, giả thuyết vs tổng quan và giữ giọng chừng mực tốt**.
     - *Đề xuất Pha 2B:* Gắn `sourceLevel` chuẩn hóa cho `DATA.HERITAGE_QUOTES` (5 trích dẫn), `DATA.HERITAGE_TRADITIONS` / `HERITAGE_PROFILES` refs, và các `caseStudy` / `examples` minh họa hư cấu (`FICTION`) + tài liệu tham khảo `LESSONS.refs` (`PRIMARY` / `SECONDARY`), hiển thị gọn trong khung chú thích kiểm chứng mà **không làm rối bộ 5 nhãn bề mặt**.

---

## 3. Tóm tắt Kế hoạch Chỉnh sửa Dự kiến cho Pha 2B (Chờ Duyệt)

1. **`js/data/core.js` & `types/logos.d.ts`:** Thêm `DATA.SOURCE_LEVELS` (7 mức chuẩn hóa: `PRIMARY`, `SECONDARY`, `INTERPRETATION`, `PARAPHRASE`, `DISPUTED`, `UNVERIFIED`, `FICTION`) không thay đổi 5 nhãn bề mặt `DATA.BADGES`.
2. **`js/data/heritage.js`:**
   - Cập nhật 5 trích dẫn `HERITAGE_QUOTES` với `sourceLevel` chính xác (Bacon `PRIMARY`, Goethe `PRIMARY` 1829 + `PARAPHRASE` cho bản mở rộng, James `UNVERIFIED` cho việc gán tác giả + mốc *Zion's Herald* 7/11/1906, Patton `DISPUTED` + *The Stakes of Diplomacy* 1915, Diogenes `UNVERIFIED`).
   - Tinh chỉnh `w1` (Socrates–Plato), `c4` & `song_neo` (Trương Tải, sắc thái Trình Di/Chu Hi vs Minh–Thanh), `b1–b4` & `early_buddhism` (bỏ khoa học hóa giáo lý giải thoát, phân biệt Theravāda/Mahāyāna/tâm lý học hiện đại, thêm 2 link SEP đã xác minh `buddha` & `abhidharma`), và hoàn thiện trích dẫn Woodside (1998) cho `le_quy_don`.
3. **`js/data/core.js` (`MANIFESTO_THINKERS`) & `js/ui/views-learn.js` (Manifesto):**
   - Giữ nguyên tinh thần tự do trí tuệ của Manifesto; chỉ sửa đúng 6 điểm học thuật đã xác minh: (1) *Apology 38a* & phân biệt Socrates–Plato, (2) bối cảnh *polis* của *Paideia*, (3) phân tầng ngắn cho Nho học, (4) William James 1906, (5) Goethe nguyên văn Đức 1829 tách bạch bản diễn ý mở rộng, (6) Diogenes `UNVERIFIED`, và (7) sửa lỗi suy diễn quá đà ở đoạn Bias Blind Spot (`views-learn.js:348`).
4. **`js/data/lessons.js`:** Thêm SEP `socrates` ở `L4` (`lessons.js:557`) và gắn `sourceLevel` chuẩn cho `refs`/`caseStudy` cần thiết (giữ nguyên 100% ID bài học/khái niệm).
5. **`js/ui/shell.js` & `js/ui/view-heritage.js` & `js/ui/views-learn.js`:** Thêm helper `UI.sourceLevelNote(level)` hiển thị tinh gọn bên trong phần chú thích kiểm chứng / `<details>` (không thêm badge thứ 2 lên bề mặt thẻ), thêm giải thích 7 mức nguồn gốc trong tab Quy ước của Modal.
6. **`tests/run-tests.js` & `tests/browser-tests.html`:** Bổ sung kiểm thử xác minh 7 mức `SOURCE_LEVELS`, các sửa đổi học thuật (Goethe 1829, James 1906, Diogenes `UNVERIFIED`, Bias Blind Spot, không hỏng ID, 0 inline style).

---
*Kết thúc Pha 2A (chưa sửa mã nguồn). Chờ người dùng duyệt báo cáo này để triển khai Pha 2B.*

---

## 4. Kết quả Triển khai Pha 2B (Đã Hoàn tất)

- **Tệp đã cập nhật:**
  1. `js/data/core.js`: thêm `DATA.SOURCE_LEVELS` (7 mức `PRIMARY` → `FICTION`), cập nhật mục Socrates & Đức Phật trong `MANIFESTO_THINKERS`.
  2. `js/data/heritage.js`: cập nhật 5 trích dẫn `HERITAGE_QUOTES` (Bacon `PRIMARY`, Goethe 1829 `PRIMARY` + `PARAPHRASE`, James `UNVERIFIED` + *Zion’s Herald* 7/11/1906 / Oldham, Patton `DISPUTED` + Lippmann *The Stakes of Diplomacy* 1915, Diogenes `UNVERIFIED`), bổ sung Trương Tải cho Tống Nho, sắc thái lịch sử Trình Di vs Minh–Thanh, bỏ cách gọi khoa học hóa giáo lý giải thoát ở Phật học, bổ sung 2 link SEP đã xác minh (`buddha`, `abhidharma`), và chuẩn hóa trích dẫn Alexander Woodside (1998) cho Lê Quý Đôn.
  3. `js/data/lessons.js`: bổ sung SEP `socrates` và `sourceLevel` cho tài liệu `L4`, `L11`, giữ nguyên 100% ID bài học/khái niệm.
  4. `js/ui/shell.js`, `js/ui/views-learn.js`, `js/ui/view-heritage.js`: thêm `UI.sourceLevelNote()` hiển thị gọn trong chú thích kiểm chứng/mở rộng `<details>` (giữ nguyên bộ 5 nhãn bề mặt `DATA.BADGES`), cập nhật Manifesto (*Apology 38a*, *Paideia*, phân tầng Nho học, James 1906, Goethe nguyên văn Đức 1829, Patton 1915, Diogenes `UNVERIFIED`, và sửa lỗi Bias Blind Spot khớp West et al. 2012).
  5. `types/logos.d.ts`, `tests/run-tests.js` (Pha 21), `tests/browser-tests.html` (Nhóm 13).
- **Kết quả kiểm định:**
  - Kiểm định tĩnh PowerShell (`PROMPT2B_STATIC_GATE`): **103/103 đạt (0 lỗi)** — xác nhận 0 inline `style=`, 0 `.style.`, 0 `UI` trong `js/core/`, 0 `<label>` thiếu `for=`, 21/21 liên kết `sepUrl` hợp lệ `https://plato.stanford.edu/entries/...`, giữ nguyên 100% ID dữ liệu.
  - Giới hạn môi trường: `node` chưa cài trên máy và `tests/browser-tests.html` chưa chạy được qua Edge headless trong sandbox (giữ minh bạch không báo đạt giả).

*Hoàn tất Prompt 2 (2A + 2B). Dừng lại chờ người dùng duyệt trước khi chuyển sang Prompt 3.*
