'use strict';

/* =========================================================================
   UI (4/6): Xưởng Logic (Bảng chân trị, Biểu thức tự do, 256 Tam đoạn luận & Thử thách)
   ========================================================================= */
Object.assign(UI, {
      /* =======================================================================
         VIEW 4: XƯỞNG LOGIC (INTERACTIVE TRUTH TABLE & VALID VS UNSOUND)
         ======================================================================= */
      getLogicVars(form) {
        const custom = this.logicCustomVars[form.id];
        return {
          P: custom ? custom.P : form.pText,
          Q: custom ? custom.Q : form.qText,
          R: custom ? custom.R : (form.rText || '')
        };
      },

      renderLogicLiveArgument(form, evalRes) {
        const v = this.getLogicVars(form);
        const P = (v.P || form.pText).trim() || form.pText;
        const Q = (v.Q || form.qText).trim() || form.qText;
        const R = (v.R || form.rText || '').trim() || (form.rText || '');

        const p1Str = form.t1(P, Q, R);
        const p2Str = form.t2(P, Q, R);
        const cStr = form.tc(P, Q, R);

        // Natural-language counterexample from the first counterexample row
        let counterHtml = '';
        if (evalRes.counterRows.length > 0) {
          const cr = evalRes.counterRows[0];
          const stateParts = [
            `“${this.esc(P)}” <strong>${cr.p ? 'ĐÚNG' : 'SAI'}</strong>`,
            `“${this.esc(Q)}” <strong>${cr.q ? 'ĐÚNG' : 'SAI'}</strong>`
          ];
          if (form.vars.length === 3) stateParts.push(`“${this.esc(R)}” <strong>${cr.r ? 'ĐÚNG' : 'SAI'}</strong>`);
          counterHtml = `
            <div style="margin-top:10px; padding:10px 12px; border-radius:6px; background:var(--err-bg); color:var(--err-ink); font-size:13.5px;">
              <strong>Phản ví dụ cụ thể từ mệnh đề bạn nhập:</strong> Khi ${stateParts.join(', ')}, cả hai tiền đề đều Đúng nhưng kết luận vẫn Sai → cấu trúc suy luận này <strong>Không hợp lệ</strong>.
            </div>`;
        }

        // Interactive Soundness verdict
        const t1 = this.logicPremTruth.p1;
        const t2 = this.logicPremTruth.p2;
        let soundBadge, soundText;
        if (!form.valid) {
          soundBadge = '<span class="badge b-debated">Không hợp lệ → Không thể Đúng đắn (Unsound)</span>';
          soundText = 'Dù hai tiền đề có đúng thực tế hay không, cấu trúc suy luận đã mắc lỗi hình thức nên không bảo đảm kết luận đúng.';
        } else if (t1 === 'true' && t2 === 'true') {
          soundBadge = '<span class="badge b-verified">Hợp lệ &amp; Đúng đắn (Valid &amp; Sound)</span>';
          soundText = 'Bộ máy suy luận hợp lệ VÀ cả hai tiền đề đều đúng thực tế → Kết luận tất yếu đúng.';
        } else if (t1 === 'false' || t2 === 'false') {
          soundBadge = '<span class="badge b-debated">Hợp lệ nhưng Không đúng đắn (Valid, Unsound)</span>';
          soundText = 'Cấu trúc hợp lệ, nhưng ít nhất một tiền đề sai thực tế → Kết luận KHÔNG được bảo chứng (có thể sai hoặc chỉ tình cờ đúng).';
        } else {
          soundBadge = '<span class="badge b-theory">Hợp lệ · Chưa đủ căn cứ chốt Đúng đắn</span>';
          soundText = 'Cấu trúc chặt chẽ, nhưng bạn cần kiểm chứng bằng chứng thực tế của tiền đề còn đang “Chưa rõ” trước khi tin kết luận.';
        }

        return `
          <div class="ed-sub" style="font-size:14px;">
            <div><strong>Tiền đề 1 (${form.h1}):</strong> ${this.esc(p1Str)}</div>
            <div><strong>Tiền đề 2 (${form.h2}):</strong> ${this.esc(p2Str)}</div>
            <div style="padding-top:6px; border-top:1px dashed var(--border);"><strong>Kết luận (${form.hc}):</strong> ${this.esc(cStr)}</div>
            ${counterHtml}
          </div>
          <div class="ed-sub" style="font-size:13.5px;">
            <div class="between">
              <strong>Trạng thái Hợp lệ vs Đúng đắn (Soundness)</strong>
              ${soundBadge}
            </div>
            <div class="row" style="gap:12px;">
              <div class="row" style="gap:5px;">
                <span class="muted">Tiền đề 1 thực tế:</span>
                <div class="seg">
                  <button type="button" class="${t1 === 'true' ? 'active' : ''}" data-act="setLogicPremTruth" data-a="p1" data-b="true">Đúng</button>
                  <button type="button" class="${t1 === 'false' ? 'active' : ''}" data-act="setLogicPremTruth" data-a="p1" data-b="false">Sai</button>
                  <button type="button" class="${t1 === 'unknown' ? 'active' : ''}" data-act="setLogicPremTruth" data-a="p1" data-b="unknown">Chưa rõ</button>
                </div>
              </div>
              <div class="row" style="gap:5px;">
                <span class="muted">Tiền đề 2 thực tế:</span>
                <div class="seg">
                  <button type="button" class="${t2 === 'true' ? 'active' : ''}" data-act="setLogicPremTruth" data-a="p2" data-b="true">Đúng</button>
                  <button type="button" class="${t2 === 'false' ? 'active' : ''}" data-act="setLogicPremTruth" data-a="p2" data-b="false">Sai</button>
                  <button type="button" class="${t2 === 'unknown' ? 'active' : ''}" data-act="setLogicPremTruth" data-a="p2" data-b="unknown">Chưa rõ</button>
                </div>
              </div>
            </div>
            <p class="muted" style="color:var(--ink-2);">${soundText}</p>
          </div>
        `;
      },

      updateLogicLive() {
        const form = DATA.LOGIC_FORMS.find(f => f.id === this.logicFormId) || DATA.LOGIC_FORMS[0];
        this.logicCustomVars[form.id] = {
          P: document.getElementById('lg-p-input')?.value || '',
          Q: document.getElementById('lg-q-input')?.value || '',
          R: document.getElementById('lg-r-input')?.value || ''
        };
        const box = document.getElementById('lg-live-arg');
        if (box) box.innerHTML = this.renderLogicLiveArgument(form, LOGIC.evaluate(form.id));
      },

      setLogicPremTruth(key, val) {
        this.logicPremTruth[key] = val;
        this.updateLogicLive();
      },

      resetLogicVars() {
        delete this.logicCustomVars[this.logicFormId];
        this.logicPremTruth = { p1: 'true', p2: 'true' };
        this.render();
      },

      setLogicTab(tab) {
        this.flushActiveInputs();
        this.logicTab = tab;
        this.syncHash(false);
        this.render();
      },

      selectLogicForm(id) {
        this.flushActiveInputs();
        this.logicFormId = id;
        this.render();
      },

      insertLogicSym(sym) {
        const el = document.getElementById(this.logicExprFocusId) || document.getElementById('lg-expr-prem');
        if (!el) return;
        const start = el.selectionStart ?? el.value.length;
        const end = el.selectionEnd ?? el.value.length;
        el.value = el.value.slice(0, start) + sym + el.value.slice(end);
        el.focus();
        el.setSelectionRange(start + sym.length, start + sym.length);
        this.logicExprPremises = document.getElementById('lg-expr-prem')?.value || '';
        this.logicExprConc = document.getElementById('lg-expr-conc')?.value || '';
      },

      applyLogicPreset(pid) {
        const pr = DATA.LOGIC_PRESETS.find(x => x.id === pid);
        if (!pr) return;
        this.logicExprPremises = pr.premises;
        this.logicExprConc = pr.conclusion;
        this.render();
      },

      runCustomLogic() {
        this.logicExprPremises = document.getElementById('lg-expr-prem')?.value || '';
        this.logicExprConc = document.getElementById('lg-expr-conc')?.value || '';
        this.render();
      },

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
              <div style="padding:10px 12px; border-radius:6px; background:var(--err-bg); color:var(--err-ink); font-size:13.5px;">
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
              <span class="mono" style="font-weight:700; font-size:14.5px;">Dạng ${res.code} · ${this.esc(res.fig.label)}</span>
              ${verdictBadge}
            </div>
            <div class="ed-sub" style="gap:6px; font-size:14px;">
              <div><strong>Tiền đề lớn (${st.m1}):</strong> ${this.esc(s1)}</div>
              <div><strong>Tiền đề nhỏ (${st.m2}):</strong> ${this.esc(s2)}</div>
              <div style="padding-top:6px; border-top:1px dashed var(--border);"><strong>Kết luận (${st.mc}):</strong> ${this.esc(sc)}</div>
            </div>
            ${LOGIC.renderVennSVG(res, S, M, P)}
            ${counterText}
            ${res.fallacies.length > 0 ? `
              <div class="vbar-soft stack-sm" style="font-size:13.5px;">
                <strong>Lỗi cấu trúc phát hiện được:</strong>
                <ul style="margin:0; padding-left:18px; color:var(--ink-2);">
                  ${res.fallacies.map(fl => `<li style="margin-bottom:4px;">${this.esc(fl)}</li>`).join('')}
                </ul>
              </div>` : `
              <p class="prose" style="font-size:14px;">Kiểm tra đủ 256 kịch bản tập hợp Venn: không tồn tại bất kỳ mô hình nào mà hai tiền đề cùng Đúng nhưng kết luận Sai. Để lập luận trở nên <strong>Đúng đắn (Sound)</strong>, bước tiếp theo là kiểm chứng thực tế hai tiền đề.</p>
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

      setChallengeChoice(chId, choice) {
        this.flushActiveInputs();
        this.challengeState[chId] = Object.assign({}, this.challengeState[chId] || {}, { choice });
        this.render();
      },

      revealChallenge(chId) {
        this.flushActiveInputs();
        const st = this.challengeState[chId] || {};
        if (!st.choice) {
          this.toast('Hãy chọn chẩn đoán sơ bộ của bạn trước khi đối chiếu.');
          return;
        }
        this.challengeState[chId] = Object.assign({}, st, { revealed: true });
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

      viewLogic() {
        const fmt = b => b ? '<span class="t-true">Đúng</span>' : '<span class="t-false">Sai</span>';
        let sub = '';

        if (this.logicTab === 'forms') {
          const res = LOGIC.evaluate(this.logicFormId);
          const f = res.form;
          const v = this.getLogicVars(f);
          const validForms = DATA.LOGIC_FORMS.filter(x => x.valid);
          const invalidForms = DATA.LOGIC_FORMS.filter(x => !x.valid);

          sub = `
            <div class="stack-md">
              <div class="stack-sm">
                <div class="row">
                  <span class="muted" style="font-size:12px; min-width:92px;">Hợp lệ (${validForms.length}):</span>
                  ${validForms.map(x => `<button type="button" class="btn btn-sm ${x.id === f.id ? 'btn-primary' : ''}" data-act="selectLogicForm" data-a="${UI.esc(x.id)}">${this.esc(x.name)}</button>`).join('')}
                </div>
                <div class="row">
                  <span class="muted" style="font-size:12px; min-width:92px;">Ngụy biện (${invalidForms.length}):</span>
                  ${invalidForms.map(x => `<button type="button" class="btn btn-sm ${x.id === f.id ? 'btn-primary' : ''}" data-act="selectLogicForm" data-a="${UI.esc(x.id)}">${this.esc(x.name.replace(' [Ngụy biện]', '').replace(' [Ngụy biện 3 biến]', ''))}</button>`).join('')}
                </div>
              </div>

              <div class="vbar-primary stack-md">
                <div class="between">
                  <span class="mono" style="font-size:15px; font-weight:700;">${this.esc(f.formula)}</span>
                  <span class="badge ${f.valid ? 'b-verified' : 'b-debated'}">${f.valid ? 'Hợp lệ (Valid)' : 'Không hợp lệ (Ngụy biện hình thức)'}</span>
                </div>

                <!-- Custom P, Q, (R) live substitution (IME-safe) -->
                <div class="box stack-sm">
                  <div class="between">
                    <strong style="font-size:13.5px;">Tự thay mệnh đề đời sống của bạn vào P, Q${f.vars.length === 3 ? ', R' : ''}</strong>
                    <button type="button" class="btn btn-sm" data-act="resetLogicVars">Khôi phục ví dụ mẫu</button>
                  </div>
                  <div class="grid-2">
                    <div>
                      <label class="flabel">Mệnh đề P</label>
                      <input id="lg-p-input" class="input" value="${this.esc(v.P)}" data-in="updateLogicLive" placeholder="Nhập mệnh đề P..." />
                    </div>
                    <div>
                      <label class="flabel">Mệnh đề Q</label>
                      <input id="lg-q-input" class="input" value="${this.esc(v.Q)}" data-in="updateLogicLive" placeholder="Nhập mệnh đề Q..." />
                    </div>
                    ${f.vars.length === 3 ? `
                      <div>
                        <label class="flabel">Mệnh đề R</label>
                        <input id="lg-r-input" class="input" value="${this.esc(v.R)}" data-in="updateLogicLive" placeholder="Nhập mệnh đề R..." />
                      </div>
                    ` : ''}
                  </div>
                </div>

                <div id="lg-live-arg" class="stack-sm">
                  ${this.renderLogicLiveArgument(f, res)}
                </div>

                <div class="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>P</th><th>Q</th>${f.vars.length === 3 ? '<th>R</th>' : ''}
                        <th>TĐ1 (${f.h1})</th><th>TĐ2 (${f.h2})</th><th>KL (${f.hc})</th><th>Kết quả</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${res.rows.map(r => `
                        <tr class="${r.isCounter ? 'row-counter' : r.allPremTrue ? 'row-valid' : ''}">
                          <td>${fmt(r.p)}</td><td>${fmt(r.q)}</td>${f.vars.length === 3 ? `<td>${fmt(r.r)}</td>` : ''}
                          <td>${fmt(r.v1)}</td><td>${fmt(r.v2)}</td><td>${fmt(r.vc)}</td>
                          <td>${r.isCounter ? '<span class="t-err">PHẢN VÍ DỤ (TĐ Đúng, KL Sai)</span>' : r.allPremTrue ? '<span class="t-true">Bảo toàn chân lý</span>' : '<span class="muted">—</span>'}</td>
                        </tr>
                      `).join('')}
                    </tbody>
                  </table>
                </div>
                <p class="prose" style="font-size:14px;">${this.esc(f.note)}</p>
              </div>
            </div>
          `;
        } else if (this.logicTab === 'custom') {
          const evalOut = LOGIC.evaluateCustom(this.logicExprPremises, this.logicExprConc);
          const ops = [
            { s: '¬', title: 'Phủ định (NOT)' },
            { s: ' ∧ ', title: 'Hội (AND)' },
            { s: ' ∨ ', title: 'Tuyển bao hàm (OR)' },
            { s: ' → ', title: 'Kéo theo (IF...THEN)' },
            { s: ' ↔ ', title: 'Tương đương (IFF)' },
            { s: '(', title: 'Mở ngoặc' },
            { s: ')', title: 'Đóng ngoặc' }
          ];

          sub = `
            <div class="stack-md">
              <p class="muted" style="font-size:13.5px;">Tối đa 4 biến (16 dòng). Để trống Tiền đề để kiểm định Hằng đúng / Hằng sai. Hỗ trợ <span class="mono">¬ ∧ ∨ → ↔</span> lẫn <span class="mono">! &amp; | v -&gt; &lt;-&gt;</span>.</p>

              <div class="row">
                <span class="muted" style="font-size:12px;">Mẫu kiểm định:</span>
                ${DATA.LOGIC_PRESETS.map(pr => `<button type="button" class="chip" data-act="applyLogicPreset" data-a="${UI.esc(pr.id)}" title="${this.esc(pr.desc)}">${this.esc(pr.name)}</button>`).join('')}
              </div>

              <div class="box stack-sm">
                <div class="between">
                  <span class="muted" style="font-size:12.5px;">Chèn nhanh ký hiệu vào ô đang chọn:</span>
                  <div class="row" style="gap:5px;">
                    ${ops.map(o => `<button type="button" class="op-btn" title="${o.title}" data-act="insertLogicSym" data-a="${UI.esc(o.s)}">${o.s.trim()}</button>`).join('')}
                  </div>
                </div>
                <div class="grid-2">
                  <div>
                    <label class="flabel">Các Tiền đề (mỗi dòng 1 tiền đề)</label>
                    <textarea id="lg-expr-prem" class="textarea mono" style="min-height:92px;" data-foc="setLogicExprFocus" data-a="lg-expr-prem" placeholder="Ví dụ:&#10;P -> Q&#10;Q -> R&#10;¬R">${this.esc(this.logicExprPremises)}</textarea>
                  </div>
                  <div class="stack-sm">
                    <div>
                      <label class="flabel">Kết luận (⊢)</label>
                      <input id="lg-expr-conc" class="input mono" value="${this.esc(this.logicExprConc)}" data-foc="setLogicExprFocus" data-a="lg-expr-conc" placeholder="Ví dụ: ¬P" />
                    </div>
                    <p class="muted" style="font-size:12px;">Thứ tự ưu tiên toán tử chuẩn: <span class="mono">¬</span> &gt; <span class="mono">∧</span> &gt; <span class="mono">∨</span> &gt; <span class="mono">→</span> &gt; <span class="mono">↔</span>. Dùng ngoặc <span class="mono">( )</span> khi cần làm rõ.</p>
                    <div><button type="button" class="btn btn-primary btn-sm" data-act="runCustomLogic">Kiểm định bảng chân trị →</button></div>
                  </div>
                </div>
              </div>

              ${!evalOut.ok ? `
                <div class="vbar-soft" style="border-left-color:var(--err-ink); color:var(--err-ink); font-size:14px;">
                  <strong>Lỗi cú pháp:</strong> ${this.esc(evalOut.error)}
                </div>
              ` : `
                <div class="vbar-primary stack-md">
                  <div class="between">
                    <span class="mono" style="font-size:14px; font-weight:700;">${evalOut.zeroPremises ? `⊢  ${this.esc(evalOut.concLabel)}` : `${this.esc(evalOut.premLabels.join(',  '))}  ⊢  ${this.esc(evalOut.concLabel)}`}</span>
                    <div class="row" style="gap:6px;">
                      ${evalOut.isEquivalent ? '<span class="badge b-verified">Tương đương logic (≡)</span>' : ''}
                      <span class="badge ${evalOut.zeroPremises ? (evalOut.tautologyConclusion ? 'b-verified' : evalOut.contradictionConclusion ? 'b-debated' : 'b-theory') : (evalOut.valid ? 'b-verified' : 'b-debated')}">${evalOut.zeroPremises ? (evalOut.tautologyConclusion ? 'Hằng đúng (Tautology)' : evalOut.contradictionConclusion ? 'Hằng sai (Contradiction)' : `Ngẫu nhiên (${evalOut.counterRows.length} dòng Sai)`) : (evalOut.valid ? 'Hợp lệ hình thức (Valid)' : `Không hợp lệ (${evalOut.counterRows.length} phản ví dụ)`)}</span>
                    </div>
                  </div>

                  ${evalOut.zeroPremises ? (evalOut.tautologyConclusion ? `
                    <div class="vbar-accent" style="font-size:13.5px;">
                      <strong>Hằng đúng (Tautology):</strong> Biểu thức <span class="mono">${this.esc(evalOut.concLabel)}</span> luôn Đúng trong toàn bộ ${evalOut.rows.length}/${evalOut.rows.length} tổ hợp chân trị (hợp lệ không cần tiền đề).
                    </div>
                  ` : evalOut.contradictionConclusion ? `
                    <div style="padding:10px 12px; border-radius:6px; background:var(--err-bg); color:var(--err-ink); font-size:13.5px;">
                      <strong>Hằng sai / Mâu thuẫn (Contradiction):</strong> Biểu thức <span class="mono">${this.esc(evalOut.concLabel)}</span> luôn Sai trong toàn bộ ${evalOut.rows.length}/${evalOut.rows.length} trường hợp.
                    </div>
                  ` : `
                    <div class="vbar-soft" style="font-size:13.5px;">
                      <strong>Biểu thức Ngẫu nhiên (Contingency):</strong> Đúng ở ${evalOut.rows.length - evalOut.counterRows.length}/${evalOut.rows.length} dòng và Sai khi ${evalOut.vars.map(v => `<span class="mono">${v} = ${evalOut.counterRows[0].env[v] ? 'Đúng' : 'Sai'}</span>`).join(', ')}.
                    </div>
                  `) : evalOut.contradictoryPremises ? `
                    <div class="vbar-accent" style="font-size:13.5px;">
                      <strong>Lưu ý nhận thức luận (Nguyên lý Bùng nổ — Ex Falso Quodlibet):</strong> Các tiền đề của bạn <em>mâu thuẫn lẫn nhau</em> (không có dòng nào mọi tiền đề cùng Đúng). Vì vậy trong logic cổ điển, lập luận được xếp “Hợp lệ hình thức” một cách rỗng, nhưng <strong>không bao giờ Đúng đắn (Unsound)</strong>.
                    </div>
                  ` : evalOut.tautologyConclusion && evalOut.valid ? `
                    <div class="vbar-accent" style="font-size:13.5px;">
                      <strong>Lưu ý:</strong> Kết luận <span class="mono">${this.esc(evalOut.concLabel)}</span> là một <em>Hằng đúng (Tautology)</em> — luôn Đúng trong mọi trường hợp bất kể tiền đề.
                    </div>
                  ` : !evalOut.valid ? `
                    <div style="padding:10px 12px; border-radius:6px; background:var(--err-bg); color:var(--err-ink); font-size:13.5px;">
                      <strong>Phản ví dụ đầu tiên:</strong> ${evalOut.vars.map(v => `<span class="mono">${v} = ${evalOut.counterRows[0].env[v] ? 'Đúng' : 'Sai'}</span>`).join(', ')} → Mọi tiền đề đều Đúng nhưng Kết luận Sai.
                    </div>
                  ` : evalOut.isEquivalent ? `
                    <div class="vbar-accent" style="font-size:13.5px;">
                      <strong>Tương đương logic (<span class="mono">${this.esc(evalOut.premLabels[0])} ≡ ${this.esc(evalOut.concLabel)}</span>):</strong> Tiền đề và Kết luận có cùng giá trị Đúng/Sai trên toàn bộ ${evalOut.rows.length}/${evalOut.rows.length} dòng (suy diễn hợp lệ theo cả hai chiều).
                    </div>
                  ` : `
                    <p class="prose" style="font-size:14px;">Đã duyệt đủ ${evalOut.rows.length}/${evalOut.rows.length} tổ hợp chân trị (${evalOut.premSatCount} dòng thỏa toàn bộ tiền đề): ở mọi dòng mọi tiền đề đều Đúng, kết luận đều Đúng.</p>
                  `}

                  <div class="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          ${evalOut.vars.map(v => `<th>${v}</th>`).join('')}
                          ${evalOut.premLabels.map((pl, idx) => `<th>TĐ${idx + 1}: ${this.esc(pl)}</th>`).join('')}
                          <th>⊢ ${this.esc(evalOut.concLabel)}</th>
                          <th>Trạng thái</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${evalOut.rows.map(r => `
                          <tr class="${r.isCounter ? 'row-counter' : r.allPremTrue ? 'row-valid' : ''}">
                            ${evalOut.vars.map(v => `<td>${fmt(r.env[v])}</td>`).join('')}
                            ${r.premVals.map(pv => `<td>${fmt(pv)}</td>`).join('')}
                            <td>${fmt(r.concVal)}</td>
                            <td>${r.isCounter ? '<span class="t-err">PHẢN VÍ DỤ</span>' : r.allPremTrue ? '<span class="t-true">Bảo toàn</span>' : '<span class="muted">—</span>'}</td>
                          </tr>
                        `).join('')}
                      </tbody>
                    </table>
                  </div>
                </div>
              `}
            </div>
          `;
        } else if (this.logicTab === 'syllogism') {
          const st = this.sylState;
          const opts = [
            { v: 'A', l: 'A — Mọi ... đều là ...' },
            { v: 'E', l: 'E — Không có ... nào là ...' },
            { v: 'I', l: 'I — Một số ... là ...' },
            { v: 'O', l: 'O — Một số ... không phải là ...' }
          ];
          sub = `
            <div class="stack-md">
              <p class="muted" style="font-size:13.5px;">Kiểm tra đủ 256 mô hình tập hợp Venn cho các lập luận chứa lượng từ (“Mọi”, “Không có”, “Một số”), phân biệt logic Boolean và giả định tồn tại Aristotle.</p>

              <div class="row">
                <span class="muted" style="font-size:12px;">Mẫu kinh điển:</span>
                ${DATA.SYLLOGISM_PRESETS.map(pr => `<button type="button" class="chip" data-act="applySylPreset" data-a="${UI.esc(pr.id)}" title="${this.esc(pr.note)}">${this.esc(pr.name)}</button>`).join('')}
              </div>

              <div class="box stack-sm">
                <div class="grid-2">
                  <div>
                    <label class="flabel">Hình (Figure — vị trí trung từ M)</label>
                    <select class="select" data-chg="setSylParam" data-a="fig">
                      ${Object.entries(LOGIC.SYL_FIGURES).map(([k, f]) => `<option value="${k}" ${Number(k) === st.fig ? 'selected' : ''}>${this.esc(f.label)}</option>`).join('')}
                    </select>
                  </div>
                  <div>
                    <label class="flabel">Tiền đề lớn (${LOGIC.SYL_FIGURES[st.fig].maj.join(' – ')})</label>
                    <select class="select" data-chg="setSylParam" data-a="m1">
                      ${opts.map(o => `<option value="${o.v}" ${o.v === st.m1 ? 'selected' : ''}>${o.l}</option>`).join('')}
                    </select>
                  </div>
                  <div>
                    <label class="flabel">Tiền đề nhỏ (${LOGIC.SYL_FIGURES[st.fig].min.join(' – ')})</label>
                    <select class="select" data-chg="setSylParam" data-a="m2">
                      ${opts.map(o => `<option value="${o.v}" ${o.v === st.m2 ? 'selected' : ''}>${o.l}</option>`).join('')}
                    </select>
                  </div>
                  <div>
                    <label class="flabel">Kết luận (S – P)</label>
                    <select class="select" data-chg="setSylParam" data-a="mc">
                      ${opts.map(o => `<option value="${o.v}" ${o.v === st.mc ? 'selected' : ''}>${o.l}</option>`).join('')}
                    </select>
                  </div>
                </div>
                <hr class="hairline" />
                <div class="grid-2">
                  <div><label class="flabel">Chủ từ S</label><input id="syl-s-input" class="input" value="${this.esc(st.S)}" data-in="updateSylTermsLive" /></div>
                  <div><label class="flabel">Trung từ M</label><input id="syl-m-input" class="input" value="${this.esc(st.M)}" data-in="updateSylTermsLive" /></div>
                  <div><label class="flabel">Vị từ P</label><input id="syl-p-input" class="input" value="${this.esc(st.P)}" data-in="updateSylTermsLive" /></div>
                </div>
              </div>

              <div id="syl-live-box">
                ${this.renderSylLiveSummary()}
              </div>
            </div>
          `;
        } else {
          const ch = DATA.LOGIC_CHALLENGES[this.challengeIdx] || DATA.LOGIC_CHALLENGES[0];
          const st = this.challengeState[ch.id] || { choice: '', note: '', revealed: false };
          const choices = [
            { id: 'valid_check', label: 'Cấu trúc Hợp lệ (nhưng cần kiểm tra tiền đề để xét Đúng đắn)' },
            { id: 'invalid', label: 'Không hợp lệ (Sai cấu trúc / Có phản ví dụ)' }
          ];
          const isMatch = st.revealed && st.choice === ch.answer;

          sub = `
            <div class="stack-md">
              <p class="muted" style="font-size:13.5px;">Chẩn đoán cấu trúc và thử tự dựng phản ví dụ trước khi mở phần đối chiếu.</p>

              <div class="vbar-primary stack-md">
                <div class="between">
                  <span class="kicker">Tình huống ${this.challengeIdx + 1} / ${DATA.LOGIC_CHALLENGES.length} · ${this.esc(ch.tag)}</span>
                  ${this.badge('example')}
                </div>
                <blockquote class="epigraph" style="font-size:17px; margin:0;">${this.esc(ch.text)}</blockquote>

                <div class="stack-sm">
                  <label class="flabel">1. Chẩn đoán cấu trúc của bạn:</label>
                  ${choices.map(opt => `
                    <button type="button" class="btn ${st.choice === opt.id ? 'btn-primary' : ''}" style="justify-content:flex-start; text-align:left;" data-act="setChallengeChoice" data-a="${UI.esc(ch.id)}" data-b="${UI.esc(opt.id)}">
                      <span>${st.choice === opt.id ? '●' : '○'} ${this.esc(opt.label)}</span>
                    </button>
                  `).join('')}
                </div>

                <div>
                  <label class="flabel">2. Tự viết phản ví dụ hoặc điểm cần kiểm tra tiền đề (tùy chọn):</label>
                  <textarea id="ch-note-input" class="textarea" placeholder="Thử dựng một kịch bản làm mọi tiền đề Đúng mà kết luận Sai, hoặc chỉ ra tiền đề đáng ngờ...">${this.esc(st.note || '')}</textarea>
                </div>

                ${!st.revealed ? `
                  <div><button type="button" class="btn btn-primary btn-sm" data-act="revealChallenge" data-a="${UI.esc(ch.id)}">Đối chiếu phân tích cấu trúc</button></div>
                ` : `
                  <div class="panel stack-sm">
                    <div class="between">
                      <strong>${isMatch ? 'Chẩn đoán cấu trúc trùng khớp ✓' : 'Điểm khác biệt cần soi lại'}</strong>
                      <span class="mono muted" style="font-size:12px;">${this.esc(ch.formula)}</span>
                    </div>
                    <p class="prose" style="font-size:14px;">${this.esc(ch.analysis)}</p>
                    <div>
                      <button type="button" class="btn btn-sm" data-act="inspectChallengeRef" data-a="${UI.esc(ch.id)}">Mở cấu trúc này trong trình kiểm định →</button>
                    </div>
                  </div>
                `}

                <div class="between" style="padding-top:8px; border-top:1px solid var(--border);">
                  <button type="button" class="btn btn-sm" data-act="stepChallenge" data-a="-1">← Tình huống trước</button>
                  <button type="button" class="btn btn-sm" data-act="stepChallenge" data-a="1">Tình huống tiếp →</button>
                </div>
              </div>
            </div>
          `;
        }

        return `
          <div class="stack">
            <header class="between">
              <div>
                <div class="kicker">Logic mệnh đề &amp; tam đoạn luận</div>
                <h1 class="page-title">Xưởng Logic</h1>
              </div>
              <button type="button" class="btn btn-sm" data-act="openCritiqueByKey" data-a="logic_workshop">Phản biện</button>
            </header>
            <p class="prose" style="margin-top:-12px;">Thử mệnh đề đời sống trên bảng chân trị, kiểm định công thức tự do, vẽ biểu đồ Venn tam đoạn luận và luyện phản ví dụ.</p>

            <div class="tab-bar" role="tablist">
              <button type="button" role="tab" aria-selected="${this.logicTab === 'forms' ? 'true' : 'false'}" class="tab-btn ${this.logicTab === 'forms' ? 'active' : ''}" data-act="setLogicTab" data-a="forms">A. ${DATA.LOGIC_FORMS.length} dạng chuẩn</button>
              <button type="button" role="tab" aria-selected="${this.logicTab === 'custom' ? 'true' : 'false'}" class="tab-btn ${this.logicTab === 'custom' ? 'active' : ''}" data-act="setLogicTab" data-a="custom">B. Biểu thức tự do</button>
              <button type="button" role="tab" aria-selected="${this.logicTab === 'syllogism' ? 'true' : 'false'}" class="tab-btn ${this.logicTab === 'syllogism' ? 'active' : ''}" data-act="setLogicTab" data-a="syllogism">C. Tam đoạn luận &amp; Venn</button>
              <button type="button" role="tab" aria-selected="${this.logicTab === 'challenge' ? 'true' : 'false'}" class="tab-btn ${this.logicTab === 'challenge' ? 'active' : ''}" data-act="setLogicTab" data-a="challenge">D. Thử thách (${DATA.LOGIC_CHALLENGES.length})</button>
            </div>
            ${sub}
          </div>
        `;
      }
});
