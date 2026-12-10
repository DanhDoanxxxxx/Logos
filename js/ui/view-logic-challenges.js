'use strict';

/* =========================================================================
   UI LOGIC (2/2): Tam đoạn luận (Venn SVG) & Thử thách Phản ví dụ Tương tác
   ========================================================================= */
Object.assign(UI, {
      applySylPreset(pid) {
        const pr = DATA.SYLLOGISM_PRESETS.find(x => x.id === pid);
        if (!pr) return;
        this.sylState = { m1: pr.m1, m2: pr.m2, mc: pr.mc, fig: pr.fig, S: pr.S, M: pr.M, P: pr.P };
        this.render();
      },

      setSylParam(key, val) {
        this.flushActiveInputs();
        this.sylState[key] = key === 'fig' ? Number(val) : val;
        this.render();
      },

      renderSylLiveSummary() {
        const st = this.sylState;
        const S = (st.S || 'S').trim() || 'S';
        const M = (st.M || 'M').trim() || 'M';
        const P = (st.P || 'P').trim() || 'P';
        const termMap = { S, M, P };
        const res = LOGIC.evaluateSyllogism(st.m1, st.m2, st.mc, st.fig);

        const s1 = LOGIC.formatCatSentence(st.m1, termMap[res.fig.maj[0]], termMap[res.fig.maj[1]]);
        const s2 = LOGIC.formatCatSentence(st.m2, termMap[res.fig.min[0]], termMap[res.fig.min[1]]);
        const sc = LOGIC.formatCatSentence(st.mc, termMap[res.fig.conc[0]], termMap[res.fig.conc[1]]);

        let counterText = '';
        if (!res.boolValid && !res.conditionalOnly && res.counterMask !== null) {
          const items = [];
          for (let r = 1; r <= 7; r++) {
            if (res.counterMask & (1 << r)) items.push(LOGIC.describeRegion(r, S, M, P));
          }
          if (items.length > 0) {
            counterText = `
              <div class="err-banner">
                <strong>Mô hình phản ví dụ cụ thể:</strong> Giả sử tồn tại các cá thể sau: ${items.map(it => `<br/>• Cá thể ${this.esc(it)}`).join('')}<br/>
                → Khi đó <strong>Cả hai tiền đề đều Đúng</strong> nhưng <strong>Kết luận Sai</strong>.
              </div>`;
          }
        }

        const verdictBadge = res.boolValid
          ? '<span class="badge b-verified">Hợp lệ vô điều kiện (Boolean &amp; Aristotle)</span>'
          : res.conditionalOnly
            ? '<span class="badge b-hypothesis">Hợp lệ có điều kiện (Cần giả định tập không rỗng)</span>'
            : '<span class="badge b-debated">Không hợp lệ (Lỗi hình thức)</span>';

        return `
          <div class="vbar-primary stack-sm">
            <div class="between">
              <span class="mono fw-700 t-145">Dạng ${res.code} · ${this.esc(res.fig.label)}</span>
              ${verdictBadge}
            </div>
            <div class="ed-sub gap-6 t-14">
              <div><strong>Tiền đề lớn (${st.m1}):</strong> ${this.esc(s1)}</div>
              <div><strong>Tiền đề nhỏ (${st.m2}):</strong> ${this.esc(s2)}</div>
              <div class="dash-top"><strong>Kết luận (${st.mc}):</strong> ${this.esc(sc)}</div>
            </div>
            ${LOGIC.renderVennSVG(res, S, M, P)}
            ${counterText}
            ${res.fallacies.length > 0 ? `
              <div class="vbar-soft stack-sm t-135">
                <strong>Lỗi cấu trúc phát hiện được:</strong>
                <ul class="list-pad-sm">
                  ${res.fallacies.map(fl => `<li class="mb-4">${this.esc(fl)}</li>`).join('')}
                </ul>
              </div>` : `
              <p class="prose t-14">Kiểm tra đủ 256 kịch bản tập hợp Venn: không tồn tại bất kỳ mô hình nào mà hai tiền đề cùng Đúng nhưng kết luận Sai. Để lập luận trở nên <strong>Đúng đắn (Sound)</strong>, bước tiếp theo là kiểm chứng thực tế hai tiền đề.</p>
            `}
          </div>
        `;
      },

      updateSylTermsLive() {
        this.sylState.S = document.getElementById('syl-s-input')?.value || '';
        this.sylState.M = document.getElementById('syl-m-input')?.value || '';
        this.sylState.P = document.getElementById('syl-p-input')?.value || '';
        const box = document.getElementById('syl-live-box');
        if (box) box.innerHTML = this.renderSylLiveSummary();
      },

      getChallengeProgress(chId) {
        const hasStore = !!(STORE.state && STORE.state.challengeProgress && typeof STORE.state.challengeProgress === 'object');
        const persisted = hasStore ? STORE.state.challengeProgress[chId] : this.challengeState[chId];
        return persisted || { choice: '', note: '', revealed: false, matched: false, selfVerifiedCounter: false, engineVerifiedCounter: false, counterAssignment: {}, updatedAt: 0 };
      },

      setChallengeChoice(chId, choice) {
        this.flushActiveInputs();
        if (!STORE.state.challengeProgress) STORE.state.challengeProgress = {};
        const prev = this.getChallengeProgress(chId);
        if (prev.revealed) {
          this.toast('Đã đối chiếu đáp án — giữ nguyên chẩn đoán ban đầu để đảm bảo đánh giá trung thực.');
          return;
        }
        const next = Object.assign({}, prev, {
          choice,
          matched: false,
          updatedAt: Date.now()
        });
        STORE.state.challengeProgress[chId] = next;
        this.challengeState[chId] = next;
        STORE.save({ light: true });
        this.render({ preserveFocus: true });
      },

      revealChallenge(chId) {
        this.flushActiveInputs();
        const st = this.getChallengeProgress(chId);
        if (!st.choice) {
          this.toast('Hãy chọn chẩn đoán sơ bộ của bạn trước khi đối chiếu.');
          return;
        }
        const ch = DATA.LOGIC_CHALLENGES.find(x => x.id === chId);
        const matched = !!(ch && st.choice === ch.answer);
        const next = Object.assign({}, st, { revealed: true, matched, updatedAt: Date.now() });
        if (!STORE.state.challengeProgress) STORE.state.challengeProgress = {};
        STORE.state.challengeProgress[chId] = next;
        this.challengeState[chId] = next;
        STORE.save();
        this.render();
      },

      toggleChallengeCounterCheck(chId, checked) {
        this.flushActiveInputs();
        if (!STORE.state.challengeProgress) STORE.state.challengeProgress = {};
        const prev = this.getChallengeProgress(chId);
        const next = Object.assign({}, prev, { selfVerifiedCounter: !!checked, updatedAt: Date.now() });
        STORE.state.challengeProgress[chId] = next;
        this.challengeState[chId] = next;
        STORE.save();
        const statusEl = document.getElementById('ch-ev-status');
        if (statusEl) {
          const hasNote = String(next.note || '').trim().length > 0;
          const nl3Tag = next.engineVerifiedCounter
            ? ' · <strong>NL3 (Máy Logic xác nhận ✓)</strong>'
            : (hasNote && next.selfVerifiedCounter) ? ' · <strong>NL3 (Đã tự kiểm chứng)</strong>' : (hasNote ? ' · <strong>NL3 (Ghi chú)</strong>' : '');
          statusEl.innerHTML = `Đã lưu bằng chứng <strong>NL1 (Tiền đề &amp; Kết luận)</strong>${nl3Tag} cho tình huống ${this.esc(chId)}.`;
        }
      },

      toggleCounterVar(chId, varName, val) {
        this.flushActiveInputs();
        if (!STORE.state.challengeProgress) STORE.state.challengeProgress = {};
        const prev = this.getChallengeProgress(chId);
        const assign = Object.assign({}, prev.counterAssignment || {});
        assign[varName] = !!val;
        const next = Object.assign({}, prev, { counterAssignment: assign, updatedAt: Date.now() });
        STORE.state.challengeProgress[chId] = next;
        this.challengeState[chId] = next;
        STORE.save({ light: true });
        this.render({ preserveFocus: true });
      },

      verifyCounterexample(chId) {
        this.flushActiveInputs();
        const ch = DATA.LOGIC_CHALLENGES.find(x => x.id === chId);
        if (!ch || !ch.formulaCheck) return;
        const prev = this.getChallengeProgress(chId);
        const assign = prev.counterAssignment || {};
        const check = LOGIC.verifyCounterexample(ch.formulaCheck.premises, ch.formulaCheck.conclusion, assign);
        if (!check.ok) {
          this.toast(check.error || 'Không thể kiểm định phản ví dụ.');
          return;
        }
        if (!STORE.state.challengeProgress) STORE.state.challengeProgress = {};
        const next = Object.assign({}, prev, {
          counterAssignment: check.env,
          engineVerifiedCounter: prev.engineVerifiedCounter || check.isCounterexample,
          updatedAt: Date.now()
        });
        STORE.state.challengeProgress[chId] = next;
        this.challengeState[chId] = next;
        STORE.save();
        if (check.isCounterexample) {
          this.toast('Chính xác! Máy Logic xác nhận đây là phản ví dụ hợp lệ (NL3 · Mức 3).');
        } else {
          this.toast('Chưa phải phản ví dụ: cần mọi tiền đề Đúng VÀ kết luận Sai.');
        }
        this.render();
      },

      stepChallenge(delta) {
        this.flushActiveInputs();
        const n = DATA.LOGIC_CHALLENGES.length;
        this.challengeIdx = (this.challengeIdx + delta + n) % n;
        this.render();
      },

      inspectChallengeRef(chId) {
        const ch = DATA.LOGIC_CHALLENGES.find(x => x.id === chId);
        if (!ch || !ch.formRef) return;
        this.flushActiveInputs();
        if (ch.formRef.tab === 'forms') {
          this.logicTab = 'forms';
          this.logicFormId = ch.formRef.id;
          this.syncHash(false);
        } else if (ch.formRef.tab === 'syllogism') {
          this.logicTab = 'syllogism';
          this.syncHash(false);
          this.applySylPreset(ch.formRef.preset);
          window.scrollTo(0, 0);
          return;
        }
        this.render();
        window.scrollTo(0, 0);
      },

      renderLogicSyllogismTab() {
        let sub = '';
          const st = this.sylState;
          const opts = [
            { v: 'A', l: 'A — Mọi ... đều là ...' },
            { v: 'E', l: 'E — Không có ... nào là ...' },
            { v: 'I', l: 'I — Một số ... là ...' },
            { v: 'O', l: 'O — Một số ... không phải là ...' }
          ];
          sub = `
            <div class="stack-md">
              <p class="muted t-135">Kiểm tra đủ 256 mô hình tập hợp Venn cho các lập luận chứa lượng từ (“Mọi”, “Không có”, “Một số”), phân biệt logic Boolean và giả định tồn tại Aristotle.</p>

              <div class="row">
                <span class="muted t-12">Mẫu kinh điển:</span>
                ${DATA.SYLLOGISM_PRESETS.map(pr => `<button type="button" class="chip" data-act="applySylPreset" data-a="${UI.esc(pr.id)}" title="${this.esc(pr.note)}">${this.esc(pr.name)}</button>`).join('')}
              </div>

              <div class="box stack-sm">
                <div class="grid-2">
                  <div>
                    <label class="flabel" for="syl-fig-sel">Hình (Figure — vị trí trung từ M)</label>
                    <select id="syl-fig-sel" class="select" data-chg="setSylParam" data-a="fig">
                      ${Object.entries(LOGIC.SYL_FIGURES).map(([k, f]) => `<option value="${k}" ${Number(k) === st.fig ? 'selected' : ''}>${this.esc(f.label)}</option>`).join('')}
                    </select>
                  </div>
                  <div>
                    <label class="flabel" for="syl-m1-sel">Tiền đề lớn (${LOGIC.SYL_FIGURES[st.fig].maj.join(' – ')})</label>
                    <select id="syl-m1-sel" class="select" data-chg="setSylParam" data-a="m1">
                      ${opts.map(o => `<option value="${o.v}" ${o.v === st.m1 ? 'selected' : ''}>${o.l}</option>`).join('')}
                    </select>
                  </div>
                  <div>
                    <label class="flabel" for="syl-m2-sel">Tiền đề nhỏ (${LOGIC.SYL_FIGURES[st.fig].min.join(' – ')})</label>
                    <select id="syl-m2-sel" class="select" data-chg="setSylParam" data-a="m2">
                      ${opts.map(o => `<option value="${o.v}" ${o.v === st.m2 ? 'selected' : ''}>${o.l}</option>`).join('')}
                    </select>
                  </div>
                  <div>
                    <label class="flabel" for="syl-mc-sel">Kết luận (S – P)</label>
                    <select id="syl-mc-sel" class="select" data-chg="setSylParam" data-a="mc">
                      ${opts.map(o => `<option value="${o.v}" ${o.v === st.mc ? 'selected' : ''}>${o.l}</option>`).join('')}
                    </select>
                  </div>
                </div>
                <hr class="hairline" />
                <div class="grid-2">
                  <div><label class="flabel" for="syl-s-input">Chủ từ S</label><input id="syl-s-input" class="input" value="${this.esc(st.S)}" data-in="updateSylTermsLive" /></div>
                  <div><label class="flabel" for="syl-m-input">Trung từ M</label><input id="syl-m-input" class="input" value="${this.esc(st.M)}" data-in="updateSylTermsLive" /></div>
                  <div><label class="flabel" for="syl-p-input">Vị từ P</label><input id="syl-p-input" class="input" value="${this.esc(st.P)}" data-in="updateSylTermsLive" /></div>
                </div>
              </div>

              <div id="syl-live-box">
                ${this.renderSylLiveSummary()}
              </div>
            </div>
          `;
        return sub;
      },

      renderLogicChallengeTab() {
        let sub = '';
          const ch = DATA.LOGIC_CHALLENGES[this.challengeIdx] || DATA.LOGIC_CHALLENGES[0];
          const st = this.getChallengeProgress(ch.id);
          const choices = [
            { id: 'valid_check', label: 'Cấu trúc Hợp lệ (nhưng cần kiểm tra tiền đề để xét Đúng đắn)' },
            { id: 'invalid', label: 'Không hợp lệ (Sai cấu trúc / Có phản ví dụ)' }
          ];
          const isMatch = st.revealed && st.choice === ch.answer;
          const hasCounterNote = String(st.note || '').trim().length > 0;

          sub = `
            <div class="stack-md">
              <p class="muted t-135">Chẩn đoán cấu trúc và thử tự dựng phản ví dụ trước khi mở phần đối chiếu.</p>

              <div class="vbar-primary stack-md">
                <div class="between">
                  <span class="kicker">Tình huống ${this.challengeIdx + 1} / ${DATA.LOGIC_CHALLENGES.length} · ${this.esc(ch.tag)}</span>
                  ${this.badge('example')}
                </div>
                <blockquote class="epigraph t-17 m-0">${this.esc(ch.text)}</blockquote>

                <div class="stack-sm" role="group" aria-labelledby="ch-choice-lbl">
                  <div class="between">
                    <div id="ch-choice-lbl" class="flabel m-0">1. Chẩn đoán cấu trúc của bạn:</div>
                    ${st.revealed ? '<span class="muted t-115">Đã khóa chẩn đoán ban đầu</span>' : ''}
                  </div>
                  ${choices.map(opt => `
                    <button type="button" id="ch-opt-${this.esc(ch.id)}-${this.esc(opt.id)}" class="btn jc-start ta-left ${st.choice === opt.id ? 'btn-primary' : ''}" aria-pressed="${st.choice === opt.id ? 'true' : 'false'}" ${st.revealed ? 'disabled' : ''} data-act="setChallengeChoice" data-a="${UI.esc(ch.id)}" data-b="${UI.esc(opt.id)}">
                      <span>${st.choice === opt.id ? '●' : '○'} ${this.esc(opt.label)}</span>
                    </button>
                  `).join('')}
                </div>

                <div>
                  <label class="flabel" for="ch-note-input">2. Tự viết phản ví dụ hoặc điểm cần kiểm tra tiền đề (tùy chọn):</label>
                  <textarea id="ch-note-input" class="textarea" placeholder="Thử dựng một kịch bản làm mọi tiền đề Đúng mà kết luận Sai, hoặc chỉ ra tiền đề đáng ngờ...">${this.esc(st.note || '')}</textarea>
                </div>

                ${ch.formulaCheck ? (() => {
                  const fc = ch.formulaCheck;
                  const assign = st.counterAssignment || {};
                  const varKeys = Object.keys(fc.varLabels);
                  const pickedCount = varKeys.filter(k => hasOwnKey(assign, k)).length;
                  const allPicked = pickedCount === varKeys.length;
                  const check = (allPicked || st.engineVerifiedCounter) ? LOGIC.verifyCounterexample(fc.premises, fc.conclusion, assign) : null;
                  return `
                    <div class="ce-box">
                      <div class="between">
                        <strong class="t-135">3. Tự dựng Phản ví dụ (Máy Logic kiểm định 100% — NL3)</strong>
                        ${st.engineVerifiedCounter ? '<span class="badge b-verified">Máy Logic xác nhận ✓</span>' : '<span class="badge b-theory">Kiểm định tự động</span>'}
                      </div>
                      <p class="muted t-125">Hãy gán giá trị Đúng/Sai cho từng mệnh đề sao cho <strong>mọi tiền đề đều Đúng</strong> nhưng <strong>kết luận Sai</strong>:</p>
                      <div class="stack-sm gap-6">
                        ${Object.entries(fc.varLabels).map(([vn, vLabel]) => {
                          const isSet = hasOwnKey(assign, vn);
                          const curVal = isSet && !!assign[vn];
                          return `
                            <div class="ce-var-row">
                              <span class="t-13"><strong class="mono">${this.esc(vn)}</strong>: ${this.esc(vLabel)}</span>
                              <div class="seg">
                                <button type="button" id="ce-${this.esc(ch.id)}-${this.esc(vn)}-t" class="${isSet && curVal ? 'active' : ''}" data-act="toggleCounterVar" data-a="${UI.esc(ch.id)}" data-b="${UI.esc(vn)}" data-c="true">Đúng</button>
                                <button type="button" id="ce-${this.esc(ch.id)}-${this.esc(vn)}-f" class="${isSet && !curVal ? 'active' : ''}" data-act="toggleCounterVar" data-a="${UI.esc(ch.id)}" data-b="${UI.esc(vn)}" data-c="false">Sai</button>
                              </div>
                            </div>
                          `;
                        }).join('')}
                      </div>
                      <div class="between">
                        <span class="mono muted t-12">${this.esc(fc.premises.join(', '))} ⊢ ${this.esc(fc.conclusion)}</span>
                        <button type="button" class="btn btn-accent btn-sm" data-act="verifyCounterexample" data-a="${UI.esc(ch.id)}">Kiểm định phản ví dụ →</button>
                      </div>
                      ${pickedCount > 0 && !allPicked && !st.engineVerifiedCounter ? `<div class="muted t-12">Đã gán ${pickedCount}/${varKeys.length} biến — chọn tiếp biến còn lại hoặc bấm <em>Kiểm định phản ví dụ</em>.</div>` : ''}
                      ${check && check.ok ? (check.isCounterexample ? `
                        <div class="ce-ok">
                          <strong>Phản ví dụ hợp lệ (Máy Logic xác nhận):</strong> ${check.premResults.map(pr => `<span class="mono">${this.esc(pr.label)} = Đúng</span>`).join(', ')}, nhưng <span class="mono">${this.esc(check.concLabel)} = Sai</span> → ${st.engineVerifiedCounter ? 'Đã ghi nhận bằng chứng <strong>NL3 (Mức 3, verifiedBy: engine)</strong>!' : 'Bấm <strong>Kiểm định phản ví dụ →</strong> để chốt bằng chứng NL3!'}
                        </div>
                      ` : `
                        <div class="err-banner">
                          <strong>Chưa phải phản ví dụ:</strong> ${check.premResults.map(pr => `<span class="mono">${this.esc(pr.label)} = ${pr.val ? 'Đúng' : 'Sai'}</span>`).join(' · ')} · Kết luận <span class="mono">${this.esc(check.concLabel)} = ${check.concVal ? 'Đúng' : 'Sai'}</span>. Hãy chỉnh sao cho mọi tiền đề đều Đúng và kết luận Sai.
                        </div>
                      `) : ''}
                    </div>
                  `;
                })() : ''}

                ${!st.revealed ? `
                  <div><button type="button" class="btn btn-primary btn-sm" data-act="revealChallenge" data-a="${UI.esc(ch.id)}">Đối chiếu phân tích cấu trúc</button></div>
                ` : `
                  <div class="panel stack-sm">
                    <div class="between">
                      <strong>${isMatch ? 'Chẩn đoán cấu trúc trùng khớp ✓' : 'Điểm khác biệt cần soi lại'}</strong>
                      <span class="mono muted t-12">${this.esc(ch.formula)}</span>
                    </div>
                    <p class="prose t-14">${this.esc(ch.analysis)}</p>
                    ${hasCounterNote && !st.engineVerifiedCounter ? `
                      <label class="check-row t-125">
                        <input id="ch-rb-counter" type="checkbox" ${st.selfVerifiedCounter ? 'checked' : ''} data-chg="toggleChallengeCounterCheck" data-a="${UI.esc(ch.id)}" />
                        <span><strong>NL3 (Phản chứng/Phản ví dụ):</strong> Tôi đã đối chiếu và xác nhận phản ví dụ / điểm kiểm tra tiền đề mình viết khớp với cấu trúc phân tích ở trên.</span>
                      </label>
                    ` : ''}
                    <div id="ch-ev-status" class="muted t-12">
                      Đã lưu bằng chứng <strong>NL1 (Tiền đề &amp; Kết luận)</strong>${st.engineVerifiedCounter ? ' · <strong>NL3 (Máy Logic xác nhận ✓)</strong>' : hasCounterNote ? ' · <strong>NL3 (Phản ví dụ)</strong>' : ''} cho tình huống ${this.esc(ch.id)}.
                    </div>
                    <div class="row gap-6">
                      <button type="button" class="btn btn-sm" data-act="inspectChallengeRef" data-a="${UI.esc(ch.id)}">Mở cấu trúc này trong trình kiểm định →</button>
                      <button type="button" class="btn btn-sm" data-act="openCompetencyModal">Xem 6 năng lực</button>
                    </div>
                  </div>
                `}

                <div class="between rule-top">
                  <button type="button" class="btn btn-sm" data-act="stepChallenge" data-a="-1">← Tình huống trước</button>
                  <button type="button" class="btn btn-sm" data-act="stepChallenge" data-a="1">Tình huống tiếp →</button>
                </div>
              </div>
            </div>
          `;
        return sub;
      }
});
