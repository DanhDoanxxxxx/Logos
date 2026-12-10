'use strict';

/* =========================================================================
   DATA (3/5): Di sản Tư tưởng (Nguyên tắc II-B — Phân tầng, 10 Phương diện & Trích dẫn)
   ========================================================================= */
Object.assign(DATA, {
      /* PRINCIPLE II-B: 3-TRADITION STRATIFICATION, 10 TEN-ASPECT PROFILES & VERIFIED QUOTES */
      HERITAGE_TRADITIONS: {
  "confucian": {
    "id": "confucian",
    "name": "Nho học (5 tầng)",
    "rule": "Phân biệt rõ Khổng Tử thời Xuân Thu, tranh luận Mạnh–Tuân, Hán Nho thể chế hóa, Tống–Minh Nho và biến thể Đông Á — không gộp thành một khối duy nhất.",
    "layers": [
      {
        "id": "c1",
        "period": "Tầng 1 · Thế kỷ VI–V TCN",
        "title": "Khổng Tử & Nho học Tiên Tần sơ kỳ",
        "badges": [
          "verified",
          "theory"
        ],
        "context": "Thời Xuân Thu, chế độ lễ nhạc nhà Chu rạn vỡ, chiến tranh liên miên. Khổng Tử tìm cách khôi phục trật tự đạo đức xã hội qua giáo dục và tu dưỡng nhân cách.",
        "texts": "Văn bản chính: Luận Ngữ (Analects) — do học trò và thế hệ kế tiếp ghi chép, biên tập lại sau khi Khổng Tử qua đời.",
        "core": "Đề cao Nhân (lòng nhân ái), Lễ (gắn với sự chân thành nội tâm), tinh thần “Hữu giáo vô loại” (giáo dục không phân biệt xuất thân) và cân bằng học với tư duy (“Học nhi bất tư tắc võng...”).",
        "critique": "Nhiều lời dạy mang tính đối thoại ngắn gọn theo ngữ cảnh cụ thể nên dễ bị hậu thế trích rời rạc. Cấu trúc tôn ti gia đình–xã hội thời cổ đại cũng mang những giới hạn khi đối chiếu với bình đẳng hiện đại.",
        "caution": "Không đồng nhất Khổng Tử thời Xuân Thu với thể chế quân chủ chuyên chế hay Tống Nho ra đời hơn 1.500 năm sau."
      },
      {
        "id": "c2",
        "period": "Tầng 2 · Thế kỷ IV–III TCN",
        "title": "Mạnh Tử & Tuân Tử — Tranh luận nội bộ Tiên Tần",
        "badges": [
          "verified",
          "debated"
        ],
        "context": "Thời Chiến Quốc bách gia tranh minh; nội bộ Nho học phát triển hai nhánh đối lập mạnh mẽ về bản tính con người và vai trò của pháp chế.",
        "texts": "Văn bản: Mạnh Tử (Mencius) và Tuân Tử (Xunzi).",
        "core": "Mạnh Tử chủ trương “Tính thiện” và tư tưởng “Dân vi quý, xã tắc thứ chi, quân vi khinh”. Tuân Tử chủ trương “Tính ác” (khuynh hướng ham lợi tự nhiên) nên nhấn mạnh học tập, Lễ và Pháp để uốn nắn hành vi.",
        "critique": "Mạnh Tử bị phản biện là lạc quan về năng lực tự tu dưỡng đạo đức của người cầm quyền; nhánh Tuân Tử ảnh hưởng đến các học trò Pháp gia (Hàn Phi Tử, Lý Tư) phát triển mô hình trị quốc khắc nghiệt.",
        "caution": "Sự đối lập Mạnh Tử – Tuân Tử cho thấy Nho học Tiên Tần không phải một khối giáo điều đơn nhất."
      },
      {
        "id": "c3",
        "period": "Tầng 3 · Thế kỷ II TCN – II CN",
        "title": "Hán Nho — Thể chế hóa & Chính trị Đế chế",
        "badges": [
          "verified",
          "debated"
        ],
        "context": "Nhà Hán thống nhất lãnh thổ rộng lớn sau sự sụp đổ của nhà Tần, cần một hệ tư tưởng hợp thức hóa trật tự trung ương tập quyền.",
        "texts": "Nhân vật tiêu biểu: Đổng Trọng Thư (Xuân Thu Phồn Lộ) thời Hán Vũ Đế.",
        "core": "Đưa Nho học thành quan học chính thống (sử học hiện đại cho rằng đây là quá trình dần dần qua nhiều thế hệ, không chỉ là một quyết định của Hán Vũ Đế), dung hợp với thuyết Âm dương – Ngũ hành, Thiên nhân cảm ứng và hệ thống hóa Tam cương (Quân–Thần, Phụ–Tử, Phu–Thê).",
        "critique": "Bước ngoặt chuyển Nho học từ một học phái giáo dục – đối thoại thành ý thức hệ nhà nước; quan hệ hai chiều có điều kiện thời Tiên Tần dần nghiêng mạnh về sự phục tùng một chiều.",
        "caution": "Nhiều quy chuẩn cứng nhắc hay bị quy cho “Khổng Tử” thực chất được thể chế hóa từ thời Hán Nho trở đi."
      },
      {
        "id": "c4",
        "period": "Tầng 4 · Thế kỷ XI–XVI",
        "title": "Tống–Minh Nho: Trình Chu Lý học & Tâm học",
        "badges": [
          "theory",
          "debated"
        ],
        "context": "Trước sức ảnh hưởng triết học sâu rộng của Phật giáo và Đạo giáo, các học giả đời Tống–Minh xây dựng hệ thống siêu hình học và tâm tính học tinh vi cho Nho học.",
        "texts": "Nhánh Lý học: Trình Hạo, Trình Di, Chu Hi (Tứ Thư Tập Chú). Nhánh Tâm học: Lục Cửu Uyên, Vương Dương Minh (Truyền Tập Lục).",
        "core": "Giá trị tích cực: Hệ thống hóa triết học Lý – Khí – Tâm – Tính; đề cao “Cách vật trí tri” (Chu Hi) và “Tri hành hợp nhất” (Vương Dương Minh); phát triển giáo dục thư viện Đông Á.",
        "critique": "Vấn đề cần phản biện: Cách diễn giải khắt khe quan hệ “Thiên lý – Nhân dục”; nguy cơ tuyệt đối hóa chuẩn mực đạo đức; các phát biểu khắt khe về tiết hạnh quả phụ (câu nói của Trình Di thường được trích về sau, dù sử liệu cho thấy chính Trình Di hay Chu Hi vẫn đôi khi chấp nhận linh hoạt trong hoàn cảnh khốn cùng, còn sự cực đoan hóa chủ yếu gắn với thể chế hóa đạo đức và khen thưởng tiết phụ thời Minh – Thanh); và sự xơ cứng học thuật khi triều đình độc tôn kinh điển qua khoa cử.",
        "caution": "Phân biệt đóng góp triết học của từng học giả với cách bộ máy khoa cử phong kiến độc tôn hóa kinh điển."
      },
      {
        "id": "c5",
        "period": "Tầng 5 · Tiếp biến Khu vực",
        "title": "Biến thể Nho giáo tại Việt Nam, Triều Tiên & Nhật Bản",
        "badges": [
          "verified",
          "debated"
        ],
        "context": "Khi truyền sang các nước Đông Á, Nho giáo tương tác sâu với tín ngưỡng bản địa, Phật giáo, Đạo giáo và cấu trúc làng xã từng quốc gia.",
        "texts": "Ví dụ: Các sĩ phu Việt Nam (Chu Văn An, Nguyễn Trãi, Lê Quý Đôn) cùng Quốc triều hình luật; Tống Nho Triều Tiên (Yi Hwang, Yi I); Cổ học phái & Dương Minh học Nhật Bản thời Edo.",
        "core": "Tại Việt Nam, Nho giáo hòa quyện trong cấu trúc Tam giáo và luật tục bản địa (Quốc triều hình luật vẫn bảo lưu nhiều quyền tài sản của phụ nữ khác với khuôn mẫu thuần Tống Nho). Tại Nhật Bản, nhiều học giả bản địa phê phán mạnh Tống Nho để quay về văn bản cổ.",
        "critique": "Ở nhiều giai đoạn, Nho học quan phương cũng gắn với tư duy bảo thủ, nặng từ chương khoa cử và duy trì bất bình đẳng thứ bậc.",
        "caution": "Không quy mọi thành tựu lẫn mọi hạn chế của xã hội phong kiến cho một nhãn gọi chung là “Nho giáo”."
      }
    ]
  },
  "buddhism": {
    "id": "buddhism",
    "name": "Phật giáo (4 tầng)",
    "rule": "Phân biệt lời dạy trong kinh điển sơ kỳ (Pāli / Āgama) với triết học Bộ phái, Đại thừa Ấn Độ, tiếp biến Thiền/Tịnh độ Đông Á và tín ngưỡng dân gian hậu kỳ.",
    "layers": [
      {
        "id": "b1",
        "period": "Tầng 1 · Thế kỷ V–IV TCN",
        "title": "Phật giáo Sơ kỳ (Tứ Diệu Đế & Duyên khởi)",
        "badges": [
          "verified",
          "theory"
        ],
        "context": "Ấn Độ thời kỳ các phong trào Sa-môn (Śramaṇa) chất vấn quyền uy độc tôn của giai cấp Bà-la-môn và nghi lễ tế tự Vệ-đà.",
        "texts": "Tạng Kinh Nikāya (Pāli) và tương đương A-hàm (Āgama) — truyền khẩu nhiều thế kỷ trước khi ghi chép thành văn bản thế kỷ I TCN.",
        "core": "Khung giải thoát khỏi khổ đau (Tứ Diệu Đế), quy luật phụ thuộc lẫn nhau (Duyên khởi), vô thường – vô ngã, tinh thần tự quán sát trải nghiệm kết hợp tham khảo bậc trí và xét hệ quả thiện – bất thiện (Kinh Kalama, AN 3.65) cùng thái độ phản đối phân biệt đẳng cấp theo huyết thống.",
        "critique": "Kinh văn được kết tập và truyền khẩu qua nhiều thế hệ nên học giới vẫn thảo luận lớp văn bản nào gần nhất với Đức Phật lịch sử. Mục tiêu gốc của kinh điển sơ kỳ là giải thoát (Nibbāna) chứ không phải khoa học thực nghiệm hiện đại; đồng thời một số quy định tăng đoàn cổ đại (như Bát Kỉnh Pháp đối với Tỳ-kheo-ni) chịu ảnh hưởng bối cảnh phụ quyền Ấn Độ cổ.",
        "caution": "Tránh cắt xén Kinh Kalama thành khẩu hiệu “chỉ tin cảm giác bản thân”, cũng tránh đồng nhất Phật giáo sơ kỳ với nghi lễ cầu cúng dân gian sau này."
      },
      {
        "id": "b2",
        "period": "Tầng 2 · Thế kỷ III TCN – I CN",
        "title": "Phật giáo Bộ phái, Truyền thống Theravāda & Hệ thống Vi Diệu Pháp (Abhidhamma / Abhidharma)",
        "badges": [
          "verified",
          "debated"
        ],
        "context": "Sau thời vua A-dục (Ashoka), tăng đoàn lan rộng khắp Nam Á và Trung Á, phân hóa thành nhiều bộ phái (như Thượng tọa bộ — tiền thân truyền thống Theravāda, Nhất thiết hữu bộ — Sarvāstivāda...) tranh luận sâu về cấu trúc tâm thức và bản thể.",
        "texts": "Tạng Luận (Abhidhamma Pāli của Theravāda / Abhidharma của các bộ phái Bắc Ấn), câu hỏi vua Di-lan-đà (Milindapañha).",
        "core": "Phân tích chi tiết kinh nghiệm ý thức thành các hiện tượng tâm – vật lý sát-na (dhamma / cetasika) phục vụ con đường tu tập giải thoát; dù có điểm tương đồng đáng chú ý với tâm lý học mô tả hiện đại, đây là hệ thống kinh viện–giải thoát cổ điển chứ không phải tâm lý học thực nghiệm đương đại.",
        "critique": "Xu hướng hệ thống hóa kinh viện quá mức dễ dẫn tới chấp chặt vào khái niệm “pháp” (dharmas) có tự tính cố định, tạo nên phản ứng phê phán mạnh mẽ từ phong trào Đại thừa.",
        "caution": "Không nhầm hệ thống phân loại tâm lý học kinh viện của Abhidharma với toàn bộ thực hành đời thường của Phật giáo sơ kỳ."
      },
      {
        "id": "b3",
        "period": "Tầng 3 · Thế kỷ I – VII CN",
        "title": "Triết học Đại thừa Ấn Độ: Trung Quán & Duy Thức",
        "badges": [
          "theory",
          "debated"
        ],
        "context": "Phản ứng trước lối tu khép kín và triết học kinh viện bộ phái; đề cao lý tưởng Bồ-tát nhập thế và đẩy mạnh tranh luận nhận thức luận – logic học tại đại học Nālandā.",
        "texts": "Long Thọ (Nāgārjuna — Trung Luận), Vô Trước & Thế Thân (Duy Thức học), Trần Na & Pháp Xứng (Nhân minh học / Logic học Phật giáo).",
        "core": "Long Thọ phát triển lý luận Tánh Không (Śūnyatā) phá bỏ mọi lập trường siêu hình tuyệt đối; Trần Na & Pháp Xứng xây dựng hệ thống nhận thức luận và logic sắc bén ngang tầm cổ điển phương Tây.",
        "critique": "Triết lý Tánh Không dễ bị diễn giải sai thành chủ nghĩa hư vô (“mọi thứ đều không có ý nghĩa”), hoặc ngược lại bị trộn với thần thoại hóa sùng bái phép lạ.",
        "caution": "Long Thọ khẳng định Tánh Không chính là Duyên khởi — phủ nhận “tự tính độc lập vĩnh hằng”, không phủ nhận quy luật nhân quả thực tại."
      },
      {
        "id": "b4",
        "period": "Tầng 4 · Thế kỷ VI – Hiện đại",
        "title": "Tiếp biến Đông Á, Thiền Trúc Lâm Việt Nam & Chánh niệm Hiện đại",
        "badges": [
          "verified",
          "debated"
        ],
        "context": "Truyền vào Trung Hoa, Việt Nam, Nhật Bản rồi sang phương Tây hiện đại, Phật giáo giao thoa với Đạo gia, Nho học, văn hóa bản địa và tâm lý học lâm sàng đương đại.",
        "texts": "Pháp Bảo Đàn Kinh (Huệ Năng), Khóa Hư Lục (Trần Thái Tông), di sản Thiền phái Trúc Lâm (Trần Nhân Tông); các nghiên cứu chánh niệm (MBSR) hiện đại.",
        "core": "Thiền Trúc Lâm tại Việt Nam nổi bật với tinh thần nhập thế (“Cư trần lạc đạo”), gắn tu dưỡng nội tâm với trách nhiệm quốc gia – cộng đồng. Thực hành chánh niệm hiện đại mở ra cầu nối đối thoại hữu ích với khoa học nhận thức.",
        "critique": "Nguy cơ thương mại hóa tín ngưỡng (dâng sao giải hạn, mua bán công đức đi ngược tinh thần nhân quả gốc) và ở phương Tây là xu hướng “McMindfulness” — tách kỹ thuật thở khỏi nền tảng đạo đức và trí tuệ để biến thành công cụ tăng năng suất đơn thuần.",
        "caution": "Cần phân biệt rạch ròi tinh thần triết học – thực hành gốc với hiện tượng mê tín hoặc thương mại hóa nhân danh tôn giáo."
      }
    ]
  },
  "western_reason": {
    "id": "western_reason",
    "name": "Lý trí & Tự do Phương Tây (4 tầng)",
    "rule": "Lịch sử tư duy phương Tây không phải đường thẳng tiến bộ không tì vết — mỗi thời kỳ vừa giải phóng tri thức vừa mang điểm mù thể chế và định kiến riêng.",
    "layers": [
      {
        "id": "w1",
        "period": "Tầng 1 · Thế kỷ V–II TCN",
        "title": "Hy Lạp Cổ đại: Socrates, Aristotle, Khuyển Nho & Khắc kỷ",
        "badges": [
          "verified",
          "theory"
        ],
        "context": "Các thành bang (polis) Hy Lạp hình thành không gian tranh luận công cộng; triết học tách dần khỏi thần thoại (mythos) để đi tìm lý lẽ kiểm chứng được (logos).",
        "texts": "Plato (đối thoại sớm như Apology 38a vs đối thoại giữa như Republic), Xenophon (Memorabilia), Aristotle (Organon, Metaphysics, Politics), các ghi chép hậu thế về Diogenes phái Khuyển Nho (Diogenes Laërtius) và phái Khắc kỷ sơ kỳ.",
        "core": "Đặt nền móng đối thoại chất vấn (Socrates lịch sử — người không viết sách, chủ yếu được tiếp cận qua đối thoại sớm của Plato và nguồn Xenophon), siêu hình học & chính trị học của Plato (đối thoại giữa), logic hình thức (Aristotle), phê phán thói quen giả tạo xã hội (Diogenes) và ý niệm công dân thế giới (Khắc kỷ).",
        "critique": "Nền dân chủ Athens và lý tưởng giáo dục Paideia chỉ dành cho công dân nam giới tự do (loại trừ phụ nữ, nô lệ và ngoại kiều); Plato trong Republic đề xuất nhà nước kiểm duyệt nghệ thuật, còn Aristotle biện minh cho “nô lệ tự nhiên”.",
        "caution": "Phân biệt rõ Socrates lịch sử, nhân vật Socrates trong đối thoại Plato và quan điểm riêng của Plato; trân trọng tinh thần truy vấn Hy Lạp cổ nhưng không lãng mạn hóa xã hội chiếm hữu nô lệ cổ đại."
      },
      {
        "id": "w2",
        "period": "Tầng 2 · Thế kỷ VIII–XIV",
        "title": "Trung cổ, Thời kỳ Hoàng kim Hồi giáo & Kinh viện học",
        "badges": [
          "verified",
          "debated"
        ],
        "context": "Khi châu Âu Tây phương suy yếu sau sự sụp đổ của Tây La Mã, các học giả thế giới Hồi giáo bảo tồn, dịch thuật và phát triển vượt bậc khoa học – triết học Hy Lạp, Ấn Độ, Ba Tư.",
        "texts": "Ibn al-Haytham (Quang học — phương pháp thực nghiệm sớm), Ibn Sina (Avicenna), Ibn Rushd (Averroes), Thomas Aquinas (Summa Theologiae).",
        "core": "Ibn al-Haytham đặt nền móng rất sớm cho thí nghiệm kiểm chứng có đối chứng; Kinh viện học châu Âu phát triển phương pháp phản biện nghiêm ngặt (Disputatio — buộc nêu phản bác mạnh nhất trước khi đáp trả) và hình thành hệ thống đại học.",
        "critique": "Khi triết học Aristotle bị gắn cứng vào tín điều giáo hội, sự lệ thuộc vào uy tín văn bản cổ đã cản trở tự do khảo sát tự nhiên suốt nhiều thế kỷ.",
        "caution": "Tránh định kiến “Trung cổ hoàn toàn tăm tối” — bỏ qua vai trò cầu nối then chốt của học giả Ả Rập–Ba Tư và truyền thống tranh biện đại học."
      },
      {
        "id": "w3",
        "period": "Tầng 3 · Thế kỷ XVII–XVIII",
        "title": "Cách mạng Khoa học & Thời kỳ Khai sáng (Bacon, Hume, Kant)",
        "badges": [
          "verified",
          "debated"
        ],
        "context": "Vật lý thực nghiệm (Galileo, Newton) làm lung lay hệ thống quyền uy cũ; châu Âu trải qua chiến tranh tôn giáo khốc liệt nên tìm kiếm nền tảng chung dựa trên lý trí và khoan dung.",
        "texts": "Francis Bacon (The Advancement of Learning 1605, Novum Organum 1620), David Hume, Immanuel Kant (What Is Enlightenment? 1784).",
        "core": "Bacon nhấn mạnh bắt đầu từ nghi ngờ có phương pháp và nhận diện các “Ngẫu tượng của tâm trí” (Idols of the Mind — tiền thân của khái niệm thiên kiến nhận thức); Kant khẳng định nhân phẩm tự thân và tinh thần tự chủ Sapere aude.",
        "critique": "Mặt tối lịch sử song hành: chính thời kỳ đề cao “lý trí phổ quát” cũng trùng với cao trào thực dân hóa, buôn bán nô lệ Đại Tây Dương và các văn bản mang định kiến chủng tộc – giới tính của nhiều triết gia Khai sáng.",
        "caution": "Phân biệt giữa *nguyên lý tự phê phán của Khai sáng* (công cụ giúp nhân loại tự sửa sai) với *thực hành bất công đầy mâu thuẫn* của châu Âu thế kỷ XVIII."
      },
      {
        "id": "w4",
        "period": "Tầng 4 · Thế kỷ XIX – Đương đại",
        "title": "Tự do Ngôn luận, Khoa học Mở & Tự phê phán Kỷ nguyên AI",
        "badges": [
          "theory",
          "debated"
        ],
        "context": "Chủ nghĩa công nghiệp, hai cuộc Thế chiến, phong trào nhân quyền – giải thực và sự ra đời của Internet cùng trí tuệ nhân tạo buộc nhân loại liên tục kiểm tra lại giới hạn của lý trí.",
        "texts": "John Stuart Mill (On Liberty 1859), Karl Popper, Thomas Kuhn, Hannah Arendt, và phong trào Khoa học Mở (Open Science) đương đại.",
        "core": "Mill chỉ ra rằng ngay cả khi ý kiến đối lập sai, việc đối thoại với nó vẫn cần thiết để chân lý không bị thoái hóa thành “tín điều chết”; Popper nhấn mạnh tinh thần khả bác và xã hội mở chống độc tài tri thức.",
        "critique": "Niềm tin ngây thơ vào “tiến bộ kỹ thuật tự động đem lại đạo đức” đã bị thế kỷ XX phủ định. Trong kỷ nguyên AI, nguy cơ lớn nhất là con người tự nguyện giao phó năng lực suy xét cho cỗ máy tiện lợi.",
        "caution": "Tư duy phản biện phương Tây cũng không phải độc quyền văn hóa — đối thoại bình đẳng Đông–Tây giúp soi rõ điểm mù của cả hai phía."
      }
    ]
  }
},

      HERITAGE_PROFILES: {
  "song_neo": {
    "id": "song_neo",
    "name": "Tống Nho (Trình Chu Lý học)",
    "era": "Trung Hoa thế kỷ XI–XII (Trình Di, Chu Hi)",
    "aspects": [
      {
        "n": 1,
        "k": "Bối cảnh hình thành",
        "b": "verified",
        "t": "Nhà Tống đối mặt áp lực quân sự biên cương cùng ảnh hưởng triết học sâu rộng của Phật giáo Thiền tông và Đạo giáo. Giới sĩ đại phu tìm cách chấn hưng nền tảng triết học cho Nho học."
      },
      {
        "n": 2,
        "k": "Nhu cầu ban đầu",
        "b": "theory",
        "t": "Bổ sung nền tảng bản thể luận và tâm tính học mà Nho học cổ điển ít triển khai, đồng thời tái lập kỷ cương đạo đức xã hội sau thời Ngũ Đại phân tranh."
      },
      {
        "n": 3,
        "k": "Nội dung cốt lõi",
        "b": "theory",
        "t": "Cặp phạm trù Lý (nguyên lý trật tự) và Khí (vật chất); phân biệt Thiên địa/Thiên mệnh chi tính với Khí chất chi tính (khởi phát từ Trương Tải, được Trình Di phát triển và Chu Hi tổng hợp); phương pháp tu dưỡng “Cách vật trí tri” và biên soạn Tứ Thư Tập Chú (Chu Hi)."
      },
      {
        "n": 4,
        "k": "Cơ chế lập luận",
        "b": "theory",
        "t": "Gắn kết trật tự đạo đức xã hội với trật tự vũ trụ (“Thiên lý”): từ việc suy xét nguyên lý của vạn vật để biện minh cho chuẩn mực luân lý trong gia đình và quốc gia."
      },
      {
        "n": 5,
        "k": "Giá trị tích cực",
        "b": "verified",
        "t": "Hệ thống hóa triết học Đông Á ở trình độ cao; thúc đẩy giáo dục thư viện, tinh thần tự kiểm điểm đạo đức và trách nhiệm công vụ của tầng lớp trí thức."
      },
      {
        "n": 6,
        "k": "Hạn chế nội tại",
        "b": "debated",
        "t": "Bước nhảy từ “quy luật tự nhiên” sang “chuẩn mực thứ bậc xã hội” dễ tự nhiên hóa bất bình đẳng. Mệnh đề “tồn thiên lý, diệt nhân dục” rất dễ bị diễn giải cực đoan đè nén cảm xúc và nhu cầu chính đáng."
      },
      {
        "n": 7,
        "k": "Hệ quả lịch sử",
        "b": "verified",
        "t": "Khi các triều đại Nguyên, Minh, Thanh độc tôn Tứ Thư Tập Chú làm chuẩn thi cử bát cổ, tư tưởng dần xơ cứng, củng cố trật tự phụ quyền và hạn chế đa dạng học thuật."
      },
      {
        "n": 8,
        "k": "Phản biện từ trường phái khác",
        "b": "verified",
        "t": "Tâm học (Lục Cửu Uyên, Vương Dương Minh) phê phán Lý học chia tách tri và hành. Khảo chứng học đời Thanh và các phong trào canh tân đầu thế kỷ XX phản biện mạnh tính giáo điều và áp chế cá nhân."
      },
      {
        "n": 9,
        "k": "Giá trị hiện đại",
        "b": "debated",
        "t": "Còn hữu ích: tinh thần tự học, tự phản tỉnh và trách nhiệm cộng đồng. Không nên tiếp tục áp dụng: tuyệt đối hóa thứ bậc gia trưởng, phụ quyền và sự phục tùng vô điều kiện."
      },
      {
        "n": 10,
        "k": "Đánh giá tổng hợp có điều kiện",
        "b": "debated",
        "t": "Tống Nho là một đỉnh cao triết học Đông Á, nhưng sự thể chế hóa độc tôn đã dẫn tới nhiều hệ lụy bảo thủ. Cần tách bạch công trình triết học của từng học giả khỏi cách bộ máy quyền lực vận dụng nó."
      }
    ],
    "refs": [
      {
        "cite": "Chu Hi (1190). Tứ Thư Chương Cú Tập Chú.",
        "q": "Zhu Xi Sishu Zhangju Jizhu",
        "sepUrl": "https://plato.stanford.edu/entries/zhu-xi/",
        "sourceLevel": "PRIMARY"
      },
      {
        "cite": "Wing-tsit Chan (1963). A Source Book in Chinese Philosophy. Princeton University Press.",
        "q": "Wing-tsit Chan Source Book in Chinese Philosophy Zhu Xi",
        "sourceLevel": "SECONDARY"
      }
    ]
  },
  "aristotle": {
    "id": "aristotle",
    "name": "Aristotle (Logic & Triết học Cổ đại)",
    "era": "Hy Lạp thế kỷ IV TCN (384–322 TCN)",
    "aspects": [
      {
        "n": 1,
        "k": "Bối cảnh hình thành",
        "b": "verified",
        "t": "Athens thế kỷ IV TCN sau khủng hoảng dân chủ và thời kỳ các nhà ngụy biện (Sophists). Aristotle học 20 năm tại Viện Hàn lâm Plato rồi sáng lập trường Lyceum."
      },
      {
        "n": 2,
        "k": "Nhu cầu ban đầu",
        "b": "theory",
        "t": "Xây dựng phương pháp hệ thống để phân biệt tri thức chắc chắn với thuật hùng biện, đồng thời giải thích thế giới tự nhiên đang biến đổi mà không tách rời nó khỏi thực tại."
      },
      {
        "n": 3,
        "k": "Nội dung cốt lõi",
        "b": "theory",
        "t": "Logic tam đoạn luận (Organon); học thuyết 4 nguyên nhân; Đạo đức học Đức hạnh (Nicomachean Ethics) với Trung dung và Hạnh phúc trọn vẹn (Eudaimonia); khảo sát sinh học và chính trị học."
      },
      {
        "n": 4,
        "k": "Cơ chế lập luận",
        "b": "theory",
        "t": "Kết hợp quan sát thực nghiệm (thu thập hiến pháp các thành bang, phân loại sinh vật) với phân tích khái niệm, mục đích luận (teleology) và suy luận diễn dịch."
      },
      {
        "n": 5,
        "k": "Giá trị tích cực",
        "b": "verified",
        "t": "Đặt nền móng cho logic học hình thức, phân loại khoa học, tu từ học và đạo đức học đức hạnh — vẫn có sức ảnh hưởng học thuật sâu rộng sau hơn 2.300 năm."
      },
      {
        "n": 6,
        "k": "Hạn chế nội tại",
        "b": "verified",
        "t": "Vật lý học mục đích luận sai lệch so với cơ học thực nghiệm hiện đại. Đáng phê phán sâu sắc: trong Politics (Quyển I), ông biện minh cho “nô lệ tự nhiên” và xem phụ nữ kém năng lực lý tính hơn nam giới."
      },
      {
        "n": 7,
        "k": "Hệ quả lịch sử",
        "b": "debated",
        "t": "Học giả Hồi giáo và Kinh viện học châu Âu bảo tồn, phát triển tư tưởng ông; nhưng theo cách kể truyền thống, việc gắn vật lý Aristotle với thẩm quyền giáo hội và đại học Trung cổ đã cản trở cách mạng khoa học thời Galileo; sử học hiện đại còn tranh luận về mức độ của ảnh hưởng này."
      },
      {
        "n": 8,
        "k": "Phản biện từ trường phái khác",
        "b": "verified",
        "t": "Galileo và Francis Bacon bác bỏ vật lý học và việc lạm dụng tam đoạn luận thuần túy. Triết học nhân quyền và nữ quyền hiện đại phản bác triệt để luận điểm về nô lệ và giới tính trong Politics."
      },
      {
        "n": 9,
        "k": "Giá trị hiện đại",
        "b": "debated",
        "t": "Còn giá trị lớn: tư duy logic phân tách hình thức–nội dung, khát vọng hiểu biết và đạo đức học đức hạnh. Cần bác bỏ dứt khoát: thuyết nô lệ tự nhiên, định kiến giới và vật lý mục đích luận."
      },
      {
        "n": 10,
        "k": "Đánh giá tổng hợp có điều kiện",
        "b": "debated",
        "t": "Aristotle minh họa rõ Nguyên tắc II-B: một bộ óc đặt nền móng cho logic học nhân loại vẫn mang điểm mù đạo đức nghiêm trọng của xã hội chiếm hữu nô lệ cổ đại."
      }
    ],
    "refs": [
      {
        "cite": "Aristotle. Metaphysics, Prior Analytics & Politics.",
        "q": "Aristotle Politics natural slavery critique",
        "sourceLevel": "PRIMARY"
      },
      {
        "cite": "Jonathan Barnes (Ed.). The Complete Works of Aristotle. Princeton University Press.",
        "q": "Jonathan Barnes Complete Works of Aristotle",
        "sepUrl": "https://plato.stanford.edu/entries/aristotle-logic/",
        "sourceLevel": "SECONDARY"
      }
    ]
  },
  "kant": {
    "id": "kant",
    "name": "Immanuel Kant (Triết học Phê phán)",
    "era": "Phổ thế kỷ XVIII (1724–1804)",
    "aspects": [
      {
        "n": 1,
        "k": "Bối cảnh hình thành",
        "b": "verified",
        "t": "Thời kỳ Khai sáng châu Âu, khi vật lý Newton phát triển rực rỡ nhưng triết học giằng co giữa Chủ nghĩa Duy lý và hoài nghi luận kinh nghiệm của David Hume."
      },
      {
        "n": 2,
        "k": "Nhu cầu ban đầu",
        "b": "theory",
        "t": "Bảo vệ tính phổ quát của tri thức khoa học trước hoài nghi luận, đồng thời xây dựng nền tảng đạo đức dựa trên tự trị lý tính thay vì lệ thuộc hoàn toàn vào quyền uy bên ngoài."
      },
      {
        "n": 3,
        "k": "Nội dung cốt lõi",
        "b": "theory",
        "t": "Phê phán lý tính thuần túy (tâm trí cấu trúc hóa kinh nghiệm); Mệnh lệnh tuyệt đối (Categorical Imperative): coi con người luôn là mục đích tự thân, không bao giờ chỉ là phương tiện; tinh thần Sapere aude."
      },
      {
        "n": 4,
        "k": "Cơ chế lập luận",
        "b": "theory",
        "t": "Lập luận siêu nghiệm: truy tìm những điều kiện tiên quyết tất yếu để tri thức khách quan và trách nhiệm đạo đức trở nên khả dĩ."
      },
      {
        "n": 5,
        "k": "Giá trị tích cực",
        "b": "verified",
        "t": "Đặt nền móng triết học mạnh mẽ cho nhân phẩm, quyền tự trị cá nhân, nhà nước pháp quyền và tinh thần dũng cảm tự sử dụng trí tuệ của chính mình."
      },
      {
        "n": 6,
        "k": "Hạn chế nội tại",
        "b": "debated",
        "t": "Đạo đức học nghĩa vụ bị phê phán quá cứng nhắc khi xảy ra xung đột nghĩa vụ (như lập luận không được nói dối ngay cả trước kẻ sát nhân). Các văn bản nhân học thời đầu của Kant còn chứa định kiến chủng tộc và giới tính của châu Âu thế kỷ XVIII."
      },
      {
        "n": 7,
        "k": "Hệ quả lịch sử",
        "b": "verified",
        "t": "Ảnh hưởng sâu rộng tới tư tưởng nhân quyền, luật quốc tế và triết học chính trị đương đại; đồng thời thúc đẩy các nhà nghiên cứu hiện đại soi xét cả mặt tối của Khai sáng."
      },
      {
        "n": 8,
        "k": "Phản biện từ trường phái khác",
        "b": "verified",
        "t": "Chủ nghĩa Vị lợi (Bentham, Mill) chỉ trích Kant bỏ qua hệ quả thực tế; Hegel phê phán tính hình thức trừu tượng tách rời lịch sử; học giả đương đại chỉ rõ mâu thuẫn giữa nguyên lý phổ quát và định kiến chủng tộc trong văn bản Kant."
      },
      {
        "n": 9,
        "k": "Giá trị hiện đại",
        "b": "debated",
        "t": "Còn sức sống lớn: nguyên lý tôn trọng nhân phẩm và tự chủ tư duy (kể cả trước AI). Cần điều chỉnh/phê phán: sự cứng nhắc tuyệt đối trước ngoại lệ và các định kiến thế kỷ XVIII."
      },
      {
        "n": 10,
        "k": "Đánh giá tổng hợp có điều kiện",
        "b": "debated",
        "t": "Chính tinh thần Sapere aude của Kant đòi hỏi ta không thần tượng hóa Kant: tiếp thu nguyên lý nhân phẩm và tự chủ tư duy trong khi thẳng thắn nhìn nhận giới hạn lịch sử của ông."
      }
    ],
    "refs": [
      {
        "cite": "Immanuel Kant (1784). What Is Enlightenment? & (1785). Groundwork of the Metaphysics of Morals.",
        "q": "Immanuel Kant 1784 What Is Enlightenment Groundwork",
        "sepUrl": "https://plato.stanford.edu/entries/kant/",
        "sourceLevel": "PRIMARY"
      },
      {
        "cite": "Pauline Kleingeld (2007). Kant’s Second Thoughts on Race. The Philosophical Quarterly.",
        "q": "Pauline Kleingeld 2007 Kant Second Thoughts on Race",
        "sourceLevel": "SECONDARY"
      }
    ]
  },
  "early_buddhism": {
    "id": "early_buddhism",
    "name": "Phật giáo Sơ kỳ & Kinh Kalama",
    "era": "Ấn Độ cổ đại thế kỷ V–IV TCN (Tạng Nikāya / Āgama)",
    "aspects": [
      {
        "n": 1,
        "k": "Bối cảnh hình thành",
        "b": "verified",
        "t": "Lưu vực sông Hằng thế kỷ V TCN đô thị hóa mạnh; các học phái Sa-môn phản biện chế độ đẳng cấp Bà-la-môn và nghi lễ hiến tế Vệ-đà."
      },
      {
        "n": 2,
        "k": "Nhu cầu ban đầu",
        "b": "theory",
        "t": "Tìm con đường giải thoát (soteriology) khỏi khổ đau hiện sinh (Dukkha) và vòng luân hồi (Saṃsāra) thay vì tranh luận siêu hình vô tận hoặc lệ thuộc vào quyền uy thần quyền."
      },
      {
        "n": 3,
        "k": "Nội dung cốt lõi",
        "b": "theory",
        "t": "Tứ Diệu Đế (khung chẩn đoán y khoa: triệu chứng – nguyên nhân – khả năng chữa – lộ trình Bát Chánh Đạo), Duyên khởi, Vô thường – Vô ngã, Giới–Định–Tuệ và tinh thần tự kiểm nghiệm kết hợp lắng nghe bậc trí trong Kinh Kalama."
      },
      {
        "n": 4,
        "k": "Cơ chế lập luận",
        "b": "theory",
        "t": "Tự quán sát trải nghiệm và đánh giá theo hệ quả đạo đức: nhận diện nguyên nhân sinh khổ (tham, sân, si) qua quan sát thân tâm, tham khảo bậc trí và đối chiếu kết quả thiện – bất thiện (khác với thí nghiệm kiểm chứng định lượng của khoa học hiện đại)."
      },
      {
        "n": 5,
        "k": "Giá trị tích cực",
        "b": "verified",
        "t": "Nhấn mạnh tự chịu trách nhiệm về hành vi, bình đẳng phẩm giá vượt rào cản đẳng cấp huyết thống, rèn luyện chú tâm – tự quan sát và phát triển lòng từ bi phổ quát."
      },
      {
        "n": 6,
        "k": "Hạn chế nội tại",
        "b": "debated",
        "t": "Kinh điển được truyền khẩu hàng trăm năm nên khó xác minh từng câu chữ nguyên bản. Một số quy tắc tăng đoàn cổ đại (như Bát Kỉnh Pháp) phản ánh cấu trúc phụ quyền Ấn Độ cổ; định hướng xuất thế nếu hiểu cực đoan dễ giảm động lực cải cách thể chế xã hội."
      },
      {
        "n": 7,
        "k": "Hệ quả lịch sử",
        "b": "verified",
        "t": "Góp phần to lớn vào văn hóa, nghệ thuật, triết học và giáo dục khắp châu Á; nhưng ở nhiều giai đoạn cũng bị mê tín hóa hoặc lạm dụng thuyết nghiệp báo để biện minh cho bất bình đẳng xã hội."
      },
      {
        "n": 8,
        "k": "Phản biện từ trường phái khác",
        "b": "verified",
        "t": "Triết học Ấn Độ giáo (Nyāya, Vedānta) tranh luận gay gắt với thuyết Vô ngã; các nhà cải cách xã hội hiện đại phê phán cách hiểu định mệnh về “nghiệp”; học giả tâm lý cảnh báo việc thế tục hóa chánh niệm tách rời đạo đức."
      },
      {
        "n": 9,
        "k": "Giá trị hiện đại",
        "b": "debated",
        "t": "Còn giá trị lớn: quan sát thân tâm không phán xét vội, kiểm nghiệm bằng trải nghiệm kèm tham khảo bậc trí và nuôi dưỡng từ bi. Cần cảnh giác: mê tín cầu cúng, thuyết nghiệp báo đổ lỗi nạn nhân và “chánh niệm thương mại hóa”."
      },
      {
        "n": 10,
        "k": "Đánh giá tổng hợp có điều kiện",
        "b": "debated",
        "t": "Phật giáo sơ kỳ mang lại một khung tự quán chiếu sâu sắc và ít giáo điều hơn nhiều hệ thống cổ đại, nhưng vẫn cần được đọc phân tầng lịch sử — không thần thánh hóa lẫn không giản lược thành kỹ thuật thư giãn đơn thuần."
      }
    ],
    "refs": [
      {
        "cite": "Bhikkhu Bodhi (Trans.). The Numerical Discourses of the Buddha (Anguttara Nikaya — Kalama Sutta, AN 3.65).",
        "q": "Bhikkhu Bodhi Kalama Sutta AN 3.65",
        "sourceLevel": "PRIMARY"
      },
      {
        "cite": "Stanford Encyclopedia of Philosophy. The Buddha & Abhidharma (Noa Ronkin).",
        "q": "Stanford Encyclopedia of Philosophy Buddha Abhidharma",
        "sepUrl": "https://plato.stanford.edu/entries/buddha/",
        "sourceLevel": "SECONDARY"
      },
      {
        "cite": "Noa Ronkin. Abhidharma. Stanford Encyclopedia of Philosophy.",
        "q": "Noa Ronkin Abhidharma Stanford Encyclopedia of Philosophy",
        "sepUrl": "https://plato.stanford.edu/entries/abhidharma/",
        "sourceLevel": "SECONDARY"
      },
      {
        "cite": "Richard Gombrich (2009). What the Buddha Thought. Equinox Publishing.",
        "q": "Richard Gombrich What the Buddha Thought early Buddhism",
        "sourceLevel": "SECONDARY"
      }
    ]
  },
  "stoicism": {
    "id": "stoicism",
    "name": "Chủ nghĩa Khắc kỷ (Stoicism)",
    "era": "Hy Lạp – La Mã thế kỷ III TCN – II CN (Zeno, Epictetus, Marcus Aurelius)",
    "aspects": [
      {
        "n": 1,
        "k": "Bối cảnh hình thành",
        "b": "verified",
        "t": "Ra đời tại Athens thời kỳ hậu Alexander Đại đế khi các thành bang Hy Lạp mất tự chủ, rồi phát triển mạnh trong Đế chế La Mã đầy biến động chính trị — thu hút từ nô lệ (Epictetus) đến hoàng đế (Marcus Aurelius)."
      },
      {
        "n": 2,
        "k": "Nhu cầu ban đầu",
        "b": "theory",
        "t": "Giúp cá nhân giữ vững bình tâm, phẩm giá đạo đức và năng lực hành động đúng đắn giữa một thế giới rộng lớn đầy bất định mà cá nhân không kiểm soát nổi."
      },
      {
        "n": 3,
        "k": "Nội dung cốt lõi",
        "b": "theory",
        "t": "Phân đôi kiểm soát (tách điều trong tầm kiểm soát — phán đoán và hành động của mình — khỏi điều ngoài tầm kiểm soát); 4 đức hạnh cốt lõi (Trí tuệ, Dũng cảm, Công bằng, Tiết độ); và ý niệm Công dân Thế giới (Cosmopolitanism)."
      },
      {
        "n": 4,
        "k": "Cơ chế lập luận",
        "b": "theory",
        "t": "Tâm lý học nhận thức cổ điển: con người đau khổ không trực tiếp do sự việc mà do *phán đoán giá trị* ta gắn cho sự việc đó; rèn luyện nhìn sự việc khách quan để hành động theo lý trí và nghĩa vụ xã hội."
      },
      {
        "n": 5,
        "k": "Giá trị tích cực",
        "b": "verified",
        "t": "Là nguồn cảm hứng được chính Albert Ellis (REBT) và Aaron Beck (CBT) thừa nhận cho các liệu pháp nhận thức – hành vi hiện đại (dù đó không phải nguồn gốc duy nhất); rèn bản lĩnh bình tĩnh trước nghịch cảnh, trách nhiệm công dân và tinh thần tự kiểm điểm hằng ngày."
      },
      {
        "n": 6,
        "k": "Hạn chế nội tại",
        "b": "debated",
        "t": "Vũ trụ luận định mệnh (“sống thuận tự nhiên” theo Logos vũ trụ) không tương thích với khoa học hiện đại. Đặc biệt, thái độ chấp nhận hoàn cảnh bên ngoài dễ trượt sang thụ động chính trị — ngay cả Seneca hay Marcus Aurelius cũng không đặt vấn đề bãi bỏ chế độ nô lệ La Mã."
      },
      {
        "n": 7,
        "k": "Hệ quả lịch sử",
        "b": "verified",
        "t": "Ảnh hưởng sâu đến luật tự nhiên châu Âu, triết học Khai sáng và tâm lý trị liệu thế kỷ XX; gần đây bị giản lược trên mạng xã hội thành trào lưu “kìm nén cảm xúc lạnh lùng” (broicism) sai lệch với tinh thần cộng đồng gốc."
      },
      {
        "n": 8,
        "k": "Phản biện từ trường phái khác",
        "b": "verified",
        "t": "Truyền thống Aristotle (phái Tiêu dao) phê phán quan niệm “đức hạnh là điều tốt duy nhất” của Khắc kỷ, cho rằng điều kiện vật chất và tình bạn vẫn cần cho hạnh phúc (bản thân Aristotle mất trước khi Khắc kỷ ra đời nên quan điểm của ông là điểm đối chiếu chứ không phải lời phản biện trực tiếp); Nietzsche chỉ trích lý tưởng “thuận tự nhiên”; các nhà xã hội học cảnh báo Khắc kỷ dễ bị lạm dụng để khuyên người yếu thế cam chịu bất công hệ thống."
      },
      {
        "n": 9,
        "k": "Giá trị hiện đại",
        "b": "debated",
        "t": "Còn giá trị thực dụng cao: phân biệt điều kiểm soát được với điều ngoài tầm tay, kiểm tra phán đoán cảm xúc và giữ kỷ luật tự rèn. Cần loại bỏ: thái độ đè nén cảm xúc cực đoan và sự cam chịu bất công xã hội."
      },
      {
        "n": 10,
        "k": "Đánh giá tổng hợp có điều kiện",
        "b": "debated",
        "t": "Khắc kỷ là công cụ xuất sắc để rèn tự chủ cá nhân, miễn là không tách nó khỏi đức hạnh Công bằng (Justice) — bình tâm để thay đổi những gì cần thay đổi, không phải để làm ngơ trước nỗi đau của người khác."
      }
    ],
    "refs": [
      {
        "cite": "Epictetus. Enchiridion & Discourses; Marcus Aurelius. Meditations.",
        "q": "Epictetus Enchiridion Marcus Aurelius Meditations Stoicism",
        "sepUrl": "https://plato.stanford.edu/entries/stoicism/",
        "sourceLevel": "PRIMARY"
      },
      {
        "cite": "Martha C. Nussbaum (1994). The Therapy of Desire: Theory and Practice in Hellenistic Ethics. Princeton University Press.",
        "q": "Martha Nussbaum Therapy of Desire Stoicism critique",
        "sourceLevel": "SECONDARY"
      }
    ]
  },
  "han_feizi": {
    "id": "han_feizi",
    "name": "Hàn Phi Tử & Pháp gia (Legalism)",
    "era": "Trung Hoa thời Chiến Quốc thế kỷ III TCN (k. 280–233 TCN)",
    "aspects": [
      {
        "n": 1,
        "k": "Bối cảnh hình thành",
        "b": "verified",
        "t": "Cuối thời Chiến Quốc phân tranh khốc liệt, các nước chư hầu đứng trước bài toán sinh tồn: đất nước nào không tập trung được nguồn lực quân sự – hành chính sẽ bị diệt vong."
      },
      {
        "n": 2,
        "k": "Nhu cầu ban đầu",
        "b": "theory",
        "t": "Tìm cơ chế quản trị thực tế, hiệu quả và có thể dự đoán được mà không phải trông chờ vào sự may rủi rằng bậc quân vương hay quan lại sẽ tự giác trở thành thánh nhân đạo đức."
      },
      {
        "n": 3,
        "k": "Nội dung cốt lõi",
        "b": "theory",
        "t": "Tổng hợp 3 trụ cột Pháp gia: Pháp (luật lệ minh bạch, thưởng phạt nghiêm minh), Thuật (kỹ thuật kiểm tra, đối chiếu lời nói với hiệu quả của quan lại — Hình danh tham đồng), và Thế (quyền lực gắn với vị thế thể chế, không chỉ phẩm chất cá nhân)."
      },
      {
        "n": 4,
        "k": "Cơ chế lập luận",
        "b": "theory",
        "t": "Hiện thực chính trị sắc lạnh (chịu ảnh hưởng học thuyết “Tính ác” của thầy Tuân Tử): giả định con người phổ thông hành động theo động cơ tránh hại – cầu lợi, từ đó thiết kế hệ thống khuyến khích và chế tài để ràng buộc hành vi."
      },
      {
        "n": 5,
        "k": "Giá trị tích cực",
        "b": "verified",
        "t": "Nhìn thẳng vào bản chất động cơ thể chế (incentives), yêu cầu luật pháp công khai, thưởng phạt nhất quán không thiên vị thân quen và đề cao kiểm chứng kết quả thực tế thay vì lời hoa mỹ (ngụ ngôn “Tự mâu thuẫn”)."
      },
      {
        "n": 6,
        "k": "Hạn chế nội tại",
        "b": "verified",
        "t": "Pháp gia là *Pháp trị chuyên chế* (Rule BY Law — luật là công cụ của quân vương để cai trị dân) chứ KHÔNG phải *Nhà nước pháp quyền* (Rule OF Law — nơi quyền lực tối cao cũng bị pháp luật giới hạn). Thiếu hẳn cơ chế kiểm soát chính người cầm quyền và coi nhẹ nhân phẩm, lòng tin xã hội."
      },
      {
        "n": 7,
        "k": "Hệ quả lịch sử",
        "b": "verified",
        "t": "Giúp nước Tần tổ chức bộ máy cực mạnh để thống nhất Trung Hoa (221 TCN), nhưng hình phạt hà khắc, đốt sách chôn nho và đàn áp tư tưởng cũng khiến nhà Tần sụp đổ chóng vánh chỉ sau 15 năm."
      },
      {
        "n": 8,
        "k": "Phản biện từ trường phái khác",
        "b": "verified",
        "t": "Nho gia (Mạnh Tử, Đổng Trọng Thư) chỉ trích Pháp gia hủy hoại đạo đức và lòng dân; Đạo gia phản đối sự kiểm soát cưỡng bức; khoa học chính trị hiện đại chỉ ra thiếu tam quyền phân lập và tự do phản biện khiến bộ máy tập quyền cực dễ tha hóa khi người đứng đầu sai lầm."
      },
      {
        "n": 9,
        "k": "Giá trị hiện đại",
        "b": "debated",
        "t": "Còn hữu ích khi phân tích tổ chức: không thiết kế hệ thống chỉ dựa trên kỳ vọng đạo đức suông; cần minh bạch quy tắc, cơ chế kiểm tra độc lập và gắn trách nhiệm với kết quả. Cần bác bỏ dứt khoát: tư duy toàn trị, hình phạt tàn khốc và triệt tiêu quyền cá nhân."
      },
      {
        "n": 10,
        "k": "Đánh giá tổng hợp có điều kiện",
        "b": "debated",
        "t": "Hàn Phi Tử là nhà phân tích thể chế và động cơ lợi ích sắc bén bậc nhất thời cổ đại — nhưng lại minh họa cái giá khủng khiếp của việc tối ưu hóa quyền lực kiểm soát mà tách rời đạo đức và giới hạn quyền lực."
      }
    ],
    "refs": [
      {
        "cite": "Hàn Phi Tử (Han Feizi). Ngũ Đố, Hiển Học, Nan Nhất.",
        "q": "Han Feizi Legalism rule by law Burton Watson",
        "sourceLevel": "PRIMARY"
      },
      {
        "cite": "Yuri Pines (2018). Legalism in Chinese Philosophy. Stanford Encyclopedia of Philosophy.",
        "q": "Yuri Pines Legalism Chinese Philosophy Stanford Encyclopedia",
        "sepUrl": "https://plato.stanford.edu/entries/chinese-legalism/",
        "sourceLevel": "SECONDARY"
      }
    ]
  },
  "daoism": {
    "id": "daoism",
    "name": "Lão Tử, Trang Tử & Đạo gia (Daoism)",
    "era": "Trung Hoa thời Chiến Quốc, khoảng thế kỷ IV–III TCN",
    "aspects": [
      {
        "n": 1,
        "k": "Bối cảnh hình thành",
        "b": "verified",
        "t": "Thời Chiến Quốc, các học phái Nho, Mặc, Pháp và Danh gia tranh luận gay gắt về cách tổ chức xã hội và về “thị – phi” (đúng – sai). Hai văn bản nền tảng của Đạo gia là Đạo Đức Kinh (gán cho Lão Tử, tác giả và niên đại còn tranh luận) và Trang Tử; các nguồn sử sớm cho rằng Trang Chu hoạt động khoảng 350–300 TCN. Văn bản Trang Tử không phải của một tác giả duy nhất: truyền thống gán bảy “Nội thiên” (chương 1–7) cho Trang Chu, còn các phần sau có thể là của người kế tục."
      },
      {
        "n": 2,
        "k": "Nhu cầu ban đầu",
        "b": "theory",
        "t": "Đối trọng với sự tự tin của các phái tranh biện: nếu mọi bên đều nói “tôi đúng, anh sai” từ vị trí của mình, ai là người phân xử, và liệu ngôn ngữ và khái niệm có đủ sức nắm bắt thực tại không? Đồng thời tìm một lối sống thuận theo tự nhiên thay vì bị cuốn vào chuẩn mực và tranh giành xã hội."
      },
      {
        "n": 3,
        "k": "Nội dung cốt lõi",
        "b": "theory",
        "t": "Đạo (con đường, nguyên lý tự nhiên khó nắm bằng lời) và Đức (sự thể hiện của Đạo trong từng sự vật); vô vi (hành động thuận theo tự nhiên, không cưỡng ép, không có nghĩa là không làm gì); và tự nhiên. Câu mở đầu Đạo Đức Kinh nói rằng cái Đạo nói ra được thì không phải là Đạo thường hằng. Chương 2 của Trang Tử, Tề vật luận (Bàn về việc coi vạn vật ngang nhau), đặt vấn đề về tính tuyệt đối của các phán đoán đúng – sai."
      },
      {
        "n": 4,
        "k": "Cơ chế lập luận",
        "b": "theory",
        "t": "Đặt nghi vấn về độ chắc chắn của tri thức xét từ bất kỳ góc nhìn thông thường nào, bằng ngụ ngôn, nghịch lý và hài hước thay vì chứng minh hình thức. Một đoạn nổi tiếng hỏi: làm sao ta biết điều ta gọi là “biết” không phải là “không biết”? Trang Tử cũng chỉ ra việc đặt tên mang tính quy ước, và phê phán các học phái tranh biện đương thời (Nho, Mặc, Danh gia) về giá trị của lập luận thuần túy."
      },
      {
        "n": 5,
        "k": "Giá trị tích cực",
        "b": "verified",
        "t": "Văn bản Trang Tử thực sự đặt câu hỏi về độ chắc chắn của tri thức từ một vị trí duy nhất, phê phán sự tương ứng cứng nhắc giữa từ ngữ và sự vật, và dùng nhiều chuyện kể (như người đồ tể Bào Đinh mổ trâu điêu luyện) để nói về kỹ năng thuần thục và thuận theo tự nhiên. Điều này nuôi dưỡng sự khiêm tốn nhận thức và cảnh giác trước phân loại cứng nhắc."
      },
      {
        "n": 6,
        "k": "Hạn chế nội tại",
        "b": "debated",
        "t": "Học giả vẫn tranh luận Trang Tử là nhà hoài nghi, nhà tương đối luận hay nhà “thấu thị” (perspectivist); có người cho rằng ông dùng phương pháp hoài nghi chứ không chấp nhận học thuyết hoài nghi. Nếu hiểu sai, lập trường này có thể trượt thành tương đối luận (“mọi quan điểm ngang nhau nên không cần kiểm chứng”) hoặc thụ động (“vô vi = không làm gì”). Nó cũng không cung cấp công cụ kiểm chứng cụ thể."
      },
      {
        "n": 7,
        "k": "Hệ quả lịch sử",
        "b": "verified",
        "t": "Bản Trang Tử 33 chương hiện nay là bản rút gọn của Quách Tượng (mất năm 312 CN), kèm chú giải nổi tiếng; văn bản được giới sĩ phu ưa chuộng như lối thoát khỏi nghĩa vụ chính trị – xã hội. Các chủ đề tự nhiên của Đạo gia sau này góp phần hình thành Thiền tông Trung Hoa."
      },
      {
        "n": 8,
        "k": "Phản biện từ trường phái khác",
        "b": "verified",
        "t": "Nho gia nhìn Đạo gia là lẩn tránh trách nhiệm xã hội; Tuân Tử phê phán Trang Tử là “bị Trời che mờ mà không biết Người”. Các học phái Mặc và Pháp cần chuẩn mực rõ để tổ chức xã hội nên khó chấp nhận thái độ hoài nghi về ngôn từ và phán đoán."
      },
      {
        "n": 9,
        "k": "Giá trị hiện đại",
        "b": "debated",
        "t": "Là bài tập khiêm tốn nhận thức: thử nhìn một vấn đề từ nhiều vị trí, cảnh giác với nhãn mác và phân loại cứng, nhận ra khi tranh luận thực chất chỉ là hai góc nhìn chưa gặp nhau (liên hệ L9 và L14). Không dùng nó như lý do bỏ qua bằng chứng: khiêm tốn khác với coi mọi ý kiến ngang bằng."
      },
      {
        "n": 10,
        "k": "Đánh giá tổng hợp có điều kiện",
        "b": "debated",
        "t": "Một nguồn bổ sung có giá trị cho tư duy phản biện ở khâu khiêm tốn nhận thức và nhận ra giới hạn của khái niệm; nhưng cần ghép với các công cụ kiểm chứng (đối chứng, bằng chứng, tái lập) thay vì dùng thay thế chúng."
      }
    ],
    "refs": [
      {
        "cite": "Lão Tử. Đạo Đức Kinh; Trang Tử. Nội thiên (chương 1–7, trong đó chương 2 là Tề vật luận).",
        "q": "Zhuangzi Inner Chapters Qiwulun Burton Watson Graham translation",
        "sourceLevel": "PRIMARY"
      },
      {
        "cite": "Stanford Encyclopedia of Philosophy. Zhuangzi.",
        "q": "Zhuangzi Stanford Encyclopedia of Philosophy skepticism relativism perspectivism",
        "sepUrl": "https://plato.stanford.edu/entries/zhuangzi/",
        "sourceLevel": "SECONDARY"
      },
      {
        "cite": "A. C. Graham (1989). Disputers of the Tao: Philosophical Argument in Ancient China. Open Court.",
        "q": "Graham 1989 Disputers of the Tao",
        "sourceLevel": "SECONDARY"
      }
    ]
  },
  "mohism": {
    "id": "mohism",
    "name": "Mặc Tử & Mặc gia (Mohism)",
    "era": "Trung Hoa thời Xuân Thu – Chiến Quốc, thế kỷ V–III TCN",
    "aspects": [
      {
        "n": 1,
        "k": "Bối cảnh hình thành",
        "b": "verified",
        "t": "Mặc Địch (Mặc Tử, “Thầy Mặc”) hoạt động khoảng thế kỷ V TCN; người ta biết rất ít về cuộc đời ông, kể cả quê quán. Giả thuyết hợp lý nhất cho rằng ông xuất thân thợ thủ công. Các nhóm Mặc gia sau này là tổ chức có kỷ luật, lo giáo dục đạo đức và thực tiễn, vận động chính trị và có lúc tham gia quân sự. Sách Mặc Tử là tập hợp văn bản nhiều thế hệ, từ khoảng thế kỷ V đến III TCN."
      },
      {
        "n": 2,
        "k": "Nhu cầu ban đầu",
        "b": "theory",
        "t": "Chấm dứt chiến tranh và loạn lạc của thời Chiến Quốc, đồng thời tìm chuẩn mực khách quan để phán đoán đúng – sai. Mặc Tử và học trò là những người đầu tiên trong truyền thống Trung Hoa chỉ ra rằng tuân theo tập tục truyền thống tự nó không bảo đảm hành động là đúng về mặt đạo đức."
      },
      {
        "n": 3,
        "k": "Nội dung cốt lõi",
        "b": "theory",
        "t": "Mười chủ trương: kiêm ái (quan tâm công bằng đến mọi người), phi công (chống chiến tranh xâm lược), thượng hiền (đề cao người tài), thượng đồng (đồng nhất ý kiến theo cấp trên), tiết dụng, tiết táng, phi nhạc, phi mệnh (bác bỏ thuyết định mệnh), thiên chí (ý trời) và minh quỷ. Chuẩn mực trung tâm là “lợi cho thiên hạ”: hành động, tập quán và chính sách tăng phúc lợi chung là đúng, ngược lại là sai."
      },
      {
        "n": 4,
        "k": "Cơ chế lập luận",
        "b": "theory",
        "t": "Ba chuẩn mực để đánh giá một học thuyết (thường gọi là “tam biểu” hoặc “tam pháp”): tiền lệ của các bậc thánh vương thời xưa; kinh nghiệm cảm quan của dân chúng (tai nghe mắt thấy); và lợi ích thực tế khi đem áp dụng. Các văn bản Hậu Mặc gia (Kinh, Kinh thuyết) bổ sung lý thuyết về chuẩn mẫu (pháp), tương tự và loại suy để biện luận."
      },
      {
        "n": 5,
        "k": "Giá trị tích cực",
        "b": "verified",
        "t": "Đòi hỏi tiêu chuẩn khách quan, đánh giá chính sách theo hệ quả với phúc lợi chung. Các văn bản Hậu Mặc gia (quyển 40–45 của sách Mặc Tử) chứa các bàn luận về ngôn ngữ, nhận thức luận, logic và loại suy, cùng khảo cứu hình học, cơ học, quang học và kinh tế, bác bỏ quan điểm cho rằng tư tưởng cổ Trung Hoa chỉ quan tâm đạo đức."
      },
      {
        "n": 6,
        "k": "Hạn chế nội tại",
        "b": "debated",
        "t": "Tam biểu dựa một phần vào tiền lệ của thánh vương (nguồn có thẩm quyền khó kiểm chứng) và vào kinh nghiệm cảm quan dễ bị thiên kiến. Chủ trương “thượng đồng” có nguy cơ tập quyền, và ở Mặc gia sơ kỳ một phần chuẩn mực đạo đức được biện minh bằng “ý trời” và quỷ thần. Học giả còn tranh luận mức độ có thể coi Mặc gia là thuyết hệ quả (consequentialism) theo nghĩa hiện đại."
      },
      {
        "n": 7,
        "k": "Hệ quả lịch sử",
        "b": "verified",
        "t": "Mặc gia là một trào lưu có tổ chức nổi bật trong thời Chiến Quốc, rồi suy giảm ảnh hưởng; văn bản còn lại không hoàn chỉnh (một số phần của Kinh bị hư hại do thẻ tre mục nát). Các văn bản Hậu Mặc gia dường như bỏ lối biện minh bằng “ý trời”."
      },
      {
        "n": 8,
        "k": "Phản biện từ trường phái khác",
        "b": "verified",
        "t": "Mạnh Tử công kích kiêm ái là “vô phụ” (không phân biệt thân sơ); Tuân Tử phê phán Mặc Tử bị che mờ bởi “công dụng” mà không hiểu văn hóa; Trang Tử (chương 33) mô tả lối sống khổ hạnh quá mức của các Mặc giả. Các phê bình này nhắm vào hệ quả xã hội và nhân tính của học thuyết."
      },
      {
        "n": 9,
        "k": "Giá trị hiện đại",
        "b": "debated",
        "t": "Tam biểu có thể đọc như một bài kiểm tra ba chiều: nguồn có thẩm quyền, quan sát trực tiếp và hiệu quả thực tế. Nó gần với tinh thần đòi bằng chứng nhưng chưa phải chuẩn bằng chứng hiện đại: thiếu kiểm soát thiên kiến, nhóm đối chứng và thiết kế thực nghiệm (xem L6 và L12), và “tiền lệ” có thể bất công hoặc lỗi thời."
      },
      {
        "n": 10,
        "k": "Đánh giá tổng hợp có điều kiện",
        "b": "debated",
        "t": "Một trong những truyền thống Trung Hoa sớm nhất đòi lập luận từng bước và chuẩn mực khách quan, còn nhắc ta rằng nguồn lực thực tiễn và hệ quả cần được cân nhắc cẩn thận. Tuy vậy, khái quát nó thành “phương pháp khoa học cổ đại” là quá đà."
      }
    ],
    "refs": [
      {
        "cite": "Mặc Tử (Mozi). Các thiên về mười chủ trương (Kiêm ái, Phi công, Thượng đồng, Phi mệnh...) và Kinh, Kinh thuyết (quyển 40–45).",
        "q": "Mozi three standards Fei Ming Mohist Canons Books 40-45",
        "sourceLevel": "PRIMARY"
      },
      {
        "cite": "Chris Fraser. Mohism. Stanford Encyclopedia of Philosophy.",
        "q": "Mohism Stanford Encyclopedia of Philosophy Fraser",
        "sepUrl": "https://plato.stanford.edu/entries/mohism/",
        "sourceLevel": "SECONDARY"
      },
      {
        "cite": "Stanford Encyclopedia of Philosophy. Mohist Canons.",
        "q": "Mohist Canons Stanford Encyclopedia of Philosophy",
        "sepUrl": "https://plato.stanford.edu/entries/mohist-canons/",
        "sourceLevel": "SECONDARY"
      },
      {
        "cite": "A. C. Graham (1978). Later Mohist Logic, Ethics and Science. Chinese University Press.",
        "q": "Graham 1978 Later Mohist Logic Ethics and Science",
        "sourceLevel": "SECONDARY"
      }
    ]
  },
  "ibn_haytham": {
    "id": "ibn_haytham",
    "name": "Ibn al-Haytham (Alhazen)",
    "era": "Thế giới Hồi giáo thời hoàng kim, khoảng 965–1040",
    "aspects": [
      {
        "n": 1,
        "k": "Bối cảnh hình thành",
        "b": "verified",
        "t": "Ibn al-Haytham (Latinh hóa thành Alhazen) sinh khoảng năm 965 ở Basra và mất khoảng năm 1040 ở Cairo. Nhiều câu chuyện về cuộc đời ông còn mâu thuẫn nhau nên không nên coi chúng là chắc chắn. Ông làm việc trong truyền thống khoa học Ả Rập – Hồi giáo thời hoàng kim, kế thừa Euclid, Ptolemy và Galen cùng các nhà quang học Hồi giáo như al-Kindi và Ibn Sahl."
      },
      {
        "n": 2,
        "k": "Nhu cầu ban đầu",
        "b": "theory",
        "t": "Giải quyết mâu thuẫn giữa quang học hình học (Euclid, Ptolemy) và các mô tả vật lý và sinh lý về thị giác (Galen), tìm một lý thuyết thị giác nhất quán. Về sau, các tranh luận về thẩm quyền và vai trò của phê phán trong nghiên cứu cũng thúc đẩy ông trình bày rõ thái độ hoài nghi đối với uy tín."
      },
      {
        "n": 3,
        "k": "Nội dung cốt lõi",
        "b": "theory",
        "t": "Kitāb al-Manāẓir (Sách Quang học), viết khoảng 1011–1021, gồm bảy tập, lập luận rằng ta thấy khi ánh sáng từ vật đi vào mắt và kết hợp toán học (tia sáng), vật lý ánh sáng và giải phẫu mắt thành một lý thuyết chung. Ông cũng bàn về camera obscura (trong luận văn về hình dạng nhật thực), phản xạ, khúc xạ và ảo giác trong thị giác."
      },
      {
        "n": 4,
        "k": "Cơ chế lập luận",
        "b": "theory",
        "t": "Kết hợp quan sát có hệ thống, thí nghiệm có thể lặp lại và suy luận toán học để kiểm tra các giả thuyết về ánh sáng, rồi trình bày thí nghiệm đủ rõ để người đọc có thể thử lại. Nhiều nghiên cứu mô tả cách làm này như một chu trình quan sát, giả thuyết, thử nghiệm và kiểm chứng độc lập, nhưng cách gọi “phương pháp khoa học” cần dùng thận trọng."
      },
      {
        "n": 5,
        "k": "Giá trị tích cực",
        "b": "verified",
        "t": "Trong “Nghi vấn về Ptolemy” (khoảng 1025–1028), ông phê phán Almagest, Planetary Hypotheses và Optics của Ptolemy, dù rất kính trọng ông này. Theo Sabra, ông viết rằng chân lý được tìm kiếm vì chính nó nhưng “chìm trong bất định”, và các uy tín khoa học không miễn nhiễm với sai lầm. Đây là một lời tuyên bố sớm về thái độ hoài nghi có phương pháp."
      },
      {
        "n": 6,
        "k": "Hạn chế nội tại",
        "b": "debated",
        "t": "Ông không phải “nhà khoa học hiện đại”: thiếu công cụ như thống kê suy diễn và đo lường định lượng chặt chẽ, và vẫn làm việc trong khung triết học của thời đại. Sabra nhắc rằng ông là Ibn al-Haytham chứ không phải Kepler hay Newton. Các danh hiệu như “cha đẻ của phương pháp khoa học hiện đại” còn tranh luận giữa các sử gia."
      },
      {
        "n": 7,
        "k": "Hệ quả lịch sử",
        "b": "verified",
        "t": "Sách Quang học được dịch sang tiếng Latinh và được nhiều học giả châu Âu sau này trích dẫn. Ở thế giới Hồi giáo, nó dường như ít được chú ý cho đến bản bình giải của Kamal al-Din al-Farisi (mất năm 1320)."
      },
      {
        "n": 8,
        "k": "Phản biện từ trường phái khác",
        "b": "verified",
        "t": "Sử gia khoa học lưu ý ông đứng trên vai những người đi trước (Ptolemy, al-Kindi, Ibn Sahl) và thống nhất các nhánh của quang học, nên việc coi ông là “người đầu tiên” làm mờ đi đóng góp của họ; cũng cần phân biệt thành tựu ở lĩnh vực quang học với tuyên bố khái quát về toàn bộ khoa học."
      },
      {
        "n": 9,
        "k": "Giá trị hiện đại",
        "b": "debated",
        "t": "Là hình mẫu của việc tự kiểm tra cả những uy tín mình kính trọng và viết rõ để người khác lặp lại (liên hệ L6 và L12). Cũng là lời nhắc về “viện dẫn uy tín”: ngay chính tên tuổi Ibn al-Haytham cũng không nên được dùng như một lập luận thay cho việc xem lại bằng chứng."
      },
      {
        "n": 10,
        "k": "Đánh giá tổng hợp có điều kiện",
        "b": "debated",
        "t": "Một hình mẫu sớm và đáng quý về hoài nghi có phương pháp trong lĩnh vực quang học và thiên văn học. Nên đánh giá ông trong bối cảnh lịch sử của mình, tránh thần thoại hóa thành “nhà khoa học hiện đại thời trung cổ”."
      }
    ],
    "refs": [
      {
        "cite": "Ibn al-Haytham. Kitāb al-Manāẓir (Book of Optics), viết khoảng 1011–1021; Al-Shukūk ʿalā Baṭlamyūs (Nghi vấn về Ptolemy), khoảng 1025–1028.",
        "q": "Ibn al-Haytham Kitab al-Manazir Book of Optics Doubts Concerning Ptolemy",
        "sourceLevel": "PRIMARY"
      },
      {
        "cite": "A. I. Sabra (1989). The Optics of Ibn al-Haytham, Books I–III: On Direct Vision. Warburg Institute.",
        "q": "Sabra 1989 Optics of Ibn al-Haytham Books I-III On Direct Vision",
        "sourceLevel": "SECONDARY"
      },
      {
        "cite": "A. Mark Smith (2015). From Sight to Light: The Passage from Ancient to Modern Optics. University of Chicago Press.",
        "q": "A. Mark Smith 2015 From Sight to Light passage from ancient to modern optics",
        "sourceLevel": "SECONDARY"
      }
    ]
  },
  "le_quy_don": {
    "id": "le_quy_don",
    "name": "Lê Quý Đôn",
    "era": "Đại Việt thế kỷ XVIII (1726–1784)",
    "aspects": [
      {
        "n": 1,
        "k": "Bối cảnh hình thành",
        "b": "verified",
        "t": "Lê Quý Đôn (1726–1784) sinh trong một gia đình khoa bảng ở trấn Sơn Nam, sống thời Lê Trung hưng khi quyền lực thực tế nằm ở phủ chúa Trịnh. Ông đỗ đầu kỳ thi Hương (Giải nguyên) năm 1743, rồi đỗ Hội nguyên và Bảng nhãn khoa thi năm 1752. Ông đi sứ sang Trung Quốc những năm 1760–1762, gặp gỡ trí thức Thanh và sứ thần Triều Tiên, và làm Hiệp trấn Thuận Hóa năm 1776."
      },
      {
        "n": 2,
        "k": "Nhu cầu ban đầu",
        "b": "theory",
        "t": "Hệ thống hóa nguồn tri thức rời rạc về sử học, luật lệ, địa lý, kinh tế và văn hóa để phục vụ cả học thuật lẫn quản trị. Ông cũng đề xuất nhiều giải pháp hoàn thiện pháp chế, củng cố việc trị nước, phát triển kinh tế và ổn định xã hội."
      },
      {
        "n": 3,
        "k": "Nội dung cốt lõi",
        "b": "theory",
        "t": "Các tác phẩm tiêu biểu: Đại Việt thông sử (1749–1753), Quần thư khảo biện (1757–1761), Bắc sứ thông lục (1763), Vân đài loại ngữ (1773), Phủ biên tạp lục (6 quyển, 1776) và Kiến văn tiểu lục (1777). Các bộ sách phân loại tri thức, khảo cứu kinh sử và ghi chép địa phương theo cách chi tiết."
      },
      {
        "n": 4,
        "k": "Cơ chế lập luận",
        "b": "theory",
        "t": "Kết hợp khảo cứu văn bản (tên “Quần thư khảo biện” nghĩa là khảo xét, biện luận các sách), phân loại và hệ thống hóa trong Vân đài loại ngữ, và ghi chép thực địa trong Phủ biên tạp lục, nơi ông quan tâm ruộng đất, thuế khóa, khoáng sản, sản vật, thương mại, đời sống cư dân và tổ chức hành chính."
      },
      {
        "n": 5,
        "k": "Giá trị tích cực",
        "b": "verified",
        "t": "Ông ghi lại không chỉ sự kiện chính trị mà cả đời sống kinh tế và xã hội của vùng Thuận Hóa – Quảng Nam; Vân đài loại ngữ được xem là bộ bách khoa đồ sộ của thời phong kiến Việt Nam, đạt mức phân loại và hệ thống hóa khá cao. Những điều này làm các tác phẩm có giá trị tư liệu đáng kể."
      },
      {
        "n": 6,
        "k": "Hạn chế nội tại",
        "b": "debated",
        "t": "Ông làm việc trong khung Nho học và thế giới quan thời Lê – Trịnh, với những giới hạn của phương pháp thời đó (thiếu công cụ định lượng, kiểm chứng và phê bình nguồn theo chuẩn hiện đại). Việc gọi ông là “nhà bác học” hay “nhà khoa học” cần đặt trong bối cảnh này và tránh áp chuẩn hiện đại một cách máy móc."
      },
      {
        "n": 7,
        "k": "Hệ quả lịch sử",
        "b": "verified",
        "t": "Các tác phẩm trở thành nguồn tư liệu quan trọng cho nghiên cứu lịch sử, địa lý, văn hóa và chủ quyền; Phủ biên tạp lục có giá trị đặc biệt cho lịch sử vùng Thuận Hóa – Quảng Nam và quá trình mở rộng lãnh thổ về phía Nam."
      },
      {
        "n": 8,
        "k": "Phản biện từ trường phái khác",
        "b": "theory",
        "t": "Khi dùng tác phẩm như tư liệu lịch sử, nên đọc kèm ngữ cảnh hành chính – chính trị: nhiều ghi chép được soạn trong vai trò quan chức triều Lê – Trịnh nên cần đối chiếu với nguồn khác (nhà nghiên cứu thường dùng đối chiếu nguồn như một nguyên tắc chung, xem đọc ngang ở L8)."
      },
      {
        "n": 9,
        "k": "Giá trị hiện đại",
        "b": "debated",
        "t": "Tinh thần thực học: tự học, ghi chép có hệ thống, phân loại và đối chiếu nhiều nguồn có thể truyền cảm hứng cho cách quản lý thông tin hiện nay (liên hệ L8 và L13). Nhưng không nên dùng tên tuổi ông như lập luận thay cho việc kiểm tra từng nhận định."
      },
      {
        "n": 10,
        "k": "Đánh giá tổng hợp có điều kiện",
        "b": "debated",
        "t": "Một hình mẫu Việt Nam tiêu biểu của việc kết hợp thư tịch, khảo cứu và quan sát thực địa trong khuôn khổ tri thức thời đại mình. Đánh giá công tâm là trân trọng đóng góp tư liệu và hệ thống hóa, đồng thời đặt đúng giới hạn lịch sử của phương pháp."
      }
    ],
    "refs": [
      {
        "cite": "Lê Quý Đôn (1773). Vân đài loại ngữ.",
        "q": "Le Quy Don Van dai loai ngu 1773",
        "sourceLevel": "PRIMARY"
      },
      {
        "cite": "Lê Quý Đôn (1776). Phủ biên tạp lục.",
        "q": "Le Quy Don Phu bien tap luc 1776",
        "sourceLevel": "PRIMARY"
      },
      {
        "cite": "Lê Quý Đôn (1757–1761). Quần thư khảo biện.",
        "q": "Le Quy Don Quan thu khao bien",
        "sourceLevel": "PRIMARY"
      },
      {
        "cite": "Alexander Woodside (1998). “Freedom and Elite Political Theory in Vietnam Before the French”, in David Kelly & Anthony Reid (eds.), Asian Freedoms: The Idea of Freedom in East and Southeast Asia. Cambridge University Press.",
        "q": "Alexander Woodside Freedom and Elite Political Theory in Vietnam Before the French Le Quy Don",
        "sourceLevel": "SECONDARY"
      }
    ]
  }
},

      HERITAGE_QUOTES: [
  {
    "id": "hq_bacon",
    "author": "Francis Bacon (1561–1626)",
    "sourceLabel": "The Advancement of Learning (1605), Quyển I, Chương V, mục 8",
    "badge": "verified",
    "sourceLevel": "PRIMARY",
    "origText": "If a man will begin with certainties, he shall end in doubts; but if he will be content to begin with doubts, he shall end in certainties.",
    "en": "If a man will begin with certainties, he shall end in doubts; but if he will be content to begin with doubts, he shall end in certainties.",
    "origNote": null,
    "vi": "Nếu một người bắt đầu bằng những điều chắc chắn, người ấy sẽ kết thúc trong nghi ngờ; nhưng nếu người ấy bằng lòng bắt đầu bằng những nghi ngờ, người ấy sẽ kết thúc trong sự chắc chắn.",
    "verifyNote": "Nguyên văn tiếng Anh đã được xác minh trực tiếp trong ấn bản gốc The Advancement of Learning (1605) của Francis Bacon (Quyển I, Chương V, mục 8). Trong tinh thần LOGOS, “nghi ngờ” ở đây là hoài nghi có phương pháp để kiểm chứng, không phải hoài nghi cực đoan phủ nhận mọi thứ.",
    "scholarQ": "Francis Bacon Advancement of Learning begin with certainties end in doubts",
    "reflectQ": "Có niềm tin nào bạn từng bắt đầu với cảm giác “chắc chắn 100%”, rồi càng tìm hiểu sâu lại càng thấy lung lay không?"
  },
  {
    "id": "hq_goethe",
    "author": "Johann Wolfgang von Goethe (1749–1832)",
    "sourceLabel": "Nguyên văn Đức: Wilhelm Meisters Wanderjahre (1829; in lại trong Maximen und Reflexionen, 1833) · Bản tiếng Anh bên dưới là diễn giải mở rộng",
    "badge": "verified",
    "sourceLevel": "PRIMARY",
    "paraphraseLevel": "PARAPHRASE",
    "origText": "Alles Gescheite ist schon gedacht worden, man muß nur versuchen, es noch einmal zu denken.",
    "literalVi": "Mọi điều sáng suốt đều đã được nghĩ ra, ta chỉ cần cố gắng suy nghĩ lại nó một lần nữa.",
    "en": "All truly wise thoughts have been thought already thousands of times; but to make them truly ours, we must think them over again honestly, till they take root in our personal experience.",
    "origNote": "Tách bạch 3 lớp: (1) Nguyên văn tiếng Đức (1829, PRIMARY): “Alles Gescheite ist schon gedacht worden, man muß nur versuchen, es noch einmal zu denken.” — (2) Dịch sát nghĩa: “Mọi điều sáng suốt đều đã được nghĩ ra, ta chỉ cần cố gắng suy nghĩ lại nó một lần nữa.” — (3) Bản tiếng Anh mở rộng (PARAPHRASE): phóng tác thêm ý “hàng nghìn lần” và “bén rễ vào trải nghiệm cá nhân”.",
    "vi": "Mọi điều sáng suốt đều đã được nghĩ ra, ta chỉ cần cố gắng suy nghĩ lại nó một lần nữa.",
    "verifyNote": "Câu gốc tiếng Đức được Goethe công bố ngay khi còn sống trong bản mở rộng Wilhelm Meisters Wanderjahre (1829, mục Betrachtungen im Sinne der Wanderer), sau đó in lại trong tuyển tập di cảo Maximen und Reflexionen (1833). Bản tiếng Anh dài hơn rất quen thuộc trên mạng là bản diễn giải mở rộng (PARAPHRASE), không phải dịch sát nguyên văn — đặt song song cả hai giúp người học trung thực với văn bản gốc.",
    "scholarQ": "Goethe Alles Gescheite ist schon gedacht worden Wilhelm Meisters Wanderjahre 1829",
    "reflectQ": "Một tri thức bạn từng đọc thấy rất hay nhưng chỉ thực sự “nghĩ lại thành của mình” sau khi tự kiểm chứng hoặc trải nghiệm là gì?"
  },
  {
    "id": "hq_james",
    "author": "Gán nhầm cho William James (Bản in sớm nhất ghi nhận: Zion’s Herald, 7/11/1906)",
    "sourceLabel": "Chưa tìm thấy trong tác phẩm William James · Bản in sớm nhất dẫn lời W. F. Oldham (1904/1906)",
    "badge": "debated",
    "sourceLevel": "UNVERIFIED",
    "en": "A great many people think they are thinking when they are merely rearranging their prejudices.",
    "origNote": "Bản in sớm nhất được ghi nhận xuất hiện trên tuần báo Zion’s Herald (Boston, ngày 7/11/1906), dẫn lại lời Giám mục William Fitzjames Oldham (1904): “Some people think they are thinking when they are merely rearranging their prejudices.” Nhiều biến thể khuyết danh tiếp tục xuất hiện trên báo chí Mỹ (như Buffalo Evening News, 1913) trước khi bị gán nhầm cho William James nhiều thập kỷ sau khi ông mất (1910).",
    "vi": "Rất nhiều người tưởng mình đang tư duy khi họ chỉ đơn thuần là đang sắp xếp lại các định kiến của mình.",
    "verifyNote": "Bài học thực tế của Nguyên tắc II-B: Theo tuyển tập tra cứu Respectfully Quoted của Thư viện Quốc hội Hoa Kỳ (1989) và khảo cứu tư liệu báo chí sơ cấp, câu nói này không xuất hiện trong bất kỳ tác phẩm nào của William James (dù ông bàn ý gần tương tự về sức ì của niềm tin cũ trong Pragmatism, 1907). Việc gán tên William James là UNVERIFIED / gán nhầm; giá trị phản tỉnh của câu nói nằm ở nội dung về Lập luận theo Động cơ, không phụ thuộc vào danh tiếng người được gán tên.",
    "scholarQ": "rearranging their prejudices Zion Herald 1906 Respectfully Quoted William James",
    "reflectQ": "Lần gần nhất bạn nhận ra mình đang “tìm lý lẽ đẹp để bảo vệ định kiến cũ” thay vì thực sự suy nghĩ lại là khi nào?"
  },
  {
    "id": "hq_patton",
    "author": "Thường gắn tên George S. Patton (Tiền thân xác minh: Walter Lippmann, 1915)",
    "sourceLabel": "Gán cho Tướng Patton qua hồi ức hậu kỳ (1979) · Tiền thân sơ cấp: Walter Lippmann, The Stakes of Diplomacy (1915)",
    "badge": "debated",
    "sourceLevel": "DISPUTED",
    "en": "If everyone is thinking alike, then somebody isn't thinking.",
    "origNote": "Nguồn sơ cấp xác minh sớm hơn — Walter Lippmann, The Stakes of Diplomacy (1915): “Where all think alike, no one thinks very much.” Các biến thể khuyết danh tương tự cũng đã lưu hành trên báo chí tiếng Anh từ cuối thế kỷ XIX – đầu thế kỷ XX.",
    "vi": "Nếu tất cả mọi người đều nghĩ giống nhau, thì chắc chắn có ai đó đang không suy nghĩ.",
    "verifyNote": "Việc gán nguyên văn cho Tướng George S. Patton chủ yếu lan truyền từ sách hồi ức của Porter B. Williamson (1979) chứ không từ văn bản đương thời của chính Patton; trong khi tư tưởng tương đương đã được nhà báo Walter Lippmann viết rõ trong The Stakes of Diplomacy (1915). Đồng thời cần lưu ý giới hạn logic: với các sự thật đã kiểm chứng vững chắc (như 2 + 2 = 4), mọi người nghĩ giống nhau không có nghĩa là thiếu tư duy — câu nói cảnh báo về tâm lý bầy đàn (groupthink) trong các quyết định mở.",
    "scholarQ": "Walter Lippmann 1915 The Stakes of Diplomacy Where all think alike",
    "reflectQ": "Trong một nhóm mà ai cũng đồng thanh gật đầu quá nhanh, câu hỏi lịch sự nhưng sắc bén nào bạn có thể đặt ra để mở không gian phản biện?"
  },
  {
    "id": "hq_diogenes",
    "author": "Gán cho Diogenes phái Khuyển Nho (Chưa có nguồn Hy Lạp cổ — UNVERIFIED)",
    "sourceLabel": "Lưu hành hiện đại bằng tiếng Anh · Không tìm thấy nguyên văn Hy Lạp cổ trong Diogenes Laërtius hay tư liệu cổ đại",
    "badge": "debated",
    "sourceLevel": "UNVERIFIED",
    "en": "One original thought is worth a thousand mindless quotings.",
    "origNote": "Diogenes thành Sinope không để lại tác phẩm viết nào còn tồn tại; mọi hiểu biết về ông đến từ nguồn hậu thế như Diogenes Laërtius (Lives and Opinions of Eminent Philosophers, Quyển VI). Câu tiếng Anh này không có nguyên văn Hy Lạp cổ xác thực, chỉ xuất hiện trong tuyển tập hiện đại (như William Safire, Let a Simile Be Your Umbrella, 2001) và văn hóa đại chúng (tranh tường Banksy, 2014).",
    "vi": "Một tư tưởng nguyên bản đáng giá bằng một nghìn câu trích dẫn vô hồn.",
    "verifyNote": "Xếp loại UNVERIFIED về mặt quy gán tác giả: không có chứng cứ sơ cấp Hy Lạp cổ nào cho thấy Diogenes từng nói câu này. Chính sự trớ trêu ấy minh họa rõ tinh thần II-B của LOGOS: đừng dùng danh ngôn gắn tên vĩ nhân như vật trang trí thay cho tư duy độc lập của chính mình.",
    "scholarQ": "One original thought is worth a thousand mindless quotings Diogenes Laertius",
    "reflectQ": "Giữa việc thuộc lòng nhiều câu trích dẫn hay và việc tự rút ra một nhận định trung thực từ trải nghiệm suy xét của chính mình, bạn đang dành thời gian cho bên nào nhiều hơn?"
  }
]
});
