'use strict';

/* =========================================================================
   UI LAB (3/3): Vấn đề Cá nhân (Toulmin SVG) & Gia sư Đối thoại AI
   ========================================================================= */
Object.assign(UI, {
      renderLabCustomTab() {
        let sub = '';
          const d = this.customLabDraft;
          const hasKey = AI_TUTOR.isConfigured();
          const customSessionKey = this.getCustomSessionKey();
          const customSession = (STORE.state.aiSessions && STORE.state.aiSessions[customSessionKey]) || [];
          sub = `
            <div class="stack-md">
              <p class="muted t-135">Giải phẫu một bài viết gây tranh cãi, lời khuyên hay quyết định khó theo khung Toulmin + Đọc ngang (SIFT) + Steelman.</p>

              <div class="box stack-sm">
                <div>
                  <label class="flabel" for="cl-title">Tiêu đề / Vấn đề bạn đang mổ xẻ</label>
                  <input id="cl-title" class="input" value="${this.esc(d.title)}" placeholder="Ví dụ: Có nên bỏ việc chuyển sang nghề mới / Bài báo tuyên bố X gây Y..." />
                </div>
                <div class="grid-2">
                  <div>
                    <label class="flabel" for="cl-claim">1. Luận điểm chính (Claim)</label>
                    <textarea id="cl-claim" class="textarea" placeholder="Kết luận hoặc khuyến nghị cốt lõi là gì?">${this.esc(d.claim)}</textarea>
                  </div>
                  <div>
                    <label class="flabel" for="cl-grounds">2. Dữ kiện &amp; Bằng chứng (Grounds)</label>
                    <textarea id="cl-grounds" class="textarea" placeholder="Có những số liệu, quan sát hoặc trải nghiệm cụ thể nào?">${this.esc(d.grounds)}</textarea>
                  </div>
                  <div>
                    <label class="flabel" for="cl-warrant">3. Cầu nối &amp; Giả định ẩn (Warrant)</label>
                    <textarea id="cl-warrant" class="textarea" placeholder="Nguyên tắc ngầm nào nối từ Dữ kiện sang Kết luận?">${this.esc(d.warrant)}</textarea>
                  </div>
                  <div>
                    <label class="flabel" for="cl-rebuttal">4. Điều kiện ngoại lệ (Rebuttal)</label>
                    <textarea id="cl-rebuttal" class="textarea" placeholder="Trong hoàn cảnh nào kết luận này sẽ không còn đúng?">${this.esc(d.rebuttal)}</textarea>
                  </div>
                </div>
                <div class="grid-2">
                  <div>
                    <label class="flabel" for="cl-sources">5. Kiểm chứng Đọc ngang (SIFT — 2 nguồn độc lập)</label>
                    <textarea id="cl-sources" class="textarea" placeholder="Nguồn gốc ban đầu ở đâu? Nguồn độc lập khác nói gì?">${this.esc(d.sources)}</textarea>
                  </div>
                  <div>
                    <label class="flabel" for="cl-steelman">6. Lập luận đối lập mạnh nhất (Steelman)</label>
                    <textarea id="cl-steelman" class="textarea" placeholder="Người bất đồng công tâm và hiểu biết nhất sẽ phản bác thế nào?">${this.esc(d.steelman)}</textarea>
                  </div>
                </div>
                <div>
                  <label class="flabel" for="cl-falsifier">7. Điều kiện khiến bạn đổi ý (Falsifier)</label>
                  <input id="cl-falsifier" class="input" value="${this.esc(d.falsifier)}" placeholder="Bằng chứng cụ thể nào xuất hiện sẽ buộc bạn cập nhật quan điểm?" />
                </div>
                <div class="between"><label class="t-13" for="cl-conf">8. Mức độ chắc chắn sau khi mổ xẻ:</label><strong id="cl-conf-v" class="mono">${d.conf}%</strong></div>
                <input id="cl-conf" type="range" min="0" max="100" step="5" value="${d.conf}" data-in="syncSliderLabel" data-a="cl-conf-v" />

                ${this.renderToulminSVG(d)}

                <div class="between mt-6">
                  <div class="row">
                    <button type="button" class="btn btn-sm" data-act="askCustomLabAI" ${this.customLabLoading ? 'disabled' : ''}>${this.customLabLoading ? 'Đang hỏi...' : hasKey ? 'Hỏi Gia sư AI →' : 'Soi ngoại tuyến →'}</button>
                    ${this.customLabLoading ? `<button type="button" class="btn btn-sm" data-act="cancelAiRequest">Hủy</button>` : ''}
                    <button type="button" class="btn btn-sm" data-act="clearCustomLabDraft">Làm mới</button>
                  </div>
                  <button type="button" class="btn btn-primary btn-sm" data-act="saveCustomLabCase">Lưu phân tích ✓</button>
                </div>
                <div class="muted t-115">Lưu phân tích cá nhân đầy đủ đóng góp bằng chứng cho <strong>NL1</strong> (Claim–Grounds–Warrant), <strong>NL3</strong> (Falsifier), <strong>NL4</strong> (Giả định ẩn) và <strong>NL5</strong> (Vận dụng tình huống mới — Transfer). Phản hồi AI chỉ là gợi ý tham khảo.</div>
              </div>

              ${this.customLabLoading ? `
                <div id="custom-stream-preview" class="ai-msg ai-msg-model" ${this.customStreamText ? '' : 'hidden'}>
                  <div class="muted t-115 mb-4"><strong>Đang phản hồi trực tiếp...</strong></div>
                  ${this.customStreamText ? this.renderSafeMd(this.customStreamText) : ''}
                </div>
              ` : ''}

              ${customSession.length > 0 ? `
                <div class="vbar-accent stack-sm">
                  <div class="between">
                    <strong>Phiên soi Toulmin &amp; SIFT (${Math.ceil(customSession.length / 2)} lượt)</strong>
                    <div class="row gap-6">
                      <button type="button" class="btn btn-sm" data-act="openCritiqueByKey" data-a="lab_ai">Phản biện AI</button>
                      <button type="button" class="btn btn-sm" data-act="clearAiSession" data-a="${UI.esc(customSessionKey)}">Xóa phiên</button>
                    </div>
                  </div>
                  <div class="ai-thread">
                    ${customSession.map((m, i) => `
                      <div class="ai-msg ${m.role === 'model' ? 'ai-msg-model' : 'ai-msg-user'}">
                        <div class="muted t-115 mb-4"><strong>${m.role === 'model' ? this.esc(m.mode || 'Gia sư Socratic') : (i === 0 ? 'Bản mổ xẻ Toulmin/SIFT của bạn' : 'Phản hồi tiếp của bạn')}</strong></div>
                        ${m.role === 'model' ? this.renderSafeMd(m.text) : `<div class="prose pre-line t-135">${this.esc(m.text)}</div>`}
                      </div>
                    `).join('')}
                  </div>
                  <div class="ed-sub">
                    <label class="flabel" for="cl-followup">Phản hồi lượt tiếp theo</label>
                    <textarea id="cl-followup" class="textarea textarea-sm" placeholder="Trả lời câu hỏi gợi mở hoặc chất vấn lại giả định của AI...">${this.esc(this.customFollowupDraft)}</textarea>
                    <div class="ta-right">
                      <button type="button" class="btn btn-primary btn-sm" data-act="sendCustomFollowup" ${this.customLabLoading ? 'disabled' : ''}>Gửi tiếp →</button>
                    </div>
                  </div>
                </div>
              ` : ''}

              <div class="stack-sm">
                <h3 class="t-17">Kho Phân tích Cá nhân đã lưu (${STORE.state.customLabCases.length})</h3>
                ${STORE.state.customLabCases.length === 0
                  ? '<p class="muted">Chưa có bài phân tích cá nhân nào được lưu.</p>'
                  : STORE.state.customLabCases.map(c => `
                    <details class="acc">
                      <summary>
                        <span>${this.esc(c.title)} <span class="mono muted fw-400 t-115">(${this.esc(c.date)} · ${this.esc(c.conf)}%)</span></span>
                      </summary>
                      <div class="stack-sm t-135 c-ink2">
                        <div><strong>Claim:</strong> ${this.esc(c.claim)}</div>
                        ${c.grounds ? `<div><strong>Grounds:</strong> ${this.esc(c.grounds)}</div>` : ''}
                        ${c.warrant ? `<div><strong>Warrant ẩn:</strong> ${this.esc(c.warrant)}</div>` : ''}
                        ${c.rebuttal ? `<div><strong>Ngoại lệ:</strong> ${this.esc(c.rebuttal)}</div>` : ''}
                        ${c.sources ? `<div><strong>Đọc ngang (SIFT):</strong> ${this.esc(c.sources)}</div>` : ''}
                        ${c.steelman ? `<div><strong>Steelman đối lập:</strong> ${this.esc(c.steelman)}</div>` : ''}
                        ${c.falsifier ? `<div><strong>Điều kiện đổi ý:</strong> ${this.esc(c.falsifier)}</div>` : ''}
                        <div class="between pt-4">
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
        return sub;
      },

      getCustomSessionKey() {
        return this.customLabActiveId ? `custom:${this.customLabActiveId}` : 'custom:active';
      },

      renderToulminSVG(d) {
        const snip = (txt, fallback, maxLen = 25) => {
          const s = String(txt || '').trim();
          if (!s) return { ok: false, text: fallback, full: fallback };
          return { ok: true, text: s.length > maxLen ? s.slice(0, maxLen - 1) + '…' : s, full: s };
        };
        const g = snip(d.grounds, '(Chưa nhập dữ kiện)', 25);
        const w = snip(d.warrant, '(Chưa chỉ ra giả định ẩn)', 27);
        const c = snip(d.claim, '(Chưa nhập luận điểm)', 25);
        const r = snip(d.rebuttal, '(Chưa nêu ngoại lệ)', 25);
        const f = snip(d.falsifier, '(Chưa có điều kiện đổi ý)', 25);
        const filled = [g.ok, w.ok, c.ok, r.ok, f.ok].filter(Boolean).length;
        return `
          <div class="toulmin-wrap mt-4">
            <div class="between t-12">
              <strong>Sơ đồ Cấu trúc Lập luận Toulmin (SVG)</strong>
              <span class="mono muted">${filled}/5 mắt xích đã điền</span>
            </div>
            <svg class="toulmin-svg" viewBox="0 0 640 210" role="img" aria-label="Sơ đồ cấu trúc lập luận Toulmin gồm Dữ kiện, Cầu nối ngầm, Luận điểm, Ngoại lệ và Điều kiện đổi ý">
              <defs>
                <marker id="tm-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 1 2 L 8 5 L 1 8 z" fill="var(--muted)" />
                </marker>
              </defs>
              <line x1="196" y1="44" x2="438" y2="44" class="tm-arrow" marker-end="url(#tm-arr)" />
              <line x1="320" y1="114" x2="320" y2="50" class="tm-arrow" marker-end="url(#tm-arr)" />
              <line x1="538" y1="114" x2="538" y2="82" class="tm-arrow" marker-end="url(#tm-arr)" />

              <g>
                <title>Dữ kiện (Grounds): ${this.esc(g.full)}</title>
                <rect x="8" y="12" width="188" height="66" rx="6" class="${g.ok ? 'tm-box-ok' : 'tm-box-empty'}" />
                <text x="18" y="31" class="tm-title">1. Dữ kiện (Grounds)</text>
                <text x="18" y="53" class="${g.ok ? 'tm-body' : 'tm-muted'}">${this.esc(g.text)}</text>
              </g>

              <g>
                <title>Kết luận (Claim · ${this.esc(d.conf)}%): ${this.esc(c.full)}</title>
                <rect x="444" y="12" width="188" height="66" rx="6" class="${c.ok ? 'tm-box-ok' : 'tm-box-empty'}" />
                <text x="454" y="31" class="tm-title">Kết luận (Claim · ${this.esc(d.conf)}%)</text>
                <text x="454" y="53" class="${c.ok ? 'tm-body' : 'tm-muted'}">${this.esc(c.text)}</text>
              </g>

              <g>
                <title>Cầu nối ẩn (Warrant): ${this.esc(w.full)}</title>
                <rect x="220" y="116" width="200" height="66" rx="6" class="${w.ok ? 'tm-box-ok' : 'tm-box-empty'}" />
                <text x="230" y="135" class="tm-title">Cầu nối ẩn (Warrant)</text>
                <text x="230" y="157" class="${w.ok ? 'tm-body' : 'tm-muted'}">${this.esc(w.text)}</text>
              </g>

              <g>
                <title>Ngoại lệ (Rebuttal): ${this.esc(r.full)}</title>
                <rect x="444" y="116" width="188" height="66" rx="6" class="${r.ok ? 'tm-box-ok' : 'tm-box-empty'}" />
                <text x="454" y="135" class="tm-title">Ngoại lệ (Rebuttal)</text>
                <text x="454" y="157" class="${r.ok ? 'tm-body' : 'tm-muted'}">${this.esc(r.text)}</text>
              </g>

              <g>
                <title>Điều kiện đổi ý (Falsifier): ${this.esc(f.full)}</title>
                <rect x="8" y="116" width="188" height="66" rx="6" class="${f.ok ? 'tm-box-ok' : 'tm-box-empty'}" />
                <text x="18" y="135" class="tm-title">Đổi ý (Falsifier)</text>
                <text x="18" y="157" class="${f.ok ? 'tm-body' : 'tm-muted'}">${this.esc(f.text)}</text>
              </g>
            </svg>
            <div class="muted t-115">Khung nét liền = đã điền · Khung nét đứt = mắt xích còn trống (rê chuột lên từng ô để xem nguyên văn). Bấm <em>Lưu phân tích</em> để cập nhật sơ đồ.</div>
          </div>
        `;
      },

      saveAiConfig() {
        this.flushActiveInputs();
        const prevProvider = AI_TUTOR.getProvider();
        const prevEp = AI_TUTOR.getEndpoint();
        const p = document.getElementById('ai-provider-input')?.value || 'gemini';
        const ep = document.getElementById('ai-endpoint-input')?.value || AI_TUTOR.DEFAULT_OPENAI_ENDPOINT;
        const getHost = (u) => { try { return new URL(String(u || '').trim()).host.toLowerCase(); } catch (e) { return ''; } };
        const sameTarget = p === prevProvider && (p !== 'openai_compat' || getHost(ep) === getHost(prevEp));
        const clearKey = !!document.getElementById('ai-clear-key')?.checked;
        const rawKey = (document.getElementById('ai-key-input')?.value || '').trim();
        const k = clearKey ? '' : (rawKey || (sameTarget ? AI_TUTOR.getApiKey() : ''));
        const m = document.getElementById('ai-model-input')?.value || AI_TUTOR.DEFAULT_MODEL;
        const tl = document.getElementById('ai-thinking-input')?.value || AI_TUTOR.DEFAULT_THINKING_LEVEL;
        const sessionOnly = !!document.getElementById('ai-session-only')?.checked;
        if (AI_TUTOR.saveConfig(k, m, sessionOnly, p, ep, tl)) {
          const outsideCsp = p === 'openai_compat' && !AI_TUTOR.isAllowedEndpoint(ep);
          const msg = outsideCsp
            ? 'Đã lưu cấu hình — lưu ý Endpoint này nằm ngoài danh sách CSP tĩnh (nên dùng nhà cung cấp chuẩn hoặc localhost).'
            : p === 'openai_compat' && !k.trim() && AI_TUTOR.isLocalEndpoint(ep)
              ? 'Đã lưu cấu hình Ollama cục bộ (không gửi khóa API).'
              : k.trim()
                ? (sessionOnly ? 'Đã lưu cấu hình AI cho phiên hiện tại.' : 'Đã lưu cấu hình AI cục bộ trên trình duyệt.')
                : (!sameTarget ? 'Đã đổi nhà cung cấp/máy chủ đích và tự xóa khóa cũ để chống rò rỉ. Nhập khóa mới nếu cần.' : 'Đã xóa khóa API và chuyển sang chế độ Ngoại tuyến.');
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

      async askLabAI(scId) {
        const sc = DATA.LAB_SCENARIOS.find(s => s.id === scId);
        const stance = (document.getElementById('lb-stance')?.value || '').trim();
        const premises = (document.getElementById('lb-prem')?.value || '').trim();
        const conf = Number(document.getElementById('lb-conf')?.value || 65);
        if (!stance || !premises) {
          this.toast('Vui lòng nhập Nhận định và Lý lẽ trước khi gửi.');
          return;
        }
        STORE.state.labAudits[scId] = Object.assign({}, STORE.state.labAudits[scId] || {}, { stance, premises, conf, updatedAt: Date.now() });
        STORE.save();

        const reqToken = ++this._labReqToken;
        this.labLoading = true;
        this.labLoadingScenarioId = scId;
        this.labStreamText = '';
        this.render();
        try {
          const out = await AI_TUTOR.reviewLab(sc, stance, premises, conf, (partial) => {
            if (this._labReqToken !== reqToken) return;
            this.labStreamText = partial;
            if (this.labScenarioId !== scId) return;
            const el = document.getElementById('lab-stream-preview');
            if (el) {
              el.hidden = false;
              el.innerHTML = `<div class="muted t-115 mb-4"><strong>Đang phản hồi trực tiếp...</strong></div>${this.renderSafeMd(partial)}`;
            }
          });
          if (this._labReqToken !== reqToken || out.reason === 'ABORTED') return;
          const sKey = 'lab:' + scId;
          if (!STORE.state.aiSessions) STORE.state.aiSessions = {};
          STORE.state.aiSessions[sKey] = [
            { role: 'user', text: `Lập trường (${conf}% chắc chắn): ${stance}\nLý lẽ: ${premises}`, mode: '', ts: Date.now() },
            { role: 'model', text: out.text, mode: out.mode, ts: Date.now(), offline: !!out.offline }
          ];
          STORE.save();
        } catch (err) {
          if (this._labReqToken === reqToken) {
            this.toast('Lỗi khi gọi Gia sư Socratic: ' + ((err && err.message) || 'Không xác định'));
          }
        } finally {
          if (this._labReqToken === reqToken) {
            this.labStreamText = '';
            this.labLoading = false;
            this.labLoadingScenarioId = null;
            if (STORE.state.view === 'lab') this.render();
          }
        }
      },

      async sendLabFollowup(scId) {
        const text = (document.getElementById('lb-followup')?.value || '').trim();
        if (!text) { this.toast('Hãy viết phản hồi của bạn trước khi gửi.'); return; }
        const sKey = 'lab:' + scId;
        const hist = (STORE.state.aiSessions && STORE.state.aiSessions[sKey]) || [];
        const reqToken = ++this._labReqToken;
        this.labFollowupDraft = '';
        this.labLoading = true;
        this.labLoadingScenarioId = scId;
        this.labStreamText = '';
        this.render();
        try {
          const out = await AI_TUTOR.continueDialogue(false, hist, text, (partial) => {
            if (this._labReqToken !== reqToken) return;
            this.labStreamText = partial;
            if (this.labScenarioId !== scId) return;
            const el = document.getElementById('lab-stream-preview');
            if (el) {
              el.hidden = false;
              el.innerHTML = `<div class="muted t-115 mb-4"><strong>Đang phản hồi trực tiếp...</strong></div>${this.renderSafeMd(partial)}`;
            }
          });
          if (this._labReqToken !== reqToken || out.reason === 'ABORTED') {
            if (!this.labFollowupDraft) this.labFollowupDraft = text;
            return;
          }
          if (!STORE.state.aiSessions) STORE.state.aiSessions = {};
          STORE.state.aiSessions[sKey] = hist.concat([
            { role: 'user', text, mode: '', ts: Date.now() },
            { role: 'model', text: out.text, mode: out.mode, ts: Date.now(), offline: !!out.offline }
          ]).slice(-AI_TUTOR.maxSessionMessages());
          STORE.save();
        } catch (err) {
          if (this._labReqToken === reqToken) {
            if (!this.labFollowupDraft) this.labFollowupDraft = text;
            this.toast('Lỗi khi tiếp tục đối thoại: ' + ((err && err.message) || 'Không xác định'));
          }
        } finally {
          if (this._labReqToken === reqToken) {
            this.labStreamText = '';
            this.labLoading = false;
            this.labLoadingScenarioId = null;
            if (STORE.state.view === 'lab') this.render();
          }
        }
      },

      saveCustomLabCase() {
        if (typeof this.blockIfRestorePending === 'function' && this.blockIfRestorePending()) return;
        this.flushActiveInputs();
        const d = this.customLabDraft;
        if (!d.title.trim() || !d.claim.trim()) {
          this.toast('Vui lòng nhập tối thiểu Tiêu đề và Luận điểm chính (Claim).');
          return;
        }
        const newId = STORE.uid('cl');
        STORE.state.customLabCases.unshift(Object.assign({
          id: newId,
          date: STORE.localDateKey()
        }, JSON.parse(JSON.stringify(d))));
        this.customLabActiveId = newId;
        STORE.save();
        this.toast('Đã lưu vào Kho Phân tích Cá nhân!');
        this.render();
      },

      clearCustomLabDraft() {
        this.customLabActiveId = '';
        this.customLabDraft = { title: '', claim: '', grounds: '', warrant: '', rebuttal: '', sources: '', steelman: '', falsifier: '', conf: 65 };
        this.render();
      },

      loadCustomCaseToDraft(cid) {
        const c = STORE.state.customLabCases.find(x => x.id === cid);
        if (!c) return;
        this.customLabActiveId = cid;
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
          this.toast('Đã hủy yêu cầu tới API AI (giữ nguyên phiên đối thoại hiện tại).');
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
        const reqToken = ++this._customReqToken;
        this.customLabLoading = true;
        this.customStreamText = '';
        this.render();
        try {
          const out = await AI_TUTOR.reviewCustomCase(d, (partial) => {
            if (this._customReqToken !== reqToken) return;
            this.customStreamText = partial;
            const el = document.getElementById('custom-stream-preview');
            if (el) {
              el.hidden = false;
              el.innerHTML = `<div class="muted t-115 mb-4"><strong>Đang phản hồi trực tiếp...</strong></div>${this.renderSafeMd(partial)}`;
            }
          });
          if (this._customReqToken !== reqToken || out.reason === 'ABORTED') return;
          const sKey = this.getCustomSessionKey();
          if (!STORE.state.aiSessions) STORE.state.aiSessions = {};
          STORE.state.aiSessions[sKey] = [
            { role: 'user', text: `${d.title || 'Vấn đề cá nhân'} (${d.conf}%) — Claim: ${d.claim}`, mode: '', ts: Date.now() },
            { role: 'model', text: out.text, mode: out.mode, ts: Date.now(), offline: !!out.offline }
          ];
          STORE.save();
        } catch (err) {
          if (this._customReqToken === reqToken) {
            this.toast('Lỗi khi gọi Gia sư Socratic: ' + ((err && err.message) || 'Không xác định'));
          }
        } finally {
          if (this._customReqToken === reqToken) {
            this.customStreamText = '';
            this.customLabLoading = false;
            if (STORE.state.view === 'lab') this.render();
          }
        }
      },

      async sendCustomFollowup() {
        const text = (document.getElementById('cl-followup')?.value || '').trim();
        if (!text) { this.toast('Hãy viết phản hồi của bạn trước khi gửi.'); return; }
        const sKey = this.getCustomSessionKey();
        const hist = (STORE.state.aiSessions && STORE.state.aiSessions[sKey]) || [];
        const reqToken = ++this._customReqToken;
        this.customFollowupDraft = '';
        this.customLabLoading = true;
        this.customStreamText = '';
        this.render();
        try {
          const out = await AI_TUTOR.continueDialogue(true, hist, text, (partial) => {
            if (this._customReqToken !== reqToken) return;
            this.customStreamText = partial;
            const el = document.getElementById('custom-stream-preview');
            if (el) {
              el.hidden = false;
              el.innerHTML = `<div class="muted t-115 mb-4"><strong>Đang phản hồi trực tiếp...</strong></div>${this.renderSafeMd(partial)}`;
            }
          });
          if (this._customReqToken !== reqToken || out.reason === 'ABORTED') {
            if (!this.customFollowupDraft) this.customFollowupDraft = text;
            return;
          }
          if (!STORE.state.aiSessions) STORE.state.aiSessions = {};
          STORE.state.aiSessions[sKey] = hist.concat([
            { role: 'user', text, mode: '', ts: Date.now() },
            { role: 'model', text: out.text, mode: out.mode, ts: Date.now(), offline: !!out.offline }
          ]).slice(-AI_TUTOR.maxSessionMessages());
          STORE.save();
        } catch (err) {
          if (this._customReqToken === reqToken) {
            if (!this.customFollowupDraft) this.customFollowupDraft = text;
            this.toast('Lỗi khi tiếp tục đối thoại: ' + ((err && err.message) || 'Không xác định'));
          }
        } finally {
          if (this._customReqToken === reqToken) {
            this.customStreamText = '';
            this.customLabLoading = false;
            if (STORE.state.view === 'lab') this.render();
          }
        }
      }
});
