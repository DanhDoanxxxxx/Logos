'use strict';

/* =========================================================================
   DATA (1/5): Quy ước nhận thức, Cơ sở khoa học, Điều hướng, Tuyên ngôn & 14 Phân hệ
   ========================================================================= */
/* Tra cứu khóa an toàn: chỉ nhận thuộc tính riêng (chặn 'constructor', '__proto__', 'toString'...) */
const hasOwnKey = (obj, key) => typeof key === 'string' && !!obj && Object.prototype.hasOwnProperty.call(obj, key);

const DATA = {
      BADGES: {
        verified:   { label: 'Sự kiện xác minh',     cls: 'b-verified',   desc: 'Dữ kiện lịch sử, văn bản gốc, định nghĩa chuẩn hoặc kết quả thực nghiệm có thể kiểm chứng độc lập.' },
        theory:     { label: 'Lý thuyết học thuật',  cls: 'b-theory',     desc: 'Mô hình, khung phân tích có hệ thống trong logic, tâm lý học nhận thức hoặc triết học; luôn có phạm vi áp dụng.' },
        hypothesis: { label: 'Giả thuyết nghiên cứu',cls: 'b-hypothesis', desc: 'Giải thích hoặc mô hình đề xuất đang được kiểm nghiệm thực chứng, chưa phải kết luận cuối cùng.' },
        debated:    { label: 'Còn tranh luận',       cls: 'b-debated',    desc: 'Vấn đề còn nhiều trường phái, diễn giải cạnh tranh hoặc bằng chứng chưa đồng thuận trong học thuật.' },
        example:    { label: 'Ví dụ giả định',       cls: 'b-example',    desc: 'Tình huống sư phạm minh họa cơ chế tư duy, không phải dữ liệu điều tra hay sự kiện có thật.' }
      },

      SOURCE_LEVELS: {
        PRIMARY:        { code: 'PRIMARY',        label: 'Văn bản gốc / Sơ cấp',        desc: 'Trích dẫn hoặc tư liệu được đối chiếu trực tiếp với văn bản gốc / ấn bản sơ cấp.' },
        SECONDARY:      { code: 'SECONDARY',      label: 'Nghiên cứu thứ cấp có căn cứ', desc: 'Tổng hợp từ nguồn học thuật đáng tin cậy (SEP, nhà xuất bản đại học, bài báo phản biện).' },
        INTERPRETATION: { code: 'INTERPRETATION', label: 'Diễn giải biên soạn',          desc: 'Cách tổng hợp hoặc diễn giải sư phạm của LOGOS, không phải nguyên văn tác giả.' },
        PARAPHRASE:     { code: 'PARAPHRASE',     label: 'Diễn ý (không phải nguyên văn)', desc: 'Bản diễn ý hoặc dịch mở rộng lưu hành phổ biến, đã tách bạch khỏi nguyên văn gốc.' },
        DISPUTED:       { code: 'DISPUTED',       label: 'Còn tranh luận học thuật',     desc: 'Còn ý kiến khác nhau về tác giả, niên đại, bối cảnh hoặc cách diễn giải trong học giới.' },
        UNVERIFIED:     { code: 'UNVERIFIED',     label: 'Chưa đủ bằng chứng gốc',       desc: 'Chưa tìm thấy văn bản sơ cấp xác thực cho câu nói hoặc việc gán tên tác giả.' },
        FICTION:        { code: 'FICTION',        label: 'Tình huống minh họa hư cấu',   desc: 'Nhân vật hoặc kịch bản giả định phục vụ thực hành tư duy, không phải dữ kiện thực tế.' }
      },

      COMPETENCY_RUBRIC: {
        0: { level: 0, code: 'L0', label: 'Chưa đủ bằng chứng', cls: 'b-example', desc: 'Chưa đủ số lần thực hành hợp lệ (cần tối thiểu 2 lượt thực hành khác bài cho mỗi năng lực).' },
        1: { level: 1, code: 'L1', label: 'Bước đầu (Emerging)', cls: 'b-hypothesis', desc: 'Nhận diện một phần cấu trúc hoặc bằng chứng, còn cần gợi ý khung hỗ trợ.' },
        2: { level: 2, code: 'L2', label: 'Đang phát triển (Developing)', cls: 'b-theory', desc: 'Vận dụng đúng trong tình huống quen thuộc nhưng chưa ổn định hoặc chưa đầy đủ phản chứng.' },
        3: { level: 3, code: 'L3', label: 'Thể hiện rõ (Demonstrated)', cls: 'b-verified', desc: 'Vận dụng nhất quán trong phạm vi bài tập; chỉ tính là đã chứng minh năng lực khi có kiểm chứng bằng máy (không đồng nhất với “chuyên gia”).' }
      },

      COMPETENCIES: [
        {
          id: 'c1_premises',
          code: 'NL1',
          name: 'Nhận diện tiền đề và kết luận',
          touchpoint: 'Xưởng Logic (Thử thách cấu trúc) & Phân tích Toulmin (Claim–Grounds)',
          criteria: 'Tách rõ kết luận khỏi tiền đề, chẩn đoán đúng tính hợp lệ cấu trúc và chỉ ra cầu nối lập luận.',
          actionView: 'logic',
          actionSub: 'challenge',
          actionLabel: 'Luyện Xưởng Logic →'
        },
        {
          id: 'c2_fact_infer',
          code: 'NL2',
          name: 'Phân biệt sự kiện, suy luận và ý kiến',
          touchpoint: 'Bài học (Thực hành Tab 5) & Tình huống Thinking Lab',
          criteria: 'Tách bạch dữ kiện quan sát được khỏi suy diễn/giá trị cá nhân khi trình bày nhận định và lý lẽ.',
          actionView: 'lab',
          actionSub: 'scenarios',
          actionLabel: 'Mở Tình huống Lab →'
        },
        {
          id: 'c3_falsifier',
          code: 'NL3',
          name: 'Tìm kiếm phản chứng và phản ví dụ',
          touchpoint: 'Thử thách Logic (phản ví dụ) & Trường điều kiện đổi ý (Falsifier)',
          criteria: 'Chủ động dựng phản ví dụ cấu trúc hoặc nêu ngưỡng dữ kiện cụ thể đủ để bác bỏ/cập nhật kết luận.',
          actionView: 'logic',
          actionSub: 'challenge',
          actionLabel: 'Luyện tìm phản ví dụ →'
        },
        {
          id: 'c4_assumptions',
          code: 'NL4',
          name: 'Nhận diện giới hạn & giả định ẩn của bản thân',
          touchpoint: 'Thinking Lab (Giả định ẩn, Steelman) & Thực hành Bài học',
          criteria: 'Chỉ rõ giả định ngầm trong chính lập luận của mình và dựng được phiên bản mạnh nhất (Steelman) của góc nhìn khác.',
          actionView: 'lab',
          actionSub: 'scenarios',
          actionLabel: 'Tự phản biện tại Lab →'
        },
        {
          id: 'c5_transfer',
          code: 'NL5',
          name: 'Vận dụng khung tư duy vào tình huống mới (Transfer)',
          touchpoint: 'Vấn đề cá nhân (Toulmin + SIFT), Tiền tử thi & Di sản 9 bước',
          criteria: 'Áp dụng độc lập các khung phân tích vào bài toán thực tế ngoài bài mẫu (có bằng chứng, giới hạn hoặc ngưỡng dừng).',
          actionView: 'lab',
          actionSub: 'custom',
          actionLabel: 'Mổ xẻ Vấn đề cá nhân →'
        },
        {
          id: 'c6_calibration',
          code: 'NL6',
          name: 'Điều chỉnh quan điểm có căn cứ trước bằng chứng tốt hơn',
          touchpoint: 'Nhật ký hiệu chỉnh niềm tin (không tính bản mẫu sẵn) & Luyện Hiệu chỉnh Brier Score (Thinking Lab)',
          criteria: 'Ghi nhận bằng chứng/lập luận mới cụ thể, cập nhật quan điểm hoặc mức chắc chắn tương xứng và nêu điều kiện đổi ý tiếp theo.',
          actionView: 'journal',
          actionSub: 'beliefs',
          actionLabel: 'Mở Nhật ký hiệu chỉnh →'
        }
      ],

      SCIENCE_METHODS: {
  "pretesting": {
    "id": "pretesting",
    "name": "Hiệu ứng Kiểm tra trước (Pretesting Effect)",
    "short": "Tự suy nghĩ & đoán trước khi đọc giải thích giúp não mở “móc neo” tiếp nhận sâu hơn — ngay cả khi đoán sai lúc đầu.",
    "cite": "Richland, Kornell & Kao (2009), J. Exp. Psychol.: Applied",
    "fullCite": "Lindsey E. Richland, Nate Kornell & Liche Sean Kao (2009). The pretesting effect: Do unsuccessful retrieval attempts enhance learning? Journal of Experimental Psychology: Applied, 15(3), 243–257.",
    "scholarQ": "Richland Kornell Kao 2009 pretesting effect unsuccessful retrieval"
  },
  "testing": {
    "id": "testing",
    "name": "Truy xuất Chủ động (Active Recall / Testing Effect)",
    "short": "Chủ động tự gọi lại tri thức từ trí nhớ mang lại độ bền hiểu và nhớ vượt trội so với đọc lại hay gạch chân thụ động.",
    "cite": "Roediger & Karpicke (2006), Psychological Science; Dunlosky et al. (2013), PSPI",
    "fullCite": "Henry L. Roediger III & Jeffrey D. Karpicke (2006). Test-enhanced learning: Taking memory tests improves long-term retention. Psychological Science, 17(3), 249–255; & John Dunlosky et al. (2013). Improving students' learning with effective learning techniques. Psychological Science in the Public Interest, 14(1), 4–58.",
    "scholarQ": "Roediger Karpicke 2006 Test-enhanced learning Dunlosky 2013"
  },
  "spacing": {
    "id": "spacing",
    "name": "Lặp lại Ngắt quãng (Spaced / Distributed Practice)",
    "short": "Phân bổ các lần ôn cách quãng theo độ thành thạo giúp củng cố trí nhớ dài hạn tốt hơn hẳn học dồn một lượt.",
    "cite": "Cepeda et al. (2006), Psychological Bulletin",
    "fullCite": "Nicholas J. Cepeda, Harold Pashler, Edward Vul, John T. Wixted & Doug Rohrer (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. Psychological Bulletin, 132(3), 354–380.",
    "scholarQ": "Cepeda Pashler Vul Wixted Rohrer 2006 Distributed practice verbal recall"
  },
  "generation": {
    "id": "generation",
    "name": "Tự giải thích & Hiệu ứng Tự tạo (Self-Explanation & Generation Effect)",
    "short": "Tự diễn giải khái niệm bằng ngôn ngữ của mình và tự đặt câu hỏi ôn tập giúp phát hiện lỗ hổng hiểu ngầm hiệu quả hơn chép nguyên văn.",
    "cite": "Chi et al. (1994), Cognitive Science; Slamecka & Graf (1978), JEP: HLM",
    "fullCite": "Michelene T. H. Chi, Nicholas de Leeuw, Mei-Hung Chiu & Christian LaVancher (1994). Eliciting self-explanations improves understanding. Cognitive Science, 18(3), 439–477; & Norman J. Slamecka & Peter Graf (1978). The generation effect: Delineation of a phenomenon. Journal of Experimental Psychology: Human Learning and Memory, 4(6), 592–604.",
    "scholarQ": "Chi 1994 Eliciting self-explanations Slamecka Graf 1978 generation effect"
  },
  "calibration": {
    "id": "calibration",
    "name": "Hiệu chỉnh Niềm tin & Giám sát Siêu nhận thức (Calibration)",
    "short": "Ghi rõ mức chắc chắn (%) trước–sau và điều kiện đổi ý giúp giảm thiên kiến quá tự tin và rèn tư duy xác suất thực tế.",
    "cite": "Lichtenstein, Fischhoff & Phillips (1982); Tetlock & Gardner (2015)",
    "fullCite": "Sarah Lichtenstein, Baruch Fischhoff & Lawrence D. Phillips (1982). Calibration of probabilities: The state of the art to 1980. In Kahneman, Slovic & Tversky (Eds.), Judgment under Uncertainty. Cambridge University Press; & Philip E. Tetlock & Dan Gardner (2015). Superforecasting.",
    "scholarQ": "Lichtenstein Fischhoff Phillips 1982 Calibration of probabilities Tetlock Superforecasting"
  },
  "lateral": {
    "id": "lateral",
    "name": "Đọc ngang & Giải phẫu Lập luận (Lateral Reading & Toulmin)",
    "short": "Rời trang kiểm chứng nguồn độc lập (SIFT) kết hợp tách Claim–Grounds–Warrant giúp chống thao túng bề mặt và phát hiện giả định ẩn.",
    "cite": "Wineburg & McGrew (2019), Teachers College Record; Toulmin (1958)",
    "fullCite": "Sam Wineburg & Sarah McGrew (2019). Lateral reading and the nature of expertise: Reading less and learning more when evaluating digital information. Teachers College Record, 121(11); & Stephen E. Toulmin (1958). The Uses of Argument.",
    "scholarQ": "Wineburg McGrew 2019 Lateral reading expertise Toulmin 1958 Uses of Argument"
  },
  "bayes_premortem": {
    "id": "bayes_premortem",
    "name": "Tần suất Tự nhiên & Nhìn lại Tương lai (Natural Frequencies & Pre-mortem)",
    "short": "Đổi xác suất sang số người cụ thể giúp trực giác tính Bayes chính xác hơn; giả định dự án đã thất bại giúp mở khóa các rủi ro ẩn bị che bởi thiên kiến lạc quan.",
    "cite": "Gigerenzer & Hoffrage (1995), Psychol. Rev.; Mitchell et al. (1989); Klein (2007)",
    "fullCite": "Gerd Gigerenzer & Ulrich Hoffrage (1995). How to improve Bayesian reasoning without instruction: Frequency formats. Psychological Review, 102(4), 684–704; Deborah J. Mitchell, J. Edward Russo & Nancy Pennington (1989). Back to the future: Temporal perspective in the explanation of events. Journal of Behavioral Decision Making, 2(1), 25–38; & Gary Klein (2007). Performing a project premortem. Harvard Business Review.",
    "scholarQ": "Gigerenzer Hoffrage 1995 Frequency formats Mitchell Russo Pennington 1989 prospective hindsight Klein 2007 premortem"
  },
  "abduction_blindspot": {
    "id": "abduction_blindspot",
    "name": "Suy luận Giả thuyết & Điểm mù Thiên kiến (Abduction & Bias Blind Spot)",
    "short": "Tư duy trọn vẹn cần cân bằng giữa kiểm định phản biện và tổng hợp–kiến tạo giả thuyết mới (Peirce), đồng thời cảnh giác với điểm mù thiên kiến — xu hướng thấy lỗi ở người khác nhanh hơn ở chính mình.",
    "cite": "Peirce (1903); Pronin, Lin & Ross (2002), PSPB; West, Meserve & Stanovich (2012), JPSP",
    "fullCite": "Charles Sanders Peirce (1903). Harvard Lectures on Pragmatism (Abduction); Emily Pronin, Daniel Y. Lin & Lee Ross (2002). The bias blind spot: Perceptions of bias in self versus others. Personality and Social Psychology Bulletin, 28(3), 369–381; & Richard F. West, Russell J. Meserve & Keith E. Stanovich (2012). Cognitive sophistication does not attenuate the bias blind spot. Journal of Personality and Social Psychology, 103(3), 506–519.",
    "scholarQ": "Pronin Lin Ross 2002 bias blind spot West Meserve Stanovich 2012 cognitive sophistication"
  }
},

      NAV: [
        { id: 'manifesto', label: 'Tư tưởng & Khởi nguyên', group: 'Nền tảng' },
        { id: 'path',      label: 'Lộ trình 14 Phân hệ',    group: 'Nền tảng' },
        { id: 'heritage',  label: 'Di sản Tư tưởng',        group: 'Thực hành' },
        { id: 'logic',     label: 'Xưởng Logic',            group: 'Thực hành' },
        { id: 'lab',       label: 'Phòng Thí nghiệm Tư duy',group: 'Thực hành' },
        { id: 'library',   label: 'Thư viện Tri thức',      group: 'Tra cứu & Tự học' },
        { id: 'journal',   label: 'Nhật ký & Ôn tập',       group: 'Tra cứu & Tự học' }
      ],

      MANIFESTO_THINKERS: [
        {
          name: 'Socrates — Hãy biết tự chất vấn chính mình',
          body: '“Một cuộc đời không được suy xét thì không đáng sống” (Plato, Apology 38a). Socrates lịch sử không viết sách; ta biết ông chủ yếu qua đối thoại sớm của Plato (cùng nguồn đối chiếu Xenophon và Aristophanes), khác với các đối thoại thời kỳ giữa như Republic nơi nhân vật “Socrates” truyền tải học thuyết chính trị và siêu hình riêng của Plato. Tinh thần chất vấn liên tục (elenchos) giúp kiểm tra niềm tin, làm rõ mâu thuẫn và nhận ra giới hạn hiểu biết của chính mình.'
        },
        {
          name: 'Aristotle — Con người có khát vọng hiểu biết',
          body: 'Mở đầu tác phẩm Metaphysics, Aristotle viết rằng con người tự nhiên ham muốn hiểu biết. Sự tò mò không chỉ là một sở thích nhất thời. Nó là một động lực quan trọng thúc đẩy con người quan sát, khám phá, tìm nguyên nhân và hiểu thế giới.'
        },
        {
          name: 'Khổng Tử — Học và suy nghĩ phải đi cùng nhau',
          body: 'Trong Luận Ngữ, có câu: “Học nhi bất tư tắc võng, tư nhi bất học tắc đãi.” Học mà không suy nghĩ thì mờ mịt; suy nghĩ mà không học thì nguy hiểm, dễ đi vào sai lầm. Đây là lời nhắc nhở về sự cân bằng giữa tiếp nhận tri thức và tư duy độc lập.'
        },
        {
          name: 'Hồ Chí Minh — Học tập suốt đời, học để thực hành',
          body: 'Chủ tịch Hồ Chí Minh đặc biệt coi trọng việc tự học và học từ thực tiễn. Người từng căn dặn: “Học ở trường, học ở sách vở, học lẫn nhau và học nhân dân.” Người cũng nhấn mạnh: “Học không bao giờ cùng. Học mãi để tiến bộ mãi. Càng tiến bộ, càng thấy càng phải học thêm.” Và một tư tưởng quan trọng khác: “Học đi đôi với hành.” Việc học không nên dừng lại ở những kiến thức nằm trên trang giấy. Điều đã học cần được vận dụng vào thực tế, kiểm nghiệm bằng thực tế và tiếp tục hoàn thiện từ thực tế.'
        },
        {
          name: 'Đức Phật — Tự mình tìm hiểu và thực hành',
          body: 'Trong kinh điển sơ kỳ Phật giáo (tạng Nikāya / Āgama, như Kinh Kalama AN 3.65), người học được khuyến khích không chấp nhận một giáo thuyết chỉ vì truyền thống, lời truyền miệng hay uy tín người nói, mà cần tự quán sát trải nghiệm, tham khảo bậc trí và xét hệ quả thiện – bất thiện. Mục tiêu truyền thống của con đường này là giải thoát khổ đau (dukkha) và phát triển từ bi — cần tách bạch với các diễn giải tâm lý học lâm sàng hiện đại.'
        },
        {
          name: 'Immanuel Kant — Hãy dám sử dụng trí tuệ của chính mình',
          body: 'Trong bài luận What Is Enlightenment? (1784), Kant nhấn mạnh tinh thần khai sáng bằng lời kêu gọi con người thoát khỏi tình trạng lệ thuộc vào sự chỉ dẫn của người khác khi có khả năng tự suy xét. Tinh thần ấy thường được diễn đạt bằng câu Sapere aude – Hãy dám biết, hãy can đảm sử dụng trí tuệ của chính mình.'
        },
        {
          name: 'Nelson Mandela — Giáo dục và sự thay đổi xã hội',
          body: 'Mandela thường được nhắc đến với tư tưởng rằng giáo dục có sức mạnh lớn trong việc thay đổi thế giới. Điều đáng suy ngẫm ở đây là tri thức không chỉ mở rộng cơ hội của một cá nhân. Nó còn có thể góp phần thay đổi cộng đồng, giảm bất bình đẳng và giúp con người có năng lực xây dựng một xã hội tốt đẹp hơn.'
        }
      ],

      MANIFESTO_BENEFITS: [
        {
          title: 'Hiểu biết đi tới tận gốc, thay vì lặp lại điều người khác nói',
          text: 'Thay vì dừng ở việc ghi nhớ một định nghĩa, thuộc một công thức hay chấp nhận một lời giải thích nghe có vẻ xuôi tai, tư duy sáng rõ giúp ta truy tìm nguồn gốc, cơ chế và phạm vi đúng của điều mình đang tin: vì sao điều này đúng, nó dựa trên giả định nào, và trong hoàn cảnh nào nó không còn đứng vững?\n\nNhờ vậy, tri thức không còn là lớp vỏ vay mượn dễ lung lay khi gặp người phản bác, mà trở thành hiểu biết thật sự có gốc rễ — thứ ta có thể tự diễn giải bằng ngôn ngữ của mình và tự kiểm tra khi gặp dữ kiện mới.'
        },
        {
          title: 'Nhận diện những điểm mù và sai lầm trong chính suy nghĩ của mình',
          text: 'Không ai miễn nhiễm với thiên kiến nhận thức, áp lực đám đông hay cảm xúc nhất thời. Khi một nhận định hợp ý hoặc gắn với bản sắc cá nhân, bộ não thường tìm bằng chứng xác nhận thay vì kiểm tra chỗ sai; khi lo âu hay tức giận, ta rất dễ nhầm một suy diễn vội vàng với sự thật hiển nhiên.\n\nTư duy sáng rõ không biến con người thành cỗ máy vô cảm, mà mở ra một khoảng lặng cần thiết giữa phản ứng bản năng và kết luận. Trong khoảng lặng ấy, ta kịp tự hỏi mình đang dựa trên bằng chứng hay định kiến, và tránh được nhiều sai lầm đáng tiếc chỉ vì vội tin hoặc vội phán xét.'
        },
        {
          title: 'Đưa ra quyết định vững vàng hơn giữa thông tin nhiễu và bất định',
          text: 'Từ chọn nghề, quản lý tài chính, chăm sóc sức khỏe, đọc tin tức cho đến những ngã rẽ lớn trong đời, ta hiếm khi có đủ 100% thông tin. Nếu thiếu kỷ luật suy xét, ta rất dễ bị cuốn theo tiêu đề giật gân, lời cam kết chắc chắn giả tạo hoặc cảm giác tự tin thái quá.\n\nKhi biết tách dữ kiện khỏi suy đoán, cân nhắc tỷ lệ nền, so sánh phương án thay thế và lường trước cái giá phải trả nếu mình sai, quyết định của ta không bảo đảm lúc nào cũng thắng — nhưng trở nên tỉnh táo, có trách nhiệm và tránh được những cái bẫy hoàn toàn có thể nhìn thấy từ trước.'
        },
        {
          title: 'Hiểu mình rõ hơn và đối thoại công bằng hơn với người khác',
          text: 'Phần lớn những cuộc tranh cãi bế tắc không đến từ việc thiếu thông tin, mà từ việc hai phía trộn lẫn cảm xúc với sự thật, suy đoán động cơ thay vì xét lý lẽ, hoặc chỉ phản bác phiên bản yếu và méo mó nhất trong quan điểm của đối phương.\n\nTư duy sáng rõ giúp ta tách rạch ròi giữa con người với quan điểm, giữa ý định ta đoán với hành động và bằng chứng cụ thể. Khi biết lắng nghe để hiểu được lập luận mạnh nhất của người bất đồng, ta giảm bớt thành kiến, tránh phán xét phiến diện và nhìn thấy những khía cạnh mà một góc nhìn đơn lẻ không bao giờ thấy hết.'
        },
        {
          title: 'Giữ sự tự chủ trí tuệ và sống có trách nhiệm hơn',
          text: 'Trong bối cảnh mà mạng xã hội, quảng cáo, đám đông và cả các hệ thống AI đều có thể dẫn dắt sự chú ý rất tinh vi, năng lực tự suy xét là nền tảng của sự tự do tinh thần. Chấp nhận một niềm tin mà chưa từng kiểm tra cũng đồng nghĩa với việc trao quyền suy nghĩ của mình cho tiếng nói ồn ào nhất.\n\nĐi cùng sự trung thực trí tuệ, hiểu biết không dùng để chứng minh mình hơn người, mà giúp ta dám thừa nhận điều mình chưa biết, sẵn sàng sửa sai khi gặp bằng chứng tốt hơn, và sống đường hoàng, có trách nhiệm với những điều mình tin, mình lan truyền và mình lựa chọn.'
        },
        {
          title: 'Tổng hợp tri thức và mở đường cho sáng tạo có căn cứ',
          text: 'Phản biện không phải để soi lỗi cho thỏa mãn hay nghi ngờ mọi thứ đến mức đứng yên không dám hành động. Nếu chỉ dừng ở việc bác bỏ mà không xây dựng được giải pháp nào tốt hơn, tư duy rất dễ trượt sang hoài nghi khô cứng hoặc tê liệt phân tích.\n\nKhi hiểu sâu bản chất của nhiều mảng tri thức và nhận rõ giới hạn của những cách làm cũ, ta có thể kết nối các mảnh ghép rời rạc thành giả thuyết mới, đặt câu hỏi sắc bén hơn và kiểm chứng ý tưởng qua những thử nghiệm nhỏ ngoài đời thực — chuyển từ người chỉ tiếp nhận hay phê bình sang người biết kiến tạo.'
        }
      ],

      MANIFESTO_QUESTIONS: [
        { id: 'mq1', text: 'Vì sao tôi lại tin điều này?' },
        { id: 'mq2', text: 'Tôi có bằng chứng nào cho nhận định ấy?' },
        { id: 'mq3', text: 'Có cách giải thích nào khác không?' },
        { id: 'mq4', text: 'Điều gì có thể khiến tôi thay đổi quan điểm?' },
        { id: 'mq5', text: 'Tôi có đang đánh giá sự việc bằng cảm xúc hay định kiến?' },
        { id: 'mq6', text: 'Nếu đặt mình vào vị trí của người khác, tôi sẽ nhìn nhận vấn đề thế nào?' }
      ],

      MODULES: [
  {
    "id": "M1",
    "name": "Nền tảng Logic học",
    "status": "Đang mở · Bài L1",
    "live": true,
    "target": {
      "type": "lesson",
      "id": "L1"
    },
    "tool": {
      "view": "logic",
      "label": "Xưởng Logic"
    },
    "desc": "Mệnh đề, tiền đề–kết luận, tính hợp lệ (Validity), tính đúng đắn (Soundness), phản ví dụ và ranh giới diễn dịch–quy nạp."
  },
  {
    "id": "M2",
    "name": "Ngụy biện (Logical Fallacies)",
    "status": "Đang mở · Bài L2",
    "live": true,
    "target": {
      "type": "lesson",
      "id": "L2"
    },
    "tool": null,
    "desc": "Ad Hominem, Straw Man, ngụy biện nguồn gốc và ranh giới đánh giá độ tin cậy nguồn, xung đột lợi ích theo ngữ cảnh đối thoại."
  },
  {
    "id": "M3",
    "name": "Thiên kiến nhận thức (Cognitive Biases)",
    "status": "Đang mở · Bài L3",
    "live": true,
    "target": {
      "type": "lesson",
      "id": "L3"
    },
    "tool": null,
    "desc": "Cơ chế Confirmation Bias, Motivated Reasoning, thực nghiệm Wason (1960), tổng quan Nickerson (1998) và thuyết lập luận xã hội."
  },
  {
    "id": "M4",
    "name": "Tâm lý học nhận thức & Khoa học thần kinh",
    "status": "Đang mở · Bài L5",
    "live": true,
    "target": {
      "type": "lesson",
      "id": "L5"
    },
    "tool": null,
    "desc": "Giới hạn trí nhớ làm việc, tải nhận thức, bản chất tái kiến tạo của ký ức và ranh giới tranh luận quanh Thuyết Xử lý Kép (System 1/2)."
  },
  {
    "id": "M5",
    "name": "Nhận thức luận (Epistemology) & II-B",
    "status": "Đang mở · Bài L4",
    "live": true,
    "target": {
      "type": "lesson",
      "id": "L4"
    },
    "tool": null,
    "desc": "Chống thần tượng hóa tri thức, phân biệt uy tín–truyền thống với chân lý, chứng ngôn chuyên môn và chuẩn mực biện minh."
  },
  {
    "id": "M6",
    "name": "Phương pháp khoa học & Tư duy thực nghiệm",
    "status": "Đang mở · Bài L6",
    "live": true,
    "target": {
      "type": "lesson",
      "id": "L6"
    },
    "tool": null,
    "desc": "Giả thuyết khả bác, tương quan vs nhân quả, biến gây nhiễu, nhóm đối chứng, nghịch lý Simpson và khủng hoảng tái lập."
  },
  {
    "id": "M7",
    "name": "Tư duy phản biện & Lập luận",
    "status": "Đang mở · Bài L7 + Xưởng Logic",
    "live": true,
    "target": {
      "type": "lesson",
      "id": "L7"
    },
    "tool": {
      "view": "logic",
      "label": "Xưởng Logic"
    },
    "desc": "Giải phẫu lập luận đời thực theo mô hình Toulmin, truy tìm giả định ẩn (Enthymeme) và thực hành Steelmanning / Quy tắc Rapoport."
  },
  {
    "id": "M8",
    "name": "Truyền thông, Thông tin & Thao túng nhận thức",
    "status": "Đang mở · Bài L8",
    "live": true,
    "target": {
      "type": "lesson",
      "id": "L8"
    },
    "tool": null,
    "desc": "Đọc ngang (Lateral Reading), phân loại nhiễu thông tin, hiệu ứng đóng khung (Framing) và bằng chứng thực nghiệm về buồng vang."
  },
  {
    "id": "M9",
    "name": "Đạo đức trí tuệ & Di sản Tư tưởng (II-B)",
    "status": "Đang mở · Bài L9 + Di sản",
    "live": true,
    "target": {
      "type": "lesson",
      "id": "L9"
    },
    "tool": {
      "view": "heritage",
      "label": "Di sản Tư tưởng"
    },
    "desc": "Đạo đức của niềm tin (Clifford vs James), đức hạnh trí tuệ, phân tầng lịch sử học thuyết và thái độ tiếp thu không phục tùng."
  },
  {
    "id": "M10",
    "name": "Tư duy Xác suất & Quyết định dưới Bất định",
    "status": "Đang mở · Bài L10 + Lab",
    "live": true,
    "target": {
      "type": "lesson",
      "id": "L10"
    },
    "tool": {
      "view": "lab",
      "label": "Phòng Thí nghiệm"
    },
    "desc": "Cập nhật Bayes bằng tần suất tự nhiên, lỗi bỏ qua tỷ lệ nền (Base Rate), hiệu chỉnh dự báo và kỹ thuật Tiền tử thi (Pre-mortem)."
  },
  {
    "id": "M11",
    "name": "Tổng hợp, Sáng tạo & Ranh giới của Phản biện",
    "status": "Đang mở · Bài L11",
    "live": true,
    "target": {
      "type": "lesson",
      "id": "L11"
    },
    "tool": {
      "view": "lab",
      "label": "Phòng Thí nghiệm"
    },
    "desc": "Suy luận giả thuyết (Abduction), tổng hợp liên ngành, thử nghiệm nhỏ có kiểm soát — cùng cảnh báo về tê liệt phân tích và cái bẫy ảo giác miễn nhiễm (Bias Blind Spot)."
  },
  {
    "id": "M12",
    "name": "Suy luận Nhân quả Nâng cao & Thiết kế Thực nghiệm",
    "status": "Đang mở · Bài L12 + Lab",
    "live": true,
    "target": {
      "type": "lesson",
      "id": "L12"
    },
    "tool": {
      "view": "lab",
      "label": "Phòng Thí nghiệm"
    },
    "desc": "Tư duy phản thực, phân bổ ngẫu nhiên, giấu phân bổ và làm mù, phân tích ITT, hồi quy về trung bình, thiên kiến chọn mẫu và thí nghiệm tự nhiên."
  },
  {
    "id": "M13",
    "name": "Ngụy biện Thống kê & Đọc Số liệu",
    "status": "Đang mở · Bài L13 + Lab",
    "live": true,
    "target": {
      "type": "lesson",
      "id": "L13"
    },
    "tool": {
      "view": "lab",
      "label": "Phòng Thí nghiệm"
    },
    "desc": "Nguy cơ tương đối và tuyệt đối, phân bố và bộ tứ Anscombe, ý nghĩa thống kê so với thực tiễn, biểu đồ méo và ngụy biện sinh thái."
  },
  {
    "id": "M14",
    "name": "Đạo đức Tranh luận & Thay đổi Quan điểm",
    "status": "Đang mở · Bài L14 + Lab",
    "live": true,
    "target": {
      "type": "lesson",
      "id": "L14"
    },
    "tool": {
      "view": "lab",
      "label": "Phòng Thí nghiệm"
    },
    "desc": "Tranh luận như khảo cứu hợp tác, phân biệt thuyết phục và thao túng, bất đồng giữa người ngang tài, sửa sai thông tin và tiêu chí đổi ý."
  }
]
};
