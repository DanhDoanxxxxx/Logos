'use strict';

/* =========================================================================
   UI (5/6): Phòng Thí nghiệm Tư duy (30 Tình huống, Toulmin, Bayes & Pre-mortem)
   ========================================================================= */
Object.assign(UI, {
      /* =======================================================================
         VIEW 5: PHÒNG THÍ NGHIỆM TƯ DUY (THINKING LAB)
         ======================================================================= */
      calcBayes(st) {
        const N = Number(st.N) || 1000;
        const p = Math.max(0.1, Math.min(99, Number(st.prior) || 1)) / 100;
        const se = Math.max(1, Math.min(99.9, Number(st.sens) || 90)) / 100;
        const sp = Math.max(1, Math.min(99.9, Number(st.spec) || 90)) / 100;
        const hasH = N * p;
        const noH = N * (1 - p);
        const tp = hasH * se;
        const fn = hasH * (1 - se);
        const fp = noH * (1 - sp);
        const tn = noH * sp;
        const totalPos = tp + fp;
        const totalNeg = fn + tn;
        const ppv = totalPos > 0 ? (tp / totalPos) * 100 : 0;
        const falseAlarmShare = totalPos > 0 ? (fp / totalPos) * 100 : 0;
        const npv = totalNeg > 0 ? (tn / totalNeg) * 100 : 0;
        // Second independent positive test starting from posterior = ppv/100
        const p1 = ppv / 100;
        const tp2 = p1 * se;
        const fp2 = (1 - p1) * (1 - sp);
        const ppv2 = (tp2 + fp2) > 0 ? (tp2 / (tp2 + fp2)) * 100 : 0;
        return { N, hasH, noH, tp, fn, fp, tn, totalPos, totalNeg, ppv, falseAlarmShare, npv, ppv2, fpr: (1 - sp) * 100 };
      },

      fmtNum(x) {
        if (Math.abs(x - Math.round(x)) < 0.05) return String(Math.round(x));
        return x.toFixed(1);
      },

      renderBayesOutput() {
        const st = this.bayesState;
        const b = this.calcBayes(st);
        const hLbl = (st.hLabel || 'có hiện tượng H').trim() || 'có hiện tượng H';
        const eLbl = (st.eLabel || 'có tín hiệu dương tính').trim() || 'có tín hiệu dương tính';
        const tpPct = Math.max(0, Math.min(100, b.ppv));
        const fpPct = Math.max(0, Math.min(100, 100 - tpPct));

        return `
          <div class="vbar-primary stack-md">
            <div class="between">
              <div>
                <div class="kicker">Xác suất hậu nghiệm sau 1 lần “${this.esc(eLbl)}”</div>
                <div style="font-size:28px; font-weight:700; font-family:var(--font-serif); color:var(--ink); margin-top:2px;">
                  ${b.ppv.toFixed(1)}% <span class="muted" style="font-size:14px; font-family:var(--font-sans); font-weight:400;">(${this.fmtNum(b.tp)} thật / ${this.fmtNum(b.totalPos)} tổng báo dương tính)</span>
                </div>
              </div>
              <span class="badge ${b.ppv >= 70 ? 'b-verified' : b.ppv >= 30 ? 'b-theory' : 'b-debated'}">
                ${b.ppv < 25 ? 'Báo nhầm áp đảo!' : b.ppv < 65 ? 'Cần kiểm tra bước 2' : 'Độ tin cậy khá cao'}
              </span>
            </div>

            <div class="stack-sm" style="gap:5px;">
              <div class="between" style="font-size:12.5px;">
                <span style="color:var(--ok-ink); font-weight:600;">Dương tính thật: ${b.ppv.toFixed(1)}% (${this.fmtNum(b.tp)})</span>
                <span style="color:var(--err-ink); font-weight:600;">Dương tính giả (báo nhầm): ${b.falseAlarmShare.toFixed(1)}% (${this.fmtNum(b.fp)})</span>
              </div>
              <div class="split-bar" role="img" aria-label="Tỷ lệ dương tính thật và dương tính giả">
                <div class="split-tp" style="width:${tpPct}%;"></div>
                <div class="split-fp" style="width:${fpPct}%;"></div>
              </div>
            </div>

            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Tần suất tự nhiên (N = ${b.N.toLocaleString('vi-VN')})</th>
                    <th>Thực sự ${this.esc(hLbl)} (${this.fmtNum(b.hasH)})</th>
                    <th>Không ${this.esc(hLbl)} (${this.fmtNum(b.noH)})</th>
                    <th>Tổng cộng</th>
                  </tr>
                </thead>
                <tbody>
                  <tr class="${b.fp > b.tp ? 'row-counter' : 'row-valid'}">
                    <td><strong>Báo: ${this.esc(eLbl)}</strong></td>
                    <td class="t-true">${this.fmtNum(b.tp)} (Đúng)</td>
                    <td class="t-err">${this.fmtNum(b.fp)} (Báo nhầm)</td>
                    <td class="mono"><strong>${this.fmtNum(b.totalPos)}</strong></td>
                  </tr>
                  <tr>
                    <td><strong>Báo: Âm tính / Không gắn cờ</strong></td>
                    <td class="t-false">${this.fmtNum(b.fn)} (Bỏ sót)</td>
                    <td class="t-true">${this.fmtNum(b.tn)} (Đúng)</td>
                    <td class="mono">${this.fmtNum(b.totalNeg)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="grid-2" style="font-size:13.5px;">
              <div class="panel">
                <strong>Nếu kiểm tra ĐỘC LẬP lần 2 vẫn dương tính:</strong>
                <div style="font-size:20px; font-weight:700; color:var(--accent); margin-top:4px;" class="mono">${b.ppv2.toFixed(1)}%</div>
                <p class="muted" style="margin-top:3px;">Xác suất hậu nghiệm lần 1 (${b.ppv.toFixed(1)}%) trở thành xác suất nền (Prior) mới cho lần kiểm tra thứ 2.</p>
              </div>
              <div class="panel">
                <strong>Nếu kết quả ÂM TÍNH:</strong>
                <div style="font-size:20px; font-weight:700; color:var(--ok-ink); margin-top:4px;" class="mono">${b.npv.toFixed(1)}%</div>
                <p class="muted" style="margin-top:3px;">Xác suất thực sự KHÔNG ${this.esc(hLbl)} (với ${this.fmtNum(b.fn)} trường hợp bị bỏ sót trên ${b.N.toLocaleString('vi-VN')}).</p>
              </div>
            </div>

            <div class="vbar-accent" style="font-size:13.5px;">
              <strong>Lưu ý quyết định:</strong> Khi tỷ lệ nền chỉ là <strong>${st.prior}%</strong> và tỷ lệ báo nhầm là <strong>${b.fpr.toFixed(1)}%</strong>, ngay cả công cụ có độ chính xác cao vẫn có thể tạo ra rất nhiều báo động giả. Hãy luôn cân thêm <em>Rủi ro bất đối xứng</em> trước khi hành động tự động!
            </div>
            ${this.methodFootnote('bayes_premortem', 'Vì sao mô phỏng dùng số người cụ thể thay vì chỉ phần trăm?')}
          </div>
        `;
      },

      updateBayesLive() {
        const readNum = (id, fallback) => {
          const el = document.getElementById(id);
          if (!el) return fallback;
          const n = Number(el.value);
          return Number.isFinite(n) ? n : fallback;
        };
        this.bayesState.N = readNum('by-n', this.bayesState.N);
        this.bayesState.prior = readNum('by-prior', this.bayesState.prior);
        this.bayesState.sens = readNum('by-sens', this.bayesState.sens);
        this.bayesState.spec = readNum('by-spec', this.bayesState.spec);
        const hEl = document.getElementById('by-h-lbl');
        const eEl = document.getElementById('by-e-lbl');
        if (hEl) this.bayesState.hLabel = hEl.value;
        if (eEl) this.bayesState.eLabel = eEl.value;

        const pv = document.getElementById('by-prior-v'); if (pv) pv.textContent = this.bayesState.prior + '%';
        const sv = document.getElementById('by-sens-v'); if (sv) sv.textContent = this.bayesState.sens + '%';
        const spv = document.getElementById('by-spec-v'); if (spv) spv.textContent = `${this.bayesState.spec}% (báo nhầm ${(100 - this.bayesState.spec).toFixed(1)}%)`;

        const out = document.getElementById('by-output');
        if (out) out.innerHTML = this.renderBayesOutput();
      },

      applyBayesPreset(pid) {
        const pr = DATA.BAYES_PRESETS.find(x => x.id === pid);
        if (!pr) return;
        this.bayesState = { N: pr.N, prior: pr.prior, sens: pr.sens, spec: pr.spec, hLabel: pr.hLabel, eLabel: pr.eLabel };
        this.render();
      },

      getFilteredLabScenarios() {
        const hasWork = (id) => !!(STORE.state.labAudits[id] && (STORE.state.labAudits[id].stance || '').trim().length > 0);
        return DATA.LAB_SCENARIOS.filter(s => {
          if (this.labFilter === 'done' && !hasWork(s.id)) return false;
          if (this.labFilter === 'todo' && hasWork(s.id)) return false;
          if (this.labLessonFilter !== 'all' && !(s.relatedLessons || []).includes(this.labLessonFilter)) return false;
          return true;
        });
      },

      setLabFilter(mode) {
        this.flushActiveInputs();
        this.labFilter = ['all', 'todo', 'done'].includes(mode) ? mode : 'all';
        const list = this.getFilteredLabScenarios();
        if (list.length > 0 && !list.some(s => s.id === this.labScenarioId)) {
          this.labScenarioId = list[0].id;
        }
        this.render();
      },

      setLabLessonFilter(lid) {
        this.flushActiveInputs();
        this.labLessonFilter = lid === 'all' || hasOwnKey(DATA.LESSONS, lid) ? lid : 'all';
        const list = this.getFilteredLabScenarios();
        if (list.length > 0 && !list.some(s => s.id === this.labScenarioId)) {
          this.labScenarioId = list[0].id;
        }
        this.render();
      },

      stepLabScenario(delta) {
        this.flushActiveInputs();
        const pool = this.getFilteredLabScenarios();
        const list = pool.length ? pool : DATA.LAB_SCENARIOS;
        const curIdx = Math.max(0, list.findIndex(s => s.id === this.labScenarioId));
        this.labScenarioId = list[(curIdx + delta + list.length) % list.length].id;
        this.labAiReply = null;
        this.render();
      },

      onAiProviderChange(provider) {
        const mInp = document.getElementById('ai-model-input');
        if (mInp) {
          const cur = mInp.value.trim();
          const isGeminiPreset = !cur || AI_TUTOR.GEMINI_MODEL_PRESETS.some(p => p.id === cur);
          if (provider === 'openai_compat' && isGeminiPreset) {
            mInp.value = 'llama3.1';
          } else if (provider === 'gemini' && (!cur || cur === 'llama3.1')) {
            mInp.value = AI_TUTOR.DEFAULT_MODEL;
          }
        }
        this.syncAiThinkingUI();
      },

      pickAiModelPreset(modelId) {
        const pSel = document.getElementById('ai-provider-input');
        const mInp = document.getElementById('ai-model-input');
        if (pSel) pSel.value = 'gemini';
        if (mInp) mInp.value = modelId;
        this.syncAiThinkingUI();
      },

      syncAiThinkingUI() {
        const p = document.getElementById('ai-provider-input')?.value || AI_TUTOR.getProvider();
        const m = document.getElementById('ai-model-input')?.value || '';
        const tSel = document.getElementById('ai-thinking-input');
        const hint = document.getElementById('ai-thinking-hint');
        const active = p === 'gemini' && AI_TUTOR.supportsThinkingLevel(m);
        if (tSel) tSel.disabled = !active;
        if (hint) {
          hint.textContent = active
            ? 'Đang bật cho dòng Gemini 4 (gửi thinkingConfig.thinkingLevel).'
            : 'Chỉ gửi khi dùng Google Gemini API với dòng Gemini 4 (model cũ / Ollama tự động bỏ qua).';
        }
      },

      viewLab() {
        let sub = '';

        if (this.labTab === 'scenarios') {
          const allSc = DATA.LAB_SCENARIOS;
          const hasWork = (id) => !!(STORE.state.labAudits[id] && (STORE.state.labAudits[id].stance || '').trim().length > 0);
          const doneTotal = allSc.filter(s => hasWork(s.id)).length;
          const filtered = this.getFilteredLabScenarios();
          const sc = allSc.find(s => s.id === this.labScenarioId) || filtered[0] || allSc[0];
          const scPosAll = allSc.findIndex(s => s.id === sc.id) + 1;
          const saved = STORE.state.labAudits[sc.id] || { stance: '', premises: '', conf: 65, postConf: 65, hidden: '', steelman: '', falsifier: '', check: '' };
          const postConf = saved.postConf !== undefined ? saved.postConf : saved.conf;
          const delta = Number(postConf) - Number(saved.conf);
          const hasKey = AI_TUTOR.isConfigured();
          const scSessionKey = 'lab:' + sc.id;
          const scSession = (STORE.state.aiSessions && STORE.state.aiSessions[scSessionKey]) || [];

          sub = `
            <div class="stack-md">
              <div class="panel stack-sm" style="gap:10px;">
                <div class="between">
                  <div class="seg">
                    <button type="button" class="${this.labFilter === 'all' ? 'active' : ''}" data-act="setLabFilter" data-a="all">Tất cả (${allSc.length})</button>
                    <button type="button" class="${this.labFilter === 'todo' ? 'active' : ''}" data-act="setLabFilter" data-a="todo">Chưa làm (${allSc.length - doneTotal})</button>
                    <button type="button" class="${this.labFilter === 'done' ? 'active' : ''}" data-act="setLabFilter" data-a="done">Đã làm (${doneTotal})</button>
                  </div>
                  <select class="select" style="width:auto; min-width:150px; padding:5px 10px; font-size:12.5px;" aria-label="Lọc tình huống theo bài học" data-chg="setLabLessonFilter">
                    <option value="all" ${this.labLessonFilter === 'all' ? 'selected' : ''}>Mọi bài học (L1–L14)</option>
                    ${DATA.LESSON_ORDER.map(lid => `<option value="${this.esc(lid)}" ${this.labLessonFilter === lid ? 'selected' : ''}>${this.esc(lid)}: ${this.esc((DATA.LESSONS[lid]?.title || '').split('—')[0].trim().slice(0, 28))}</option>`).join('')}
                  </select>
                </div>
                <div class="row" style="gap:8px;">
                  <button type="button" class="btn btn-sm" data-act="stepLabScenario" data-a="-1" aria-label="Tình huống trước">← Trước</button>
                  <select class="select" style="flex:1; min-width:200px; padding:6px 10px; font-size:13px;" aria-label="Chọn tình huống Thinking Lab" data-chg="setLabScenarioSelect">
                    ${(filtered.length ? filtered : allSc).map(s => {
                      const num = allSc.findIndex(x => x.id === s.id) + 1;
                      return `<option value="${this.esc(s.id)}" ${s.id === sc.id ? 'selected' : ''}>${num}. [${this.esc(s.tag)}] ${this.esc(s.title)}${hasWork(s.id) ? ' ✓' : ''}</option>`;
                    }).join('')}
                  </select>
                  <button type="button" class="btn btn-sm" data-act="stepLabScenario" data-a="1" aria-label="Tình huống tiếp theo">Tiếp →</button>
                </div>
                <details class="acc">
                  <summary><span style="font-size:12.5px;">Xem nhanh danh sách tình huống (${filtered.length}/${allSc.length} khớp bộ lọc · Đang mở #${scPosAll})</span></summary>
                  <div class="row" style="gap:6px;">
                    ${(filtered.length ? filtered : allSc).map(s => {
                      const num = allSc.findIndex(x => x.id === s.id) + 1;
                      return `<button type="button" class="btn btn-sm ${s.id === sc.id ? 'btn-primary' : ''}" data-act="setLabScenario" data-a="${UI.esc(s.id)}">${num}. ${this.esc(s.tag)}${hasWork(s.id) ? ' ✓' : ''}</button>`;
                    }).join('')}
                  </div>
                </details>
              </div>

              <div class="vbar-primary stack-sm">
                <div class="between">
                  <span class="kicker">${this.esc(sc.tag)}</span>
                  <button type="button" class="btn btn-sm" data-act="openCritiqueByKey" data-a="${UI.esc(sc.id)}">Phản biện</button>
                </div>
                <h2 class="sec-title">${this.esc(sc.title)}</h2>
                <p class="prose">${this.esc(sc.context)}</p>
                <div class="ed-sub" style="font-size:14px;"><strong>Câu hỏi mở:</strong> ${this.esc(sc.question)}</div>
                ${Array.isArray(sc.relatedLessons) && sc.relatedLessons.length ? `
                  <div class="row" style="gap:6px;">
                    <span class="muted" style="font-size:12px;">Bài liên quan:</span>
                    ${sc.relatedLessons.map(lid => `<button type="button" class="chip" data-act="openLesson" data-a="${UI.esc(lid)}">${lid}: ${this.esc((DATA.LESSONS[lid]?.title || '').split('—')[0].trim())}</button>`).join('')}
                  </div>
                ` : ''}
              </div>

              <div class="box stack-sm">
                <div class="between">
                  <h3 style="font-size:18px;">Lập trường &amp; Cơ sở ban đầu của bạn</h3>
                  <div class="seg">
                    <button type="button" class="${this.labMode === 'offline' ? 'active' : ''}" data-act="setLabMode" data-a="offline">Tự phản biện (Offline)</button>
                    <button type="button" class="${this.labMode === 'ai' ? 'active' : ''}" data-act="setLabMode" data-a="ai">Gia sư Socratic AI</button>
                  </div>
                </div>
                <input id="lb-stance" class="input" value="${this.esc(saved.stance)}" placeholder="1. Nhận định của bạn..." />
                <textarea id="lb-prem" class="textarea" placeholder="2. Bằng chứng, lý lẽ và giá trị làm nền tảng...">${this.esc(saved.premises)}</textarea>
                <div class="between"><span style="font-size:13px;">3. Mức độ chắc chắn ban đầu:</span><strong id="lb-conf-v" class="mono">${saved.conf}%</strong></div>
                <input id="lb-conf" type="range" min="0" max="100" step="5" value="${saved.conf}" data-in="updateLabSliders" />
              </div>

              ${this.labMode === 'offline' ? `
                <div class="vbar-soft stack-sm">
                  <h3 style="font-size:18px;">Tự phản biện Socratic 4 bước (Ngoại tuyến)</h3>
                  <details class="acc">
                    <summary><span>Xem 3 câu hỏi Socratic gợi mở cho tình huống này</span></summary>
                    <ol style="margin:0; padding-left:20px; font-size:13.5px; color:var(--ink-2);">
                      ${sc.offlineQuestions.map(q => `<li style="margin-bottom:5px;">${this.esc(q)}</li>`).join('')}
                    </ol>
                  </details>
                  <input id="lb-hidden" class="input" value="${this.esc(saved.hidden)}" placeholder="Bước 1: Giả định ẩn trong lập luận của bạn là gì?" />
                  <input id="lb-steel" class="input" value="${this.esc(saved.steelman)}" placeholder="Bước 2: Phiên bản Steelman mạnh nhất của góc nhìn khác?" />
                  <input id="lb-fals" class="input" value="${this.esc(saved.falsifier)}" placeholder="Bước 3: Dữ kiện cụ thể nào sẽ khiến bạn đổi ý?" />
                  <input id="lb-check" class="input" value="${this.esc(saved.check)}" placeholder="Bước 4: Sau 3 bước trên, bạn rút ra kết luận điều chỉnh gì?" />
                  <div class="panel stack-sm" style="gap:6px;">
                    <div class="between" style="font-size:13px;">
                      <span>Độ chắc chắn SAU tự phản biện (Điều chỉnh: <strong id="lb-delta-v" class="mono">${delta >= 0 ? '+' + delta : delta}%</strong>):</span>
                      <strong id="lb-post-v" class="mono">${postConf}%</strong>
                    </div>
                    <input id="lb-post-conf" type="range" min="0" max="100" step="5" value="${postConf}" data-in="updateLabSliders" />
                  </div>
                  <div class="between" style="margin-top:4px;">
                    <button type="button" class="btn btn-sm" data-act="sendLabToJournal" data-a="${UI.esc(sc.id)}">Gửi sang Nhật ký Hiệu chỉnh →</button>
                    <button type="button" class="btn btn-primary btn-sm" data-act="saveLabAudit" data-a="${UI.esc(sc.id)}">Lưu bản tự phản biện</button>
                  </div>
                </div>
              ` : `
                <div class="vbar-accent stack-sm">
                  <div class="between">
                    <div class="row">
                      <h3 style="font-size:18px;">Gia sư Socratic AI</h3>
                      <span class="ed-meta">${hasKey ? (AI_TUTOR.getProvider() === 'openai_compat' ? 'OpenAI-Compat / Ollama' : 'Gemini API') : 'Ngoại tuyến'}</span>
                    </div>
                    <div class="row" style="gap:6px;">
                      <button type="button" class="btn btn-primary btn-sm" data-act="askLabAI" data-a="${UI.esc(sc.id)}" ${this.labLoading ? 'disabled' : ''}>
                        ${this.labLoading ? 'Đang hỏi...' : scSession.length > 0 ? 'Hỏi lại lập trường mới →' : hasKey ? 'Hỏi Gia sư AI →' : 'Nhận câu hỏi ngoại tuyến →'}
                      </button>
                      ${this.labLoading ? `<button type="button" class="btn btn-sm" data-act="cancelAiRequest">Hủy</button>` : ''}
                    </div>
                  </div>
                  <p class="muted">Đối thoại Socratic đa lượt qua Gemini API hoặc OpenAI-compatible / Ollama cục bộ; tự chuyển ngoại tuyến khi không có kết nối.</p>

                  <details class="acc">
                    <summary><span>Cấu hình nhà cung cấp AI (Gemini / OpenAI-compatible / Ollama cục bộ)</span></summary>
                    <div class="stack-sm" style="margin-top:6px;">
                      <p class="muted" style="font-size:12.5px;">Khóa API được gửi qua HTTP header bảo mật (<span class="mono">x-goog-api-key</span> hoặc <span class="mono">Authorization: Bearer</span>), không bao giờ xuất vào tệp sao lưu JSON. Với <strong>Ollama chạy cục bộ</strong> (<span class="mono">localhost</span>), có thể để trống API Key.</p>
                      <div class="grid-2">
                        <div>
                          <label class="flabel">Nhà cung cấp</label>
                          <select id="ai-provider-input" class="select" data-chg="onAiProviderChange">
                            <option value="gemini" ${AI_TUTOR.getProvider() === 'gemini' ? 'selected' : ''}>Google Gemini API</option>
                            <option value="openai_compat" ${AI_TUTOR.getProvider() === 'openai_compat' ? 'selected' : ''}>OpenAI-compatible / Ollama cục bộ</option>
                          </select>
                        </div>
                        <div>
                          <label class="flabel">Model (chọn nhanh hoặc tự nhập)</label>
                          <input id="ai-model-input" type="text" class="input" value="${this.esc(AI_TUTOR.getModel())}" data-in="syncAiThinkingUI" placeholder="gemini-4-hydrogen, gemini-4-neon, gemini-2.5-flash hoặc llama3.1" />
                        </div>
                      </div>
                      <div class="row" style="gap:6px;">
                        <span class="muted" style="font-size:12px;">Chọn nhanh Gemini:</span>
                        ${AI_TUTOR.GEMINI_MODEL_PRESETS.map(pr => `<button type="button" class="chip" data-act="pickAiModelPreset" data-a="${UI.esc(pr.id)}">${this.esc(pr.label)}</button>`).join('')}
                      </div>
                      <div class="grid-2">
                        <div>
                          <label class="flabel">Mức độ suy luận — Thinking Level (Gemini 4)</label>
                          <select id="ai-thinking-input" class="select" ${AI_TUTOR.getProvider() === 'gemini' && AI_TUTOR.supportsThinkingLevel(AI_TUTOR.getModel()) ? '' : 'disabled'}>
                            <option value="low" ${AI_TUTOR.getThinkingLevel() === 'low' ? 'selected' : ''}>Low — Nhanh, súc tích</option>
                            <option value="medium" ${AI_TUTOR.getThinkingLevel() === 'medium' ? 'selected' : ''}>Medium — Cân bằng (mặc định)</option>
                            <option value="high" ${AI_TUTOR.getThinkingLevel() === 'high' ? 'selected' : ''}>High — Suy luận sâu</option>
                          </select>
                          <div id="ai-thinking-hint" class="muted" style="font-size:11.5px; margin-top:4px;">${AI_TUTOR.getProvider() === 'gemini' && AI_TUTOR.supportsThinkingLevel(AI_TUTOR.getModel()) ? 'Đang bật cho dòng Gemini 4 (gửi thinkingConfig.thinkingLevel).' : 'Chỉ gửi khi dùng Google Gemini API với dòng Gemini 4 (model cũ / Ollama tự động bỏ qua).'}</div>
                        </div>
                        <div>
                          <label class="flabel">API Key (để trống nếu dùng Ollama localhost)</label>
                          <input id="ai-key-input" type="password" class="input" value="${this.esc(AI_TUTOR.getApiKey())}" placeholder="AIza... hoặc sk-..." autocomplete="off" />
                        </div>
                      </div>
                      <div>
                        <label class="flabel">Endpoint (chỉ dùng cho OpenAI-compatible / Ollama)</label>
                        <input id="ai-endpoint-input" type="text" class="input" value="${this.esc(AI_TUTOR.getEndpoint())}" placeholder="http://localhost:11434/v1/chat/completions" />
                      </div>
                      <label class="check-row" style="font-size:12.5px;">
                        <input id="ai-session-only" type="checkbox" ${AI_TUTOR.isSessionOnly() ? 'checked' : ''} />
                        <span>Chỉ lưu khóa trong phiên trình duyệt hiện tại (tự xóa khi đóng tab — khuyến nghị)</span>
                      </label>
                      <div class="row">
                        <button type="button" class="btn btn-primary btn-sm" data-act="saveAiConfig">Lưu cấu hình AI</button>
                        ${hasKey ? '<button type="button" class="btn btn-sm" data-act="clearAiConfig">Xóa cấu hình AI</button>' : ''}
                      </div>
                    </div>
                  </details>

                  ${this.labLoading ? `
                    <div id="lab-stream-preview" class="ai-msg ai-msg-model" style="${this.labStreamText ? '' : 'display:none;'}">
                      <div class="muted" style="font-size:11.5px; margin-bottom:4px;"><strong>Đang phản hồi trực tiếp...</strong></div>
                      ${this.labStreamText ? this.renderSafeMd(this.labStreamText) : ''}
                    </div>
                  ` : ''}

                  ${scSession.length > 0 ? `
                    <div class="stack-sm" style="margin-top:6px;">
                      <div class="between">
                        <strong style="font-size:14px;">Phiên đối thoại Socratic (${Math.ceil(scSession.length / 2)} lượt)</strong>
                        <div class="row" style="gap:6px;">
                          <button type="button" class="btn btn-sm" data-act="openCritiqueByKey" data-a="lab_ai">Phản biện AI</button>
                          <button type="button" class="btn btn-sm" data-act="clearAiSession" data-a="${UI.esc(scSessionKey)}">Xóa phiên</button>
                        </div>
                      </div>
                      <div class="ai-thread">
                        ${scSession.map((m, i) => `
                          <div class="ai-msg ${m.role === 'model' ? 'ai-msg-model' : 'ai-msg-user'}">
                            <div class="muted" style="font-size:11.5px; margin-bottom:4px;"><strong>${m.role === 'model' ? this.esc(m.mode || 'Gia sư Socratic') : (i === 0 ? 'Lập trường ban đầu của bạn' : 'Phản hồi tiếp của bạn')}</strong></div>
                            ${m.role === 'model' ? this.renderSafeMd(m.text) : `<div class="prose" style="white-space:pre-line; font-size:13.5px;">${this.esc(m.text)}</div>`}
                          </div>
                        `).join('')}
                      </div>
                      <div class="ed-sub">
                        <label class="flabel">Phản hồi lượt tiếp theo</label>
                        <textarea id="lb-followup" class="textarea" style="min-height:64px;" placeholder="Lý lẽ bổ sung, phản ví dụ hoặc câu hỏi ngược lại...">${this.esc(this.labFollowupDraft)}</textarea>
                        <div class="between">
                          <span class="muted" style="font-size:12px;">Phản hồi AI chỉ mang tính gợi mở.</span>
                          <button type="button" class="btn btn-primary btn-sm" data-act="sendLabFollowup" data-a="${UI.esc(sc.id)}" ${this.labLoading ? 'disabled' : ''}>Gửi tiếp →</button>
                        </div>
                      </div>
                    </div>
                  ` : ''}
                </div>
              `}

              ${Array.isArray(sc.perspectives) && sc.perspectives.length ? `
                <details class="acc">
                  <summary><span>Đối chiếu 3 góc nhìn cạnh tranh (mở sau khi viết nhận định)</span></summary>
                  <div class="ed-list" style="margin-top:6px;">
                    ${sc.perspectives.map(pr => `
                      <div class="ed-row" style="gap:4px;">
                        <strong style="font-size:13.5px;">${this.esc(pr.title)}</strong>
                        <p class="prose" style="font-size:13.5px;">${this.esc(pr.text)}</p>
                      </div>
                    `).join('')}
                  </div>
                </details>
              ` : ''}
            </div>
          `;
        } else if (this.labTab === 'custom') {
          const d = this.customLabDraft;
          const hasKey = AI_TUTOR.isConfigured();
          const customSessionKey = 'custom:active';
          const customSession = (STORE.state.aiSessions && STORE.state.aiSessions[customSessionKey]) || [];
          sub = `
            <div class="stack-md">
              <p class="muted" style="font-size:13.5px;">Giải phẫu một bài viết gây tranh cãi, lời khuyên hay quyết định khó theo khung Toulmin + Đọc ngang (SIFT) + Steelman.</p>

              <div class="box stack-sm">
                <div>
                  <label class="flabel">Tiêu đề / Vấn đề bạn đang mổ xẻ</label>
                  <input id="cl-title" class="input" value="${this.esc(d.title)}" placeholder="Ví dụ: Có nên bỏ việc chuyển sang nghề mới / Bài báo tuyên bố X gây Y..." />
                </div>
                <div class="grid-2">
                  <div>
                    <label class="flabel">1. Luận điểm chính (Claim)</label>
                    <textarea id="cl-claim" class="textarea" placeholder="Kết luận hoặc khuyến nghị cốt lõi là gì?">${this.esc(d.claim)}</textarea>
                  </div>
                  <div>
                    <label class="flabel">2. Dữ kiện &amp; Bằng chứng (Grounds)</label>
                    <textarea id="cl-grounds" class="textarea" placeholder="Có những số liệu, quan sát hoặc trải nghiệm cụ thể nào?">${this.esc(d.grounds)}</textarea>
                  </div>
                  <div>
                    <label class="flabel">3. Cầu nối &amp; Giả định ẩn (Warrant)</label>
                    <textarea id="cl-warrant" class="textarea" placeholder="Nguyên tắc ngầm nào nối từ Dữ kiện sang Kết luận?">${this.esc(d.warrant)}</textarea>
                  </div>
                  <div>
                    <label class="flabel">4. Điều kiện ngoại lệ (Rebuttal)</label>
                    <textarea id="cl-rebuttal" class="textarea" placeholder="Trong hoàn cảnh nào kết luận này sẽ không còn đúng?">${this.esc(d.rebuttal)}</textarea>
                  </div>
                </div>
                <div class="grid-2">
                  <div>
                    <label class="flabel">5. Kiểm chứng Đọc ngang (SIFT — 2 nguồn độc lập)</label>
                    <textarea id="cl-sources" class="textarea" placeholder="Nguồn gốc ban đầu ở đâu? Nguồn độc lập khác nói gì?">${this.esc(d.sources)}</textarea>
                  </div>
                  <div>
                    <label class="flabel">6. Lập luận đối lập mạnh nhất (Steelman)</label>
                    <textarea id="cl-steelman" class="textarea" placeholder="Người bất đồng công tâm và hiểu biết nhất sẽ phản bác thế nào?">${this.esc(d.steelman)}</textarea>
                  </div>
                </div>
                <div>
                  <label class="flabel">7. Điều kiện khiến bạn đổi ý (Falsifier)</label>
                  <input id="cl-falsifier" class="input" value="${this.esc(d.falsifier)}" placeholder="Bằng chứng cụ thể nào xuất hiện sẽ buộc bạn cập nhật quan điểm?" />
                </div>
                <div class="between"><span style="font-size:13px;">8. Mức độ chắc chắn sau khi mổ xẻ:</span><strong id="cl-conf-v" class="mono">${d.conf}%</strong></div>
                <input id="cl-conf" type="range" min="0" max="100" step="5" value="${d.conf}" data-in="syncSliderLabel" data-a="cl-conf-v" />

                <div class="between" style="margin-top:6px;">
                  <div class="row">
                    <button type="button" class="btn btn-sm" data-act="askCustomLabAI" ${this.customLabLoading ? 'disabled' : ''}>${this.customLabLoading ? 'Đang hỏi...' : hasKey ? 'Hỏi Gia sư AI →' : 'Soi ngoại tuyến →'}</button>
                    ${this.customLabLoading ? `<button type="button" class="btn btn-sm" data-act="cancelAiRequest">Hủy</button>` : ''}
                    <button type="button" class="btn btn-sm" data-act="clearCustomLabDraft">Làm mới</button>
                  </div>
                  <button type="button" class="btn btn-primary btn-sm" data-act="saveCustomLabCase">Lưu phân tích ✓</button>
                </div>
              </div>

              ${this.customLabLoading ? `
                <div id="custom-stream-preview" class="ai-msg ai-msg-model" style="${this.customStreamText ? '' : 'display:none;'}">
                  <div class="muted" style="font-size:11.5px; margin-bottom:4px;"><strong>Đang phản hồi trực tiếp...</strong></div>
                  ${this.customStreamText ? this.renderSafeMd(this.customStreamText) : ''}
                </div>
              ` : ''}

              ${customSession.length > 0 ? `
                <div class="vbar-accent stack-sm">
                  <div class="between">
                    <strong>Phiên soi Toulmin &amp; SIFT (${Math.ceil(customSession.length / 2)} lượt)</strong>
                    <div class="row" style="gap:6px;">
                      <button type="button" class="btn btn-sm" data-act="openCritiqueByKey" data-a="lab_ai">Phản biện AI</button>
                      <button type="button" class="btn btn-sm" data-act="clearAiSession" data-a="${UI.esc(customSessionKey)}">Xóa phiên</button>
                    </div>
                  </div>
                  <div class="ai-thread">
                    ${customSession.map((m, i) => `
                      <div class="ai-msg ${m.role === 'model' ? 'ai-msg-model' : 'ai-msg-user'}">
                        <div class="muted" style="font-size:11.5px; margin-bottom:4px;"><strong>${m.role === 'model' ? this.esc(m.mode || 'Gia sư Socratic') : (i === 0 ? 'Bản mổ xẻ Toulmin/SIFT của bạn' : 'Phản hồi tiếp của bạn')}</strong></div>
                        ${m.role === 'model' ? this.renderSafeMd(m.text) : `<div class="prose" style="white-space:pre-line; font-size:13.5px;">${this.esc(m.text)}</div>`}
                      </div>
                    `).join('')}
                  </div>
                  <div class="ed-sub">
                    <textarea id="cl-followup" class="textarea" style="min-height:60px;" placeholder="Trả lời câu hỏi gợi mở hoặc chất vấn lại giả định của AI...">${this.esc(this.customFollowupDraft)}</textarea>
                    <div style="text-align:right;">
                      <button type="button" class="btn btn-primary btn-sm" data-act="sendCustomFollowup" ${this.customLabLoading ? 'disabled' : ''}>Gửi tiếp →</button>
                    </div>
                  </div>
                </div>
              ` : ''}

              <div class="stack-sm">
                <h3 style="font-size:17px;">Kho Phân tích Cá nhân đã lưu (${STORE.state.customLabCases.length})</h3>
                ${STORE.state.customLabCases.length === 0
                  ? '<p class="muted">Chưa có bài phân tích cá nhân nào được lưu.</p>'
                  : STORE.state.customLabCases.map(c => `
                    <details class="acc">
                      <summary>
                        <span>${this.esc(c.title)} <span class="mono muted" style="font-weight:400; font-size:11.5px;">(${this.esc(c.date)} · ${this.esc(c.conf)}%)</span></span>
                      </summary>
                      <div class="stack-sm" style="font-size:13.5px; color:var(--ink-2);">
                        <div><strong>Claim:</strong> ${this.esc(c.claim)}</div>
                        ${c.grounds ? `<div><strong>Grounds:</strong> ${this.esc(c.grounds)}</div>` : ''}
                        ${c.warrant ? `<div><strong>Warrant ẩn:</strong> ${this.esc(c.warrant)}</div>` : ''}
                        ${c.rebuttal ? `<div><strong>Ngoại lệ:</strong> ${this.esc(c.rebuttal)}</div>` : ''}
                        ${c.sources ? `<div><strong>Đọc ngang (SIFT):</strong> ${this.esc(c.sources)}</div>` : ''}
                        ${c.steelman ? `<div><strong>Steelman đối lập:</strong> ${this.esc(c.steelman)}</div>` : ''}
                        ${c.falsifier ? `<div><strong>Điều kiện đổi ý:</strong> ${this.esc(c.falsifier)}</div>` : ''}
                        <div class="between" style="padding-top:4px;">
                          <button type="button" class="btn btn-sm" data-act="loadCustomCaseToDraft" data-a="${UI.esc(c.id)}">Nạp lại để chỉnh sửa</button>
                          <button type="button" class="btn btn-sm" data-act="deleteCustomLabCase" data-a="${UI.esc(c.id)}">Xóa</button>
                        </div>
                      </div>
                    </details>
                  `).join('')
                }
              </div>
            </div>
          `;
        } else if (this.labTab === 'bayes') {
          const st = this.bayesState;
          sub = `
            <div class="stack-md">
              <div class="between">
                <p class="muted" style="font-size:13.5px; max-width:560px;">Kéo các thanh trượt để thấy Tỷ lệ nền (Base Rate) chi phối xác suất thật của xét nghiệm, bộ lọc AI hay cảnh báo rủi ro.</p>
                <button type="button" class="btn btn-sm" data-act="openCritiqueByKey" data-a="lab_bayes">Phản biện</button>
              </div>

              <div class="row">
                <span class="muted" style="font-size:12px;">Mẫu thực tế:</span>
                ${DATA.BAYES_PRESETS.map(pr => `<button type="button" class="chip" data-act="applyBayesPreset" data-a="${UI.esc(pr.id)}" title="${this.esc(pr.note)}">${this.esc(pr.name)}</button>`).join('')}
              </div>

              <div class="box stack-sm">
                <div class="grid-2">
                  <div>
                    <label class="flabel">Nhãn hiện tượng H</label>
                    <input id="by-h-lbl" class="input" value="${this.esc(st.hLabel)}" data-in="updateBayesLive" />
                  </div>
                  <div>
                    <label class="flabel">Nhãn dấu hiệu / kiểm tra E</label>
                    <input id="by-e-lbl" class="input" value="${this.esc(st.eLabel)}" data-in="updateBayesLive" />
                  </div>
                </div>
                <div class="grid-2">
                  <div>
                    <label class="flabel">Quy mô quần thể (N)</label>
                    <select id="by-n" class="select" data-chg="updateBayesLive">
                      <option value="100" ${st.N === 100 ? 'selected' : ''}>100 trường hợp</option>
                      <option value="1000" ${st.N === 1000 ? 'selected' : ''}>1.000 trường hợp</option>
                      <option value="10000" ${st.N === 10000 ? 'selected' : ''}>10.000 trường hợp</option>
                      <option value="100000" ${st.N === 100000 ? 'selected' : ''}>100.000 trường hợp</option>
                    </select>
                  </div>
                  <div>
                    <div class="between"><label class="flabel" style="margin:0;">Tỷ lệ nền (Base Rate / Prior)</label><strong id="by-prior-v" class="mono">${st.prior}%</strong></div>
                    <input id="by-prior" type="range" min="0.1" max="80" step="0.1" value="${st.prior}" data-in="updateBayesLive" />
                  </div>
                  <div>
                    <div class="between"><label class="flabel" style="margin:0;">Độ nhạy (Phát hiện đúng khi có H)</label><strong id="by-sens-v" class="mono">${st.sens}%</strong></div>
                    <input id="by-sens" type="range" min="50" max="99.9" step="0.1" value="${st.sens}" data-in="updateBayesLive" />
                  </div>
                  <div>
                    <div class="between"><label class="flabel" style="margin:0;">Độ đặc hiệu (Đúng khi không có H)</label><strong id="by-spec-v" class="mono">${st.spec}% (báo nhầm ${(100 - st.spec).toFixed(1)}%)</strong></div>
                    <input id="by-spec" type="range" min="50" max="99.9" step="0.1" value="${st.spec}" data-in="updateBayesLive" />
                  </div>
                </div>
              </div>

              <div id="by-output">
                ${this.renderBayesOutput()}
              </div>
            </div>
          `;
        } else {
          const d = this.premortemDraft;
          const sevOpts = [
            { v: 'high', l: 'Nghiêm trọng' },
            { v: 'med', l: 'Trung bình' },
            { v: 'low', l: 'Thấp' }
          ];
          const sevLabel = s => s === 'high' ? 'Nghiêm trọng' : s === 'med' ? 'Trung bình' : 'Thấp';
          const sevCls = s => s === 'high' ? 'b-debated' : s === 'med' ? 'b-theory' : 'b-example';

          sub = `
            <div class="stack-md">
              <div class="between">
                <p class="muted" style="font-size:13.5px; max-width:560px;">Giả định kế hoạch đã thất bại sau 6–12 tháng để truy ngược 3 nguyên nhân hàng đầu, thiết kế phòng ngừa và chốt ngưỡng cắt lỗ (Gary Klein).</p>
                <button type="button" class="btn btn-sm" data-act="openCritiqueByKey" data-a="lab_premortem">Phản biện</button>
              </div>

              <div class="box stack-sm">
                <div class="grid-2">
                  <div>
                    <label class="flabel">Kế hoạch / Quyết định lớn sắp triển khai</label>
                    <input id="pm-title" class="input" value="${this.esc(d.title)}" placeholder="Ví dụ: Mở cửa hàng, chuyển ngành, khởi chạy dự án..." />
                  </div>
                  <div>
                    <label class="flabel">Tỷ lệ nền tham chiếu (Góc nhìn Bên ngoài)</label>
                    <input id="pm-br" class="input" value="${this.esc(d.baseRate)}" placeholder="Các trường hợp tương tự thường thành công khoảng bao nhiêu %?" />
                  </div>
                </div>
                <div class="between"><span style="font-size:13px;">Độ tự tin hiện tại trước khi làm Tiền tử thi:</span><strong id="pm-conf-v" class="mono">${d.conf}%</strong></div>
                <input id="pm-conf" type="range" min="0" max="100" step="5" value="${d.conf}" data-in="syncSliderLabel" data-a="pm-conf-v" />

                <hr class="hairline" />
                <strong style="font-size:14px;">Giả sử 1 năm nữa kế hoạch ĐÃ THẤT BẠI — 3 nguyên nhân hàng đầu là gì?</strong>

                ${[1, 2, 3].map(n => `
                  <div class="panel stack-sm" style="gap:8px;">
                    <div class="between">
                      <label class="flabel" style="margin:0;">Nguyên nhân thất bại #${n}</label>
                      <select id="pm-s${n}" class="select" style="width:auto; padding:4px 8px; font-size:12.5px;">
                        ${sevOpts.map(o => `<option value="${o.v}" ${d['s' + n] === o.v ? 'selected' : ''}>Mức độ: ${o.l}</option>`).join('')}
                      </select>
                    </div>
                    <input id="pm-f${n}" class="input" value="${this.esc(d['f' + n])}" placeholder="Vì sao kế hoạch sụp đổ ở điểm này?" />
                    <input id="pm-m${n}" class="input" value="${this.esc(d['m' + n])}" placeholder="Cách phòng ngừa hoặc thử nghiệm nhỏ ngay từ bây giờ..." />
                  </div>
                `).join('')}

                <div class="grid-2">
                  <div>
                    <label class="flabel">Nếu ĐÚNG: Lợi ích chính đạt được là gì?</label>
                    <textarea id="pm-up" class="textarea" placeholder="Kết quả tích cực có thực sự tương xứng với công sức?">${this.esc(d.upside)}</textarea>
                  </div>
                  <div>
                    <label class="flabel">Nếu SAI (Rủi ro bất đối xứng): Mất tối đa bao nhiêu?</label>
                    <textarea id="pm-loss" class="textarea" placeholder="Thiệt hại tài chính, thời gian, sức khỏe — có vượt ngưỡng chịu đựng không?">${this.esc(d.maxLoss)}</textarea>
                  </div>
                </div>

                <div>
                  <label class="flabel">Ngưỡng cắt lỗ / Dấu hiệu dừng (Kill Criteria)</label>
                  <input id="pm-kill" class="input" value="${this.esc(d.killRule)}" placeholder="Ví dụ: Sau 4 tháng nếu chỉ số X dưới ngưỡng Y thì dừng lại, không đổ thêm vốn." />
                </div>

                <div class="between" style="margin-top:4px;">
                  <button type="button" class="btn btn-sm" data-act="clearPremortemDraft">Làm mới</button>
                  <button type="button" class="btn btn-primary btn-sm" data-act="savePremortem">Lưu Tiền tử thi ✓</button>
                </div>
                ${this.methodFootnote('bayes_premortem', 'Kỹ thuật Nhìn lại Tương lai (Prospective Hindsight / Pre-mortem):')}
              </div>

              <div class="stack-sm">
                <h3 style="font-size:17px;">Hồ sơ Tiền tử thi đã lưu (${STORE.state.premortems.length})</h3>
                ${STORE.state.premortems.length === 0
                  ? '<p class="muted">Chưa có bản phân tích Tiền tử thi nào được lưu.</p>'
                  : STORE.state.premortems.map(p => `
                    <details class="acc">
                      <summary>
                        <span>${this.esc(p.title)} <span class="mono muted" style="font-weight:400; font-size:11.5px;">(${this.esc(p.date)} · Tự tin ${this.esc(p.conf)}%)</span></span>
                      </summary>
                      <div class="stack-sm" style="font-size:13.5px; color:var(--ink-2);">
                        ${p.baseRate ? `<div><strong>Tỷ lệ nền tham chiếu:</strong> ${this.esc(p.baseRate)}</div>` : ''}
                        <div class="ed-list">
                        ${[1, 2, 3].filter(n => p['f' + n]).map(n => `
                          <div class="ed-row" style="padding:8px 0; gap:3px;">
                            <div class="between"><strong>#${n}: ${this.esc(p['f' + n])}</strong> <span class="badge ${sevCls(p['s' + n])}">${sevLabel(p['s' + n])}</span></div>
                            ${p['m' + n] ? `<div class="muted">Phòng ngừa: ${this.esc(p['m' + n])}</div>` : ''}
                          </div>
                        `).join('')}
                        </div>
                        ${p.upside ? `<div><strong>Nếu đúng:</strong> ${this.esc(p.upside)}</div>` : ''}
                        ${p.maxLoss ? `<div><strong>Rủi ro tối đa nếu sai:</strong> ${this.esc(p.maxLoss)}</div>` : ''}
                        ${p.killRule ? `<div><strong>Ngưỡng cắt lỗ:</strong> ${this.esc(p.killRule)}</div>` : ''}
                        <div style="text-align:right;"><button type="button" class="btn btn-sm" data-act="deletePremortem" data-a="${UI.esc(p.id)}">Xóa</button></div>
                      </div>
                    </details>
                  `).join('')
                }
              </div>
            </div>
          `;
        }

        return `
          <div class="stack">
            <header>
              <div class="kicker">Ứng dụng thực tế · Không áp đặt đáp án</div>
              <h1 class="page-title">Phòng Thí nghiệm Tư duy</h1>
              <p class="prose" style="margin-top:6px;">Thực hành tình huống đa chiều, mổ xẻ vấn đề cá nhân, mô phỏng Bayes và rà soát rủi ro bằng Tiền tử thi.</p>
            </header>

            <div class="tab-bar" role="tablist">
              <button type="button" role="tab" aria-selected="${this.labTab === 'scenarios' ? 'true' : 'false'}" class="tab-btn ${this.labTab === 'scenarios' ? 'active' : ''}" data-act="setLabTab" data-a="scenarios">A. Tình huống (${DATA.LAB_SCENARIOS.length})</button>
              <button type="button" role="tab" aria-selected="${this.labTab === 'custom' ? 'true' : 'false'}" class="tab-btn ${this.labTab === 'custom' ? 'active' : ''}" data-act="setLabTab" data-a="custom">B. Vấn đề Cá nhân</button>
              <button type="button" role="tab" aria-selected="${this.labTab === 'bayes' ? 'true' : 'false'}" class="tab-btn ${this.labTab === 'bayes' ? 'active' : ''}" data-act="setLabTab" data-a="bayes">C. Mô phỏng Bayes</button>
              <button type="button" role="tab" aria-selected="${this.labTab === 'premortem' ? 'true' : 'false'}" class="tab-btn ${this.labTab === 'premortem' ? 'active' : ''}" data-act="setLabTab" data-a="premortem">D. Tiền tử thi</button>
            </div>
            ${sub}
          </div>
        `;
      },

      setLabTab(tab) {
        this.flushActiveInputs();
        this.labTab = tab;
        this.syncHash(false);
        this.render();
      },

      setLabScenario(scId) {
        this.flushActiveInputs();
        this.labScenarioId = scId;
        this.labAiReply = null;
        this.render();
      },

      setLabMode(mode) {
        this.flushActiveInputs();
        this.labMode = mode;
        this.render();
      },

      updateLabSliders() {
        const c1 = Number(document.getElementById('lb-conf')?.value || 65);
        const v1 = document.getElementById('lb-conf-v');
        if (v1) v1.textContent = c1 + '%';
        const pEl = document.getElementById('lb-post-conf');
        if (pEl) {
          const c2 = Number(pEl.value || c1);
          const v2 = document.getElementById('lb-post-v');
          if (v2) v2.textContent = c2 + '%';
          const dv = document.getElementById('lb-delta-v');
          if (dv) {
            const d = c2 - c1;
            dv.textContent = (d >= 0 ? '+' + d : d) + '%';
          }
        }
      },

      saveAiConfig() {
        this.flushActiveInputs();
        const p = document.getElementById('ai-provider-input')?.value || 'gemini';
        const k = document.getElementById('ai-key-input')?.value || '';
        const m = document.getElementById('ai-model-input')?.value || AI_TUTOR.DEFAULT_MODEL;
        const ep = document.getElementById('ai-endpoint-input')?.value || AI_TUTOR.DEFAULT_OPENAI_ENDPOINT;
        const tl = document.getElementById('ai-thinking-input')?.value || AI_TUTOR.DEFAULT_THINKING_LEVEL;
        const sessionOnly = !!document.getElementById('ai-session-only')?.checked;
        if (AI_TUTOR.saveConfig(k, m, sessionOnly, p, ep, tl)) {
          const msg = p === 'openai_compat' && !k.trim() && AI_TUTOR.isLocalEndpoint(ep)
            ? 'Đã lưu cấu hình Ollama cục bộ (không cần API Key).'
            : k.trim()
              ? (sessionOnly ? 'Đã lưu cấu hình AI cho phiên hiện tại.' : 'Đã lưu cấu hình AI cục bộ trên trình duyệt.')
              : 'Đã chuyển sang chế độ Ngoại tuyến.';
          this.toast(msg);
          this.render();
        } else {
          this.toast('Không thể lưu cấu hình vào trình duyệt.');
        }
      },

      clearAiSession(sKey) {
        if (STORE.state.aiSessions && STORE.state.aiSessions[sKey]) {
          delete STORE.state.aiSessions[sKey];
          STORE.save();
          this.toast('Đã xóa phiên đối thoại Socratic.');
          this.render();
        }
      },

      clearAiConfig() {
        this.flushActiveInputs();
        AI_TUTOR.clearConfig();
        this.toast('Đã xóa khóa API khỏi trình duyệt.');
        this.render();
      },

      saveLabAudit(scId) {
        const g = id => document.getElementById(id)?.value || '';
        const prev = STORE.state.labAudits[scId] || {};
        const initC = Number(g('lb-conf') || 65);
        const postC = document.getElementById('lb-post-conf') ? Number(g('lb-post-conf')) : (prev.postConf ?? initC);
        STORE.state.labAudits[scId] = Object.assign({}, prev, {
          stance: g('lb-stance'), premises: g('lb-prem'), conf: initC, postConf: postC,
          hidden: g('lb-hidden'), steelman: g('lb-steel'), falsifier: g('lb-fals'), check: g('lb-check')
        });
        STORE.save();
        this.toast('Đã lưu bản tự phản biện.');
        this.render();
      },

      sendLabToJournal(scId) {
        this.saveLabAudit(scId);
        const sc = DATA.LAB_SCENARIOS.find(s => s.id === scId);
        const a = STORE.state.labAudits[scId] || {};
        if (!a.stance || !a.stance.trim()) {
          this.toast('Vui lòng nhập nhận định ban đầu trước khi gửi sang Nhật ký.');
          return;
        }
        STORE.state.journal.unshift({
          id: STORE.uid('j'),
          date: STORE.localDateKey(),
          topic: `Lab: ${sc ? sc.title : scId}`,
          before: a.stance.trim(),
          beforeConf: Number(a.conf ?? 65),
          evidence: [a.hidden ? `Giả định ẩn: ${a.hidden}` : '', a.steelman ? `Steelman: ${a.steelman}` : ''].filter(Boolean).join(' · ') || 'Tự phản biện Socratic trong Thinking Lab.',
          after: (a.check || '').trim() || a.stance.trim(),
          afterConf: Number(a.postConf ?? a.conf ?? 65),
          falsifier: (a.falsifier || '').trim()
        });
        STORE.save();
        this.toast('Đã gửi bản hiệu chỉnh sang Nhật ký Tư duy!');
      },

      async askLabAI(scId) {
        const sc = DATA.LAB_SCENARIOS.find(s => s.id === scId);
        const stance = (document.getElementById('lb-stance')?.value || '').trim();
        const premises = (document.getElementById('lb-prem')?.value || '').trim();
        const conf = Number(document.getElementById('lb-conf')?.value || 65);
        if (!stance || !premises) {
          this.toast('Vui lòng nhập Nhận định và Lý lẽ trước khi gửi.');
          return;
        }
        STORE.state.labAudits[scId] = Object.assign({}, STORE.state.labAudits[scId] || {}, { stance, premises, conf });
        STORE.save();

        this.labLoading = true;
        this.labStreamText = '';
        this.render();
        try {
          const out = await AI_TUTOR.reviewLab(sc, stance, premises, conf, (partial) => {
            this.labStreamText = partial;
            const el = document.getElementById('lab-stream-preview');
            if (el) {
              el.style.display = '';
              el.innerHTML = `<div class="muted" style="font-size:11.5px; margin-bottom:4px;"><strong>Đang phản hồi trực tiếp...</strong></div>${this.renderSafeMd(partial)}`;
            }
          });
          const sKey = 'lab:' + scId;
          if (!STORE.state.aiSessions) STORE.state.aiSessions = {};
          STORE.state.aiSessions[sKey] = [
            { role: 'user', text: `Lập trường (${conf}% chắc chắn): ${stance}\nLý lẽ: ${premises}`, mode: '', ts: Date.now() },
            { role: 'model', text: out.text, mode: out.mode, ts: Date.now() }
          ];
          STORE.save();
          this.labAiReply = { scId, mode: out.mode, text: out.text };
        } catch (err) {
          this.toast('Lỗi khi gọi Gia sư Socratic: ' + ((err && err.message) || 'Không xác định'));
        } finally {
          this.labStreamText = '';
          this.labLoading = false;
          if (STORE.state.view === 'lab') this.render();
        }
      },

      async sendLabFollowup(scId) {
        const text = (document.getElementById('lb-followup')?.value || '').trim();
        if (!text) { this.toast('Hãy viết phản hồi của bạn trước khi gửi.'); return; }
        const sKey = 'lab:' + scId;
        const hist = (STORE.state.aiSessions && STORE.state.aiSessions[sKey]) || [];
        this.labFollowupDraft = '';
        this.labLoading = true;
        this.labStreamText = '';
        this.render();
        try {
          const out = await AI_TUTOR.continueDialogue(false, hist, text, (partial) => {
            this.labStreamText = partial;
            const el = document.getElementById('lab-stream-preview');
            if (el) {
              el.style.display = '';
              el.innerHTML = `<div class="muted" style="font-size:11.5px; margin-bottom:4px;"><strong>Đang phản hồi trực tiếp...</strong></div>${this.renderSafeMd(partial)}`;
            }
          });
          if (!STORE.state.aiSessions) STORE.state.aiSessions = {};
          STORE.state.aiSessions[sKey] = hist.concat([
            { role: 'user', text, mode: '', ts: Date.now() },
            { role: 'model', text: out.text, mode: out.mode, ts: Date.now() }
          ]).slice(-20);
          STORE.save();
        } catch (err) {
          this.toast('Lỗi khi tiếp tục đối thoại: ' + ((err && err.message) || 'Không xác định'));
        } finally {
          this.labStreamText = '';
          this.labLoading = false;
          if (STORE.state.view === 'lab') this.render();
        }
      },

      saveCustomLabCase() {
        this.flushActiveInputs();
        const d = this.customLabDraft;
        if (!d.title.trim() || !d.claim.trim()) {
          this.toast('Vui lòng nhập tối thiểu Tiêu đề và Luận điểm chính (Claim).');
          return;
        }
        STORE.state.customLabCases.unshift(Object.assign({
          id: STORE.uid('cl'),
          date: STORE.localDateKey()
        }, JSON.parse(JSON.stringify(d))));
        STORE.save();
        this.toast('Đã lưu vào Kho Phân tích Cá nhân!');
        this.render();
      },

      clearCustomLabDraft() {
        this.customLabDraft = { title: '', claim: '', grounds: '', warrant: '', rebuttal: '', sources: '', steelman: '', falsifier: '', conf: 65 };
        this.customLabAiReply = null;
        this.render();
      },

      loadCustomCaseToDraft(cid) {
        const c = STORE.state.customLabCases.find(x => x.id === cid);
        if (!c) return;
        this.customLabDraft = {
          title: c.title || '', claim: c.claim || '', grounds: c.grounds || '',
          warrant: c.warrant || '', rebuttal: c.rebuttal || '', sources: c.sources || '',
          steelman: c.steelman || '', falsifier: c.falsifier || '', conf: Number(c.conf ?? 65)
        };
        this.toast('Đã nạp bản phân tích lên khung chỉnh sửa.');
        this.render();
      },

      cancelAiRequest() {
        if (AI_TUTOR.cancelActiveRequest()) {
          this.toast('Đang hủy yêu cầu tới API AI...');
        }
      },

      deleteCustomLabCase(cid) {
        this.flushActiveInputs();
        const idx = STORE.state.customLabCases.findIndex(x => x.id === cid);
        if (idx < 0) return;
        const removed = STORE.state.customLabCases[idx];
        STORE.state.customLabCases.splice(idx, 1);
        STORE.save();
        this.render();
        this.toast('Đã xóa phân tích cá nhân.', {
          actionLabel: 'Hoàn tác',
          onAction: () => {
            STORE.state.customLabCases.splice(Math.min(idx, STORE.state.customLabCases.length), 0, removed);
            STORE.save();
            this.render();
            this.toast('Đã khôi phục phân tích cá nhân.');
          }
        });
      },

      async askCustomLabAI() {
        this.flushActiveInputs();
        const d = this.customLabDraft;
        if (!d.title.trim() && !d.claim.trim()) {
          this.toast('Hãy nhập ít nhất Tiêu đề hoặc Luận điểm chính trước.');
          return;
        }
        this.customLabLoading = true;
        this.customStreamText = '';
        this.render();
        try {
          const out = await AI_TUTOR.reviewCustomCase(d, (partial) => {
            this.customStreamText = partial;
            const el = document.getElementById('custom-stream-preview');
            if (el) {
              el.style.display = '';
              el.innerHTML = `<div class="muted" style="font-size:11.5px; margin-bottom:4px;"><strong>Đang phản hồi trực tiếp...</strong></div>${this.renderSafeMd(partial)}`;
            }
          });
          const sKey = 'custom:active';
          if (!STORE.state.aiSessions) STORE.state.aiSessions = {};
          STORE.state.aiSessions[sKey] = [
            { role: 'user', text: `${d.title || 'Vấn đề cá nhân'} (${d.conf}%) — Claim: ${d.claim}`, mode: '', ts: Date.now() },
            { role: 'model', text: out.text, mode: out.mode, ts: Date.now() }
          ];
          STORE.save();
          this.customLabAiReply = out;
        } catch (err) {
          this.toast('Lỗi khi gọi Gia sư Socratic: ' + ((err && err.message) || 'Không xác định'));
        } finally {
          this.customStreamText = '';
          this.customLabLoading = false;
          if (STORE.state.view === 'lab') this.render();
        }
      },

      async sendCustomFollowup() {
        const text = (document.getElementById('cl-followup')?.value || '').trim();
        if (!text) { this.toast('Hãy viết phản hồi của bạn trước khi gửi.'); return; }
        const sKey = 'custom:active';
        const hist = (STORE.state.aiSessions && STORE.state.aiSessions[sKey]) || [];
        this.customFollowupDraft = '';
        this.customLabLoading = true;
        this.customStreamText = '';
        this.render();
        try {
          const out = await AI_TUTOR.continueDialogue(true, hist, text, (partial) => {
            this.customStreamText = partial;
            const el = document.getElementById('custom-stream-preview');
            if (el) {
              el.style.display = '';
              el.innerHTML = `<div class="muted" style="font-size:11.5px; margin-bottom:4px;"><strong>Đang phản hồi trực tiếp...</strong></div>${this.renderSafeMd(partial)}`;
            }
          });
          if (!STORE.state.aiSessions) STORE.state.aiSessions = {};
          STORE.state.aiSessions[sKey] = hist.concat([
            { role: 'user', text, mode: '', ts: Date.now() },
            { role: 'model', text: out.text, mode: out.mode, ts: Date.now() }
          ]).slice(-20);
          STORE.save();
        } catch (err) {
          this.toast('Lỗi khi tiếp tục đối thoại: ' + ((err && err.message) || 'Không xác định'));
        } finally {
          this.customStreamText = '';
          this.customLabLoading = false;
          if (STORE.state.view === 'lab') this.render();
        }
      },

      savePremortem() {
        this.flushActiveInputs();
        const d = this.premortemDraft;
        if (!d.title.trim() || (!d.f1.trim() && !d.f2.trim() && !d.f3.trim())) {
          this.toast('Vui lòng nhập Tên kế hoạch và ít nhất 1 nguyên nhân thất bại khả dĩ.');
          return;
        }
        STORE.state.premortems.unshift(Object.assign({
          id: STORE.uid('pm'),
          date: STORE.localDateKey()
        }, JSON.parse(JSON.stringify(d))));
        STORE.save();
        this.toast('Đã lưu Hồ sơ Tiền tử thi!');
        this.render();
      },

      clearPremortemDraft() {
        this.premortemDraft = { title: '', baseRate: '', conf: 75, f1: '', s1: 'high', m1: '', f2: '', s2: 'med', m2: '', f3: '', s3: 'med', m3: '', upside: '', maxLoss: '', killRule: '' };
        this.render();
      },

      deletePremortem(pid) {
        this.flushActiveInputs();
        const idx = STORE.state.premortems.findIndex(x => x.id === pid);
        if (idx < 0) return;
        const removed = STORE.state.premortems[idx];
        STORE.state.premortems.splice(idx, 1);
        STORE.save();
        this.render();
        this.toast('Đã xóa hồ sơ Tiền tử thi.', {
          actionLabel: 'Hoàn tác',
          onAction: () => {
            STORE.state.premortems.splice(Math.min(idx, STORE.state.premortems.length), 0, removed);
            STORE.save();
            this.render();
            this.toast('Đã khôi phục hồ sơ Tiền tử thi.');
          }
        });
      }
});
