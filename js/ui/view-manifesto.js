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
        const f10Saved = ob && ob.first10 && typeof ob.first10 === 'object' ? ob.first10 : null;
        if (this.first10Open) {
          return this.renderFirst10Experience();
        }
        if (!hasActivity && !ob.done) {
          const picked = ob.goal && goalTracks[ob.goal];
          return `
            <div class="vbar-primary stack-sm gap-10">
              <div class="between">
                <div>
                  <span class="kicker c-accent">Khởi động Thích ứng · 10 phút đầu</span>
                  <h3 class="t-17 mt-2">Thử ngay một tình huống thực tế trước khi đọc lý thuyết</h3>
                </div>
                <button type="button" class="link-btn muted t-12" data-act="dismissOnboarding">Bỏ qua</button>
              </div>
              <p class="muted t-13">Không cần thuộc thuật ngữ học thuật. Trong 10 phút, bạn sẽ đi qua 4 bước: đưa ra nhận định, kiểm tra dữ kiện còn thiếu, tự phản biện và cập nhật mức chắc chắn.</p>
              <div class="row gap-8">
                <button type="button" id="btn-start-first10" class="btn btn-primary btn-sm" data-act="openFirst10">${f10Saved && f10Saved.completed ? 'Xem lại bài thử 10 phút →' : (f10Saved ? 'Tiếp tục bài thử 10 phút →' : 'Bắt đầu bài thử 10 phút →')}</button>
              </div>
              <hr class="hairline" />
              <div class="stack-sm gap-6">
                <div class="muted t-12">Hoặc chọn ngay kỹ năng bạn muốn rèn trước:</div>
                <div class="row gap-6">
                  ${Object.entries(goalTracks).map(([k, t]) => `<button type="button" id="ob-goal-${UI.esc(k)}" class="btn btn-sm ${ob.goal === k ? 'btn-primary' : ''}" data-act="setOnboardingGoal" data-a="${UI.esc(k)}">${this.esc(t.label)}</button>`).join('')}
                </div>
              </div>
              ${picked ? `
                <div class="ed-sub gap-8 t-135">
                  <div><strong>Lộ trình gợi ý:</strong> ${picked.lessons.map(lid => `<button type="button" class="chip" data-act="openLesson" data-a="${UI.esc(lid)}">${lid}: ${this.esc((DATA.LESSONS[lid]?.title || '').split('—')[0].trim())}</button>`).join(' → ')}</div>
                  <div class="row gap-6">
                    <button type="button" class="btn btn-primary btn-sm" data-act="openLesson" data-a="${UI.esc(picked.lessons[0])}">Bắt đầu ngay với ${picked.lessons[0]} →</button>
                    <button type="button" class="btn btn-sm" data-act="navigate" data-a="${UI.esc(picked.tool)}">Mở ${this.esc(picked.toolLabel)}</button>
                  </div>
                </div>
              ` : ''}
            </div>
          `;
        }
        if (!hasActivity) {
          return `
            <div class="vbar-soft between gap-8">
              <span class="muted t-125">${f10Saved && f10Saved.completed ? 'Đã hoàn thành bài trải nghiệm 10 phút đầu.' : 'Muốn thử nhanh 1 tình huống thực tế trong 10 phút?'}</span>
              <button type="button" id="btn-start-first10" class="btn btn-sm" data-act="openFirst10">${f10Saved && f10Saved.completed ? 'Xem lại bài 10 phút' : 'Mở bài thử 10 phút →'}</button>
            </div>
          `;
        }

        const act = STORE.calcLearningActivity(s);
        const comp = STORE.evaluateCompetencies(s);
        const total = act.totalLessons;
        const doneCount = act.completedCount;
        const pct = act.progressPct;
        const dueCards = STORE.dueRecallCount();
        const nextId = DATA.LESSON_ORDER.find(id => !s.completed.includes(id));
        const compBadgeText = comp.hasAnyAssessed
          ? (comp.demonstratedCount > 0
            ? `${comp.assessedCount}/6 năng lực (${comp.demonstratedCount} máy kiểm chứng)`
            : `${comp.assessedCount}/6 năng lực (tự đánh giá / luyện tập)`)
          : 'Chưa đủ dữ liệu thực hành';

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
                <button type="button" id="btn-start-first10" class="btn btn-sm" data-act="openFirst10">${f10Saved && f10Saved.completed ? 'Xem lại bài 10 phút' : 'Bài thử 10 phút'}</button>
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

      _getFirst10Draft() {
        if (!this.first10Draft) {
          const saved = STORE.state && STORE.state.onboarding && STORE.state.onboarding.first10;
          this.first10Draft = saved && typeof saved === 'object'
            ? {
                step: saved.step || 1,
                stance: saved.stance || '',
                initConf: Number.isFinite(Number(saved.initConf)) ? Number(saved.initConf) : 70,
                reason: String(saved.reason || ''),
                checks: Array.isArray(saved.checks) ? saved.checks.slice() : [],
                selfCritique: String(saved.selfCritique || ''),
                changeCondition: String(saved.changeCondition || ''),
                postConf: Number.isFinite(Number(saved.postConf)) ? Number(saved.postConf) : 60,
                conclusion: String(saved.conclusion || ''),
                completed: !!saved.completed,
                completedAt: Number(saved.completedAt) || 0,
                sentToJournal: !!saved.sentToJournal
              }
            : {
                step: 1,
                stance: '',
                initConf: 70,
                reason: '',
                checks: [],
                selfCritique: '',
                changeCondition: '',
                postConf: 60,
                conclusion: '',
                completed: false,
                completedAt: 0,
                sentToJournal: false
              };
        }
        return this.first10Draft;
      },

      _captureFirst10Inputs() {
        const d = this._getFirst10Draft();
        const rEl = typeof document !== 'undefined' ? document.getElementById('f10-reason') : null;
        if (rEl) d.reason = rEl.value;
        const scEl = typeof document !== 'undefined' ? document.getElementById('f10-self-critique') : null;
        if (scEl) d.selfCritique = scEl.value;
        const ccEl = typeof document !== 'undefined' ? document.getElementById('f10-change-cond') : null;
        if (ccEl) d.changeCondition = ccEl.value;
        const conEl = typeof document !== 'undefined' ? document.getElementById('f10-conclusion') : null;
        if (conEl) d.conclusion = conEl.value;
        return d;
      },

      openFirst10() {
        this._getFirst10Draft();
        this.first10Open = true;
        this.render();
      },

      closeFirst10() {
        this._captureFirst10Inputs();
        this.first10Open = false;
        this.render();
      },

      setFirst10Step(step) {
        const d = this._captureFirst10Inputs();
        const next = Math.max(1, Math.min(4, Math.round(Number(step) || 1)));
        if (next > 1 && !d.stance) {
          this.toast('Hãy chọn nhận định ban đầu trước khi sang bước kiểm tra dữ kiện.');
          return;
        }
        d.step = next;
        this.render();
      },

      setFirst10Stance(stance) {
        const d = this._captureFirst10Inputs();
        d.stance = ['buy', 'skeptical', 'unsure'].includes(stance) ? stance : '';
        this.render({ preserveFocus: true });
      },

      setFirst10Conf(which, val) {
        const d = this._captureFirst10Inputs();
        const c = [50, 60, 70, 80, 90].includes(val) ? val : 70;
        if (which === 'post') d.postConf = c;
        else d.initConf = c;
        this.render({ preserveFocus: true });
      },

      toggleFirst10Check(key) {
        const d = this._captureFirst10Inputs();
        const valid = ['control_group', 'sample_bias', 'subjective_measure', 'natural_fallacy'];
        if (!valid.includes(key)) return;
        const idx = d.checks.indexOf(key);
        if (idx >= 0) d.checks.splice(idx, 1);
        else d.checks.push(key);
        this.render({ preserveFocus: true });
      },

      completeFirst10() {
        const d = this._captureFirst10Inputs();
        if (typeof this.blockIfRestorePending === 'function' && this.blockIfRestorePending()) return;
        if (!d.stance) {
          d.step = 1;
          this.toast('Hãy chọn nhận định ban đầu ở Bước 1 trước khi hoàn tất.');
          this.render();
          return;
        }
        if (STORE.isReadOnly && STORE.isReadOnly()) {
          this.toast('Ứng dụng đang ở chế độ chỉ đọc: giữ nguyên nội dung bạn đang nhập, chưa thể ghi vào kho.');
          return;
        }
        const snapshot = Object.assign({}, d, {
          checks: d.checks.slice(),
          step: 4,
          completed: true,
          completedAt: Date.now()
        });
        const prevOb = STORE.state.onboarding ? JSON.parse(JSON.stringify(STORE.state.onboarding)) : { goal: '', done: false, first10: null };
        STORE.state.onboarding = Object.assign({}, prevOb, { first10: snapshot });
        const saveRes = STORE.save();
        const p = saveRes && saveRes.commitPromise ? saveRes.commitPromise : Promise.resolve({ ok: true, idbOk: true });
        p.then(res => {
          if (res && res.ok === false) {
            STORE.state.onboarding = prevOb;
            this.toast('Lưu chưa hoàn tất — nội dung bài thử vẫn được giữ nguyên trong biểu mẫu.');
            this.render();
            return;
          }
          this.first10Draft = Object.assign({}, snapshot);
          this.toast('Đã hoàn tất và lưu bài trải nghiệm 10 phút đầu!');
          this.render();
        });
      },

      resetFirst10() {
        this.first10Draft = {
          step: 1,
          stance: '',
          initConf: 70,
          reason: '',
          checks: [],
          selfCritique: '',
          changeCondition: '',
          postConf: 60,
          conclusion: '',
          completed: false,
          completedAt: 0,
          sentToJournal: false
        };
        this.render();
      },

      sendFirst10ToJournal() {
        const d = this._captureFirst10Inputs();
        if (typeof this.blockIfRestorePending === 'function' && this.blockIfRestorePending()) return;
        if (STORE.isReadOnly && STORE.isReadOnly()) {
          this.toast('Ứng dụng đang ở chế độ chỉ đọc: chưa thể gửi sang Nhật ký.');
          return;
        }
        const stanceMap = {
          buy: 'Nghiêng về tin quảng cáo và cân nhắc mua',
          skeptical: 'Nghi ngờ quảng cáo, chưa đủ cơ sở',
          unsure: 'Chưa chắc chắn, cần thêm dữ kiện'
        };
        const topic = 'Quảng cáo viên uống “BrainBoost” (Bài 10 phút đầu)';
        const beforeText = `${stanceMap[d.stance] || 'Chưa chọn'}${d.reason.trim() ? ` — ${d.reason.trim()}` : ''}`;
        const afterText = d.conclusion.trim() || d.selfCritique.trim() || `Đã rà ${d.checks.length}/4 dữ kiện còn thiếu và cập nhật mức chắc chắn từ ${d.initConf}% sang ${d.postConf}%.`;
        const evText = d.checks.length > 0
          ? `Phát hiện ${d.checks.length}/4 dữ kiện thiếu trong quảng cáo (nhóm đối chứng, cách chọn mẫu, thước đo chủ quan, lập luận “tự nhiên = an toàn”).`
          : 'Tự rà soát lại tuyên bố của quảng cáo.';
        const entry = {
          id: 'j_f10_' + Date.now(),
          date: STORE.localDateKey(),
          topic,
          before: beforeText,
          beforeConf: d.initConf,
          evidence: evText,
          after: afterText,
          afterConf: d.postConf,
          falsifier: d.changeCondition.trim(),
          originKey: 'first10_brainboost'
        };
        const prevJournal = Array.isArray(STORE.state.journal) ? STORE.state.journal.slice() : [];
        const prevSentDraft = !!d.sentToJournal;
        const hadStateF10 = !!(STORE.state.onboarding && STORE.state.onboarding.first10);
        const prevSentState = hadStateF10 ? !!STORE.state.onboarding.first10.sentToJournal : false;

        if (!Array.isArray(STORE.state.journal)) STORE.state.journal = [];
        const existingIdx = STORE.state.journal.findIndex(j => j && j.originKey === 'first10_brainboost');
        if (existingIdx >= 0) STORE.state.journal[existingIdx] = entry;
        else STORE.state.journal.unshift(entry);
        if (hadStateF10) {
          STORE.state.onboarding.first10.sentToJournal = true;
        }
        const saveRes = STORE.save();
        if (saveRes && saveRes.blocked) {
          STORE.state.journal = prevJournal;
          if (hadStateF10 && STORE.state.onboarding && STORE.state.onboarding.first10) {
            STORE.state.onboarding.first10.sentToJournal = prevSentState;
          }
          d.sentToJournal = prevSentDraft;
          this.render();
          return;
        }
        const p = saveRes && saveRes.commitPromise ? saveRes.commitPromise : Promise.resolve({ ok: true, idbOk: true });
        p.then(res => {
          if (res && res.ok === false) {
            STORE.state.journal = prevJournal;
            if (hadStateF10 && STORE.state.onboarding && STORE.state.onboarding.first10) {
              STORE.state.onboarding.first10.sentToJournal = prevSentState;
            }
            d.sentToJournal = prevSentDraft;
            this.toast('Gửi sang Nhật ký chưa hoàn tất — nội dung bài thử vẫn được giữ nguyên để bạn thử lại.');
            this.render();
            return;
          }
          d.sentToJournal = true;
          this.toast('Đã gửi bài thử 10 phút vào Nhật ký Hiệu chỉnh niềm tin.');
          this.render();
        });
      },

      renderFirst10Experience() {
        const d = this._getFirst10Draft();
        const confSteps = [50, 60, 70, 80, 90];
        const stanceOptions = [
          { id: 'buy', label: 'Tin và cân nhắc mua' },
          { id: 'skeptical', label: 'Nghi ngờ, chưa đủ cơ sở' },
          { id: 'unsure', label: 'Chưa chắc chắn' }
        ];
        const checkItems = [
          {
            id: 'control_group',
            label: 'Có nhóm đối chứng (không uống hoặc uống giả dược) để so sánh không?',
            hint: 'Không có nhóm so sánh thì không biết người dùng tỉnh táo hơn do viên uống, do ngủ ngon hơn hay do hiệu ứng kỳ vọng (Bài L12).'
          },
          {
            id: 'sample_bias',
            label: '200 người khảo sát được chọn thế nào (người hài lòng tự điền hay chọn ngẫu nhiên)?',
            hint: 'Nếu chỉ hỏi khách hàng còn tiếp tục dùng hoặc tự nguyện phản hồi, tỷ lệ 85% dễ bị lệch mạnh (Bài L13).'
          },
          {
            id: 'subjective_measure',
            label: '“Cảm thấy tỉnh táo hơn” được đo bằng gì, hay chỉ là cảm giác chủ quan?',
            hint: 'Cảm giác nhất thời trong 7 ngày khác với hiệu quả tập trung đo được một cách khách quan và bền vững (Bài L6).'
          },
          {
            id: 'natural_fallacy',
            label: '“100% tự nhiên” có tự động đồng nghĩa với “hoàn toàn an toàn” không?',
            hint: 'Nhiều chất tự nhiên vẫn có liều gây hại hoặc tương tác thuốc; “tự nhiên” không thay thế bằng chứng an toàn (Bài L2).'
          }
        ];
        const stepLabels = ['1. Nhận định', '2. Kiểm tra dữ kiện', '3. Tự phản biện', '4. Cập nhật'];
        const deltaConf = d.postConf - d.initConf;
        const deltaText = deltaConf === 0 ? 'Giữ nguyên mức chắc chắn' : (deltaConf > 0 ? `Tăng +${deltaConf}%` : `Giảm ${deltaConf}%`);

        let bodyHtml = '';
        if (d.step === 1) {
          bodyHtml = `
            <div class="stack-sm gap-8">
              <div class="flabel">Bước 1/4 · Phản ứng ban đầu của bạn với quảng cáo này là gì?</div>
              <div class="row gap-6">
                ${stanceOptions.map(op => `<button type="button" id="f10-stance-${this.esc(op.id)}" class="btn btn-sm ${d.stance === op.id ? 'btn-primary' : ''}" data-act="setFirst10Stance" data-a="${this.esc(op.id)}">${this.esc(op.label)}</button>`).join('')}
              </div>
              <div class="flabel mt-4">Bạn chắc chắn bao nhiêu % về nhận định ban đầu này?</div>
              <div class="row gap-6">
                ${confSteps.map(c => `<button type="button" id="f10-init-conf-${this.esc(c)}" class="btn btn-sm ${d.initConf === c ? 'btn-primary' : ''}" data-act="setFirst10Conf" data-a="init" data-b="${this.esc(c)}">${c}%</button>`).join('')}
              </div>
              <label class="flabel mt-4" for="f10-reason">Lý do ngắn gọn (tùy chọn, 1 câu):</label>
              <textarea id="f10-reason" class="textarea textarea-xs" placeholder="Ví dụ: Con số 85% trên 200 người nghe khá thuyết phục, hoặc thấy thiếu nguồn kiểm chứng...">${this.esc(d.reason)}</textarea>
              <div class="between pt-4">
                <span class="muted t-12">Ước tính: ~2 phút</span>
                <button type="button" id="f10-next-2" class="btn btn-primary btn-sm" data-act="setFirst10Step" data-a="2">Tiếp: Kiểm tra dữ kiện →</button>
              </div>
            </div>
          `;
        } else if (d.step === 2) {
          bodyHtml = `
            <div class="stack-sm gap-8">
              <div class="flabel">Bước 2/4 · Quảng cáo trên còn bỏ ngỏ những dữ kiện nào? (Chọn tất cả ý bạn thấy còn thiếu)</div>
              <div class="stack-sm gap-6">
                ${checkItems.map(item => {
                  const picked = d.checks.includes(item.id);
                  return `
                    <div class="panel stack-sm gap-4">
                      <div class="between gap-6">
                        <span class="t-135 fw-600 c-ink">${this.esc(item.label)}</span>
                        <button type="button" id="f10-chk-${this.esc(item.id)}" class="btn btn-sm shrink-0 ${picked ? 'btn-primary' : ''}" data-act="toggleFirst10Check" data-a="${this.esc(item.id)}">${picked ? 'Đã chọn ✓' : 'Đánh dấu thiếu'}</button>
                      </div>
                      ${picked ? `<div class="muted t-125">${this.esc(item.hint)}</div>` : ''}
                    </div>
                  `;
                }).join('')}
              </div>
              <div class="muted t-125">Bạn đã phát hiện <strong>${d.checks.length}/4</strong> câu hỏi dữ kiện quan trọng mà quảng cáo chưa trả lời.</div>
              <div class="between pt-4">
                <button type="button" class="btn btn-sm" data-act="setFirst10Step" data-a="1">← Quay lại Bước 1</button>
                <button type="button" id="f10-next-3" class="btn btn-primary btn-sm" data-act="setFirst10Step" data-a="3">Tiếp: Tự phản biện →</button>
              </div>
            </div>
          `;
        } else if (d.step === 3) {
          bodyHtml = `
            <div class="stack-sm gap-8">
              <div class="flabel">Bước 3/4 · Tự phản biện chính mình (không cần đúng ngay, chỉ cần trung thực)</div>
              <label class="t-13 fw-600 c-ink" for="f10-self-critique">1. Giả sử nhận định ban đầu của bạn bị lệch — đâu có thể là điểm mù lớn nhất?</label>
              <textarea id="f10-self-critique" class="textarea textarea-xs" placeholder="Ví dụ: Mình dễ bị ấn tượng bởi con số 85% / hoặc mình bác bỏ quá nhanh mà chưa xem họ có công bố nghiên cứu thật không...">${this.esc(d.selfCritique)}</textarea>
              <label class="t-13 fw-600 c-ink" for="f10-change-cond">2. Bằng chứng cụ thể nào sẽ khiến bạn đổi ý?</label>
              <textarea id="f10-change-cond" class="textarea textarea-xs" placeholder="Ví dụ: Một thử nghiệm có nhóm giả dược độc lập công bố rõ cỡ mẫu, cách đo và tác dụng phụ...">${this.esc(d.changeCondition)}</textarea>
              <div class="between pt-4">
                <button type="button" class="btn btn-sm" data-act="setFirst10Step" data-a="2">← Quay lại Bước 2</button>
                <button type="button" id="f10-next-4" class="btn btn-primary btn-sm" data-act="setFirst10Step" data-a="4">Tiếp: Cập nhật mức chắc chắn →</button>
              </div>
            </div>
          `;
        } else {
          bodyHtml = `
            <div class="stack-sm gap-8">
              <div class="flabel">Bước 4/4 · Sau khi kiểm tra dữ kiện và tự phản biện, mức chắc chắn hiện tại của bạn là bao nhiêu?</div>
              <div class="row gap-6">
                ${confSteps.map(c => `<button type="button" id="f10-post-conf-${this.esc(c)}" class="btn btn-sm ${d.postConf === c ? 'btn-primary' : ''}" data-act="setFirst10Conf" data-a="post" data-b="${this.esc(c)}">${c}%</button>`).join('')}
              </div>
              <label class="flabel mt-4" for="f10-conclusion">Kết luận ngắn của bạn sau 4 bước (1–2 câu):</label>
              <textarea id="f10-conclusion" class="textarea textarea-xs" placeholder="Ví dụ: Chưa mua vội; cần hỏi thêm dữ liệu so sánh và nguồn kiểm định độc lập...">${this.esc(d.conclusion)}</textarea>
              <div class="between pt-4">
                <button type="button" class="btn btn-sm" data-act="setFirst10Step" data-a="3">← Quay lại Bước 3</button>
                <button type="button" id="f10-complete-btn" class="btn btn-primary btn-sm" data-act="completeFirst10">Hoàn tất bài thử 10 phút ✓</button>
              </div>
              ${d.completed ? `
                <div class="ed-sub stack-sm gap-8 mt-4">
                  <div class="between">
                    <strong class="t-14 c-ink">Tóm tắt buổi trải nghiệm 10 phút đầu</strong>
                    <span class="badge b-verified">Đã lưu</span>
                  </div>
                  <div class="t-13">
                    Mức chắc chắn: <strong>${d.initConf}% → ${d.postConf}%</strong> (${this.esc(deltaText)}) · Dữ kiện còn thiếu đã phát hiện: <strong>${d.checks.length}/4</strong>.
                  </div>
                  <p class="muted t-125">Bạn vừa đi qua đúng vòng lặp cốt lõi của LOGOS: nhận định → soi dữ kiện thiếu → tự phản biện → cập nhật độ chắc chắn. Từ đây bạn có thể học sâu theo từng bài mà không bị ngợp thuật ngữ.</p>
                  <div class="row gap-6">
                    <button type="button" id="f10-send-journal" class="btn btn-sm" data-act="sendFirst10ToJournal">${d.sentToJournal ? 'Cập nhật lại vào Nhật ký' : 'Lưu vào Nhật ký Hiệu chỉnh'}</button>
                    <button type="button" class="btn btn-primary btn-sm" data-act="openLesson" data-a="L1">Bắt đầu Bài 1 (L1) →</button>
                    <button type="button" class="btn btn-sm" data-act="resetFirst10">Làm lại</button>
                  </div>
                </div>
              ` : ''}
            </div>
          `;
        }

        return `
          <section class="vbar-primary stack-md" aria-label="Bài trải nghiệm 10 phút đầu">
            <div class="between gap-8">
              <div>
                <span class="kicker c-accent">Trải nghiệm 10 phút đầu · Không cần thuộc thuật ngữ</span>
                <h3 class="t-17 mt-2">Tình huống thực tế: Quảng cáo viên uống “BrainBoost”</h3>
              </div>
              <button type="button" class="link-btn muted t-12 shrink-0" data-act="closeFirst10">Thu gọn</button>
            </div>
            <blockquote class="epigraph m-0">
              “Khảo sát 200 người dùng cho thấy 85% cảm thấy tỉnh táo hơn sau 7 ngày! Chuyên gia khuyên dùng — 100% thảo dược tự nhiên nên hoàn toàn an toàn.”
            </blockquote>
            <div class="row gap-6">
              ${stepLabels.map((lbl, idx) => {
                const n = idx + 1;
                return `<button type="button" class="chip ${d.step === n ? 'btn-primary' : ''}" data-act="setFirst10Step" data-a="${this.esc(n)}">${this.esc(lbl)}</button>`;
              }).join('')}
            </div>
            <progress class="prog-bar" value="${d.step}" max="4" aria-label="Bước ${d.step} trên 4"></progress>
            ${bodyHtml}
          </section>
        `;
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
        if (typeof this.blockIfRestorePending === 'function' && this.blockIfRestorePending()) return;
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
