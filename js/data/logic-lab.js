'use strict';

/* =========================================================================
   DATA (4/5): Dữ liệu Xưởng Logic & Phòng Thí nghiệm Tư duy (Thinking Lab)
   ========================================================================= */
Object.assign(DATA, {
      LOGIC_FORMS: [
        {
          id: 'mp', name: 'Modus Ponens', short: 'P → Q, P ⊢ Q', formula: 'P → Q,  P  ⊢  Q', valid: true, vars: ['P', 'Q'],
          pText: 'trời mưa lớn', qText: 'mặt sân bị ướt',
          h1: 'P → Q', h2: 'P', hc: '⊢ Q',
          t1: (P, Q) => `Nếu ${P}, thì ${Q}.`,
          t2: (P, Q) => `Thực tế là ${P}.`,
          tc: (P, Q) => `Vậy ${Q}.`,
          p1: (p, q) => !p || q, p2: (p, q) => p, c: (p, q) => q,
          note: 'Hợp lệ: Không tồn tại kịch bản nào mọi tiền đề đều Đúng mà kết luận lại Sai. Đây là quy tắc suy diễn thuận cơ bản nhất.'
        },
        {
          id: 'mt', name: 'Modus Tollens', short: 'P → Q, ¬Q ⊢ ¬P', formula: 'P → Q,  ¬Q  ⊢  ¬P', valid: true, vars: ['P', 'Q'],
          pText: 'cảm biến khói hoạt động tốt', qText: 'còi kêu khi thử khói',
          h1: 'P → Q', h2: '¬Q', hc: '⊢ ¬P',
          t1: (P, Q) => `Nếu ${P}, thì ${Q}.`,
          t2: (P, Q) => `Thực tế KHÔNG có chuyện ${Q}.`,
          tc: (P, Q) => `Vậy KHÔNG có chuyện ${P}.`,
          p1: (p, q) => !p || q, p2: (p, q) => !q, c: (p, q) => !p,
          note: 'Hợp lệ: Nền tảng logic của phương pháp kiểm chứng bác bỏ (Falsification) trong khoa học thực nghiệm.'
        },
        {
          id: 'ds', name: 'Tam đoạn luận Tuyển', short: 'P ∨ Q, ¬P ⊢ Q', formula: 'P ∨ Q,  ¬P  ⊢  Q', valid: true, vars: ['P', 'Q'],
          pText: 'lỗi do đường truyền mạng', qText: 'lỗi do máy chủ gặp sự cố',
          h1: 'P ∨ Q', h2: '¬P', hc: '⊢ Q',
          t1: (P, Q) => `Hoặc ${P}, hoặc ${Q} (có thể cả hai).`,
          t2: (P, Q) => `Đã kiểm tra và KHÔNG phải ${P}.`,
          tc: (P, Q) => `Vậy ${Q}.`,
          p1: (p, q) => p || q, p2: (p, q) => !p, c: (p, q) => q,
          note: 'Hợp lệ về cấu trúc — nhưng ngoài đời thực, hãy luôn kiểm tra Tiền đề 1 xem đã liệt kê đủ mọi khả năng chưa (tránh ngụy biện Song đề giả / False Dilemma).'
        },
        {
          id: 'hs', name: 'Chuỗi Giả định (3 biến)', short: 'P→Q, Q→R ⊢ P→R', formula: 'P → Q,  Q → R  ⊢  P → R', valid: true, vars: ['P', 'Q', 'R'],
          pText: 'ngủ thiếu kéo dài', qText: 'trí nhớ làm việc suy giảm', rText: 'tỷ lệ sai sót tăng cao',
          h1: 'P → Q', h2: 'Q → R', hc: '⊢ P → R',
          t1: (P, Q, R) => `Nếu ${P}, thì ${Q}.`,
          t2: (P, Q, R) => `Nếu ${Q}, thì ${R}.`,
          tc: (P, Q, R) => `Vậy nếu ${P}, thì ${R}.`,
          p1: (p, q, r) => !p || q, p2: (p, q, r) => !q || r, c: (p, q, r) => !p || r,
          note: 'Hợp lệ (8/8 dòng không có phản ví dụ): Tính bắc cầu của phép kéo theo. Lưu ý trong đời sống nếu từng mắt xích chỉ có xác suất < 100%, xác suất chuỗi dài sẽ giảm nhanh (tránh Ngụy biện Trượt dốc).'
        },
        {
          id: 'ac', name: 'Khẳng định hệ quả [Ngụy biện]', short: 'P → Q, Q ⊢ P', formula: 'P → Q,  Q  ⊢  P', valid: false, vars: ['P', 'Q'],
          pText: 'dự án sẽ thất bại', qText: 'dự án nhận phàn nàn',
          h1: 'P → Q', h2: 'Q', hc: '⊢ P',
          t1: (P, Q) => `Nếu ${P}, thì ${Q}.`,
          t2: (P, Q) => `Thực tế là ${Q}.`,
          tc: (P, Q) => `Vậy chắc chắn ${P}.`,
          p1: (p, q) => !p || q, p2: (p, q) => q, c: (p, q) => p,
          note: 'Không hợp lệ: Khi P = Sai nhưng Q = Đúng (Q xảy ra vì một nguyên nhân khác ngoài P), mọi tiền đề đều Đúng nhưng kết luận Sai.'
        },
        {
          id: 'da', name: 'Phủ định tiền kiện [Ngụy biện]', short: 'P → Q, ¬P ⊢ ¬Q', formula: 'P → Q,  ¬P  ⊢  ¬Q', valid: false, vars: ['P', 'Q'],
          pText: 'học tại trung tâm X', qText: 'đỗ đại học',
          h1: 'P → Q', h2: '¬P', hc: '⊢ ¬Q',
          t1: (P, Q) => `Nếu ${P}, thì ${Q}.`,
          t2: (P, Q) => `Thực tế KHÔNG có chuyện ${P}.`,
          tc: (P, Q) => `Vậy KHÔNG thể có chuyện ${Q}.`,
          p1: (p, q) => !p || q, p2: (p, q) => !p, c: (p, q) => !q,
          note: 'Không hợp lệ: P chỉ là điều kiện đủ chứ chưa chắc là điều kiện duy nhất của Q. Khi P = Sai và Q = Đúng, mọi tiền đề đều Đúng nhưng kết luận Sai.'
        },
        {
          id: 'ad', name: 'Khẳng định tuyển [Ngụy biện]', short: 'P ∨ Q, P ⊢ ¬Q', formula: 'P ∨ Q,  P  ⊢  ¬Q', valid: false, vars: ['P', 'Q'],
          pText: 'ứng viên giỏi chuyên môn', qText: 'ứng viên giỏi giao tiếp',
          h1: 'P ∨ Q', h2: 'P', hc: '⊢ ¬Q',
          t1: (P, Q) => `Ta cần người ${P} hoặc ${Q} (tuyển bao hàm).`,
          t2: (P, Q) => `Ứng viên này ${P}.`,
          tc: (P, Q) => `Vậy ứng viên này KHÔNG ${Q}.`,
          p1: (p, q) => p || q, p2: (p, q) => p, c: (p, q) => !q,
          note: 'Không hợp lệ với phép tuyển bao hàm (∨): Cả P và Q đều có thể CÙNG Đúng! Chỉ hợp lệ nếu Tiền đề 1 khẳng định rõ hai vế loại trừ nhau tuyệt đối (XOR).'
        },
        {
          id: 'hc', name: 'Đảo chuỗi giả định [Ngụy biện 3 biến]', short: 'P→Q, Q→R ⊢ R→P', formula: 'P → Q,  Q → R  ⊢  R → P', valid: false, vars: ['P', 'Q', 'R'],
          pText: 'đó là một hình vuông', qText: 'đó là một hình chữ nhật', rText: 'đó là một hình tứ giác',
          h1: 'P → Q', h2: 'Q → R', hc: '⊢ R → P',
          t1: (P, Q, R) => `Nếu ${P}, thì ${Q}.`,
          t2: (P, Q, R) => `Nếu ${Q}, thì ${R}.`,
          tc: (P, Q, R) => `Vậy nếu ${R}, thì ${P}.`,
          p1: (p, q, r) => !p || q, p2: (p, q, r) => !q || r, c: (p, q, r) => !r || p,
          note: 'Không hợp lệ (có tới 2 dòng phản ví dụ trên bảng 8 dòng): Chuỗi kéo theo một chiều không tự động đảo ngược được.'
        }
      ],

      LOGIC_PRESETS: [
        { id: 'pr_contrapos', name: 'Phản đảo (Hợp lệ)', premises: 'P -> Q', conclusion: '¬Q -> ¬P', desc: 'Mệnh đề kéo theo tương đương logic với mệnh đề phản đảo của nó.' },
        { id: 'pr_demorgan', name: 'Luật De Morgan (Hợp lệ)', premises: '¬(P ∨ Q)', conclusion: '¬P ∧ ¬Q', desc: 'Phủ định của “P hoặc Q” tương đương “không P và không Q”.' },
        { id: 'pr_chain3', name: 'Chuỗi 3 tiền đề (Hợp lệ)', premises: 'P -> Q\nQ -> R\n¬R', conclusion: '¬P', desc: 'Kết hợp Chuỗi giả định với Modus Tollens.' },
        { id: 'pr_dilemma', name: 'Song đề kiến thiết (4 biến)', premises: '(P -> Q) ∧ (R -> S)\nP ∨ R', conclusion: 'Q ∨ S', desc: 'Cấu trúc lập luận hai nhánh mạnh trong tranh luận và pháp lý (16 dòng).' },
        { id: 'pr_bad', name: 'Tách điều kiện sai [Ngụy biện]', premises: 'P -> (Q ∨ R)\nQ', conclusion: 'P', desc: 'Khẳng định một nhánh của hệ quả không suy ngược được tiền kiện P.' },
        { id: 'pr_efq', name: 'Tiền đề mâu thuẫn (Bùng nổ)', premises: 'P\n¬P', conclusion: 'Q', desc: 'Trong logic cổ điển, từ hai tiền đề mâu thuẫn có thể suy ra BẤT KỲ điều gì (Ex Falso Quodlibet) — minh họa vì sao Hợp lệ không đủ nếu tiền đề mâu thuẫn.' }
      ],

      SYLLOGISM_PRESETS: [
        { id: 'sy_barbara', name: 'Barbara (AAA-1 · Hợp lệ)', m1: 'A', m2: 'A', mc: 'A', fig: 1, S: 'chim cánh cụt', M: 'loài chim', P: 'động vật có lông vũ', note: 'Dạng tam đoạn luận kinh điển nhất: Hợp lệ vô điều kiện (chỉ cần kiểm tra chân trị thực tế của tiền đề).' },
        { id: 'sy_celarent', name: 'Celarent (EAE-1 · Hợp lệ)', m1: 'E', m2: 'A', mc: 'E', fig: 1, S: 'cá voi', M: 'thú có vú', P: 'loài thở bằng mang', note: 'Loại trừ tuyệt đối qua trung từ M: Hợp lệ vô điều kiện.' },
        { id: 'sy_undist', name: 'Trung từ không chu diên (AAA-2 · Lỗi)', m1: 'A', m2: 'A', mc: 'A', fig: 2, S: 'con mèo', M: 'động vật có vú', P: 'con chó', note: 'Cả S và P đều nằm trong M nhưng không hề buộc S phải nằm trong P — lỗi cực phổ biến trong quy chụp nhóm!' },
        { id: 'sy_illicit_maj', name: 'Đại từ bất hợp pháp (AEE-1 · Lỗi)', m1: 'A', m2: 'E', mc: 'E', fig: 1, S: 'người tự học', M: 'sinh viên trường X', P: 'người có năng lực nghiên cứu', note: '“Mọi sinh viên trường X đều có năng lực; người tự học không phải sinh viên trường X; vậy họ không có năng lực” → Sai cấu trúc!' },
        { id: 'sy_two_neg', name: 'Hai tiền đề phủ định (EEE-2 · Lỗi)', m1: 'E', m2: 'E', mc: 'E', fig: 2, S: 'cá heo', M: 'loài bò sát', P: 'động vật có vú', note: 'Cả hai tiền đề đều đúng thực tế (không có động vật có vú nào là bò sát; không có cá heo nào là bò sát), nhưng kết luận “không có cá heo nào là động vật có vú” lại sai hoàn toàn!' },
        { id: 'sy_exist', name: 'Ngụy biện tồn tại (AAI-1 · Có điều kiện)', m1: 'A', m2: 'A', mc: 'I', fig: 1, S: 'kỳ lân có cánh', M: 'sinh vật biết bay', P: 'sinh vật có thể vượt núi', note: 'Chỉ hợp lệ nếu giả định tập S (kỳ lân có cánh) thực sự có ít nhất 1 cá thể tồn tại! Dưới logic hiện đại (Boolean), đây là Ngụy biện Tồn tại.' }
      ],

      LOGIC_CHALLENGES: [
        {
          id: 'ch1', tag: 'Logic điều kiện',
          text: '“Nếu chính sách thuế mới thực sự làm tăng đầu tư, thì lượng đăng ký doanh nghiệp mới quý này phải tăng. Số liệu thống kê chính thức cho thấy lượng đăng ký doanh nghiệp mới quý này KHÔNG tăng. Vậy chính sách thuế mới chưa làm tăng đầu tư (hoặc tiền đề đầu tiên quá đơn giản).”',
          answer: 'valid_check',
          formRef: { tab: 'forms', id: 'mt' },
          formula: 'P → Q, ¬Q ⊢ ¬P (Modus Tollens)',
          analysis: 'Cấu trúc suy luận HOÀN TOÀN HỢP LỆ (Modus Tollens). Điểm cần kiểm tra để xét tính Đúng đắn (Soundness) nằm ở Tiền đề 1: liệu hiệu quả đầu tư có nhất thiết thể hiện ngay trong 1 quý không, hay có độ trễ thời gian và biến gây nhiễu kinh tế vĩ mô khác?'
        },
        {
          id: 'ch2', tag: 'Quy chụp nhóm',
          text: '“Mọi kẻ lừa đảo tài chính đều dùng ngôn ngữ hứa hẹn lợi nhuận cao. Người thuyết trình hôm nay cũng dùng ngôn ngữ hứa hẹn lợi nhuận cao. Vậy người thuyết trình hôm nay chắc chắn là kẻ lừa đảo tài chính.”',
          answer: 'invalid',
          formRef: { tab: 'syllogism', preset: 'sy_undist' },
          formulaCheck: {
            premises: ['P -> Q', 'Q'],
            conclusion: 'P',
            varLabels: {
              P: 'Người thuyết trình là kẻ lừa đảo tài chính',
              Q: 'Người thuyết trình dùng ngôn ngữ hứa hẹn lợi nhuận cao'
            }
          },
          formula: 'Mọi P là M; Mọi S là M ⊢ Mọi S là P (Trung từ không chu diên / Khẳng định hệ quả)',
          analysis: 'KHÔNG HỢP LỆ về cấu trúc (lỗi Trung từ không chu diên / Khẳng định hệ quả). Phản ví dụ: một người thiếu kinh nghiệm hoặc quá lạc quan cũng có thể hứa hẹn lợi nhuận cao mà không có chủ ý lừa đảo. Lưu ý thực tế: đây vẫn là tín hiệu cảnh báo rủi ro hợp lý để thận trọng, nhưng chưa đủ kết luận diễn dịch chắc chắn 100%.'
        },
        {
          id: 'ch3', tag: 'Loại trừ nhầm',
          text: '“Để dự án thành công, đội ngũ cần giỏi kỹ thuật hoặc giỏi thấu hiểu khách hàng. Đội ngũ này cực kỳ giỏi kỹ thuật. Do đó, chắc chắn họ yếu về thấu hiểu khách hàng.”',
          answer: 'invalid',
          formRef: { tab: 'forms', id: 'ad' },
          formulaCheck: {
            premises: ['P v Q', 'P'],
            conclusion: '¬Q',
            varLabels: {
              P: 'Đội ngũ giỏi kỹ thuật',
              Q: 'Đội ngũ giỏi thấu hiểu khách hàng'
            }
          },
          formula: 'P ∨ Q, P ⊢ ¬Q (Ngụy biện Khẳng định tuyển)',
          analysis: 'KHÔNG HỢP LỆ. Tiền đề 1 dùng “hoặc” bao hàm (không hề cấm hai năng lực cùng tồn tại). Phản ví dụ: P = Đúng và Q = Đúng (đội ngũ giỏi CẢ kỹ thuật lẫn thấu hiểu khách hàng) làm cả hai tiền đề Đúng nhưng kết luận Sai.'
        },
        {
          id: 'ch4', tag: 'Phủ định tiền kiện',
          text: '“Nếu bạn tốt nghiệp trường đại học danh tiếng, bạn sẽ có nền tảng kiến thức tốt. Minh không học đại học danh tiếng. Vì vậy, Minh chắc chắn không có nền tảng kiến thức tốt.”',
          answer: 'invalid',
          formRef: { tab: 'forms', id: 'da' },
          formulaCheck: {
            premises: ['P -> Q', '¬P'],
            conclusion: '¬Q',
            varLabels: {
              P: 'Minh tốt nghiệp trường đại học danh tiếng',
              Q: 'Minh có nền tảng kiến thức tốt'
            }
          },
          formula: 'P → Q, ¬P ⊢ ¬Q (Ngụy biện Phủ định tiền kiện)',
          analysis: 'KHÔNG HỢP LỆ. Học trường danh tiếng có thể là một con đường (điều kiện đủ), nhưng không phải con đường duy nhất. Phản ví dụ: Minh tự học bài bản và đọc sâu tài liệu gốc (P = Sai, Q = Đúng).'
        },
        {
          id: 'ch5', tag: 'Hợp lệ vs Đúng đắn',
          text: '“Mọi loài động vật có vú đều sinh con (không đẻ trứng). Thú mỏ vịt là động vật có vú. Vậy thú mỏ vịt sinh con chứ không đẻ trứng.”',
          answer: 'valid_check',
          formRef: { tab: 'syllogism', preset: 'sy_barbara' },
          formula: 'Mọi M là P; Mọi S là M ⊢ Mọi S là P (Barbara AAA-1)',
          analysis: 'HỢP LỆ về mặt hình thức (Barbara AAA-1), nhưng KHÔNG ĐÚNG ĐẮN (Unsound) vì Tiền đề 1 sai thực tế: thú mỏ vịt và thú lông nhím (bộ Đơn huyệt) là động vật có vú đẻ trứng!'
        },
        {
          id: 'ch6', tag: 'Song đề & Loại trừ',
          text: '“Trong phép thử đối chứng này, chênh lệch điểm số giữa hai nhóm chỉ có thể do tác động thật của phương pháp học mới, hoặc do sai số chọn mẫu/ngẫu nhiên. Đánh giá lặp lại trên cỡ mẫu lớn đã loại trừ khả năng do sai số chọn mẫu hay ngẫu nhiên. Vậy chênh lệch này do tác động của phương pháp học mới.”',
          answer: 'valid_check',
          formRef: { tab: 'forms', id: 'ds' },
          formula: 'P ∨ Q, ¬Q ⊢ P (Tam đoạn luận Tuyển)',
          analysis: 'Cấu trúc HỢP LỆ (Tam đoạn luận Tuyển). Để kiểm tra tính Đúng đắn (Soundness), cần soi hai điểm: (1) Tiền đề 1 có bỏ sót nguyên nhân thứ ba nào không (như hiệu ứng kỳ vọng của người dạy — Hawthorne/Pygmalion)? (2) Tiền đề 2 đã thực sự loại trừ sạch biến gây nhiễu chưa?'
        }        ,
        {
          id: 'ch7', tag: 'Chuỗi giả định',
          text: '“Nếu lãi suất cơ bản tăng mạnh, chi phí vay vốn của doanh nghiệp sẽ tăng. Nếu chi phí vay vốn tăng, nhiều dự án mở rộng dài hạn sẽ bị trì hoãn. Vì vậy, nếu lãi suất cơ bản tăng mạnh, nhiều dự án mở rộng dài hạn sẽ bị trì hoãn.”',
          answer: 'valid_check',
          formRef: { tab: 'forms', id: 'hs' },
          formula: 'P → Q, Q → R ⊢ P → R (Tam đoạn luận Giả định)',
          analysis: 'Cấu trúc HỢP LỆ (Tam đoạn luận Giả định / Bắc cầu). Tuy nhiên, để đánh giá tính Đúng đắn (Soundness), cần kiểm tra xem tiền đề có bỏ sót điều kiện phụ trợ hay không (ví dụ doanh nghiệp dùng vốn tự có hoặc đang được gói hỗ trợ lãi suất riêng).'
        },
        {
          id: 'ch8', tag: 'Đại từ bất hợp pháp',
          text: '“Mọi ứng viên tốt nghiệp loại xuất sắc đều vượt qua vòng kiểm tra năng lực. Lan không tốt nghiệp loại xuất sắc. Vậy Lan chắc chắn không vượt qua vòng kiểm tra năng lực.”',
          answer: 'invalid',
          formRef: { tab: 'syllogism', preset: 'sy_illicit_maj' },
          formula: 'Mọi M là P; Không S nào là M ⊢ Không S nào là P (AEE-1 · Đại từ bất hợp pháp)',
          analysis: 'KHÔNG HỢP LỆ về hình thức (lỗi Đại từ bất hợp pháp / tương đương Phủ định tiền kiện). Phản ví dụ: Lan tốt nghiệp loại khá nhưng có 4 năm kinh nghiệm thực chiến nên vẫn vượt qua vòng kiểm tra năng lực.'
        },
        {
          id: 'ch9', tag: 'Khẳng định hệ quả',
          text: '“Nếu bệnh nhân bị viêm phổi do vi khuẩn, chỉ số bạch cầu sẽ tăng cao. Xét nghiệm cho thấy chỉ số bạch cầu của bệnh nhân đang tăng cao. Vậy bệnh nhân chắc chắn bị viêm phổi do vi khuẩn.”',
          answer: 'invalid',
          formRef: { tab: 'forms', id: 'ac' },
          formulaCheck: {
            premises: ['P -> Q', 'Q'],
            conclusion: 'P',
            varLabels: {
              P: 'Bệnh nhân bị viêm phổi do vi khuẩn',
              Q: 'Chỉ số bạch cầu của bệnh nhân tăng cao'
            }
          },
          formula: 'P → Q, Q ⊢ P (Ngụy biện Khẳng định hệ quả)',
          analysis: 'KHÔNG HỢP LỆ. Tăng bạch cầu là dấu hiệu gợi ý quan trọng nhưng không đặc hiệu duy nhất cho viêm phổi vi khuẩn — nhiều nguyên nhân khác (nhiễm trùng đường tiết niệu, viêm ruột thừa, phản ứng thuốc) cũng làm tăng bạch cầu.'
        },
        {
          id: 'ch10', tag: 'Hai tiền đề phủ định',
          text: '“Không có bài báo lá cải nào qua quy trình bình duyệt khoa học. Tài liệu nội bộ này cũng không qua quy trình bình duyệt khoa học. Vậy tài liệu nội bộ này không phải là bài báo lá cải.”',
          answer: 'invalid',
          formRef: { tab: 'syllogism', preset: 'sy_two_neg' },
          formula: 'Không P nào là M; Không S nào là M ⊢ Không S nào là P (EEE-2 · Hai tiền đề phủ định)',
          analysis: 'KHÔNG HỢP LỆ. Từ việc cả S và P đều nằm ngoài tập M (bình duyệt khoa học), ta hoàn toàn không rút ra được mối quan hệ tất yếu nào giữa S và P — một tài liệu không qua bình duyệt vẫn có thể là tin đồn lá cải hoặc là báo cáo kỹ thuật nghiêm túc.'
        },
        {
          id: 'ch11', tag: 'Hợp lệ nhưng sai tiền đề',
          text: '“Nếu một cuốn sách bán chạy hàng triệu bản thì mọi thông tin khoa học trong đó đều đã được kiểm chứng chính xác. Cuốn sách X bán chạy 5 triệu bản. Vậy mọi thông tin khoa học trong cuốn sách X đều chính xác.”',
          answer: 'valid_check',
          formRef: { tab: 'forms', id: 'mp' },
          formula: 'P → Q, P ⊢ Q (Modus Ponens — Hợp lệ, Không đúng đắn)',
          analysis: 'Cấu trúc HỢP LỆ hoàn toàn (Modus Ponens), nhưng KHÔNG ĐÚNG ĐẮN (Unsound) vì Tiền đề 1 sai thực tế: doanh số bán sách phản ánh mức độ hấp dẫn truyền thông, không bảo chứng tính chính xác khoa học.'
        },
        {
          id: 'ch12', tag: 'Ngụy biện tồn tại',
          text: '“Mọi phương pháp đầu tư bảo đảm lãi 50%/tháng không rủi ro đều là phương pháp giúp người tham gia tự do tài chính. Mọi phương pháp giúp người tham gia tự do tài chính đều khiến họ không cần vay nóng. Do đó, có ít nhất một phương pháp đầu tư lãi 50%/tháng không rủi ro khiến người tham gia không cần vay nóng.”',
          answer: 'invalid',
          formRef: { tab: 'syllogism', preset: 'sy_exist' },
          formula: 'Mọi M là P; Mọi S là M ⊢ Một số S là P (AAI-1 · Ngụy biện Tồn tại)',
          analysis: 'KHÔNG HỢP LỆ theo logic hiện đại (Boolean). Hai tiền đề toàn xưng (“Mọi...”) chỉ mô tả điều kiện nếu có, hoàn toàn KHÔNG chứng minh tập hợp đối tượng đó thực sự tồn tại ngoài đời thực!'
        }
      ],

      LAB_SCENARIOS: [
  {
    "id": "sc1",
    "tag": "Thống kê & Đóng khung",
    "title": "Quảng cáo “Giảm 50% nguy cơ mệt mỏi”",
    "relatedLessons": [
      "L6",
      "L8"
    ],
    "context": "Một quảng cáo thực phẩm bổ sung ghi nổi bật: “Giảm 50% nguy cơ mệt mỏi sau 4 tuần!”. Khi đọc báo cáo gốc: nhóm thử nghiệm có 40 người, KHÔNG có nhóm đối chứng giả dược; số người tự báo cáo mệt mỏi giảm từ 4 người (10%) xuống 2 người (5%).",
    "question": "Bạn đánh giá tuyên bố “giảm 50%” này như thế nào? Cần thêm dữ kiện hay thiết kế nghiên cứu gì trước khi đưa ra kết luận?",
    "offlineQuestions": [
      "Bạn đã phân biệt rủi ro tương đối (10% xuống 5% = giảm 50%) với rủi ro tuyệt đối (chỉ giảm 5 điểm phần trăm, tức 2 người trong 40 người) chưa?",
      "Khi không có nhóm đối chứng, yếu tố gây nhiễu nào (hiệu ứng giả dược, nghỉ ngơi, dao động ngẫu nhiên ở cỡ mẫu 40) có thể tạo ra chênh lệch 2 người?",
      "Steelman: Phép chia (10% − 5%)/10% = 50% không sai số học — vậy vấn đề nằm ở sai phép tính hay ở cách trình bày che lấp cỡ mẫu và rủi ro tuyệt đối?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn phê phán phương pháp (Thực nghiệm)",
        "text": "Cỡ mẫu 40 không đối chứng khiến chênh lệch 2 người hoàn toàn nằm trong vùng dao động ngẫu nhiên và hiệu ứng giả dược. Chưa có căn cứ thực chứng để khẳng định sản phẩm có tác dụng."
      },
      {
        "title": "Góc nhìn bảo vệ hẹp (Steelman)",
        "text": "Thử nghiệm sơ bộ quy mô nhỏ (pilot study) thường được làm trước khi tốn chi phí lớn cho thử nghiệm RCT; con số 50% đúng về mặt số học tương đối, vấn đề là khâu quảng cáo đã phóng đại một kết quả sơ bộ thành bằng chứng khẳng định."
      },
      {
        "title": "Góc nhìn quyết định cá nhân",
        "text": "Tách hai câu hỏi: sản phẩm có an toàn/tốn kém không và bằng chứng hiệu quả mạnh tới đâu. Thiếu bằng chứng hiệu quả không có nghĩa sản phẩm độc hại, nhưng chưa đáng chi tiền kỳ vọng cao."
      }
    ]
  },
  {
    "id": "sc2",
    "tag": "Ad Hominem vs Độ tin cậy Nguồn",
    "title": "Bài đăng công kích tư cách tác giả báo cáo môi trường",
    "relatedLessons": [
      "L2",
      "L8"
    ],
    "context": "Một nhóm nghiên cứu công bố báo cáo chất lượng nước sông kèm toàn bộ bộ dữ liệu đo đạc công khai cho thấy mức ô nhiễm vượt chuẩn. Trên mạng xã hội xuất hiện bài đăng lan truyền mạnh: “Trưởng nhóm nghiên cứu từng bị phạt hành chính vì tranh chấp đất đai 5 năm trước và từng có phát ngôn gây tranh cãi — nên đừng tin báo cáo này!”",
    "question": "Bạn phân tích phản bác trên mạng xã hội này ra sao? Thông tin về cá nhân tác giả nên được xử lý thế nào so với bộ dữ liệu đo đạc công khai?",
    "offlineQuestions": [
      "Vì bộ dữ liệu đo đạc đã được công khai, một tranh chấp cá nhân 5 năm trước có làm thay đổi kết quả hóa lý trong mẫu nước không?",
      "Đâu là ranh giới giữa việc bác bỏ công kích cá nhân (Ad Hominem) và việc vẫn kiểm tra nghiêm túc phương pháp lấy mẫu, thiết bị đo hay xung đột lợi ích của nhóm nghiên cứu?",
      "Nếu dữ liệu KHÔNG được công khai mà chỉ dựa vào lời khẳng định của tác giả, mức độ thận trọng của bạn có thay đổi không?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Logic & Tính tự kiểm chứng",
        "text": "Tranh chấp đất đai 5 năm trước không liên quan tới kết quả hóa lý trong bộ dữ liệu mở → bài đăng mạng xã hội mắc lỗi Ad Hominem kinh điển. Cách phản biện duy nhất hợp lệ là kiểm tra lại quy trình lấy mẫu và đo lại độc lập."
      },
      {
        "title": "Góc nhìn Thận trọng về Chứng ngôn (Steelman)",
        "text": "Nếu đặt vấn đề ở hướng khác — ví dụ trưởng nhóm có xung đột lợi ích trực tiếp với nhà máy cạnh sông hay từng gian lận số liệu khoa học trước đây — thì yêu cầu một phòng thí nghiệm độc lập lấy mẫu kiểm chứng chéo là hoàn toàn chính đáng."
      },
      {
        "title": "Góc nhìn Cộng đồng chịu tác động",
        "text": "Vì rủi ro ô nhiễm nước ảnh hưởng trực tiếp sức khỏe dân cư (rủi ro bất đối xứng cao), việc trì hoãn kiểm tra nước chỉ để cãi nhau về đời tư tác giả là lựa chọn kém trách nhiệm."
      }
    ]
  },
  {
    "id": "sc3",
    "tag": "Sử liệu & Nhận thức luận",
    "title": "Hai nguồn sử liệu gốc mâu thuẫn nhau",
    "relatedLessons": [
      "L4",
      "L5"
    ],
    "context": "Khi tìm hiểu nguyên nhân trận lụt lớn cách đây 80 năm tại địa phương, bạn gặp hai tài liệu gốc xác thực: (1) Biên bản hành chính đương thời ghi hoàn toàn do mưa bão bất thường; (2) Nhật ký cá nhân một kỹ sư thủy lợi cùng thời viết cống thoát nước bị thu hẹp do xây dựng trái phép từ nhiều tháng trước.",
    "question": "Bạn xử lý mâu thuẫn giữa hai nguồn gốc này như thế nào? Vì sao không nên vội chọn một nguồn làm sự thật duy nhất?",
    "offlineQuestions": [
      "Bối cảnh và động cơ của người lập biên bản hành chính (bảo vệ trách nhiệm công vụ) khác gì với người viết nhật ký cá nhân?",
      "Ngược lại, nhật ký cá nhân của kỹ sư có hoàn toàn miễn nhiễm khỏi thiên kiến chủ quan hay mâu thuẫn công việc không?",
      "Nguồn độc lập thứ ba nào (dữ liệu lượng mưa khí tượng, báo chí cùng thời, hồ sơ địa chính) sẽ giúp kiểm chứng — và liệu cả hai nguyên nhân có thể cùng tác động?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Phê bình nguồn hành chính",
        "text": "Văn bản hành chính thường chịu áp lực giảm trách nhiệm quản lý nên có động cơ quy hết cho “thiên tai bất khả kháng”."
      },
      {
        "title": "Góc nhìn Phê bình nguồn cá nhân (Steelman)",
        "text": "Nhật ký cá nhân không qua kiểm duyệt nên đôi khi thẳng thắn hơn, nhưng vẫn có thể chứa góc nhìn cục bộ, mâu thuẫn nội bộ cơ quan hoặc trí nhớ cảm tính của một cá nhân."
      },
      {
        "title": "Góc nhìn Đa nguyên nhân & Kiểm chứng tam giác",
        "text": "Hai nguồn không nhất thiết loại trừ nhau: mưa bão cực đoan kết hợp hạ tầng thoát nước bị thu hẹp đều có thể đồng thời gây ngập. Cần đối chiếu nguồn thứ ba (số liệu khí tượng, bản đồ địa chính, báo chí đương thời)."
      }
    ]
  },
  {
    "id": "sc4",
    "tag": "Nghịch lý Simpson & Nhân quả",
    "title": "Bệnh viện A có tỷ lệ tử vong cao hơn Bệnh viện B",
    "relatedLessons": [
      "L6",
      "L10"
    ],
    "context": "Một bảng số liệu công khai năm vừa qua cho thấy: Bệnh viện A (tuyến trung ương) có tỷ lệ tử vong chung là 4% (72 ca/1.800 bệnh nhân), trong khi Bệnh viện B (tuyến địa phương) chỉ là 2% (42 ca/2.100 bệnh nhân). Tuy nhiên, khi tách theo mức độ bệnh lúc nhập viện: ở nhóm ca NHẸ, Bệnh viện A tử vong 0,5% còn B là 1%; ở nhóm ca NẶNG, Bệnh viện A tử vong 5% còn B là 8% — vì Bệnh viện A tiếp nhận tới 1.400 ca nặng (trên 400 ca nhẹ) còn B chỉ nhận 300 ca nặng (trên 1.800 ca nhẹ).",
    "question": "Nếu chỉ nhìn con số gộp 4% vs 2%, bạn sẽ đưa ra kết luận sai ở đâu? Khi chia sẻ số liệu này cho người thân đang chọn bệnh viện, bạn sẽ trình bày thế nào?",
    "offlineQuestions": [
      "Biến gây nhiễu ẩn nào đang làm đảo ngược hoàn toàn kết quả giữa dữ liệu gộp (A tệ hơn B) và dữ liệu tách tầng (A tốt hơn B ở CẢ hai nhóm)?",
      "Tại sao cả hai bảng số liệu (gộp và tách tầng) đều không sai phép tính số học, nhưng bảng gộp lại gây ngộ nhận nghiêm trọng về năng lực điều trị?",
      "Còn yếu tố thực tế nào khác ngoài tỷ lệ tử vong (quá tải, khoảng cách cấp cứu, chi phí, loại bệnh cụ thể) cần xét trước khi khuyên chọn bệnh viện A cho mọi trường hợp?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Thống kê nhân quả (Nghịch lý Simpson)",
        "text": "Mức độ nặng lúc nhập viện là biến gây nhiễu quyết định. So sánh thô tỷ lệ tử vong giữa bệnh viện tuyến cuối và tuyến cơ sở mà không chuẩn hóa theo độ nặng (case-mix adjustment) sẽ phạt oan chính nơi nhận nhiều ca hiểm nghèo nhất."
      },
      {
        "title": "Góc nhìn Phản biện ngược (Steelman)",
        "text": "Dữ liệu tách tầng tốt hơn, nhưng chỉ chia làm 2 mức “nhẹ / nặng” vẫn còn thô; ngoài ra cần xem cách phân loại “nặng” ở hai bệnh viện có đồng nhất không và kiểm tra biến số thời gian chờ cấp cứu."
      },
      {
        "title": "Góc nhìn Quyết định thực dụng",
        "text": "Với bệnh nặng, dữ liệu ủng hộ mạnh tuyến chuyên sâu (A); nhưng với ca nhẹ thông thường, chênh lệch tuyệt đối 0,5 điểm phần trăm cần cân thêm yếu tố quá tải, thời gian di chuyển và chi phí."
      }
    ]
  },
  {
    "id": "sc5",
    "tag": "AI & Đạo đức Niềm tin",
    "title": "Hệ thống AI lọc 90% hồ sơ tuyển dụng với “độ chính xác 92%”",
    "relatedLessons": [
      "L4",
      "L9"
    ],
    "context": "Một công ty lớn mua phần mềm AI tự động loại 90% hồ sơ ứng tuyển. Nhà cung cấp quảng bá: “AI được huấn luyện từ 10 năm dữ liệu tuyển dụng thành công của chính công ty và đạt độ chính xác 92% trong việc dự đoán ai sẽ được chọn phỏng vấn!”. Trưởng phòng nhân sự đề xuất tin hoàn toàn vào AI để tiết kiệm thời gian.",
    "question": "Con số “độ chính xác 92%” này thực chất đang đo điều gì? Rủi ro nhận thức và đạo đức nào ẩn sau việc giao quyền loại người cho AI dựa trên dữ liệu quá khứ?",
    "offlineQuestions": [
      "AI đang dự đoán “ai sẽ làm việc xuất sắc” hay chỉ đang học lại thói quen “10 năm qua công ty từng hay chọn ai” — bao gồm cả những định kiến giới tính, bằng cấp hay độ tuổi trong quá khứ?",
      "Vì tỷ lệ hồ sơ bị loại là 90%, một hệ thống ngớ ngẩn chỉ cần đoán “Loại tất cả mọi người” đã tự động đạt độ chính xác 90% rồi! Bạn đã kiểm tra tỷ lệ bỏ sót nhân tài (False Negative) chưa?",
      "Nếu một ứng viên bị AI loại oan, ai là người chịu trách nhiệm đạo đức (Con tàu của Clifford) — nhà cung cấp phần mềm hay công ty sử dụng?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Kỹ thuật & Thống kê (Lệch nhãn & Base Rate)",
        "text": "Với bài toán mất cân bằng lớp (90% bị loại, 10% được chọn), chỉ số “accuracy 92%” cực kỳ đánh lừa. Quan trọng hơn, dữ liệu lịch sử chỉ ghi nhận người từng được tuyển, hoàn toàn không biết những người từng bị loại có làm tốt hơn hay không."
      },
      {
        "title": "Góc nhìn Hiệu quả vận hành (Steelman)",
        "text": "Khi có 5.000 hồ sơ cho 5 vị trí, con người đọc thủ công cũng kiệt sức (quá tải trí nhớ làm việc) và mang đầy thiên kiến cảm tính. AI có thể hữu ích nếu chỉ dùng như công cụ hỗ trợ sàng lọc tiêu chí cứng minh bạch, có kiểm toán định kỳ và người thật rà soát lại."
      },
      {
        "title": "Góc nhìn Đạo đức trí tuệ (II-B & Sapere aude)",
        "text": "Tiện lợi không miễn trừ trách nhiệm suy xét. Công ty cần cơ chế giải trình (explainability), kiểm thử thiên kiến nhóm và giữ quyền quyết định cuối cùng thuộc về con người."
      }
    ]
  },
  {
    "id": "sc6",
    "tag": "Tỷ lệ nền & Rủi ro Bất đối xứng",
    "title": "Camera AI phát hiện gian lận thi cử “chính xác 95%”",
    "relatedLessons": [
      "L10",
      "L9"
    ],
    "context": "Một kỳ thi trực tuyến có 10.000 thí sinh, ước tính tỷ lệ gian lận thực tế khoảng 1% (100 thí sinh). Đơn vị tổ chức định dùng phần mềm AI theo dõi ánh mắt có độ nhạy 95% (bắt đúng 95% ca gian lận) và độ đặc hiệu 95% (báo nhầm 5% thí sinh trung thực), đồng thời đề xuất “tự động hủy kết quả ngay lập tức” mọi thí sinh bị phần mềm gắn cờ đỏ.",
    "question": "Hãy tính nhanh trên 10.000 thí sinh xem có bao nhiêu thí sinh vô tội bị gắn cờ nhầm so với số ca gian lận thật! Từ đó bạn đề xuất quy trình xử lý như thế nào?",
    "offlineQuestions": [
      "Trên 10.000 thí sinh: 100 ca gian lận thật → 95 cờ đúng; 9.900 thí sinh trung thực → 5% bị báo nhầm = 495 cờ oan! Trong 590 cờ đỏ, tới 83,9% là người vô tội — bạn có thấy cú sốc của Tỷ lệ Nền không?",
      "Xét Rủi ro Bất đối xứng: cái giá của việc hủy oan tương lai của 495 thí sinh trung thực so với việc phải tốn thêm nhân lực chấm lại video của 590 ca bị gắn cờ chênh lệch ra sao?",
      "Steelman: Phần mềm AI vẫn thu hẹp lượng video cần giám thị xem từ 10.000 xuống còn 590 (giảm 94% khối lượng) — vậy lỗi nằm ở bản thân công cụ AI hay ở chính sách “tự động hủy thi” bỏ qua bước con người xác minh?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Toán học Bayes (Tần suất tự nhiên)",
        "text": "95 dương tính thật vs 495 dương tính giả → xác suất thực sự gian lận khi bị gắn cờ chỉ là 95 / 590 ≈ 16,1%. Hủy thi tự động dựa trên xác suất 16% là sai lầm nghiêm trọng cả về toán học lẫn công bằng."
      },
      {
        "title": "Góc nhìn Vận hành thực tế (Steelman)",
        "text": "AI vẫn rất có giá trị ở vai trò *phễu sàng lọc bước 1*: thay vì giám thị phải xem 10.000 video (bất khả thi), giám thị chỉ cần rà soát kỹ 590 đoạn video có gắn cờ kèm quyền giải trình của thí sinh."
      },
      {
        "title": "Góc nhìn Tâm lý & Công bằng",
        "text": "Cần kiểm tra thêm xem camera ánh mắt có tỷ lệ báo nhầm cao hơn ở thí sinh đeo kính, phòng thiếu sáng hoặc thí sinh có đặc điểm thần kinh khác biệt (như ADHD) hay không."
      }
    ]
  },
  {
    "id": "sc7",
    "tag": "Thiên kiến Sống sót",
    "title": "Câu chuyện “Các tỷ phú công nghệ đều bỏ học đại học”",
    "relatedLessons": [
      "L6",
      "L3"
    ],
    "context": "Một diễn giả khởi nghiệp chia sẻ bài viết thu hút hàng trăm nghìn lượt thích: “Bill Gates, Steve Jobs, Mark Zuckerberg đều bỏ học đại học mà xây dựng đế chế tỷ đô. Bằng đại học chỉ làm chậm bước người có tư duy đột phá — hãy bỏ học sớm để khởi nghiệp!”",
    "question": "Lập luận này đang che khuất dữ liệu nền nào? Bạn sẽ kiểm chứng lại tuyên bố “bỏ học giúp dễ thành công hơn” bằng những con số nào?",
    "offlineQuestions": [
      "Trong thống kê thực tế, tỷ lệ tỷ phú công nghệ có bằng đại học/sau đại học chiếm bao nhiêu phần trăm so với nhóm bỏ học? Và xác suất thành công của 1 triệu người bỏ học khác là bao nhiêu?",
      "Những người được nêu tên bỏ học trong hoàn cảnh nào (đã đỗ Harvard/Reed, đã có sản phẩm/khách hàng và mạng lưới nguồn lực sẵn) so với mặt bằng chung sinh viên?",
      "Steelman: Phản biện nào của diễn giả về hạn chế của giáo dục đại học truyền thống có phần hợp lý mà ta có thể tiếp thu mà không cần rơi vào kết luận cực đoan “hãy bỏ học”?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Thống kê (Thiên kiến Sống sót & Tỷ lệ nền)",
        "text": "Chỉ nhặt 3 trường hợp ngoại lệ cực đoan nhất lịch sử mà bỏ qua hàng triệu người bỏ học thất bại là Thiên kiến Sống sót kinh điển. Số liệu thu nhập ở nhiều nước cho thấy thu nhập trung vị của người có bằng đại học nhìn chung cao hơn người không có bằng, và phần lớn người sáng lập startup công nghệ có bằng đại học. Câu hỏi bỏ học có giúp khởi nghiệp dễ hơn hay không chỉ trả lời được bằng cách so sánh trên toàn bộ nhóm, không thể suy từ vài trường hợp nổi tiếng."
      },
      {
        "title": "Góc nhìn Phê bình Giáo dục (Steelman)",
        "text": "Nhiều chương trình đại học thực sự cập nhật chậm so với công nghệ và nặng lý thuyết suông. Thông điệp hữu ích không phải “bỏ học”, mà là “đừng chờ tấm bằng mới bắt đầu tự học và làm dự án thực tế”."
      },
      {
        "title": "Góc nhìn Quản trị Rủi ro cá nhân",
        "text": "Quyết định bỏ học có rủi ro bất đối xứng rất khác nhau tùy nền tảng tài chính, mạng lưới và cơ hội cụ thể đã kiểm chứng (như đã có doanh thu thật) hay mới chỉ là ý tưởng trên giấy."
      }
    ]
  },
  {
    "id": "sc8",
    "tag": "Định luật Goodhart & KPI",
    "title": "Chỉ tiêu “Tỷ lệ học sinh giỏi đạt 95%” tại một địa phương",
    "relatedLessons": [
      "L8",
      "L6"
    ],
    "context": "Sau 3 năm đưa tỷ lệ học sinh giỏi làm tiêu chí thưởng – phạt thi đua chính cho giáo viên và nhà trường, báo cáo tổng kết cho thấy tỷ lệ học sinh đạt loại giỏi tăng vọt từ 45% lên 95%. Ban tổ chức công bố đây là “bước nhảy vọt lịch sử về chất lượng giáo dục”. Tuy nhiên, kết quả khảo sát độc lập kỹ năng đọc hiểu và giải quyết vấn đề của học sinh lại đi ngang.",
    "question": "Vì sao hai thước đo (điểm thi đua nội bộ và khảo sát độc lập) lại mâu thuẫn gay gắt như vậy? Cơ chế nào đã làm biến dạng con số 95%?",
    "offlineQuestions": [
      "Khi tỷ lệ học sinh giỏi bị biến từ “thước đo tham khảo” thành “mục tiêu thưởng phạt trực tiếp” (Định luật Goodhart), áp lực động cơ đẩy giáo viên và nhà trường về phía hành vi nào?",
      "Làm thế nào phân biệt sự tiến bộ thực chất trong năng lực học sinh với hiện tượng “lạm phát điểm số” (grade inflation)?",
      "Steelman: Nhà quản lý cần số liệu định lượng để giám sát hàng trăm trường học — vậy nên thiết kế bộ thước đo như thế nào để hạn chế bị thao túng?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Định luật Goodhart",
        "text": "Khi con số đại diện (tỷ lệ loại giỏi) trở thành mục tiêu áp lực, hệ thống tự tối ưu hóa cách chấm điểm thay vì tối ưu hóa năng lực thật. Số 95% mất hoàn toàn giá trị phân loại."
      },
      {
        "title": "Góc nhìn Quản trị Hệ thống (Steelman)",
        "text": "Không đo lường thì khó quản lý quy mô lớn. Giải pháp không phải bỏ đo lường mà là tách khâu đánh giá độc lập (đề chuẩn hóa ngẫu nhiên, không gắn thưởng phạt trực tiếp vào điểm nội bộ) và theo dõi bộ chỉ số cân bằng."
      },
      {
        "title": "Góc nhìn Đạo đức Nghề nghiệp",
        "text": "Thay vì quy hết lỗi đạo đức cho từng giáo viên, cần soi thiết kế động cơ của hệ thống đã đặt người làm nghề vào tình thế “trung thực thì bị phạt”."
      }
    ]
  },
  {
    "id": "sc9",
    "tag": "Chi phí chìm & Quyết định",
    "title": "Dự án phần mềm đã đốt 2 tỷ và trễ hẹn 1 năm",
    "relatedLessons": [
      "L10",
      "L3"
    ],
    "context": "Công ty bạn đã chi 2 tỷ đồng và 12 tháng phát triển một hệ thống nội bộ nhưng sản phẩm vẫn đầy lỗi. Hiện có một phần mềm thị trường sẵn có đáp ứng 90% nhu cầu với chi phí thuê chỉ 250 triệu/năm. Trong cuộc họp, quản lý dự án phản đối chuyển đổi: “Chúng ta đã bỏ 2 tỷ và bao nhiêu đêm thức trắng vào nó rồi, giờ bỏ thì phí sạch 2 tỷ sao? Chỉ cần rót thêm 1 tỷ và 6 tháng nữa là xong!”",
    "question": "Lý lẽ “đã bỏ 2 tỷ rồi nên không thể dừng” sai ở điểm nào về mặt ra quyết định? Bạn sẽ phân tích hai phương án từ mốc thời điểm hiện tại như thế nào?",
    "offlineQuestions": [
      "2 tỷ đã chi có quay lại túi công ty nếu bạn rót thêm 1 tỷ nữa không? Hay quyết định hôm nay chỉ nên so sánh: (Phương án A: chi thêm 1 tỷ + rủi ro trễ tiếp) vs (Phương án B: chi 250 triệu/năm dùng ngay)?",
      "Với tiền sử ước lượng trễ 12 tháng (Tỷ lệ Nền nội bộ), xác suất câu “chỉ cần thêm 6 tháng nữa” thực sự đúng hạn là bao nhiêu?",
      "Steelman: Có trường hợp nào việc tiếp tục phát triển phần mềm nội bộ vẫn hợp lý (ví dụ yêu cầu bảo mật đặc thù hoặc tính năng lõi tạo lợi thế cạnh tranh mà phần mềm thuê ngoài không có) không?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Kinh tế Quyết định (Chống Chi phí chìm)",
        "text": "2 tỷ đã chi là chi phí chìm không thể thu hồi dù chọn phương án nào. Quyết định duy nhất hợp lý là so sánh chi phí – lợi ích – rủi ro biên tính TỪ HÔM NAY trở đi."
      },
      {
        "title": "Góc nhìn Chiến lược Dài hạn (Steelman)",
        "text": "Nếu 10% tính năng mà phần mềm thuê ngoài không có chính là lợi thế cạnh tranh sống còn hoặc ràng buộc pháp lý/bảo mật dữ liệu bắt buộc, thì việc xây tiếp (sau khi kiểm toán lại kỹ thuật và đặt ngưỡng cắt lỗ rõ ràng) mới đáng cân nhắc."
      },
      {
        "title": "Góc nhìn Tâm lý Tổ chức",
        "text": "Con người bám vào dự án hỏng thường vì sợ thừa nhận sai lầm trước tập thể. Cần tách việc đánh giá hiệu quả dự án khỏi việc trừng phạt cá nhân để mọi người dám cắt lỗ sớm."
      }
    ]
  },
  {
    "id": "sc10",
    "tag": "Lưỡng nan giả & Lập luận",
    "title": "Tranh luận “Hoặc cấm tuyệt đối AI trong trường học, hoặc học sinh mất sạch tư duy”",
    "relatedLessons": [
      "L7",
      "L8"
    ],
    "context": "Trong cuộc họp phụ huynh và giáo viên về việc học sinh dùng AI làm bài tập về nhà, một ý kiến nhận được nhiều tràng pháo tay: “Chúng ta chỉ có hai con đường: hoặc cấm triệt để mọi công cụ AI trong trường học, hoặc chấp nhận đào tạo ra một thế hệ lười biếng, mất sạch năng lực tự tư duy. Ai phản đối lệnh cấm tức là cổ súy cho sự lười biếng!”",
    "question": "Cấu trúc lập luận trên mắc những lỗi logic nào? Nếu bạn phát biểu tiếp theo theo tinh thần Quy tắc Rapoport, bạn sẽ tái cấu trúc cuộc thảo luận ra sao?",
    "offlineQuestions": [
      "Tuyên bố “chỉ có hai con đường: cấm triệt để hoặc mất sạch tư duy” đã che khuất bao nhiêu phương án trung gian (ví dụ: thi vấn đáp/viết tay tại lớp, dạy dùng AI làm đối tác phản biện, minh bạch nhật ký quá trình làm bài)?",
      "Câu cuối “Ai phản đối lệnh cấm tức là cổ súy cho sự lười biếng” kết hợp lỗi Lưỡng nan giả với lỗi gì (Straw Man / chụp mũ động cơ)?",
      "Steelman: Nỗi lo cốt lõi nào của người đề xuất lệnh cấm là hoàn toàn có căn cứ khoa học (về Hiệu ứng Tự tạo và nguy cơ teo cơ tư duy khi giao phó hoàn toàn cho AI)?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Giải phẫu Lập luận (Lưỡng nan giả & Straw Man)",
        "text": "Đặt hai thái cực loại trừ nhau làm giết chết mọi giải pháp thiết kế sư phạm thông minh. Thực tế, cấm tuyệt đối ở nhà gần như bất khả thi về mặt kiểm soát, còn thả nổi hoàn toàn lại đúng là gây hại cho việc tự rèn luyện."
      },
      {
        "title": "Góc nhìn Bảo vệ Nỗi lo Cốt lõi (Steelman)",
        "text": "Lo ngại học sinh giao bài cho AI làm hộ dẫn đến mất năng lực tự truy xuất (Active Recall) và tự diễn giải là hoàn toàn có cơ sở khoa học nhận thức. Cần giữ nguyên mục tiêu “bảo vệ năng lực tự tư duy” nhưng đổi phương tiện thực hiện."
      },
      {
        "title": "Góc nhìn Thiết kế Phổ Giải pháp",
        "text": "Phân vùng rõ: (1) Giai đoạn xây nền & đánh giá cốt lõi → làm trực tiếp không AI (viết tay, vấn đáp, giải thích lại bằng lời mình); (2) Giai đoạn mở rộng → cho phép dùng AI nhưng bắt buộc nộp kèm nhật ký phản biện và kiểm chứng lỗi của AI."
      }
    ]
  },
  {
    "id": "sc11",
    "tag": "Ảo giác Miễn nhiễm & Tê liệt Phân tích",
    "title": "Người học tư duy phản biện rơi vào bẫy dán nhãn đồng nghiệp và trì hoãn dự án",
    "relatedLessons": [
      "L11",
      "L9",
      "L10"
    ],
    "context": "Sau khi đọc nhiều sách về thiên kiến nhận thức và ra quyết định, Nam thường xuyên chỉ ra lỗi tư duy của đồng nghiệp trong các cuộc họp (“mọi người đang mắc thiên kiến lạc quan và ngụy biện chi phí chìm”). Ngược lại, khi nhóm giao cho Nam đề xuất thử nghiệm một tính năng mới tốn 2 tuần công, Nam trì hoãn 2 tháng vì “chưa đủ dữ liệu để tính xác suất thành công chắc chắn”.",
    "question": "Nam đang vướng đồng thời hai cái bẫy nào của việc áp dụng tư duy phản biện? Nếu bạn là Nam, bạn sẽ điều chỉnh cách thảo luận và cách ra quyết định ra sao?",
    "offlineQuestions": [
      "Khi Nam dán nhãn thiên kiến cho đồng nghiệp, liệu Nam có đang rơi vào Điểm mù Thiên kiến (Bias Blind Spot) — tin rằng mình khách quan còn người khác mới bị chi phối bởi cảm xúc?",
      "Tính năng thử nghiệm tốn 2 tuần là quyết định 1 chiều (khó đảo ngược) hay quyết định 2 chiều (có thể thử sai với chi phí thấp)? Việc trì hoãn 2 tháng có đang tốn kém hơn chính rủi ro của bản thử nghiệm không?",
      "Nếu chuyển từ chế độ “phòng thủ sai lầm” sang nhịp “Tổng hợp – Thử nghiệm nhỏ – Cập nhật Bayes”, Nam có thể đề xuất một phép thử an toàn trong 1 tuần như thế nào?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Tự soi Ảo giác Miễn nhiễm (Bias Blind Spot)",
        "text": "Gọi tên thiên kiến trước mặt người khác hiếm khi giúp họ tư duy tốt hơn mà thường kích hoạt cơ chế phòng vệ cái tôi. Thay vì dán nhãn, hãy biến nó thành câu hỏi chung về bằng chứng: “Nếu 3 tháng nữa kế hoạch này gặp trục trặc, điểm nào dễ gãy nhất?”"
      },
      {
        "title": "Góc nhìn Chống Tê liệt Phân tích",
        "text": "Công cụ phân tích sâu sinh ra để bảo vệ trước rủi ro lớn, không phải để đóng băng các thử nghiệm nhỏ. Khi chi phí trì hoãn 2 tháng lớn hơn chi phí chạy thử 2 tuần, hành động thận trọng nhất lại chính là thử nghiệm nhỏ có ngưỡng dừng rõ ràng."
      },
      {
        "title": "Góc nhìn Tổng hợp & Kiến tạo (Abduction)",
        "text": "Phản biện giỏi phải đi kèm năng lực đề xuất phương án thay thế khả thi: giữ lại phần giá trị trong ý tưởng của nhóm, giới hạn phạm vi thử nghiệm, đặt 2 chỉ số đo lường rõ ràng rồi để dữ liệu thực tế trả lời."
      }
    ]
  }  ,
  {
    "id": "sc12",
    "tag": "Ngộ nhận Giáo dục (VARK)",
    "title": "Khóa học cam kết tăng tốc học tập bằng cách phân loại “phong cách học VARK”",
    "relatedLessons": [
      "L5",
      "L6"
    ],
    "context": "Một trung tâm ngoại ngữ và kỹ năng bán gói học 18 triệu đồng với điểm nhấn: “Bài trắc nghiệm khoa học xác định con bạn thuộc nhóm Thị giác, Thính giác hay Vận động (VARK), sau đó chỉ dạy đúng kênh não bộ ưu trội để tăng gấp đôi tốc độ tiếp thu.” Phụ huynh thấy bài trắc nghiệm mô tả con mình rất đúng nên muốn đăng ký ngay.",
    "question": "Bạn sẽ đặt những câu hỏi phản biện và kiểm chứng thực nghiệm nào trước khi quyết định đăng ký khóa học này?",
    "offlineQuestions": [
      "Việc học sinh cảm thấy “mô tả đúng sở thích của mình” có đủ chứng minh rằng chỉ dạy theo kênh đó sẽ giúp nhớ lâu hơn không?",
      "Theo tổng quan thực nghiệm có nhóm đối chứng (Pashler et al., 2008), yếu tố nào mới thực sự quyết định hiệu quả học tập: phong cách tự nhận hay bản chất môn học kết hợp Truy xuất Chủ động?",
      "Nếu đứng trên góc nhìn công bằng (Steelman), trung tâm có thể đang làm đúng điều gì về mặt tạo hứng thú, và họ đang thổi phồng điều gì về mặt khoa học nhận thức?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Khoa học Nhận thức (Chống Neuromyth)",
        "text": "Học thuyết “khớp phong cách học” (Meshing Hypothesis) chưa có bằng chứng đối chứng đáng tin cậy. Dạy hình học cần trực quan và học ngoại ngữ cần nghe–nói cho MỌI học sinh, bất kể họ tự nhận thuộc nhóm nào."
      },
      {
        "title": "Góc nhìn Steelman (Tách phần có ích khỏi phần thổi phồng)",
        "text": "Việc trung tâm đa dạng hóa hoạt động (hình ảnh, âm thanh, thực hành) có thể giúp học sinh đỡ chán và tăng thời gian tập trung. Tuy nhiên, lợi ích đến từ mã hóa đa phương thức và tương tác tích cực, không phải từ việc đóng khung học sinh vào 1 nhãn VARK cố định."
      },
      {
        "title": "Góc nhìn Thực dụng trước khi chi tiền",
        "text": "Thay vì trả tiền cho nhãn trắc nghiệm, hãy hỏi trung tâm: chương trình có áp dụng Truy xuất Chủ động (Active Recall), Lặp lại Ngắt quãng và phản hồi sửa lỗi cá nhân hóa hay không?"
      }
    ]
  },
  {
    "id": "sc13",
    "tag": "Di sản & Nguyên tắc Khoan dung",
    "title": "Bài đăng mạng xã hội cắt một câu cổ điển khỏi bối cảnh để bác bỏ cả truyền thống",
    "relatedLessons": [
      "L4",
      "L7",
      "L9"
    ],
    "context": "Một bài viết lan truyền mạnh trích duy nhất một câu cổ điển bị dịch gắt (“Dân khả sử do chi, bất khả sử tri chi” hoặc câu về phân tầng xã hội trong cổ thư) rồi kết luận: “Toàn bộ di sản tư tưởng cổ điển chỉ là công cụ ngu dân, thời nay cần vứt bỏ sạch sẽ không cần đọc.” Dưới phần bình luận, hai phe chỉ trích nhau gay gắt.",
    "question": "Làm thế nào để áp dụng Phân tầng Lịch sử và Nguyên tắc Khoan dung (Principle of Charity) nhằm đánh giá công bằng cả điểm giới hạn lịch sử lẫn giá trị còn lại của văn bản?",
    "offlineQuestions": [
      "Câu trích dẫn đó nằm ở ngữ cảnh nào, có những cách dịch và cách chú giải học thuật nào khác nhau trong lịch sử không?",
      "Việc chỉ trích chính đáng một giới hạn lịch sử (như đẳng cấp hay phụ quyền) có tất yếu suy ra rằng mọi khái niệm khác trong cả truyền thống đó đều vô giá trị không?",
      "Làm sao tránh cả hai cực đoan: sùng cổ bao biện cho mọi khiếm khuyết lẫn phủ nhận sạch trơn bằng cách dựng hình nộm (Straw Man)?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Phân tầng & Kiểm chứng Văn bản",
        "text": "Một văn bản cổ thường có nhiều tầng diễn giải qua các thế kỷ (ví dụ tầng Tiên Tần khác tầng thể chế hóa thời Hán–Tống). Kiểm tra nguyên văn và các bản dịch học thuật uy tín là bước tối thiểu trước khi kết luận."
      },
      {
        "title": "Góc nhìn Nguyên tắc Khoan dung (Principle of Charity)",
        "text": "Trước khi bác bỏ một trường phái, hãy trình bày phiên bản mạch lạc nhất của nó. Sau đó tách bạch rạch ròi: phần nào là đóng góp còn giá trị cho đạo đức/tư duy, phần nào là giới hạn lịch sử cần phê phán thẳng thắn."
      },
      {
        "title": "Góc nhìn Chống Hai Cực đoan (II-B)",
        "text": "Cả lời ca ngợi mù quáng lẫn lời kết án trọn gói đều lười biếng về mặt trí tuệ. Độc lập tư duy nghĩa là dám giữ lại cái đúng dù nó cũ, và dám bác bỏ cái sai dù nó mang danh kinh điển."
      }
    ]
  },
  {
    "id": "sc14",
    "tag": "p-hacking & Thử nghiệm A/B",
    "title": "Thử nghiệm A/B trên 40 người dùng thấy 1/12 chỉ số đạt p = 0,04",
    "relatedLessons": [
      "L6",
      "L10"
    ],
    "context": "Nhóm sản phẩm thay đổi màu nút mua hàng và chạy thử nghiệm A/B trên 40 người dùng trong 3 ngày. Ban đầu tỷ lệ mua hàng không đổi, nên nhóm tiếp tục chia nhỏ theo 12 chỉ số phụ (thời gian rê chuột, lượt bấm buổi tối, nhóm dùng Android...) và phát hiện nhóm người dùng buổi tối có p = 0,04. Nhóm đề xuất báo cáo “thành công có ý nghĩa thống kê” và triển khai toàn hệ thống.",
    "question": "Vì sao con số p = 0,04 trong kịch bản này rất dễ là dương tính giả (p-hacking), và nhóm cần làm gì để kiểm chứng nghiêm túc?",
    "offlineQuestions": [
      "Nếu bạn thử 12 phép kiểm định độc lập ở ngưỡng p < 0,05 trên dữ liệu hoàn toàn ngẫu nhiên, xác suất xuất hiện ít nhất 1 kết quả “đẹp” chỉ do may rủi là khoảng bao nhiêu (~46%)?",
      "Vì sao việc không đăng ký trước 1 chỉ số mục tiêu chính (Pre-registration) và cỡ mẫu nhỏ (N = 40) lại làm suy giảm mạnh độ tin cậy của kết quả?",
      "Với chi phí đổi màu nút không quá lớn, nhóm nên thiết kế lại một phép thử lặp lại có đăng ký trước như thế nào thay vì ăn mừng sớm?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Thống kê (Vấn đề Đa kiểm định & p-hacking)",
        "text": "Với 12 phép thử độc lập ở mức α = 0,05, xác suất báo động giả ít nhất 1 lần là 1 − 0,95^12 ≈ 46%. Tìm chỉ số sau khi đã nhìn dữ liệu biến phép kiểm định giả thuyết thành việc tự tìm mẫu ngẫu nhiên."
      },
      {
        "title": "Góc nhìn Bayes & Ioannidis (2005)",
        "text": "Khi tỷ lệ nền của các thay đổi thực sự hiệu quả thấp (ví dụ 5–10%) và cỡ mẫu nhỏ làm giảm độ mạnh thống kê (power), một kết quả p < 0,05 đơn lẻ vẫn có xác suất cao là dương tính giả."
      },
      {
        "title": "Góc nhìn Hành động Khoa học Mở",
        "text": "Hãy coi phát hiện ở nhóm buổi tối là một giả thuyết thăm dò (hypothesis-generating), đăng ký trước đúng 1 chỉ số đó, tính đủ cỡ mẫu cần thiết rồi chạy lại thử nghiệm A/B độc lập để xác nhận."
      }
    ]
  },
  {
    "id": "sc15",
    "tag": "Nhân quả & Hồi quy về trung bình",
    "title": "Tăng cường tuần tra ở 5 khu “nóng” và số vụ trộm giảm 25%",
    "relatedLessons": [
      "L12",
      "L6"
    ],
    "context": "Sau một tháng có số vụ trộm cao nhất, 5 khu phố được tăng tuần tra. Tháng sau, tổng số vụ trộm ở 5 khu này giảm 25% và chính quyền tuyên bố chính sách thành công. Không có khu đối chứng nào được theo dõi (tình huống giả định).",
    "question": "Bằng chứng này ủng hộ kết luận “tuần tra giúp giảm trộm” đến mức nào? Cần thêm dữ kiện và thiết kế nào trước khi mở rộng chính sách?",
    "offlineQuestions": [
      "Vì sao các khu được chọn vì đang ở mức cao nhất lại dễ tự giảm ở tháng sau ngay cả khi không có can thiệp?",
      "Một nhóm khu đối chứng tương tự (hoặc phân ngẫu nhiên khu nào được tăng tuần tra) sẽ giúp trả lời câu hỏi phản thực nào?",
      "Có hiệu ứng dịch chuyển nào (tội phạm chuyển sang khu lân cận) khiến con số giảm ở 5 khu này không phản ánh tác động toàn thành phố không?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Thống kê (Hồi quy về trung bình)",
        "text": "Khi chọn theo giá trị cực đoan, một phần mức cao là may rủi nên kỳ sau tự giảm. Xu hướng nhiều tháng trước đó cho biết mức giảm 25% có vượt biến động thông thường không."
      },
      {
        "title": "Góc nhìn Thiết kế Nghiên cứu",
        "text": "Cần nhóm đối chứng phản thực: các khu có điều kiện tương tự nhưng không tăng tuần tra, hoặc tốt hơn là phân bổ ngẫu nhiên và so sánh khác biệt trong khác biệt."
      },
      {
        "title": "Góc nhìn Chính sách",
        "text": "Tuần tra có thể thực sự có tác dụng; kết luận cân xứng là dữ liệu hiện tại gợi ý nhưng chưa tách được tác dụng khỏi hồi quy về trung bình, và nên thử nghiệm có đối chứng ở quy mô nhỏ trước khi mở rộng."
      }
    ]
  },
  {
    "id": "sc16",
    "tag": "Khác biệt trong Khác biệt",
    "title": "Thành phố A tăng lương tối thiểu, thành phố lân cận B thì không",
    "relatedLessons": [
      "L12",
      "L8"
    ],
    "context": "Thành phố A tăng lương tối thiểu và chỉ số việc làm ngành bán lẻ tăng từ 100 lên 103. Ở thành phố lân cận B (không tăng lương), cùng chỉ số tăng từ 100 lên 104. Một nhà bình luận nói “lương tối thiểu không làm mất việc vì việc làm ở A vẫn tăng”. Con số là giả định minh họa.",
    "question": "So sánh “trước–sau” riêng ở A có đủ để kết luận về tác động của chính sách không? Khác biệt trong khác biệt cho kết quả thế nào và dựa trên giả định nào?",
    "offlineQuestions": [
      "Khác biệt trong khác biệt ở đây bằng bao nhiêu (A tăng 3, B tăng 4), và nó gợi ý điều gì về tác động của chính sách so với việc chỉ nhìn A?",
      "Giả định xu hướng song song (nếu không có chính sách thì A và B có cùng đà tăng) có thể được củng cố bằng dữ liệu nào ở các tháng trước đó?",
      "Những sự kiện nào khác chỉ xảy ra ở A trong cùng thời gian (mở khu thương mại, đổi dân cư) có thể làm méo kết luận?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Phương pháp",
        "text": "Trước–sau chỉ ở A trộn lẫn tác động chính sách với xu hướng chung của khu vực. So với B, mức chênh −1 điểm là rất nhỏ và chưa chắc vượt khỏi nhiễu; cần khoảng tin cậy và nhiều thời điểm."
      },
      {
        "title": "Góc nhìn Giả định",
        "text": "Kết luận chỉ đúng nếu A và B có xu hướng song song trước chính sách. Nếu A vốn tăng chậm hơn hoặc nhanh hơn B, khác biệt trong khác biệt sẽ sai lệch."
      },
      {
        "title": "Góc nhìn Tranh luận Học thuật",
        "text": "Những nghiên cứu lương tối thiểu thực có (như Card & Krueger, 1994) vẫn còn tranh luận; một phép so sánh minh họa đơn lẻ không thay cho tổng hợp bằng chứng từ nhiều nghiên cứu."
      }
    ]
  },
  {
    "id": "sc17",
    "tag": "Biểu đồ Méo & Đọc Số liệu",
    "title": "Tỷ lệ hài lòng “tăng gấp ba” trên biểu đồ cột",
    "relatedLessons": [
      "L13",
      "L8"
    ],
    "context": "Báo cáo chăm sóc khách hàng có biểu đồ cột: tỷ lệ hài lòng 96% năm trước và 98% năm nay, nhưng trục tung chỉ chạy từ 95% đến 100% nên cột năm nay cao gấp 3 lần. Tiêu đề: “Mức độ hài lòng tăng vọt!”. Báo cáo không nêu có bao nhiêu khách trả lời khảo sát (tình huống giả định).",
    "question": "Biểu đồ này có trung thực không? Cần hỏi thêm những gì để biết mức tăng 2 điểm phần trăm có thật sự đáng kể?",
    "offlineQuestions": [
      "Vì sao cột năm nay cao gấp 3 lần trên biểu đồ nhưng giá trị thật chỉ chênh khoảng 2%?",
      "Cần biết cỡ mẫu và khoảng tin cậy của hai con số để xác định chênh lệch 2 điểm phần trăm có vượt qua biến động ngẫu nhiên hay không?",
      "Ai là người trả lời khảo sát (tự nguyện, chọn lọc, bỏ cuộc)? Điều đó có làm tỷ lệ hài lòng bị thổi phồng không?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Trình bày Dữ liệu",
        "text": "Với biểu đồ cột, độ dài mã hóa giá trị nên cắt trục làm méo cảm nhận (hệ số nói dối cao). Trình bày trung thực: trục từ 0, hoặc dùng biểu đồ đường có ghi chú rõ ràng."
      },
      {
        "title": "Góc nhìn Thống kê",
        "text": "Cần cỡ mẫu và khoảng tin cậy; với mẫu nhỏ, chênh lệch 2 điểm phần trăm có thể nằm trong nhiễu ngẫu nhiên."
      },
      {
        "title": "Góc nhìn Chọn mẫu",
        "text": "Khảo sát tự nguyện thường lệch về người rất hài lòng hoặc rất không hài lòng; cần biết tỷ lệ phản hồi và cách chọn người trả lời."
      }
    ]
  },
  {
    "id": "sc18",
    "tag": "Ngụy biện Sinh thái",
    "title": "Trường nhiều học sinh ăn sáng có điểm cao hơn — vậy ăn sáng làm điểm cao hơn?",
    "relatedLessons": [
      "L13",
      "L12",
      "L6"
    ],
    "context": "Dữ liệu 20 trường cho thấy trường có tỷ lệ học sinh ăn sáng cao hơn có điểm trung bình cao hơn. Một bài báo kết luận: “Mỗi học sinh ăn sáng sẽ học tốt hơn, nên nhà trường cần phát bữa sáng cho tất cả” (tình huống giả định).",
    "question": "Từ dữ liệu cấp trường, kết luận nào về từng học sinh là chưa được phép? Cần thêm dữ liệu hoặc thiết kế nào để có thể nói về tác động của việc ăn sáng?",
    "offlineQuestions": [
      "Tương quan giữa các trường có đảm bảo rằng với mỗi học sinh việc ăn sáng làm điểm cao hơn không? Vì sao?",
      "Những yếu tố cấp trường nào (điều kiện kinh tế khu vực, nguồn lực, giáo viên) có thể làm cả tỷ lệ ăn sáng và điểm số cùng cao?",
      "Một thiết kế (ví dụ thử nghiệm ngẫu nhiên phát bữa sáng cho một số lớp) sẽ trả lời câu hỏi phản thực nào mà dữ liệu hiện có không trả lời được?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Thống kê (Ngụy biện Sinh thái)",
        "text": "Tương quan giữa các đơn vị tổng hợp (trường) có thể khác hoặc ngược với tương quan ở cấp cá nhân; cần dữ liệu từng học sinh để nói về cá nhân."
      },
      {
        "title": "Góc nhìn Nhân quả",
        "text": "Yếu tố gây nhiễu cấp trường như điều kiện kinh tế có thể làm cả hai biến cùng cao; muốn kết luận nhân quả cần thiết kế thực nghiệm hoặc phân tích có kiểm soát (xem L12)."
      },
      {
        "title": "Góc nhìn Chính sách",
        "text": "Phát bữa sáng có thể có lợi ích khác (dinh dưỡng, công bằng) độc lập với điểm số; nhưng căn cứ dữ liệu cấp trường thì chưa đủ để hứa hẹn một mức tăng điểm."
      }
    ]
  },
  {
    "id": "sc19",
    "tag": "Tranh luận Thiện chí & Bất đồng",
    "title": "Cuộc họp chiến lược: “Ai cũng biết hướng cũ đã lỗi thời”",
    "relatedLessons": [
      "L14",
      "L7"
    ],
    "context": "Minh nói: “Ai cũng biết hướng cũ đã lỗi thời, chỉ người không theo kịp mới giữ nó.” Lan đáp: “Anh chỉ muốn tạo dấu ấn cá nhân.” Cả hai kết thúc cuộc họp mà không ai nhắc đến dữ liệu khách hàng hay tiêu chí quyết định (tình huống giả định).",
    "question": "Những chỗ nào trong cuộc trao đổi vi phạm tinh thần tranh luận thiện chí? Hãy đề xuất cách tái cấu trúc cuộc họp để hai bên hiểu và kiểm chứng được bất đồng.",
    "offlineQuestions": [
      "Câu của Minh và câu của Lan mỗi câu thuộc kiểu sai lầm nào (viện dẫn số đông, công kích động cơ), và vì sao chúng không giúp giải quyết bất đồng?",
      "Hai bên nên thống nhất tiêu chí nào để quyết định (chỉ số, thời hạn, ngưỡng) trước khi tranh luận tiếp?",
      "Mỗi bên cần nêu điều gì sẽ khiến mình đổi ý, và có thể thiết kế thử nghiệm nhỏ nào để kiểm chứng?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Lập luận (Quy tắc Thảo luận phê phán)",
        "text": "Câu của Minh dùng áp lực số đông; câu của Lan quy kết động cơ. Cả hai vi phạm quy tắc liên quan và quy tắc tự do, thay vì xét nội dung đề xuất."
      },
      {
        "title": "Góc nhìn Thực hành (Tiêu chí Đổi ý)",
        "text": "Cả hai nêu tiêu chí đổi ý và thống nhất cách đo, ví dụ thử nghiệm hai tuần trên nhóm nhỏ với một chỉ số định trước, để dữ liệu quyết định thay vì danh dự."
      },
      {
        "title": "Góc nhìn Quan hệ",
        "text": "Việc gán động cơ làm đối phương phòng thủ nên khó tiếp thu; tách người khỏi lập luận giúp giữ quan hệ làm việc lâu dài."
      }
    ]
  },
  {
    "id": "sc20",
    "tag": "Sửa sai Thông tin & Quan hệ",
    "title": "Thông tin sai về sức khỏe trong nhóm chat gia đình",
    "relatedLessons": [
      "L14",
      "L8"
    ],
    "context": "Một người thân gửi vào nhóm chat gia đình một mẹo chữa bệnh không được y văn ủng hộ. Một thành viên đáp “Ai tin cái này là ngốc”, người gửi phản ứng gay gắt và nhóm chia hai phe (tình huống giả định).",
    "question": "Bạn sẽ phản hồi thế nào để vừa sửa thông tin sai vừa giữ được quan hệ? Đâu là dấu hiệu nên dừng lại?",
    "offlineQuestions": [
      "Cách nói nào làm người kia mất thể diện, và vì sao điều đó làm việc tiếp thu thông tin đúng khó hơn?",
      "Bạn sẽ dẫn nguồn nào dễ kiểm tra, và nêu giải thích thay thế nào cho điều khiến họ tin mẹo ấy?",
      "Khi nào việc tiếp tục nhắn thêm là vô ích, và bạn sẽ để lại cánh cửa mở như thế nào?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Bằng chứng (Sửa sai)",
        "text": "Nghiên cứu lớn gần đây (Wood & Porter, 2019) cho thấy phản tác dụng không phổ biến như từng lo; vẫn nên sửa sai nhưng với kỳ vọng khiêm tốn về tác động đến thái độ."
      },
      {
        "title": "Góc nhìn Quan hệ",
        "text": "Gói thông tin đúng trong cách nói tôn trọng, nêu phần hợp lý trong mối quan tâm của họ (muốn khỏe hơn) và tránh dán nhãn người."
      },
      {
        "title": "Góc nhìn Đạo đức",
        "text": "Tôn trọng quyền tự quyết của người thân, đồng thời có trách nhiệm không để thông tin có thể gây hại lan rộng không có phản hồi nào; có thể gửi nguồn một lần và giữ cánh cửa mở."
      }
    ]
  },
  {
    "id": "sc21",
    "tag": "Ngụy biện Công tố viên & Bayes",
    "title": "Chứng cứ DNA “trùng khớp 1 trên 1 triệu” trong một thành phố 5 triệu dân",
    "relatedLessons": [
      "L10",
      "L13"
    ],
    "context": "Cảnh sát tìm thấy một mẫu DNA ở hiện trường và đối chiếu với cơ sở dữ liệu chung. Một người trùng khớp. Chuyên gia nói: “Xác suất một người ngẫu nhiên trùng khớp mẫu này chỉ là 1 trên 1 triệu.” Công tố viên kết luận: “Vậy xác suất bị cáo vô tội chỉ là 1 trên 1 triệu.” Trong thành phố có khoảng 5 triệu người trưởng thành và chưa có bằng chứng nào khác nối bị cáo với vụ án (tình huống giả định, đơn giản hóa).",
    "question": "Kết luận của công tố viên mắc lỗi gì? Nếu chỉ có chứng cứ DNA này, xác suất bị cáo là nguồn mẫu khoảng bao nhiêu và vì sao?",
    "offlineQuestions": [
      "Hai xác suất P(trùng khớp | vô tội) và P(vô tội | trùng khớp) khác nhau thế nào, và con số 1 trên 1 triệu là xác suất nào?",
      "Trong 5 triệu người, ta kỳ vọng còn khoảng bao nhiêu người khác cũng trùng khớp ngẫu nhiên? Từ đó xác suất bị cáo là nguồn mẫu khoảng bao nhiêu nếu mọi người ban đầu đều có khả năng ngang nhau?",
      "Bằng chứng khác (động cơ, vị trí, dấu vết khác) sẽ làm thay đổi tỷ lệ nền như thế nào, và vì sao bên bào chữa cũng không được coi chứng cứ này là vô giá trị?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Tần suất tự nhiên",
        "text": "Trong 5 triệu người, ngoài người thật sự để lại mẫu còn kỳ vọng khoảng 5 người khác trùng khớp ngẫu nhiên (5.000.000 × 1/1.000.000). Nếu chỉ dựa vào chứng cứ này, xác suất bị cáo là nguồn khoảng 1 trên 6, tức gần 17%, chứ không phải gần 100%."
      },
      {
        "title": "Góc nhìn Công bằng (Bên bào chữa)",
        "text": "Chứng cứ vẫn rất có giá trị vì nó thu hẹp từ 5 triệu người xuống còn khoảng 6; điều sai là coi 1 trên 1 triệu là xác suất vô tội. Bên bào chữa cũng mắc lỗi nếu nói “còn 5 người khác nên chứng cứ vô nghĩa”."
      },
      {
        "title": "Góc nhìn Thực tiễn (Cách trình bày)",
        "text": "Nên trình bày bằng số người cụ thể thay vì xác suất có điều kiện, và gắn với tỷ lệ nền cùng các bằng chứng độc lập khác. Giả định “mọi người ban đầu ngang nhau” là đơn giản hóa cần được nêu rõ."
      }
    ]
  },
  {
    "id": "sc22",
    "tag": "Ngụy biện Lập kế hoạch & Góc nhìn Bên ngoài",
    "title": "Nhóm ước lượng “3 tháng” cho một dự án mà 5 dự án tương tự trước đó mất 5–9 tháng",
    "relatedLessons": [
      "L10",
      "L11"
    ],
    "context": "Nhóm phần mềm lập kế hoạch chi tiết và tin rằng dự án mới sẽ xong trong 3 tháng. Năm dự án tương tự trước đây của chính công ty mất lần lượt 5, 6, 8, 7 và 9 tháng. Trưởng nhóm nói: “Lần này mình đã rút kinh nghiệm và kế hoạch rất kỹ, nên khác trước.” (số liệu giả định)",
    "question": "Ước lượng 3 tháng đang dựa trên góc nhìn nào và góc nhìn bên ngoài cho ra con số nào? Bạn sẽ điều chỉnh kế hoạch và kỳ vọng ra sao?",
    "offlineQuestions": [
      "Trung bình của 5 dự án tương tự là bao nhiêu tháng, khoảng dao động thế nào, và 3 tháng nằm ở đâu so với phân bố đó?",
      "“Lần này khác” cần bằng chứng cụ thể nào (thay đổi quy trình đã được đo lường, đội ngũ, phạm vi) để điều chỉnh khỏi lớp tham chiếu?",
      "Một buổi tiền tử thi (giả định dự án đã trễ nửa năm) sẽ giúp tìm ra những rủi ro nào bị kế hoạch chi tiết che mất?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Bên ngoài (Lớp tham chiếu)",
        "text": "Trung bình 5 dự án là 7 tháng (từ 5 đến 9). Ước lượng 3 tháng thấp hơn cả dự án nhanh nhất trong quá khứ nên cần bằng chứng mạnh để biện minh. Điểm khởi đầu hợp lý là khoảng 7 tháng với dao động 5–9."
      },
      {
        "title": "Góc nhìn Điều chỉnh có căn cứ",
        "text": "Có thể điều chỉnh lên hoặc xuống nếu có thay đổi thực sự, đã đo được (quy trình, công cụ, đội ngũ). Lời hứa “lần này khác” không có số liệu không đủ để bỏ qua dữ liệu lịch sử."
      },
      {
        "title": "Góc nhìn Quản trị Rủi ro (Tiền tử thi)",
        "text": "Giả định dự án đã trễ rồi viết ngược nguyên nhân giúp lộ ra các điểm mù (phụ thuộc bên ngoài, đổi yêu cầu). Nên đặt mốc kiểm tra sớm để cập nhật ước lượng thay vì cam kết một con số cố định."
      }
    ]
  },
  {
    "id": "sc23",
    "tag": "Hiệu chỉnh & Quá tự tin",
    "title": "“Chắc chắn 90%” cho 10 dự đoán, đúng 6",
    "relatedLessons": [
      "L10",
      "L13"
    ],
    "context": "Một quản lý đưa ra 10 dự đoán về kết quả các chiến dịch và gắn cho mỗi dự đoán độ chắc chắn 90%. Sau khi có kết quả, 6 dự đoán đúng. Quản lý nói: “Chỉ là xui thôi, mình vẫn đánh giá đúng.” (tình huống giả định)",
    "question": "Nếu quản lý thật sự hiệu chỉnh ở mức 90%, kết quả 6 trên 10 có khả năng xảy ra đến đâu? Kết luận cân xứng là gì, và cần thêm dữ liệu nào?",
    "offlineQuestions": [
      "Nếu mỗi dự đoán có xác suất đúng 90% và độc lập, thông thường ta kỳ vọng đúng khoảng mấy trên 10 dự đoán?",
      "Xác suất đúng từ 6 trên 10 trở xuống nếu quả thật là 90% là khoảng bao nhiêu, và nó gợi ý điều gì (kèm những giới hạn nào của số liệu này)?",
      "Quản lý nên ghi lại và theo dõi gì trong 3 tháng tới để biết độ tự tin của mình đã khớp với tỷ lệ đúng thực tế chưa?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Thống kê",
        "text": "Nếu các dự đoán độc lập và mỗi cái đúng 90%, xác suất đúng từ 6 trở xuống khoảng 1,3%, nên kết quả này khó giải thích bằng may rủi đơn thuần và gợi ý độ tự tin cao hơn tỷ lệ đúng (quá tự tin)."
      },
      {
        "title": "Góc nhìn Giới hạn của Dữ liệu",
        "text": "Chỉ 10 dự đoán là mẫu nhỏ; các dự đoán có thể không độc lập và độ khó khác nhau. Kết luận cân xứng là gợi ý quá tự tin chứ chưa chắc chắn; cần nhiều dự đoán hơn."
      },
      {
        "title": "Góc nhìn Thực hành (Hiệu chỉnh)",
        "text": "Ghi dự đoán kèm độ chắc chắn, rồi mỗi quý so tỷ lệ đúng thực với mức đã nêu cho từng khoảng tin cậy (ví dụ nhóm 90%, nhóm 70%). Mục tiêu là khớp chứ không phải luôn hạ độ tự tin."
      }
    ]
  },
  {
    "id": "sc24",
    "tag": "Heuristic Sẵn có & Truyền thông",
    "title": "Sau một tuần tin dồn dập về một vụ tai nạn hiếm, nhiều phụ huynh hủy chuyến dã ngoại",
    "relatedLessons": [
      "L5",
      "L8"
    ],
    "context": "Một vụ tai nạn hiếm gặp trong chuyến dã ngoại của một trường khác được đưa tin dồn dập suốt một tuần, kèm nhiều hình ảnh và lời kể xúc động. Sau đó nhiều phụ huynh ở trường bạn yêu cầu hủy mọi chuyến dã ngoại vì “quá nguy hiểm”. Nhà trường chưa từng ghi nhận sự cố nghiêm trọng trong nhiều năm tổ chức (tình huống giả định).",
    "question": "Cảm nhận rủi ro của phụ huynh đang bị chi phối bởi cơ chế nhận thức nào? Dữ liệu nào cần xem trước khi quyết định, và quyết định nào vẫn hợp lý?",
    "offlineQuestions": [
      "Vì sao một vụ việc hiếm nhưng được đưa tin dồn dập lại làm ta đánh giá nó phổ biến hơn thực tế?",
      "Cần thu thập dữ liệu gì về tần suất sự cố thật của các chuyến dã ngoại tương tự (lớp tham chiếu) và về lợi ích của chuyến đi?",
      "Có biện pháp giảm rủi ro nào (quy trình, giám sát, bảo hiểm) giúp giữ lại lợi ích mà vẫn đáp ứng nỗi lo chính đáng?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Nhận thức (Heuristic sẵn có)",
        "text": "Hình ảnh sống động và tin dồn dập làm ví dụ ấy dễ nhớ nên rủi ro cảm nhận vượt tần suất thật. Ta nên so với dữ liệu tần suất của các chuyến đi tương tự."
      },
      {
        "title": "Góc nhìn Thấu hiểu Nỗi lo (Steelman)",
        "text": "Nỗi lo của phụ huynh là chính đáng vì hậu quả nặng nề dù xác suất thấp. Vì vậy không nên gạt đi, mà cần trả lời bằng quy trình an toàn cụ thể và minh bạch."
      },
      {
        "title": "Góc nhìn Quyết định (Chi phí – Lợi ích)",
        "text": "Hủy hoàn toàn mất đi lợi ích giáo dục và có thể chuyển học sinh sang hoạt động khác cũng có rủi ro. Cân nhắc cả hai phía và các lựa chọn trung gian thay vì chọn một cực."
      }
    ]
  },
  {
    "id": "sc25",
    "tag": "Ảo giác Chân lý & Sửa sai",
    "title": "Tin đồn được nhắc đi nhắc lại trong nhiều nhóm chat",
    "relatedLessons": [
      "L8",
      "L14"
    ],
    "context": "Một tin đồn về một loại thực phẩm “gây hại” được chuyển tiếp qua nhiều nhóm chat khác nhau. Sau một tuần, nhiều người trong nhóm bạn nói “nghe nhiều nơi nói như vậy nên chắc có thật”, dù không ai dẫn được nguồn gốc. Một thành viên đáp lại bằng cách trích nguyên văn tin đồn rồi viết “Tin này sai!” (tình huống giả định).",
    "question": "Vì sao việc nghe lặp lại làm tin đồn có vẻ đáng tin hơn? Cách sửa sai nào hiệu quả hơn và giữ được quan hệ trong nhóm?",
    "offlineQuestions": [
      "“Nghe nhiều nơi” có thật sự là nhiều nguồn độc lập không, hay chỉ là một nguồn được chuyển tiếp nhiều lần?",
      "Cách nêu sự thật trước rồi mới nhắc tin đồn khác gì với cách trích nguyên văn tin đồn trước, xét theo hiệu ứng ảo giác chân lý?",
      "Bạn sẽ dẫn nguồn nào dễ kiểm tra và diễn đạt thế nào để không làm ai mất thể diện (xem L14)?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Nhận thức (Ảo giác chân lý)",
        "text": "Lặp lại làm phát biểu quen thuộc, và quen thuộc dễ bị nhầm với đúng (Hasher và cs., 1977). Số lần nghe không phải số nguồn độc lập; cần truy về nguồn gốc (xem đọc ngang ở L8)."
      },
      {
        "title": "Góc nhìn Thực hành (Cách sửa sai)",
        "text": "Nên nêu sự thật rõ ràng trước, kèm nguồn dễ kiểm tra, rồi mới nói ngắn về tin đồn sai và vì sao nó dễ lan, thay vì lặp lại nguyên văn tin sai làm tiêu đề."
      },
      {
        "title": "Góc nhìn Quan hệ (Tranh luận thiện chí)",
        "text": "Tránh dán nhãn người chuyển tiếp; thừa nhận mối quan tâm hợp lý của họ (sức khỏe) và để cánh cửa mở (xem L14). Kỳ vọng khiêm tốn: một lần sửa sai không thay đổi mọi thái độ."
      }
    ]
  },
  {
    "id": "sc26",
    "tag": "Tư duy Bầy đàn & Ra quyết định",
    "title": "Cuộc họp chốt phương án trong 15 phút vì “ai cũng đồng ý”",
    "relatedLessons": [
      "L14",
      "L10"
    ],
    "context": "Giám đốc trình bày phương án mua lại một công ty nhỏ, nói rõ mình đã quyết tâm. Người đầu tiên phát biểu ủng hộ, những người sau lần lượt gật đầu. Có hai người trong phòng nghi ngại về chi phí tích hợp nhưng không lên tiếng. Cuộc họp kết thúc sau 15 phút với “đồng thuận tuyệt đối” (tình huống giả định).",
    "question": "Những dấu hiệu nào cho thấy đồng thuận này có thể là tư duy bầy đàn chứ không phải đồng thuận dựa trên bằng chứng? Bạn sẽ thiết kế lại cuộc họp thế nào?",
    "offlineQuestions": [
      "Đồng thuận nhanh trong tình huống này khác gì với đồng thuận nhanh vì bằng chứng quá rõ ràng?",
      "Cách thu ý kiến độc lập (viết trước khi thảo luận) và thứ tự phát biểu (lãnh đạo sau cùng) thay đổi động lực của cuộc họp thế nào?",
      "Một buổi tiền tử thi (giả định thương vụ đã thất bại sau một năm) sẽ giúp nói ra điều hai người nghi ngại chưa dám nói ra thế nào?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Nhóm (Dấu hiệu)",
        "text": "Dấu hiệu: lãnh đạo nêu quyết tâm trước, ý kiến lần lượt xuôi theo, người nghi ngại im lặng và không có phương án thay thế được xem xét. Đây là các mô tả của Janis (1972), dù bằng chứng thực nghiệm về mô hình này không đồng đều."
      },
      {
        "title": "Góc nhìn Thiết kế Quy trình",
        "text": "Thu ý kiến và rủi ro bằng văn bản ẩn danh trước, phân công người phản biện, lãnh đạo nói sau cùng, và chia thành hai bước: thảo luận rủi ro rồi mới quyết định."
      },
      {
        "title": "Góc nhìn Tiêu chí Đổi ý",
        "text": "Trước khi quyết định, nêu rõ bằng chứng nào (chi phí tích hợp, doanh thu thử nghiệm) sẽ khiến nhóm điều chỉnh hoặc dừng thương vụ, và đặt mốc xem xét lại."
      }
    ]
  },
  {
    "id": "sc27",
    "tag": "Chọn lọc Dữ liệu & Đọc Số liệu",
    "title": "“Doanh số tăng 40%” trong báo cáo quý",
    "relatedLessons": [
      "L13",
      "L6"
    ],
    "context": "Báo cáo doanh số theo quý trong một năm có chỉ số: quý 1 là 100, quý 2 là 60, quý 3 là 70, quý 4 là 84. Tiêu đề báo cáo ghi “Doanh số tăng 40% — một năm thành công!”. Phần giải thích nhỏ cho biết mức tăng 40% là so sánh quý 4 với quý 2 (số liệu giả định).",
    "question": "Mức tăng 40% đúng ở điểm nào và đã che mất điều gì? Bạn sẽ trình bày lại thế nào để trung thực hơn?",
    "offlineQuestions": [
      "Tính mức thay đổi từ quý 2 sang quý 4 và từ quý 1 sang quý 4. Hai con số kể câu chuyện khác nhau thế nào?",
      "Vì sao việc chọn quý 2 (điểm thấp nhất) làm mốc so sánh là chọn lọc dữ liệu, và tiêu chí chọn mốc nên được nêu khi nào?",
      "Bạn cần xem thêm điều gì (cùng kỳ năm trước, yếu tố mùa vụ, số khách hàng) để biết xu hướng thực?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Toán học",
        "text": "Từ quý 2 lên quý 4: (84 − 60) / 60 = +40%, đúng về số học. Nhưng từ quý 1 đến quý 4: (84 − 100) / 100 = −16%. Cả năm doanh số thực ra giảm so với đầu năm."
      },
      {
        "title": "Góc nhìn Trình bày Trung thực",
        "text": "Trình bày cả chuỗi bốn quý, nêu mốc so sánh trong tiêu đề, và đặt cạnh cùng kỳ năm trước để loại ảnh hưởng mùa vụ. Tiêu đề trung thực hơn: “Doanh số phục hồi 40% từ đáy quý 2 nhưng vẫn thấp hơn đầu năm 16%”."
      },
      {
        "title": "Góc nhìn Công bằng",
        "text": "Mức phục hồi từ đáy cũng là thông tin có giá trị nếu được gắn nhãn đúng; vấn đề là khi nó đóng vai kết luận cho cả năm và che mất toàn cảnh."
      }
    ]
  },
  {
    "id": "sc28",
    "tag": "Di sản & Chuẩn Kiểm chứng",
    "title": "Bài thuốc “ông bà truyền, nhiều người dùng, thấy có lợi”",
    "relatedLessons": [
      "L6",
      "L12"
    ],
    "context": "Một người bán thảo dược nói về bài thuốc của mình: “Đây là bài thuốc gia truyền nhiều đời (tiền lệ). Rất nhiều người đã dùng và nói với tôi là họ khỏi (kinh nghiệm). Dùng thấy có lợi cho sức khỏe (hiệu quả).” Không có nhóm so sánh nào được theo dõi, và những người khỏi bệnh chủ động quay lại cảm ơn (tình huống giả định).",
    "question": "Ba lập luận trên khớp với ba chuẩn tam biểu của Mặc gia như thế nào? Vì sao chúng vẫn chưa đủ theo chuẩn bằng chứng hiện đại, và cần thiết kế gì để kiểm tra?",
    "offlineQuestions": [
      "Hãy xếp ba lập luận của người bán vào ba chuẩn tam biểu (tiền lệ, kinh nghiệm cảm quan, lợi ích thực tế). Mỗi chuẩn có điểm yếu nào?",
      "Những người “khỏi bệnh quay lại cảm ơn” là mẫu đại diện hay mẫu bị lọc (thiên kiến sống sót)? Bệnh có thể tự khỏi hay giảm theo thời gian không?",
      "Ibn al-Haytham đòi thí nghiệm đủ rõ để người khác lặp lại. Một thử nghiệm đối chứng ngẫu nhiên nhỏ cho bài thuốc này cần những gì (xem L12)?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Mặc gia (Tam biểu)",
        "text": "Tiền lệ là nguồn có thẩm quyền nhưng truyền đời không phải bằng chứng hiệu quả; kinh nghiệm cảm quan là dữ kiện có giá trị nhưng chưa tách khỏi thiên kiến; lợi ích thực tế đúng là câu hỏi cần trả lời nhưng cần cách đo."
      },
      {
        "title": "Góc nhìn Khoa học hiện đại",
        "text": "Cần nhóm đối chứng tương đương (tốt nhất ngẫu nhiên), đo kết cục trước khi thấy kết quả, và lưu ý hồi quy về trung bình, thiên kiến sống sót và hiệu ứng giả dược (xem L6 và L12)."
      },
      {
        "title": "Góc nhìn Ibn al-Haytham (Hoài nghi có phương pháp)",
        "text": "Không để uy tín “gia truyền” thay thế việc kiểm tra; trình bày thí nghiệm đủ rõ để người khác có thể lặp lại và phản bác. Kết luận cân xứng: câu chuyện hấp dẫn nhưng chưa chứng minh bài thuốc hiệu quả."
      }
    ]
  },
  {
    "id": "sc29",
    "tag": "Hợp lệ vs Đúng đắn",
    "title": "Khóa học “cam kết thu nhập”: lập luận hợp lệ hay đúng đắn?",
    "relatedLessons": [
      "L1",
      "L7"
    ],
    "context": "Một quảng cáo khóa học lập trình tuyên bố: “Nếu ai đó học hết lộ trình 6 tháng và làm đủ bài tập, họ sẽ có việc làm lương cao. Bạn Nam đã có việc làm lương cao sau 6 tháng. Vì vậy, chắc chắn Nam đã học hết lộ trình và làm đủ bài tập.” Ở bài đăng khác, cùng trung tâm lập luận: “Mọi kỹ năng thực hành đều có thể thành thạo chỉ trong 4 tuần nếu học 1 giờ mỗi ngày. Học máy (Machine Learning) là kỹ năng thực hành. Do đó, ai cũng thành thạo Học máy sau 4 tuần.” (tình huống giả định).",
    "question": "Hãy phân tách hai lập luận trên theo cặp khái niệm Tính hợp lệ (Validity) và Tính đúng đắn (Soundness): cái nào sai hình thức, cái nào đúng hình thức nhưng tiền đề có vấn đề?",
    "offlineQuestions": [
      "Lập luận thứ nhất có dạng hình thức nào (P → Q; Q ⊢ P)? Có tồn tại cách nào để cả hai tiền đề đều đúng nhưng kết luận về Nam vẫn sai không?",
      "Lập luận thứ hai (Mọi A đều B; C là A ⊢ C là B) có hợp lệ về mặt hình thức không? Vì sao một lập luận hợp lệ vẫn có thể không đúng đắn (unsound)?",
      "Nếu một kết luận tình cờ đúng trong thực tế (Nam thật sự đã học hết lộ trình), điều đó có biến lập luận thứ nhất thành hợp lệ không?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Logic hình thức (L1)",
        "text": "Lập luận 1 mắc lỗi Khẳng định Hậu kiện (Affirming the Consequent) nên bất hợp lệ dù kết luận có thể tình cờ đúng; Nam có thể đạt lương cao nhờ nền tảng cũ hoặc tự học. Lập luận 2 hợp lệ về cấu trúc (Barbara AAA-1), nhưng tiền đề lớn quá khái quát và thiếu cơ sở thực nghiệm nên không đúng đắn."
      },
      {
        "title": "Góc nhìn Người tiêu dùng cẩn trọng",
        "text": "Phân tách cấu trúc khỏi sự thật tiền đề giúp tránh hai cái bẫy ngược nhau: không bị thuyết phục chỉ vì câu chữ “nghe xuôi tai”, và cũng không vội bác bỏ một cấu trúc suy diễn đúng chỉ vì chưa thích kết luận — mà phải kiểm tra từng tiền đề."
      },
      {
        "title": "Góc nhìn Phân tích Lập luận (L7)",
        "text": "Trong đời thực, câu quảng cáo hiếm khi phát biểu tường minh tiền đề lớn; người đọc cần khôi phục cầu nối ngầm (Warrant) và hỏi mức độ ngoại lệ (Rebuttal) trước khi tin vào cam kết tuyệt đối."
      }
    ]
  },
  {
    "id": "sc30",
    "tag": "Ad Hominem & Độ tin cậy Nguồn",
    "title": "Báo cáo an toàn do chính hãng tài trợ: bác bỏ ngay có phải Ad Hominem?",
    "relatedLessons": [
      "L2",
      "L4"
    ],
    "context": "Một công ty đồ uống công bố nghiên cứu dài 12 tuần cho thấy sản phẩm ít đường mới của họ không làm tăng chỉ số đường huyết ở nhóm thử nghiệm. Trên mạng xã hội, hai bình luận xuất hiện: (A) “Nghiên cứu này do chính hãng bỏ tiền tài trợ nên chắc chắn là lừa đảo, không cần đọc số liệu!”; (B) “Vì có xung đột lợi ích tài chính, ta cần kiểm tra xem thiết kế nghiên cứu có đăng ký trước không, cỡ mẫu bao nhiêu, nhóm đối chứng là gì và có nhóm độc lập nào tái lập kết quả chưa.” (tình huống giả định).",
    "question": "Bình luận (A) và (B) khác nhau thế nào về ranh giới giữa ngụy biện Công kích cá nhân theo hoàn cảnh (Ad Hominem Circumstantial) và đánh giá độ tin cậy nguồn hợp lệ?",
    "offlineQuestions": [
      "Nguồn tài trợ có tự động chứng minh kết quả nghiên cứu sai không, hay chỉ làm tăng xác suất rủi ro thiên lệch (cần mức kiểm định chặt hơn)?",
      "Điểm khác biệt cốt lõi giữa “bác bỏ thẳng kết luận vì động cơ” (A) và “dùng thông tin xung đột lợi ích để quyết định mức độ soi xét phương pháp” (B) là gì?",
      "Nếu một chuyên gia độc lập chỉ trích phương pháp của nghiên cứu trên, bạn sẽ kiểm tra điều gì tiếp theo theo tinh thần L2 và L4?"
    ],
    "perspectives": [
      {
        "title": "Góc nhìn Phân biệt Ngụy biện (L2)",
        "text": "Bình luận (A) rơi vào Ad Hominem theo hoàn cảnh (và ngụy biện nguồn gốc): suy thẳng từ động cơ tài chính sang “kết luận sai” mà không kiểm tra bằng chứng. Tuy nhiên, phớt lờ hoàn toàn xung đột lợi ích lại là cực đoan ngược lại."
      },
      {
        "title": "Góc nhìn Đánh giá Nguồn & Khoa học (L4, L6)",
        "text": "Bình luận (B) đặt đúng vai trò của thông tin về nguồn: xung đột lợi ích là tín hiệu cảnh báo (red flag) để nâng tiêu chuẩn kiểm chứng (xem tiền đăng ký, nhóm đối chứng, xung đột công bố, tái lập độc lập) chứ không phải bản án thay cho bằng chứng."
      },
      {
        "title": "Góc nhìn Thực tế Quyết định",
        "text": "Khi người tiêu dùng không có thời gian đọc toàn bộ bài báo, việc hạ mức tin cậy ban đầu (prior) với nghiên cứu tự tài trợ và chờ đánh giá độc lập là chiến lược hợp lý — miễn là diễn đạt đúng là “chưa đủ tin cậy để kết luận” thay vì khẳng định chắc chắn “đó là giả dối”."
      }
    ]
  }

],

      BAYES_PRESETS: [
  {
    "id": "bp_rare",
    "name": "Bệnh hiếm (L10)",
    "N": 1000,
    "prior": 1,
    "sens": 90,
    "spec": 90,
    "hLabel": "mắc bệnh",
    "eLabel": "xét nghiệm Dương tính",
    "note": "Tỷ lệ nền 1% rất thấp khiến số dương tính giả (99) áp đảo dương tính thật (9) → xác suất thật chỉ ~8,3%."
  },
  {
    "id": "bp_symp",
    "name": "Có triệu chứng rõ",
    "N": 1000,
    "prior": 50,
    "sens": 90,
    "spec": 90,
    "hLabel": "mắc bệnh",
    "eLabel": "xét nghiệm Dương tính",
    "note": "Cùng bộ xét nghiệm y hệt (90%/90%), nhưng khi tỷ lệ nền tăng lên 50%, xác suất mắc bệnh nhảy vọt lên 90%!"
  },
  {
    "id": "bp_exam",
    "name": "Camera AI thi cử (sc6)",
    "N": 10000,
    "prior": 1,
    "sens": 95,
    "spec": 95,
    "hLabel": "gian lận thi",
    "eLabel": "AI gắn cờ đỏ",
    "note": "AI “chính xác 95%” nhưng trên 10.000 thí sinh sẽ tạo 495 cờ oan so với 95 cờ đúng (~83,9% bị báo nhầm)."
  },
  {
    "id": "bp_spam",
    "name": "Lọc email lừa đảo",
    "N": 1000,
    "prior": 20,
    "sens": 95,
    "spec": 98,
    "hLabel": "email lừa đảo",
    "eLabel": "bộ lọc chặn cảnh báo",
    "note": "Nhờ tỷ lệ nền cao (20%) và độ đặc hiệu rất cao (98%), tỷ lệ dự báo đúng đạt ~92,2%."
  },
  {
    "id": "bp_cancer",
    "name": "Tầm soát ung thư đại trà",
    "N": 10000,
    "prior": 0.5,
    "sens": 90,
    "spec": 95,
    "hLabel": "mắc bệnh",
    "eLabel": "kết quả tầm soát Dương tính",
    "note": "Tỷ lệ nền 0,5% (50/10.000 người): 45 dương tính thật vs 497,5 dương tính giả → xác suất thực sự mắc bệnh sau lần 1 chỉ ~8,3%, cần xét nghiệm khẳng định bước 2."
  },
  {
    "id": "bp_fraud",
    "name": "Cảnh báo gian lận thẻ",
    "N": 10000,
    "prior": 0.2,
    "sens": 98,
    "spec": 99,
    "hLabel": "giao dịch gian lận",
    "eLabel": "hệ thống khóa thẻ cảnh báo",
    "note": "Độ đặc hiệu tới 99% nhưng vì tỷ lệ gian lận thực chỉ 0,2% (20/10.000), cứ 6 giao dịch bị chặn vẫn có ~5 giao dịch là khách hàng bình thường (~16,4% thật)."
  }  ,
  {
    "id": "bp_phacking",
    "name": "Sàng lọc Nghiên cứu (Ioannidis)",
    "N": 1000,
    "prior": 5,
    "sens": 80,
    "spec": 95,
    "hLabel": "giả thuyết thực sự đúng",
    "eLabel": "đạt ý nghĩa thống kê (p < 0,05)",
    "note": "Trong lĩnh vực thăm dò chỉ có 5% giả thuyết đúng (50/1.000), với độ mạnh 80% và α = 5% (độ đặc hiệu 95%), sẽ có 40 phát hiện thật vs 47,5 dương tính giả → hơn 54% kết quả p < 0,05 vẫn là sai (PPV ≈ 45,7%)!"
  }
],

      CALIBRATION_QUESTIONS: [
        {
          id: 'cal1',
          topic: 'L1 · Logic diễn dịch',
          statement: 'Mọi lập luận diễn dịch có tất cả tiền đề Đúng và kết luận cũng Đúng thực tế thì chắc chắn có cấu trúc Hợp lệ (Valid).',
          answer: false,
          source: 'Bài L1 · Copi, Cohen & McMahon (Introduction to Logic)',
          explain: 'SAI. Một lập luận có thể có tiền đề và kết luận đều đúng thực tế nhưng kết luận không rút ra tất yếu từ tiền đề (ví dụ: “Hà Nội ở Việt Nam; nước sôi ở 100°C; vậy Trái Đất quay quanh Mặt Trời”).'
        },
        {
          id: 'cal3',
          topic: 'L10 · Xác suất Bayes',
          statement: 'Với xét nghiệm có độ nhạy 99% và độ đặc hiệu 99% áp dụng cho căn bệnh có tỷ lệ nền 0,1% (1/1.000), một người dương tính có xác suất mắc bệnh thực sự trên 50%.',
          answer: false,
          source: 'Bài L10 · Gigerenzer & Hoffrage (1995), Tần suất tự nhiên',
          explain: 'SAI. Trên 1.000 người chỉ có 1 người bệnh (~0,99 dương tính thật) nhưng có 999 người khỏe (~9,99 dương tính giả) → xác suất mắc bệnh thực sự chỉ khoảng 9,0%.'
        },
        {
          id: 'cal2',
          topic: 'L1 · Logic cổ điển',
          statement: 'Trong logic mệnh đề cổ điển, từ hai tiền đề mâu thuẫn nhau (P và ¬P), bất kỳ kết luận Q nào cũng được xếp là Hợp lệ hình thức (Ex Falso Quodlibet).',
          answer: true,
          source: 'Xưởng Logic · Nguyên lý Bùng nổ (Logic mệnh đề cổ điển)',
          explain: 'ĐÚNG. Vì không tồn tại dòng bảng chân trị nào mà cả P và ¬P cùng Đúng, nên không có dòng phản ví dụ (tuy nhiên lập luận đó không bao giờ Đúng đắn / Sound).'
        },
        {
          id: 'cal4',
          topic: 'L3 · Thiên kiến Xác nhận',
          statement: 'Trong thí nghiệm bộ ba số “2–4–6” của Peter Wason (1960), phần lớn người tham gia có xu hướng thử các bộ số phù hợp với giả thuyết của mình hơn là thử bộ số nhằm bác bỏ nó.',
          answer: true,
          source: 'Bài L3 · Wason (1960), QJEP',
          explain: 'ĐÚNG. Người tham gia thường chỉ thử các bộ số tuân theo quy tắc hẹp họ nghĩ ra (như 4–6–8, 10–12–14) thay vì thử bộ số phá vỡ giả thuyết để kiểm chứng.'
        },
        {
          id: 'cal17',
          topic: 'L5 · Trí nhớ & Nhận thức',
          statement: 'Nghiên cứu của Talarico & Rubin (2003) về ký ức sự kiện chấn động (flashbulb memories) cho thấy người nhớ thường giữ mức tin chủ quan rất cao dù độ nhất quán giữa các lần kể lại giảm theo thời gian tương tự ký ức đời thường.',
          answer: true,
          source: 'Bài L5 · Talarico & Rubin (2003), Psychological Science',
          explain: 'ĐÚNG. Talarico & Rubin (2003) đo độ nhất quán giữa các lần kể lại theo thời gian và mức tin chủ quan vào ký ức; kết quả cho thấy độ nhất quán giảm tương tự ký ức đời thường, trong khi mức tin chủ quan vào ký ức chấn động vẫn giữ ở mức rất cao.'
        },
        {
          id: 'cal5',
          topic: 'Di sản · Kiểm chứng nguồn',
          statement: 'Câu trích dẫn “Rất nhiều người tưởng mình đang tư duy khi họ chỉ đơn thuần là đang sắp xếp lại các định kiến của mình” xuất hiện nguyên văn trong sách Pragmatism (1907) của William James.',
          answer: false,
          source: 'Di sản Tư tưởng · Respectfully Quoted (1989) & Zion’s Herald (1906)',
          explain: 'SAI. Câu này không có trong tác phẩm của William James; bản in sớm nhất ghi nhận trên tuần báo Zion’s Herald (7/11/1906) dẫn lời W. F. Oldham.'
        },
        {
          id: 'cal16',
          topic: 'L2 · Ngụy biện & Nguồn',
          statement: 'Nếu một người nói có động cơ cá nhân hoặc xung đột lợi ích rõ ràng, mọi luận điểm mà họ đưa ra chắc chắn là sai về mặt sự thật.',
          answer: false,
          source: 'Bài L2 · Walton (1998), Ad Hominem Arguments',
          explain: 'SAI. Xung đột lợi ích là tín hiệu cảnh báo cần kiểm chứng nguồn độc lập kỹ hơn, nhưng tự nó không chứng minh nội dung phát biểu sai (quy kết như vậy là ngụy biện Đả kích cá nhân hoàn cảnh).'
        },
        {
          id: 'cal6',
          topic: 'L13 · Đọc số liệu',
          statement: 'Trong Bộ tứ Anscombe (1973), bốn tập dữ liệu có hình dạng phân bố đồ thị hoàn toàn khác nhau nhưng lại có trung bình, phương sai và hệ số tương quan gần như giống hệt nhau.',
          answer: true,
          source: 'Bài L13 · Francis J. Anscombe (1973), The American Statistician',
          explain: 'ĐÚNG. Đây là minh chứng kinh điển cho thấy không bao giờ nên chỉ đọc mỗi số trung bình hoặc hệ số tương quan mà bỏ qua trực quan hóa phân bố.'
        },
        {
          id: 'cal7',
          topic: 'L6 · Nghịch lý Simpson',
          statement: 'Nghịch lý Simpson chỉ xảy ra khi dữ liệu bị lỗi nhập liệu hoặc bị cố tình gian lận số liệu.',
          answer: false,
          source: 'Bài L6 · Pearl & Mackenzie (2018)',
          explain: 'SAI. Nghịch lý Simpson là hiện tượng toán học có thật hoàn toàn hợp lệ về số học, xuất hiện khi gộp các phân nhóm có cỡ mẫu và biến gây nhiễu khác nhau.'
        },
        {
          id: 'cal8',
          topic: 'L13 · p-value',
          statement: 'Kết quả thống kê có p < 0,05 KHÔNG đồng nghĩa với việc xác suất giả thuyết vô hiệu (H0) đúng là nhỏ hơn 5%.',
          answer: true,
          source: 'Bài L13 · Wasserstein & Lazar (2016), Tuyên bố ASA về p-value',
          explain: 'ĐÚNG. p-value đo xác suất thấy dữ liệu cực đoan như vậy NẾU H0 đúng — không phải xác suất H0 đúng sau khi thấy dữ liệu (nhầm hai đại lượng này là lỗi đảo xác suất có điều kiện).'
        },
        {
          id: 'cal18',
          topic: 'L7 · Toulmin & Steelman',
          statement: 'Kỹ thuật Steelman yêu cầu tái dựng phiên bản mạnh nhất, mạch lạc nhất của lập luận đối lập trước khi phản biện, thay vì tấn công phiên bản yếu nhất của nó.',
          answer: true,
          source: 'Bài L7 · Nguyên tắc Thiện chí (Principle of Charity) & Steelman',
          explain: 'ĐÚNG. Steelman đối lập với ngụy biện Người rơm (Straw Man): nếu lập luận của ta đứng vững trước phiên bản mạnh nhất của đối phương thì kết luận mới đáng tin hơn.'
        },
        {
          id: 'cal9',
          topic: 'Di sản · Socrates & Plato',
          statement: 'Tác phẩm Cộng hòa (Republic) của Plato là bản ghi chép nguyên văn quan điểm riêng của Socrates lịch sử, không phải học thuyết triết học–chính trị của Plato.',
          answer: false,
          source: 'Di sản Tư tưởng · SEP (Socrates & Plato)',
          explain: 'SAI. Socrates lịch sử không viết sách; học giới phân biệt đối thoại thời kỳ đầu (gần tinh thần chất vấn của Socrates hơn) với đối thoại thời kỳ giữa như Republic, nơi nhân vật “Socrates” phát ngôn cho học thuyết riêng của Plato.'
        },
        {
          id: 'cal11',
          topic: 'Xưởng Logic · Tam đoạn luận',
          statement: 'Theo logic Boolean hiện đại, từ hai tiền đề toàn xưng (“Mọi M là P” và “Mọi S là M”) ta luôn suy ra hợp lệ vô điều kiện rằng “Có ít nhất một S là P”.',
          answer: false,
          source: 'Xưởng Logic · Ngụy biện Tồn tại (AAI-1)',
          explain: 'SAI. Trong logic hiện đại, câu toàn xưng “Mọi S là M” không bảo đảm tập S có phần tử tồn tại thật; rút ra “Một số S là P” mắc Ngụy biện Tồn tại.'
        },
        {
          id: 'cal19',
          topic: 'L5 & L9 · Thiên kiến Sẵn có',
          statement: 'Nếu một loại tai nạn được báo chí đưa tin dày đặc khiến ta lập tức nghĩ ra nhiều ví dụ, thì loại tai nạn đó chắc chắn xảy ra thường xuyên hơn những rủi ro ít được đưa tin.',
          answer: false,
          source: 'Bài L5 & L9 · Tversky & Kahneman (1973), Cognitive Psychology',
          explain: 'SAI. Đây là lối tắt Sẵn có (Availability Heuristic, Tversky & Kahneman 1973): ta thường ước lượng tần suất hoặc xác suất của một sự kiện dựa trên mức độ dễ nghĩ ra ví dụ, nhưng mức độ dễ nhớ hay nổi bật truyền thông không phản ánh tỷ lệ xảy ra thực tế.'
        },
        {
          id: 'cal10',
          topic: 'L14 · Đính chính thông tin',
          statement: 'Nghiên cứu quy mô lớn của Wood & Porter (2019, trên 10.100 người) cho thấy nhìn chung người đọc vẫn cập nhật nhận thức sự kiện khi gặp đính chính rõ ràng, thay vì luôn bị hiệu ứng phản tác dụng (Backfire Effect).',
          answer: true,
          source: 'Bài L14 · Wood & Porter (2019), Political Behavior',
          explain: 'ĐÚNG. Backfire Effect từng được nhắc nhiều sau nghiên cứu nhỏ hơn năm 2010 nhưng hiếm khi tái lập trên quy mô lớn năm 2019.'
        },
        {
          id: 'cal12',
          topic: 'L11 · Điểm mù Thiên kiến',
          statement: 'Theo nghiên cứu của West, Meserve & Stanovich (2012), năng lực tư duy phân tích cao hơn không tự động làm giảm Điểm mù Thiên kiến (Bias Blind Spot).',
          answer: true,
          source: 'Bài L11 · West, Meserve & Stanovich (2012), JPSP',
          explain: 'ĐÚNG. Hiểu biết về thiên kiến giúp ta nhận ra nó ở người khác rất nhanh, nhưng không tự động bảo vệ ta khỏi thiên kiến của chính mình.'
        },
        {
          id: 'cal13',
          topic: 'L13 · Nguy cơ tương đối',
          statement: 'Nếu một can thiệp y tế giảm 50% nguy cơ tương đối của một biến cố, điều đó chắc chắn có nghĩa là cứ 100 người dùng thì có 50 người tránh được biến cố.',
          answer: false,
          source: 'Bài L13 · Gigerenzer et al. (2007), PSPI',
          explain: 'SAI. Nếu nguy cơ nền là 2% giảm xuống 1%, mức giảm tương đối là 50% nhưng giảm tuyệt đối chỉ là 1 điểm phần trăm (1 người trên 100 người).'
        },
        {
          id: 'cal14',
          topic: 'L8 · Đọc ngang',
          statement: 'Nghiên cứu của Wineburg & McGrew (2019) cho thấy các chuyên gia kiểm chứng thông tin thường rời trang web đang đọc rất sớm để mở nguồn độc lập đối chiếu thay vì đọc kỹ từ đầu đến cuối trang đó.',
          answer: true,
          source: 'Bài L8 · Wineburg & McGrew (2019), Teachers College Record',
          explain: 'ĐÚNG. Đọc dọc quá kỹ một trang chưa biết rõ uy tín dễ khiến người đọc bị giao diện chuyên nghiệp và dẫn nguồn vòng tròn đánh lừa.'
        },
        {
          id: 'cal20',
          topic: 'L4 · Chống thần tượng hóa tri thức',
          statement: 'Một nguồn sơ cấp (primary source) vẫn có thể chứa thiên lệch, sai sót quan sát hoặc góc nhìn cục bộ của người ghi chép, nên vẫn cần đối chiếu chéo thay vì tin tuyệt đối.',
          answer: true,
          source: 'Bài L4 · Phương pháp phê phán sử liệu & đối chiếu nguồn',
          explain: 'ĐÚNG. Nguồn sơ cấp gần với sự kiện gốc hơn nguồn thứ cấp, nhưng nhân chứng hay tác giả vẫn chịu giới hạn bối cảnh, ký ức và lợi ích — cần kiểm chứng hội tụ với các nguồn khác.'
        },
        {
          id: 'cal15',
          topic: 'L12 · Thiết kế Thực nghiệm',
          statement: 'Trong thử nghiệm lâm sàng ngẫu nhiên (RCT), chỉ phân tích những người uống đủ thuốc (Per-Protocol) luôn ít thiên lệch hơn phân tích Theo ý định điều trị (ITT).',
          answer: false,
          source: 'Bài L12 · Hernán & Robins (2020), Causal Inference',
          explain: 'SAI. Người bỏ dở thường khác biệt có hệ thống (như gặp tác dụng phụ hoặc bệnh nặng hơn); loại họ đi phá vỡ sự cân bằng ngẫu nhiên ban đầu, trong khi phân tích ITT bảo toàn sự cân bằng đó.'
        }
      ]
});
