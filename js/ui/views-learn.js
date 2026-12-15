'use strict';

/* =========================================================================
   UI LEARN (2/2): Lộ trình 14 Phân hệ & Bài học Chuyên sâu (5 Tab, Rubric)
   ========================================================================= */
Object.assign(UI, {
      /* =======================================================================
         VIEW 2: LỘ TRÌNH 14 PHÂN HỆ & TRÌNH ĐỌC SOCRATIC
         ======================================================================= */
      viewPath() {
        const total = DATA.LESSON_ORDER.length;
        const doneCount = DATA.LESSON_ORDER.filter(id => STORE.state.completed.includes(id)).length;
        const inProgressCount = DATA.LESSON_ORDER.filter(id => {
          if (STORE.state.completed.includes(id)) return false;
          const inp = STORE.state.lessonInputs && STORE.state.lessonInputs[id];
          return !!(inp && (String(inp.initText || '').trim() || String(inp.postText || '').trim() || String(inp.note || '').trim()));
        }).length;
        const pct = Math.round((doneCount / total) * 100);
        const dueCards = STORE.dueRecallCount();

        return `
          <div class="stack">
            <header class="stack-sm">
              <div>
                <div class="kicker">Chương trình ${DATA.MODULES.length} phân hệ</div>
                <h1 class="page-title">Lộ trình học tập</h1>
              </div>
              <p class="prose">Mỗi bài học theo cấu trúc 5 bước Socratic: khởi đầu từ vấn đề gốc, giải thích 3 tầng độ sâu, ranh giới dễ nhầm, nguồn học thuật và bài tập vận dụng.</p>
              <div class="stack-sm gap-6 pt-4">
                <div class="between t-13">
                  <span class="muted">Tiến độ học tập (không đồng nhất với năng lực)</span>
                  <strong class="mono">${doneCount}/${total} xong · ${inProgressCount} đang học · ${dueCards} thẻ cần ôn</strong>
                </div>
                <progress class="prog-bar" value="${pct}" max="100" aria-label="Tiến độ hoàn thành ${pct}%"></progress>
              </div>
            </header>

            <details class="acc">
              <summary><span>Hồ sơ 3 Tầng: Hoạt động, Tiến độ &amp; 6 Năng lực được chứng minh (Rubric 0–3)</span></summary>
              <div class="mt-8">${this.renderCompetencyPanel(false)}</div>
            </details>

            ${[
              { title: 'Chặng I · Nền tảng Logic & Nhận thức', ids: ['M1', 'M2', 'M3', 'M4'] },
              { title: 'Chặng II · Nhận thức luận, Khoa học & Lập luận', ids: ['M5', 'M6', 'M7', 'M8'] },
              { title: 'Chặng III · Đạo đức Trí tuệ, Xác suất & Tổng hợp', ids: ['M9', 'M10', 'M11'] },
              { title: 'Chặng IV · Mở rộng: Thực nghiệm, Dữ liệu & Tranh luận', ids: ['M12', 'M13', 'M14'] }
            ].map(phase => {
              const mods = DATA.MODULES.filter(m => phase.ids.includes(m.id));
              if (!mods.length) return '';
              const phaseDone = mods.filter(m => m.target && m.target.type === 'lesson' && STORE.state.completed.includes(m.target.id)).length;
              return `
                <section class="phase-group">
                  <div class="phase-head">
                    <h2 class="phase-title">${this.esc(phase.title)}</h2>
                    <span class="phase-meta">${phaseDone}/${mods.length} bài</span>
                  </div>
                  <div class="ed-list">
                    ${mods.map(m => {
                      const lessonId = m.target && m.target.type === 'lesson' ? m.target.id : null;
                      const isDone = lessonId && STORE.state.completed.includes(lessonId);
                      const lessonObj = hasOwnKey(DATA.LESSONS, lessonId) ? DATA.LESSONS[lessonId] : null;
                      return `
                        <div class="ed-row ${isDone ? 'is-done' : ''}">
                          <div class="between ai-start gap-12">
                            <div class="flex-1 minw-220">
                              <div class="row gap-8 mb-3">
                                <span class="ed-meta">${this.esc(m.id)}${lessonId ? ` · ${this.esc(lessonId)}` : ''}</span>
                                ${isDone ? '<span class="ed-done-mark">✓ Đã hoàn thành</span>' : ''}
                              </div>
                              <h3 class="t-18">${this.esc(m.name)}</h3>
                              ${lessonObj ? `<div class="t-135 c-ink fw-500 mt-3">${this.esc(lessonObj.title)}</div>` : ''}
                              <p class="muted mt-4">${this.esc(m.desc)}</p>
                            </div>
                            <div class="row shrink-0">
                              ${lessonId ? `<button type="button" class="btn btn-sm ${isDone ? '' : 'btn-primary'}" data-act="openLesson" data-a="${UI.esc(lessonId)}">${isDone ? 'Xem lại' : 'Học bài →'}</button>` : ''}
                              ${m.tool ? `<button type="button" class="btn btn-sm" data-act="navigate" data-a="${UI.esc(m.tool.view)}">${this.esc(m.tool.label)}</button>` : ''}
                            </div>
                          </div>
                        </div>
                      `;
                    }).join('')}
                  </div>
                </section>
              `;
            }).join('')}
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
        const rawTab = Number(STORE.state.lessonTab);
        const tab = Number.isInteger(rawTab) && rawTab >= 0 && rawTab <= 4 ? rawTab : (rawTab > 4 ? 4 : 0);
        const done = STORE.state.completed.includes(l.id);
        const bm = STORE.state.bookmarks.includes(l.id);
        const tabs = ['1. Khởi đầu', '2. Bản chất & Cơ chế', '3. Ranh giới & Tình huống', '4. Nghiên cứu', '5. Thực hành'];
        const ordIdx = DATA.LESSON_ORDER.indexOf(l.id);
        const prevLessonId = ordIdx > 0 ? DATA.LESSON_ORDER[ordIdx - 1] : null;
        const nextLessonId = ordIdx >= 0 && ordIdx < DATA.LESSON_ORDER.length - 1 ? DATA.LESSON_ORDER[ordIdx + 1] : null;

        let content = '';
        if (tab === 0) {
          const initField = this.resolveLessonRenderField(l.id, 'initText', inp.initText);
          content = `
            <div class="stack-md">
              <div class="epigraph">“${this.esc(l.originQ)}”</div>
              <div class="vbar-soft stack-sm">
                <strong>Tình huống mở đầu</strong>
                <div class="prose">${this.renderParas(l.situation)}</div>
              </div>
              <div class="panel stack-sm">
                <label class="flabel" for="ls-init-text">Suy nghĩ ban đầu của bạn</label>
                <p class="muted">${this.esc(l.socraticQ)}</p>
                <textarea id="ls-init-text" class="textarea" data-in="onLessonDraftInput" data-a="initText" placeholder="Viết suy luận sơ bộ của bạn...">${this.esc(initField.displayVal)}</textarea>
                ${initField.statusHtml}
                <div class="between"><label class="t-13" for="ls-init-conf">Mức chắc chắn ban đầu:</label><strong id="ls-init-v" class="mono">${inp.initConf}%</strong></div>
                <input id="ls-init-conf" type="range" min="0" max="100" step="5" value="${inp.initConf}" data-in="syncSliderLabel" data-a="ls-init-v" />
                <div class="between mt-4">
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
                <div class="between"><strong>Bản chất khái niệm (${dLabel})</strong><span class="ed-meta c-accent">${this.esc(l.enVi)}</span></div>
                <div class="prose">${this.renderParas(l.depth[STORE.state.depth])}</div>
              </div>
              <div class="ed-sub">
                <strong>Cơ chế &amp; Quy trình vận dụng</strong>
                <ol class="list-pad t-145">
                  ${l.mechanism.map(m => `<li class="mb-8">${this.esc(m)}</li>`).join('')}
                </ol>
              </div>
              <div class="ed-sub">
                <strong>Ví dụ đối chiếu (${l.examples.length})</strong>
                <div class="grid-2">
                  ${l.examples.map(ex => `
                    <div class="vbar-soft stack-sm">
                      <div class="between"><strong>${this.esc(ex.title)}</strong> ${this.badge(ex.badge)}</div>
                      <p class="muted c-ink2">${this.esc(ex.text)}</p>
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
                      <thead><tr><th class="w-28">Cặp khái niệm</th><th class="w-38">Điểm khác biệt cốt lõi</th><th class="w-34">Bẫy thường gặp</th></tr></thead>
                      <tbody>
                        ${l.boundaries.map(b => `
                          <tr>
                            <td><strong>${this.esc(b.pair)}</strong></td>
                            <td>${this.esc(b.diff)}</td>
                            <td class="muted c-ink2">${this.esc(b.trap)}</td>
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
                    <span class="kicker">Tình huống thực chiến ${cs.sourceLevel ? this.sourceLevelNote(cs.sourceLevel) : ''}</span>
                    ${this.badge(cs.badge || 'example')}
                  </div>
                  <h3 class="t-19">${this.esc(cs.title)}</h3>
                  <div class="prose t-14">${this.renderParas(cs.context)}</div>
                  <strong class="t-14 pt-4">Phân tích từng bước:</strong>
                  <ol class="list-pad t-14">
                    ${cs.steps.map(st => `<li class="mb-6">${this.esc(st)}</li>`).join('')}
                  </ol>
                  <div class="ed-sub t-135"><strong>Câu hỏi tự chất vấn:</strong> ${this.esc(cs.openQ)}</div>
                </div>
              ` : ''}

              <div class="ed-sub">
                <strong>Ngoại lệ, Phản ví dụ &amp; Ranh giới chống giáo điều</strong>
                <ul class="list-pad t-145">
                  ${l.exceptions.map(e => `<li class="mb-8">${this.esc(e)}</li>`).join('')}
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
                    <div class="ed-row gap-4">
                      <div class="t-14 fw-600">[${i + 1}] ${this.esc(r.cite)} ${r.sourceLevel ? this.sourceLevelNote(r.sourceLevel) : ''}</div>
                      <div class="muted">${this.esc(r.note)}</div>
                      <div class="row gap-12"><a href="https://scholar.google.com/scholar?q=${encodeURIComponent(r.q)}" target="_blank" rel="noopener noreferrer" class="t-125 fw-600">Google Scholar ↗</a>${this.safeExternalUrl(r.sepUrl) ? `<a href="${this.esc(this.safeExternalUrl(r.sepUrl))}" target="_blank" rel="noopener noreferrer" class="t-125 fw-600">Stanford Encyclopedia (SEP) ↗</a>` : ''}</div>
                    </div>
                  `).join('')}
                </div>
              </div>
              ${relChips.length ? `
                <div class="ed-sub">
                  <strong class="t-14">Khái niệm liên kết</strong>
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
                      <div class="ed-row gap-6">
                        <div class="t-145 fw-500 c-ink">${idx + 1}. ${this.esc(sc.q)}</div>
                        <details class="acc">
                          <summary><span>Xem gợi ý</span></summary>
                          <p class="prose t-14">${this.esc(sc.hint)}</p>
                        </details>
                      </div>
                    `).join('')}
                  </div>
                </div>
              ` : ''}

              <div class="box stack-sm">
                <label class="flabel" for="ls-post-text">Bài tập vận dụng mở</label>
                <p class="prose">${this.esc(l.exercise)}</p>
                ${(() => {
                  const postField = this.resolveLessonRenderField(l.id, 'postText', inp.postText);
                  return `<textarea id="ls-post-text" class="textarea" data-in="onLessonDraftInput" data-a="postText" placeholder="Trình bày phân tích của bạn...">${this.esc(postField.displayVal)}</textarea>${postField.statusHtml}`;
                })()}
                ${(() => {
                  const rb = (STORE.state.lessonRubrics && STORE.state.lessonRubrics[l.id]) || { factInfer: false, assumption: false, falsifier: false };
                  const rbCount = [rb.factInfer, rb.assumption, rb.falsifier].filter(Boolean).length;
                  return `
                    <div class="rubric-box mt-4">
                      <div class="between t-125">
                        <strong>Tự kiểm chứng theo Rubric năng lực (không tính độ dài chữ)</strong>
                        <span id="ls-rb-badge" class="badge ${rbCount === 3 ? 'b-verified' : rbCount > 0 ? 'b-theory' : 'b-example'}">${rbCount}/3 tiêu chí</span>
                      </div>
                      <p class="muted t-12">Chỉ đánh dấu tiêu chí bạn đã thực sự viết trong bài tập ở trên. Bấm “Hoàn thành” khi bài trống chỉ cập nhật Tiến độ, không ghi nhận bằng chứng năng lực.</p>
                      <label class="check-row t-125"><input id="ls-rb-fact" type="checkbox" ${rb.factInfer ? 'checked' : ''} data-chg="syncLessonRubric" /> <span><strong>NL2:</strong> Đã tách bạch dữ kiện/quan sát khỏi suy luận hoặc ý kiến cá nhân.</span></label>
                      <label class="check-row t-125"><input id="ls-rb-assump" type="checkbox" ${rb.assumption ? 'checked' : ''} data-chg="syncLessonRubric" /> <span><strong>NL4:</strong> Đã nêu rõ ít nhất 1 giả định ẩn hoặc giới hạn trong lập luận của mình.</span></label>
                      <label class="check-row t-125"><input id="ls-rb-fals" type="checkbox" ${rb.falsifier ? 'checked' : ''} data-chg="syncLessonRubric" /> <span><strong>NL3:</strong> Đã nêu bằng chứng đối chiếu, phản ví dụ hoặc điều kiện khiến kết luận thay đổi.</span></label>
                    </div>
                  `;
                })()}
              </div>
              <div class="panel stack-sm">
                <strong>Hiệu chỉnh niềm tin &amp; Ghi chú</strong>
                <div class="muted">Ban đầu: <strong>${inp.initConf}%</strong> · Điều chỉnh: <strong id="ls-delta-v">${delta >= 0 ? '+' + delta : delta}%</strong></div>
                <div class="between"><label class="t-13" for="ls-post-conf">Độ chắc chắn sau bài học:</label><strong id="ls-post-v" class="mono">${inp.postConf}%</strong></div>
                <input id="ls-post-conf" type="range" min="0" max="100" step="5" value="${inp.postConf}" data-in="updateLessonPostConf" data-a="${UI.esc(inp.initConf)}" />
                <label class="flabel mt-4" for="ls-note">Ghi chú riêng</label>
                ${(() => {
                  const noteField = this.resolveLessonRenderField(l.id, 'note', inp.note);
                  return `<textarea id="ls-note" class="textarea" data-in="onLessonDraftInput" data-a="note" placeholder="Ý chính hoặc câu hỏi còn mở...">${this.esc(noteField.displayVal)}</textarea>${noteField.statusHtml}`;
                })()}
                <div class="between mt-6">
                  <div class="row gap-6">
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
                    <span class="t-135"><strong>Thực hành trực tiếp:</strong></span>
                    <button type="button" class="btn btn-sm btn-accent" data-act="navigate" data-a="${UI.esc(l.toolLink.view)}">${this.esc(l.toolLink.label)}</button>
                  </div>
                </div>
              ` : ''}

              <div class="ed-sub">
                <div class="between">
                  <span class="muted t-13">Không đồng ý với giả định, nguồn hay ví dụ trong bài?</span>
                  <button type="button" class="btn btn-sm" data-act="openCritiqueByKey" data-a="${UI.esc(l.id)}">Phản biện bài này</button>
                </div>
              </div>

              <div class="between rule-top-lg">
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
              <h1 class="page-title t-25 mt-2">${this.esc(l.title)}</h1>
              <div class="between pt-6">
                <span class="muted">Cấp độ giải thích:</span>
                <div class="seg" role="group" aria-label="Cấp độ giải thích">
                  <button type="button" class="${STORE.state.depth === 'basic' ? 'active' : ''}" aria-pressed="${STORE.state.depth === 'basic' ? 'true' : 'false'}" data-act="setDepth" data-a="basic">Cơ bản</button>
                  <button type="button" class="${STORE.state.depth === 'intermediate' ? 'active' : ''}" aria-pressed="${STORE.state.depth === 'intermediate' ? 'true' : 'false'}" data-act="setDepth" data-a="intermediate">Trung cấp</button>
                  <button type="button" class="${STORE.state.depth === 'advanced' ? 'active' : ''}" aria-pressed="${STORE.state.depth === 'advanced' ? 'true' : 'false'}" data-act="setDepth" data-a="advanced">Nâng cao</button>
                </div>
              </div>
            </header>
            <div class="tab-bar" role="tablist" aria-label="Các bước học Socratic">
              ${tabs.map((t, i) => `<button type="button" id="ls-tab-${i}" role="tab" tabindex="${tab === i ? '0' : '-1'}" aria-controls="ls-panel" aria-selected="${tab === i ? 'true' : 'false'}" class="tab-btn ${tab === i ? 'active' : ''}" data-act="setLessonTab" data-a="${UI.esc(i)}">${t}</button>`).join('')}
            </div>
            <div id="ls-panel" role="tabpanel" aria-labelledby="ls-tab-${tab}">
              ${content}
            </div>
          </div>
        `;
      },

      setLessonTab(i) { const idx = Number(i); this.flushActiveInputs(); STORE.state.lessonTab = Number.isInteger(idx) && idx >= 0 && idx <= 4 ? idx : 0; STORE.save({ light: true }); this.syncHash(false); this.render(); window.scrollTo(0, 0); },
      setDepth(d) { this.flushActiveInputs(); STORE.state.depth = d; STORE.save({ light: true }); this.render(); },
      updateLessonPostConf(val, initConf) {
        const vEl = document.getElementById('ls-post-v');
        if (vEl) vEl.textContent = val + '%';
        const dEl = document.getElementById('ls-delta-v');
        if (dEl) {
          const d = Number(val) - Number(initConf);
          dEl.textContent = (d >= 0 ? '+' + d : d) + '%';
        }
      },

      LESSON_DRAFT_DEBOUNCE_MS: 450,

      formatDraftTime(ts) {
        const d = ts ? new Date(ts) : new Date();
        const pad = n => String(n).padStart(2, '0');
        return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
      },

      renderLessonDraftStatus(lessonId, field, dInfo) {
        if (!dInfo || dInfo.status === 'none' || dInfo.status === 'matches_confirmed') {
          return `<div id="ls-draft-status-${this.esc(field)}" class="t-115 muted mt-4" aria-live="polite"></div>`;
        }
        if (dInfo.status === 'active' && dInfo.draft) {
          const conflictCount = Array.isArray(dInfo.draft.conflictDrafts) ? dInfo.draft.conflictDrafts.length : 0;
          const conflictPart = conflictCount > 0
            ? ` · Có ${conflictCount} bản nháp từ tab khác được giữ kèm.`
            : '';
          const conflictBtn = conflictCount > 0
            ? `<button type="button" class="link-btn t-115" data-act="adoptConflictLessonDraft" data-a="${UI.esc(lessonId)}" data-b="${UI.esc(field)}">Áp bản nháp tab khác</button>`
            : '';
          return `<div id="ls-draft-status-${this.esc(field)}" class="between t-115 muted mt-4" aria-live="polite"><span>Đã giữ bản nháp cục bộ (${this.esc(this.formatDraftTime(dInfo.draft.updatedAt))}) — chưa lưu vào bài.${this.esc(conflictPart)}</span><div class="row gap-6">${conflictBtn}<button type="button" class="link-btn t-115" data-act="discardLessonDraft" data-a="${UI.esc(lessonId)}" data-b="${UI.esc(field)}" data-c="${UI.esc(dInfo.draft.seq)}" data-d="${UI.esc(dInfo.draft.draftId || '')}">Bỏ bản nháp</button></div></div>`;
        }
        if (dInfo.status === 'stale' && dInfo.draft) {
          const extraCount = Array.isArray(dInfo.draft.conflictDrafts) ? dInfo.draft.conflictDrafts.length : 0;
          const extraPart = extraCount > 0 ? ` (còn ${extraCount} bản nháp khác được giữ kèm)` : '';
          return `<div id="ls-draft-status-${this.esc(field)}" class="vbar-soft stack-sm t-12 mt-4" aria-live="polite"><span>Có bản nháp cũ chưa lưu (${this.esc(this.formatDraftTime(dInfo.draft.updatedAt))}) khác với bản đã lưu hiện tại${this.esc(extraPart)}. Dữ liệu đã lưu được giữ nguyên.</span><div class="row gap-6"><button type="button" class="btn btn-sm" data-act="applyStaleLessonDraft" data-a="${UI.esc(lessonId)}" data-b="${UI.esc(field)}">Áp bản nháp cũ vào ô nhập</button><button type="button" class="btn btn-sm" data-act="discardLessonDraft" data-a="${UI.esc(lessonId)}" data-b="${UI.esc(field)}" data-c="${UI.esc(dInfo.draft.seq)}" data-d="${UI.esc(dInfo.draft.draftId || '')}">Xóa bản nháp cũ</button></div></div>`;
        }
        return `<div id="ls-draft-status-${this.esc(field)}" class="t-115 muted mt-4" aria-live="polite"></div>`;
      },

      resolveLessonRenderField(lessonId, field, fallbackInMemVal) {
        const confirmedVal = this._getConfirmedLessonField(lessonId, field);
        const dInfo = typeof STORE.resolveLessonFieldDraft === 'function'
          ? STORE.resolveLessonFieldDraft(lessonId, field, confirmedVal, STORE.state._savedAt)
          : { status: 'none', draft: null };
        if (dInfo.status === 'active' && dInfo.draft) {
          if (!this._lessonDraftSeenSeq) this._lessonDraftSeenSeq = {};
          this._lessonDraftSeenSeq[`${lessonId}:${field}`] = dInfo.draft.seq;
        }
        const k = `${lessonId}:${field}`;
        const live = this._lessonLiveUnsaved && this._lessonLiveUnsaved[k];
        if (live) {
          const statusHtml = live.failedDraftWrite
            ? `<div id="ls-draft-status-${this.esc(field)}" class="t-115 mt-4" aria-live="polite"><span class="c-err">Chưa giữ được bản nháp (lỗi lưu trình duyệt) — chữ vẫn còn trên màn hình, hãy bấm Lưu vào bài hoặc xuất JSON.</span></div>`
            : `<div id="ls-draft-status-${this.esc(field)}" class="t-115 muted mt-4" aria-live="polite">Đang giữ bản nháp...</div>`;
          return { displayVal: live.value, statusHtml, dInfo };
        }
        const displayVal = dInfo.status === 'active'
          ? dInfo.draft.value
          : (dInfo.status === 'stale' ? confirmedVal : fallbackInMemVal);
        return { displayVal, statusHtml: this.renderLessonDraftStatus(lessonId, field, dInfo), dInfo };
      },

      _isLessonDraftDirty(lessonId, field) {
        const k = `${lessonId}:${field}`;
        return !!(
          (this._lessonDraftDirty && this._lessonDraftDirty[k]) ||
          (this._lessonDraftTimers && this._lessonDraftTimers[k])
        );
      },

      _clearLessonLiveTracking(lessonId, field) {
        const k = `${lessonId}:${field}`;
        if (this._lessonDraftDirty) delete this._lessonDraftDirty[k];
        if (this._lessonLiveUnsaved) delete this._lessonLiveUnsaved[k];
      },

      _getConfirmedLessonField(lessonId, field) {
        if (STORE && typeof STORE.getConfirmedLessonField === 'function') {
          return STORE.getConfirmedLessonField(lessonId, field);
        }
        const inp = (STORE && STORE.state && STORE.state.lessonInputs && STORE.state.lessonInputs[lessonId]) || {};
        return typeof inp[field] === 'string' ? inp[field] : '';
      },

      _lessonFieldElId(field) {
        if (field === 'initText') return 'ls-init-text';
        if (field === 'postText') return 'ls-post-text';
        if (field === 'note') return 'ls-note';
        return '';
      },

      _clearLessonDraftTimer(lessonId, field) {
        if (!this._lessonDraftTimers) return;
        const k = `${lessonId}:${field}`;
        if (this._lessonDraftTimers[k]) {
          clearTimeout(this._lessonDraftTimers[k]);
          delete this._lessonDraftTimers[k];
        }
      },

      onLessonDraftInput(el, field) {
        if (!STORE || !STORE.state || !field) return;
        const lessonId = STORE.state.lessonId;
        if (!this._lessonDraftTimers) this._lessonDraftTimers = {};
        if (!this._lessonDraftDirty) this._lessonDraftDirty = {};
        if (!this._lessonLiveUnsaved) this._lessonLiveUnsaved = {};
        const k = `${lessonId}:${field}`;
        this._clearLessonDraftTimer(lessonId, field);
        this._lessonDraftDirty[k] = true;
        this._lessonLiveUnsaved[k] = { value: el ? el.value : '', failedDraftWrite: false };
        const stEl = document.getElementById(`ls-draft-status-${field}`);
        if (stEl) {
          stEl.className = 't-115 muted mt-4';
          stEl.textContent = 'Đang giữ bản nháp...';
        }
        this._lessonDraftTimers[k] = setTimeout(() => {
          delete this._lessonDraftTimers[k];
          this.flushLessonFieldDraft(lessonId, field);
        }, this.LESSON_DRAFT_DEBOUNCE_MS);
      },

      flushLessonFieldDraft(lessonId, field, explicitValue, opts) {
        if (!STORE || !STORE.state || typeof STORE.saveLessonDraft !== 'function') return { ok: false, skipped: true };
        const force = !!(opts && opts.force);
        if (!force && !this._isLessonDraftDirty(lessonId, field)) {
          return { ok: true, skipped: true };
        }
        this._clearLessonDraftTimer(lessonId, field);
        const elId = this._lessonFieldElId(field);
        const el = elId ? document.getElementById(elId) : null;
        const val = explicitValue !== undefined ? explicitValue : (el ? el.value : undefined);
        if (val === undefined) return { ok: true, skipped: true };
        const k = `${lessonId}:${field}`;
        const confirmedVal = this._getConfirmedLessonField(lessonId, field);
        const expectedSeq = (this._lessonDraftSeenSeq && Number.isSafeInteger(this._lessonDraftSeenSeq[k]))
          ? this._lessonDraftSeenSeq[k]
          : null;
        const res = STORE.saveLessonDraft(lessonId, field, val, confirmedVal, STORE.state._savedAt, { expectedSeq });
        if (res && res.ok) {
          this._clearLessonLiveTracking(lessonId, field);
          if (res.draft && Number.isSafeInteger(res.draft.seq)) {
            if (!this._lessonDraftSeenSeq) this._lessonDraftSeenSeq = {};
            this._lessonDraftSeenSeq[k] = res.draft.seq;
          } else if (res.cleared && this._lessonDraftSeenSeq) {
            delete this._lessonDraftSeenSeq[k];
          }
        } else {
          if (!this._lessonDraftDirty) this._lessonDraftDirty = {};
          if (!this._lessonLiveUnsaved) this._lessonLiveUnsaved = {};
          this._lessonDraftDirty[k] = true;
          this._lessonLiveUnsaved[k] = { value: val, failedDraftWrite: true };
        }
        const stEl = (STORE.state.view === 'lesson' && STORE.state.lessonId === lessonId)
          ? document.getElementById(`ls-draft-status-${field}`)
          : null;
        if (stEl) {
          if (res && res.ok && (res.preservedStale || res.preservedOtherTab)) {
            // Keep existing stale/other-tab draft untouched
          } else if (res && res.ok && res.cleared) {
            stEl.className = 't-115 muted mt-4';
            stEl.innerHTML = '';
          } else if (res && res.ok && res.draft) {
            const conflictCount = Array.isArray(res.draft.conflictDrafts) ? res.draft.conflictDrafts.length : 0;
            const conflictPart = conflictCount > 0 ? ` · Có ${conflictCount} bản nháp từ tab khác được giữ kèm.` : '';
            const conflictBtn = conflictCount > 0
              ? `<button type="button" class="link-btn t-115" data-act="adoptConflictLessonDraft" data-a="${UI.esc(lessonId)}" data-b="${UI.esc(field)}">Áp bản nháp tab khác</button>`
              : '';
            stEl.className = 'between t-115 muted mt-4';
            stEl.innerHTML = `<span>Đã giữ bản nháp cục bộ (${this.esc(this.formatDraftTime(res.draft.updatedAt))}) — chưa lưu vào bài.${this.esc(conflictPart)}</span><div class="row gap-6">${conflictBtn}<button type="button" class="link-btn t-115" data-act="discardLessonDraft" data-a="${UI.esc(lessonId)}" data-b="${UI.esc(field)}" data-c="${UI.esc(res.draft.seq)}" data-d="${UI.esc(res.draft.draftId || '')}">Bỏ bản nháp</button></div>`;
          } else {
            stEl.className = 't-115 mt-4';
            stEl.innerHTML = '<span class="c-err">Chưa giữ được bản nháp (lỗi lưu trình duyệt) — chữ vẫn còn trên màn hình, hãy bấm Lưu vào bài hoặc xuất JSON.</span>';
          }
        }
        return res;
      },

      flushAllActiveLessonDrafts() {
        if (!STORE || !STORE.state || STORE.state.view !== 'lesson') return;
        const id = STORE.state.lessonId;
        for (const field of ['initText', 'postText', 'note']) {
          if (!this._isLessonDraftDirty(id, field)) continue;
          const el = document.getElementById(this._lessonFieldElId(field));
          if (!el) continue;
          this.flushLessonFieldDraft(id, field, el.value);
        }
      },

      applyStaleLessonDraft(lessonId, field) {
        if (!STORE || typeof STORE.getLessonDraft !== 'function') return;
        const d = STORE.getLessonDraft(lessonId, field);
        if (!d) return;
        const confirmedVal = this._getConfirmedLessonField(lessonId, field);
        const res = STORE.saveLessonDraft(lessonId, field, d.value, confirmedVal, STORE.state._savedAt, { expectedSeq: d.seq });
        this._clearLessonLiveTracking(lessonId, field);
        if (res && res.ok && res.draft) {
          if (!this._lessonDraftSeenSeq) this._lessonDraftSeenSeq = {};
          this._lessonDraftSeenSeq[`${lessonId}:${field}`] = res.draft.seq;
        }
        this.render();
        this.toast('Đã đưa bản nháp cũ vào ô nhập (chưa lưu vào bài chính).');
      },

      adoptConflictLessonDraft(lessonId, field) {
        if (!STORE || typeof STORE.adoptConflictLessonDraft !== 'function') return;
        const confirmedVal = this._getConfirmedLessonField(lessonId, field);
        const res = STORE.adoptConflictLessonDraft(lessonId, field, 0, confirmedVal, STORE.state._savedAt);
        if (!res || !res.ok) return;
        this._clearLessonLiveTracking(lessonId, field);
        if (res.draft) {
          if (!this._lessonDraftSeenSeq) this._lessonDraftSeenSeq = {};
          this._lessonDraftSeenSeq[`${lessonId}:${field}`] = res.draft.seq;
        }
        this.render();
        this.toast('Đã chuyển sang bản nháp từ tab khác (bản trước vẫn được giữ kèm).');
      },

      discardLessonDraft(lessonId, field, expectedSeq, expectedDraftId) {
        const k = `${lessonId}:${field}`;
        const seq = Number.isSafeInteger(expectedSeq)
          ? expectedSeq
          : (this._lessonDraftSeenSeq && Number.isSafeInteger(this._lessonDraftSeenSeq[k]) ? this._lessonDraftSeenSeq[k] : null);
        const draftId = (typeof expectedDraftId === 'string' && expectedDraftId) ? expectedDraftId : null;
        if (!STORE || typeof STORE.clearLessonDraft !== 'function') return { ok: false };
        const clearOpts = {};
        if (seq !== null) clearOpts.expectedSeq = seq;
        if (draftId !== null) clearOpts.expectedDraftId = draftId;
        const res = STORE.clearLessonDraft(lessonId, field, Object.keys(clearOpts).length ? clearOpts : undefined);
        if (!res || !res.ok) {
          if (res && res.reason === 'draft_version_changed') {
            this.render();
            this.toast('Không bỏ bản nháp: bản nháp đã được cập nhật từ tab khác. Đã giữ nguyên bản mới nhất.');
          } else {
            this.toast('Không thể bỏ bản nháp (lỗi lưu trữ trình duyệt). Bản nháp hiện có vẫn được giữ nguyên.');
          }
          return res;
        }
        this._clearLessonDraftTimer(lessonId, field);
        this._clearLessonLiveTracking(lessonId, field);
        if (this._lessonDraftSeenSeq) delete this._lessonDraftSeenSeq[k];
        this.render();
        if (res.remainingCount > 0) {
          this.toast('Đã bỏ bản nháp hiện tại. Bản nháp còn lại vẫn được giữ để bạn xem hoặc lấy lại.');
        } else {
          this.toast('Đã bỏ bản nháp cục bộ.');
        }
        return res;
      },

      async saveLessonInit(next) {
        const id = STORE.state.lessonId;
        const submittedTab = STORE.state.lessonTab;
        const prev = STORE.state.lessonInputs[id] || { initText: '', initConf: 60, postText: '', postConf: 60, note: '' };
        const submittedInit = document.getElementById('ls-init-text')?.value ?? prev.initText;
        this._clearLessonDraftTimer(id, 'initText');
        this._clearLessonLiveTracking(id, 'initText');
        STORE.state.lessonInputs[id] = Object.assign({}, prev, {
          initText: submittedInit,
          initConf: Number(document.getElementById('ls-init-conf')?.value ?? prev.initConf)
        });
        if (next) STORE.state.lessonTab = 1;
        const saveRes = STORE.save();
        const finalRes = (saveRes && saveRes.commitPromise) ? await saveRes.commitPromise : saveRes;
        const stillOnInitScreen = (
          STORE.state.view === 'lesson' &&
          STORE.state.lessonId === id &&
          STORE.state.lessonTab === submittedTab
        );
        if (!finalRes || !finalRes.ok) {
          if (stillOnInitScreen) {
            const liveInit = document.getElementById('ls-init-text')?.value;
            if (liveInit !== undefined) {
              this.flushLessonFieldDraft(id, 'initText', liveInit, { force: true });
            }
            this.flushActiveInputs({ closing: true });
          }
          const alreadyNotified = finalRes && (
            finalRes.reason === 'confirmed_out_of_protocol_state' ||
            finalRes.reason === 'stale_tab' ||
            finalRes.reason === 'ls_write_failed'
          );
          if (!alreadyNotified) {
            this.toast('Lưu chưa hoàn tất: không thể xác nhận ghi vào kho lưu trữ chính. Nội dung bạn vừa nhập vẫn được giữ tạm để xuất gói khôi phục.');
          }
          if (stillOnInitScreen) this.render({ preserveFocus: true });
          return finalRes;
        }
        const confirmedTs = (finalRes.meta && finalRes.meta.savedAt) || STORE.state._savedAt;
        if (stillOnInitScreen) {
          const liveInit = document.getElementById('ls-init-text')?.value;
          if (liveInit !== undefined && liveInit !== submittedInit) {
            const kInit = `${id}:initText`;
            const expSeq = this._lessonDraftSeenSeq ? this._lessonDraftSeenSeq[kInit] : null;
            const wr = STORE.saveLessonDraft(id, 'initText', liveInit, submittedInit, confirmedTs, { expectedSeq: expSeq });
            if (wr && wr.ok) {
              this._clearLessonLiveTracking(id, 'initText');
              if (wr.draft) {
                if (!this._lessonDraftSeenSeq) this._lessonDraftSeenSeq = {};
                this._lessonDraftSeenSeq[kInit] = wr.draft.seq;
              }
            } else {
              if (!this._lessonLiveUnsaved) this._lessonLiveUnsaved = {};
              this._lessonLiveUnsaved[kInit] = { value: liveInit, failedDraftWrite: true };
            }
          }
        }
        if (typeof STORE.reconcileLessonDraftsAfterCommit === 'function') {
          STORE.reconcileLessonDraftsAfterCommit(id, { initText: submittedInit }, confirmedTs);
        }
        if (finalRes.incomplete) {
          if (stillOnInitScreen) {
            this.flushActiveInputs({ closing: true });
            this.render({ preserveFocus: true });
          }
          return finalRes;
        }
        this.toast('Đã lưu suy nghĩ ban đầu vào bài.');
        if (next) {
          this.syncHash(false);
          this.render();
          window.scrollTo(0, 0);
        } else if (stillOnInitScreen) {
          this.flushActiveInputs({ closing: true });
          this.render({ preserveFocus: true });
        }
        return finalRes;
      },

      syncLessonRubric() {
        const id = STORE.state.lessonId;
        if (!hasOwnKey(DATA.LESSONS, id)) return;
        const postVal = document.getElementById('ls-post-text')?.value;
        if (postVal !== undefined) {
          const prev = STORE.state.lessonInputs[id] || { initText: '', initConf: 60, postText: '', postConf: 60, note: '' };
          STORE.state.lessonInputs[id] = Object.assign({}, prev, { postText: postVal });
        }
        if (!STORE.state.lessonRubrics) STORE.state.lessonRubrics = {};
        const rb = {
          factInfer: !!document.getElementById('ls-rb-fact')?.checked,
          assumption: !!document.getElementById('ls-rb-assump')?.checked,
          falsifier: !!document.getElementById('ls-rb-fals')?.checked,
          updatedAt: Date.now()
        };
        STORE.state.lessonRubrics[id] = rb;
        STORE.save();
        const badge = document.getElementById('ls-rb-badge');
        if (badge) {
          const cnt = [rb.factInfer, rb.assumption, rb.falsifier].filter(Boolean).length;
          badge.textContent = `${cnt}/3 tiêu chí`;
          badge.className = `badge ${cnt === 3 ? 'b-verified' : cnt > 0 ? 'b-theory' : 'b-example'}`;
        }
      },

      async saveLessonFinal(complete) {
        const id = STORE.state.lessonId;
        const submittedTab = STORE.state.lessonTab;
        const prev = STORE.state.lessonInputs[id] || { initText: '', initConf: 60, postText: '', postConf: 60, note: '' };
        const submittedPost = document.getElementById('ls-post-text')?.value ?? prev.postText;
        const submittedNote = document.getElementById('ls-note')?.value ?? prev.note;
        this._clearLessonDraftTimer(id, 'postText');
        this._clearLessonDraftTimer(id, 'note');
        this._clearLessonLiveTracking(id, 'postText');
        this._clearLessonLiveTracking(id, 'note');
        STORE.state.lessonInputs[id] = Object.assign({}, prev, {
          postText: submittedPost,
          postConf: Number(document.getElementById('ls-post-conf')?.value ?? prev.postConf),
          note: submittedNote
        });
        if (document.getElementById('ls-rb-fact')) {
          if (!STORE.state.lessonRubrics) STORE.state.lessonRubrics = {};
          STORE.state.lessonRubrics[id] = {
            factInfer: !!document.getElementById('ls-rb-fact')?.checked,
            assumption: !!document.getElementById('ls-rb-assump')?.checked,
            falsifier: !!document.getElementById('ls-rb-fals')?.checked,
            updatedAt: Date.now()
          };
        }
        const newlyCompleted = complete && !STORE.state.completed.includes(id);
        if (newlyCompleted) STORE.state.completed.push(id);
        const saveRes = STORE.save();
        const finalRes = (saveRes && saveRes.commitPromise) ? await saveRes.commitPromise : saveRes;
        const stillOnSameScreen = (
          STORE.state.view === 'lesson' &&
          STORE.state.lessonId === id &&
          STORE.state.lessonTab === submittedTab
        );
        if (!finalRes || !finalRes.ok) {
          if (newlyCompleted) {
            STORE.state.completed = STORE.state.completed.filter(x => x !== id);
          }
          if (stillOnSameScreen) {
            const livePost = document.getElementById('ls-post-text')?.value;
            const liveNote = document.getElementById('ls-note')?.value;
            if (livePost !== undefined && (this._isLessonDraftDirty(id, 'postText') || livePost !== this._getConfirmedLessonField(id, 'postText'))) {
              this.flushLessonFieldDraft(id, 'postText', livePost, { force: true });
            }
            if (liveNote !== undefined && (this._isLessonDraftDirty(id, 'note') || liveNote !== this._getConfirmedLessonField(id, 'note'))) {
              this.flushLessonFieldDraft(id, 'note', liveNote, { force: true });
            }
          }
          const alreadyNotified = finalRes && (
            finalRes.reason === 'confirmed_out_of_protocol_state' ||
            finalRes.reason === 'stale_tab' ||
            finalRes.reason === 'ls_write_failed' ||
            finalRes.reason === 'import_in_progress' ||
            finalRes.reason === 'superseded_by_import'
          );
          if (!alreadyNotified) {
            this.toast('Lưu chưa hoàn tất: không thể xác nhận ghi vào kho lưu trữ chính. Nội dung bạn vừa nhập vẫn được giữ tạm để xuất gói khôi phục.');
          }
          if (stillOnSameScreen) {
            this.flushActiveInputs({ closing: true });
            this.render({ preserveFocus: true });
          }
          return finalRes;
        }
        const confirmedTs = (finalRes.meta && finalRes.meta.savedAt) || STORE.state._savedAt;
        if (stillOnSameScreen) {
          const livePost = document.getElementById('ls-post-text')?.value;
          const liveNote = document.getElementById('ls-note')?.value;
          if (livePost !== undefined && livePost !== submittedPost) {
            const kPost = `${id}:postText`;
            const expSeq = this._lessonDraftSeenSeq ? this._lessonDraftSeenSeq[kPost] : null;
            const wr = STORE.saveLessonDraft(id, 'postText', livePost, submittedPost, confirmedTs, { expectedSeq: expSeq });
            if (wr && wr.ok) {
              this._clearLessonLiveTracking(id, 'postText');
              if (wr.draft) {
                if (!this._lessonDraftSeenSeq) this._lessonDraftSeenSeq = {};
                this._lessonDraftSeenSeq[kPost] = wr.draft.seq;
              }
            } else {
              if (!this._lessonLiveUnsaved) this._lessonLiveUnsaved = {};
              this._lessonLiveUnsaved[kPost] = { value: livePost, failedDraftWrite: true };
            }
          }
          if (liveNote !== undefined && liveNote !== submittedNote) {
            const kNote = `${id}:note`;
            const expSeq = this._lessonDraftSeenSeq ? this._lessonDraftSeenSeq[kNote] : null;
            const wr = STORE.saveLessonDraft(id, 'note', liveNote, submittedNote, confirmedTs, { expectedSeq: expSeq });
            if (wr && wr.ok) {
              this._clearLessonLiveTracking(id, 'note');
              if (wr.draft) {
                if (!this._lessonDraftSeenSeq) this._lessonDraftSeenSeq = {};
                this._lessonDraftSeenSeq[kNote] = wr.draft.seq;
              }
            } else {
              if (!this._lessonLiveUnsaved) this._lessonLiveUnsaved = {};
              this._lessonLiveUnsaved[kNote] = { value: liveNote, failedDraftWrite: true };
            }
          }
        }
        if (typeof STORE.reconcileLessonDraftsAfterCommit === 'function') {
          STORE.reconcileLessonDraftsAfterCommit(id, { postText: submittedPost, note: submittedNote }, confirmedTs);
        }
        if (finalRes.incomplete) {
          // Primary IndexedDB saved, but localStorage mirror failed — commitState() already emitted the specific mirror-failure warning
          if (stillOnSameScreen) {
            this.flushActiveInputs({ closing: true });
            this.render({ preserveFocus: true });
          }
          return finalRes;
        }
        this.toast(complete ? 'Đã hoàn thành và lưu tiến độ bài học!' : 'Đã lưu ghi chú.');
        if (stillOnSameScreen) {
          this.flushActiveInputs({ closing: true });
          this.render({ preserveFocus: true });
          if (complete) this.openLessonRecallCheckpoint(id);
        }
        return finalRes;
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
          <div class="between mb-8">
            <h3>Kiểm tra Truy xuất sau Bài ${this.esc(lessonId)} (Active Recall)</h3>
            <button type="button" class="icon-btn" data-act="closeModal" aria-label="Đóng">✕</button>
          </div>
          <p class="muted mb-10">Thay vì rời bài ngay, thử tự gọi lại ý cốt lõi vừa học trong 30 giây để khóa trí nhớ dài hạn:</p>
          <div class="vbar-primary stack-sm mb-10">
            <span class="kicker">${this.esc(card.topic)}</span>
            <label class="t-155 fw-600 c-ink" for="cp-rc-draft">${this.esc(card.q)}</label>
            <textarea id="cp-rc-draft" class="textarea textarea-md" placeholder="Tự diễn giải bằng lời của bạn..."></textarea>
            <details class="acc">
              <summary><span>Đối chiếu điểm cốt lõi &amp; Lên lịch ôn lại</span></summary>
              <p class="prose t-135 mb-8">${this.esc(card.a)}</p>
              <div class="row">
                <button type="button" class="btn btn-sm" data-act="rateCheckpointCard" data-a="${UI.esc(card.id)}" data-b="hard">Còn mờ (${intervals.hard} ngày)</button>
                <button type="button" class="btn btn-sm" data-act="rateCheckpointCard" data-a="${UI.esc(card.id)}" data-b="good">Hiểu cơ bản (${intervals.good} ngày)</button>
                <button type="button" class="btn btn-primary btn-sm" data-act="rateCheckpointCard" data-a="${UI.esc(card.id)}" data-b="easy">Vận dụng tốt (${intervals.easy} ngày)</button>
              </div>
            </details>
          </div>
          ${this.methodFootnote(['testing', 'spacing'], 'Hiệu ứng truy xuất ngay sau khi học:')}
          <div class="between mt-12">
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
          originKey: `lesson:${lessonId}`,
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
          <div class="between mb-8">
            <h3>+ Tạo Thẻ Ôn tập Chủ động (Active Recall)</h3>
            <button type="button" class="icon-btn" data-act="closeModal" aria-label="Đóng">✕</button>
          </div>
          <p class="muted mb-10">Tự đặt câu hỏi từ điểm bạn hay nhầm hoặc ý tâm đắc nhất — thẻ sẽ vào hàng chờ lặp lại ngắt quãng cùng bộ thẻ hệ thống.</p>
          <div class="stack-sm">
            <div>
              <label class="flabel" for="qcc-topic">Chủ đề / Nhãn</label>
              <input id="qcc-topic" class="input" value="${this.esc(l ? `${lessonId} · Tự tạo` : 'Tự tạo')}" />
            </div>
            <div>
              <label class="flabel" for="qcc-q">Câu hỏi tự kiểm tra (mặt trước)</label>
              <textarea id="qcc-q" class="textarea" placeholder="Ví dụ: Sự khác biệt cốt lõi giữa X và Y là gì? Dựng 1 phản ví dụ..."></textarea>
            </div>
            <div>
              <label class="flabel" for="qcc-a">Điểm cốt lõi / Câu trả lời bằng lời bạn (mặt sau)</label>
              <textarea id="qcc-a" class="textarea" placeholder="Viết ý chính để tự đối chiếu...">${this.esc(inp.note || '')}</textarea>
            </div>
            ${this.methodFootnote('generation', 'Hiệu ứng Tự tạo (Generation Effect):')}
            <div class="row jc-end mt-4">
              <button type="button" class="btn btn-sm" data-act="closeModal">Hủy</button>
              <button type="button" class="btn btn-primary btn-sm" data-act="saveQuickCreateCard">Lưu vào bộ thẻ Ôn tập</button>
            </div>
          </div>
        `);
      },

      saveQuickCreateCard() {
        if (typeof this.blockIfRestorePending === 'function' && this.blockIfRestorePending()) return;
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
        STORE.save({ light: true });
        this.render();
      }
});
