'use strict';

/* =========================================================================
   UI LEARN (1/2): Tuyên ngôn Tư tưởng, Bảng điều khiển nhanh & Ôn tập Trang chủ
   ========================================================================= */
Object.assign(UI, {
      /* =======================================================================
         VIEW 1: TƯ TƯỞNG & KHỞI NGUYÊN (DEFAULT HOME VIEW — FULL MANIFESTO)
         ======================================================================= */
      renderQuickDashboard() {
        const s = STORE.state;
        const customBeliefCount = s.journal.filter(j => j.id !== 'j_seed').length;
        const artifacts = customBeliefCount + s.reflections.length + s.critiques.length + s.heritageWorks.length + s.customLabCases.length + s.premortems.length;
        const ob = s.onboarding || { goal: '', done: false };
        const goalTracks = {
          logic: { label: 'Logic & Tranh luận chặt chẽ', lessons: ['L1', 'L2', 'L7', 'L14'], tool: 'logic', toolLabel: 'Xưởng Logic' },
          bias: { label: 'Chống Thiên kiến & Tin giả', lessons: ['L3', 'L5', 'L8', 'L13'], tool: 'lab', toolLabel: 'Thinking Lab' },
          decision: { label: 'Xác suất & Ra quyết định', lessons: ['L6', 'L10', 'L11', 'L12', 'L13'], tool: 'lab', toolLabel: 'Mô phỏng Bayes' },
          heritage: { label: 'Di sản & Đạo đức Trí tuệ', lessons: ['L4', 'L9', 'L14'], tool: 'heritage', toolLabel: 'Di sản Tư tưởng' }
        };
        const hasActivity = s.completed.length > 0 || artifacts > 0 || Object.keys(s.recallState).length > 0;
        if (!hasActivity && !ob.done) {
          const picked = ob.goal && goalTracks[ob.goal];
          return `
            <div class="vbar-primary stack-sm gap-10">
              <div class="between">
                <div>
                  <span class="kicker c-accent">Khởi động Thích ứng</span>
                  <h3 class="t-17 mt-2">Bạn muốn rèn kỹ năng nào trước?</h3>
                </div>
                <button type="button" class="link-btn muted t-12" data-act="dismissOnboarding">Bỏ qua</button>
              </div>
              <div class="row gap-6">
                ${Object.entries(goalTracks).map(([k, t]) => `<button type="button" id="ob-goal-${UI.esc(k)}" class="btn btn-sm ${ob.goal === k ? 'btn-primary' : ''}" data-act="setOnboardingGoal" data-a="${UI.esc(k)}">${this.esc(t.label)}</button>`).join('')}
              </div>
              ${picked ? `
                <div class="ed-sub gap-8 t-135">
                  <div><strong>Lộ trình gợi ý:</strong> ${picked.lessons.map(lid => `<button type="button" class="chip" data-act="openLesson" data-a="${UI.esc(lid)}">${lid}: ${this.esc((DATA.LESSONS[lid]?.title || '').split('—')[0].trim())}</button>`).join(' → ')}</div>
                  <div class="row gap-6">
                    <button type="button" class="btn btn-primary btn-sm" data-act="openLesson" data-a="${UI.esc(picked.lessons[0])}">Bắt đầu ngay với ${picked.lessons[0]} →</button>
                    <button type="button" class="btn btn-sm" data-act="navigate" data-a="${UI.esc(picked.tool)}">Mở ${this.esc(picked.toolLabel)}</button>
                  </div>
                </div>
              ` : '<p class="muted t-125">Chọn 1 mục tiêu để gợi ý thứ tự bài học phù hợp (có thể đổi bất cứ lúc nào).</p>'}
            </div>
          `;
        }
        if (!hasActivity) return '';

        const act = STORE.calcLearningActivity(s);
        const comp = STORE.evaluateCompetencies(s);
        const total = act.totalLessons;
        const doneCount = act.completedCount;
        const pct = act.progressPct;
        const dueCards = STORE.dueRecallCount();
        const nextId = DATA.LESSON_ORDER.find(id => !s.completed.includes(id));
        const compBadgeText = comp.hasAnyAssessed
          ? `${comp.assessedCount}/6 năng lực (≥2 bằng chứng)`
          : 'Chưa đủ bằng chứng';

        return `
          <div class="vbar-soft stack-sm gap-10">
            <div class="between">
              <div class="row gap-8">
                <span class="kicker c-accent">Nhịp học</span>
                <span class="muted t-125">Tiến độ: <strong>${doneCount}/${total} bài (${pct}%)</strong> · Chỉ số hoạt động học tập: <strong>${act.score}/100</strong> <span class="t-115">(tham gia, không phải thành thạo)</span></span>
              </div>
              <button type="button" class="link-btn" data-act="toggleQuickDash">
                ${this.quickDashCollapsed ? 'Mở ↓' : 'Thu gọn ↑'}
              </button>
            </div>
            ${this.quickDashCollapsed ? '' : `
              <progress class="prog-bar" value="${pct}" max="100" aria-label="Tiến độ hoàn thành ${pct}%"></progress>
              <div class="between t-125">
                <span class="muted">Năng lực được chứng minh: <strong>${compBadgeText}</strong> · ${artifacts} ghi chép</span>
                <button type="button" class="link-btn t-12" data-act="openCompetencyModal">Xem 6 năng lực &amp; Rubric →</button>
              </div>
              <div class="row gap-6">
                ${nextId ? `<button type="button" class="btn btn-primary btn-sm" data-act="openLesson" data-a="${UI.esc(nextId)}">Học tiếp ${nextId} →</button>` : ''}
                ${dueCards > 0 ? `<button type="button" class="btn btn-sm" data-act="navigate" data-a="journal" data-b="recall">Ôn ${dueCards} thẻ</button>` : ''}
                <button type="button" class="btn btn-sm" data-act="navigate" data-a="logic">Xưởng Logic</button>
                <button type="button" class="btn btn-sm" data-act="navigate" data-a="lab">Thinking Lab</button>
                <button type="button" class="btn btn-sm" data-act="navigate" data-a="journal">Nhật ký</button>
              </div>
            `}
          </div>
        `;
      },

      pickHomeRecallCard() {
        const now = Date.now();
        const due = STORE.allRecallCards().filter(c => {
          const r = STORE.state.recallState[c.id];
          return !r || !r.nextReview || r.nextReview <= now;
        });
        if (!due.length) return null;
        if (this.homeRecallCardId) {
          const existing = due.find(c => c.id === this.homeRecallCardId);
          if (existing) return existing;
        }
        // Prefer user-created cards or cards tied to completed lessons first
        const doneSet = new Set(STORE.state.completed);
        const prioritized = due.find(c => c.custom || (c.topic && doneSet.has(c.topic.split(' ')[0])));
        const chosen = prioritized || due[0];
        this.homeRecallCardId = chosen.id;
        return chosen;
      },

      renderAutoRecallWidget() {
        if (this.homeRecallHidden) return '';
        const s = STORE.state;
        const started = s.completed.length > 0 || s.customRecallCards.length > 0 || Object.keys(s.recallState || {}).length > 0;
        if (!started) return '';
        const dueCount = STORE.dueRecallCount();
        if (dueCount === 0) return '';
        const card = this.pickHomeRecallCard();
        if (!card) return '';
        const intervals = this.calcRecallIntervals(card.id);

        return `
          <div class="vbar-soft stack-sm">
            <div class="between">
              <span class="kicker c-accent">Ôn nhanh · ${dueCount} thẻ đến hạn</span>
              <div class="row gap-10">
                <button type="button" class="link-btn t-12" data-act="navigate" data-a="journal" data-b="recall">Mở bộ thẻ</button>
                <button type="button" class="link-btn t-12 c-muted" data-act="hideHomeRecall">Ẩn</button>
              </div>
            </div>
            <div class="ed-meta">${this.esc(card.topic)}</div>
            <label class="t-15 fw-600 c-ink lh-145" for="home-rc-draft">
              ${this.esc(card.q)}
            </label>
            <textarea id="home-rc-draft" class="textarea textarea-xs" placeholder="Tự diễn giải 1–2 câu bằng lời bạn...">${this.esc(this.homeRecallDraft)}</textarea>
            ${!this.homeRecallRevealed ? `
              <div class="between">
                <button type="button" class="btn btn-primary btn-sm" data-act="revealHomeRecall">Xem đáp án</button>
                <button type="button" class="btn btn-sm" data-act="skipHomeRecall">Thẻ khác ↻</button>
              </div>
            ` : `
              <div class="ed-sub">
                <strong class="t-135">Điểm cốt lõi:</strong>
                <p class="prose t-135">${this.esc(card.a)}</p>
                <div class="row">
                  <span class="muted t-12">Mức nhớ:</span>
                  <button type="button" class="btn btn-sm" data-act="rateHomeRecall" data-a="${UI.esc(card.id)}" data-b="hard">Còn mờ (${intervals.hard}n)</button>
                  <button type="button" class="btn btn-sm" data-act="rateHomeRecall" data-a="${UI.esc(card.id)}" data-b="good">Cơ bản (${intervals.good}n)</button>
                  <button type="button" class="btn btn-primary btn-sm" data-act="rateHomeRecall" data-a="${UI.esc(card.id)}" data-b="easy">Tốt (${intervals.easy}n)</button>
                </div>
              </div>
            `}
          </div>
        `;
      },

      setOnboardingGoal(goal) {
        STORE.state.onboarding = { goal, done: false };
        STORE.save({ light: true });
        this.render({ preserveFocus: true });
      },

      dismissOnboarding() {
        STORE.state.onboarding = Object.assign({}, STORE.state.onboarding || {}, { done: true });
        STORE.save();
        this.render();
      },

      revealHomeRecall() {
        this.homeRecallDraft = document.getElementById('home-rc-draft')?.value || '';
        this.homeRecallRevealed = true;
        this.render();
      },

      skipHomeRecall() {
        const now = Date.now();
        const due = STORE.allRecallCards().filter(c => {
          const r = STORE.state.recallState[c.id];
          return !r || !r.nextReview || r.nextReview <= now;
        });
        if (due.length > 1) {
          const idx = due.findIndex(c => c.id === this.homeRecallCardId);
          this.homeRecallCardId = due[(idx + 1) % due.length].id;
        }
        this.homeRecallRevealed = false;
        this.homeRecallDraft = '';
        this.render();
      },

      rateHomeRecall(cardId, grade) {
        const updated = STORE.rateRecallCard(cardId, grade);
        this.homeRecallCardId = null;
        this.homeRecallRevealed = false;
        this.homeRecallDraft = '';
        this.toast(`Đã hẹn ôn thẻ này sau ${updated.days} ngày.`);
        this.render();
      },

      viewManifesto() {
        const lessonIds = DATA.LESSON_ORDER;
        const nextId = lessonIds.find(id => !STORE.state.completed.includes(id));
        const customJournalCount = STORE.state.journal.filter(j => j && j.id !== 'j_seed').length;
        const totalJournal = customJournalCount + STORE.state.reflections.length;
        const dueCards = STORE.dueRecallCount();
        const pulseAction = nextId
          ? `<button type="button" class="link-btn" data-act="openLesson" data-a="${UI.esc(nextId)}">Tiếp tục học (${nextId}) →</button>`
          : dueCards > 0
            ? `<button type="button" class="link-btn" data-act="navigate" data-a="journal" data-b="recall">Ôn tập chủ động (${dueCards} thẻ) →</button>`
            : `<button type="button" class="link-btn" data-act="navigate" data-a="lab">Vào Phòng Thí nghiệm Tư duy →</button>`;

        return `
          <article class="stack">
            <!-- Compact Learning Pulse -->
            <div class="pulse-bar">
              <div class="pulse-stats">
                <span>Bài đã học: <strong>${STORE.state.completed.length}/${lessonIds.length}</strong></span>
                <span>Nhật ký tư duy: <strong>${totalJournal}</strong></span>
                <span>Thẻ đến hạn: <strong>${dueCards}/${STORE.allRecallCards().length}</strong></span>
              </div>
              ${pulseAction}
            </div>

            ${this.renderQuickDashboard()}
            ${this.renderAutoRecallWidget()}

            <!-- Title & Epigraph -->
            <header class="stack-md">
              <div>
                <div class="kicker">Tư tưởng nền tảng của LOGOS</div>
                <h1 class="page-title">HỌC ĐỂ HIỂU. HỌC ĐỂ SÁNG TỎ. HỌC ĐỂ LÀM NGƯỜI.</h1>
              </div>
              <blockquote class="epigraph m-0">
                “Một cuộc đời không được suy xét thì không đáng sống.”
                <span class="epigraph-src">— Socrates, theo Plato, <em>Apology</em> 38a (diễn ý · đối thoại sớm của Plato; phân biệt Socrates lịch sử với học thuyết riêng của Plato)</span>
              </blockquote>
              <div class="pillars-grid">
                <div class="pillar-item">
                  <span class="pillar-num">I · Hiểu tận gốc</span>
                  <span class="pillar-title">Truy nguyên bản chất</span>
                  <span class="pillar-desc">Đi từ vấn đề gốc và bằng chứng, không học vẹt định nghĩa.</span>
                </div>
                <div class="pillar-item">
                  <span class="pillar-num">II · Sáng tỏ lập luận</span>
                  <span class="pillar-title">Kiểm định &amp; Hiệu chỉnh</span>
                  <span class="pillar-desc">Soi cấu trúc logic, tỷ lệ nền Bayes và các điểm mù nhận thức.</span>
                </div>
                <div class="pillar-item">
                  <span class="pillar-num">III · Làm người tự chủ</span>
                  <span class="pillar-title">Công bằng trí tuệ</span>
                  <span class="pillar-desc">Tôn trọng di sản nhưng không giáo điều; sẵn sàng đổi ý trước chứng cứ tốt hơn.</span>
                </div>
              </div>
            </header>

            <hr class="hairline" />

            <!-- Section 1 -->
            <section class="stack-md">
              <h2 class="sec-title">1. Học tập rốt cuộc là để làm gì?</h2>
              <div class="prose">
                <p>Chúng ta học không chỉ để có thêm kiến thức, đạt được thành tựu hay tìm kiếm một vị trí tốt hơn trong xã hội.</p>
                <p>Chúng ta học để hiểu thế giới mình đang sống, hiểu những con người xung quanh và hiểu chính bản thân mình.</p>
                <p><strong>Và sâu xa hơn, chúng ta học để làm người.</strong></p>
                <p>Trong lịch sử tư tưởng Đông và Tây, giáo dục từ lâu đã được đặt trong mối liên hệ với sự hình thành con người, phẩm chất, trí tuệ và cách con người sống trong cộng đồng.</p>
              </div>

              <div class="vbar-soft stack-sm prose">
                <p><strong>Ở phương Tây</strong>, từ <em>Education</em> có nguồn gốc từ tiếng Latinh, gắn với những ý nghĩa như nuôi dưỡng, giáo dưỡng và dẫn dắt sự phát triển của con người. Trong bối cảnh thành bang (<em>polis</em>) Hy Lạp cổ đại, <em>Paideia</em> hướng đến việc hình thành nhân cách công dân toàn diện — tuy nhiên trong lịch sử, mô hình này chỉ dành cho công dân nam giới tự do (loại trừ phụ nữ, nô lệ và ngoại kiều), nên không đồng nhất hoàn toàn với giáo dục khai phóng bình đẳng hiện đại.</p>
              </div>

              <div class="vbar-soft stack-sm prose">
                <p><strong>Ở phương Đông</strong>, chữ Hán <strong>教育 (Giáo dục)</strong> gồm:</p>
                <ul class="list-pad-y">
                  <li><strong>教 (Giáo):</strong> Dạy bảo, hướng dẫn, truyền đạt và làm gương.</li>
                  <li><strong>育 (Dục):</strong> Nuôi dưỡng, chăm sóc và giúp trưởng thành.</li>
                </ul>
                <p>Trong Nho học, việc học không chỉ nhằm tích lũy tri thức mà còn là con đường tu dưỡng bản thân. Một khái niệm đặc biệt quan trọng là <strong>仁 (Nhân)</strong> – lòng nhân ái, nhân từ và phẩm chất đạo đức trong quan hệ giữa người với người.</p>
                <p>Chữ 仁 được cấu tạo từ bộ Nhân đứng 亻 và chữ Nhị 二. Cấu tạo ấy có thể gợi mở một hình ảnh triết học thú vị về con người trong quan hệ với người khác, nhưng không nên xem đó là định nghĩa từ nguyên chắc chắn của chữ.</p>
                <p>Khổng Tử đặt trọng tâm vào việc tu dưỡng Nhân, biết tự xét mình và đối xử với người khác bằng sự tôn trọng. Khi đọc truyền thống này, cần tách bạch lời dạy thời Xuân Thu trong <em>Luận Ngữ</em> (do học trò biên tập qua nhiều thế hệ) khỏi các tầng thể chế hóa của Hán Nho và Tống–Minh Nho về sau.</p>
              </div>

              <div class="vbar-primary prose">
                <p>Nhìn từ những truyền thống ấy, ta có thể nhận ra một điểm gặp gỡ đáng suy ngẫm: <strong>Giáo dục không chỉ giúp con người biết nhiều hơn, mà còn góp phần hình thành con người mà họ sẽ trở thành.</strong></p>
              </div>
            </section>

            <hr class="hairline" />

            <!-- Section 2: 7 Thinkers -->
            <section class="stack-md">
              <div>
                <h2 class="sec-title">2. Những tư tưởng lớn về sự học và làm người</h2>
                <p class="prose mt-8">Qua hàng nghìn năm, nhiều nhà tư tưởng, triết gia và nhà giáo dục đã để lại những lời nhắc nhở sâu sắc về tri thức, sự tự nhận thức và phẩm chất con người.</p>
              </div>

              <div class="stack-md">
                ${DATA.MANIFESTO_THINKERS.map(t => `
                  <div class="vbar-soft stack-sm">
                    <h3 class="t-18">${this.esc(t.name)}</h3>
                    <p class="prose t-145">${this.esc(t.body)}</p>
                  </div>
                `).join('')}
              </div>

              <div class="vbar-soft between">
                <div class="mw-490">
                  <div class="t-135 fw-600 c-ink">Nguyên tắc II-B — Tôn trọng nhưng không thần tượng hóa</div>
                  <p class="muted mt-2">Tôn trọng người đi trước không đồng nghĩa với việc giao phó tư duy của mình. Mọi học thuyết lớn đều cần được xét cả giá trị lẫn giới hạn lịch sử.</p>
                </div>
                <button type="button" class="btn btn-sm" data-act="navigate" data-a="heritage">Di sản tư tưởng</button>
              </div>
            </section>

            <hr class="hairline" />

            <!-- Section 3 -->
            <section class="stack-md">
              <h2 class="sec-title">3. Vì sao chúng ta cần học cách tư duy?</h2>
              <div class="prose">
                <p>Mỗi ngày, chúng ta đưa ra vô số quyết định, hình thành những niềm tin, đánh giá người khác và phản ứng trước những sự việc xảy ra.</p>
                <p>Nhưng liệu chúng ta đã thực sự hiểu những điều mình đang tin tưởng? Liệu những nhận định của chúng ta dựa trên bằng chứng, lý lẽ hay đôi khi chỉ là cảm xúc, thói quen và những định kiến chưa từng được xem xét?</p>
                <p>Không phải mọi điều ta nghĩ đều đúng. Không phải điều ta tin lâu năm đều có căn cứ. Và không phải điều được nhiều người đồng tình thì nhất thiết là sự thật.</p>
                <p><strong>Đó là lý do chúng ta cần học cách tư duy.</strong></p>
              </div>

              <div class="grid-2">
                <blockquote class="epigraph m-0 t-165">
                  “Nếu một người bắt đầu bằng những điều chắc chắn, người ấy sẽ kết thúc trong nghi ngờ; nhưng nếu người ấy bằng lòng bắt đầu bằng những nghi ngờ, người ấy sẽ kết thúc trong sự chắc chắn.”
                  <span class="epigraph-orig">“If a man will begin with certainties, he shall end in doubts; but if he will be content to begin with doubts, he shall end in certainties.”</span>
                  <span class="epigraph-src">— Francis Bacon, <em>The Advancement of Learning</em> (1605) ${this.badge('verified')}</span>
                </blockquote>
                <blockquote class="epigraph m-0 t-165">
                  “Rất nhiều người tưởng mình đang tư duy khi họ chỉ đơn thuần là đang sắp xếp lại các định kiến của mình.”
                  <span class="epigraph-orig">“A great many people think they are thinking when they are merely rearranging their prejudices.”</span>
                  <span class="epigraph-src">— Gán nhầm cho William James (bản in sớm nhất: <em>Zion’s Herald</em>, 1906 · <span class="mono">UNVERIFIED</span> cho việc gán tên) ${this.badge('debated')}</span>
                </blockquote>
              </div>
            </section>

            <hr class="hairline" />

            <!-- Section 4 -->
            <section class="stack-md">
              <h2 class="sec-title">4. Tư duy sáng rõ mang lại điều gì?</h2>
              <div class="stack-md">
                ${DATA.MANIFESTO_BENEFITS.map(b => `
                  <div class="vbar-soft stack-sm gap-6">
                    <h3 class="t-175">${this.esc(b.title)}</h3>
                    <div class="prose t-145">${this.renderParas(b.text)}</div>
                  </div>
                `).join('')}
              </div>

              <div class="vbar-accent stack-sm mt-4">
                <strong class="t-145 c-ink">Hai cái bẫy của chính người học tư duy</strong>
                <p class="prose t-14"><strong>1. Tê liệt Phân tích:</strong> Các khung phân tích trong LOGOS là la bàn giúp hành động sáng suốt, không phải chiếc phanh kéo cứng mọi quyết định. Hãy dùng phân tích sâu cho quyết định lớn, khó đảo ngược — còn với việc nhỏ có thể sửa sai, hãy kết hợp <strong>Tổng hợp &amp; Sáng tạo</strong> bằng những thử nghiệm nhỏ sớm ngoài đời thực.</p>
                <p class="prose t-14"><strong>2. Ảo giác Miễn nhiễm (Bias Blind Spot):</strong> Biết gọi tên hàng chục ngụy biện và thiên kiến <em>không</em> tự động làm ta miễn nhiễm với chúng; nghiên cứu thực nghiệm (Pronin et al., 2002; West, Meserve &amp; Stanovich, 2012) cho thấy năng lực tư duy phân tích cao không làm giảm Điểm mù Thiên kiến và trong một số khảo sát còn đi kèm khoảng cách tự đánh giá mình khách quan hơn người khác rộng hơn (dù cơ chế giải thích vẫn cần nghiên cứu thêm). Hãy luôn soi kính lúp phản biện vào chính mình trước.</p>
                <div class="ta-right mt-2">
                  <button type="button" class="btn btn-sm" data-act="openLesson" data-a="L11">Đọc Bài L11 →</button>
                </div>
              </div>
            </section>

            <hr class="hairline" />

            <!-- Section 5: 6 Interactive Self-Reflection Questions -->
            <section class="stack-md">
              <div>
                <h2 class="sec-title">5. Hành trình này bắt đầu từ đâu?</h2>
                <p class="prose mt-6">Hãy bắt đầu từ những câu hỏi rất gần gũi. Nhấn vào bất kỳ câu hỏi nào bên dưới để tự suy ngẫm và lưu trực tiếp vào <strong>Nhật ký Tư duy</strong>:</p>
              </div>
              <div class="stack-sm">
                ${DATA.MANIFESTO_QUESTIONS.map(q => {
                  const isOpen = this.activeManifestoQ === q.id;
                  const savedCount = STORE.state.reflections.filter(r => r.qId === q.id).length;
                  return `
                    <div class="q-prompt ${isOpen ? 'active' : ''}">
                      <button type="button" class="q-trigger" aria-expanded="${isOpen ? 'true' : 'false'}" data-act="toggleManifestoQ" data-a="${UI.esc(q.id)}">
                        <span>${this.esc(q.text)}</span>
                        <span class="hint">${savedCount > 0 ? `Đã ghi (${savedCount}) · ` : ''}${isOpen ? 'Đóng' : 'Suy ngẫm →'}</span>
                      </button>
                      ${isOpen ? `
                        <div class="stack-sm mt-10">
                          <textarea id="mq-input-${this.esc(q.id)}" class="textarea" aria-label="${this.esc(q.text)}" placeholder="Viết suy ngẫm trung thực của bạn cho câu hỏi này...">${this.esc(this.manifestoDrafts[q.id] || '')}</textarea>
                          <div class="between">
                            <span class="muted">Lưu trực tiếp vào Nhật ký Tư duy của bạn.</span>
                            <button type="button" class="btn btn-primary btn-sm" data-act="saveManifestoReflection" data-a="${UI.esc(q.id)}">Lưu suy ngẫm</button>
                          </div>
                        </div>
                      ` : ''}
                    </div>
                  `;
                }).join('')}
              </div>
              <p class="prose">Đừng vội tìm một câu trả lời để ghi nhớ. Hãy dành thời gian tìm hiểu vấn đề, chất vấn những giả định và tự xây dựng sự hiểu biết của mình.</p>

              <blockquote class="epigraph m-0 mt-4 t-17">
                “Mọi điều sáng suốt đều đã được nghĩ ra, ta chỉ cần cố gắng suy nghĩ lại nó một lần nữa.”
                <span class="epigraph-orig">Nguyên văn Đức (<span class="mono">PRIMARY</span>): “Alles Gescheite ist schon gedacht worden, man muß nur versuchen, es noch einmal zu denken.”</span>
                <span class="epigraph-src">— Johann Wolfgang von Goethe, <em>Wilhelm Meisters Wanderjahre</em> (1829; in lại trong <em>Maximen und Reflexionen</em>, 1833) · Bản tiếng Anh dài hơn phổ biến trên mạng là diễn giải mở rộng (<span class="mono">PARAPHRASE</span>) ${this.badge('verified')}</span>
              </blockquote>
            </section>

            <hr class="hairline" />

            <!-- Section 6 & Closing Manifesto -->
            <section class="stack-md">
              <h2 class="sec-title">6. Đây không phải nơi áp đặt bạn phải nghĩ gì</h2>
              <div class="prose">
                <p>Đây là nơi bạn được khuyến khích đặt câu hỏi, khám phá tri thức, phân tích lập luận, nhận diện thiên kiến và xem xét những quan điểm khác nhau.</p>
                <p>Bạn có quyền bất đồng với nội dung được trình bày. Bạn có quyền đặt câu hỏi với tác giả, nghiên cứu và cả những điều được giảng dạy tại đây.</p>
                <p>Điều quan trọng không phải là bạn đồng ý với một kết luận có sẵn, mà là bạn có thể giải thích vì sao mình đi đến kết luận ấy, căn cứ của nó là gì và liệu mình có sẵn sàng thay đổi khi gặp bằng chứng tốt hơn hay không.</p>
              </div>

              <blockquote class="epigraph m-0 t-17">
                “Nếu tất cả mọi người đều nghĩ giống nhau, thì chắc chắn có ai đó đang không suy nghĩ.”
                <span class="epigraph-orig">“If everyone is thinking alike, then somebody isn't thinking.”</span>
                <span class="epigraph-src">— Thường gắn tên George S. Patton (tiền thân xác minh: Walter Lippmann, <em>The Stakes of Diplomacy</em>, 1915 · <span class="mono">DISPUTED</span>) ${this.badge('debated')}</span>
              </blockquote>

              <div class="vbar-primary stack-sm mt-4">
                <div class="kicker c-ink">HỌC ĐỂ HIỂU – HỌC ĐỂ SÁNG TỎ – HỌC ĐỂ LÀM NGƯỜI.</div>
                <div class="prose">
                  <p>Học để hiểu biết thế giới. Học để nhìn nhận sự vật sáng tỏ. Tu dưỡng để biết sống tử tế, có trách nhiệm và tôn trọng con người.</p>
                  <p>Học để không ngừng hoàn thiện bản thân, không ngừng khám phá những điều chưa biết và không ngừng mở rộng khả năng thấu hiểu cuộc sống.</p>
                  <p>Bởi giá trị của sự học không chỉ nằm ở những gì chúng ta biết, mà còn ở việc những hiểu biết ấy giúp chúng ta trở thành người như thế nào.</p>
                  <p><strong>Học tập là hành trình suốt đời. Và làm người cũng vậy.</strong></p>
                </div>
              </div>

              <div class="row mt-4">
                <button type="button" class="btn btn-primary" data-act="navigate" data-a="path">Vào lộ trình ${DATA.MODULES.length} phân hệ →</button>
                <button type="button" class="btn" data-act="navigate" data-a="heritage" data-b="quotes">Đối chiếu trích dẫn</button>
                <button type="button" class="btn" data-act="navigate" data-a="journal">Nhật ký &amp; Ôn tập</button>
              </div>

              <hr class="hairline" />

              <!-- Final Closing Epigraph: Diogenes -->
              <blockquote class="epigraph m-0 t-18">
                “Một tư tưởng nguyên bản đáng giá bằng một nghìn câu trích dẫn vô hồn.”
                <span class="epigraph-orig">“One original thought is worth a thousand mindless quotings.”</span>
                <span class="epigraph-src">— Gán cho Diogenes phái Khuyển Nho (<span class="mono">UNVERIFIED</span> · chưa thấy nguyên văn Hy Lạp cổ — <button type="button" class="link-btn" data-act="navigate" data-a="heritage" data-b="quotes">xem kiểm chứng nguồn</button>) ${this.badge('debated')}</span>
              </blockquote>
            </section>
          </article>
        `;
      },

      toggleManifestoQ(qId) {
        this.flushActiveInputs();
        this.activeManifestoQ = this.activeManifestoQ === qId ? null : qId;
        this.render();
      },

      saveManifestoReflection(qId) {
        const q = DATA.MANIFESTO_QUESTIONS.find(x => x.id === qId);
        const text = (document.getElementById('mq-input-' + qId)?.value || '').trim();
        if (!text) {
          this.toast('Hãy viết suy ngẫm của bạn trước khi lưu.');
          return;
        }
        STORE.state.reflections.unshift({
          id: STORE.uid('rf'),
          date: STORE.localDateKey(),
          qId,
          question: q ? q.text : '',
          answer: text
        });
        delete this.manifestoDrafts[qId];
        STORE.save();
        this.activeManifestoQ = null;
        this.toast('Đã lưu suy ngẫm vào Nhật ký Tư duy!');
        this.render();
      }
});
