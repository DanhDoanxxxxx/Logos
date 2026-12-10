'use strict';

/* =========================================================================
   DATA (5/5): Thư viện Tri thức (94 Khái niệm) & Bộ thẻ Ôn tập Chủ động (88 thẻ)
   ========================================================================= */
Object.assign(DATA, {
      CONCEPTS: [
  {
    "id": "validity",
    "vi": "Tính hợp lệ (Validity)",
    "en": "Deductive Validity",
    "cat": "Logic",
    "lessonId": "L1",
    "origin": "Tách cấu trúc suy luận khỏi nội dung để kiểm tra bước nhảy từ tiền đề đến kết luận.",
    "mech": "Không có kịch bản nào mọi tiền đề Đúng mà kết luận Sai.",
    "confused": "Tính đúng đắn (Soundness) và sự thật thực tế của câu kết luận.",
    "links": [
      "soundness",
      "toulmin_model",
      "steelman"
    ]
  },
  {
    "id": "soundness",
    "vi": "Tính đúng đắn (Soundness)",
    "en": "Deductive Soundness",
    "cat": "Logic",
    "lessonId": "L1",
    "origin": "Bảo đảm lập luận vừa chặt chẽ về hình thức vừa dựa trên tiền đề đúng thực tế.",
    "mech": "Hợp lệ về cấu trúc + Toàn bộ tiền đề đúng sự thật.",
    "confused": "Lập luận hợp lệ nhưng xuất phát từ tiền đề sai.",
    "links": [
      "validity",
      "jtb",
      "toulmin_model"
    ]
  },
  {
    "id": "toulmin_model",
    "vi": "Mô hình Lập luận Toulmin",
    "en": "Toulmin Model of Argument",
    "cat": "Logic",
    "lessonId": "L7",
    "origin": "Giải phẫu lập luận đời thực vốn có điều kiện và ngoại lệ thay vì khuôn diễn dịch cứng.",
    "mech": "Tách rõ Claim (luận điểm), Grounds (dữ kiện), Warrant (cầu nối ngầm), Backing, Qualifier và Rebuttal.",
    "confused": "Tam đoạn luận hình thức cổ điển không có từ giới hạn và điều kiện ngoại lệ.",
    "links": [
      "validity",
      "steelman",
      "straw_man"
    ]
  },
  {
    "id": "steelman",
    "vi": "Kỹ thuật Steelmanning",
    "en": "Steelmanning / Rapoport Rules",
    "cat": "Logic",
    "lessonId": "L7",
    "origin": "Khắc phục thói quen bóp méo quan điểm đối lập để dễ thắng tranh luận.",
    "mech": "Tái dựng phiên bản mạnh nhất, trung thực nhất của đối phương trước khi phản biện.",
    "confused": "Đồng thuận (Steelman là công bằng nhận thức, không phải đồng ý).",
    "links": [
      "straw_man",
      "toulmin_model",
      "anti_dogmatism"
    ]
  },
  {
    "id": "ad_hominem",
    "vi": "Ngụy biện Ad Hominem",
    "en": "Ad Hominem Fallacy",
    "cat": "Ngụy biện",
    "lessonId": "L2",
    "origin": "Ngăn hành vi né tránh bằng chứng bằng cách công kích cá nhân người nói.",
    "mech": "Chuyển mũi dùi phản bác từ nội dung lập luận sang nhân thân/đời tư người phát biểu.",
    "confused": "Đánh giá xung đột lợi ích hợp lý khi dữ kiện lệ thuộc lời chứng cá nhân.",
    "links": [
      "genetic_fallacy",
      "appeal_authority",
      "lateral_reading"
    ]
  },
  {
    "id": "straw_man",
    "vi": "Ngụy biện Người rơm",
    "en": "Straw Man Fallacy",
    "cat": "Ngụy biện",
    "lessonId": "L2",
    "origin": "Nhận diện việc bóp méo lập luận đối phương thành bản cực đoan, yếu ớt hơn.",
    "mech": "Phóng đại hoặc cắt xén lời nói rồi công kích phiên bản đã bóp méo.",
    "confused": "Chỉ ra hệ quả logic thực sự rút ra từ tiền đề của đối phương.",
    "links": [
      "steelman",
      "ad_hominem",
      "toulmin_model"
    ]
  },
  {
    "id": "genetic_fallacy",
    "vi": "Ngụy biện Nguồn gốc",
    "en": "Genetic Fallacy",
    "cat": "Ngụy biện",
    "lessonId": "L2",
    "origin": "Tránh phán xét chân trị của ý tưởng chỉ dựa vào xuất xứ hay thời đại sinh ra nó.",
    "mech": "Đánh đồng nơi/người tạo ra ý tưởng với tính đúng–sai hiện tại của nó.",
    "confused": "Kiểm chứng độ tin cậy của nguồn tin chưa có bằng chứng độc lập.",
    "links": [
      "ad_hominem",
      "anti_dogmatism",
      "heritage_layers"
    ]
  },
  {
    "id": "appeal_authority",
    "vi": "Ngụy biện Uy tín & Truyền thống",
    "en": "Appeal to Authority / Tradition",
    "cat": "Ngụy biện",
    "lessonId": "L4",
    "origin": "Phân biệt tham khảo chuyên môn có bằng chứng với phục tùng vĩ nhân hay tuổi đời tư tưởng.",
    "mech": "Kết luận điều gì đó đúng CHỈ VÌ người có uy tín nói hoặc nó tồn tại lâu đời.",
    "confused": "Trích dẫn đồng thuận khoa học đi kèm dữ liệu kiểm chứng được.",
    "links": [
      "anti_dogmatism",
      "heritage_layers",
      "ethics_of_belief"
    ]
  },
  {
    "id": "confirmation_bias",
    "vi": "Thiên kiến Xác nhận",
    "en": "Confirmation Bias",
    "cat": "Thiên kiến",
    "lessonId": "L3",
    "origin": "Giải thích xu hướng tâm trí ưu ái dữ kiện ủng hộ niềm tin sẵn có.",
    "mech": "Tìm kiếm dương tính, diễn giải bất đối xứng và truy xuất ký ức chọn lọc.",
    "confused": "Sự thận trọng hợp lý theo suy luận Bayes khi bằng chứng nền rất mạnh.",
    "links": [
      "motivated_reasoning",
      "falsifiability",
      "bayesian_updating"
    ]
  },
  {
    "id": "motivated_reasoning",
    "vi": "Lập luận theo Động cơ",
    "en": "Motivated Reasoning",
    "cat": "Thiên kiến",
    "lessonId": "L3",
    "origin": "Phân biệt tư duy tìm sự thật với tư duy bảo vệ bản sắc hay kết luận mong muốn.",
    "mech": "Cảm xúc và bản sắc nhóm dẫn dắt lý trí đi tìm lý lẽ biện minh cho kết luận có sẵn.",
    "confused": "Thiếu thông minh (người càng giỏi lập luận càng có thể biện minh tinh vi).",
    "links": [
      "confirmation_bias",
      "epistemic_humility",
      "ethics_of_belief"
    ]
  },
  {
    "id": "working_memory",
    "vi": "Giới hạn Trí nhớ Làm việc",
    "en": "Working Memory & Cognitive Load",
    "cat": "Tâm lý nhận thức",
    "lessonId": "L5",
    "origin": "Giải thích vì sao nhồi quá nhiều thông tin mới cùng lúc gây đứt mạch hiểu.",
    "mech": "Dung lượng lõi chỉ giữ khoảng 4 khối mới; khắc phục bằng đóng khối (chunking) và ghi ra ngoài não.",
    "confused": "Thiếu trí thông minh hoặc dung lượng trí nhớ dài hạn.",
    "links": [
      "reconstructive_memory",
      "dual_process"
    ]
  },
  {
    "id": "reconstructive_memory",
    "vi": "Tái kiến tạo Ký ức",
    "en": "Reconstructive Memory",
    "cat": "Tâm lý nhận thức",
    "lessonId": "L5",
    "origin": "Phá vỡ ảo giác rằng trí nhớ hoạt động như cuộn băng ghi hình nguyên bản.",
    "mech": "Mỗi lần nhớ lại, não ghép mảnh ký ức theo khuôn mẫu hiện tại và dễ bị câu hỏi dẫn dắt làm lệch.",
    "confused": "Nói dối có chủ ý (người nhớ sai vẫn có thể cảm thấy chắc chắn 100%).",
    "links": [
      "working_memory",
      "dual_process",
      "confirmation_bias"
    ]
  },
  {
    "id": "dual_process",
    "vi": "Thuyết Xử lý Kép (System 1/2)",
    "en": "Dual Process Theory",
    "cat": "Tâm lý nhận thức",
    "lessonId": "L5",
    "origin": "Mô tả sự khác biệt giữa trực giác nhanh tự động và phân tích chậm tốn tải nhận thức.",
    "mech": "Type 1 chạy nhanh theo lối tắt/kinh nghiệm; Type 2 tốn công sức kiểm tra lại — nhưng là ẩn dụ chức năng, không phải 2 vùng não tách rời.",
    "confused": "Huyền thoại “não trái logic – não phải sáng tạo” hoặc coi Type 1 luôn sai.",
    "links": [
      "working_memory",
      "reconstructive_memory",
      "framing_effect"
    ]
  },
  {
    "id": "jtb",
    "vi": "Tri thức & Sự Biện minh",
    "en": "Epistemic Justification",
    "cat": "Nhận thức luận",
    "lessonId": "L4",
    "origin": "Phân biệt đoán trúng tình cờ với tri thức có nền tảng bằng chứng đáng tin cậy.",
    "mech": "Xem xét niềm tin, chân lý và cấu trúc bằng chứng biện minh (cùng giới hạn bài toán Gettier).",
    "confused": "Cảm giác chắc chắn chủ quan (tin rất mạnh không biến niềm tin thành tri thức).",
    "links": [
      "soundness",
      "epistemic_humility",
      "ethics_of_belief"
    ]
  },
  {
    "id": "epistemic_humility",
    "vi": "Khiêm tốn Nhận thức",
    "en": "Epistemic Humility",
    "cat": "Nhận thức luận",
    "lessonId": "L9",
    "origin": "Nhận rõ giới hạn hiểu biết của bản thân và sẵn sàng cập nhật khi bằng chứng thay đổi.",
    "mech": "Hiệu chỉnh độ chắc chắn (%) tương xứng với chất lượng bằng chứng hiện có.",
    "confused": "Thiếu lập trường (vẫn giữ lập trường rõ khi có bằng chứng thuyết phục).",
    "links": [
      "ethics_of_belief",
      "anti_dogmatism",
      "bayesian_updating"
    ]
  },
  {
    "id": "ethics_of_belief",
    "vi": "Đạo đức của Niềm tin",
    "en": "Ethics of Belief (Clifford vs. James)",
    "cat": "Nhận thức luận",
    "lessonId": "L9",
    "origin": "Làm rõ trách nhiệm đạo đức trước bằng chứng vì niềm tin định hướng hành động ảnh hưởng người khác.",
    "mech": "Đối thoại giữa chuẩn bằng chứng nghiêm ngặt (Clifford) và quyền lựa chọn có trách nhiệm ở câu hỏi sống còn vượt ngoài bằng chứng (James).",
    "confused": "Kiểm duyệt suy nghĩ hay ép mọi người đồng nhất quan điểm.",
    "links": [
      "epistemic_humility",
      "jtb",
      "anti_dogmatism"
    ]
  },
  {
    "id": "falsifiability",
    "vi": "Tính khả bác",
    "en": "Falsifiability",
    "cat": "Khoa học",
    "lessonId": "L6",
    "origin": "Phân biệt giả thuyết khoa học có thể kiểm chứng với tuyên bố mập mờ giải thích mọi kết quả.",
    "mech": "Chỉ rõ trước quan sát nào nếu xảy ra sẽ bác bỏ hoặc làm suy yếu giả thuyết.",
    "confused": "Phủ định sạch trơn hoặc bác bỏ lý thuyết lớn chỉ sau một thí nghiệm trục trặc đơn lẻ.",
    "links": [
      "control_group",
      "causation_correlation",
      "confirmation_bias"
    ]
  },
  {
    "id": "control_group",
    "vi": "Nhóm đối chứng & Biến gây nhiễu",
    "en": "Control Group & Confounders",
    "cat": "Khoa học",
    "lessonId": "L6",
    "origin": "Phân biệt tác động thực sự của can thiệp với hiệu ứng giả dược hoặc yếu tố thứ ba.",
    "mech": "Phân bổ ngẫu nhiên giữa nhóm can thiệp và nhóm đối chứng tương đương trong cùng điều kiện.",
    "confused": "So sánh trước–sau ở một nhóm đơn lẻ không có đối chứng.",
    "links": [
      "causation_correlation",
      "falsifiability",
      "simpson_paradox"
    ]
  },
  {
    "id": "causation_correlation",
    "vi": "Tương quan vs Nhân quả",
    "en": "Correlation vs. Causation",
    "cat": "Khoa học",
    "lessonId": "L6",
    "origin": "Ngăn kết luận vội vàng rằng A gây ra B chỉ vì A và B biến động cùng nhau.",
    "mech": "Kiểm tra đồng thời 4 khả năng: A→B, B→A (nhân quả ngược), biến gây nhiễu C, hoặc trùng hợp ngẫu nhiên.",
    "confused": "Lạm dụng câu “chỉ là tương quan” để phủ nhận bằng chứng hội tụ mạnh (tiêu chí Bradford Hill).",
    "links": [
      "control_group",
      "simpson_paradox",
      "falsifiability"
    ]
  },
  {
    "id": "simpson_paradox",
    "vi": "Nghịch lý Simpson & Tái lập",
    "en": "Simpson's Paradox & Replication",
    "cat": "Khoa học",
    "lessonId": "L6",
    "origin": "Cảnh báo hiện tượng dữ liệu gộp che lấp biến ẩn và rủi ro từ nghiên cứu đơn lẻ cỡ mẫu nhỏ.",
    "mech": "Xu hướng gộp có thể đảo chiều khi tách nhóm con; kết quả chỉ vững khi được nhóm độc lập tái lập.",
    "confused": "Sai phép cộng số học (phép tính gộp vẫn đúng nhưng diễn giải nhân quả bị lệch).",
    "links": [
      "causation_correlation",
      "control_group",
      "base_rate"
    ]
  },
  {
    "id": "lateral_reading",
    "vi": "Đọc ngang (Lateral Reading)",
    "en": "Lateral Reading & SIFT",
    "cat": "Truyền thông",
    "lessonId": "L8",
    "origin": "Kiểm chứng độ tin cậy nguồn tin số khi giao diện chuyên nghiệp có thể được dựng với chi phí rất thấp.",
    "mech": "Rời trang ngay lập tức (mở tab mới) để tra tổ chức đứng sau, nguồn tài trợ và đối chiếu đa nguồn độc lập.",
    "confused": "Đọc lướt cẩu thả (sau khi xác minh nguồn bằng đọc ngang, vẫn cần đọc dọc sâu nội dung).",
    "links": [
      "framing_effect",
      "ad_hominem",
      "anti_dogmatism"
    ]
  },
  {
    "id": "framing_effect",
    "vi": "Hiệu ứng Đóng khung",
    "en": "Framing Effect",
    "cat": "Truyền thông",
    "lessonId": "L8",
    "origin": "Nhận diện cách lựa chọn ngôn từ và góc trình bày số liệu làm đảo ngược cảm xúc và quyết định.",
    "mech": "Cùng dữ kiện toán học tương đương nhưng khung “được cứu” vs “tử vong” hoặc % tương đối vs tuyệt đối tạo phản ứng trái ngược.",
    "confused": "Bịa đặt số liệu (đóng khung tinh vi thường dùng số liệu hoàn toàn thật).",
    "links": [
      "lateral_reading",
      "dual_process",
      "base_rate"
    ]
  },
  {
    "id": "bayesian_updating",
    "vi": "Cập nhật Bayes",
    "en": "Bayesian Updating",
    "cat": "Xác suất & Quyết định",
    "lessonId": "L10",
    "origin": "Cập nhật niềm tin theo từng nấc trước bằng chứng mới thay vì cố chấp hoặc xoay 180 độ cực đoan.",
    "mech": "Kết hợp xác suất nền (Prior) với độ phân biệt của bằng chứng mới để ra xác suất hậu nghiệm (Posterior).",
    "confused": "Bịa ra những con số phần trăm giả tạo kiểu 73,4%.",
    "links": [
      "base_rate",
      "premortem",
      "epistemic_humility"
    ]
  },
  {
    "id": "base_rate",
    "vi": "Tỷ lệ Nền & Tần suất Tự nhiên",
    "en": "Base Rate & Natural Frequencies",
    "cat": "Xác suất & Quyết định",
    "lessonId": "L10",
    "origin": "Ngăn trực giác bị cuốn theo một dấu hiệu riêng lẻ mà quên độ phổ biến ban đầu của hiện tượng.",
    "mech": "Quy xác suất về số trường hợp cụ thể trên 100 hay 1.000 người để nhìn rõ số dương tính thật vs dương tính giả.",
    "confused": "Bỏ qua hoàn toàn bằng chứng đặc thù của trường hợp cá biệt.",
    "links": [
      "bayesian_updating",
      "framing_effect",
      "simpson_paradox"
    ]
  },
  {
    "id": "premortem",
    "vi": "Phân tích Tiền tử thi (Pre-mortem)",
    "en": "Pre-mortem Analysis",
    "cat": "Xác suất & Quyết định",
    "lessonId": "L10",
    "origin": "Phá vỡ thiên kiến lạc quan và tâm lý ngại phản biện trước khi triển khai kế hoạch lớn.",
    "mech": "Giả định kế hoạch ĐÃ thất bại trong tương lai rồi truy ngược các nguyên nhân khả dĩ nhất để phòng ngừa từ hôm nay.",
    "confused": "Tư duy bi quan cản trở hành động (mục tiêu là giảm rủi ro bất đối xứng để làm chắc hơn).",
    "links": [
      "bayesian_updating",
      "base_rate",
      "motivated_reasoning"
    ]
  },
  {
    "id": "anti_dogmatism",
    "vi": "Chống Thần tượng hóa Tri thức",
    "en": "Anti-Dogmatism (II-B)",
    "cat": "Di sản tư tưởng",
    "lessonId": "L4",
    "origin": "Giữ năng lực tự suy xét trước uy tín vĩ nhân, sách giáo khoa và AI.",
    "mech": "Tách Uy tín ≠ Chân lý, Tuổi đời ≠ Đúng đắn, Ý định ≠ Hệ quả, Văn bản gốc ≠ Diễn giải hậu kỳ.",
    "confused": "Phủ nhận cực đoan mọi đóng góp của người đi trước.",
    "links": [
      "heritage_layers",
      "steelman",
      "appeal_authority",
      "ethics_of_belief"
    ]
  },
  {
    "id": "heritage_layers",
    "vi": "Phân tầng Lịch sử Học thuyết",
    "en": "Historical Stratification (II-B)",
    "cat": "Di sản tư tưởng",
    "lessonId": "L9",
    "origin": "Tránh gom các thời kỳ và biến thể khác nhau (như Nho học) thành một khối duy nhất.",
    "mech": "Tách rõ văn bản gốc, tranh luận nội bộ, quá trình thể chế hóa và tiếp biến địa phương.",
    "confused": "Quy mọi hạn chế phong kiến cho một tác giả cổ đại hoặc dùng bối cảnh để miễn trừ đạo đức.",
    "links": [
      "anti_dogmatism",
      "genetic_fallacy",
      "ethics_of_belief"
    ]
  },
  {
    "id": "survivorship_bias",
    "vi": "Thiên kiến Sống sót (Survivorship Bias)",
    "en": "Survivorship Bias",
    "cat": "Thiên kiến",
    "lessonId": "L6",
    "origin": "Ngăn việc rút ra quy luật thành công chỉ từ những trường hợp còn tồn tại mà quên mất mẫu đã thất bại/biến mất.",
    "mech": "Chỉ quan sát nhóm vượt qua bộ lọc sàng lọc (người thành công, công trình còn đứng vững) và quy nạp cho toàn bộ quần thể.",
    "confused": "Phân tích điển hình thực tiễn (case study) có đối chiếu với tỷ lệ nền và nhóm thất bại.",
    "links": [
      "base_rate",
      "causation_correlation",
      "control_group"
    ]
  },
  {
    "id": "anchoring_bias",
    "vi": "Hiệu ứng Neo (Anchoring Effect)",
    "en": "Anchoring & Adjustment Heuristic",
    "cat": "Thiên kiến",
    "lessonId": "L5",
    "origin": "Giải thích vì sao con số xuất hiện đầu tiên — dù hoàn toàn ngẫu nhiên — lại kéo lệch ước lượng sau đó của con người.",
    "mech": "Tâm trí bám vào mốc ban đầu (mỏ neo) rồi thường điều chỉnh không đủ xa khi ước lượng giá trị, xác suất hoặc đàm phán (đây là một cách giải thích; các cơ chế khác như tiếp cận thông tin chọn lọc cũng được đề xuất).",
    "confused": "Sử dụng mức chuẩn tham chiếu hợp lệ từ dữ liệu lịch sử (như Tỷ lệ Nền).",
    "links": [
      "dual_process",
      "framing_effect",
      "base_rate"
    ]
  },
  {
    "id": "sunk_cost",
    "vi": "Ngụy biện Chi phí chìm (Sunk Cost Fallacy)",
    "en": "Sunk Cost Fallacy",
    "cat": "Thiên kiến",
    "lessonId": "L10",
    "origin": "Nhận diện xu hướng tiếp tục đổ nguồn lực vào phương án thua lỗ chỉ vì tiếc công sức/tiền bạc đã bỏ ra không thể thu hồi.",
    "mech": "Lấy chi phí quá khứ làm lý do quyết định tương lai thay vì so sánh lợi ích – rủi ro biên kể từ thời điểm hiện tại.",
    "confused": "Sự kiên trì có căn cứ khi triển vọng tương lai vẫn mang lại giá trị kỳ vọng dương.",
    "links": [
      "premortem",
      "expected_value",
      "motivated_reasoning"
    ]
  },
  {
    "id": "hindsight_bias",
    "vi": "Thiên kiến Nhận thức muộn (Hindsight Bias)",
    "en": "Hindsight Bias ('I-knew-it-all-along')",
    "cat": "Thiên kiến",
    "lessonId": "L3",
    "origin": "Cảnh báo ảo giác “tôi đã biết trước thế nào cũng xảy ra” sau khi kết cục đã ngã ngũ.",
    "mech": "Sau khi biết kết quả, ký ức tự chỉnh sửa lại xác suất dự đoán ban đầu khiến quá khứ trông dễ đoán hơn thực tế rất nhiều.",
    "confused": "Phân tích rút kinh nghiệm dựa trên dự báo và độ chắc chắn đã ghi chép trước khi sự kiện xảy ra.",
    "links": [
      "reconstructive_memory",
      "confirmation_bias",
      "premortem"
    ]
  },
  {
    "id": "false_dilemma",
    "vi": "Ngụy biện Lưỡng nan giả (False Dilemma)",
    "en": "False Dilemma / False Dichotomy",
    "cat": "Ngụy biện",
    "lessonId": "L7",
    "origin": "Phát hiện chiến thuật ép người nghe chỉ được chọn một trong hai cực đoan dù thực tế tồn tại nhiều phương án trung gian.",
    "mech": "Trình bày mệnh đề tuyển (P ∨ Q) như thể đã vét cạn mọi khả năng để loại trừ các giải pháp thứ ba hoặc cách kết hợp.",
    "confused": "Song đề loại trừ thực sự về mặt logic (ví dụ P hoặc ¬P) hoặc ràng buộc nguồn lực chỉ cho phép chọn 1 phương án.",
    "links": [
      "straw_man",
      "toulmin_model",
      "framing_effect"
    ]
  },
  {
    "id": "slippery_slope",
    "vi": "Ngụy biện Trượt dốc (Slippery Slope)",
    "en": "Slippery Slope Fallacy",
    "cat": "Ngụy biện",
    "lessonId": "L7",
    "origin": "Phân biệt cảnh báo hiệu ứng dây chuyền có cơ chế thực chứng với việc nhảy cóc sang thảm họa cực đoan không có cầu nối.",
    "mech": "Khẳng định bước A tất yếu dẫn qua chuỗi B → C → thảm họa Z mà không chứng minh xác suất của từng mắt xích trung gian.",
    "confused": "Phân tích rủi ro hệ thống có dẫn chứng về cơ chế khuếch đại và tiền lệ thực tế.",
    "links": [
      "toulmin_model",
      "causation_correlation",
      "expected_value"
    ]
  },
  {
    "id": "hasty_generalization",
    "vi": "Khái quát hóa Vội vàng (Hasty Generalization)",
    "en": "Hasty Generalization",
    "cat": "Ngụy biện",
    "lessonId": "L6",
    "origin": "Tránh kết luận cho cả một tập hợp lớn chỉ dựa trên vài trải nghiệm cá nhân hoặc mẫu chọn lệch.",
    "mech": "Suy diễn quy nạp từ cỡ mẫu quá nhỏ hoặc không đại diện thành quy luật phổ quát.",
    "confused": "Đưa ra một phản ví dụ duy nhất để bác bỏ một phát biểu tuyệt đối (“Mọi X đều là Y”) — thao tác này lại hoàn toàn hợp lệ.",
    "links": [
      "survivorship_bias",
      "control_group",
      "simpson_paradox"
    ]
  },
  {
    "id": "burden_of_proof",
    "vi": "Đảo ngược Gánh nặng Chứng minh",
    "en": "Shifting the Burden of Proof",
    "cat": "Ngụy biện",
    "lessonId": "L4",
    "origin": "Xác định ai là người có nghĩa vụ cung cấp bằng chứng khi đưa ra một tuyên bố phi thường hoặc khẳng định mới.",
    "mech": "Đưa ra tuyên bố thiếu bằng chứng rồi đòi đối phương phải chứng minh nó Sai, nếu không thì mặc nhiên coi là Đúng.",
    "confused": "Nguyên tắc phòng ngừa trong rủi ro bất đối xứng cao (khi cái giá của việc sai lầm quá lớn cần tạm dừng chờ kiểm định).",
    "links": [
      "falsifiability",
      "jtb",
      "ethics_of_belief"
    ]
  },
  {
    "id": "regression_mean",
    "vi": "Hồi quy về Trung bình (Regression to the Mean)",
    "en": "Regression to the Mean",
    "cat": "Xác suất & Quyết định",
    "lessonId": "L6",
    "origin": "Tránh nhầm lẫn sự tự điều chỉnh thống kê sau một kết quả cực đoan với tác dụng của biện pháp can thiệp.",
    "mech": "Sau một quan sát cao hoặc thấp bất thường do yếu tố ngẫu nhiên, lần đo tiếp theo có xu hướng quay gần mức trung bình ngay cả khi không can thiệp gì.",
    "confused": "Hiệu quả nhân quả thực sự của khen thưởng, trừng phạt hoặc thuốc điều trị (cần nhóm đối chứng để tách bạch).",
    "links": [
      "causation_correlation",
      "control_group",
      "base_rate"
    ]
  },
  {
    "id": "expected_value",
    "vi": "Giá trị Kỳ vọng & Rủi ro Bất đối xứng",
    "en": "Expected Value & Asymmetric Risk",
    "cat": "Xác suất & Quyết định",
    "lessonId": "L10",
    "origin": "Ra quyết định hợp lý dưới bất định bằng cách kết hợp cả xác suất lẫn độ lớn hệ quả của từng kịch bản.",
    "mech": "Cân nhắc tổng (Xác suất × Hệ quả) đồng thời kiểm tra rủi ro hủy diệt (tail risk) không thể gượng dậy nếu sai.",
    "confused": "Chỉ nhìn vào xác suất thắng cao nhất mà bỏ qua mức thiệt hại tối đa khi rơi vào kịch bản xấu.",
    "links": [
      "bayesian_updating",
      "premortem",
      "sunk_cost"
    ]
  },
  {
    "id": "goodhart_law",
    "vi": "Định luật Goodhart (Goodhart's Law)",
    "en": "Goodhart's Law",
    "cat": "Xác suất & Quyết định",
    "lessonId": "L8",
    "origin": "Cảnh báo hiện tượng biến dạng hành vi khi con người chạy theo con số đại diện thay vì mục tiêu thực chất.",
    "mech": "Khi một thước đo (KPI, điểm số, lượt xem) trở thành mục tiêu bị ép tối ưu hóa, nó không còn là thước đo đáng tin cậy nữa. (Cách diễn đạt phổ biến này là của Marilyn Strathern, 1997; bản gốc của Charles Goodhart, 1975, nói rằng một quy luật thống kê quan sát được có xu hướng sụp đổ khi bị dùng làm công cụ điều khiển.)",
    "confused": "Đo lường minh bạch kết hợp nhiều chỉ số cân bằng và kiểm tra chất lượng thực chất.",
    "links": [
      "framing_effect",
      "simpson_paradox",
      "ethics_of_belief"
    ]
  },
  {
    "id": "enthymeme",
    "vi": "Lập luận Ẩn Tiền đề (Enthymeme)",
    "en": "Enthymeme (Implicit Premise)",
    "cat": "Logic",
    "lessonId": "L7",
    "origin": "Nhận diện phần tiền đề bị lược bỏ trong giao tiếp đời thực — nơi ẩn chứa nhiều giả định gây tranh cãi nhất.",
    "mech": "Người nói nhảy thẳng từ một dữ kiện sang kết luận vì ngầm giả định người nghe đã đồng ý với tiền đề trung gian chưa nói ra.",
    "confused": "Lập luận hoàn toàn phi logic (nhiều lập luận đời thực trở nên hợp lệ ngay khi khôi phục tiền đề ẩn hợp lý để kiểm chứng).",
    "links": [
      "toulmin_model",
      "validity",
      "steelman"
    ]
  },
  {
    "id": "echo_chamber",
    "vi": "Buồng vang & Bong bóng Lọc",
    "en": "Echo Chamber vs. Filter Bubble",
    "cat": "Truyền thông",
    "lessonId": "L8",
    "origin": "Phân biệt giữa việc thuật toán thu hẹp nguồn tin và cơ chế xã hội chủ động vô hiệu hóa tiếng nói bên ngoài.",
    "mech": "Bong bóng lọc hạn chế tiếp xúc quan điểm khác; Buồng vang (Nguyen, 2020) nguy hiểm hơn vì chủ động gieo nghi ngờ khiến thành viên không tin nguồn ngoài dù có nhìn thấy.",
    "confused": "Cộng đồng chuyên môn tập trung sâu vào một lĩnh vực nhưng vẫn mở cơ chế phản biện và kiểm chứng độc lập.",
    "links": [
      "lateral_reading",
      "confirmation_bias",
      "motivated_reasoning"
    ]
  },
  {
    "id": "abductive_synthesis",
    "vi": "Suy luận Giả thuyết & Tổng hợp Sáng tạo",
    "en": "Abductive Reasoning & Creative Synthesis",
    "cat": "Khoa học",
    "lessonId": "L11",
    "origin": "Bổ sung vế kiến tạo cho tư duy: diễn dịch và quy nạp giúp kiểm chứng, còn suy luận giả thuyết và tổng hợp liên ngành mới tạo ra lời giải thích và giải pháp mới.",
    "mech": "Quan sát dấu hiệu bất ngờ, kết nối tri thức từ nhiều miền khác nhau để đề xuất giả thuyết khả dĩ nhất (Peirce), sau đó kiểm chứng bằng thử nghiệm nhỏ ngoài thực tế.",
    "confused": "Đoán mò vô căn cứ không kèm tiêu chí kiểm chứng hoặc điều kiện bác bỏ.",
    "links": [
      "falsifiability",
      "bayesian_updating",
      "analysis_paralysis"
    ]
  },
  {
    "id": "analysis_paralysis",
    "vi": "Tê liệt Phân tích & Áp dụng Máy móc",
    "en": "Analysis Paralysis & Mechanical Over-Analysis",
    "cat": "Xác suất & Quyết định",
    "lessonId": "L11",
    "origin": "Cảnh báo mặt trái khi dùng các khung tư duy phản biện một cách cứng nhắc cho mọi tình huống bất kể chi phí trì hoãn.",
    "mech": "Cố tìm sự chắc chắn tuyệt đối hoặc tối đa hóa mọi biến số cho cả quyết định có thể sửa sai (quyết định 2 chiều), khiến mất cơ hội và không nhận được phản hồi thực tế.",
    "confused": "Thận trọng có kỷ luật trước các quyết định 1 chiều có rủi ro lớn hoặc hậu quả khó đảo ngược.",
    "links": [
      "premortem",
      "abductive_synthesis",
      "epistemic_humility"
    ]
  },
  {
    "id": "bias_blind_spot",
    "vi": "Điểm mù Thiên kiến & Ảo giác Miễn nhiễm",
    "en": "Bias Blind Spot & Illusion of Immunity",
    "cat": "Thiên kiến",
    "lessonId": "L11",
    "origin": "Cảnh báo cái bẫy đặc thù của người học tư duy phản biện: lầm tưởng rằng biết gọi tên nhiều ngụy biện và thiên kiến đồng nghĩa với việc bản thân đã miễn nhiễm.",
    "mech": "Ta đánh giá mình qua cảm giác chủ quan về “ý định khách quan” bên trong nhưng đánh giá người khác qua hành vi bên ngoài (Pronin et al., 2002); năng lực phân tích cao không tự xóa bỏ điểm mù này (West et al., 2012).",
    "confused": "Tự tin hợp lý dựa trên quy trình kiểm chứng độc lập, đối chiếu phản chứng và lịch sử hiệu chỉnh đã được ghi nhận.",
    "links": [
      "confirmation_bias",
      "motivated_reasoning",
      "epistemic_humility"
    ]
  }  ,
  {
    "id": "principle_of_charity",
    "vi": "Nguyên tắc Khoan dung (Principle of Charity)",
    "en": "Principle of Charity (Davidson / Quine)",
    "cat": "Di sản tư tưởng",
    "lessonId": "L7",
    "origin": "Giải quyết tình trạng tranh luận vô ích do hai bên hiểu lời đối phương theo nghĩa yếu nhất hoặc phi lý nhất.",
    "mech": "Khi diễn giải phát ngôn hay văn bản cổ điển có nhiều cách hiểu, ưu tiên cách hiểu hợp lý, mạch lạc và mạnh nhất trước khi phản biện.",
    "confused": "Thỏa hiệp vô nguyên tắc hoặc bỏ qua lỗi sai thực sự của đối phương.",
    "links": [
      "steelman",
      "straw_man",
      "heritage_layers"
    ]
  },
  {
    "id": "gewu_zhizhi",
    "vi": "Cách vật trí tri (Tống Nho)",
    "en": "Investigation of Things & Extension of Knowledge",
    "cat": "Di sản tư tưởng",
    "lessonId": "L4",
    "origin": "Cụm “cách vật trí tri” vốn có trong sách Đại học (kinh điển Nho gia có từ trước thời Tống); Trình Di và Chu Hi (Tống Nho) diễn giải và đặt nó vào trung tâm, nhằm gắn việc tu dưỡng đạo đức với khảo sát tỉ mỉ sự vật, văn bản thay vì chỉ suy tưởng thuần túy.",
    "mech": "Quan sát từng sự việc, đọc kỹ kinh điển để nắm quy luật (Lý) bên trong sự vật, tích lũy dần tới chỗ thông suốt.",
    "confused": "Phương pháp thực nghiệm có nhóm đối chứng và đo lường định lượng của khoa học hiện đại.",
    "links": [
      "heritage_layers",
      "anti_dogmatism",
      "epistemic_humility"
    ]
  },
  {
    "id": "dependent_origination",
    "vi": "Duyên khởi (Pratītyasamutpāda)",
    "en": "Dependent Origination / Multi-Causal Conditioning",
    "cat": "Di sản tư tưởng",
    "lessonId": "L6",
    "origin": "Phật giáo Sơ kỳ dùng để phá bỏ lối nhìn một nguyên nhân tuyệt đối (hoặc ngẫu nhiên vô nhân) khi lý giải hiện tượng tâm lý – đời sống.",
    "mech": "Mọi hiện tượng đều sinh khởi và biến đổi dựa trên mạng lưới nhiều điều kiện tương tác lẫn nhau; khi điều kiện đổi, hệ quả đổi.",
    "confused": "Thuyết định mệnh cứng nhắc hoặc nhân quả tuyến tính đơn nhất (A gây B bất chấp bối cảnh).",
    "links": [
      "causation_correlation",
      "heritage_layers",
      "abductive_synthesis"
    ]
  },
  {
    "id": "stoic_dichotomy",
    "vi": "Phân đôi Kiểm soát (Khắc kỷ)",
    "en": "Stoic Dichotomy of Control",
    "cat": "Di sản tư tưởng",
    "lessonId": "L9",
    "origin": "Epictetus phát biểu rõ ngay đầu Enchiridion và Marcus Aurelius tiếp nối, nhằm giữ bình tâm và năng lực phán đoán sáng suốt giữa biến cố ngoài tầm kiểm soát.",
    "mech": "Tách rạch ròi điều thuộc quyền mình (phán đoán, ý định, hành động hiện tại) khỏi điều ngoài quyền mình (kết quả, phản ứng người khác, quá khứ).",
    "confused": "Thái độ cam chịu thụ động, buông xuôi không cố gắng cải thiện hoàn cảnh.",
    "links": [
      "ethics_of_belief",
      "sunk_cost",
      "epistemic_humility"
    ]
  },
  {
    "id": "categorical_imperative",
    "vi": "Mệnh lệnh Tuyệt đối (Kant)",
    "en": "Kant’s Categorical Imperative",
    "cat": "Di sản tư tưởng",
    "lessonId": "L9",
    "origin": "Immanuel Kant xây dựng chuẩn mực đạo đức phổ quát không lệ thuộc vào lợi ích nhất thời hay mệnh lệnh bên ngoài.",
    "mech": "Chỉ hành động theo nguyên tắc mà bạn có thể muốn nó trở thành quy luật phổ quát, và luôn coi con người là mục đích tự thân chứ không chỉ là công cụ.",
    "confused": "Đạo đức hệ quả (như thuyết vị lợi) đánh giá hành động chủ yếu qua kết quả chứ không qua nguyên tắc; hai cách tiếp cận đặt câu hỏi khác nhau và cả hai đều có phiên bản tinh vi.",
    "links": [
      "ethics_of_belief",
      "anti_dogmatism",
      "sapere_aude"
    ]
  },
  {
    "id": "sapere_aude",
    "vi": "Tự chủ Lý trí (Sapere aude)",
    "en": "Intellectual Autonomy (Kant’s Enlightenment)",
    "cat": "Di sản tư tưởng",
    "lessonId": "L4",
    "origin": "Khẩu hiệu mượn từ câu thơ của Horace, được Kant (1784) nêu làm phương châm của Khai sáng để đối trị thói quen ỷ lại hoàn toàn vào người giám hộ, sách vở hay quyền uy.",
    "mech": "Dám tự mình dùng lý trí để kiểm tra bằng chứng và chịu trách nhiệm về niềm tin của mình, kết hợp với đối thoại công khai.",
    "confused": "Chủ nghĩa cá nhân cực đoan bác bỏ mọi đồng thuận chuyên môn và bằng chứng thực nghiệm.",
    "links": [
      "anti_dogmatism",
      "appeal_authority",
      "categorical_imperative"
    ]
  },
  {
    "id": "learning_styles_myth",
    "vi": "Ngộ nhận Phong cách học (Learning Styles / VARK)",
    "en": "Learning Styles Neuromyth (Meshing Hypothesis)",
    "cat": "Tâm lý nhận thức",
    "lessonId": "L5",
    "origin": "Cảnh báo một ngộ nhận phổ biến trong giáo dục: phân loại người học theo Thị giác / Thính giác / Vận động (VARK) rồi chỉ dạy đúng kênh đó.",
    "mech": "Tổng quan thực nghiệm có đối chứng (Pashler et al., 2008) cho thấy chưa có bằng chứng thỏa đáng rằng việc khớp phương pháp dạy với “phong cách học” tự nhận cải thiện kết quả học; hiệu quả thực sự phụ thuộc vào bản chất nội dung và Truy xuất Chủ động.",
    "confused": "Sự khác biệt có thật về sở thích cá nhân hoặc nhu cầu đa phương thức phù hợp với từng môn học (ví dụ hình học cần trực quan).",
    "links": [
      "working_memory",
      "control_group",
      "confirmation_bias"
    ]
  },
  {
    "id": "dunning_kruger",
    "vi": "Hiệu ứng Dunning–Kruger & Phê bình Thống kê",
    "en": "Dunning–Kruger Effect & Statistical Critique",
    "cat": "Thiên kiến",
    "lessonId": "L11",
    "origin": "Giải thích xu hướng người mới bắt đầu đánh giá quá cao năng lực mình, đồng thời lưu ý giới hạn thống kê của hiệu ứng này.",
    "mech": "Thiếu kiến thức nền khiến ta thiếu cả tiêu chuẩn để tự chấm lỗi mình (Kruger & Dunning, 1999); tuy nhiên các phân tích sau này (Nuhfer et al.; Gignac & Zajenkowski, 2020) cho rằng phần lớn mẫu hình “người điểm thấp tự đánh giá quá cao” có thể giải thích bằng hồi quy về trung bình và sai số đo lường (kết luận còn tranh luận).",
    "confused": "Dùng nhãn “Dunning–Kruger” để chế giễu đối phương thay vì kiểm tra lập luận cụ thể.",
    "links": [
      "bias_blind_spot",
      "regression_mean",
      "epistemic_humility"
    ]
  },
  {
    "id": "double_blind_placebo",
    "vi": "Mù đôi & Hiệu ứng Giả dược (Placebo / Nocebo)",
    "en": "Double-Blind Design & Placebo/Nocebo Effects",
    "cat": "Khoa học",
    "lessonId": "L6",
    "origin": "Ngăn kỳ vọng của cả người tham gia lẫn nhà nghiên cứu làm sai lệch kết quả thử nghiệm y học và tâm lý.",
    "mech": "Cả người tham gia lẫn người đo lường đều không biết ai nhận can thiệp thật hay giả dược, nhờ đó tách được tác động sinh học/kỹ thuật thật khỏi hiệu ứng kỳ vọng (Placebo/Nocebo) và thiên kiến quan sát.",
    "confused": "Thử nghiệm mù đơn (chỉ người tham gia không biết) hoặc so sánh trước–sau không có nhóm chứng.",
    "links": [
      "control_group",
      "causation_correlation",
      "regression_mean"
    ]
  },
  {
    "id": "publication_bias_phacking",
    "vi": "Thiên kiến Xuất bản & p-hacking",
    "en": "Publication Bias (File Drawer) & p-hacking",
    "cat": "Khoa học",
    "lessonId": "L6",
    "origin": "Giải thích vì sao nhiều phát hiện đăng tạp chí với p < 0.05 vẫn thất bại khi tái lập độc lập (Ioannidis, 2005).",
    "mech": "Tạp chí ưu tiên đăng kết quả “có ý nghĩa thống kê” và cất kết quả âm tính vào ngăn kéo (File Drawer), cộng với việc thử nhiều phép cắt dữ liệu tới khi đạt p < 0.05 làm tăng vọt tỷ lệ dương tính giả.",
    "confused": "Nghiên cứu có p < 0.05 đã được đăng ký trước giả thuyết (Pre-registration) và chia sẻ dữ liệu mở.",
    "links": [
      "falsifiability",
      "base_rate",
      "goodhart_law"
    ]
  },
  {
    "id": "counterfactual_thinking",
    "vi": "Tư duy Phản thực",
    "en": "Counterfactual Thinking",
    "cat": "Khoa học",
    "lessonId": "L12",
    "origin": "Định nghĩa nhân quả bằng câu hỏi “nếu không có A thì B có xảy ra không?”, nền của khung kết quả tiềm năng (Rubin, Holland).",
    "mech": "Với mỗi tuyên bố nhân quả, hỏi nhóm so sánh nào đại diện đáng tin cho thế giới không có can thiệp, vì ta không quan sát được cả hai thế giới cho cùng một đối tượng.",
    "confused": "Đồng nhất “trước–sau” của một nhóm với tác động của can thiệp mà quên rằng nhóm ấy có thể đã tự thay đổi.",
    "links": [
      "causation_correlation",
      "control_group",
      "regression_mean"
    ]
  },
  {
    "id": "selection_collider_bias",
    "vi": "Thiên kiến Chọn mẫu & Collider",
    "en": "Selection & Collider Bias",
    "cat": "Khoa học",
    "lessonId": "L12",
    "origin": "Khi chỉ nhìn nhóm đã bị lọc theo tiêu chí phụ thuộc vào cả hai biến, hai biến vốn độc lập có thể trở nên tương quan (Berkson, 1946).",
    "mech": "Hỏi dữ liệu này đã qua bộ lọc nào (được tuyển, nhập viện, còn tồn tại) và liệu bộ lọc đó có phụ thuộc vào cả hai biến đang so sánh không.",
    "confused": "Tin rằng điều chỉnh thêm càng nhiều biến thì càng loại được sai lệch, trong khi điều chỉnh nhầm một collider có thể tạo ra tương quan giả.",
    "links": [
      "survivorship_bias",
      "causation_correlation",
      "simpson_paradox"
    ]
  },
  {
    "id": "natural_experiment",
    "vi": "Thí nghiệm Tự nhiên",
    "en": "Natural Experiment",
    "cat": "Khoa học",
    "lessonId": "L12",
    "origin": "Hoàn cảnh ngoài tầm kiểm soát của nhà nghiên cứu khiến các nhóm bị “phân bổ” gần như độc lập với đặc điểm của họ (ví dụ nghiên cứu cấp nước của John Snow).",
    "mech": "Tìm một sự kiện hoặc quy tắc tạo ra nhóm chịu tác động và nhóm đối chứng tương tự, rồi so sánh thay đổi (khác biệt trong khác biệt) và kiểm tra giả định xu hướng song song.",
    "confused": "Coi mọi so sánh “có/không” trong dữ liệu có sẵn là thí nghiệm tự nhiên, dù việc phân nhóm vẫn gắn với các đặc điểm gây nhiễu.",
    "links": [
      "control_group",
      "counterfactual_thinking",
      "causation_correlation"
    ]
  },
  {
    "id": "external_validity",
    "vi": "Giá trị Nội tại vs Ngoại giá trị",
    "en": "Internal vs. External Validity",
    "cat": "Khoa học",
    "lessonId": "L12",
    "origin": "Giá trị nội tại là mức độ kết luận nhân quả đúng trong chính nghiên cứu; ngoại giá trị là mức độ kết quả khái quát sang người và bối cảnh khác (Henrich và cs., 2010).",
    "mech": "Sau khi đánh giá thiết kế, hỏi tiếp mẫu nghiên cứu giống hay khác nhóm mình quan tâm ở điểm nào có thể làm đổi kết quả.",
    "confused": "Cho rằng RCT sạch ở một nhóm đặc thù đương nhiên đúng cho mọi nhóm khác.",
    "links": [
      "control_group",
      "publication_bias_phacking",
      "survivorship_bias"
    ]
  },
  {
    "id": "intention_to_treat",
    "vi": "Phân tích theo Ý định Điều trị (ITT)",
    "en": "Intention-to-Treat Analysis",
    "cat": "Khoa học",
    "lessonId": "L12",
    "origin": "Phân tích mọi người theo nhóm họ được phân bổ ngẫu nhiên, kể cả khi họ bỏ thuốc hay đổi nhóm, để giữ tính so sánh công bằng.",
    "mech": "Khi đọc một RCT, kiểm tra xem báo cáo có phân tích theo nhóm được phân bổ không, và tỷ lệ bỏ cuộc ở hai nhóm là bao nhiêu.",
    "confused": "Loại những người không tuân thủ khỏi phân tích (per-protocol) rồi coi kết quả như bằng chứng ngẫu nhiên sạch; hoặc ngược lại, quên rằng ITT đo hiệu quả của việc được chỉ định chứ không phải của việc dùng đầy đủ.",
    "links": [
      "double_blind_placebo",
      "control_group",
      "counterfactual_thinking"
    ]
  },
  {
    "id": "relative_vs_absolute_risk",
    "vi": "Nguy cơ Tương đối vs Tuyệt đối",
    "en": "Relative vs. Absolute Risk",
    "cat": "Khoa học",
    "lessonId": "L13",
    "origin": "Hai cách mô tả cùng một thay đổi nguy cơ: giảm theo tỷ lệ so với mức nền (tương đối) hoặc theo số ca trên số người (tuyệt đối). Gigerenzer và cs. (2007) ghi nhận sự nhầm lẫn này phổ biến trong y tế.",
    "mech": "Đòi mức nền và số ca trên mẫu số; tính giảm nguy cơ tuyệt đối và số người cần điều trị, rồi mới đánh giá tầm quan trọng.",
    "confused": "Nghe “giảm 50%” và cho rằng một nửa số người sẽ được lợi, trong khi mức nền rất thấp có thể khiến lợi ích tuyệt đối rất nhỏ.",
    "links": [
      "framing_effect",
      "base_rate",
      "bayesian_updating"
    ]
  },
  {
    "id": "statistical_vs_practical",
    "vi": "Ý nghĩa Thống kê vs Thực tiễn",
    "en": "Statistical vs. Practical Significance",
    "cat": "Khoa học",
    "lessonId": "L13",
    "origin": "Tuyên bố của ASA (2016): p-value không đo độ lớn hay tầm quan trọng của hiệu ứng và không phải xác suất giả thuyết đúng.",
    "mech": "Luôn hỏi độ lớn hiệu ứng, khoảng tin cậy và cỡ mẫu; xem hiệu ứng có đủ lớn để quan trọng với quyết định không.",
    "confused": "Coi p < 0,05 là “quan trọng” và p > 0,05 là “chắc chắn không có”; hoặc so sánh hai nhóm bằng p-value riêng của từng nhóm.",
    "links": [
      "publication_bias_phacking",
      "falsifiability",
      "texas_sharpshooter"
    ]
  },
  {
    "id": "ecological_fallacy",
    "vi": "Ngụy biện Sinh thái",
    "en": "Ecological Fallacy",
    "cat": "Khoa học",
    "lessonId": "L13",
    "origin": "Robinson (1950) cho thấy tương quan giữa các nhóm có thể khác hoặc ngược với tương quan giữa các cá nhân trong nhóm.",
    "mech": "Xác định đơn vị phân tích của dữ liệu (cá nhân, trường, quận, quốc gia) và chỉ kết luận ở cấp đó, trừ khi có dữ liệu ở cấp thấp hơn.",
    "confused": "Từ “nơi có nhiều A thì có nhiều B” suy ra “người có A thì có B”.",
    "links": [
      "simpson_paradox",
      "causation_correlation",
      "hasty_generalization"
    ]
  },
  {
    "id": "texas_sharpshooter",
    "vi": "Ngụy biện Xạ thủ Texas",
    "en": "Texas Sharpshooter Fallacy",
    "cat": "Khoa học",
    "lessonId": "L13",
    "origin": "Cách gọi dân gian (không phải thuật ngữ của một nghiên cứu cụ thể) cho việc bắn trước rồi vẽ bia quanh chỗ trúng, tức là chọn giả thuyết sau khi đã thấy dữ liệu.",
    "mech": "Hỏi giả thuyết có được nêu trước khi thấy dữ liệu không, đã thử bao nhiêu phép so sánh và liệu kết quả có lặp lại trên dữ liệu độc lập.",
    "confused": "Nhầm việc khám phá mẫu hình trong dữ liệu có sẵn (hợp lệ để sinh giả thuyết) với việc kiểm chứng giả thuyết đó.",
    "links": [
      "publication_bias_phacking",
      "confirmation_bias",
      "hasty_generalization"
    ]
  },
  {
    "id": "misleading_axis",
    "vi": "Biểu đồ Méo & Hệ số Nói dối",
    "en": "Misleading Axes & Lie Factor",
    "cat": "Khoa học",
    "lessonId": "L13",
    "origin": "Tufte (1983) định nghĩa lie factor là tỷ số giữa độ lớn hiệu ứng thể hiện trên đồ thị và độ lớn hiệu ứng trong dữ liệu.",
    "mech": "Kiểm tra trục tung có bắt đầu từ 0 với biểu đồ cột, thang hai trục, cửa sổ thời gian, và đơn vị diện tích hay thể tích thay cho độ dài.",
    "confused": "Áp một quy tắc cứng “trục phải từ 0” cho mọi biểu đồ; với biểu đồ đường, quy tắc này có ngoại lệ hợp lý.",
    "links": [
      "framing_effect",
      "anchoring_bias",
      "goodhart_law"
    ]
  },
  {
    "id": "argument_as_inquiry",
    "vi": "Tranh luận như Khảo cứu Hợp tác",
    "en": "Argument as Cooperative Inquiry",
    "cat": "Logic",
    "lessonId": "L14",
    "origin": "Lakoff & Johnson (1980) mô tả ẩn dụ “tranh luận là chiến tranh”; ngữ dụng–biện chứng (van Eemeren & Grootendorst, 2004) coi tranh luận lý tưởng là thảo luận phê phán nhằm giải quyết bất đồng bằng lý lẽ.",
    "mech": "Trước khi phản bác, xác nhận mục tiêu chung và nhắc lại quan điểm đối phương; tìm xem hai bên bất đồng ở tiền đề, bằng chứng hay giá trị.",
    "confused": "Cho rằng hợp tác nghĩa là tránh phê phán; thực ra phê phán mạnh lý lẽ vẫn hoàn toàn phù hợp.",
    "links": [
      "steelman",
      "principle_of_charity",
      "straw_man"
    ]
  },
  {
    "id": "persuasion_vs_manipulation",
    "vi": "Thuyết phục hợp lệ vs Thao túng",
    "en": "Rational Persuasion vs. Manipulation",
    "cat": "Logic",
    "lessonId": "L14",
    "origin": "Phân biệt kinh điển trong lý thuyết lập luận và đạo đức học: thuyết phục tôn trọng năng lực suy xét của người nghe, thao túng né tránh hoặc khai thác nó.",
    "mech": "Tự hỏi: người nghe có thể kiểm tra lý do của mình không? Mình có minh bạch về ý định không? Nếu họ biết mình đang làm gì, họ có thấy bị lừa không?",
    "confused": "Coi mọi lời kêu gọi cảm xúc là thao túng; cảm xúc liên quan đến hậu quả thật của chủ đề là hợp lệ.",
    "links": [
      "framing_effect",
      "ad_hominem",
      "anchoring_bias"
    ]
  },
  {
    "id": "peer_disagreement",
    "vi": "Bất đồng giữa những Người ngang tài",
    "en": "Peer Disagreement",
    "cat": "Logic",
    "lessonId": "L14",
    "origin": "Vấn đề nhận thức luận hiện đại (Christensen, Kelly và những người khác): nên điều chỉnh niềm tin thế nào khi một người ngang tài, cùng bằng chứng, kết luận khác.",
    "mech": "Coi bất đồng là một bằng chứng mới: kiểm tra lại lập luận của mình, tìm xem hai bên có cùng bằng chứng không, rồi quyết định mức điều chỉnh độ tự tin.",
    "confused": "Cho rằng luôn phải “chia đôi” hoặc ngược lại luôn giữ nguyên; triết học vẫn tranh luận và câu trả lời phụ thuộc bối cảnh.",
    "links": [
      "epistemic_humility",
      "bias_blind_spot",
      "dunning_kruger"
    ]
  },
  {
    "id": "backfire_effect_debate",
    "vi": "Hiệu ứng Phản tác dụng (còn tranh luận)",
    "en": "Backfire Effect (Contested)",
    "cat": "Khoa học",
    "lessonId": "L14",
    "origin": "Nyhan & Reifler (2010) báo cáo sửa thông tin sai có thể làm niềm tin sai mạnh thêm ở một số nhóm; Wood & Porter (2019) không thấy hiệu ứng trong 52 vấn đề với hơn 10.100 người tham gia.",
    "mech": "Khi sửa sai, dẫn nguồn dễ kiểm tra, giải thích thay thế và tránh làm mất thể diện; không giả định sửa sai luôn thất bại hoặc luôn đủ để thay đổi thái độ.",
    "confused": "Dùng nghiên cứu năm 2010 như bằng chứng chắc chắn rằng “sự thật làm người ta cố chấp hơn”.",
    "links": [
      "motivated_reasoning",
      "confirmation_bias",
      "lateral_reading"
    ]
  },
  {
    "id": "mind_change_criterion",
    "vi": "Tiêu chí Đổi ý",
    "en": "Mind-Change Criterion",
    "cat": "Logic",
    "lessonId": "L14",
    "origin": "Kỹ thuật thực hành ứng dụng tinh thần khả bác (Popper) vào niềm tin cá nhân: nêu trước bằng chứng nào sẽ khiến mình điều chỉnh quan điểm.",
    "mech": "Trước khi tranh luận, mỗi bên nêu một loại bằng chứng hoặc kết quả có thể khiến mình đổi ý; nếu không nghĩ ra được, xem lại đây là niềm tin hay là bản sắc.",
    "confused": "Coi đây là nghi thức hình thức; tiêu chí chỉ có giá trị nếu cả hai bên thật sự cam kết theo nó.",
    "links": [
      "falsifiability",
      "anti_dogmatism",
      "epistemic_humility"
    ]
  },
  {
    "id": "circular_reasoning",
    "vi": "Lập luận Vòng tròn (Xin điều cần chứng minh)",
    "en": "Circular Reasoning / Begging the Question",
    "cat": "Ngụy biện",
    "lessonId": "L2",
    "origin": "Aristotle (Prior Analytics) mô tả lỗi “xin điều cần chứng minh” (petitio principii): kết luận bị dùng, dưới dạng này hay dạng khác, làm tiền đề của chính nó.",
    "mech": "Kiểm tra xem tiền đề có độc lập với kết luận không, hay chỉ diễn đạt lại kết luận bằng từ khác, đến mức ai chưa chấp nhận kết luận thì cũng không thể chấp nhận tiền đề.",
    "confused": "Một suy diễn hợp lệ luôn “chứa” kết luận trong tiền đề về mặt thông tin; lỗi vòng tròn nằm ở chỗ tiền đề không thể được biết hoặc chấp nhận độc lập với kết luận.",
    "links": [
      "validity",
      "soundness",
      "burden_of_proof"
    ]
  },
  {
    "id": "equivocation",
    "vi": "Ngụy biện Đánh tráo Nghĩa",
    "en": "Equivocation",
    "cat": "Ngụy biện",
    "lessonId": "L2",
    "origin": "Aristotle (Sophistical Refutations) phân tích các nhầm lẫn sinh ra từ từ đa nghĩa: cùng một từ mang nghĩa khác nhau ở các bước của lập luận.",
    "mech": "Liệt kê thuật ngữ then chốt xuất hiện nhiều lần và kiểm tra xem nó mang cùng một nghĩa ở mọi bước hay không.",
    "confused": "Một từ có nhiều nghĩa không tự nó là ngụy biện; lỗi chỉ xảy ra khi kết luận dựa vào sự trượt nghĩa.",
    "links": [
      "validity",
      "enthymeme",
      "principle_of_charity"
    ]
  },
  {
    "id": "red_herring",
    "vi": "Lạc đề (Red Herring)",
    "en": "Red Herring",
    "cat": "Ngụy biện",
    "lessonId": "L2",
    "origin": "Cách gọi ẩn dụ cho việc đưa vào một vấn đề không liên quan để chuyển hướng cuộc thảo luận; trong thảo luận phê phán, đó là vi phạm quy tắc liên quan (van Eemeren & Grootendorst).",
    "mech": "Nhắc lại câu hỏi gốc, rồi hỏi: điểm vừa nêu làm tăng hay giảm khả năng đúng của kết luận đang bàn?",
    "confused": "Một nhận xét liên quan nhưng chưa quen thuộc, hoặc một lời mở rộng bối cảnh hữu ích, khác với việc cố tình né câu hỏi.",
    "links": [
      "straw_man",
      "ad_hominem",
      "argument_as_inquiry"
    ]
  },
  {
    "id": "appeal_popularity",
    "vi": "Viện dẫn Số đông (Ad Populum)",
    "en": "Appeal to Popularity / Bandwagon",
    "cat": "Ngụy biện",
    "lessonId": "L2",
    "origin": "Lập luận rằng một điều đúng chỉ vì nhiều người tin hoặc làm, khác với việc dùng đồng thuận chuyên gia dựa trên bằng chứng độc lập.",
    "mech": "Tách hai câu hỏi: nhiều người tin vì có bằng chứng hay vì sao chép nhau? Các nguồn đồng thuận có độc lập với nhau không?",
    "confused": "Đồng thuận khoa học dựa trên bằng chứng độc lập là bằng chứng hợp lệ; số đông cũng là căn cứ hợp lệ cho câu hỏi về sở thích hay quyết định tập thể.",
    "links": [
      "appeal_authority",
      "echo_chamber",
      "anti_dogmatism"
    ]
  },
  {
    "id": "tu_quoque",
    "vi": "Ngụy biện “Anh cũng vậy” (Tu Quoque)",
    "en": "Tu Quoque",
    "cat": "Ngụy biện",
    "lessonId": "L2",
    "origin": "Tiếng Latin nghĩa là “bạn cũng thế”: bác bỏ lập luận bằng cách chỉ ra người nói không làm đúng điều mình nói.",
    "mech": "Tách tính đúng của lập luận khỏi sự nhất quán hành vi của người nói; sự bất nhất có thể đáng chú ý khi xét độ tin cậy hay thiện chí nhưng không tự bác bỏ lập luận.",
    "confused": "Chỉ ra mâu thuẫn trong chính lập luận của đối phương (nhất quán nội tại) là hợp lệ, khác với việc chỉ ra họ không sống đúng điều mình nói.",
    "links": [
      "ad_hominem",
      "burden_of_proof",
      "principle_of_charity"
    ]
  },
  {
    "id": "no_true_scotsman",
    "vi": "Ngụy biện “Không phải người Scotland chân chính”",
    "en": "No True Scotsman",
    "cat": "Ngụy biện",
    "lessonId": "L2",
    "origin": "Antony Flew (1975) đặt tên cho việc cứu một khẳng định chung bằng cách định nghĩa lại nhóm để loại bỏ ca phản ví dụ (“người Scotland chân chính không bỏ đường vào cháo”).",
    "mech": "Khi gặp phản ví dụ, kiểm tra xem tiêu chí “chân chính” có được nêu trước hay chỉ thêm vào sau để thoát khỏi phản ví dụ.",
    "confused": "Làm rõ định nghĩa có căn cứ không phải ngụy biện, miễn là tiêu chí được nêu từ đầu và áp dụng nhất quán.",
    "links": [
      "falsifiability",
      "hasty_generalization",
      "motivated_reasoning"
    ]
  },
  {
    "id": "post_hoc",
    "vi": "Ngụy biện Sau đó nên bởi đó (Post Hoc)",
    "en": "Post Hoc Ergo Propter Hoc",
    "cat": "Ngụy biện",
    "lessonId": "L6",
    "origin": "Cụm Latin “sau đó, nên bởi đó”: kết luận A gây ra B chỉ vì B xảy ra sau A.",
    "mech": "Hỏi: B có thể xảy ra mà không có A không (nhóm đối chứng)? Có nguyên nhân chung, hồi quy về trung bình hay trùng hợp không?",
    "confused": "Thứ tự thời gian là điều kiện cần của nhân quả (nguyên nhân không đến sau hệ quả) nhưng chưa đủ.",
    "links": [
      "causation_correlation",
      "regression_mean",
      "control_group"
    ]
  },
  {
    "id": "cherry_picking",
    "vi": "Chọn lọc Dữ liệu (Cherry-picking)",
    "en": "Cherry-picking",
    "cat": "Khoa học",
    "lessonId": "L13",
    "origin": "Chỉ trình bày phần dữ liệu ủng hộ kết luận (cửa sổ thời gian, nhóm con, nghiên cứu, mốc so sánh) và bỏ phần không ủng hộ.",
    "mech": "Hỏi: dữ liệu đầy đủ là gì? Cửa sổ thời gian, nhóm con hay nguồn nào bị bỏ? Tiêu chí chọn có được nêu trước khi thấy kết quả không?",
    "confused": "Chọn dữ liệu có chủ đích là hợp lệ khi tiêu chí được nêu trước và công khai (ví dụ tiêu chí loại trừ đăng ký trước); lỗi là chọn sau khi đã thấy kết quả.",
    "links": [
      "texas_sharpshooter",
      "publication_bias_phacking",
      "survivorship_bias"
    ]
  },
  {
    "id": "availability_heuristic",
    "vi": "Heuristic Sẵn có (Availability)",
    "en": "Availability Heuristic",
    "cat": "Tâm lý nhận thức",
    "lessonId": "L5",
    "origin": "Tversky & Kahneman (1973): ta đánh giá tần suất hay xác suất của một sự kiện theo mức độ dễ nhớ ra ví dụ về nó.",
    "mech": "Hỏi: mình đang nghĩ nhiều về điều này vì nó thường xảy ra hay vì nó nổi bật (tin tức, cảm xúc mạnh, mới xảy ra)? Tìm dữ liệu tần suất thật.",
    "confused": "Dùng ví dụ dễ nhớ làm manh mối ban đầu là hợp lý khi môi trường phản ánh tần suất thật; vấn đề xuất hiện khi mức nổi bật bị truyền thông hoặc cảm xúc bóp méo.",
    "links": [
      "dual_process",
      "base_rate",
      "hindsight_bias"
    ]
  },
  {
    "id": "conjunction_fallacy",
    "vi": "Ngụy biện Hội (Bài toán Linda)",
    "en": "Conjunction Fallacy",
    "cat": "Xác suất & Quyết định",
    "lessonId": "L10",
    "origin": "Tversky & Kahneman (1983): với bài toán Linda, khoảng 85% người tham gia xếp “nhân viên ngân hàng và hoạt động nữ quyền” có khả năng cao hơn “nhân viên ngân hàng”, trái với quy tắc P(A và B) ≤ P(A).",
    "mech": "Nhớ rằng thêm chi tiết chỉ có thể giữ nguyên hoặc giảm xác suất. Đổi sang tần suất (“trong 100 người như Linda, bao nhiêu người...”) giúp giảm lỗi rõ rệt (Fiedler, 1988: khoảng 20% mắc lỗi).",
    "confused": "Câu chuyện hợp lý hơn không đồng nghĩa với xác suất cao hơn. Một phần kết quả còn bị tranh luận do cách hiểu câu hỏi, nên hiệu ứng đã được nghiên cứu rất nhiều.",
    "links": [
      "base_rate",
      "dual_process",
      "hasty_generalization"
    ]
  },
  {
    "id": "overconfidence",
    "vi": "Quá tự tin (Overconfidence)",
    "en": "Overconfidence",
    "cat": "Xác suất & Quyết định",
    "lessonId": "L10",
    "origin": "Lichtenstein, Fischhoff & Phillips (1982) tổng hợp bằng chứng rằng độ tự tin của con người thường cao hơn tỷ lệ đúng thực tế.",
    "mech": "Ghi dự đoán kèm độ chắc chắn (%), rồi so tỷ lệ đúng thực với độ chắc chắn đã nêu (hiệu chỉnh); dùng khoảng ước lượng rộng hơn.",
    "confused": "Hiệu chỉnh tốt nghĩa là độ tự tin khớp với tần suất đúng, không phải luôn nói mình kém chắc chắn.",
    "links": [
      "bayesian_updating",
      "epistemic_humility",
      "dunning_kruger"
    ]
  },
  {
    "id": "fundamental_attribution_error",
    "vi": "Sai lầm Quy kết Cơ bản",
    "en": "Fundamental Attribution Error",
    "cat": "Tâm lý nhận thức",
    "lessonId": "L3",
    "origin": "Jones & Harris (1967) thấy người ta quy bài viết cho thái độ của người viết ngay cả khi biết họ bị giao lập trường; Ross (1977) đặt tên “sai lầm quy kết cơ bản”.",
    "mech": "Trước khi kết luận về tính cách một người, hỏi: hoàn cảnh nào có thể khiến hầu hết mọi người cư xử như vậy?",
    "confused": "Mức độ phổ quát giữa các nền văn hóa và độ lớn của hiệu ứng còn tranh luận; không có nghĩa là tính cách không ảnh hưởng đến hành vi.",
    "links": [
      "bias_blind_spot",
      "principle_of_charity",
      "hasty_generalization"
    ]
  },
  {
    "id": "planning_fallacy",
    "vi": "Ngụy biện Lập kế hoạch",
    "en": "Planning Fallacy",
    "cat": "Xác suất & Quyết định",
    "lessonId": "L10",
    "origin": "Kahneman & Tversky (1979) mô tả xu hướng ước lượng thời gian và chi phí quá lạc quan; Buehler, Griffin & Ross (1994) khảo sát thực nghiệm; Kahneman & Lovallo (1993) đề xuất “góc nhìn bên ngoài”: dựa vào các dự án tương tự.",
    "mech": "Thay vì ước lượng từ kế hoạch của riêng mình, tra phân bố thời gian và chi phí thực của các dự án tương tự (lớp tham chiếu) rồi mới điều chỉnh theo đặc thù.",
    "confused": "Không phải mọi ước lượng lạc quan đều sai; vấn đề là xu hướng hệ thống ở các dự án phức tạp. Dữ liệu từ dự án tương tự giúp hiệu chỉnh.",
    "links": [
      "premortem",
      "hindsight_bias",
      "expected_value"
    ]
  },
  {
    "id": "loss_aversion",
    "vi": "Né tránh Mất mát (còn tranh luận)",
    "en": "Loss Aversion",
    "cat": "Xác suất & Quyết định",
    "lessonId": "L10",
    "origin": "Kahneman & Tversky (1979, lý thuyết triển vọng): mất mát thường được cảm nhận mạnh hơn lợi ích tương đương; nhiều thí nghiệm ước lượng khoảng gấp đôi.",
    "mech": "Đổi khung quyết định sang trạng thái cuối cùng, hoặc hỏi “nếu hôm nay chưa sở hữu thứ này, mình có chọn nó không?” để tách cảm giác mất mát khỏi giá trị thực.",
    "confused": "Độ lớn và phạm vi của hiệu ứng còn tranh luận (Gal & Rucker, 2018 cho rằng một số hiện tượng thường quy cho nó có thể giải thích bằng cơ chế khác); không phải mọi lựa chọn bảo thủ đều là thiên kiến.",
    "links": [
      "sunk_cost",
      "framing_effect",
      "expected_value"
    ]
  },
  {
    "id": "groupthink",
    "vi": "Tư duy Bầy đàn (Groupthink)",
    "en": "Groupthink",
    "cat": "Tâm lý nhận thức",
    "lessonId": "L14",
    "origin": "Janis (1972) mô tả nhóm gắn kết cao có thể ưu tiên đồng thuận hơn đánh giá thực tế, với các ví dụ như quyết định vịnh Con Heo năm 1961; bằng chứng thực nghiệm về mô hình này sau đó ủng hộ không đồng đều.",
    "mech": "Thu ý kiến độc lập bằng văn bản trước khi thảo luận, phân công người phản biện, dùng tiền tử thi và để người lãnh đạo nói quan điểm sau cùng.",
    "confused": "Đồng thuận nhanh vì bằng chứng rõ ràng không phải groupthink; dấu hiệu là đồng thuận đi kèm áp lực, tự kiểm duyệt và bỏ qua phương án khác.",
    "links": [
      "premortem",
      "echo_chamber",
      "principle_of_charity"
    ]
  },
  {
    "id": "prosecutors_fallacy",
    "vi": "Ngụy biện Công tố viên",
    "en": "Prosecutor’s Fallacy",
    "cat": "Xác suất & Quyết định",
    "lessonId": "L10",
    "origin": "Thompson & Schumann (1987) đặt tên cho việc nhầm xác suất “bằng chứng này xuất hiện nếu bị cáo vô tội” với xác suất “bị cáo vô tội nếu bằng chứng này xuất hiện”; họ cũng nêu “ngụy biện của bên bào chữa” theo chiều ngược lại.",
    "mech": "Viết rõ hai xác suất có điều kiện P(chứng cứ | vô tội) và P(vô tội | chứng cứ); tính bằng tần suất tự nhiên trên toàn bộ quần thể người có thể liên quan.",
    "confused": "Bên bào chữa cũng có thể mắc lỗi khi coi bằng chứng là vô giá trị chỉ vì còn người khác có thể trùng khớp; con số hiếm gặp vẫn có thể là bằng chứng mạnh khi kết hợp đúng với tỷ lệ nền.",
    "links": [
      "base_rate",
      "bayesian_updating",
      "ecological_fallacy"
    ]
  },
  {
    "id": "occams_razor",
    "vi": "Dao cạo Occam",
    "en": "Occam’s Razor (Parsimony)",
    "cat": "Nhận thức luận",
    "lessonId": "L11",
    "origin": "Gắn với William xứ Ockham (thế kỷ XIV): không nên giả định thêm thực thể ngoài mức cần thiết; công thức quen thuộc hiện nay là cách diễn đạt về sau.",
    "mech": "Khi hai giải thích khớp dữ kiện ngang nhau, ưu tiên giải thích cần ít giả định độc lập hơn, rồi vẫn phải kiểm chứng.",
    "confused": "Không có nghĩa “giải thích đơn giản nhất luôn đúng”: đây là nguyên tắc ưu tiên để tìm kiếm, không phải bằng chứng.",
    "links": [
      "abductive_synthesis",
      "falsifiability",
      "bayesian_updating"
    ]
  },
  {
    "id": "gettier_problem",
    "vi": "Vấn đề Gettier",
    "en": "Gettier Problem",
    "cat": "Nhận thức luận",
    "lessonId": "L9",
    "origin": "Edmund Gettier (1963) đưa ra các phản ví dụ cho định nghĩa tri thức là niềm tin đúng được biện minh: có những trường hợp niềm tin vừa đúng vừa có lý do nhưng đúng chỉ do may mắn.",
    "mech": "Khi đánh giá một niềm tin đúng có lý do, hỏi: lý do có thật sự liên hệ với sự thật, hay niềm tin đúng chỉ nhờ trùng hợp?",
    "confused": "Đây là vấn đề của triết học về định nghĩa tri thức; không có nghĩa mọi niềm tin có lý do đều đáng nghi trong đời thường.",
    "links": [
      "jtb",
      "epistemic_humility",
      "ethics_of_belief"
    ]
  },
  {
    "id": "effect_size",
    "vi": "Cỡ Hiệu ứng (Effect Size)",
    "en": "Effect Size",
    "cat": "Khoa học",
    "lessonId": "L13",
    "origin": "Jacob Cohen (1988) phổ biến các chỉ số cỡ hiệu ứng và gợi ý ngưỡng tham khảo (d khoảng 0,2 nhỏ; 0,5 vừa; 0,8 lớn), đồng thời lưu ý đây chỉ là quy ước thô.",
    "mech": "Luôn hỏi độ lớn hiệu ứng và khoảng tin cậy chứ không chỉ p-value, rồi đặt độ lớn vào bối cảnh thực tiễn (chi phí, lợi ích, nhóm so sánh).",
    "confused": "Coi các ngưỡng 0,2/0,5/0,8 là quy tắc cứng; ý nghĩa của một hiệu ứng phụ thuộc lĩnh vực và hậu quả.",
    "links": [
      "statistical_vs_practical",
      "publication_bias_phacking",
      "relative_vs_absolute_risk"
    ]
  },
  {
    "id": "information_disorder",
    "vi": "Rối loạn Thông tin (Mis-, Dis-, Mal-)",
    "en": "Information Disorder",
    "cat": "Truyền thông",
    "lessonId": "L8",
    "origin": "Wardle & Derakhshan (2017) phân loại theo hai trục (thông tin có sai không; có ý định gây hại không): misinformation (sai, không chủ ý hại), disinformation (sai, có chủ ý hại), malinformation (thật nhưng dùng để gây hại).",
    "mech": "Trước khi phản ứng, hỏi: thông tin sai hay thật? Người chia sẻ có biết và có ý định hại không? Câu trả lời quyết định cách đáp.",
    "confused": "Phân loại dựa vào ý định, mà ý định khó biết; không nên vội gán nhãn “disinformation” cho người chỉ chia sẻ nhầm.",
    "links": [
      "lateral_reading",
      "echo_chamber",
      "backfire_effect_debate"
    ]
  },
  {
    "id": "false_balance",
    "vi": "Cân bằng Giả (False Balance)",
    "en": "False Balance",
    "cat": "Truyền thông",
    "lessonId": "L14",
    "origin": "Boykoff & Boykoff (2004) phân tích việc báo chí Mỹ đưa tin về biến đổi khí hậu theo kiểu “cân bằng” hai phía dù bằng chứng nghiêng hẳn về một phía.",
    "mech": "Hỏi: bằng chứng và đồng thuận chuyên gia phân bố thế nào? Trình bày hai phía ngang nhau có truyền đạt đúng mức độ tranh cãi thực không?",
    "confused": "Trình bày nhiều quan điểm khi vấn đề còn tranh luận thật sự, hoặc là câu hỏi về giá trị, là hợp lệ; lỗi chỉ xảy ra khi bằng chứng không cân bằng.",
    "links": [
      "echo_chamber",
      "lateral_reading",
      "epistemic_humility"
    ]
  },
  {
    "id": "illusory_truth",
    "vi": "Hiệu ứng Ảo giác Chân lý",
    "en": "Illusory Truth Effect",
    "cat": "Tâm lý nhận thức",
    "lessonId": "L8",
    "origin": "Hasher, Goldstein & Toppino (1977) thấy rằng nhắc lại một phát biểu làm nó được đánh giá là đúng hơn; Fazio và cs. (2015) báo cáo hiệu ứng này xuất hiện cả khi người ta vốn biết điều đúng.",
    "mech": "Nhận ra cảm giác “nghe quen nên đúng”, kiểm chứng độc lập thay vì dựa vào số lần đã nghe; khi sửa sai, nêu sự thật trước thay vì lặp lại nguyên tin đồn.",
    "confused": "Sự quen thuộc không phải bằng chứng, nhưng cũng thường là tín hiệu hợp lý vì điều đúng hay được nghe nhiều; vấn đề là tín hiệu này có thể bị khai thác.",
    "links": [
      "echo_chamber",
      "lateral_reading",
      "confirmation_bias"
    ]
  },
  {
    "id": "san_biao_mozi",
    "vi": "Tam biểu của Mặc Tử (ba chuẩn đánh giá)",
    "en": "Mohist Three Standards",
    "cat": "Di sản tư tưởng",
    "lessonId": "L6",
    "origin": "Mặc gia đề xuất ba chuẩn để đánh giá một học thuyết: tiền lệ của thánh vương, kinh nghiệm cảm quan của dân chúng và lợi ích thực tế khi áp dụng.",
    "mech": "Với một khẳng định, hỏi: nguồn có thẩm quyền nào hậu thuẫn? Quan sát trực tiếp nói gì? Áp dụng thực tế có đạt kết quả như tuyên bố không? Rồi bổ sung phần còn thiếu của chuẩn hiện đại (đối chứng, kiểm soát thiên kiến).",
    "confused": "Đồng nhất tam biểu với phương pháp khoa học hiện đại; nó không có nhóm đối chứng hay kiểm soát thiên kiến, và “tiền lệ” có thể lỗi thời hoặc thiên vị.",
    "links": [
      "falsifiability",
      "control_group",
      "appeal_authority",
      "anti_dogmatism"
    ]
  },
  {
    "id": "qiwu_perspective",
    "vi": "Tề vật luận & Tính tương đối của góc nhìn (Trang Tử)",
    "en": "Qiwu Lun: Perspective and Skepticism",
    "cat": "Di sản tư tưởng",
    "lessonId": "L9",
    "origin": "Chương 2 của Trang Tử đặt câu hỏi về độ chắc chắn của tri thức từ một vị trí duy nhất và chỉ ra các phán đoán thị – phi thay đổi theo góc nhìn; học giả tranh luận ông là nhà hoài nghi, tương đối luận hay thấu thị.",
    "mech": "Trước khi tranh luận “ai đúng”, thử diễn đạt vấn đề từ vị trí của bên kia và hỏi điều gì làm hai phán đoán khác nhau (tiền đề, giá trị, bối cảnh).",
    "confused": "Coi đây là chủ nghĩa tương đối kiểu “mọi quan điểm ngang nhau”; khiêm tốn nhận thức không có nghĩa là bỏ kiểm chứng bằng chứng.",
    "links": [
      "epistemic_humility",
      "principle_of_charity",
      "bias_blind_spot",
      "anti_dogmatism"
    ]
  },
  {
    "id": "ibn_haytham_doubt",
    "vi": "Hoài nghi có phương pháp (Ibn al-Haytham)",
    "en": "Methodical Doubt (Ibn al-Haytham)",
    "cat": "Di sản tư tưởng",
    "lessonId": "L6",
    "origin": "Trong “Nghi vấn về Ptolemy” (khoảng 1025–1028) và Sách Quang học (1011–1021), Ibn al-Haytham phê phán các uy tín mình kính trọng và trình bày thí nghiệm đủ rõ để lặp lại.",
    "mech": "Tách tính đúng của một nhận định khỏi uy tín của người nói; kiểm tra lại bằng quan sát hoặc tính toán độc lập, và ghi đủ để người khác lặp lại.",
    "confused": "Gọi ông là “cha đẻ phương pháp khoa học hiện đại” như một sự thật dứt khoát; sử gia còn tranh luận và nhắc rằng ông đứng trên vai nhiều người đi trước.",
    "links": [
      "falsifiability",
      "appeal_authority",
      "epistemic_humility",
      "anti_dogmatism"
    ]
  },
  {
    "id": "khao_bien_thuc_hoc",
    "vi": "Khảo biện & Thực học (Lê Quý Đôn)",
    "en": "Critical Compilation and Practical Learning",
    "cat": "Di sản tư tưởng",
    "lessonId": "L8",
    "origin": "Lê Quý Đôn khảo cứu và biện luận kinh sử (Quần thư khảo biện), phân loại tri thức (Vân đài loại ngữ) và ghi chép thực địa (Phủ biên tạp lục).",
    "mech": "Khi tiếp nhận một nguồn tri thức, kết hợp ba việc: khảo xét văn bản, phân loại và đặt vào hệ thống, và đối chiếu với quan sát thực tế hoặc nguồn độc lập.",
    "confused": "Nhầm việc sưu tầm, tổng hợp nhiều tư liệu với việc tự động kiểm chứng chúng; tổng hợp vẫn cần phê bình nguồn.",
    "links": [
      "lateral_reading",
      "principle_of_charity",
      "gewu_zhizhi",
      "survivorship_bias"
    ]
  }
],

      RECALL_DECK: [
  {
    "id": "rc1",
    "topic": "L1 · Validity vs Soundness",
    "q": "Diễn giải bằng lời của bạn: Tại sao một lập luận có thể hoàn toàn Hợp lệ (Valid) nhưng kết luận vẫn Sai thực tế?",
    "a": "Hợp lệ chỉ kiểm tra cấu trúc suy luận (nếu mọi tiền đề đúng thì kết luận tất yếu đúng). Nếu ít nhất một tiền đề sai thực tế, lập luận Không đúng đắn (Unsound) và kết luận có thể sai."
  },
  {
    "id": "rc2",
    "topic": "L2 · Ad Hominem vs Độ tin cậy",
    "q": "Khi nào việc nêu ra xung đột lợi ích của người nói KHÔNG phải là ngụy biện Ad Hominem, và giới hạn của nhận định đó là gì?",
    "a": "Khi kết luận phụ thuộc vào lời chứng cá nhân hoặc dữ liệu chưa công khai để tự kiểm chứng. Giới hạn: chỉ dẫn tới kết luận “cần kiểm chứng độc lập”, không nhảy thẳng sang “họ chắc chắn sai”."
  },
  {
    "id": "rc3",
    "topic": "L3 · Confirmation Bias",
    "q": "Nêu 3 kênh vận hành của Thiên kiến Xác nhận (Nickerson, 1998) và vì sao biết tên thiên kiến vẫn chưa đủ để thoát khỏi nó?",
    "a": "3 kênh: tìm kiếm chọn lọc, diễn giải bất đối xứng, truy xuất ký ức chọn lọc. Biết tên chưa đủ vì cơ chế vận hành tự động và gắn bản sắc; cần quy trình tìm phản chứng và đối thoại đa chiều."
  },
  {
    "id": "rc4",
    "topic": "L1 · Khẳng định hệ quả",
    "q": "Nêu một ví dụ đời sống của lỗi “Nếu P thì Q; có Q; vậy P” và kịch bản phản ví dụ bác bỏ nó.",
    "a": "Ví dụ: “Nếu dự án thất bại thì có phàn nàn; có phàn nàn nên chắc chắn thất bại.” Phản ví dụ: P Sai (dự án thành công) và Q Đúng (vẫn có phàn nàn) → mọi tiền đề Đúng nhưng kết luận Sai."
  },
  {
    "id": "rc5",
    "topic": "L5 · Tái kiến tạo Ký ức",
    "q": "Thí nghiệm “đâm nát vs va chạm” của Loftus & Palmer (1974) cho thấy điều gì về bản chất ký ức con người?",
    "a": "Ký ức không phải cuộn băng ghi hình nguyên bản mà được tái kiến tạo mỗi lần nhớ lại; chỉ một động từ gợi ý trong câu hỏi sau sự kiện cũng có thể làm lệch ước lượng và tăng tỷ lệ báo cáo thấy chi tiết không có thật (kính vỡ); cơ chế chính xác (ký ức bị biến đổi hay chỉ thiên lệch khi trả lời) vẫn còn tranh luận."
  },
  {
    "id": "rc6",
    "topic": "L5 · Trí nhớ Làm việc & System 1/2",
    "q": "Vì sao không nên hiểu “Hệ thống 1 / Hệ thống 2” như hai vùng giải phẫu não, và trực giác chuyên gia chỉ đáng tin trong điều kiện nào?",
    "a": "System 1/2 chỉ là mô hình chức năng trừu tượng chứ không phải hai vùng não tách biệt. Theo Kahneman & Klein (2009), trực giác chuyên gia chỉ đáng tin trong môi trường có quy luật đủ đều đặn và phản hồi nhanh rõ ràng."
  },
  {
    "id": "rc7",
    "topic": "L4 · Chống thần tượng hóa",
    "q": "Nêu 4 cặp khái niệm bắt buộc phải phân biệt khi đánh giá phát biểu của vĩ nhân hoặc tư tưởng lâu đời.",
    "a": "(1) Uy tín người nói vs Tính đúng đắn; (2) Tuổi đời tư tưởng vs Giá trị chân lý; (3) Ý định ban đầu vs Hệ quả thực tế; (4) Văn bản gốc vs Diễn giải hậu kỳ."
  },
  {
    "id": "rc8",
    "topic": "L6 · Tương quan vs Nhân quả",
    "q": "Khi thấy hai biến A và B tương quan mạnh trong dữ liệu, 4 khả năng cấu trúc nhân quả nào cần kiểm tra trước khi kết luận?",
    "a": "(1) A gây ra B; (2) B gây ra A (nhân quả ngược); (3) Biến gây nhiễu C gây ra cả A và B; (4) Trùng hợp ngẫu nhiên. Cần soi thêm thiết kế đối chứng (RCT) hoặc tổ hợp tiêu chí Bradford Hill."
  },
  {
    "id": "rc9",
    "topic": "L6 · Nghịch lý Simpson & Tái lập",
    "q": "Nghịch lý Simpson là gì và dự án tái lập 100 nghiên cứu (2015) nhắc ta điều gì khi đọc báo cáo khoa học?",
    "a": "Nghịch lý Simpson xảy ra khi xu hướng trong dữ liệu gộp đảo ngược hoàn toàn khi tách theo nhóm con (do biến ẩn). Khủng hoảng tái lập nhắc không coi một nghiên cứu đơn lẻ cỡ mẫu nhỏ là chân lý đóng khung."
  },
  {
    "id": "rc10",
    "topic": "L7 · Mô hình Toulmin",
    "q": "Trong mô hình Toulmin, sự khác biệt giữa Grounds (Dữ kiện) và Warrant (Cầu nối) là gì, và vì sao nhiều bất đồng ẩn nằm ở Warrant?",
    "a": "Grounds là bằng chứng/số liệu đưa ra; Warrant là nguyên tắc hoặc giả định ngầm giải thích TẠI SAO dữ kiện đó dẫn tới kết luận. Người tranh luận thường nói tắt Warrant nên hai bên cãi số liệu mà không chạm gốc bất đồng."
  },
  {
    "id": "rc11",
    "topic": "L7 · Quy tắc Rapoport",
    "q": "Nêu thứ tự 4 bước của Quy tắc Rapoport trước khi bác bỏ quan điểm của người khác.",
    "a": "(1) Diễn đạt lại lập trường đối phương công bằng và sắc bén đến mức họ công nhận (Steelman); (2) Nêu điểm đồng ý; (3) Nêu điều học được từ họ; (4) Chỉ sau đó mới trình bày phản biện."
  },
  {
    "id": "rc12",
    "topic": "L8 · Đọc ngang (Lateral Reading)",
    "q": "Đọc ngang khác Đọc dọc ở điểm cốt lõi nào và 4 bước SIFT gồm những gì?",
    "a": "Đọc dọc ở lại phân tích bên trong một trang web (dễ bị giao diện đẹp đánh lừa); Đọc ngang mở ngay tab mới tra tổ chức/tác giả qua nguồn độc lập. SIFT: Stop – Investigate – Find better coverage – Trace to original."
  },
  {
    "id": "rc13",
    "topic": "L8 · Đóng khung (Framing)",
    "q": "Hiệu ứng Đóng khung hoạt động thế nào và cách đơn giản nhất để tự giải độc khi đọc số liệu phần trăm giật gân là gì?",
    "a": "Cùng dữ kiện toán học tương đương nhưng đổi khung ngôn từ (cứu sống vs tử vong, % tương đối vs tuyệt đối) làm đảo ngược phản ứng cảm xúc. Cách giải độc: viết lại theo cả hai khung đối xứng và quy về số tuyệt đối."
  },
  {
    "id": "rc14",
    "topic": "L9 · Clifford vs James",
    "q": "Điểm bất đồng cốt lõi giữa W. K. Clifford (1877) và William James (1896) về Đạo đức của Niềm tin là gì?",
    "a": "Clifford khẳng định luôn sai trái khi tin điều gì thiếu bằng chứng đầy đủ (câu chuyện con tàu). James đồng ý với chuẩn bằng chứng ở câu hỏi thực chứng, nhưng cho rằng ở lựa chọn sống còn bắt buộc không thể quyết định thuần bằng lý trí, ta có quyền đặt niềm tin có trách nhiệm."
  },
  {
    "id": "rc15",
    "topic": "L10 · Tỷ lệ Nền (Base Rate)",
    "q": "Bệnh hiếm gặp ở 1% dân số (10/1.000 người), xét nghiệm đúng 90% cả hai chiều. Vì sao người có kết quả dương tính lần 1 chỉ có ~8,3% khả năng mắc bệnh thay vì 90%?",
    "a": "Trên 1.000 người có 9 dương tính thật (90% của 10 người bệnh) nhưng có tới 99 dương tính giả (10% của 990 người khỏe). Xác suất mắc bệnh thật là 9 / (9 + 99) = 9/108 ≈ 8,33%."
  },
  {
    "id": "rc16",
    "topic": "II-B · Chống lệ thuộc AI & Phân tầng",
    "q": "Vì sao không thể gộp Khổng Tử thời Xuân Thu với Hán Nho, Tống Nho — và theo tinh thần Sapere aude, ta cần làm gì trước câu trả lời thuyết phục của AI?",
    "a": "Mỗi thời kỳ Nho học có bối cảnh, văn bản và thể chế khác nhau (Tiên Tần có Mạnh–Tuân, Hán Nho thể chế hóa, Tống Nho phát triển Lý học và Tâm học; chú giải của Chu Hi về sau được chọn làm chuẩn khoa cử từ đời Nguyên). Trước AI, luôn tách dữ kiện–suy luận, kiểm chứng nguồn gốc độc lập và giữ quyền phản biện."
  },
  {
    "id": "rc17",
    "topic": "L1 · Phản đảo vs Đảo ngược",
    "q": "Cho mệnh đề “Nếu trời mưa thì đường ướt” (P → Q). Mệnh đề nào tương đương logic với nó: “Nếu đường ướt thì trời mưa” (Q → P) hay “Nếu đường không ướt thì trời không mưa” (¬Q → ¬P)?",
    "a": "Chỉ mệnh đề phản đảo (¬Q → ¬P) tương đương logic với P → Q. Đảo ngược (Q → P) là lỗi Khẳng định hệ quả vì đường có thể ướt do xe tưới cây."
  },
  {
    "id": "rc18",
    "topic": "L2 · Ngụy biện của ngụy biện",
    "q": "“Ngụy biện của ngụy biện” (Fallacy Fallacy) là gì và vì sao không nên dùng tên gọi ngụy biện như vũ khí kết thúc tranh luận?",
    "a": "Là lỗi kết luận rằng quan điểm của đối phương chắc chắn Sai CHỈ VÌ cách họ lập luận cho nó có chứa ngụy biện. Một kết luận đúng thực tế vẫn có thể bị bảo vệ bằng lập luận kém — cần sửa lập luận thay vì chỉ gắn nhãn."
  },
  {
    "id": "rc19",
    "topic": "L3 · Lập luận theo Động cơ",
    "q": "Theo Kunda (1990) và Kahan và cs. (bản thảo 2013, xuất bản 2017), vì sao người có năng lực toán học và lập luận cao đôi khi lại rơi vào phân cực mạnh hơn khi bàn về chủ đề gắn với bản sắc nhóm?",
    "a": "Một cách giải thích được đề xuất là năng lực suy luận sắc bén có thể bị dùng để bác bỏ bằng chứng trái chiều tinh vi hơn (Motivated Reasoning) nhằm bảo vệ vị thế và bản sắc nhóm. Đây là kết quả thú vị nhưng độ tái lập và cách diễn giải vẫn còn tranh luận."
  },
  {
    "id": "rc20",
    "topic": "L3 · Thiên kiến Nhận thức muộn",
    "q": "Thiên kiến Nhận thức muộn (Hindsight Bias) làm hỏng việc rút kinh nghiệm thế nào và cách chống lại nó là gì?",
    "a": "Nó khiến ta tự huyễn hoặc rằng kết cục “rõ rành rành từ đầu”, từ đó đánh giá quá cao trực giác bản thân và phán xét bất công quyết định quá khứ. Cách chống: ghi lại dự đoán, lý do và độ chắc chắn (%) TRƯỚC khi kết quả xảy ra."
  },
  {
    "id": "rc21",
    "topic": "L4 · Gánh nặng Chứng minh",
    "q": "Vì sao câu nói “Anh không chứng minh được nó sai thì nghĩa là nó đúng” mắc lỗi Đảo ngược Gánh nặng Chứng minh, và ngoại lệ thực tế nào cần lưu ý?",
    "a": "Người đưa ra khẳng định mới/phi thường có nghĩa vụ cung cấp bằng chứng; thiếu bằng chứng phản bác không tự tạo thành bằng chứng khẳng định. Ngoại lệ thực dụng: khi rủi ro thảm họa cực lớn (như an toàn thuốc/hạt nhân), ta áp dụng nguyên tắc phòng ngừa đòi hỏi chứng minh an toàn trước khi triển khai."
  },
  {
    "id": "rc22",
    "topic": "L5 · Hiệu ứng Neo",
    "q": "Hiệu ứng Neo (Anchoring) vận hành ra sao trong đàm phán hoặc ước lượng số liệu, và bước tự vệ đơn giản nhất là gì?",
    "a": "Con số xuất hiện đầu tiên trở thành mốc tham chiếu vô thức khiến các điều chỉnh sau đó thường không đủ xa. Tự vệ: tự ước lượng độc lập dựa trên Tỷ lệ Nền TRƯỚC khi xem con số đề xuất, hoặc chủ động nghĩ lý do tại sao mốc neo đó sai lệch nghiêm trọng."
  },
  {
    "id": "rc23",
    "topic": "L6 · Thiên kiến Sống sót",
    "q": "Câu chuyện “Nhiều tỷ phú công nghệ bỏ học đại học nên bỏ học dễ thành công hơn” mắc lỗi nhận thức gì? Cần bổ sung dữ liệu nào để đánh giá công bằng?",
    "a": "Mắc Thiên kiến Sống sót (Survivorship Bias): chỉ nhìn nhóm cực nhỏ sống sót và nổi tiếng mà bỏ qua hàng triệu người bỏ học không thành công. Cần so sánh tỷ lệ thành công trên TOÀN BỘ nhóm bỏ học so với toàn bộ nhóm tốt nghiệp (Tỷ lệ Nền)."
  },
  {
    "id": "rc24",
    "topic": "L6 · Hồi quy về Trung bình",
    "q": "Một huấn luyện viên thấy mỗi lần mắng cầu thủ sau trận đá cực tệ thì trận sau họ đá khá hơn, còn khen sau trận xuất thần thì trận sau họ đá kém đi. Giải thích nào chặt chẽ hơn kết luận “mắng hiệu quả hơn khen”?",
    "a": "Hồi quy về Trung bình (Regression to the Mean): phong độ cực tệ hoặc cực đỉnh chứa phần lớn yếu tố dao động ngẫu nhiên nên trận tiếp theo tự nhiên có xu hướng quay gần mức trung bình bất kể khen hay mắng."
  },
  {
    "id": "rc25",
    "topic": "L6 · Khả bác & Duhem–Quine",
    "q": "Luận đề Duhem–Quine bổ sung lưu ý quan trọng nào cho chuẩn mực Tính khả bác (Falsifiability) của Karl Popper trong thực nghiệm khoa học?",
    "a": "Một giả thuyết khoa học không bao giờ được kiểm thử đơn lẻ mà luôn đi kèm các giả định phụ trợ (thiết bị đo, điều kiện mẫu). Khi thực nghiệm lệch dự đoán, lỗi có thể nằm ở giả thuyết chính HOẶC ở một giả định phụ trợ — nên khoa học cần tái lập độc lập."
  },
  {
    "id": "rc26",
    "topic": "L7 · Ẩn Tiền đề (Enthymeme)",
    "q": "Khi nghe câu “Anh ta chưa từng làm quản lý nên chắc chắn không dẫn dắt được dự án này”, tiền đề ẩn (Enthymeme) nằm ở đâu và cần kiểm tra nó thế nào?",
    "a": "Tiền đề ẩn là: “Mọi người chưa từng làm quản lý đều không thể dẫn dắt dự án”. Khi lôi nó ra ánh sáng, ta thấy ngay đây là khái quát hóa quá mức — có thể kiểm tra bằng phản ví dụ về năng lực chuyên môn, khả năng điều phối và cơ chế hỗ trợ."
  },
  {
    "id": "rc27",
    "topic": "L7 · Lưỡng nan giả & Trượt dốc",
    "q": "Làm sao phân biệt một lập luận Trượt dốc ngụy biện với một cảnh báo rủi ro dây chuyền có cơ sở?",
    "a": "Trượt dốc ngụy biện nhảy cóc từ bước A sang thảm họa Z mà không chỉ ra cơ chế hay xác suất của từng bước trung gian. Cảnh báo có cơ sở phải giải trình cụ thể cơ chế khuếch đại, động cơ tổ chức hoặc tiền lệ lịch sử cho từng mắt xích."
  },
  {
    "id": "rc28",
    "topic": "L8 · Buồng vang vs Bong bóng lọc",
    "q": "Theo C. Thi Nguyen (2020), vì sao Buồng vang (Echo Chamber) khó tháo gỡ hơn Bong bóng lọc (Filter Bubble)?",
    "a": "Bong bóng lọc chỉ làm ta ít thấy quan điểm khác (có thể giảm bằng cách đổi nguồn tin); còn Buồng vang chủ động hạ uy tín sẵn mọi nguồn bên ngoài nên ngay cả khi người trong cuộc nhìn thấy bằng chứng trái chiều, họ vẫn coi đó là âm mưu hoặc dối trá."
  },
  {
    "id": "rc29",
    "topic": "L8 · Định luật Goodhart",
    "q": "Định luật Goodhart phát biểu điều gì? Cho một ví dụ về chỉ số KPI bị biến dạng khi bị ép tối ưu hóa.",
    "a": "“Khi một thước đo trở thành mục tiêu, nó không còn là thước đo tốt nữa” (cách diễn đạt phổ biến của Strathern, 1997, dựa trên phát biểu gốc của Goodhart, 1975). Ví dụ: ép chỉ tiêu tỷ lệ học sinh giỏi dẫn tới nới lỏng chấm điểm; ép số dòng code dẫn tới viết mã dài dòng thay vì giải quyết bài toán."
  },
  {
    "id": "rc30",
    "topic": "L9 · Khiêm tốn Nhận thức",
    "q": "Khiêm tốn Nhận thức (Intellectual Humility) khác với tự ti hay thuyết tương đối (“ai nói cũng đúng”) ở điểm nào?",
    "a": "Người khiêm tốn nhận thức vẫn theo đuổi chuẩn bằng chứng nghiêm ngặt và sẵn sàng bảo vệ kết luận có cơ sở mạnh, nhưng luôn ý thức giới hạn hiểu biết của mình và sẵn sàng cập nhật khi xuất hiện bằng chứng tốt hơn — không buông xuôi chân lý."
  },
  {
    "id": "rc31",
    "topic": "L10 · Ngụy biện Chi phí chìm",
    "q": "Khi đánh giá xem có nên dừng một dự án đã tốn nhiều tiền và thời gian hay không, câu hỏi quyết định nào giúp thoát khỏi bẫy Chi phí chìm?",
    "a": "Hãy tự hỏi: “Nếu hôm nay tôi đang có ngân sách sạch và CHƯA từng đầu tư đồng nào vào dự án này, liệu tôi có chọn bắt đầu nó từ trạng thái hiện tại không?” Chi phí đã mất không thể thu hồi không được quyền quyết định tương lai."
  },
  {
    "id": "rc32",
    "topic": "L10 · Tiền tử thi (Pre-mortem)",
    "q": "Kỹ thuật Tiền tử thi (Pre-mortem — Gary Klein) khác gì với câu hỏi thông thường “Dự án này có rủi ro gì không?”",
    "a": "Thay vì hỏi chung chung (dễ bị thiên kiến lạc quan gạt đi), Pre-mortem giả định dự án ĐÃ THẤT BẠI thảm hại sau 1 năm và yêu cầu mọi người viết ngược lại nguyên nhân — giúp mở khóa các điểm mù và hợp thức hóa tiếng nói phản biện trong nhóm."
  },
  {
    "id": "rc33",
    "topic": "L11 · Suy luận Giả thuyết & Tổng hợp",
    "q": "Vì sao chỉ có Diễn dịch và Quy nạp là chưa đủ cho tư duy sáng tạo, và Suy luận Giả thuyết (Abduction) đóng vai trò gì?",
    "a": "Diễn dịch rút hệ quả từ tiền đề sẵn có, Quy nạp kiểm tra xu hướng từ dữ liệu; chỉ Suy luận Giả thuyết (Abduction — Peirce) mới kết nối các mảnh tri thức để sinh ra giả thuyết hoặc giải pháp mới, rồi đem đi thử nghiệm nhỏ để kiểm chứng."
  },
  {
    "id": "rc34",
    "topic": "L11 · Cảnh báo Áp dụng Máy móc",
    "q": "Làm thế nào để dùng các công cụ phản biện của LOGOS mà không rơi vào Tê liệt Phân tích (Analysis Paralysis)?",
    "a": "Phân loại quyết định trước: quyết định 1 chiều (khó đảo ngược, rủi ro lớn) → phân tích sâu; quyết định 2 chiều (chi phí sửa sai thấp) → giới hạn thời gian phân tích và chạy thử nghiệm nhỏ sớm để lấy dữ liệu thực tế."
  },
  {
    "id": "rc35",
    "topic": "L11 · Bẫy Ảo giác Miễn nhiễm",
    "q": "Cái bẫy Ảo giác Miễn nhiễm (Bias Blind Spot) ở người học tư duy phản biện là gì và cách phòng tránh ra sao?",
    "a": "Là ảo tưởng rằng biết nhiều tên thiên kiến/ngụy biện giúp mình tự động khách quan, dẫn tới nhanh tay dán nhãn người khác mà mù trước lỗi của mình (West et al., 2012). Cách phòng tránh: luôn tự soi lập luận mình trước và dùng câu hỏi đối thoại thay vì dán nhãn."
  }  ,
  {
    "id": "rc36",
    "topic": "Di sản · Nguyên tắc Khoan dung",
    "q": "Nguyên tắc Khoan dung (Principle of Charity) yêu cầu gì trước khi bạn bác bỏ một lập luận hay văn bản cổ điển?",
    "a": "Diễn giải lập luận đối phương theo phiên bản mạch lạc, hợp lý và mạnh nhất có thể (gần với Steelman), tránh công kích cách hiểu yếu nhất (Straw Man)."
  },
  {
    "id": "rc37",
    "topic": "Di sản · Cách vật trí tri & Duyên khởi",
    "q": "Điểm gặp nhau về phương pháp tư duy giữa Duyên khởi (Phật giáo Sơ kỳ) và tư duy khoa học hiện đại là gì?",
    "a": "Cả hai đều tránh quy kết một nguyên nhân tuyệt đối duy nhất, mà xem xét mạng lưới nhiều điều kiện tương tác lẫn nhau khiến hiện tượng sinh khởi và biến đổi. Đây là phép so sánh ở mức tinh thần, không phải đồng nhất: Duyên khởi là học thuyết triết học – giải thoát, không phải phương pháp thực nghiệm."
  },
  {
    "id": "rc38",
    "topic": "Di sản · Phân đôi kiểm soát & Tự chủ lý trí",
    "q": "Phân đôi kiểm soát (Khắc kỷ) có phải là thái độ thụ động cam chịu không? Vì sao?",
    "a": "Không. Nó giúp tập trung toàn bộ năng lượng vào phần kiểm soát được (phán đoán, lựa chọn, hành động hiện tại) thay vì lãng phí tâm sức vào kết quả hay phản ứng ngoài tầm kiểm soát."
  },
  {
    "id": "rc39",
    "topic": "L5 · Ngộ nhận Phong cách học",
    "q": "Vì sao phân loại học sinh theo VARK (Thị giác/Thính giác/Vận động) rồi dạy đúng kênh lại bị coi là ngộ nhận (Neuromyth)?",
    "a": "Các thử nghiệm đối chứng (Pashler et al., 2008) không tìm thấy bằng chứng rằng khớp phong cách tự nhận giúp học tốt hơn; hiệu quả phụ thuộc vào bản chất môn học và Truy xuất Chủ động."
  },
  {
    "id": "rc40",
    "topic": "L11 · Dunning–Kruger & Thống kê",
    "q": "Ngoài yếu tố tâm lý (thiếu năng lực tự đánh giá), giới nghiên cứu thống kê bổ sung lưu ý gì về Hiệu ứng Dunning–Kruger?",
    "a": "Một phần đáng kể mẫu hình “người điểm thấp tự đánh giá quá cao” có thể đến từ Hồi quy về Trung bình và nhiễu đo lường của bài kiểm tra (Nuhfer et al.; Gignac & Zajenkowski), nên không được dùng nhãn này để công kích cá nhân."
  },
  {
    "id": "rc41",
    "topic": "L6 · Mù đôi & Giả dược",
    "q": "Thiết kế Mù đôi (Double-Blind) giải quyết đồng thời hai nguồn sai lệch nào mà thử nghiệm mù đơn vẫn mắc?",
    "a": "Loại bỏ cả hiệu ứng kỳ vọng của người tham gia (Placebo/Nocebo) lẫn thiên kiến kỳ vọng vô thức của người đo lường/bác sĩ khi đánh giá kết quả."
  },
  {
    "id": "rc42",
    "topic": "L6 · Thiên kiến Xuất bản & p-hacking",
    "q": "Tại sao việc chỉ đăng các nghiên cứu có p < 0.05 (File Drawer) kết hợp p-hacking lại làm sụp đổ độ tin cậy của y văn?",
    "a": "Vì các thử nghiệm âm tính bị giấu đi trong khi các kết quả dương tính ngẫu nhiên được lọc qua nhiều phép thử, khiến tỷ lệ dương tính giả thực tế cao hơn rất nhiều so với mức 5% danh nghĩa."
  },
  {
    "id": "rc43",
    "topic": "L9 · Mệnh lệnh Tuyệt đối (Kant)",
    "q": "Hai phát biểu cốt lõi của Mệnh lệnh Tuyệt đối (Kant) là gì khi đánh giá một quyết định đạo đức?",
    "a": "(1) Chỉ hành động theo nguyên tắc có thể phổ quát hóa cho mọi người; (2) Luôn coi con người là mục đích tự thân, không bao giờ chỉ dùng họ như công cụ thuần túy."
  }  ,
  {
    "id": "rc44",
    "topic": "Lab · Đa kiểm định (Multiple Testing)",
    "q": "Nếu một nhóm chạy 12 phép kiểm định độc lập ở ngưỡng p < 0,05 trên dữ liệu hoàn toàn ngẫu nhiên, vì sao việc thấy 1 chỉ số đạt p = 0,04 không đáng tin?",
    "a": "Vì xác suất xuất hiện ít nhất 1 dương tính giả tăng vọt lên 1 − 0,95^12 ≈ 46%. Phải coi đó là giả thuyết thăm dò và kiểm chứng lại bằng thử nghiệm độc lập có đăng ký trước (Pre-registration)."
  },
  {
    "id": "rc45",
    "topic": "Lab · Sàng lọc Nghiên cứu (Ioannidis)",
    "q": "Theo mô hình Bayes của Ioannidis (2005), tại sao trong lĩnh vực thăm dò có tỷ lệ nền giả thuyết đúng thấp (5%), phần lớn kết quả p < 0,05 vẫn có thể là dương tính giả?",
    "a": "Trên 1.000 giả thuyết (50 đúng, 950 sai), độ mạnh 80% tìm ra 40 đúng nhưng mức α = 5% tạo tới 47,5 báo động giả — khiến PPV chỉ khoảng 45,7%."
  },
  {
    "id": "rc46",
    "topic": "Lab · Đánh giá Khóa học & VARK",
    "q": "Khi một khóa học quảng cáo “dạy theo đúng phong cách học VARK”, câu hỏi kiểm chứng quan trọng nhất bạn nên đặt là gì?",
    "a": "Hỏi xem chương trình có dùng phương pháp đã kiểm chứng thực nghiệm (Truy xuất Chủ động, Lặp lại Ngắt quãng, phản hồi sửa lỗi) hay chỉ đang bán nhãn trắc nghiệm không có bằng chứng đối chứng."
  },
  {
    "id": "rc47",
    "topic": "Lab · Đọc Di sản Công bằng",
    "q": "Khi gặp một trích dẫn cổ điển bị cắt ngữ cảnh để công kích toàn bộ một truyền thống, 3 bước xử lý chuẩn II-B là gì?",
    "a": "(1) Kiểm tra nguyên văn, bối cảnh và tầng lịch sử; (2) Áp dụng Nguyên tắc Khoan dung để hiểu phiên bản mạch lạc nhất; (3) Tách rõ phần giá trị còn dùng được khỏi phần giới hạn lịch sử cần phê phán."
  },
  {
    "id": "rc48",
    "topic": "L12 · Tư duy Phản thực",
    "q": "“Vấn đề cơ bản của suy luận nhân quả” (Holland, 1986) là gì và thiết kế nghiên cứu giải quyết nó bằng cách nào?",
    "a": "Ta không quan sát được cùng một đối tượng ở cả hai trạng thái (có và không có can thiệp). Thiết kế nghiên cứu giải quyết bằng cách dựng một nhóm so sánh đáng tin cho thế giới phản thực, tốt nhất là qua phân bổ ngẫu nhiên."
  },
  {
    "id": "rc49",
    "topic": "L12 · Hồi quy về Trung bình",
    "q": "Vì sao chọn nhóm có điểm thấp nhất để can thiệp rồi thấy điểm tăng chưa chứng minh can thiệp hiệu quả?",
    "a": "Điểm cực thấp phần nào do may rủi, nên đo lại nhóm này sẽ tự nhích về mức thông thường dù không có can thiệp (hồi quy về trung bình). Cần nhóm đối chứng cũng được chọn theo cách tương tự, tốt nhất là phân ngẫu nhiên."
  },
  {
    "id": "rc50",
    "topic": "L12 · Giấu phân bổ vs Làm mù",
    "q": "Phân biệt giấu phân bổ (allocation concealment) và làm mù (blinding) trong RCT.",
    "a": "Giấu phân bổ ngăn người tuyển chọn biết trước ai vào nhóm nào, diễn ra trước và trong lúc chia nhóm. Làm mù ngăn người tham gia, người điều trị hoặc người đánh giá biết nhóm sau khi đã chia, để kỳ vọng không làm lệch kết quả."
  },
  {
    "id": "rc51",
    "topic": "L12 · ITT",
    "q": "Vì sao RCT thường phân tích theo ý định điều trị (ITT) thay vì chỉ giữ người tuân thủ đủ, và cái giá của lựa chọn đó là gì?",
    "a": "Loại người không tuân thủ phá vỡ tính tương đương do ngẫu nhiên tạo ra, vì lý do bỏ cuộc thường liên quan đến kết quả. Cái giá: ITT đo hiệu quả của việc được chỉ định, có thể thấp hơn hiệu quả của việc dùng đầy đủ."
  },
  {
    "id": "rc52",
    "topic": "L12 · Collider & Chọn mẫu",
    "q": "Vì sao chỉ nhìn một nhóm đã bị lọc (đã được tuyển, đã nhập viện) có thể tạo ra tương quan giả giữa hai biến vốn độc lập?",
    "a": "Khi tiêu chí lọc phụ thuộc vào cả hai biến (collider), trong nhóm được giữ lại, biến này thấp thì biến kia phải cao mới qua được bộ lọc, nên xuất hiện tương quan âm (Berkson, 1946). Điều chỉnh nhầm một collider cũng có thể tạo ra tương quan giả."
  },
  {
    "id": "rc53",
    "topic": "L13 · Nguy cơ Tương đối vs Tuyệt đối",
    "q": "Thuốc giảm nguy cơ từ 2/1.000 xuống 1/1.000. Hãy nêu giảm nguy cơ tương đối, tuyệt đối và ý nghĩa với quyết định.",
    "a": "Tương đối: giảm 50%. Tuyệt đối: giảm 0,1 điểm phần trăm (1 ca trên 1.000 người), tức cần điều trị khoảng 1.000 người để tránh 1 ca. Quyết định cần cân cả hai cùng tác dụng phụ và chi phí."
  },
  {
    "id": "rc54",
    "topic": "L13 · Bộ tứ Anscombe",
    "q": "Bộ tứ Anscombe dạy ta điều gì về các chỉ số tóm tắt?",
    "a": "Bốn bộ dữ liệu có cùng trung bình, độ lệch, hệ số tương quan và đường hồi quy nhưng đồ thị rất khác nhau (tuyến tính, đường cong, ngoại lệ, điểm đòn bẩy). Cần vẽ và nhìn dữ liệu, không chỉ đọc chỉ số tóm tắt."
  },
  {
    "id": "rc55",
    "topic": "L13 · Ý nghĩa Thống kê",
    "q": "Nêu hai điều p-value KHÔNG cho biết (theo tuyên bố của ASA, 2016).",
    "a": "p-value không phải xác suất giả thuyết đúng, và không đo độ lớn hay tầm quan trọng của hiệu ứng. Kết luận cũng không nên chỉ dựa vào việc p vượt hay không vượt một ngưỡng."
  },
  {
    "id": "rc56",
    "topic": "L13 · Ngụy biện Sinh thái",
    "q": "Ngụy biện sinh thái là gì? Cho ví dụ lịch sử.",
    "a": "Suy từ tương quan giữa các nhóm xuống từng cá nhân trong nhóm. Robinson (1950): ở cấp bang, tỷ lệ nhập cư tương quan âm với tỷ lệ mù chữ, nhưng ở cấp cá nhân tương quan lại dương, tức hai cấp có thể ngược chiều."
  },
  {
    "id": "rc57",
    "topic": "L13 · So sánh hai nhóm bằng p-value",
    "q": "Nhóm A có p = 0,03, nhóm B có p = 0,20. Có thể kết luận A và B khác nhau không?",
    "a": "Không. Sự khác biệt giữa “có ý nghĩa” và “không có ý nghĩa” thường không có ý nghĩa thống kê (Gelman & Stern, 2006). Cần kiểm định trực tiếp sự khác biệt (tương tác) và xem khoảng tin cậy từng nhóm."
  },
  {
    "id": "rc58",
    "topic": "L14 · Tranh luận như Hợp tác",
    "q": "Vì sao ẩn dụ “tranh luận là chiến tranh” (Lakoff & Johnson, 1980) có thể làm hỏng cuộc trao đổi, và ngữ dụng–biện chứng đề nghị mục tiêu thay thế nào?",
    "a": "Ẩn dụ chiến tranh khiến ta tìm điểm yếu để hạ gục thay vì tìm xem điều gì đúng. Ngữ dụng–biện chứng đề nghị coi tranh luận là thảo luận phê phán nhằm giải quyết bất đồng dựa trên lý lẽ, với các quy tắc chung cho cả hai bên."
  },
  {
    "id": "rc59",
    "topic": "L14 · Thuyết phục vs Thao túng",
    "q": "Phân biệt thuyết phục hợp lệ và thao túng.",
    "a": "Thuyết phục hợp lệ đưa ra lý do mà người nghe có thể đánh giá và minh bạch về ý định. Thao túng né tránh hoặc khai thác điểm yếu trong suy xét của người nghe, hoặc che giấu ý định thật. Cảm xúc liên quan trực tiếp đến chủ đề không tự nó là thao túng."
  },
  {
    "id": "rc60",
    "topic": "L14 · Bất đồng giữa người ngang tài",
    "q": "Hai quan điểm chính trong tranh luận về bất đồng giữa những người ngang tài là gì?",
    "a": "Một phía (như Christensen) cho rằng bất đồng là bằng chứng mới nên cần điều chỉnh độ tự tin đáng kể về phía đối phương. Phía kia (như Kelly) nhấn mạnh toàn bộ bằng chứng và cho phép giữ lập trường kiên định hơn. Vấn đề còn tranh luận."
  },
  {
    "id": "rc61",
    "topic": "L14 · Hiệu ứng Phản tác dụng",
    "q": "Tình trạng bằng chứng hiện nay về “hiệu ứng phản tác dụng” khi sửa thông tin sai là gì?",
    "a": "Nyhan & Reifler (2010) báo cáo hiệu ứng ở một số nhóm, nhưng Wood & Porter (2019) với hơn 10.100 người và 52 vấn đề không thấy hiệu ứng nào; sửa sai thường có tác dụng khiêm tốn. Mẫu trực tuyến nên chưa thể khẳng định hiệu ứng không bao giờ xảy ra."
  },
  {
    "id": "rc62",
    "topic": "L14 · Tiêu chí Đổi ý",
    "q": "Tiêu chí đổi ý là gì và vì sao hữu ích trong một cuộc tranh luận?",
    "a": "Mỗi bên nêu trước bằng chứng hay kết quả nào sẽ khiến mình điều chỉnh quan điểm. Nó biến tranh luận thành việc cùng kiểm chứng; nếu một bên không nghĩ ra được bằng chứng nào có thể đổi ý, đó là dấu hiệu niềm tin đã thành bản sắc."
  },
  {
    "id": "rc63",
    "topic": "L2 · Lập luận Vòng tròn",
    "q": "Vì sao lập luận “Kinh này đúng vì chính kinh này tuyên bố nó đúng” là vòng tròn, và dấu hiệu nhận ra là gì?",
    "a": "Tiền đề (kinh tự tuyên bố đúng) chỉ lặp lại kết luận, nên ai chưa chấp nhận kết luận thì cũng không thể chấp nhận tiền đề. Dấu hiệu: tiền đề không thể được biết hoặc chứng minh độc lập với kết luận."
  },
  {
    "id": "rc64",
    "topic": "L2 · Đánh tráo Nghĩa",
    "q": "Hãy phân tích: “Mọi thứ đường đều ngọt; con đường làng là một thứ đường; vậy con đường làng ngọt.” Đây là lỗi gì?",
    "a": "Ngụy biện đánh tráo nghĩa: “đường” mang nghĩa chất ngọt (đường ăn) ở tiền đề đầu và nghĩa lối đi ở tiền đề sau. Cùng một từ nhưng khác nghĩa nên trung từ không thật sự chung và lập luận không hợp lệ."
  },
  {
    "id": "rc65",
    "topic": "L2 · Lạc đề",
    "q": "Làm sao phân biệt một nhận xét lạc đề (red herring) với một nhận xét mở rộng bối cảnh hữu ích?",
    "a": "Nhắc lại câu hỏi gốc rồi hỏi nhận xét đó làm tăng hay giảm khả năng đúng của kết luận đang bàn. Nếu không ảnh hưởng đến câu hỏi gốc thì là lạc đề; nếu làm rõ điều kiện hay hệ quả của câu hỏi thì có thể là bối cảnh hữu ích."
  },
  {
    "id": "rc66",
    "topic": "L2 · Viện dẫn Số đông",
    "q": "Khi nào việc nêu số đông ủng hộ một quan điểm KHÔNG phải là ngụy biện?",
    "a": "Khi số đông phản ánh đồng thuận dựa trên bằng chứng độc lập (như đồng thuận khoa học), hoặc khi câu hỏi vốn là về sở thích hay quyết định tập thể. Ngụy biện khi cho rằng đúng chỉ vì nhiều người tin."
  },
  {
    "id": "rc67",
    "topic": "L2 · Tu Quoque",
    "q": "Một người khuyên bạn bỏ thuốc lá nhưng chính họ hút. Việc đó có làm lời khuyên sai không?",
    "a": "Không tự động làm sai: tính đúng của lời khuyên độc lập với hành vi người nói (tu quoque). Sự bất nhất có thể đáng chú ý về thiện chí hay độ tin cậy, nhưng muốn bác bỏ cần xét bằng chứng cho chính lời khuyên."
  },
  {
    "id": "rc68",
    "topic": "L2 · Không phải người Scotland chân chính",
    "q": "Dấu hiệu nào cho biết một khẳng định chung đang được cứu bằng ngụy biện “không phải người Scotland chân chính”?",
    "a": "Khi xuất hiện phản ví dụ, tiêu chí của nhóm bị định nghĩa lại sau đó (“người thật sự X thì không làm vậy”) để loại ca đó, thay vì dùng tiêu chí đã nêu từ đầu. Làm rõ định nghĩa trước khi thấy phản ví dụ thì không phải ngụy biện."
  },
  {
    "id": "rc69",
    "topic": "L6 · Post Hoc",
    "q": "Một người uống một loại trà thảo mộc rồi hết đau đầu sau vài giờ. Vì sao chưa thể kết luận trà chữa đau đầu?",
    "a": "Thứ tự thời gian chưa đủ chứng minh nhân quả: cơn đau đầu có thể tự giảm, do hồi quy về trung bình, hoặc do yếu tố khác. Cần nhóm đối chứng tương tự không uống trà để so sánh."
  },
  {
    "id": "rc70",
    "topic": "L13 · Cherry-picking",
    "q": "Doanh số quý hai là 60 và quý bốn là 84. Một bản báo cáo ghi “tăng 40%”. Cách chọn mốc so sánh đã che mất điều gì?",
    "a": "Từ 60 lên 84 là tăng 40%, nhưng nếu quý một là 100 thì cả năm thực ra giảm 16% (84 so với 100). Chọn mốc so sánh thuận lợi sau khi thấy dữ liệu là chọn lọc dữ liệu; cần đòi cả chuỗi thời gian và mốc được nêu trước."
  },
  {
    "id": "rc71",
    "topic": "L5 · Heuristic Sẵn có",
    "q": "Heuristic sẵn có (availability) là gì và vì sao tin tức dồn dập về một vụ việc hiếm gặp có thể làm lệch cảm nhận rủi ro?",
    "a": "Ta đánh giá tần suất theo mức dễ nhớ ra ví dụ (Tversky & Kahneman, 1973). Tin tức dồn dập làm ví dụ ấy nổi bật nên rủi ro cảm nhận cao hơn tần suất thật; cần tra dữ liệu tần suất thay vì dựa vào độ nổi bật."
  },
  {
    "id": "rc72",
    "topic": "L10 · Ngụy biện Hội",
    "q": "Vì sao “Linda là nhân viên ngân hàng và hoạt động nữ quyền” không thể có xác suất cao hơn “Linda là nhân viên ngân hàng”, và cách nào giúp giảm lỗi này?",
    "a": "Nhóm “nhân viên ngân hàng và nữ quyền” là tập con của “nhân viên ngân hàng” nên P(A và B) ≤ P(A). Khoảng 85% người tham gia mắc lỗi trong nghiên cứu gốc (Tversky & Kahneman, 1983); đổi sang tần suất (“trong 100 người như Linda...”) giảm lỗi mạnh (khoảng 20%, Fiedler, 1988)."
  },
  {
    "id": "rc73",
    "topic": "L10 · Quá tự tin",
    "q": "Một người nói “chắc chắn 90%” cho 10 dự đoán và chỉ đúng 6. Điều gì được suy ra và có giới hạn nào?",
    "a": "Nếu thật sự hiệu chỉnh ở mức 90% và các dự đoán độc lập, xác suất đúng từ 6 trở xuống khoảng 1,3%, gợi ý quá tự tin. Giới hạn: chỉ 10 dự đoán, có thể không độc lập và độ khó khác nhau, nên cần thêm dữ liệu."
  },
  {
    "id": "rc74",
    "topic": "L3 · Sai lầm Quy kết Cơ bản",
    "q": "Đồng nghiệp đến trễ buổi họp. Thay vì kết luận “họ thiếu trách nhiệm”, bạn tự hỏi những câu nào theo tinh thần tránh sai lầm quy kết cơ bản?",
    "a": "Hỏi hoàn cảnh nào (giao thông, việc đột xuất, thông tin sai giờ) có thể khiến hầu hết mọi người đến trễ, và đây là lần đầu hay thường xuyên. Chỉ nên kết luận về tính cách khi có nhiều quan sát qua nhiều hoàn cảnh."
  },
  {
    "id": "rc75",
    "topic": "L10 · Ngụy biện Lập kế hoạch",
    "q": "“Góc nhìn bên ngoài” (outside view) giúp sửa ngụy biện lập kế hoạch như thế nào?",
    "a": "Thay vì ước lượng dựa trên kế hoạch riêng, ta tra phân bố thời gian hoặc chi phí thực của các dự án tương tự (lớp tham chiếu) rồi điều chỉnh theo đặc thù (Kahneman & Lovallo, 1993). Cách này giảm tính lạc quan hệ thống."
  },
  {
    "id": "rc76",
    "topic": "L10 · Né tránh Mất mát",
    "q": "Câu hỏi nào giúp tách cảm giác mất mát khỏi giá trị thực khi cân nhắc từ bỏ một thứ đang sở hữu, và vì sao khái niệm này cần dùng thận trọng?",
    "a": "Hỏi “nếu hôm nay chưa sở hữu thứ này, mình có chọn nó với giá hiện tại không?”. Né tránh mất mát được mô tả từ lý thuyết triển vọng (1979), nhưng độ lớn và phạm vi còn tranh luận nên không nên quy mọi lựa chọn thận trọng cho nó."
  },
  {
    "id": "rc77",
    "topic": "L14 · Tư duy Bầy đàn",
    "q": "Nêu hai biện pháp giảm nguy cơ tư duy bầy đàn trong một cuộc họp ra quyết định.",
    "a": "Thu ý kiến độc lập bằng văn bản trước khi thảo luận (để không bị neo vào ý kiến người nói trước), và phân công người phản biện hoặc dùng tiền tử thi. Người lãnh đạo nên nói ý kiến sau cùng."
  },
  {
    "id": "rc78",
    "topic": "L10 · Ngụy biện Công tố viên",
    "q": "Trong vụ án có chứng cứ DNA trùng khớp với xác suất ngẫu nhiên 1 trên 1 triệu, vì sao đó chưa phải xác suất 1 trên 1 triệu rằng bị cáo vô tội?",
    "a": "Đó là P(trùng khớp | vô tội), khác P(vô tội | trùng khớp). Trong quần thể 5 triệu người, kỳ vọng khoảng 5 người khác cũng trùng khớp, nên nếu chỉ có chứng cứ này (và giả định mọi người ban đầu có khả năng ngang nhau) thì xác suất đúng nguồn khoảng 1/6. Cần tính cùng tỷ lệ nền và các bằng chứng khác."
  },
  {
    "id": "rc79",
    "topic": "L10 · Vụ Sally Clark",
    "q": "Vụ Sally Clark minh họa hai sai lầm thống kê nào trong tòa án?",
    "a": "Con số “1 trên 73 triệu” (bằng 8.543 bình phương) giả định hai ca tử vong trong cùng một gia đình độc lập với nhau, và dễ bị hiểu nhầm thành xác suất bị cáo vô tội (ngụy biện công tố viên). Hiệp hội Thống kê Hoàng gia nhận định con số “không có cơ sở thống kê”; bản án năm 1999 bị hủy khi kháng cáo lần hai năm 2003."
  },
  {
    "id": "rc80",
    "topic": "L11 · Dao cạo Occam",
    "q": "Dao cạo Occam khuyên điều gì và không phải là gì?",
    "a": "Khi hai giải thích khớp dữ kiện ngang nhau, ưu tiên giải thích cần ít giả định độc lập hơn. Nó là nguyên tắc ưu tiên để tìm kiếm, không phải bằng chứng và không đảm bảo giải thích đơn giản nhất luôn đúng."
  },
  {
    "id": "rc81",
    "topic": "L9 · Vấn đề Gettier",
    "q": "Vấn đề Gettier cho thấy điều gì về định nghĩa “tri thức là niềm tin đúng được biện minh”?",
    "a": "Gettier (1963) nêu các trường hợp niềm tin vừa đúng vừa có lý do nhưng đúng chỉ do may mắn, nên ba điều kiện (niềm tin, đúng, được biện minh) chưa đủ để thành tri thức. Triết học vẫn tranh luận cách bổ sung."
  },
  {
    "id": "rc82",
    "topic": "L13 · Cỡ Hiệu ứng",
    "q": "Vì sao nên báo cáo cỡ hiệu ứng thay vì chỉ nêu p-value, và ngưỡng 0,2/0,5/0,8 của Cohen nên dùng thế nào?",
    "a": "p-value không cho biết hiệu ứng lớn hay nhỏ; cỡ hiệu ứng cho biết độ lớn để đánh giá tầm quan trọng. Ngưỡng của Cohen (1988) chỉ là quy ước thô, không phải quy tắc cứng, vì ý nghĩa của hiệu ứng tùy lĩnh vực và hậu quả."
  },
  {
    "id": "rc83",
    "topic": "L8 · Rối loạn Thông tin",
    "q": "Phân biệt misinformation, disinformation và malinformation (Wardle & Derakhshan, 2017).",
    "a": "Misinformation: thông tin sai nhưng người chia sẻ không có ý hại. Disinformation: thông tin sai cố ý tạo ra hoặc chia sẻ để gây hại. Malinformation: thông tin thật nhưng dùng để gây hại. Phân loại dựa vào độ đúng sai và ý định."
  },
  {
    "id": "rc84",
    "topic": "L8 · Ảo giác Chân lý",
    "q": "Hiệu ứng ảo giác chân lý (illusory truth) là gì và nó ảnh hưởng thế nào đến cách sửa tin đồn?",
    "a": "Nhắc lại một phát biểu làm nó được đánh giá là đúng hơn (Hasher và cs., 1977), kể cả khi người ta vốn biết điều đúng (Fazio và cs., 2015). Khi sửa tin đồn nên nêu sự thật trước và hạn chế lặp lại nguyên văn tin sai."
  },
  {
    "id": "rc85",
    "topic": "Di sản · Mặc gia (L6)",
    "q": "“Tam biểu” của Mặc gia gồm ba chuẩn nào và nó khác chuẩn bằng chứng hiện đại ở điểm nào?",
    "a": "Ba chuẩn: tiền lệ của thánh vương, kinh nghiệm cảm quan của dân chúng, và lợi ích thực tế khi áp dụng. Khác chuẩn hiện đại ở chỗ thiếu nhóm đối chứng và kiểm soát thiên kiến, và “tiền lệ” có thể lỗi thời hay thiên vị."
  },
  {
    "id": "rc86",
    "topic": "Di sản · Trang Tử (L9)",
    "q": "Chương “Tề vật luận” của Trang Tử đặt ra vấn đề gì về tri thức, và vì sao không nên hiểu nó là “mọi quan điểm ngang nhau”?",
    "a": "Nó chỉ ra các phán đoán thị – phi phụ thuộc góc nhìn và đặt nghi vấn về độ chắc chắn của tri thức từ một vị trí duy nhất. Học giả còn tranh luận ông là hoài nghi, tương đối hay thấu thị; khiêm tốn nhận thức không có nghĩa bỏ kiểm chứng bằng chứng."
  },
  {
    "id": "rc87",
    "topic": "Di sản · Ibn al-Haytham (L6)",
    "q": "Vì sao danh hiệu “cha đẻ phương pháp khoa học hiện đại” gán cho Ibn al-Haytham cần dùng thận trọng?",
    "a": "Ông có thí nghiệm lặp lại được và dám phê phán cả Ptolemy (Nghi vấn về Ptolemy, khoảng 1025–1028), nhưng thiếu công cụ như thống kê suy diễn, làm việc trong khung triết học thời đại và dựa trên người đi trước (Ptolemy, al-Kindi, Ibn Sahl). Sử gia như Sabra nhắc rằng ông là Ibn al-Haytham chứ không phải Kepler hay Newton."
  },
  {
    "id": "rc88",
    "topic": "Di sản · Lê Quý Đôn (L8)",
    "q": "Nêu ba hoạt động tri thức kết hợp trong công trình của Lê Quý Đôn và một lưu ý khi dùng các tác phẩm của ông làm tư liệu.",
    "a": "Khảo cứu văn bản (Quần thư khảo biện), phân loại hệ thống (Vân đài loại ngữ) và ghi chép thực địa (Phủ biên tạp lục). Lưu ý: nhiều ghi chép do một quan chức triều Lê – Trịnh soạn cho mục đích hành chính nên cần đối chiếu với nguồn khác."
  }
]
});
