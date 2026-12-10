'use strict';

/* =========================================================================
   UI LAB (1/3): Khung Phòng Thí nghiệm Tư duy & 30 Tình huống Đa chiều
   ========================================================================= */
Object.assign(UI, {
      getFilteredLabScenarios() {
        const hasWork = (id) => STORE.isLabAuditCompleted(STORE.state.labAudits[id]);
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

      resetLabFilters() {
        this.flushActiveInputs();
        this.labFilter = 'all';
        this.labLessonFilter = 'all';
        if (!DATA.LAB_SCENARIOS.some(s => s.id === this.labScenarioId) && DATA.LAB_SCENARIOS.length > 0) {
          this.labScenarioId = DATA.LAB_SCENARIOS[0].id;
        }
        this.render();
      },

      stepLabScenario(delta) {
        this.flushActiveInputs();
        const pool = this.getFilteredLabScenarios();
        if (!pool.length) return;
        const curIdx = Math.max(0, pool.findIndex(s => s.id === this.labScenarioId));
        this.labScenarioId = pool[(curIdx + delta + pool.length) % pool.length].id;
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
            ? 'Đang bật cho dòng Gemini 3/4 (gửi thinkingConfig.thinkingLevel).'
            : 'Chỉ gửi khi dùng Google Gemini API với dòng Gemini 3/4 (model cũ / Ollama tự động bỏ qua).';
        }
      },

      renderLabScenariosTab() {
        let sub = '';
          const allSc = DATA.LAB_SCENARIOS;
          const hasWork = (id) => STORE.isLabAuditCompleted(STORE.state.labAudits[id]);
          const doneTotal = allSc.filter(s => hasWork(s.id)).length;
          const filtered = this.getFilteredLabScenarios();
          const filterBar = `
              <div class="panel stack-sm gap-10">
                <div class="between">
                  <div class="seg" role="group" aria-label="Lọc tình huống theo trạng thái">
                    <button type="button" class="${this.labFilter === 'all' ? 'active' : ''}" aria-pressed="${this.labFilter === 'all' ? 'true' : 'false'}" data-act="setLabFilter" data-a="all">Tất cả (${allSc.length})</button>
                    <button type="button" class="${this.labFilter === 'todo' ? 'active' : ''}" aria-pressed="${this.labFilter === 'todo' ? 'true' : 'false'}" data-act="setLabFilter" data-a="todo">Chưa làm (${allSc.length - doneTotal})</button>
                    <button type="button" class="${this.labFilter === 'done' ? 'active' : ''}" aria-pressed="${this.labFilter === 'done' ? 'true' : 'false'}" data-act="setLabFilter" data-a="done">Đã làm (${doneTotal})</button>
                  </div>
                  <select class="select select-md minw-150" aria-label="Lọc tình huống theo bài học" data-chg="setLabLessonFilter">
                    <option value="all" ${this.labLessonFilter === 'all' ? 'selected' : ''}>Mọi bài học (L1–L14)</option>
                    ${DATA.LESSON_ORDER.map(lid => `<option value="${this.esc(lid)}" ${this.labLessonFilter === lid ? 'selected' : ''}>${this.esc(lid)}: ${this.esc((DATA.LESSONS[lid]?.title || '').split('—')[0].trim().slice(0, 28))}</option>`).join('')}
                  </select>
                </div>`;

          if (filtered.length === 0) {
            sub = `
              <div class="stack-md">
                ${filterBar}
                </div>
                <div class="vbar-soft stack-sm">
                  <strong>Không có tình huống nào khớp bộ lọc hiện tại.</strong>
                  <p class="muted t-135">${this.labFilter === 'done' ? 'Bạn chưa lưu lập trường cho tình huống nào thuộc bộ lọc này. Hãy chọn một tình huống chưa làm để bắt đầu tự phản biện.' : 'Thử bỏ lọc theo bài học hoặc chuyển về xem toàn bộ tình huống.'}</p>
                  <div><button type="button" class="btn btn-primary btn-sm" data-act="resetLabFilters">Xem tất cả ${allSc.length} tình huống</button></div>
                </div>
              </div>
            `;
          } else {
          const sc = filtered.find(s => s.id === this.labScenarioId) || filtered[0];
          const scPosAll = allSc.findIndex(s => s.id === sc.id) + 1;
          const saved = STORE.state.labAudits[sc.id] || { stance: '', premises: '', conf: 65, postConf: 65, hidden: '', steelman: '', falsifier: '', check: '' };
          const postConf = saved.postConf !== undefined ? saved.postConf : saved.conf;
          const delta = Number(postConf) - Number(saved.conf);
          const hasKey = AI_TUTOR.isConfigured();
          const scSessionKey = 'lab:' + sc.id;
          const scSession = (STORE.state.aiSessions && STORE.state.aiSessions[scSessionKey]) || [];

          sub = `
            <div class="stack-md">
              ${filterBar}
                <div class="row gap-8">
                  <button type="button" class="btn btn-sm" data-act="stepLabScenario" data-a="-1" aria-label="Tình huống trước">← Trước</button>
                  <select class="select select-grow" aria-label="Chọn tình huống Thinking Lab" data-chg="setLabScenarioSelect">
                    ${filtered.map(s => {
                      const num = allSc.findIndex(x => x.id === s.id) + 1;
                      return `<option value="${this.esc(s.id)}" ${s.id === sc.id ? 'selected' : ''}>${num}. [${this.esc(s.tag)}] ${this.esc(s.title)}${hasWork(s.id) ? ' ✓' : ''}</option>`;
                    }).join('')}
                  </select>
                  <button type="button" class="btn btn-sm" data-act="stepLabScenario" data-a="1" aria-label="Tình huống tiếp theo">Tiếp →</button>
                </div>
                <details class="acc">
                  <summary><span class="t-125">Xem nhanh danh sách tình huống (${filtered.length}/${allSc.length} khớp bộ lọc · Đang mở #${scPosAll})</span></summary>
                  <div class="row gap-6">
                    ${filtered.map(s => {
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
                <div class="ed-sub t-14"><strong>Câu hỏi mở:</strong> ${this.esc(sc.question)}</div>
                ${Array.isArray(sc.relatedLessons) && sc.relatedLessons.length ? `
                  <div class="row gap-6">
                    <span class="muted t-12">Bài liên quan:</span>
                    ${sc.relatedLessons.map(lid => `<button type="button" class="chip" data-act="openLesson" data-a="${UI.esc(lid)}">${lid}: ${this.esc((DATA.LESSONS[lid]?.title || '').split('—')[0].trim())}</button>`).join('')}
                  </div>
                ` : ''}
              </div>

              <div class="box stack-sm">
                <div class="between">
                  <h3 class="t-18">Lập trường &amp; Cơ sở ban đầu của bạn</h3>
                  <div class="seg" role="group" aria-label="Chế độ phản biện">
                    <button type="button" class="${this.labMode === 'offline' ? 'active' : ''}" aria-pressed="${this.labMode === 'offline' ? 'true' : 'false'}" data-act="setLabMode" data-a="offline">Tự phản biện (Offline)</button>
                    <button type="button" class="${this.labMode === 'ai' ? 'active' : ''}" aria-pressed="${this.labMode === 'ai' ? 'true' : 'false'}" data-act="setLabMode" data-a="ai">Gia sư Socratic AI</button>
                  </div>
                </div>
                <div>
                  <label class="flabel" for="lb-stance">1. Nhận định của bạn</label>
                  <input id="lb-stance" class="input" value="${this.esc(saved.stance)}" placeholder="1. Nhận định của bạn..." />
                </div>
                <div>
                  <label class="flabel" for="lb-prem">2. Bằng chứng, lý lẽ và giá trị làm nền tảng</label>
                  <textarea id="lb-prem" class="textarea" placeholder="2. Bằng chứng, lý lẽ và giá trị làm nền tảng...">${this.esc(saved.premises)}</textarea>
                </div>
                <div class="between"><label class="t-13" for="lb-conf">3. Mức độ chắc chắn ban đầu:</label><strong id="lb-conf-v" class="mono">${saved.conf}%</strong></div>
                <input id="lb-conf" type="range" min="0" max="100" step="5" value="${saved.conf}" data-in="updateLabSliders" />
              </div>

              ${this.labMode === 'offline' ? `
                <div class="vbar-soft stack-sm">
                  <h3 class="t-18">Tự phản biện Socratic 4 bước (Ngoại tuyến)</h3>
                  <details class="acc">
                    <summary><span>Xem 3 câu hỏi Socratic gợi mở cho tình huống này</span></summary>
                    <ol class="list-pad t-135">
                      ${sc.offlineQuestions.map(q => `<li class="mb-5">${this.esc(q)}</li>`).join('')}
                    </ol>
                  </details>
                  <div>
                    <label class="flabel" for="lb-hidden">Bước 1: Giả định ẩn trong lập luận của bạn</label>
                    <input id="lb-hidden" class="input" value="${this.esc(saved.hidden)}" placeholder="Giả định ngầm nào chưa được kiểm chứng?" />
                  </div>
                  <div>
                    <label class="flabel" for="lb-steel">Bước 2: Phiên bản Steelman mạnh nhất của góc nhìn khác</label>
                    <input id="lb-steel" class="input" value="${this.esc(saved.steelman)}" placeholder="Người bất đồng công tâm nhất sẽ lập luận thế nào?" />
                  </div>
                  <div>
                    <label class="flabel" for="lb-fals">Bước 3: Dữ kiện cụ thể khiến bạn đổi ý (Falsifier)</label>
                    <input id="lb-fals" class="input" value="${this.esc(saved.falsifier)}" placeholder="Ngưỡng bằng chứng nào buộc bạn cập nhật kết luận?" />
                  </div>
                  <div>
                    <label class="flabel" for="lb-check">Bước 4: Kết luận điều chỉnh sau tự phản biện</label>
                    <input id="lb-check" class="input" value="${this.esc(saved.check)}" placeholder="Sau 3 bước trên, bạn rút ra kết luận điều chỉnh gì?" />
                  </div>
                  <div class="panel stack-sm gap-6">
                    <div class="between t-13">
                      <label for="lb-post-conf">Độ chắc chắn SAU tự phản biện (Điều chỉnh: <strong id="lb-delta-v" class="mono">${delta >= 0 ? '+' + delta : delta}%</strong>):</label>
                      <strong id="lb-post-v" class="mono">${postConf}%</strong>
                    </div>
                    <input id="lb-post-conf" type="range" min="0" max="100" step="5" value="${postConf}" data-in="updateLabSliders" />
                  </div>
                  <div class="between mt-4">
                    <button type="button" class="btn btn-sm" data-act="sendLabToJournal" data-a="${UI.esc(sc.id)}">Gửi sang Nhật ký Hiệu chỉnh →</button>
                    <button type="button" class="btn btn-primary btn-sm" data-act="saveLabAudit" data-a="${UI.esc(sc.id)}">Lưu bản tự phản biện</button>
                  </div>
                  <div class="muted t-115">Ghi nhận bằng chứng năng lực khi có nội dung thực: <strong>NL2</strong> (Nhận định + Lý lẽ) · <strong>NL4</strong> (Giả định ẩn + Steelman) · <strong>NL3</strong> (Điều kiện đổi ý).</div>
                </div>
              ` : `
                <div class="vbar-accent stack-sm">
                  <div class="between">
                    <div class="row">
                      <h3 class="t-18">Gia sư Socratic AI</h3>
                      <span class="ed-meta">${hasKey ? (AI_TUTOR.getProvider() === 'openai_compat' ? 'OpenAI-Compat / Ollama' : 'Gemini API') : 'Ngoại tuyến'}</span>
                    </div>
                    <div class="row gap-6">
                      <button type="button" class="btn btn-primary btn-sm" data-act="askLabAI" data-a="${UI.esc(sc.id)}" ${this.labLoading && this.labLoadingScenarioId === sc.id ? 'disabled' : ''}>
                        ${this.labLoading && this.labLoadingScenarioId === sc.id ? 'Đang hỏi...' : scSession.length > 0 ? 'Hỏi lại lập trường mới →' : hasKey ? 'Hỏi Gia sư AI →' : 'Nhận câu hỏi ngoại tuyến →'}
                      </button>
                      ${this.labLoading && this.labLoadingScenarioId === sc.id ? `<button type="button" class="btn btn-sm" data-act="cancelAiRequest">Hủy</button>` : ''}
                    </div>
                  </div>
                  <p class="muted">Đối thoại Socratic đa lượt qua Gemini API hoặc OpenAI-compatible / Ollama cục bộ; tự chuyển ngoại tuyến khi không có kết nối.</p>
                  <div class="ed-sub t-12"><strong>Công khai tiêu chí &amp; giới hạn AI:</strong> AI phản biện dựa trên Rubric 4 trục công khai (Tiền đề/Dữ kiện, Giả định ẩn, Steelman, Phản chứng), chỉ đóng vai trò gợi ý — <strong>không</strong> dùng số lượt chat AI làm bằng chứng và <strong>không</strong> tự nâng bậc năng lực khi chưa có bài tự thực hành bạn lưu.</div>

                  <details class="acc" data-acc-id="lab-ai-config">
                    <summary><span>Cấu hình nhà cung cấp AI (Gemini / OpenAI-compatible / Ollama cục bộ)</span></summary>
                    <div class="stack-sm mt-6">
                      <p class="muted t-125">Khóa API được gửi qua HTTP header (<span class="mono">x-goog-api-key</span> hoặc <span class="mono">Authorization: Bearer</span>), không hiển thị trong HTML và không bao giờ xuất vào tệp sao lưu JSON. Với <strong>Ollama cục bộ</strong> (<span class="mono">localhost</span>), có thể để trống API Key. <button type="button" class="link-btn t-12" data-act="openBadgesModal" data-a="privacy">Minh bạch dữ liệu &amp; Bảo mật →</button></p>
                      <div class="grid-2">
                        <div>
                          <label class="flabel" for="ai-provider-input">Nhà cung cấp</label>
                          <select id="ai-provider-input" class="select" data-chg="onAiProviderChange">
                            <option value="gemini" ${AI_TUTOR.getProvider() === 'gemini' ? 'selected' : ''}>Google Gemini API</option>
                            <option value="openai_compat" ${AI_TUTOR.getProvider() === 'openai_compat' ? 'selected' : ''}>OpenAI-compatible / Ollama cục bộ</option>
                          </select>
                        </div>
                        <div>
                          <label class="flabel" for="ai-model-input">Model (chọn nhanh hoặc tự nhập)</label>
                          <input id="ai-model-input" type="text" class="input" value="${this.esc(AI_TUTOR.getModel())}" data-in="syncAiThinkingUI" placeholder="gemini-4-hydrogen, gemini-4-neon, gemini-2.5-flash hoặc llama3.1" />
                        </div>
                      </div>
                      <div class="row gap-6">
                        <span class="muted t-12">Chọn nhanh Gemini:</span>
                        ${AI_TUTOR.GEMINI_MODEL_PRESETS.map(pr => `<button type="button" class="chip" data-act="pickAiModelPreset" data-a="${UI.esc(pr.id)}">${this.esc(pr.label)}</button>`).join('')}
                      </div>
                      <div class="grid-2">
                        <div>
                          <label class="flabel" for="ai-thinking-input">Mức độ suy luận — Thinking Level (Gemini 3/4)</label>
                          <select id="ai-thinking-input" class="select" ${AI_TUTOR.getProvider() === 'gemini' && AI_TUTOR.supportsThinkingLevel(AI_TUTOR.getModel()) ? '' : 'disabled'}>
                            <option value="low" ${AI_TUTOR.getThinkingLevel() === 'low' ? 'selected' : ''}>Low — Nhanh, súc tích</option>
                            <option value="medium" ${AI_TUTOR.getThinkingLevel() === 'medium' ? 'selected' : ''}>Medium — Cân bằng (mặc định)</option>
                            <option value="high" ${AI_TUTOR.getThinkingLevel() === 'high' ? 'selected' : ''}>High — Suy luận sâu</option>
                            <option value="xhigh" ${AI_TUTOR.getThinkingLevel() === 'xhigh' ? 'selected' : ''}>Extra High — Tối đa (Gemini 4)</option>
                          </select>
                          <div id="ai-thinking-hint" class="muted t-115 mt-4">${AI_TUTOR.getProvider() === 'gemini' && AI_TUTOR.supportsThinkingLevel(AI_TUTOR.getModel()) ? 'Đang bật cho dòng Gemini 3/4 (gửi thinkingConfig.thinkingLevel).' : 'Chỉ gửi khi dùng Google Gemini API với dòng Gemini 3/4 (model cũ / Ollama tự động bỏ qua).'}</div>
                        </div>
                        <div>
                          <label class="flabel" for="ai-key-input">API Key (để trống nếu giữ khóa cũ hoặc dùng Ollama localhost)</label>
                          <input id="ai-key-input" type="password" class="input" value="" placeholder="${AI_TUTOR.getApiKey() ? 'Đã lưu khóa API (ẩn khỏi HTML — nhập khóa mới để thay)' : 'AIza... hoặc sk-...'}" autocomplete="off" />
                          ${AI_TUTOR.getApiKey() ? `<div class="muted t-115 mt-4">Trạng thái: <strong>Đã lưu khóa API</strong> (${AI_TUTOR.isSessionOnly() ? 'chỉ trong phiên tab hiện tại' : 'lưu cục bộ trên trình duyệt'}).</div>` : ''}
                        </div>
                      </div>
                      <div>
                        <label class="flabel" for="ai-endpoint-input">Endpoint (OpenAI-compatible / Ollama cục bộ)</label>
                        <input id="ai-endpoint-input" type="text" class="input" value="${this.esc(AI_TUTOR.getEndpoint())}" placeholder="http://localhost:11434/v1/chat/completions" />
                        <div class="muted t-115 mt-4">CSP chặt cho phép trực tiếp: Gemini, OpenAI, OpenRouter, Groq, Together, DeepSeek, Mistral, xAI và <span class="mono">localhost/127.0.0.1</span> (bỏ wildcard <span class="mono">https://*</span> để chặn rò rỉ dữ liệu).</div>
                        ${AI_TUTOR.getProvider() === 'openai_compat' && !AI_TUTOR.isAllowedEndpoint(AI_TUTOR.getEndpoint()) ? '<div class="err-banner mt-4">Cảnh báo: Endpoint này nằm ngoài danh sách tên miền chuẩn trong CSP tĩnh của LOGOS và sẽ gửi dữ liệu sang máy chủ bên thứ ba chưa xác minh. Hãy dùng nhà cung cấp chuẩn hoặc proxy qua localhost.</div>' : ''}
                      </div>
                      <label class="check-row t-125">
                        <input id="ai-session-only" type="checkbox" ${AI_TUTOR.isSessionOnly() ? 'checked' : ''} />
                        <span>Chỉ lưu khóa trong phiên trình duyệt hiện tại (tự xóa khi đóng tab — khuyến nghị)</span>
                      </label>
                      ${AI_TUTOR.getApiKey() ? `
                        <label class="check-row t-125">
                          <input id="ai-clear-key" type="checkbox" />
                          <span>Xóa khóa API hiện tại khi lưu (dùng cho Ollama cục bộ hoặc chuyển về Ngoại tuyến)</span>
                        </label>
                      ` : ''}
                      <div class="row">
                        <button type="button" class="btn btn-primary btn-sm" data-act="saveAiConfig">Lưu cấu hình AI</button>
                        ${hasKey ? '<button type="button" class="btn btn-sm" data-act="clearAiConfig">Xóa cấu hình AI</button>' : ''}
                      </div>
                    </div>
                  </details>

                  ${this.labLoading && this.labLoadingScenarioId === sc.id ? `
                    <div id="lab-stream-preview" class="ai-msg ai-msg-model" ${this.labStreamText ? '' : 'hidden'}>
                      <div class="muted t-115 mb-4"><strong>Đang phản hồi trực tiếp...</strong></div>
                      ${this.labStreamText ? this.renderSafeMd(this.labStreamText) : ''}
                    </div>
                  ` : ''}

                  ${scSession.length > 0 ? `
                    <div class="stack-sm mt-6">
                      <div class="between">
                        <strong class="t-14">Phiên đối thoại Socratic (${Math.ceil(scSession.length / 2)} lượt)</strong>
                        <div class="row gap-6">
                          <button type="button" class="btn btn-sm" data-act="openCritiqueByKey" data-a="lab_ai">Phản biện AI</button>
                          <button type="button" class="btn btn-sm" data-act="clearAiSession" data-a="${UI.esc(scSessionKey)}">Xóa phiên</button>
                        </div>
                      </div>
                      <div class="ai-thread">
                        ${scSession.map((m, i) => `
                          <div class="ai-msg ${m.role === 'model' ? 'ai-msg-model' : 'ai-msg-user'}">
                            <div class="muted t-115 mb-4"><strong>${m.role === 'model' ? this.esc(m.mode || 'Gia sư Socratic') : (i === 0 ? 'Lập trường ban đầu của bạn' : 'Phản hồi tiếp của bạn')}</strong></div>
                            ${m.role === 'model' ? this.renderSafeMd(m.text) : `<div class="prose pre-line t-135">${this.esc(m.text)}</div>`}
                          </div>
                        `).join('')}
                      </div>
                      <div class="ed-sub">
                        <label class="flabel" for="lb-followup">Phản hồi lượt tiếp theo</label>
                        <textarea id="lb-followup" class="textarea textarea-sm2" placeholder="Lý lẽ bổ sung, phản ví dụ hoặc câu hỏi ngược lại...">${this.esc(this.labFollowupDraft)}</textarea>
                        <div class="between">
                          <span class="muted t-12">Phản hồi AI chỉ mang tính gợi mở.</span>
                          <button type="button" class="btn btn-primary btn-sm" data-act="sendLabFollowup" data-a="${UI.esc(sc.id)}" ${this.labLoading ? 'disabled' : ''}>Gửi tiếp →</button>
                        </div>
                      </div>
                      <div class="panel stack-sm gap-6">
                        <div class="between t-13">
                          <label for="lb-post-conf">Hiệu chỉnh độ chắc chắn sau đối thoại (Điều chỉnh: <strong id="lb-delta-v" class="mono">${delta >= 0 ? '+' + delta : delta}%</strong>):</label>
                          <strong id="lb-post-v" class="mono">${postConf}%</strong>
                        </div>
                        <input id="lb-post-conf" type="range" min="0" max="100" step="5" value="${postConf}" data-in="updateLabSliders" />
                        <div class="between mt-4">
                          <button type="button" class="btn btn-sm" data-act="sendLabToJournal" data-a="${UI.esc(sc.id)}">Gửi sang Nhật ký Hiệu chỉnh →</button>
                          <button type="button" class="btn btn-sm" data-act="saveLabAudit" data-a="${UI.esc(sc.id)}">Lưu mức chắc chắn</button>
                        </div>
                      </div>
                    </div>
                  ` : ''}
                </div>
              `}

              ${Array.isArray(sc.perspectives) && sc.perspectives.length ? `
                <details class="acc">
                  <summary><span>Đối chiếu 3 góc nhìn cạnh tranh (mở sau khi viết nhận định)</span></summary>
                  <div class="ed-list mt-6">
                    ${sc.perspectives.map(pr => `
                      <div class="ed-row gap-4">
                        <strong class="t-135">${this.esc(pr.title)}</strong>
                        <p class="prose t-135">${this.renderSafeInlineMd(pr.text)}</p>
                      </div>
                    `).join('')}
                  </div>
                </details>
              ` : ''}
            </div>
          `;
          }
        return sub;
      },

      viewLab() {
        let sub = '';
        if (this.labTab === 'scenarios') sub = this.renderLabScenariosTab();
        else if (this.labTab === 'custom') sub = this.renderLabCustomTab();
        else if (this.labTab === 'bayes') sub = this.renderLabBayesTab();
        else if (this.labTab === 'premortem') sub = this.renderLabPremortemTab();
        else sub = this.renderCalibrationLab();

        const activeLabTab = ['scenarios', 'custom', 'bayes', 'premortem', 'calibration'].includes(this.labTab) ? this.labTab : 'scenarios';
        return `
          <div class="stack">
            <header>
              <div class="kicker">Ứng dụng thực tế · Không áp đặt đáp án</div>
              <h1 class="page-title">Phòng Thí nghiệm Tư duy</h1>
              <p class="prose mt-6">Thực hành tình huống đa chiều, mổ xẻ vấn đề cá nhân (Toulmin SVG), mô phỏng Bayes, Tiền tử thi và luyện Hiệu chỉnh Định lượng (Brier Score).</p>
            </header>

            <div class="tab-bar" role="tablist" aria-label="Phân mục Phòng Thí nghiệm Tư duy">
              <button type="button" id="lab-tab-scenarios" role="tab" tabindex="${activeLabTab === 'scenarios' ? '0' : '-1'}" aria-controls="lab-panel" aria-selected="${activeLabTab === 'scenarios' ? 'true' : 'false'}" class="tab-btn ${activeLabTab === 'scenarios' ? 'active' : ''}" data-act="setLabTab" data-a="scenarios">A. Tình huống (${DATA.LAB_SCENARIOS.length})</button>
              <button type="button" id="lab-tab-custom" role="tab" tabindex="${activeLabTab === 'custom' ? '0' : '-1'}" aria-controls="lab-panel" aria-selected="${activeLabTab === 'custom' ? 'true' : 'false'}" class="tab-btn ${activeLabTab === 'custom' ? 'active' : ''}" data-act="setLabTab" data-a="custom">B. Vấn đề Cá nhân</button>
              <button type="button" id="lab-tab-bayes" role="tab" tabindex="${activeLabTab === 'bayes' ? '0' : '-1'}" aria-controls="lab-panel" aria-selected="${activeLabTab === 'bayes' ? 'true' : 'false'}" class="tab-btn ${activeLabTab === 'bayes' ? 'active' : ''}" data-act="setLabTab" data-a="bayes">C. Mô phỏng Bayes</button>
              <button type="button" id="lab-tab-premortem" role="tab" tabindex="${activeLabTab === 'premortem' ? '0' : '-1'}" aria-controls="lab-panel" aria-selected="${activeLabTab === 'premortem' ? 'true' : 'false'}" class="tab-btn ${activeLabTab === 'premortem' ? 'active' : ''}" data-act="setLabTab" data-a="premortem">D. Tiền tử thi</button>
              <button type="button" id="lab-tab-calibration" role="tab" tabindex="${activeLabTab === 'calibration' ? '0' : '-1'}" aria-controls="lab-panel" aria-selected="${activeLabTab === 'calibration' ? 'true' : 'false'}" class="tab-btn ${activeLabTab === 'calibration' ? 'active' : ''}" data-act="setLabTab" data-a="calibration">E. Hiệu chỉnh (Brier)</button>
            </div>
            <div id="lab-panel" role="tabpanel" aria-labelledby="lab-tab-${this.esc(activeLabTab)}">
              ${sub}
            </div>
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

      saveLabAudit(scId) {
        const g = id => document.getElementById(id)?.value || '';
        const prev = STORE.state.labAudits[scId] || {};
        const initC = Number(g('lb-conf') || 65);
        const postC = document.getElementById('lb-post-conf') ? Number(g('lb-post-conf')) : (prev.postConf ?? initC);
        STORE.state.labAudits[scId] = Object.assign({}, prev, {
          stance: g('lb-stance'), premises: g('lb-prem'), conf: initC, postConf: postC,
          hidden: document.getElementById('lb-hidden') ? g('lb-hidden') : (prev.hidden || ''),
          steelman: document.getElementById('lb-steel') ? g('lb-steel') : (prev.steelman || ''),
          falsifier: document.getElementById('lb-fals') ? g('lb-fals') : (prev.falsifier || ''),
          check: document.getElementById('lb-check') ? g('lb-check') : (prev.check || ''),
          updatedAt: Date.now()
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
          originKey: `lab:${scId}`,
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
      }
});
