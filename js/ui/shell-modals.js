'use strict';

/* =========================================================================
   UI SHELL (3/3): Hộp thoại Quy ước/Minh bạch, Hồ sơ Năng lực, Tìm kiếm & Phản biện
   ========================================================================= */
Object.assign(UI, {
      openModal(html) {
        const root = document.getElementById('modal-root');
        if (root && !root.classList.contains('open')) {
          this.lastFocusedEl = document.activeElement;
        }
        const box = document.getElementById('modal-box');
        if (!box) return;
        box.innerHTML = html;
        const heading = box.querySelector('h1, h2, h3');
        if (heading) {
          if (!heading.id) heading.id = 'modal-title';
          box.setAttribute('aria-labelledby', heading.id);
          box.removeAttribute('aria-label');
        } else {
          box.removeAttribute('aria-labelledby');
          box.setAttribute('aria-label', 'Hộp thoại LOGOS');
        }
        if (root) root.classList.add('open');
        const preferred = box.querySelector('input:not([disabled]), textarea:not([disabled]), select:not([disabled]), button:not([disabled]):not([data-act="closeModal"])');
        const fallback = box.querySelector('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])');
        const targetFocus = preferred || fallback;
        if (targetFocus && typeof targetFocus.focus === 'function') targetFocus.focus();
      },

      closeModal() {
        document.getElementById('modal-root')?.classList.remove('open');
        this._pendingEncryptedBackup = null;
        this._cryptoBusy = false;
        if (this.lastFocusedEl && typeof this.lastFocusedEl.focus === 'function') {
          this.lastFocusedEl.focus();
        }
        this.lastFocusedEl = null;
      },

      openBadgesModal(tab) {
        const active = tab === 'science' ? 'science' : tab === 'privacy' ? 'privacy' : 'badges';
        const badgeRows = Object.keys(DATA.BADGES).map(k => `
          <div class="rule-btm">
            <div class="mb-4">${this.badge(k)}</div>
            <p class="muted">${this.esc(DATA.BADGES[k].desc)}</p>
          </div>
        `).join('');

        const sourceLevelRows = DATA.SOURCE_LEVELS ? Object.values(DATA.SOURCE_LEVELS).map(sl => `
          <div class="t-125"><strong><span class="mono">${this.esc(sl.code)}</span> — ${this.esc(sl.label)}:</strong> <span class="muted">${this.esc(sl.desc)}</span></div>
        `).join('') : '';

        const sciRows = Object.values(DATA.SCIENCE_METHODS).map(m => `
          <div class="stack-sm rule-btm gap-4">
            <div class="t-14 fw-600 c-ink">${this.esc(m.name)}</div>
            <p class="muted c-ink2">${this.esc(m.short)}</p>
            <div class="muted t-12"><strong>Nguồn học thuật:</strong> ${this.esc(m.fullCite)}</div>
            <div><a href="https://scholar.google.com/scholar?q=${encodeURIComponent(m.scholarQ)}" target="_blank" rel="noopener noreferrer" class="t-12 fw-600">Kiểm chứng trên Google Scholar ↗</a></div>
          </div>
        `).join('');

        const aiHasKey = typeof AI_TUTOR !== 'undefined' && !!AI_TUTOR.getApiKey();
        const aiStorageLabel = aiHasKey
          ? (AI_TUTOR.isSessionOnly() ? 'Đang lưu theo phiên (sessionStorage — tự xóa khi đóng tab)' : 'Đang lưu cục bộ (localStorage)')
          : 'Chưa lưu khóa API';

        const privacyHtml = `
          <div class="stack-sm t-135">
            <p class="muted">LOGOS miễn phí, không thu thập dữ liệu phân tích và không có máy chủ lưu hồ sơ người dùng. Bảng dưới đây mô tả trung thực 100% hành vi lưu trữ và kết nối mạng thực tế của ứng dụng:</p>
            <div class="vbar-soft stack-sm gap-4">
              <strong>1. Dữ liệu lưu cục bộ trên thiết bị của bạn</strong>
              <ul class="list-pad-sm t-13">
                <li><span class="mono">localStorage</span> (<span class="mono">logos_v12_state</span>) và bản gương <span class="mono">IndexedDB</span> (<span class="mono">logos_v3_db</span>): lưu tiến độ bài học, bài thực hành, 6 năng lực, Thử thách Logic, Nhật ký, Suy ngẫm, Phản biện, thẻ Active Recall và gói nội dung mở rộng.</li>
                <li>Cấu hình Gia sư AI (<span class="mono">logos_v12_model/provider/endpoint/thinking_level</span>) lưu ở <span class="mono">localStorage</span>. Khóa API (<span class="mono">logos_v12_apikey</span>) mặc định lưu ở <span class="mono">sessionStorage</span> (tự xóa khi đóng tab) và <strong>không bao giờ</strong> xuất vào tệp sao lưu JSON hay AES-GCM. Trạng thái hiện tại: <strong>${this.esc(aiStorageLabel)}</strong>.</li>
              </ul>
            </div>
            <div class="vbar-soft stack-sm gap-4">
              <strong>2. Dữ liệu gửi ra ngoài khi bật AI bên thứ ba</strong>
              <ul class="list-pad-sm t-13">
                <li><strong>Chế độ mặc định (không cấu hình AI):</strong> Không gửi nội dung học tập ra bên ngoài (khi có mạng, trình duyệt chỉ tải phông chữ từ Google Fonts; toàn bộ bài học và công cụ vẫn chạy ngoại tuyến).</li>
                <li><strong>Khi bạn chủ động bật AI:</strong> Trình duyệt gửi trực tiếp tới nhà cung cấp bạn chọn (Google Gemini, OpenAI, OpenRouter, Groq, Together, DeepSeek, Mistral, xAI hoặc Ollama <span class="mono">localhost</span>) các trường: <em>tiêu đề &amp; bối cảnh tình huống Lab, lập trường, lý lẽ, mức chắc chắn (%), hoặc nội dung Toulmin/SIFT cá nhân cùng lịch sử các lượt đối thoại trực tuyến trong phiên đó</em>. <strong>Không gửi</strong> Nhật ký hiệu chỉnh, Suy ngẫm, Hồ sơ Di sản, Ghi chú bài học hay tệp sao lưu.</li>
                <li><strong>Cách tắt hẳn:</strong> Bấm <em>Xóa cấu hình AI</em> hoặc chuyển sang chế độ <em>Tự phản biện (Offline)</em>.</li>
                <li><strong>Giới hạn bảo mật cần biết:</strong> Khóa API lưu trên trình duyệt không thể chống lại tiện ích mở rộng (extension) độc hại hay thiết bị nhiễm mã độc. Khuyến nghị đặt giới hạn chi phí/hạn mức trên khóa API và chỉ lưu theo phiên. Chi phí/hạn mức gọi API bên thứ ba do nhà cung cấp đó quy định.</li>
              </ul>
            </div>
            <div class="vbar-soft stack-sm gap-6">
              <strong>3. Quyền kiểm soát dữ liệu của bạn</strong>
              <div class="row gap-6">
                <button type="button" class="btn btn-sm" data-act="exportJSON">Xuất JSON</button>
                <button type="button" class="btn btn-sm" data-act="openEncryptModal">Sao lưu mã hóa AES-GCM</button>
                ${aiHasKey ? '<button type="button" class="btn btn-sm" data-act="clearAiConfig">Xóa khóa API AI</button>' : ''}
                <button type="button" class="btn btn-danger btn-sm" data-act="confirmReset">Xóa toàn bộ dữ liệu</button>
              </div>
            </div>
          </div>
        `;

        const modalHeading = active === 'science'
          ? 'Cơ sở Khoa học các Phương pháp trong LOGOS'
          : active === 'privacy'
            ? 'Minh bạch Dữ liệu & Bảo mật'
            : 'Quy ước Nhận thức (5 Nhãn Chắc chắn)';

        this.openModal(`
          <div class="between mb-10">
            <h3>${modalHeading}</h3>
            <button type="button" class="icon-btn" data-act="closeModal" aria-label="Đóng">✕</button>
          </div>
          <div class="tab-bar mb-10" role="tablist" aria-label="Quy ước, Khoa học và Minh bạch dữ liệu">
            <button type="button" id="modal-tab-badges" role="tab" tabindex="${active === 'badges' ? '0' : '-1'}" aria-controls="modal-tab-panel" aria-selected="${active === 'badges' ? 'true' : 'false'}" class="tab-btn ${active === 'badges' ? 'active' : ''}" data-act="openBadgesModal" data-a="badges">5 Nhãn</button>
            <button type="button" id="modal-tab-science" role="tab" tabindex="${active === 'science' ? '0' : '-1'}" aria-controls="modal-tab-panel" aria-selected="${active === 'science' ? 'true' : 'false'}" class="tab-btn ${active === 'science' ? 'active' : ''}" data-act="openBadgesModal" data-a="science">Khoa học (${Object.keys(DATA.SCIENCE_METHODS).length})</button>
            <button type="button" id="modal-tab-privacy" role="tab" tabindex="${active === 'privacy' ? '0' : '-1'}" aria-controls="modal-tab-panel" aria-selected="${active === 'privacy' ? 'true' : 'false'}" class="tab-btn ${active === 'privacy' ? 'active' : ''}" data-act="openBadgesModal" data-a="privacy">Minh bạch &amp; Bảo mật</button>
          </div>
          <div id="modal-tab-panel" role="tabpanel" aria-labelledby="modal-tab-${active}">
            ${active === 'badges'
              ? `<p class="muted mb-8">Mọi nội dung trong LOGOS giữ gọn 5 nhãn nhận thức trên bề mặt để dễ đọc, không tạo cảm giác chắc chắn giả tạo. Người học luôn có quyền phản biện cả bài học lẫn AI.</p>${badgeRows}${sourceLevelRows ? `<details class="acc mt-10"><summary><span>Chuẩn phân loại nguồn gốc 7 mức (trong chú thích kiểm chứng)</span></summary><div class="stack-sm mt-6">${sourceLevelRows}</div></details>` : ''}`
              : active === 'science'
                ? `<p class="muted mb-8">Các công cụ trong LOGOS không thiết kế theo cảm tính mà bám sát bằng chứng thực nghiệm trong khoa học nhận thức và tâm lý học giáo dục (mọi nguồn đều dẫn thẳng sang Google Scholar để tự kiểm chứng):</p>${sciRows}`
                : privacyHtml
            }
          </div>
          <div class="mt-14 ta-right">
            <button type="button" class="btn btn-primary btn-sm" data-act="closeModal">Đã rõ</button>
          </div>
        `);
      },

      renderCompetencyPanel(inModal) {
        const act = STORE.calcLearningActivity();
        const comp = STORE.evaluateCompetencies();
        const dueCards = STORE.dueRecallCount();
        const remainingLessons = Math.max(0, act.totalLessons - act.completedCount);
        const rubricLevels = [0, 1, 2, 3].map(lvl => DATA.COMPETENCY_RUBRIC[lvl]).filter(Boolean);

        const formatSourceMix = (c) => {
          const parts = [];
          if (c.engineCount) parts.push(`Máy kiểm chứng: ${c.engineCount}`);
          if (c.machinePracticeCount) parts.push(`Máy chấm luyện tập: ${c.machinePracticeCount}`);
          if (c.selfReportedCount) parts.push(`Tự đánh giá: ${c.selfReportedCount}`);
          return parts.length ? parts.join(' · ') : 'Chưa có lượt thực hành';
        };

        const cardsHtml = comp.competencies.map(c => `
          <div class="comp-card">
            <div class="between gap-6">
              <span class="ed-meta c-accent">${this.esc(c.code)}</span>
              <div class="row gap-6">
                ${c.hasEnoughData ? `<span class="badge ${this.esc(c.verificationCls)}">${this.esc(c.verificationLabel)}</span>` : ''}
                <span class="badge ${this.esc(c.rubric.cls)}">${this.esc(c.rubric.code)} · ${this.esc(c.rubric.label)}</span>
              </div>
            </div>
            <div class="t-14 fw-600 c-ink">${this.esc(c.name)}</div>
            <p class="muted t-12">${this.esc(c.criteria)}</p>
            ${c.hasEnoughData ? `
              <div class="stack-sm gap-4">
                <div class="between t-12">
                  <span class="muted">Lượt thực hành: <strong>${c.evidenceCount}</strong> (TB rubric: ${c.avgScore.toFixed(1)}/3 · ${this.esc(formatSourceMix(c))})</span>
                  <span class="mono fw-600">Mức ${c.level}/3</span>
                </div>
                <progress class="prog-bar" value="${c.level}" max="3" aria-label="${this.esc(c.name)}: Mức ${c.level} trên 3 (${this.esc(c.verificationLabel)})"></progress>
              </div>
            ` : `
              <div class="muted t-12">
                <strong>Chưa đủ dữ liệu</strong> (${c.evidenceCount}/${c.minRequired} lượt thực hành khác bài${c.evidenceCount ? ` · ${this.esc(formatSourceMix(c))}` : ''}) · Không vẽ thanh mức năng lực khi chưa đủ dữ liệu.
              </div>
            `}
            ${Array.isArray(c.evidences) && c.evidences.length > 0 ? `
              <details class="acc">
                <summary><span class="t-12">Xem ${c.evidences.length} lượt thực hành đã ghi nhận</span></summary>
                <div class="stack-sm gap-4 t-12 mt-4">
                  ${c.evidences.map(ev => {
                    const evMeta = STORE.getEvidenceVerificationMeta ? STORE.getEvidenceVerificationMeta(ev.verifiedBy) : { label: ev.verificationLabel || 'Tự đánh giá' };
                    return `
                    <div class="between gap-6">
                      <span class="c-ink2">${this.esc(ev.summary)} · <strong>${this.esc(evMeta.label)}</strong></span>
                      <span class="mono muted shrink-0">${ev.rubricScore}/3 · ${this.esc(ev.date)}</span>
                    </div>`;
                  }).join('')}
                </div>
              </details>
            ` : ''}
            <div class="between pt-4 gap-6">
              <span class="muted t-115">${this.esc(c.touchpoint)}</span>
              <button type="button" class="link-btn t-12 shrink-0" data-act="navigate" data-a="${this.esc(c.actionView)}" data-b="${this.esc(c.actionSub)}">${this.esc(c.actionLabel)}</button>
            </div>
          </div>
        `).join('');

        return `
          <div class="stack-md">
            <div class="tier-strip">
              <div class="tier-cell">
                <span class="kicker">Tầng 1 · Hoạt động học tập</span>
                <div class="t-18 fw-700 mono c-ink">${act.score}/100</div>
                <div class="muted t-115">Phản ánh mức độ tham gia &amp; luyện tập, <strong>không phải</strong> điểm thành thạo.</div>
              </div>
              <div class="tier-cell">
                <span class="kicker">Tầng 2 · Tiến độ học tập</span>
                <div class="t-18 fw-700 mono c-ink">${act.completedCount}/${act.totalLessons} bài</div>
                <div class="muted t-115">Còn ${remainingLessons} bài · ${dueCards} thẻ đến hạn · Không suy diễn tiến độ thành năng lực.</div>
              </div>
              <div class="tier-cell">
                <span class="kicker">Tầng 3 · Hồ sơ năng lực (theo nguồn)</span>
                <div class="t-18 fw-700 mono c-ink">${comp.assessedCount}/6 năng lực</div>
                <div class="muted t-115">${comp.hasAnyAssessed ? `${comp.demonstratedCount}/6 Mức 3 máy kiểm chứng · ${comp.totalEvidences} lượt (Máy kiểm chứng: ${comp.engineTotal} · Máy chấm luyện tập: ${comp.machinePracticeTotal} · Tự đánh giá: ${comp.selfReportedTotal}).` : 'Chưa đủ dữ liệu (cần ≥ 2 lượt thực hành khác bài/năng lực).'}</div>
              </div>
            </div>

            ${!comp.hasAnyAssessed ? `
              <div class="vbar-soft stack-sm gap-4">
                <strong class="t-14">Trạng thái: Chưa đủ dữ liệu thực hành để tổng hợp năng lực</strong>
                <p class="muted t-13">Hệ thống không vẽ thanh mức năng lực khi chưa có tối thiểu <strong>2 lượt thực hành khác bài</strong> cho ít nhất 1 năng lực. Thời gian ngồi xem, số bài bấm hoàn thành trống, độ dài câu chữ hay số lượt chat AI đều <strong>không</strong> được tính vào hồ sơ năng lực.</p>
              </div>
            ` : ''}

            <div class="comp-grid">
              ${cardsHtml}
            </div>

            <details class="acc" ${inModal ? '' : ''}>
              <summary><span>Rubric 4 mức (0–3), Phân loại nguồn xác minh &amp; Quy tắc chống đánh giá giả</span></summary>
              <div class="stack-sm mt-6 t-13">
                ${rubricLevels.map(r => `
                  <div><span class="badge ${this.esc(r.cls)}">${this.esc(r.code)} · ${this.esc(r.label)}</span> <span class="muted">${this.esc(r.desc)}</span></div>
                `).join('')}
                <div class="ed-sub t-125">
                  <strong>Phân loại 3 nguồn ghi nhận:</strong> (a) <strong>Tự đánh giá</strong> (tự tick rubric bài học hoặc tự điền cấu trúc Lab/Nhật ký/Di sản — không có máy chấm ngữ nghĩa; tự tick rubric bài học khóa trần tối đa Mức 2); (b) <strong>Luyện tập do máy chấm</strong> (điểm Brier theo đợt 5 câu hỏi); (c) <strong>Máy kiểm chứng</strong> (phản ví dụ được Máy Logic xác minh bằng thuật toán — chỉ nguồn này mới tính vào số năng lực Mức 3 được chứng minh).
                </div>
                <div class="ed-sub t-125">
                  <strong>Quy tắc chống đánh giá giả:</strong> (1) Yêu cầu tối thiểu 2 lượt thực hành từ 2 bài/tình huống khác nhau (lưu lặp lại cùng 1 mục không cộng dồn); (2) Không dùng thời gian đọc, số bài bấm hoàn thành rỗng, độ dài văn bản, số lượt bấm thẻ ôn hay số lượt chat AI làm dữ liệu năng lực; (3) AI chỉ gợi ý phản biện theo tiêu chí công khai, không tự nâng bậc năng lực; (4) Mức 3 không đồng nhất với “chuyên gia”.
                </div>
              </div>
            </details>
          </div>
        `;
      },

      openCompetencyModal() {
        this.flushActiveInputs();
        this.openModal(`
          <div class="between mb-10">
            <h3>Hệ thống 3 Tầng: Hoạt động, Tiến độ &amp; 6 Năng lực</h3>
            <button type="button" class="icon-btn" data-act="closeModal" aria-label="Đóng">✕</button>
          </div>
          ${this.renderCompetencyPanel(true)}
          <div class="mt-14 ta-right">
            <button type="button" class="btn btn-primary btn-sm" data-act="closeModal">Đóng</button>
          </div>
        `);
      },

      /* Cached diacritic-insensitive Global Search Index (rebuilt only on data pack change) */
      getSearchIndex() {
        const rev = (typeof STORE !== 'undefined' && STORE._dataRev) || 0;
        const cLen = DATA.CONCEPTS.length;
        const sLen = DATA.LAB_SCENARIOS.length;
        if (this._searchIndex && this._searchIndex.rev === rev && this._searchIndex.cLen === cLen && this._searchIndex.sLen === sLen) {
          return this._searchIndex.items;
        }
        const items = [];
        DATA.LESSON_ORDER.forEach(id => {
          const l = DATA.LESSONS[id];
          items.push({
            hay: this.normVi([l.id, l.module, l.title, l.enVi, l.originQ, l.depth.basic, l.depth.intermediate, l.depth.advanced].join(' ')),
            hit: { type: 'Bài học', title: `${l.id}: ${l.title}`, sub: l.module, kind: 'lesson', payload: l.id }
          });
        });
        DATA.CONCEPTS.forEach(c => {
          items.push({
            hay: this.normVi([c.vi, c.en, c.cat, c.origin, c.mech].join(' ')),
            hit: { type: 'Khái niệm', title: c.vi, sub: `${c.cat} · ${c.en}`, kind: 'concept', payload: c.id }
          });
        });
        Object.values(DATA.HERITAGE_TRADITIONS).forEach(tr => {
          tr.layers.forEach(ly => {
            items.push({
              hay: this.normVi([tr.name, ly.period, ly.title, ly.context, ly.core, ly.critique].join(' ')),
              hit: { type: 'Di sản · Phân tầng', title: ly.title, sub: `${tr.name} · ${ly.period}`, kind: 'hlayer', payload: `${tr.id}:${ly.id}` }
            });
          });
        });
        Object.values(DATA.HERITAGE_PROFILES).forEach(p => {
          items.push({
            hay: this.normVi([p.name, p.era, ...p.aspects.map(a => a.t)].join(' ')),
            hit: { type: 'Di sản · 10 Phương diện', title: p.name, sub: p.era, kind: 'hprofile', payload: p.id }
          });
        });
        DATA.HERITAGE_QUOTES.forEach(qt => {
          items.push({
            hay: this.normVi([qt.author, qt.vi, qt.en, qt.verifyNote].join(' ')),
            hit: { type: 'Trích dẫn', title: qt.author, sub: qt.vi.slice(0, 90) + '...', kind: 'hquote', payload: qt.id }
          });
        });
        DATA.LAB_SCENARIOS.forEach(sc => {
          items.push({
            hay: this.normVi([sc.tag, sc.title, sc.context].join(' ')),
            hit: { type: 'Thinking Lab', title: sc.title, sub: sc.tag, kind: 'labsc', payload: sc.id }
          });
        });
        this._searchIndex = { rev, cLen, sLen, items };
        return items;
      },

      /* Global Search across Lessons, Concepts, Heritage Traditions/Profiles/Quotes & Lab (diacritic-insensitive) */
      collectGlobalSearchHits(query) {
        const q = this.normVi(query);
        if (!q) {
          const hits = [];
          DATA.LESSON_ORDER.slice(0, 5).forEach(id => {
            const l = DATA.LESSONS[id];
            hits.push({ type: 'Bài học', title: `${l.id}: ${l.title}`, sub: l.module, kind: 'lesson', payload: l.id });
          });
          hits.push({ type: 'Công cụ', title: 'Xưởng Logic (Bảng chân trị, Biểu thức & Venn)', sub: '4 không gian tương tác', kind: 'view', payload: 'logic' });
          hits.push({ type: 'Công cụ', title: 'Phòng Thí nghiệm Tư duy (' + DATA.LAB_SCENARIOS.length + ' tình huống, Bayes, Pre-mortem & Hiệu chỉnh)', sub: '5 không gian thực chiến', kind: 'view', payload: 'lab' });
          return hits;
        }
        const idx = this.getSearchIndex();
        const hits = [];
        for (let i = 0; i < idx.length; i++) {
          if (idx[i].hay.includes(q)) {
            hits.push(idx[i].hit);
            if (hits.length >= 18) break;
          }
        }
        return hits;
      },

      renderGlobalSearchResults() {
        const hits = this.collectGlobalSearchHits(this.globalSearchQuery);
        if (!hits.length) return '<div class="muted py-10">Không tìm thấy nội dung phù hợp trong toàn bộ LOGOS.</div>';
        if (this.searchActiveIdx >= hits.length) this.searchActiveIdx = 0;
        return hits.map((h, idx) => `
          <button type="button" class="search-hit ${idx === this.searchActiveIdx ? 'active' : ''}" data-act="jumpFromSearch" data-a="${this.esc(h.kind)}" data-b="${this.esc(h.payload)}">
            <div class="between">
              <strong class="t-135 c-ink">${this.esc(h.title)}</strong>
              <span class="badge b-example">${this.esc(h.type)}</span>
            </div>
            <span class="muted t-12">${this.esc(h.sub)}</span>
          </button>
        `).join('');
      },

      openSearchModal() {
        this.searchActiveIdx = 0;
        const profileCount = Object.keys(DATA.HERITAGE_PROFILES).length;
        this.openModal(`
          <div class="between mb-8">
            <h3>Tìm kiếm Toàn cục LOGOS</h3>
            <button type="button" class="icon-btn" data-act="closeModal" aria-label="Đóng">✕</button>
          </div>
          <p class="muted mb-10">${DATA.LESSON_ORDER.length} bài · ${DATA.CONCEPTS.length} khái niệm · ${profileCount} hồ sơ Di sản · ${DATA.LAB_SCENARIOS.length} tình huống Lab (phím <span class="mono">/</span>, <span class="mono">↑↓</span> + <span class="mono">Enter</span>).</p>
          <input id="gs-input" class="input" type="search" aria-label="Tìm kiếm toàn cục LOGOS" value="${this.esc(this.globalSearchQuery)}" data-in="updateGlobalSearch" placeholder="Nhập có dấu hoặc không dấu (ví dụ: nguy bien, Bayes, tong nho, doc ngang...)" />
          <div id="gs-results" class="stack-sm gs-results-box">
            ${this.renderGlobalSearchResults()}
          </div>
        `);
        const inp = document.getElementById('gs-input');
        if (inp) { inp.focus(); inp.select(); }
      },

      updateGlobalSearch(val) {
        this.globalSearchQuery = val;
        this.searchActiveIdx = 0;
        const box = document.getElementById('gs-results');
        if (box) box.innerHTML = this.renderGlobalSearchResults();
      },

      jumpFromSearch(kind, payload) {
        this.closeModal();
        if (kind === 'lesson') { this.openLesson(payload); return; }
        if (kind === 'view') { this.navigate(payload); return; }
        if (kind === 'concept') { this.openConceptFromLesson(payload); return; }
        if (kind === 'hlayer') {
          const [trId, lyId] = payload.split(':');
          this.heritageTraditionId = trId;
          this.heritageLayerId = lyId;
          this.navigate('heritage', { sub: 'stratify' });
          return;
        }
        if (kind === 'hprofile') {
          this.profileCompareMode = false;
          this.profileId = payload;
          this.navigate('heritage', { sub: 'aspects' });
          return;
        }
        if (kind === 'hquote') {
          this.activeQuoteReflectId = payload;
          this.navigate('heritage', { sub: 'quotes' });
          return;
        }
        if (kind === 'labsc') {
          this.labTab = 'scenarios';
          this.labScenarioId = payload;
          this.navigate('lab');
        }
      },

      /* Safe critique modal lookup by key (avoids quote-escaping bugs) */
      openCritiqueByKey(key) {
        const map = {
          logic_workshop: 'Xưởng Logic (Bảng chân trị, Biểu thức & Tam đoạn luận)',
          lab_ai: 'Phản hồi Gia sư AI Socratic (Thinking Lab)',
          lab_bayes: 'Bộ Mô phỏng Bayes & Tần suất Tự nhiên',
          lab_premortem: 'Xưởng Tiền tử thi & Ma trận Quyết định',
          general: 'Phản biện chung hệ thống LOGOS'
        };
        if (!map[key]) {
          const labSc = DATA.LAB_SCENARIOS.find(x => x.id === key);
          if (labSc) map[key] = `Phòng Thí nghiệm: ${labSc.title}`;
        }
        let label = map[key];
        if (!label && hasOwnKey(DATA.LESSONS, key)) {
          label = `Bài học ${key}: ${DATA.LESSONS[key].title}`;
        }
        if (!label && hasOwnKey(DATA.HERITAGE_PROFILES, key)) {
          label = `Hồ sơ 10 phương diện: ${DATA.HERITAGE_PROFILES[key].name}`;
        }
        if (!label) {
          for (const tr of Object.values(DATA.HERITAGE_TRADITIONS)) {
            const ly = tr.layers.find(x => x.id === key);
            if (ly) { label = `Phân tầng ${tr.name} — ${ly.title}`; break; }
          }
        }
        if (!label) {
          const hq = DATA.HERITAGE_QUOTES.find(x => x.id === key);
          if (hq) label = `Trích dẫn & Kiểm chứng: ${hq.author}`;
        }
        if (!label && typeof key === 'string' && key.startsWith('concept:')) {
          const cid = key.slice(8);
          const cObj = DATA.CONCEPTS.find(x => x.id === cid);
          if (cObj) label = `Thư viện Tri thức: ${cObj.vi}`;
        }
        label = label || 'Nội dung LOGOS';
        this.openModal(`
          <div class="between mb-8">
            <h3>Phản biện Bài học / AI</h3>
            <button type="button" class="icon-btn" data-act="closeModal" aria-label="Đóng">✕</button>
          </div>
          <p class="muted mb-12">Không có bài học, giáo trình hay câu trả lời AI nào được miễn trừ phản biện. Nhận định của bạn sẽ được lưu vào <strong>Hồ sơ Phản biện</strong>.</p>
          <div class="stack-sm">
            <div>
              <label class="flabel" for="cr-target">Đối tượng bạn phản biện</label>
              <input id="cr-target" class="input" value="${this.esc(label)}" />
            </div>
            <div>
              <label class="flabel" for="cr-type">Khía cạnh phát hiện</label>
              <select id="cr-type" class="select">
                <option value="Giả định ẩn / Lập luận chưa chặt">Giả định ẩn / Lập luận chưa chặt</option>
                <option value="Thiếu góc nhìn đối lập / Chưa Steelman">Thiếu góc nhìn đối lập / Chưa Steelman</option>
                <option value="Cần kiểm chứng lại nguồn / Bối cảnh lịch sử">Cần kiểm chứng lại nguồn / Bối cảnh lịch sử</option>
                <option value="AI định hướng / Áp đặt khung nhìn">AI định hướng / Áp đặt khung nhìn</option>
              </select>
            </div>
            <div>
              <label class="flabel" for="cr-body">Lập luận phản biện &amp; Giả thuyết thay thế của bạn</label>
              <textarea id="cr-body" class="textarea" placeholder="Nêu rõ điểm chưa thuyết phục, phản ví dụ hoặc nguồn đối chiếu khác..."></textarea>
            </div>
            <div class="row jc-end mt-6">
              <button type="button" class="btn btn-sm" data-act="closeModal">Hủy</button>
              <button type="button" class="btn btn-primary btn-sm" data-act="saveCritique">Lưu vào Hồ sơ Phản biện</button>
            </div>
          </div>
        `);
      },

      saveCritique() {
        if (typeof this.blockIfRestorePending === 'function' && this.blockIfRestorePending()) return;
        const target = (document.getElementById('cr-target')?.value || '').trim();
        const type = document.getElementById('cr-type')?.value || '';
        const body = (document.getElementById('cr-body')?.value || '').trim();
        if (!body) {
          this.toast('Vui lòng nhập nội dung phản biện của bạn.');
          return;
        }
        STORE.state.critiques.unshift({
          id: STORE.uid('cr'),
          date: STORE.localDateKey(),
          target: target || 'Nội dung LOGOS',
          type,
          body
        });
        this.flushActiveInputs();
        STORE.save();
        this.closeModal();
        this.toast('Đã lưu vào Hồ sơ Phản biện.');
        this.render();
      }
});
