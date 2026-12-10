'use strict';

/* =========================================================================
   UI LOGIC (1/2): Xưởng Logic Mệnh đề (Dạng mẫu & Kiểm định Biểu thức Tự do)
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
            <div class="err-banner mt-10">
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
          <div class="ed-sub t-14">
            <div><strong>Tiền đề 1 (${form.h1}):</strong> ${this.esc(p1Str)}</div>
            <div><strong>Tiền đề 2 (${form.h2}):</strong> ${this.esc(p2Str)}</div>
            <div class="dash-top"><strong>Kết luận (${form.hc}):</strong> ${this.esc(cStr)}</div>
            ${counterHtml}
          </div>
          <div class="ed-sub t-135">
            <div class="between">
              <strong>Trạng thái Hợp lệ vs Đúng đắn (Soundness)</strong>
              ${soundBadge}
            </div>
            <div class="row gap-12">
              <div class="row gap-5">
                <span class="muted">Tiền đề 1 thực tế:</span>
                <div class="seg">
                  <button type="button" class="${t1 === 'true' ? 'active' : ''}" data-act="setLogicPremTruth" data-a="p1" data-b="true">Đúng</button>
                  <button type="button" class="${t1 === 'false' ? 'active' : ''}" data-act="setLogicPremTruth" data-a="p1" data-b="false">Sai</button>
                  <button type="button" class="${t1 === 'unknown' ? 'active' : ''}" data-act="setLogicPremTruth" data-a="p1" data-b="unknown">Chưa rõ</button>
                </div>
              </div>
              <div class="row gap-5">
                <span class="muted">Tiền đề 2 thực tế:</span>
                <div class="seg">
                  <button type="button" class="${t2 === 'true' ? 'active' : ''}" data-act="setLogicPremTruth" data-a="p2" data-b="true">Đúng</button>
                  <button type="button" class="${t2 === 'false' ? 'active' : ''}" data-act="setLogicPremTruth" data-a="p2" data-b="false">Sai</button>
                  <button type="button" class="${t2 === 'unknown' ? 'active' : ''}" data-act="setLogicPremTruth" data-a="p2" data-b="unknown">Chưa rõ</button>
                </div>
              </div>
            </div>
            <p class="muted c-ink2">${soundText}</p>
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
                <div class="chip-rail">
                  <span class="muted t-12 minw-92">Hợp lệ (${validForms.length}):</span>
                  ${validForms.map(x => `<button type="button" class="btn btn-sm ${x.id === f.id ? 'btn-primary' : ''}" data-act="selectLogicForm" data-a="${UI.esc(x.id)}">${this.esc(x.name)}</button>`).join('')}
                </div>
                <div class="chip-rail">
                  <span class="muted t-12 minw-92">Ngụy biện (${invalidForms.length}):</span>
                  ${invalidForms.map(x => `<button type="button" class="btn btn-sm ${x.id === f.id ? 'btn-primary' : ''}" data-act="selectLogicForm" data-a="${UI.esc(x.id)}">${this.esc(x.name.replace(' [Ngụy biện]', '').replace(' [Ngụy biện 3 biến]', ''))}</button>`).join('')}
                </div>
              </div>

              <div class="vbar-primary stack-md">
                <div class="between">
                  <span class="mono t-15 fw-700">${this.esc(f.formula)}</span>
                  <span class="badge ${f.valid ? 'b-verified' : 'b-debated'}">${f.valid ? 'Hợp lệ (Valid)' : 'Không hợp lệ (Ngụy biện hình thức)'}</span>
                </div>

                <!-- Custom P, Q, (R) live substitution (IME-safe) -->
                <div class="box stack-sm">
                  <div class="between">
                    <strong class="t-135">Tự thay mệnh đề đời sống của bạn vào P, Q${f.vars.length === 3 ? ', R' : ''}</strong>
                    <button type="button" class="btn btn-sm" data-act="resetLogicVars">Khôi phục ví dụ mẫu</button>
                  </div>
                  <div class="grid-2">
                    <div>
                      <label class="flabel" for="lg-p-input">Mệnh đề P</label>
                      <input id="lg-p-input" class="input" value="${this.esc(v.P)}" data-in="updateLogicLive" placeholder="Nhập mệnh đề P..." />
                    </div>
                    <div>
                      <label class="flabel" for="lg-q-input">Mệnh đề Q</label>
                      <input id="lg-q-input" class="input" value="${this.esc(v.Q)}" data-in="updateLogicLive" placeholder="Nhập mệnh đề Q..." />
                    </div>
                    ${f.vars.length === 3 ? `
                      <div>
                        <label class="flabel" for="lg-r-input">Mệnh đề R</label>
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
                <p class="prose t-14">${this.esc(f.note)}</p>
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
              <p class="muted t-135">Tối đa 4 biến (16 dòng). Để trống Tiền đề để kiểm định Hằng đúng / Hằng sai. Hỗ trợ <span class="mono">¬ ∧ ∨ → ↔</span> lẫn <span class="mono">! &amp; | v -&gt; &lt;-&gt;</span>.</p>

              <div class="row">
                <span class="muted t-12">Mẫu kiểm định:</span>
                ${DATA.LOGIC_PRESETS.map(pr => `<button type="button" class="chip" data-act="applyLogicPreset" data-a="${UI.esc(pr.id)}" title="${this.esc(pr.desc)}">${this.esc(pr.name)}</button>`).join('')}
              </div>

              <div class="box stack-sm">
                <div class="between">
                  <span class="muted t-125">Chèn nhanh ký hiệu vào ô đang chọn:</span>
                  <div class="row gap-5">
                    ${ops.map(o => `<button type="button" class="op-btn" title="${o.title}" data-act="insertLogicSym" data-a="${UI.esc(o.s)}">${o.s.trim()}</button>`).join('')}
                  </div>
                </div>
                <div class="grid-2">
                  <div>
                    <label class="flabel" for="lg-expr-prem">Các Tiền đề (mỗi dòng 1 tiền đề)</label>
                    <textarea id="lg-expr-prem" class="textarea mono textarea-lg" data-foc="setLogicExprFocus" data-a="lg-expr-prem" placeholder="Ví dụ:&#10;P -> Q&#10;Q -> R&#10;¬R">${this.esc(this.logicExprPremises)}</textarea>
                  </div>
                  <div class="stack-sm">
                    <div>
                      <label class="flabel" for="lg-expr-conc">Kết luận (⊢)</label>
                      <input id="lg-expr-conc" class="input mono" value="${this.esc(this.logicExprConc)}" data-foc="setLogicExprFocus" data-a="lg-expr-conc" placeholder="Ví dụ: ¬P" />
                    </div>
                    <p class="muted t-12">Thứ tự ưu tiên toán tử chuẩn: <span class="mono">¬</span> &gt; <span class="mono">∧</span> &gt; <span class="mono">∨</span> &gt; <span class="mono">→</span> &gt; <span class="mono">↔</span>. Dùng ngoặc <span class="mono">( )</span> khi cần làm rõ.</p>
                    <div><button type="button" class="btn btn-primary btn-sm" data-act="runCustomLogic">Kiểm định bảng chân trị →</button></div>
                  </div>
                </div>
              </div>

              ${!evalOut.ok ? `
                <div class="vbar-soft vbar-err">
                  <strong>Lỗi cú pháp:</strong> ${this.esc(evalOut.error)}
                </div>
              ` : `
                <div class="vbar-primary stack-md">
                  <div class="between">
                    <span class="mono t-14 fw-700">${evalOut.zeroPremises ? `⊢  ${this.esc(evalOut.concLabel)}` : `${this.esc(evalOut.premLabels.join(',  '))}  ⊢  ${this.esc(evalOut.concLabel)}`}</span>
                    <div class="row gap-6">
                      ${evalOut.isEquivalent ? '<span class="badge b-verified">Tương đương logic (≡)</span>' : ''}
                      <span class="badge ${evalOut.zeroPremises ? (evalOut.tautologyConclusion ? 'b-verified' : evalOut.contradictionConclusion ? 'b-debated' : 'b-theory') : (evalOut.valid ? 'b-verified' : 'b-debated')}">${evalOut.zeroPremises ? (evalOut.tautologyConclusion ? 'Hằng đúng (Tautology)' : evalOut.contradictionConclusion ? 'Hằng sai (Contradiction)' : `Ngẫu nhiên (${evalOut.counterRows.length} dòng Sai)`) : (evalOut.valid ? 'Hợp lệ hình thức (Valid)' : `Không hợp lệ (${evalOut.counterRows.length} phản ví dụ)`)}</span>
                    </div>
                  </div>

                  ${evalOut.zeroPremises ? (evalOut.tautologyConclusion ? `
                    <div class="vbar-accent t-135">
                      <strong>Hằng đúng (Tautology):</strong> Biểu thức <span class="mono">${this.esc(evalOut.concLabel)}</span> luôn Đúng trong toàn bộ ${evalOut.rows.length}/${evalOut.rows.length} tổ hợp chân trị (hợp lệ không cần tiền đề).
                    </div>
                  ` : evalOut.contradictionConclusion ? `
                    <div class="err-banner">
                      <strong>Hằng sai / Mâu thuẫn (Contradiction):</strong> Biểu thức <span class="mono">${this.esc(evalOut.concLabel)}</span> luôn Sai trong toàn bộ ${evalOut.rows.length}/${evalOut.rows.length} trường hợp.
                    </div>
                  ` : `
                    <div class="vbar-soft t-135">
                      <strong>Biểu thức Ngẫu nhiên (Contingency):</strong> Đúng ở ${evalOut.rows.length - evalOut.counterRows.length}/${evalOut.rows.length} dòng và Sai khi ${evalOut.vars.map(v => `<span class="mono">${v} = ${evalOut.counterRows[0].env[v] ? 'Đúng' : 'Sai'}</span>`).join(', ')}.
                    </div>
                  `) : evalOut.contradictoryPremises ? `
                    <div class="vbar-accent t-135">
                      <strong>Lưu ý nhận thức luận (Nguyên lý Bùng nổ — Ex Falso Quodlibet):</strong> Các tiền đề của bạn <em>mâu thuẫn lẫn nhau</em> (không có dòng nào mọi tiền đề cùng Đúng). Vì vậy trong logic cổ điển, lập luận được xếp “Hợp lệ hình thức” một cách rỗng, nhưng <strong>không bao giờ Đúng đắn (Unsound)</strong>.
                    </div>
                  ` : evalOut.tautologyConclusion && evalOut.valid ? `
                    <div class="vbar-accent t-135">
                      <strong>Lưu ý:</strong> Kết luận <span class="mono">${this.esc(evalOut.concLabel)}</span> là một <em>Hằng đúng (Tautology)</em> — luôn Đúng trong mọi trường hợp bất kể tiền đề.
                    </div>
                  ` : !evalOut.valid ? `
                    <div class="err-banner">
                      <strong>Phản ví dụ đầu tiên:</strong> ${evalOut.vars.map(v => `<span class="mono">${v} = ${evalOut.counterRows[0].env[v] ? 'Đúng' : 'Sai'}</span>`).join(', ')} → Mọi tiền đề đều Đúng nhưng Kết luận Sai.
                    </div>
                  ` : evalOut.isEquivalent ? `
                    <div class="vbar-accent t-135">
                      <strong>Tương đương logic (<span class="mono">${this.esc(evalOut.premLabels[0])} ≡ ${this.esc(evalOut.concLabel)}</span>):</strong> Tiền đề và Kết luận có cùng giá trị Đúng/Sai trên toàn bộ ${evalOut.rows.length}/${evalOut.rows.length} dòng (suy diễn hợp lệ theo cả hai chiều).
                    </div>
                  ` : `
                    <p class="prose t-14">Đã duyệt đủ ${evalOut.rows.length}/${evalOut.rows.length} tổ hợp chân trị (${evalOut.premSatCount} dòng thỏa toàn bộ tiền đề): ở mọi dòng mọi tiền đề đều Đúng, kết luận đều Đúng.</p>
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
          sub = this.renderLogicSyllogismTab();
        } else {
          sub = this.renderLogicChallengeTab();
        }

        const activeLogicTab = ['forms', 'custom', 'syllogism', 'challenge'].includes(this.logicTab) ? this.logicTab : 'challenge';
        return `
          <div class="stack">
            <header class="between">
              <div>
                <div class="kicker">Logic mệnh đề &amp; tam đoạn luận</div>
                <h1 class="page-title">Xưởng Logic</h1>
              </div>
              <button type="button" class="btn btn-sm" data-act="openCritiqueByKey" data-a="logic_workshop">Phản biện</button>
            </header>
            <p class="prose mt-neg12">Thử mệnh đề đời sống trên bảng chân trị, kiểm định công thức tự do, vẽ biểu đồ Venn tam đoạn luận và luyện phản ví dụ.</p>

            <div class="tab-bar" role="tablist" aria-label="Phân mục Xưởng Logic">
              <button type="button" id="lg-tab-forms" role="tab" tabindex="${activeLogicTab === 'forms' ? '0' : '-1'}" aria-controls="lg-panel" aria-selected="${activeLogicTab === 'forms' ? 'true' : 'false'}" class="tab-btn ${activeLogicTab === 'forms' ? 'active' : ''}" data-act="setLogicTab" data-a="forms">A. ${DATA.LOGIC_FORMS.length} dạng chuẩn</button>
              <button type="button" id="lg-tab-custom" role="tab" tabindex="${activeLogicTab === 'custom' ? '0' : '-1'}" aria-controls="lg-panel" aria-selected="${activeLogicTab === 'custom' ? 'true' : 'false'}" class="tab-btn ${activeLogicTab === 'custom' ? 'active' : ''}" data-act="setLogicTab" data-a="custom">B. Biểu thức tự do</button>
              <button type="button" id="lg-tab-syllogism" role="tab" tabindex="${activeLogicTab === 'syllogism' ? '0' : '-1'}" aria-controls="lg-panel" aria-selected="${activeLogicTab === 'syllogism' ? 'true' : 'false'}" class="tab-btn ${activeLogicTab === 'syllogism' ? 'active' : ''}" data-act="setLogicTab" data-a="syllogism">C. Tam đoạn luận &amp; Venn</button>
              <button type="button" id="lg-tab-challenge" role="tab" tabindex="${activeLogicTab === 'challenge' ? '0' : '-1'}" aria-controls="lg-panel" aria-selected="${activeLogicTab === 'challenge' ? 'true' : 'false'}" class="tab-btn ${activeLogicTab === 'challenge' ? 'active' : ''}" data-act="setLogicTab" data-a="challenge">D. Thử thách (${DATA.LOGIC_CHALLENGES.length})</button>
            </div>
            <div id="lg-panel" role="tabpanel" aria-labelledby="lg-tab-${this.esc(activeLogicTab)}">
              ${sub}
            </div>
          </div>
        `;
      }
});
