'use strict';

/* =========================================================================
   UI (2/6): Trang Tư tưởng & Khởi nguyên, Lộ trình Phân hệ & Trình đọc Bài học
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
            <div class="vbar-primary stack-sm" style="gap:10px;">
              <div class="between">
                <div>
                  <span class="kicker" style="color:var(--accent);">Khởi động Thích ứng</span>
                  <h3 style="font-size:17px; margin-top:2px;">Bạn muốn rèn kỹ năng nào trước?</h3>
                </div>
                <button type="button" class="link-btn muted" style="font-size:12px;" data-act="dismissOnboarding">Bỏ qua</button>
              </div>
              <div class="row" style="gap:6px;">
                ${Object.entries(goalTracks).map(([k, t]) => `<button type="button" class="btn btn-sm ${ob.goal === k ? 'btn-primary' : ''}" data-act="setOnboardingGoal" data-a="${UI.esc(k)}">${this.esc(t.label)}</button>`).join('')}
              </div>
              ${picked ? `
                <div class="ed-sub" style="gap:8px; font-size:13.5px;">
                  <div><strong>Lộ trình gợi ý:</strong> ${picked.lessons.map(lid => `<button type="button" class="chip" data-act="openLesson" data-a="${UI.esc(lid)}">${lid}: ${this.esc((DATA.LESSONS[lid]?.title || '').split('—')[0].trim())}</button>`).join(' → ')}</div>
                  <div class="row" style="gap:6px;">
                    <button type="button" class="btn btn-primary btn-sm" data-act="openLesson" data-a="${UI.esc(picked.lessons[0])}">Bắt đầu ngay với ${picked.lessons[0]} →</button>
                    <button type="button" class="btn btn-sm" data-act="navigate" data-a="${UI.esc(picked.tool)}">Mở ${this.esc(picked.toolLabel)}</button>
                  </div>
                </div>
              ` : '<p class="muted" style="font-size:12.5px;">Chọn 1 mục tiêu để gợi ý thứ tự bài học phù hợp (có thể đổi bất cứ lúc nào).</p>'}
            </div>
          `;
        }
        if (!hasActivity) return '';

        const total = DATA.LESSON_ORDER.length;
        const doneCount = s.completed.length;
        const pct = Math.round((doneCount / total) * 100);
        const dueCards = STORE.dueRecallCount();
        const nextId = DATA.LESSON_ORDER.find(id => !s.completed.includes(id));
        const labDone = Object.keys(s.labAudits || {}).length + (s.customLabCases || []).length;
        const reviewCount = Object.values(s.recallState || {}).reduce((sum, r) => sum + Number(r.reviews || 0), 0);
        const outcomeScore = Math.min(100, Math.round((doneCount / total) * 40 + Math.min(1, labDone / 4) * 25 + Math.min(1, customBeliefCount / 3) * 15 + Math.min(1, reviewCount / 15) * 20));

        return `
          <div class="vbar-soft stack-sm" style="gap:10px;">
            <div class="between">
              <div class="row" style="gap:8px;">
                <span class="kicker" style="color:var(--accent);">Nhịp học</span>
                <span class="muted" style="font-size:12.5px;">${doneCount}/${total} bài (${pct}%) · ${artifacts} ghi chép · Đầu ra: <strong>${outcomeScore}/100</strong></span>
              </div>
              <button type="button" class="link-btn" data-act="toggleQuickDash">
                ${this.quickDashCollapsed ? 'Mở ↓' : 'Thu gọn ↑'}
              </button>
            </div>
            ${this.quickDashCollapsed ? '' : `
              <div class="prog-track"><div class="prog-fill" style="width:${pct}%;"></div></div>
              <div class="row" style="gap:6px;">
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
              <span class="kicker" style="color:var(--accent);">Ôn nhanh · ${dueCount} thẻ đến hạn</span>
              <div class="row" style="gap:10px;">
                <button type="button" class="link-btn" style="font-size:12px;" data-act="navigate" data-a="journal" data-b="recall">Mở bộ thẻ</button>
                <button type="button" class="link-btn" style="font-size:12px; color:var(--muted);" data-act="hideHomeRecall">Ẩn</button>
              </div>
            </div>
            <div class="ed-meta">${this.esc(card.topic)}</div>
            <div style="font-size:15px; font-weight:600; color:var(--ink); line-height:1.45;">
              ${this.esc(card.q)}
            </div>
            <textarea id="home-rc-draft" class="textarea" style="min-height:58px;" placeholder="Tự diễn giải 1–2 câu bằng lời bạn...">${this.esc(this.homeRecallDraft)}</textarea>
            ${!this.homeRecallRevealed ? `
              <div class="between">
                <button type="button" class="btn btn-primary btn-sm" data-act="revealHomeRecall">Xem đáp án</button>
                <button type="button" class="btn btn-sm" data-act="skipHomeRecall">Thẻ khác ↻</button>
              </div>
            ` : `
              <div class="ed-sub">
                <strong style="font-size:13.5px;">Điểm cốt lõi:</strong>
                <p class="prose" style="font-size:13.5px;">${this.esc(card.a)}</p>
                <div class="row">
                  <span class="muted" style="font-size:12px;">Mức nhớ:</span>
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
        STORE.save();
        this.render();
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
        const totalJournal = STORE.state.journal.length + STORE.state.reflections.length;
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
                <h1 class="page-title">HỌC ĐỂ HIỂU. TƯ DUY ĐỂ SÁNG TỎ. HỌC ĐỂ LÀM NGƯỜI.</h1>
              </div>
              <blockquote class="epigraph" style="margin:0;">
                “Một cuộc đời không được suy xét thì không đáng sống.”
                <span class="epigraph-src">— Socrates, theo Plato, <em>Apology</em> (diễn ý)</span>
              </blockquote>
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
                <p><strong>Ở phương Tây</strong>, từ <em>Education</em> có nguồn gốc từ tiếng Latinh, gắn với những ý nghĩa như nuôi dưỡng, giáo dưỡng và dẫn dắt sự phát triển của con người. Trong triết học Hy Lạp cổ đại, <em>Paideia</em> thể hiện một quan niệm giáo dục rộng hơn việc truyền đạt kiến thức: đó còn là quá trình hình thành nhân cách và chuẩn bị con người tham gia vào đời sống cộng đồng.</p>
              </div>

              <div class="vbar-soft stack-sm prose">
                <p><strong>Ở phương Đông</strong>, chữ Hán <strong>教育 (Giáo dục)</strong> gồm:</p>
                <ul style="margin:2px 0; padding-left:20px;">
                  <li><strong>教 (Giáo):</strong> Dạy bảo, hướng dẫn, truyền đạt và làm gương.</li>
                  <li><strong>育 (Dục):</strong> Nuôi dưỡng, chăm sóc và giúp trưởng thành.</li>
                </ul>
                <p>Trong Nho học, việc học không chỉ nhằm tích lũy tri thức mà còn là con đường tu dưỡng bản thân. Một khái niệm đặc biệt quan trọng là <strong>仁 (Nhân)</strong> – lòng nhân ái, nhân từ và phẩm chất đạo đức trong quan hệ giữa người với người.</p>
                <p>Chữ 仁 được cấu tạo từ bộ Nhân đứng 亻 và chữ Nhị 二. Cấu tạo ấy có thể gợi mở một hình ảnh triết học thú vị về con người trong quan hệ với người khác, nhưng không nên xem đó là định nghĩa từ nguyên chắc chắn của chữ.</p>
                <p>Khổng Tử đặt trọng tâm vào việc tu dưỡng Nhân, biết tự xét mình và đối xử với người khác bằng sự tôn trọng.</p>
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
                <p class="prose" style="margin-top:8px;">Qua hàng nghìn năm, nhiều nhà tư tưởng, triết gia và nhà giáo dục đã để lại những lời nhắc nhở sâu sắc về tri thức, sự tự nhận thức và phẩm chất con người.</p>
              </div>

              <div class="stack-md">
                ${DATA.MANIFESTO_THINKERS.map(t => `
                  <div class="vbar-soft stack-sm">
                    <h3 style="font-size:18px;">${this.esc(t.name)}</h3>
                    <p class="prose" style="font-size:14.5px;">${this.esc(t.body)}</p>
                    <p style="font-size:14px; color:var(--ink);"><strong>Bài học:</strong> ${this.esc(t.lesson)}</p>
                  </div>
                `).join('')}
              </div>

              <div class="vbar-soft between">
                <div style="max-width:490px;">
                  <div style="font-size:13.5px; font-weight:600; color:var(--ink);">Nguyên tắc II-B — Tôn trọng nhưng không thần tượng hóa</div>
                  <p class="muted" style="margin-top:2px;">Tôn trọng người đi trước không đồng nghĩa với việc giao phó tư duy của mình. Mọi học thuyết lớn đều cần được xét cả giá trị lẫn giới hạn lịch sử.</p>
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
                <blockquote class="epigraph" style="margin:0; font-size:16.5px;">
                  “Nếu một người bắt đầu bằng những điều chắc chắn, người ấy sẽ kết thúc trong nghi ngờ; nhưng nếu người ấy bằng lòng bắt đầu bằng những nghi ngờ, người ấy sẽ kết thúc trong sự chắc chắn.”
                  <span class="epigraph-orig">“If a man will begin with certainties, he shall end in doubts; but if he will be content to begin with doubts, he shall end in certainties.”</span>
                  <span class="epigraph-src">— Francis Bacon, <em>The Advancement of Learning</em> (1605) ${this.badge('verified')}</span>
                </blockquote>
                <blockquote class="epigraph" style="margin:0; font-size:16.5px;">
                  “Rất nhiều người tưởng mình đang tư duy khi họ chỉ đơn thuần là đang sắp xếp lại các định kiến của mình.”
                  <span class="epigraph-orig">“A great many people think they are thinking when they are merely rearranging their prejudices.”</span>
                  <span class="epigraph-src">— Thường gắn tên William James (khuyết danh đầu TK XX) ${this.badge('debated')}</span>
                </blockquote>
              </div>
            </section>

            <hr class="hairline" />

            <!-- Section 4 -->
            <section class="stack-md">
              <h2 class="sec-title">4. Tư duy sáng rõ mang lại điều gì?</h2>
              <div class="stack-md">
                ${DATA.MANIFESTO_BENEFITS.map(b => `
                  <div class="vbar-soft">
                    <h3 style="font-size:17px; margin-bottom:4px;">${this.esc(b.title)}</h3>
                    <p class="prose" style="font-size:14.5px;">${this.esc(b.text)}</p>
                  </div>
                `).join('')}
              </div>

              <div class="vbar-accent stack-sm" style="margin-top:4px;">
                <strong style="font-size:14.5px; color:var(--ink);">Hai cái bẫy của chính người học tư duy</strong>
                <p class="prose" style="font-size:14px;"><strong>1. Tê liệt Phân tích:</strong> Các khung phân tích trong LOGOS là la bàn giúp hành động sáng suốt, không phải chiếc phanh kéo cứng mọi quyết định. Hãy dùng phân tích sâu cho quyết định lớn, khó đảo ngược — còn với việc nhỏ có thể sửa sai, hãy kết hợp <strong>Tổng hợp &amp; Sáng tạo</strong> bằng những thử nghiệm nhỏ sớm ngoài đời thực.</p>
                <p class="prose" style="font-size:14px;"><strong>2. Ảo giác Miễn nhiễm (Bias Blind Spot):</strong> Biết gọi tên hàng chục ngụy biện và thiên kiến <em>không</em> tự động làm ta miễn nhiễm với chúng; nghiên cứu thực nghiệm cho thấy năng lực phân tích cao thậm chí có thể khiến ta dán nhãn người khác nhanh hơn trong khi mù trước thiên kiến của chính mình. Hãy luôn soi kính lúp phản biện vào chính mình trước.</p>
                <div style="text-align:right; margin-top:2px;">
                  <button type="button" class="btn btn-sm" data-act="openLesson" data-a="L11">Đọc Bài L11 →</button>
                </div>
              </div>
            </section>

            <hr class="hairline" />

            <!-- Section 5: 6 Interactive Self-Reflection Questions -->
            <section class="stack-md">
              <div>
                <h2 class="sec-title">5. Hành trình này bắt đầu từ đâu?</h2>
                <p class="prose" style="margin-top:6px;">Hãy bắt đầu từ những câu hỏi rất gần gũi. Nhấn vào bất kỳ câu hỏi nào bên dưới để tự suy ngẫm và lưu trực tiếp vào <strong>Nhật ký Tư duy</strong>:</p>
              </div>
              <div class="stack-sm">
                ${DATA.MANIFESTO_QUESTIONS.map(q => {
                  const isOpen = this.activeManifestoQ === q.id;
                  const savedCount = STORE.state.reflections.filter(r => r.qId === q.id).length;
                  return `
                    <div class="q-prompt ${isOpen ? 'active' : ''}">
                      <button type="button" class="q-trigger" data-act="toggleManifestoQ" data-a="${UI.esc(q.id)}">
                        <span>${this.esc(q.text)}</span>
                        <span class="hint">${savedCount > 0 ? `Đã ghi (${savedCount}) · ` : ''}${isOpen ? 'Đóng' : 'Suy ngẫm →'}</span>
                      </button>
                      ${isOpen ? `
                        <div class="stack-sm" style="margin-top:10px;">
                          <textarea id="mq-input-${q.id}" class="textarea" placeholder="Viết suy ngẫm trung thực của bạn cho câu hỏi này...">${this.esc(this.manifestoDrafts[q.id] || '')}</textarea>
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

              <blockquote class="epigraph" style="margin:4px 0 0; font-size:17px;">
                “Mọi tư tưởng thực sự khôn ngoan đều đã được nghĩ ra hàng nghìn lần rồi; nhưng để biến chúng thực sự thành của mình, chúng ta phải suy ngẫm lại chúng một cách trung thực, cho đến khi chúng bén rễ vào trải nghiệm cá nhân của ta.”
                <span class="epigraph-orig">“All truly wise thoughts have been thought already thousands of times; but to make them truly ours, we must think them over again honestly, till they take root in our personal experience.”</span>
                <span class="epigraph-src">— Johann Wolfgang von Goethe (bản diễn giải mở rộng từ <em>Maximen und Reflexionen</em>, 1833) ${this.badge('theory')}</span>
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

              <blockquote class="epigraph" style="margin:0; font-size:17px;">
                “Nếu tất cả mọi người đều nghĩ giống nhau, thì chắc chắn có ai đó đang không suy nghĩ.”
                <span class="epigraph-orig">“If everyone is thinking alike, then somebody isn't thinking.”</span>
                <span class="epigraph-src">— Thường gắn tên George S. Patton (biến thể sớm từ 1886 &amp; Walter Lippmann 1915) ${this.badge('debated')}</span>
              </blockquote>

              <div class="vbar-primary stack-sm" style="margin-top:4px;">
                <div class="kicker" style="color:var(--ink);">HỌC ĐỂ BIẾT – HỌC ĐỂ HIỂU – HỌC ĐỂ LÀM NGƯỜI.</div>
                <div class="prose">
                  <p>Học để hiểu biết thế giới. Tư duy để nhìn nhận sự vật sáng rõ. Tu dưỡng để biết sống tử tế, có trách nhiệm và tôn trọng con người.</p>
                  <p>Học để không ngừng hoàn thiện bản thân, không ngừng khám phá những điều chưa biết và không ngừng mở rộng khả năng thấu hiểu cuộc sống.</p>
                  <p>Bởi giá trị của sự học không chỉ nằm ở những gì chúng ta biết, mà còn ở việc những hiểu biết ấy giúp chúng ta trở thành người như thế nào.</p>
                  <p><strong>Học tập là hành trình suốt đời. Và làm người cũng vậy.</strong></p>
                </div>
              </div>

              <div class="row" style="margin-top:4px;">
                <button type="button" class="btn btn-primary" data-act="navigate" data-a="path">Vào lộ trình ${DATA.MODULES.length} phân hệ →</button>
                <button type="button" class="btn" data-act="navigate" data-a="heritage" data-b="quotes">Đối chiếu trích dẫn</button>
                <button type="button" class="btn" data-act="navigate" data-a="journal">Nhật ký &amp; Ôn tập</button>
              </div>

              <hr class="hairline" />

              <!-- Final Closing Epigraph: Diogenes -->
              <blockquote class="epigraph" style="margin:0; font-size:18px;">
                “Một tư tưởng nguyên bản đáng giá bằng một nghìn câu trích dẫn vô hồn.”
                <span class="epigraph-orig">“One original thought is worth a thousand mindless quotings.”</span>
                <span class="epigraph-src">— Gắn tên Diogenes phái Khuyển Nho (Diogenes of Sinope · chưa thấy nguyên văn Hy Lạp cổ — <button type="button" class="link-btn" data-act="navigate" data-a="heritage" data-b="quotes">xem kiểm chứng nguồn</button>) ${this.badge('debated')}</span>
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
      },

      /* =======================================================================
         VIEW 2: LỘ TRÌNH 14 PHÂN HỆ & TRÌNH ĐỌC SOCRATIC
         ======================================================================= */
      viewPath() {
        const total = DATA.LESSON_ORDER.length;
        const doneCount = DATA.LESSON_ORDER.filter(id => STORE.state.completed.includes(id)).length;
        const pct = Math.round((doneCount / total) * 100);

        return `
          <div class="stack">
            <header class="stack-sm">
              <div>
                <div class="kicker">Chương trình ${DATA.MODULES.length} phân hệ</div>
                <h1 class="page-title">Lộ trình học tập</h1>
              </div>
              <p class="prose">Mỗi bài học theo cấu trúc 5 bước Socratic: khởi đầu từ vấn đề gốc, giải thích 3 tầng độ sâu, ranh giới dễ nhầm, nguồn học thuật và bài tập vận dụng.</p>
              <div class="stack-sm" style="gap:6px; padding-top:4px;">
                <div class="between" style="font-size:13px;">
                  <span class="muted">Tiến trình hoàn thành</span>
                  <strong class="mono">${doneCount} / ${total} bài (${pct}%)</strong>
                </div>
                <div class="prog-track"><div class="prog-fill" style="width:${pct}%;"></div></div>
              </div>
            </header>

            <div class="ed-list">
              ${DATA.MODULES.map(m => {
                const lessonId = m.target && m.target.type === 'lesson' ? m.target.id : null;
                const isDone = lessonId && STORE.state.completed.includes(lessonId);
                const lessonObj = hasOwnKey(DATA.LESSONS, lessonId) ? DATA.LESSONS[lessonId] : null;
                return `
                  <div class="ed-row ${isDone ? 'is-done' : ''}">
                    <div class="between" style="align-items:flex-start; gap:12px;">
                      <div style="flex:1; min-width:220px;">
                        <div class="row" style="gap:8px; margin-bottom:3px;">
                          <span class="ed-meta">${this.esc(m.id)}${lessonId ? ` · ${this.esc(lessonId)}` : ''}</span>
                          ${isDone ? '<span class="ed-done-mark">✓ Đã hoàn thành</span>' : ''}
                        </div>
                        <h3 style="font-size:18px;">${this.esc(m.name)}</h3>
                        ${lessonObj ? `<div style="font-size:13.5px; color:var(--ink); font-weight:500; margin-top:3px;">${this.esc(lessonObj.title)}</div>` : ''}
                        <p class="muted" style="margin-top:4px;">${this.esc(m.desc)}</p>
                      </div>
                      <div class="row" style="flex-shrink:0;">
                        ${lessonId ? `<button type="button" class="btn btn-sm ${isDone ? '' : 'btn-primary'}" data-act="openLesson" data-a="${UI.esc(lessonId)}">${isDone ? 'Xem lại' : 'Học bài →'}</button>` : ''}
                        ${m.tool ? `<button type="button" class="btn btn-sm" data-act="navigate" data-a="${UI.esc(m.tool.view)}">${this.esc(m.tool.label)}</button>` : ''}
                      </div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `;
      },

      renderParas(text) {
        if (!text) return '';
        return this.renderSafeMd(text);
      },

      openConceptFromLesson(conceptId) {
        const target = DATA.CONCEPTS.find(x => x.id === conceptId);
        if (!target) return;
        this.libViewMode = 'list';
        this.graphSelectedId = target.id;
        this.libCat = 'Tất cả';
        this.libSearch = target.vi.split('(')[0].trim();
        this.navigate('library');
      },

      viewLesson() {
        const l = hasOwnKey(DATA.LESSONS, STORE.state.lessonId) ? DATA.LESSONS[STORE.state.lessonId] : DATA.LESSONS.L1;
        const inp = STORE.state.lessonInputs[l.id] || { initText: '', initConf: 60, postText: '', postConf: 60, note: '' };
        const tab = STORE.state.lessonTab || 0;
        const done = STORE.state.completed.includes(l.id);
        const bm = STORE.state.bookmarks.includes(l.id);
        const tabs = ['1. Khởi đầu', '2. Bản chất & Cơ chế', '3. Ranh giới & Tình huống', '4. Nghiên cứu', '5. Thực hành'];
        const ordIdx = DATA.LESSON_ORDER.indexOf(l.id);
        const prevLessonId = ordIdx > 0 ? DATA.LESSON_ORDER[ordIdx - 1] : null;
        const nextLessonId = ordIdx >= 0 && ordIdx < DATA.LESSON_ORDER.length - 1 ? DATA.LESSON_ORDER[ordIdx + 1] : null;

        let content = '';
        if (tab === 0) {
          content = `
            <div class="stack-md">
              <div class="epigraph">“${this.esc(l.originQ)}”</div>
              <div class="vbar-soft stack-sm">
                <strong>Tình huống mở đầu</strong>
                <div class="prose">${this.renderParas(l.situation)}</div>
              </div>
              <div class="panel stack-sm">
                <strong>Suy nghĩ ban đầu của bạn</strong>
                <p class="muted">${this.esc(l.socraticQ)}</p>
                <textarea id="ls-init-text" class="textarea" placeholder="Viết suy luận sơ bộ của bạn...">${this.esc(inp.initText)}</textarea>
                <div class="between"><span style="font-size:13px;">Mức chắc chắn ban đầu:</span><strong id="ls-init-v" class="mono">${inp.initConf}%</strong></div>
                <input id="ls-init-conf" type="range" min="0" max="100" step="5" value="${inp.initConf}" data-in="syncSliderLabel" data-a="ls-init-v" />
                <div class="between" style="margin-top:4px;">
                  <button type="button" class="btn btn-sm" data-act="saveLessonInit" data-a="false">Lưu nháp</button>
                  <button type="button" class="btn btn-primary btn-sm" data-act="saveLessonInit" data-a="true">Lưu &amp; tiếp tục →</button>
                </div>
                ${this.methodFootnote('pretesting', 'Tự đoán trước khi đọc:')}
              </div>
            </div>
          `;
        } else if (tab === 1) {
          const dLabel = STORE.state.depth === 'basic' ? 'Cơ bản' : STORE.state.depth === 'intermediate' ? 'Trung cấp' : 'Nâng cao';
          content = `
            <div class="stack-md">
              <div class="vbar-soft stack-sm">
                <strong>Truy nguyên nguồn gốc vấn đề</strong>
                <div class="prose">${this.renderParas(l.originText)}</div>
              </div>
              <div class="vbar-accent stack-sm">
                <div class="between"><strong>Bản chất khái niệm (${dLabel})</strong><span class="ed-meta" style="color:var(--accent);">${this.esc(l.enVi)}</span></div>
                <div class="prose">${this.renderParas(l.depth[STORE.state.depth])}</div>
              </div>
              <div class="ed-sub">
                <strong>Cơ chế &amp; Quy trình vận dụng</strong>
                <ol style="margin:0; padding-left:20px; font-size:14.5px; color:var(--ink-2);">
                  ${l.mechanism.map(m => `<li style="margin-bottom:8px;">${this.esc(m)}</li>`).join('')}
                </ol>
              </div>
              <div class="ed-sub">
                <strong>Ví dụ đối chiếu (${l.examples.length})</strong>
                <div class="grid-2">
                  ${l.examples.map(ex => `
                    <div class="vbar-soft stack-sm">
                      <div class="between"><strong>${this.esc(ex.title)}</strong> ${this.badge(ex.badge)}</div>
                      <p class="muted" style="color:var(--ink-2);">${this.esc(ex.text)}</p>
                    </div>
                  `).join('')}
                </div>
              </div>
              <div class="between">
                <button type="button" class="btn btn-sm" data-act="setLessonTab" data-a="0">← Bước 1</button>
                <button type="button" class="btn btn-primary btn-sm" data-act="setLessonTab" data-a="2">Bước 3: Ranh giới →</button>
              </div>
            </div>
          `;
        } else if (tab === 2) {
          const cs = l.caseStudy;
          content = `
            <div class="stack-md">
              ${Array.isArray(l.boundaries) && l.boundaries.length ? `
                <div class="stack-sm">
                  <strong>Bảng phân biệt ranh giới dễ nhầm lẫn</strong>
                  <div class="table-wrap">
                    <table>
                      <thead><tr><th style="width:28%;">Cặp khái niệm</th><th style="width:38%;">Điểm khác biệt cốt lõi</th><th style="width:34%;">Bẫy thường gặp</th></tr></thead>
                      <tbody>
                        ${l.boundaries.map(b => `
                          <tr>
                            <td><strong>${this.esc(b.pair)}</strong></td>
                            <td>${this.esc(b.diff)}</td>
                            <td class="muted" style="color:var(--ink-2);">${this.esc(b.trap)}</td>
                          </tr>
                        `).join('')}
                      </tbody>
                    </table>
                  </div>
                </div>
              ` : ''}

              ${cs ? `
                <div class="vbar-primary stack-sm">
                  <div class="between">
                    <span class="kicker">Tình huống thực chiến</span>
                    ${this.badge(cs.badge || 'example')}
                  </div>
                  <h3 style="font-size:19px;">${this.esc(cs.title)}</h3>
                  <div class="prose" style="font-size:14px;">${this.renderParas(cs.context)}</div>
                  <strong style="font-size:14px; padding-top:4px;">Phân tích từng bước:</strong>
                  <ol style="margin:0; padding-left:20px; font-size:14px; color:var(--ink-2);">
                    ${cs.steps.map(st => `<li style="margin-bottom:6px;">${this.esc(st)}</li>`).join('')}
                  </ol>
                  <div class="ed-sub" style="font-size:13.5px;"><strong>Câu hỏi tự chất vấn:</strong> ${this.esc(cs.openQ)}</div>
                </div>
              ` : ''}

              <div class="ed-sub">
                <strong>Ngoại lệ, Phản ví dụ &amp; Ranh giới chống giáo điều</strong>
                <ul style="margin:0; padding-left:20px; font-size:14.5px; color:var(--ink-2);">
                  ${l.exceptions.map(e => `<li style="margin-bottom:8px;">${this.esc(e)}</li>`).join('')}
                </ul>
              </div>
              <div class="between">
                <button type="button" class="btn btn-sm" data-act="setLessonTab" data-a="1">← Bước 2</button>
                <button type="button" class="btn btn-primary btn-sm" data-act="setLessonTab" data-a="3">Bước 4: Nghiên cứu →</button>
              </div>
            </div>
          `;
        } else if (tab === 3) {
          const relChips = (l.relatedConcepts || []).map(cid => DATA.CONCEPTS.find(x => x.id === cid)).filter(Boolean);
          content = `
            <div class="stack-md">
              <div class="vbar-soft stack-sm">
                <div class="between"><strong>Giới hạn &amp; Tranh luận học thuật</strong> ${this.badge(l.researchBadge)}</div>
                <div class="prose">${this.renderParas(l.researchNote)}</div>
              </div>
              <div class="stack-sm">
                <strong>Tài liệu nền tảng (Đối chiếu trực tiếp, không bịa DOI)</strong>
                <div class="ed-list">
                  ${l.refs.map((r, i) => `
                    <div class="ed-row" style="gap:4px;">
                      <div style="font-size:14px; font-weight:600;">[${i + 1}] ${this.esc(r.cite)}</div>
                      <div class="muted">${this.esc(r.note)}</div>
                      <div class="row" style="gap:12px;"><a href="https://scholar.google.com/scholar?q=${encodeURIComponent(r.q)}" target="_blank" rel="noopener noreferrer" style="font-size:12.5px; font-weight:600;">Google Scholar ↗</a>${r.sepUrl ? `<a href="${this.esc(r.sepUrl)}" target="_blank" rel="noopener noreferrer" style="font-size:12.5px; font-weight:600;">Stanford Encyclopedia (SEP) ↗</a>` : ''}</div>
                    </div>
                  `).join('')}
                </div>
              </div>
              ${relChips.length ? `
                <div class="ed-sub">
                  <strong style="font-size:14px;">Khái niệm liên kết</strong>
                  <div class="row">
                    ${relChips.map(c => `<button type="button" class="chip" data-act="openConceptFromLesson" data-a="${UI.esc(c.id)}">${this.esc(c.vi)}</button>`).join('')}
                  </div>
                </div>
              ` : ''}
              <div class="between">
                <button type="button" class="btn btn-sm" data-act="setLessonTab" data-a="2">← Bước 3</button>
                <button type="button" class="btn btn-primary btn-sm" data-act="setLessonTab" data-a="4">Bước 5: Thực hành →</button>
              </div>
            </div>
          `;
        } else {
          const delta = Number(inp.postConf) - Number(inp.initConf);
          content = `
            <div class="stack-md">
              ${Array.isArray(l.selfCheck) && l.selfCheck.length ? `
                <div class="stack-sm">
                  <strong>Tự soi chiếu nhanh</strong>
                  <div class="ed-list">
                    ${l.selfCheck.map((sc, idx) => `
                      <div class="ed-row" style="gap:6px;">
                        <div style="font-size:14.5px; font-weight:500; color:var(--ink);">${idx + 1}. ${this.esc(sc.q)}</div>
                        <details class="acc">
                          <summary><span>Xem gợi ý</span></summary>
                          <p class="prose" style="font-size:14px;">${this.esc(sc.hint)}</p>
                        </details>
                      </div>
                    `).join('')}
                  </div>
                </div>
              ` : ''}

              <div class="box stack-sm">
                <strong>Bài tập vận dụng mở</strong>
                <p class="prose">${this.esc(l.exercise)}</p>
                <textarea id="ls-post-text" class="textarea" placeholder="Trình bày phân tích của bạn...">${this.esc(inp.postText)}</textarea>
              </div>
              <div class="panel stack-sm">
                <strong>Hiệu chỉnh niềm tin &amp; Ghi chú</strong>
                <div class="muted">Ban đầu: <strong>${inp.initConf}%</strong> · Điều chỉnh: <strong id="ls-delta-v">${delta >= 0 ? '+' + delta : delta}%</strong></div>
                <div class="between"><span style="font-size:13px;">Độ chắc chắn sau bài học:</span><strong id="ls-post-v" class="mono">${inp.postConf}%</strong></div>
                <input id="ls-post-conf" type="range" min="0" max="100" step="5" value="${inp.postConf}" data-in="updateLessonPostConf" data-a="${UI.esc(inp.initConf)}" />
                <label class="flabel" style="margin-top:4px;">Ghi chú riêng</label>
                <textarea id="ls-note" class="textarea" placeholder="Ý chính hoặc câu hỏi còn mở...">${this.esc(inp.note)}</textarea>
                <div class="between" style="margin-top:6px;">
                  <div class="row" style="gap:6px;">
                    <button type="button" class="btn btn-sm" data-act="saveLessonFinal" data-a="false">Lưu ghi chú</button>
                    <button type="button" class="btn btn-sm" data-act="sendLessonToJournal" data-a="${UI.esc(l.id)}">Lưu sang Nhật ký</button>
                    <button type="button" class="btn btn-sm" data-act="openQuickCreateCard" data-a="${UI.esc(l.id)}">+ Tạo thẻ</button>
                  </div>
                  <button type="button" class="btn btn-primary btn-sm" data-act="saveLessonFinal" data-a="true">${done ? 'Cập nhật ✓' : 'Hoàn thành ✓'}</button>
                </div>
                ${this.methodFootnote(['generation', 'calibration'], 'Tự diễn giải & hiệu chỉnh độ chắc chắn:')}
              </div>

              ${l.toolLink ? `
                <div class="ed-sub">
                  <div class="between">
                    <span style="font-size:13.5px;"><strong>Thực hành trực tiếp:</strong></span>
                    <button type="button" class="btn btn-sm btn-accent" data-act="navigate" data-a="${UI.esc(l.toolLink.view)}">${this.esc(l.toolLink.label)}</button>
                  </div>
                </div>
              ` : ''}

              <div class="ed-sub">
                <div class="between">
                  <span class="muted" style="font-size:13px;">Không đồng ý với giả định, nguồn hay ví dụ trong bài?</span>
                  <button type="button" class="btn btn-sm" data-act="openCritiqueByKey" data-a="${UI.esc(l.id)}">Phản biện bài này</button>
                </div>
              </div>

              <div class="between" style="padding-top:10px; border-top:1px solid var(--border);">
                <div>${prevLessonId ? `<button type="button" class="btn btn-sm" data-act="openLesson" data-a="${UI.esc(prevLessonId)}">← ${prevLessonId}</button>` : ''}</div>
                <div>${nextLessonId ? `<button type="button" class="btn btn-primary btn-sm" data-act="openLesson" data-a="${UI.esc(nextLessonId)}">Tiếp theo (${nextLessonId}) →</button>` : `<button type="button" class="btn btn-primary btn-sm" data-act="navigate" data-a="journal" data-b="recall">Vào Ôn tập →</button>`}</div>
              </div>
            </div>
          `;
        }

        return `
          <div class="stack">
            <div class="between">
              <button type="button" class="btn btn-sm" data-act="navigate" data-a="path">← Lộ trình</button>
              <div class="row">
                <button type="button" class="btn btn-sm" data-act="copyCurrentLink" title="Sao chép liên kết trực tiếp tới bài học này">Chép link</button>
                <button type="button" class="btn btn-sm" data-act="openCritiqueByKey" data-a="${UI.esc(l.id)}">Phản biện</button>
                <button type="button" class="btn btn-sm" data-act="toggleBookmark" data-a="${UI.esc(l.id)}">${bm ? '★ Đã lưu' : '☆ Lưu'}</button>
              </div>
            </div>
            <header class="vbar-primary stack-sm">
              <div class="kicker">Bước ${ordIdx + 1}/${DATA.LESSON_ORDER.length} · ${this.esc(l.module)}</div>
              <h1 class="page-title" style="font-size:25px; margin-top:2px;">${this.esc(l.title)}</h1>
              <div class="between" style="padding-top:6px;">
                <span class="muted">Cấp độ giải thích:</span>
                <div class="seg">
                  <button type="button" class="${STORE.state.depth === 'basic' ? 'active' : ''}" data-act="setDepth" data-a="basic">Cơ bản</button>
                  <button type="button" class="${STORE.state.depth === 'intermediate' ? 'active' : ''}" data-act="setDepth" data-a="intermediate">Trung cấp</button>
                  <button type="button" class="${STORE.state.depth === 'advanced' ? 'active' : ''}" data-act="setDepth" data-a="advanced">Nâng cao</button>
                </div>
              </div>
            </header>
            <div class="tab-bar" role="tablist">
              ${tabs.map((t, i) => `<button type="button" role="tab" aria-selected="${tab === i ? 'true' : 'false'}" class="tab-btn ${tab === i ? 'active' : ''}" data-act="setLessonTab" data-a="${UI.esc(i)}">${t}</button>`).join('')}
            </div>
            ${content}
          </div>
        `;
      },

      setLessonTab(i) { this.flushActiveInputs(); STORE.state.lessonTab = i; STORE.save(); this.syncHash(false); this.render(); window.scrollTo(0, 0); },
      setDepth(d) { this.flushActiveInputs(); STORE.state.depth = d; STORE.save(); this.render(); },
      updateLessonPostConf(val, initConf) {
        const vEl = document.getElementById('ls-post-v');
        if (vEl) vEl.textContent = val + '%';
        const dEl = document.getElementById('ls-delta-v');
        if (dEl) {
          const d = Number(val) - Number(initConf);
          dEl.textContent = (d >= 0 ? '+' + d : d) + '%';
        }
      },

      saveLessonInit(next) {
        const id = STORE.state.lessonId;
        const prev = STORE.state.lessonInputs[id] || { initText: '', initConf: 60, postText: '', postConf: 60, note: '' };
        STORE.state.lessonInputs[id] = Object.assign({}, prev, {
          initText: document.getElementById('ls-init-text')?.value ?? prev.initText,
          initConf: Number(document.getElementById('ls-init-conf')?.value ?? prev.initConf)
        });
        if (next) STORE.state.lessonTab = 1;
        STORE.save();
        this.toast('Đã lưu suy nghĩ ban đầu.');
        if (next) {
          this.syncHash(false);
          this.render();
          window.scrollTo(0, 0);
        }
      },

      saveLessonFinal(complete) {
        const id = STORE.state.lessonId;
        const prev = STORE.state.lessonInputs[id] || { initText: '', initConf: 60, postText: '', postConf: 60, note: '' };
        STORE.state.lessonInputs[id] = Object.assign({}, prev, {
          postText: document.getElementById('ls-post-text')?.value ?? prev.postText,
          postConf: Number(document.getElementById('ls-post-conf')?.value ?? prev.postConf),
          note: document.getElementById('ls-note')?.value ?? prev.note
        });
        const newlyCompleted = complete && !STORE.state.completed.includes(id);
        if (newlyCompleted) STORE.state.completed.push(id);
        STORE.save();
        this.toast(complete ? 'Đã hoàn thành và lưu tiến trình!' : 'Đã lưu ghi chú.');
        this.render();
        if (complete) this.openLessonRecallCheckpoint(id);
      },

      openLessonRecallCheckpoint(lessonId) {
        const now = Date.now();
        const lessonCards = DATA.RECALL_DECK.filter(c => c.topic && c.topic.startsWith(lessonId + ' '));
        const dueLessonCard = lessonCards.find(c => {
          const r = STORE.state.recallState[c.id];
          return !r || !r.nextReview || r.nextReview <= now;
        });
        const card = dueLessonCard || lessonCards[0] || DATA.RECALL_DECK[0];
        if (!card) return;
        const intervals = this.calcRecallIntervals(card.id);
        this.openModal(`
          <div class="between" style="margin-bottom:8px;">
            <h3>Kiểm tra Truy xuất sau Bài ${this.esc(lessonId)} (Active Recall)</h3>
            <button type="button" class="icon-btn" data-act="closeModal" aria-label="Đóng">✕</button>
          </div>
          <p class="muted" style="margin-bottom:10px;">Thay vì rời bài ngay, thử tự gọi lại ý cốt lõi vừa học trong 30 giây để khóa trí nhớ dài hạn:</p>
          <div class="vbar-primary stack-sm" style="margin-bottom:10px;">
            <span class="kicker">${this.esc(card.topic)}</span>
            <strong style="font-size:15.5px;">${this.esc(card.q)}</strong>
            <textarea id="cp-rc-draft" class="textarea" style="min-height:68px;" placeholder="Tự diễn giải bằng lời của bạn..."></textarea>
            <details class="acc">
              <summary><span>Đối chiếu điểm cốt lõi &amp; Lên lịch ôn lại</span></summary>
              <p class="prose" style="font-size:13.5px; margin-bottom:8px;">${this.esc(card.a)}</p>
              <div class="row">
                <button type="button" class="btn btn-sm" data-act="rateCheckpointCard" data-a="${UI.esc(card.id)}" data-b="hard">Còn mờ (${intervals.hard} ngày)</button>
                <button type="button" class="btn btn-sm" data-act="rateCheckpointCard" data-a="${UI.esc(card.id)}" data-b="good">Hiểu cơ bản (${intervals.good} ngày)</button>
                <button type="button" class="btn btn-primary btn-sm" data-act="rateCheckpointCard" data-a="${UI.esc(card.id)}" data-b="easy">Vận dụng tốt (${intervals.easy} ngày)</button>
              </div>
            </details>
          </div>
          ${this.methodFootnote(['testing', 'spacing'], 'Hiệu ứng truy xuất ngay sau khi học:')}
          <div class="between" style="margin-top:12px;">
            <button type="button" class="btn btn-sm" data-act="closeAndQuickCreateCard" data-a="${this.esc(lessonId)}">+ Tự tạo thêm thẻ của riêng tôi</button>
            <button type="button" class="btn btn-sm" data-act="closeModal">Để sau</button>
          </div>
        `);
      },

      rateCheckpointCard(cardId, grade) {
        const updated = STORE.rateRecallCard(cardId, grade);
        this.closeModal();
        this.toast(`Đã lên lịch Active Recall sau ${updated.days} ngày!`);
        this.render();
      },

      sendLessonToJournal(lessonId) {
        this.flushActiveInputs();
        const l = hasOwnKey(DATA.LESSONS, lessonId) ? DATA.LESSONS[lessonId] : null;
        const inp = STORE.state.lessonInputs[lessonId] || { initText: '', initConf: 60, postText: '', postConf: 60, note: '' };
        if (!inp.initText.trim() && !inp.postText.trim() && !inp.note.trim()) {
          this.toast('Hãy ghi suy nghĩ ban đầu hoặc phân tích thực hành trước khi gửi sang Nhật ký.');
          return;
        }
        STORE.state.journal.unshift({
          id: STORE.uid('j'),
          date: STORE.localDateKey(),
          topic: `${lessonId}: ${l ? l.title : lessonId}`,
          before: inp.initText.trim() || 'Chưa ghi nhận định ban đầu.',
          beforeConf: Number(inp.initConf ?? 60),
          evidence: inp.note.trim() || `Hoàn thành phân tích bài học ${lessonId}.`,
          after: inp.postText.trim() || inp.note.trim() || 'Đã cập nhật góc nhìn sau bài học.',
          afterConf: Number(inp.postConf ?? 60),
          falsifier: ''
        });
        STORE.save();
        this.toast('Đã gửi hiệu chỉnh bài học sang Nhật ký Tư duy!');
      },

      openQuickCreateCard(lessonId) {
        this.flushActiveInputs();
        const l = hasOwnKey(DATA.LESSONS, lessonId) ? DATA.LESSONS[lessonId] : null;
        const inp = STORE.state.lessonInputs[lessonId] || {};
        this.openModal(`
          <div class="between" style="margin-bottom:8px;">
            <h3>+ Tạo Thẻ Ôn tập Chủ động (Active Recall)</h3>
            <button type="button" class="icon-btn" data-act="closeModal" aria-label="Đóng">✕</button>
          </div>
          <p class="muted" style="margin-bottom:10px;">Tự đặt câu hỏi từ điểm bạn hay nhầm hoặc ý tâm đắc nhất — thẻ sẽ vào hàng chờ lặp lại ngắt quãng cùng bộ thẻ hệ thống.</p>
          <div class="stack-sm">
            <div>
              <label class="flabel">Chủ đề / Nhãn</label>
              <input id="qcc-topic" class="input" value="${this.esc(l ? `${lessonId} · Tự tạo` : 'Tự tạo')}" />
            </div>
            <div>
              <label class="flabel">Câu hỏi tự kiểm tra (mặt trước)</label>
              <textarea id="qcc-q" class="textarea" placeholder="Ví dụ: Sự khác biệt cốt lõi giữa X và Y là gì? Dựng 1 phản ví dụ..."></textarea>
            </div>
            <div>
              <label class="flabel">Điểm cốt lõi / Câu trả lời bằng lời bạn (mặt sau)</label>
              <textarea id="qcc-a" class="textarea" placeholder="Viết ý chính để tự đối chiếu...">${this.esc(inp.note || '')}</textarea>
            </div>
            ${this.methodFootnote('generation', 'Hiệu ứng Tự tạo (Generation Effect):')}
            <div class="row" style="justify-content:flex-end; margin-top:4px;">
              <button type="button" class="btn btn-sm" data-act="closeModal">Hủy</button>
              <button type="button" class="btn btn-primary btn-sm" data-act="saveQuickCreateCard">Lưu vào bộ thẻ Ôn tập</button>
            </div>
          </div>
        `);
      },

      saveQuickCreateCard() {
        const topic = (document.getElementById('qcc-topic')?.value || '').trim() || 'Tự tạo';
        const q = (document.getElementById('qcc-q')?.value || '').trim();
        const a = (document.getElementById('qcc-a')?.value || '').trim();
        if (!q || !a) {
          this.toast('Vui lòng nhập đầy đủ Câu hỏi và Điểm cốt lõi.');
          return;
        }
        STORE.state.customRecallCards.unshift({ id: STORE.uid('crc'), topic, q, a, custom: true });
        STORE.save();
        this.closeModal();
        this.toast('Đã thêm thẻ vào bộ Ôn tập Chủ động!');
        this.render();
      },

      toggleBookmark(id) {
        this.flushActiveInputs();
        const i = STORE.state.bookmarks.indexOf(id);
        if (i >= 0) STORE.state.bookmarks.splice(i, 1);
        else STORE.state.bookmarks.push(id);
        STORE.save();
        this.render();
      }
});
