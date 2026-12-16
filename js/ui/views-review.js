'use strict';

/* =========================================================================
   UI REVIEW (2/3): Nhật ký Hiệu chỉnh, Hồ sơ Phản biện & Ôn tập Chủ động
   ========================================================================= */
Object.assign(UI, {
      /* =======================================================================
         VIEW 7: NHẬT KÝ & ÔN TẬP (4 SUB-TABS)
         ======================================================================= */
      viewJournal() {
        let sub = '';

        if (this.journalTab === 'beliefs') {
          sub = `
            <div class="stack-md">
              <div class="box stack-sm">
                <h3 class="t-18">Ghi nhận một lần Hiệu chỉnh Niềm tin</h3>
                <div>
                  <label class="flabel" for="j-topic">Chủ đề / Vấn đề</label>
                  <input id="j-topic" class="input" value="${this.esc(this.journalDraft.topic)}" placeholder="Chủ đề / Vấn đề..." />
                </div>
                <div class="grid-2">
                  <div class="stack-sm gap-5">
                    <label class="flabel m-0" for="j-before">Niềm tin ban đầu</label>
                    <input id="j-before" class="input" value="${this.esc(this.journalDraft.before)}" placeholder="Niềm tin ban đầu..." />
                    <div class="between"><label class="muted" for="j-bc">Độ chắc chắn ban đầu:</label><strong id="j-bc-v" class="mono">${this.journalDraft.beforeConf}%</strong></div>
                    <input id="j-bc" type="range" min="0" max="100" step="5" value="${this.journalDraft.beforeConf}" data-in="syncSliderLabel" data-a="j-bc-v" />
                  </div>
                  <div class="stack-sm gap-5">
                    <label class="flabel m-0" for="j-after">Niềm tin sau cập nhật</label>
                    <input id="j-after" class="input" value="${this.esc(this.journalDraft.after)}" placeholder="Niềm tin sau cập nhật..." />
                    <div class="between"><label class="muted" for="j-ac">Độ chắc chắn mới:</label><strong id="j-ac-v" class="mono">${this.journalDraft.afterConf}%</strong></div>
                    <input id="j-ac" type="range" min="0" max="100" step="5" value="${this.journalDraft.afterConf}" data-in="syncSliderLabel" data-a="j-ac-v" />
                  </div>
                </div>
                <div>
                  <label class="flabel" for="j-ev">Bằng chứng hoặc lập luận mới</label>
                  <input id="j-ev" class="input" value="${this.esc(this.journalDraft.evidence)}" placeholder="Bằng chứng hoặc lập luận mới..." />
                </div>
                <div>
                  <label class="flabel" for="j-fals">Điều kiện đổi ý trong tương lai</label>
                  <input id="j-fals" class="input" value="${this.esc(this.journalDraft.falsifier)}" placeholder="Điều kiện nào trong tương lai sẽ tiếp tục làm bạn đổi ý?" />
                </div>
                <div class="between mt-2">
                  <span class="muted t-115">Ghi nhận bằng chứng <strong>NL6 (Điều chỉnh quan điểm)</strong> khi có bằng chứng mới cụ thể và cập nhật quan điểm/mức chắc chắn (thêm điều kiện đổi ý cho Mức 3; bản mẫu sẵn không tính).</span>
                  <button type="button" class="btn btn-primary btn-sm shrink-0" data-act="addJournal">Lưu vào Nhật ký</button>
                </div>
              </div>

              ${this.renderCalibrationSummary()}

              <div class="stack-sm">
                <h3 class="t-17">Lịch sử Hiệu chỉnh Niềm tin (${STORE.state.journal.length})</h3>
                <div class="ed-list">
                ${STORE.state.journal.map(item => `
                  <div class="ed-row gap-6">
                    <div class="between">
                      <strong>${this.esc(item.topic)}</strong>
                      <div class="row"><span class="ed-meta">${this.esc(item.date)}</span><button type="button" class="btn btn-sm" data-act="deleteJournal" data-a="${UI.esc(item.id)}">Xóa</button></div>
                    </div>
                    <div class="grid-2 t-135">
                      <div class="vbar-soft"><strong>Trước (${this.esc(item.beforeConf)}%):</strong> ${this.esc(item.before)}</div>
                      <div class="vbar-soft"><strong>Sau (${this.esc(item.afterConf)}%):</strong> ${this.esc(item.after)}</div>
                    </div>
                    <div class="muted"><strong>Dữ kiện mới:</strong> ${this.esc(item.evidence)}</div>
                    <div class="muted"><strong>Điều kiện đổi ý:</strong> ${this.esc(item.falsifier || 'Chưa ghi')}</div>
                  </div>
                `).join('')}
                </div>
              </div>

              <div class="stack-sm">
                <div class="between">
                  <h3 class="t-17">Suy ngẫm (${STORE.state.reflections.length})</h3>
                  <div class="row">
                    <button type="button" class="btn btn-sm" data-act="navigate" data-a="manifesto">6 câu khởi đầu</button>
                    <button type="button" class="btn btn-sm" data-act="navigate" data-a="heritage" data-b="quotes">5 trích dẫn</button>
                  </div>
                </div>
                ${STORE.state.reflections.length === 0
                  ? '<p class="muted">Chưa có suy ngẫm nào. Mở 6 câu hỏi ở trang Tư tưởng &amp; Khởi nguyên để bắt đầu.</p>'
                  : `<div class="ed-list">${STORE.state.reflections.map(r => `
                    <div class="ed-row gap-4">
                      <div class="between">
                        <strong class="t-14">${this.esc(r.question)}</strong>
                        <div class="row"><span class="ed-meta">${this.esc(r.date)}</span><button type="button" class="btn btn-sm" data-act="deleteReflection" data-a="${UI.esc(r.id)}">Xóa</button></div>
                      </div>
                      <p class="prose t-14">${this.esc(r.answer)}</p>
                    </div>
                  `).join('')}</div>`
                }
              </div>
            </div>
          `;
        } else if (this.journalTab === 'critiques') {
          sub = `
            <div class="stack-md">
              <div class="stack-sm">
                <div class="between">
                  <h3 class="t-18">Phản biện Bài học &amp; Phản hồi AI (${STORE.state.critiques.length})</h3>
                  <button type="button" class="btn btn-sm" data-act="openCritiqueByKey" data-a="general">+ Viết phản biện mới</button>
                </div>
                ${STORE.state.critiques.length === 0
                  ? '<p class="muted">Chưa có bản ghi nào. Bạn có thể bấm “Phản biện bài học này” hoặc “Phản biện phản hồi AI này” ở bất kỳ bài học hoặc phòng thí nghiệm nào.</p>'
                  : STORE.state.critiques.map(c => `
                    <div class="vbar-soft stack-sm gap-5">
                      <div class="between">
                        <strong>${this.esc(c.target)}</strong>
                        <div class="row"><span class="badge b-debated">${this.esc(c.type)}</span><button type="button" class="btn btn-sm" data-act="deleteCritique" data-a="${UI.esc(c.id)}">Xóa</button></div>
                      </div>
                      <p class="prose t-14">${this.esc(c.body)}</p>
                      <span class="mono muted t-11">${this.esc(c.date)}</span>
                    </div>
                  `).join('')
                }
              </div>

              <hr class="hairline" />

              <div class="stack-sm">
                <div class="between">
                  <h3 class="t-18">Bài tập 9 bước Di sản Tư tưởng (${STORE.state.heritageWorks.length})</h3>
                  <button type="button" class="btn btn-sm btn-primary" data-act="navigate" data-a="heritage" data-b="exercise">+ Làm bài mới</button>
                </div>
                ${STORE.state.heritageWorks.length === 0
                  ? '<p class="muted">Chưa có bài phân tích 9 bước nào được lưu.</p>'
                  : STORE.state.heritageWorks.map(w => `
                    <details class="acc">
                      <summary>
                        <span>${this.esc(w.data.target)} <span class="mono muted fw-400 t-115">(${this.esc(w.date)})</span></span>
                        <span class="badge b-theory">${w.data.stance === 'conditional' ? 'Hai chiều có điều kiện' : w.data.stance === 'support_cond' ? 'Ủng hộ có điều kiện' : 'Phản biện trọng tâm'}</span>
                      </summary>
                      <div class="stack-sm t-135 c-ink2">
                        <div><strong>1. Diễn giải:</strong> ${this.esc(w.data.s1)}</div>
                        ${w.data.s2 ? `<div><strong>2. Vấn đề gốc:</strong> ${this.esc(w.data.s2)}</div>` : ''}
                        ${w.data.s3 ? `<div><strong>3. Đóng góp:</strong> ${this.esc(w.data.s3)}</div>` : ''}
                        ${w.data.s4 ? `<div><strong>4. Giới hạn:</strong> ${this.esc(w.data.s4)}</div>` : ''}
                        ${w.data.s5 ? `<div><strong>5. Steelman:</strong> ${this.esc(w.data.s5)}</div>` : ''}
                        ${w.data.s6 ? `<div><strong>6. Phản biện:</strong> ${this.esc(w.data.s6)}</div>` : ''}
                        ${w.data.s7 ? `<div><strong>7. So sánh:</strong> ${this.esc(w.data.s7)}</div>` : ''}
                        <div><strong>8. Đánh giá độc lập:</strong> ${this.esc(w.data.s8)}</div>
                        ${w.data.s9 ? `<div><strong>9. Điều kiện đổi ý:</strong> ${this.esc(w.data.s9)}</div>` : ''}
                        <div class="ta-right"><button type="button" class="btn btn-sm" data-act="deleteHeritageWork" data-a="${UI.esc(w.id)}">Xóa bài này</button></div>
                      </div>
                    </details>
                  `).join('')
                }
              </div>
            </div>
          `;
        } else if (this.journalTab === 'recall') {
          const allCards = STORE.allRecallCards();
          const deck = this.getRecallPool();
          const dueCount = STORE.dueRecallCount();
          const customCount = STORE.state.customRecallCards.length;
          const packCardCount = (STORE.state.contentPacks || []).reduce((s, p) => s + (p.recallCards || []).length, 0);
          const now = Date.now();
          const nc = this.newCardDraft;

          const newCardPanel = this.showNewCardForm ? `
            <div class="box stack-sm">
              <div class="between">
                <strong class="t-15">Tạo Thẻ Ôn tập Chủ động của riêng bạn</strong>
                <button type="button" class="btn btn-sm" data-act="hideNewCardForm">Đóng</button>
              </div>
              <input id="nc-topic" class="input" aria-label="Chủ đề thẻ ôn tập mới" value="${this.esc(nc.topic)}" placeholder="Chủ đề / Phân hệ (ví dụ: L6 · Nhân quả, Đời sống...)" />
              <textarea id="nc-q" class="textarea" aria-label="Câu hỏi mặt trước" placeholder="Câu hỏi tự kiểm tra (mặt trước) — nên viết câu hỏi mở “Vì sao / Phân biệt / Dựng phản ví dụ”...">${this.esc(nc.q)}</textarea>
              <textarea id="nc-a" class="textarea" aria-label="Điểm cốt lõi mặt sau" placeholder="Điểm cốt lõi cần nhớ bằng lời của bạn (mặt sau)...">${this.esc(nc.a)}</textarea>
              <div class="between">
                <span class="muted t-12">Thẻ tự tạo được ưu tiên đưa vào lịch lặp lại ngắt quãng &amp; xuất cùng Sổ tay (.md).</span>
                <button type="button" class="btn btn-primary btn-sm" data-act="addCustomRecallCard">Lưu thẻ mới ✓</button>
              </div>
            </div>
          ` : '';

          const recallTopicGroups = ['all'].concat(DATA.LESSON_ORDER, ['Di sản', 'Lab', 'Tự tạo'], packCardCount > 0 ? ['Gói mở rộng'] : []);
          const controlsBar = `
            <div class="stack-sm gap-8">
              <div class="between">
                <div class="seg">
                  <button type="button" class="${this.recallFilter === 'due' ? 'active' : ''}" data-act="setRecallFilter" data-a="due">Đến hạn (${dueCount})</button>
                  <button type="button" class="${this.recallFilter === 'all' ? 'active' : ''}" data-act="setRecallFilter" data-a="all">Tất cả (${allCards.length})</button>
                  ${customCount > 0 ? `<button type="button" class="${this.recallFilter === 'custom' ? 'active' : ''}" data-act="setRecallFilter" data-a="custom">Tự tạo (${customCount})</button>` : ''}
                </div>
                <div class="row gap-6">
                  <button type="button" class="btn btn-sm" data-act="exportAnkiTSV">Xuất Anki (.tsv)</button>
                  <button type="button" class="btn btn-sm ${this.showNewCardForm ? '' : 'btn-primary'}" data-act="toggleNewCardForm">${this.showNewCardForm ? 'Ẩn khung tạo thẻ' : '+ Tạo thẻ của tôi'}</button>
                </div>
              </div>
              <div class="between">
                <span class="muted t-12">Lọc chủ đề (mẹo: <span class="mono">Ctrl+Enter</span> mở đáp án):</span>
                <select class="select select-sm minw-170" aria-label="Lọc thẻ ôn tập theo chủ đề" data-chg="setRecallTopicFilter">
                  ${recallTopicGroups.map(g => {
                    const lbl = g === 'all' ? 'Mọi chủ đề' : hasOwnKey(DATA.LESSONS, g) ? `${g}: ${(DATA.LESSONS[g].title || '').split('—')[0].trim().slice(0, 26)}` : g;
                    return `<option value="${this.esc(g)}" ${this.recallTopicFilter === g ? 'selected' : ''}>${this.esc(lbl)}</option>`;
                  }).join('')}
                </select>
              </div>
            </div>
          `;

          if (deck.length === 0) {
            const hasTopicFilter = (this.recallTopicFilter || 'all') !== 'all';
            const emptyTitle = hasTopicFilter
              ? 'Không có thẻ nào khớp bộ lọc hiện tại'
              : this.recallFilter === 'due'
                ? 'Đã hoàn thành toàn bộ thẻ đến hạn hôm nay'
                : 'Chưa có thẻ ôn tập nào trong mục này';
            const emptyDesc = hasTopicFilter
              ? (dueCount > 0
                  ? `Không còn thẻ nào thuộc bộ lọc chủ đề “${this.esc(this.recallTopicFilter)}” (hệ thống vẫn còn ${dueCount} thẻ đến hạn ở các chủ đề khác).`
                  : `Không có thẻ nào thuộc bộ lọc chủ đề “${this.esc(this.recallTopicFilter)}”.`)
              : 'Khoảng giãn cách sẽ tự động tăng dần sau mỗi lần bạn vận dụng tốt. Bạn có thể tạo thêm thẻ mới từ trải nghiệm đọc sách/tự học hoặc xem lại toàn bộ bộ thẻ.';
            sub = `
              <div class="stack-md">
                ${controlsBar}
                ${newCardPanel}
                <div class="vbar-accent stack-sm">
                  <h3 class="t-19">${emptyTitle}</h3>
                  <p class="prose t-14">${emptyDesc}</p>
                  <div class="row">
                    ${hasTopicFilter
                      ? `<button type="button" class="btn btn-sm" data-act="resetRecallFilters">Xóa bộ lọc &amp; xem tất cả (${allCards.length} thẻ) →</button>`
                      : `<button type="button" class="btn btn-sm" data-act="setRecallFilter" data-a="all">Xem tất cả ${allCards.length} thẻ →</button>`
                    }
                    <button type="button" class="btn btn-primary btn-sm" data-act="toggleNewCardForm">+ Tạo thẻ ôn tập mới</button>
                  </div>
                </div>
                ${this.renderRecallHeatmap()}
                ${this.methodFootnote(['testing', 'spacing', 'generation'])}
              </div>
            `;
          } else {
            if (this.recallIdx >= deck.length) this.recallIdx = 0;
            const card = deck[this.recallIdx];
            const st = STORE.state.recallState[card.id];
            const intervals = this.calcRecallIntervals(card.id);
            const statusTxt = !st ? 'Chưa ôn' : st.nextReview <= now ? 'Đến hạn ôn' : `Ôn lại sau ${Math.max(1, Math.ceil((st.nextReview - now) / 86400000))} ngày`;
            const streakTxt = st && st.reviews ? ` · Đã ôn ${st.reviews} lần` : '';

            sub = `
              <div class="stack-md">
                ${controlsBar}
                ${newCardPanel}
                <div class="vbar-primary stack-sm">
                  <div class="between">
                    <span class="kicker">Thẻ ${this.recallIdx + 1} / ${deck.length} · ${this.esc(card.topic)}${streakTxt}</span>
                    <div class="row gap-6">
                      ${card.custom ? '<span class="badge b-hypothesis">Thẻ tự tạo</span>' : ''}
                      <span class="badge ${!st || st.nextReview <= now ? 'b-debated' : 'b-verified'}">${statusTxt}</span>
                    </div>
                  </div>
                  <h3 class="t-19">${this.esc(card.q)}</h3>
                  <textarea id="rc-draft" class="textarea" aria-label="Tự diễn giải câu trả lời của bạn" placeholder="Tự diễn giải bằng lời bạn trước khi xem đáp án...">${this.esc(this.recallDraft)}</textarea>
                  ${!this.recallRevealed
                    ? `<div class="between"><button type="button" class="btn btn-primary btn-sm" data-act="revealRecall">Xem đáp án</button>${card.custom ? `<button type="button" class="btn btn-sm" data-act="deleteCustomRecallCard" data-a="${UI.esc(card.id)}">Xóa thẻ</button>` : ''}</div>`
                    : `<div class="ed-sub">
                        <strong>Điểm cốt lõi:</strong>
                        <p class="prose t-14">${this.esc(card.a)}</p>
                        <div class="row mt-4">
                          <span class="muted">Mức nhớ:</span>
                          <button type="button" class="btn btn-sm" data-act="rateRecall" data-a="${UI.esc(card.id)}" data-b="hard">Còn mờ (${intervals.hard}n)</button>
                          <button type="button" class="btn btn-sm" data-act="rateRecall" data-a="${UI.esc(card.id)}" data-b="good">Cơ bản (${intervals.good}n)</button>
                          <button type="button" class="btn btn-primary btn-sm" data-act="rateRecall" data-a="${UI.esc(card.id)}" data-b="easy">Vận dụng tốt (${intervals.easy}n)</button>
                        </div>
                      </div>`
                  }
                  <div class="between rule-top">
                    <button type="button" class="btn btn-sm" data-act="stepRecall" data-a="-1">← Thẻ trước</button>
                    <button type="button" class="btn btn-sm" data-act="stepRecall" data-a="1">Thẻ tiếp →</button>
                  </div>
                </div>
                ${this.renderRecallHeatmap()}
                ${this.methodFootnote(['testing', 'spacing', 'generation'])}
              </div>
            `;
          }
        } else {
          sub = this.renderJournalBackupTab();
        }

        const activeJournalTab = ['beliefs', 'critiques', 'recall', 'backup'].includes(this.journalTab) ? this.journalTab : 'backup';
        return `
          <div class="stack">
            <header class="between">
              <div>
                <div class="kicker">Siêu nhận thức &amp; dữ liệu</div>
                <h1 class="page-title">Nhật ký &amp; Ôn tập</h1>
              </div>
              <button type="button" class="btn btn-sm" data-act="openCompetencyModal">Hồ sơ 6 năng lực</button>
            </header>
            <div class="tab-bar" role="tablist" aria-label="Phân mục Nhật ký và Ôn tập">
              <button type="button" id="jr-tab-beliefs" role="tab" tabindex="${activeJournalTab === 'beliefs' ? '0' : '-1'}" aria-controls="jr-panel" aria-selected="${activeJournalTab === 'beliefs' ? 'true' : 'false'}" class="tab-btn ${activeJournalTab === 'beliefs' ? 'active' : ''}" data-act="setJournalTab" data-a="beliefs">A. Nhật ký</button>
              <button type="button" id="jr-tab-critiques" role="tab" tabindex="${activeJournalTab === 'critiques' ? '0' : '-1'}" aria-controls="jr-panel" aria-selected="${activeJournalTab === 'critiques' ? 'true' : 'false'}" class="tab-btn ${activeJournalTab === 'critiques' ? 'active' : ''}" data-act="setJournalTab" data-a="critiques">B. Phản biện (${STORE.state.critiques.length + STORE.state.heritageWorks.length})</button>
              <button type="button" id="jr-tab-recall" role="tab" tabindex="${activeJournalTab === 'recall' ? '0' : '-1'}" aria-controls="jr-panel" aria-selected="${activeJournalTab === 'recall' ? 'true' : 'false'}" class="tab-btn ${activeJournalTab === 'recall' ? 'active' : ''}" data-act="setJournalTab" data-a="recall">C. Ôn tập (${STORE.dueRecallCount()}/${STORE.allRecallCards().length})</button>
              <button type="button" id="jr-tab-backup" role="tab" tabindex="${activeJournalTab === 'backup' ? '0' : '-1'}" aria-controls="jr-panel" aria-selected="${activeJournalTab === 'backup' ? 'true' : 'false'}" class="tab-btn ${activeJournalTab === 'backup' ? 'active' : ''}" data-act="setJournalTab" data-a="backup">D. Sao lưu</button>
            </div>
            <div id="jr-panel" role="tabpanel" aria-labelledby="jr-tab-${this.esc(activeJournalTab)}">
              ${sub}
            </div>
          </div>
        `;
      },

      addJournal() {
        if (typeof this.blockIfRestorePending === 'function' && this.blockIfRestorePending()) return;
        const g = id => (document.getElementById(id)?.value || '').trim();
        const topic = g('j-topic'), before = g('j-before'), after = g('j-after');
        if (!topic || !before || !after) {
          this.toast('Vui lòng nhập Chủ đề, Niềm tin ban đầu và Niềm tin cập nhật.');
          return;
        }
        STORE.state.journal.unshift({
          id: STORE.uid('j'),
          date: STORE.localDateKey(),
          topic, before, after,
          beforeConf: Number(document.getElementById('j-bc')?.value || 75),
          afterConf: Number(document.getElementById('j-ac')?.value || 60),
          evidence: g('j-ev') || 'Tự rà soát lại tiền đề và bằng chứng.',
          falsifier: g('j-fals')
        });
        this.journalDraft = { topic: '', before: '', after: '', beforeConf: 75, afterConf: 60, evidence: '', falsifier: '' };
        STORE.save();
        this.toast('Đã lưu bản ghi hiệu chỉnh niềm tin.');
        this.render();
      },

      setJournalTab(tab) {
        this.flushActiveInputs();
        this.journalTab = tab;
        this.syncHash(false);
        this.render();
      },

      deleteListItemWithUndo(listKey, id, label, flushFirst) {
        if (typeof this.blockIfRestorePending === 'function' && this.blockIfRestorePending()) return;
        if (flushFirst) this.flushActiveInputs();
        const arr = STORE.state[listKey];
        if (!Array.isArray(arr)) return;
        const idx = arr.findIndex(x => x.id === id);
        if (idx < 0) return;
        const removed = arr[idx];
        arr.splice(idx, 1);
        STORE.save();
        this.render();
        this.toast(`Đã xóa ${label}.`, {
          actionLabel: 'Hoàn tác',
          onAction: () => {
            STORE.state[listKey].splice(Math.min(idx, STORE.state[listKey].length), 0, removed);
            STORE.save();
            this.render();
            this.toast(`Đã khôi phục ${label}.`);
          }
        });
      },

      deleteJournal(id) { this.deleteListItemWithUndo('journal', id, 'bản ghi hiệu chỉnh', true); },
      deleteReflection(id) { this.deleteListItemWithUndo('reflections', id, 'suy ngẫm', true); },
      deleteCritique(id) { this.deleteListItemWithUndo('critiques', id, 'bản ghi phản biện', false); },
      deleteHeritageWork(id) { this.deleteListItemWithUndo('heritageWorks', id, 'bài phân tích 9 bước', false); },

      renderCalibrationSummary() {
        const list = (STORE.state.journal || []).filter(j => j && j.id !== 'j_seed');
        if (list.length === 0) {
          return `
            <div class="ed-sub gap-4">
              <strong class="t-13">Xu hướng hiệu chỉnh (0 bản ghi của bạn)</strong>
              <div class="muted t-125">Bản ghi mẫu sẵn không được tính vào thống kê. Hãy ghi nhận ít nhất 1 lần hiệu chỉnh niềm tin thật để theo dõi xu hướng độ chắc chắn của bạn.</div>
            </div>
          `;
        }
        const avgBefore = Math.round(list.reduce((s, x) => s + Number(x.beforeConf || 0), 0) / list.length);
        const avgAfter = Math.round(list.reduce((s, x) => s + Number(x.afterConf || 0), 0) / list.length);
        const avgDelta = avgAfter - avgBefore;
        const withFalsifier = list.filter(x => (x.falsifier || '').trim().length > 0).length;
        const trendTxt = avgDelta < -5
          ? 'Xu hướng tốt: bạn thường hạ bớt độ chắc chắn chủ quan ban đầu sau khi kiểm chứng bằng chứng.'
          : avgDelta > 5
            ? 'Bạn thường tăng độ chắc chắn sau khi kiểm chứng — hãy rà thêm xem có bỏ sót phản chứng không.'
            : 'Mức độ chắc chắn trước và sau khá cân bằng — tiếp tục ghi nhận điều kiện đổi ý rõ ràng.';
        return `
          <div class="ed-sub gap-6">
            <div class="between t-13">
              <strong>Xu hướng hiệu chỉnh (${list.length} bản ghi thật)</strong>
              <span class="ed-meta">TB Trước: <strong>${avgBefore}%</strong> → Sau: <strong>${avgAfter}%</strong> (${avgDelta >= 0 ? '+' + avgDelta : avgDelta}%)</span>
            </div>
            <div class="muted t-125">${trendTxt} Có <strong>${withFalsifier}/${list.length}</strong> bản ghi đã nêu điều kiện đổi ý.</div>
          </div>
        `;
      },

      toggleNewCardForm() {
        this.flushActiveInputs();
        this.showNewCardForm = !this.showNewCardForm;
        this.render();
      },

      addCustomRecallCard() {
        if (typeof this.blockIfRestorePending === 'function' && this.blockIfRestorePending()) return;
        const topic = (document.getElementById('nc-topic')?.value || '').trim() || 'Tự tạo';
        const q = (document.getElementById('nc-q')?.value || '').trim();
        const a = (document.getElementById('nc-a')?.value || '').trim();
        if (!q || !a) {
          this.toast('Vui lòng nhập đầy đủ Câu hỏi và Điểm cốt lõi.');
          return;
        }
        STORE.state.customRecallCards.unshift({ id: STORE.uid('crc'), topic, q, a, custom: true });
        this.newCardDraft = { topic: '', q: '', a: '' };
        this.showNewCardForm = false;
        this.recallIdx = 0;
        this.recallRevealed = false;
        this.recallDraft = '';
        STORE.save();
        this.toast('Đã thêm thẻ mới vào bộ Ôn tập Chủ động!');
        this.render();
      },

      deleteCustomRecallCard(id) {
        if (typeof this.blockIfRestorePending === 'function' && this.blockIfRestorePending()) return;
        this.flushActiveInputs();
        const idx = STORE.state.customRecallCards.findIndex(c => c.id === id);
        if (idx < 0) return;
        const removed = STORE.state.customRecallCards[idx];
        const prevState = STORE.state.recallState[id] ? Object.assign({}, STORE.state.recallState[id]) : null;
        STORE.state.customRecallCards.splice(idx, 1);
        delete STORE.state.recallState[id];
        if (this.homeRecallCardId === id) this.homeRecallCardId = null;
        if (this.recallFilter === 'custom' && STORE.state.customRecallCards.length === 0) {
          this.recallFilter = 'due';
          this.recallIdx = 0;
        }
        STORE.save();
        this.render();
        this.toast('Đã xóa thẻ tự tạo.', {
          actionLabel: 'Hoàn tác',
          onAction: () => {
            STORE.state.customRecallCards.splice(Math.min(idx, STORE.state.customRecallCards.length), 0, removed);
            if (prevState) STORE.state.recallState[id] = prevState;
            STORE.save();
            this.render();
            this.toast('Đã khôi phục thẻ tự tạo.');
          }
        });
      },

      getRecallPool() {
        const all = STORE.allRecallCards();
        const now = Date.now();
        let pool = this.recallFilter === 'all'
          ? all
          : this.recallFilter === 'custom'
            ? STORE.state.customRecallCards
            : all.filter(c => {
                const r = STORE.state.recallState[c.id];
                return !r || !r.nextReview || r.nextReview <= now;
              });
        const tf = this.recallTopicFilter || 'all';
        if (tf !== 'all') {
          if (tf === 'Tự tạo') pool = pool.filter(c => !!c.custom);
          else if (tf === 'Gói mở rộng') {
            const packIds = new Set((STORE.state.contentPacks || []).flatMap(p => (p.recallCards || []).map(rc => rc.id)));
            pool = pool.filter(c => packIds.has(c.id));
          }
          else if (tf === 'Di sản') pool = pool.filter(c => (c.topic || '').startsWith('Di sản') || (c.topic || '').startsWith('II-B'));
          else if (tf === 'Lab') pool = pool.filter(c => (c.topic || '').startsWith('Lab'));
          else pool = pool.filter(c => (c.topic || '').startsWith(tf + ' ') || (c.topic || '').includes(`(${tf})`));
        }
        return pool;
      },

      setRecallTopicFilter(topic) {
        this.flushActiveInputs();
        this.recallTopicFilter = topic || 'all';
        this.recallIdx = 0;
        this.recallRevealed = false;
        this.recallDraft = '';
        this.render();
      },

      setRecallFilter(mode) {
        this.flushActiveInputs();
        this.recallFilter = mode;
        this.recallIdx = 0;
        this.recallRevealed = false;
        this.recallDraft = '';
        this.render();
      },

      resetRecallFilters() {
        this.flushActiveInputs();
        this.recallFilter = 'all';
        this.recallTopicFilter = 'all';
        this.recallIdx = 0;
        this.recallRevealed = false;
        this.recallDraft = '';
        this.render();
      },

      calcRecallIntervals(cardId) {
        return STORE.calcRecallIntervals(cardId);
      },

      revealRecall() {
        this.recallDraft = document.getElementById('rc-draft')?.value || '';
        this.recallRevealed = true;
        this.render();
      },

      rateRecall(id, grade) {
        const updated = STORE.rateRecallCard(id, grade);
        this.toast(`Đã hẹn ôn lại sau ${updated.days} ngày.`);

        // In 'due' mode, current card just left the pool so keeping index naturally advances
        if (this.recallFilter === 'due') {
          const pool = this.getRecallPool();
          if (this.recallIdx >= pool.length) this.recallIdx = 0;
          this.recallRevealed = false;
          this.recallDraft = '';
          this.render();
        } else {
          this.stepRecall(1);
        }
      },

      stepRecall(delta) {
        const len = this.getRecallPool().length;
        if (len === 0) return;
        this.recallIdx = (this.recallIdx + delta + len) % len;
        this.recallRevealed = false;
        this.recallDraft = '';
        this.render();
      }
});
