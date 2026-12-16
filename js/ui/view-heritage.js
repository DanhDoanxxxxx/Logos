'use strict';

/* =========================================================================
   UI (3/6): Di sản Tư tưởng II-B (Phân tầng, 10 Phương diện, Trích dẫn & 9 bước)
   ========================================================================= */
Object.assign(UI, {
      /* =======================================================================
         VIEW 3: DI SẢN TƯ TƯỞNG (PRINCIPLE II-B)
         ======================================================================= */
      viewHeritage() {
        let sub = '';
        // Backward compatibility if anything passed 'confucian' + clamp unknown tab to 'exercise'
        const rawTab = this.heritageTab === 'confucian' ? 'stratify' : this.heritageTab;
        const activeTab = ['stratify', 'aspects', 'quotes', 'exercise'].includes(rawTab) ? rawTab : 'exercise';

        if (activeTab === 'stratify') {
          const trad = (hasOwnKey(DATA.HERITAGE_TRADITIONS, this.heritageTraditionId) ? DATA.HERITAGE_TRADITIONS[this.heritageTraditionId] : DATA.HERITAGE_TRADITIONS.confucian);
          const cur = trad.layers.find(x => x.id === this.heritageLayerId) || trad.layers[0];
          const curIdx = trad.layers.findIndex(x => x.id === cur.id);

          sub = `
            <div class="stack-md">
              <div class="row">
                ${Object.values(DATA.HERITAGE_TRADITIONS).map(t => `
                  <button type="button" class="btn btn-sm ${t.id === trad.id ? 'btn-primary' : ''}" data-act="selectHeritageTradition" data-a="${UI.esc(t.id)}">${this.esc(t.name)}</button>
                `).join('')}
              </div>

              <p class="muted t-135"><strong>Quy tắc chống đồng nhất (${this.esc(trad.name)}):</strong> ${this.esc(trad.rule)}</p>

              <div class="row">
                ${trad.layers.map((l, idx) => `
                  <button type="button" class="btn btn-sm ${l.id === cur.id ? 'btn-primary' : ''}" data-act="setHeritageLayer" data-a="${UI.esc(l.id)}">Tầng ${idx + 1}</button>
                `).join('')}
              </div>

              <div class="vbar-primary stack-md">
                <div class="between">
                  <span class="kicker">${this.esc(cur.period)}</span>
                  <div class="row">${cur.badges.map(b => this.badge(b)).join('')}</div>
                </div>
                <h2 class="sec-title">${this.esc(cur.title)}</h2>
                <div class="ed-sub t-14">
                  <div><strong>Bối cảnh hình thành:</strong> ${this.esc(cur.context)}</div>
                  <div><strong>Văn bản &amp; Tác giả cần phân định:</strong> ${this.esc(cur.texts)}</div>
                </div>
                <div class="grid-2">
                  <div class="vbar-soft">
                    <strong class="c-ok">Giá trị &amp; Đóng góp</strong>
                    <p class="prose t-14 mt-4">${this.esc(cur.core)}</p>
                  </div>
                  <div class="vbar-soft">
                    <strong class="c-deb">Giới hạn cần phản biện</strong>
                    <p class="prose t-14 mt-4">${this.esc(cur.critique)}</p>
                  </div>
                </div>
                <div class="ed-sub t-135"><strong>Lưu ý chống đánh đồng:</strong> ${this.renderSafeInlineMd(cur.caution)}</div>
                <div class="between">
                  <div class="row">
                    ${curIdx > 0 ? `<button type="button" class="btn btn-sm" data-act="setHeritageLayer" data-a="${UI.esc(trad.layers[curIdx - 1].id)}">← Tầng ${curIdx}</button>` : ''}
                    ${curIdx < trad.layers.length - 1 ? `<button type="button" class="btn btn-sm" data-act="setHeritageLayer" data-a="${UI.esc(trad.layers[curIdx + 1].id)}">Tầng ${curIdx + 2} →</button>` : ''}
                  </div>
                  <div class="row">
                    <button type="button" class="btn btn-sm" data-act="openCritiqueByKey" data-a="${UI.esc(cur.id)}">Phản biện</button>
                    <button type="button" class="btn btn-primary btn-sm" data-act="startHeritageExercise" data-a="${UI.esc(cur.id)}">Thực hành 9 bước →</button>
                  </div>
                </div>
              </div>
            </div>
          `;
        } else if (activeTab === 'aspects') {
          const allProfiles = Object.values(DATA.HERITAGE_PROFILES);

          if (this.profileCompareMode) {
            const pA = (hasOwnKey(DATA.HERITAGE_PROFILES, this.profileCompareA) ? DATA.HERITAGE_PROFILES[this.profileCompareA] : DATA.HERITAGE_PROFILES.song_neo);
            const pB = (hasOwnKey(DATA.HERITAGE_PROFILES, this.profileCompareB) ? DATA.HERITAGE_PROFILES[this.profileCompareB] : DATA.HERITAGE_PROFILES.han_feizi);
            sub = `
              <div class="stack-md">
                <div class="between">
                  <span class="muted">Đối chiếu song song 2 hệ tư tưởng trên cùng 10 phương diện nhận thức luận</span>
                  <button type="button" class="btn btn-sm" data-act="setProfileCompareMode" data-a="false">← Xem chi tiết 1 hồ sơ</button>
                </div>
                <div class="box grid-2">
                  <div>
                    <label class="flabel" for="hp-cmp-a">Hồ sơ A</label>
                    <select id="hp-cmp-a" class="select" data-chg="setProfileCompareA">
                      ${allProfiles.map(x => `<option value="${this.esc(x.id)}" ${x.id === pA.id ? 'selected' : ''}>${this.esc(x.name)}</option>`).join('')}
                    </select>
                  </div>
                  <div>
                    <label class="flabel" for="hp-cmp-b">Hồ sơ B</label>
                    <select id="hp-cmp-b" class="select" data-chg="setProfileCompareB">
                      ${allProfiles.map(x => `<option value="${this.esc(x.id)}" ${x.id === pB.id ? 'selected' : ''}>${this.esc(x.name)}</option>`).join('')}
                    </select>
                  </div>
                </div>
                <div class="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th class="w-18">Phương diện</th>
                        <th class="w-41">${this.esc(pA.name)}</th>
                        <th class="w-41">${this.esc(pB.name)}</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${pA.aspects.map((a, idx) => {
                        const b = pB.aspects[idx];
                        return `
                          <tr>
                            <td><strong>${a.n}. ${this.esc(a.k)}</strong></td>
                            <td class="va-top t-135 c-ink2">${this.renderSafeInlineMd(a.t)}</td>
                            <td class="va-top t-135 c-ink2">${this.renderSafeInlineMd(b ? b.t : '')}</td>
                          </tr>
                        `;
                      }).join('')}
                    </tbody>
                  </table>
                </div>
              </div>
            `;
          } else {
            const p = (hasOwnKey(DATA.HERITAGE_PROFILES, this.profileId) ? DATA.HERITAGE_PROFILES[this.profileId] : DATA.HERITAGE_PROFILES.song_neo);
            sub = `
              <div class="stack-md">
                <div class="between">
                  <div class="chip-rail">
                    ${allProfiles.map(item => `
                      <button type="button" class="btn btn-sm ${item.id === p.id ? 'btn-primary' : ''}" data-act="setProfileId" data-a="${UI.esc(item.id)}">${this.esc(item.name.split('(')[0].trim())}</button>
                    `).join('')}
                  </div>
                  <button type="button" class="btn btn-sm btn-accent" data-act="setProfileCompareMode" data-a="true">So sánh 2 hồ sơ ⇄</button>
                </div>
                <div class="between">
                  <div>
                    <div class="kicker">${this.esc(p.era)}</div>
                    <h2 class="sec-title mt-2">${this.esc(p.name)}</h2>
                  </div>
                  <div class="row">
                    <button type="button" class="btn btn-sm" data-act="openCritiqueByKey" data-a="${UI.esc(p.id)}">Phản biện hồ sơ</button>
                    <button type="button" class="btn btn-primary btn-sm" data-act="startHeritageExerciseFromProfile" data-a="${UI.esc(p.id)}">Thực hành 9 bước →</button>
                  </div>
                </div>
                <div class="stack-sm">
                  ${p.aspects.map((a, idx) => `
                    <details class="acc" ${idx < 2 || idx === 9 ? 'open' : ''}>
                      <summary><span>${a.n}. ${this.esc(a.k)}</span> ${this.badge(a.b)}</summary>
                      <p class="prose t-14">${this.renderSafeInlineMd(a.t)}</p>
                    </details>
                  `).join('')}
                </div>
                <div class="ed-sub">
                  <strong>Tài liệu đối chiếu</strong>
                  <div class="ed-list">
                  ${p.refs.map(r => `
                    <div class="ed-row py-9 gap-4 t-13">
                      <div class="between">
                        <span>${this.esc(r.cite)} ${r.sourceLevel ? this.sourceLevelNote(r.sourceLevel) : ''}</span>
                        <div class="row gap-10"><a href="https://scholar.google.com/scholar?q=${encodeURIComponent(r.q)}" target="_blank" rel="noopener noreferrer" class="fw-600">Google Scholar ↗</a>${this.safeExternalUrl(r.sepUrl) ? `<a href="${this.esc(this.safeExternalUrl(r.sepUrl))}" target="_blank" rel="noopener noreferrer" class="fw-600">SEP ↗</a>` : ''}</div>
                      </div>
                    </div>
                  `).join('')}
                  </div>
                </div>
              </div>
            `;
          }
        } else if (activeTab === 'quotes') {
          sub = `
            <div class="stack-md">
              <p class="muted t-135">Đối chiếu cả bản gốc lẫn mức độ xác thực của việc gán tên tác giả — tách giá trị tư tưởng khỏi danh tiếng cá nhân.</p>

              <div class="stack-md">
                ${DATA.HERITAGE_QUOTES.map((q, idx) => {
                  const isOpen = this.activeQuoteReflectId === q.id;
                  const savedCount = STORE.state.reflections.filter(r => r.qId === q.id).length;
                  const isFinal = idx === DATA.HERITAGE_QUOTES.length - 1;
                  return `
                    <article class="${isFinal ? 'vbar-primary' : 'vbar-soft'} stack-sm pb-10">
                      <div class="between">
                        <span class="kicker">${isFinal ? 'Câu kết · Tinh thần tự chủ tư duy' : `Trích dẫn ${idx + 1} / ${DATA.HERITAGE_QUOTES.length}`}</span>
                        ${this.badge(q.badge)}
                      </div>
                      <blockquote class="quote-display">
                        “${this.esc(q.vi)}”
                      </blockquote>
                      <div class="panel stack-sm gap-5 t-135">
                        ${q.origText && q.origText !== q.en ? `<div><strong>Nguyên văn gốc:</strong> <em>“${this.esc(q.origText)}”</em> ${this.sourceLevelNote(q.sourceLevel)}</div>` : ''}
                        <div><strong>${q.paraphraseLevel ? 'Bản tiếng Anh diễn giải mở rộng:' : 'Bản tiếng Anh:'}</strong> <em>“${this.esc(q.en)}”</em> ${q.paraphraseLevel ? this.sourceLevelNote(q.paraphraseLevel) : (!q.origText || q.origText === q.en ? this.sourceLevelNote(q.sourceLevel) : '')}</div>
                        ${q.origNote ? `<div class="muted c-ink2">${this.esc(q.origNote)}</div>` : ''}
                        <div class="muted"><strong>Tác giả / Lưu hành:</strong> ${this.esc(q.author)} · ${this.esc(q.sourceLabel)}</div>
                      </div>
                      <details class="acc">
                        <summary><span>Kiểm chứng nguồn gốc &amp; Lưu ý II-B ${q.sourceLevel ? `(${this.esc(q.sourceLevel)})` : ''}</span></summary>
                        <p class="prose t-135">${this.esc(q.verifyNote)}</p>
                        ${q.sourceLevel ? `<div class="muted t-12 mt-4">Phân loại nguồn gốc: ${this.sourceLevelNote(q.sourceLevel)}${q.paraphraseLevel ? ` · Bản mở rộng: ${this.sourceLevelNote(q.paraphraseLevel)}` : ''}</div>` : ''}
                        <div class="mt-6">
                          <a href="https://scholar.google.com/scholar?q=${encodeURIComponent(q.scholarQ)}" target="_blank" rel="noopener noreferrer" class="t-125 fw-600">Tra cứu độc lập trên Google Scholar ↗</a>
                        </div>
                      </details>
                      <div class="between pt-4">
                        <button type="button" class="btn btn-sm" data-act="toggleQuoteReflect" data-a="${UI.esc(q.id)}">${isOpen ? 'Đóng khung suy ngẫm' : `Suy ngẫm${savedCount > 0 ? ` (${savedCount})` : ''} →`}</button>
                        <button type="button" class="btn btn-sm" data-act="openCritiqueByKey" data-a="${UI.esc(q.id)}">Phản biện trích dẫn</button>
                      </div>
                      ${isOpen ? `
                        <div class="box stack-sm mt-4">
                          <label class="flabel t-135" for="hq-input-${this.esc(q.id)}">Câu hỏi tự chất vấn: ${this.esc(q.reflectQ)}</label>
                          <textarea id="hq-input-${this.esc(q.id)}" class="textarea" placeholder="Viết suy ngẫm của chính bạn...">${this.esc(this.quoteReflectDrafts[q.id] || '')}</textarea>
                          <div class="between">
                            <span class="muted">Lưu vào mục Suy ngẫm trong Nhật ký Tư duy.</span>
                            <button type="button" class="btn btn-primary btn-sm" data-act="saveQuoteReflection" data-a="${UI.esc(q.id)}">Lưu suy ngẫm</button>
                          </div>
                        </div>
                      ` : ''}
                    </article>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        } else {
          const d = this._stagedHeritageForm || STORE.state.heritageDraft;
          const rb = d.rubric || { ev: false, steel: false, hist: false, fals: false };
          const score = [rb.ev, rb.steel, rb.hist, rb.fals].filter(Boolean).length;
          const pd = this._pendingHeritageDraft;
          const pdBanner = pd ? (() => {
            const pRb = pd.rubric || { ev: false, steel: false, hist: false, fals: false };
            const pScore = [pRb.ev, pRb.steel, pRb.hist, pRb.fals].filter(Boolean).length;
            const stMap = { conditional: 'Đánh giá có điều kiện', support_cond: 'Ủng hộ có điều kiện', critique_focus: 'Phản biện trọng tâm' };
            return `
              <div id="h-pending-draft-banner" class="vbar-soft stack-sm t-125" aria-live="polite">
                <strong>Có bản nháp bài Di sản 9 bước tạm giữ trong lúc khôi phục (chưa ghi vào hồ sơ):</strong>
                <div class="muted t-12">Đối tượng: ${this.esc(pd.target || '(trống)')} · Lập trường: ${this.esc(stMap[pd.stance] || pd.stance || 'Đánh giá có điều kiện')} · ${pScore}/4 tiêu chí</div>
                <div class="row gap-6">
                  <button type="button" class="btn btn-primary btn-sm" data-act="restorePendingHeritageDraft">Đưa bản nháp vào biểu mẫu</button>
                  <button type="button" class="btn btn-sm" data-act="discardPendingHeritageDraft">Bỏ bản nháp tạm</button>
                </div>
              </div>
            `;
          })() : '';
          const presets = [
            { id: 'p1', label: 'Tống Nho' },
            { id: 'p2', label: 'Aristotle' },
            { id: 'p3', label: 'Immanuel Kant' },
            { id: 'p4', label: 'Khổng Tử' },
            { id: 'p5', label: 'Phật giáo Sơ kỳ' },
            { id: 'p6', label: 'Khắc kỷ (Stoicism)' },
            { id: 'p7', label: 'Hàn Phi Tử & Pháp gia' },
            { id: 'p8', label: 'Francis Bacon' },
            { id: 'p9', label: 'Lão–Trang (Đạo gia)' },
            { id: 'p10', label: 'Mặc Tử & Mặc gia' },
            { id: 'p11', label: 'Ibn al-Haytham' },
            { id: 'p12', label: 'Lê Quý Đôn' }
          ];

          sub = `
            <div class="stack-md">
              ${pdBanner}
              <p class="muted t-135">Không cần chọn hoàn toàn ủng hộ hay phản đối — một đánh giá có điều kiện, thấy rõ cả đóng góp lẫn giới hạn, thường chặt chẽ nhất.</p>

              <div class="chip-rail">
                <span class="muted">Chọn nhanh:</span>
                ${presets.map(pr => `<button type="button" class="chip" data-act="applyHeritagePreset" data-a="${UI.esc(pr.id)}">${pr.label}</button>`).join('')}
              </div>

              <div>
                <label class="flabel" for="h-target">Đối tượng / Học thuyết / Nhân vật bạn đánh giá</label>
                <input id="h-target" class="input" value="${this.esc(d.target)}" placeholder="Nhập bất kỳ học thuyết hoặc nhà tư tưởng nào..." />
              </div>

              <div class="grid-2">
                <div><label class="flabel" for="h-s1">1. Trình bày bằng ngôn ngữ của chính mình</label><textarea id="h-s1" class="textarea" placeholder="Tóm lược cốt lõi không chép định nghĩa...">${this.esc(d.s1)}</textarea></div>
                <div><label class="flabel" for="h-s2">2. Vấn đề học thuyết muốn giải quyết</label><textarea id="h-s2" class="textarea" placeholder="Bối cảnh thời đại và nhu cầu gốc...">${this.esc(d.s2)}</textarea></div>
                <div><label class="flabel" for="h-s3">3. Ít nhất 3 đóng góp có giá trị</label><textarea id="h-s3" class="textarea" placeholder="- Đóng góp 1&#10;- Đóng góp 2&#10;- Đóng góp 3">${this.esc(d.s3)}</textarea></div>
                <div><label class="flabel" for="h-s4">4. Ít nhất 3 vấn đề hoặc giới hạn</label><textarea id="h-s4" class="textarea" placeholder="- Giới hạn 1&#10;- Giới hạn 2&#10;- Giới hạn 3">${this.esc(d.s4)}</textarea></div>
                <div><label class="flabel" for="h-s5">5. Lập luận mạnh nhất để bảo vệ (Steelman)</label><textarea id="h-s5" class="textarea" placeholder="Phiên bản đại diện và thuyết phục nhất...">${this.esc(d.s5)}</textarea></div>
                <div><label class="flabel" for="h-s6">6. Lập luận mạnh nhất để phản biện</label><textarea id="h-s6" class="textarea" placeholder="Điểm yếu cấu trúc hoặc phản ví dụ mạnh nhất...">${this.esc(d.s6)}</textarea></div>
              </div>

              <div>
                <label class="flabel" for="h-s7">7. So sánh với một trường phái tư tưởng khác</label>
                <input id="h-s7" class="input" value="${this.esc(d.s7)}" placeholder="Điểm gặp gỡ, khác biệt và bổ sung..." />
              </div>

              <div class="panel stack-sm">
                <label class="flabel" for="h-s8">8. Đánh giá độc lập, có căn cứ của bạn</label>
                <div class="seg" role="group" aria-label="Lập trường đánh giá di sản">
                  <button type="button" id="h-stance-conditional" class="${d.stance === 'conditional' ? 'active' : ''}" aria-pressed="${d.stance === 'conditional' ? 'true' : 'false'}" data-act="setHeritageStance" data-a="conditional">Đánh giá có điều kiện (Hai chiều)</button>
                  <button type="button" id="h-stance-support_cond" class="${d.stance === 'support_cond' ? 'active' : ''}" aria-pressed="${d.stance === 'support_cond' ? 'true' : 'false'}" data-act="setHeritageStance" data-a="support_cond">Ủng hộ có điều kiện</button>
                  <button type="button" id="h-stance-critique_focus" class="${d.stance === 'critique_focus' ? 'active' : ''}" aria-pressed="${d.stance === 'critique_focus' ? 'true' : 'false'}" data-act="setHeritageStance" data-a="critique_focus">Phản biện trọng tâm</button>
                </div>
                <textarea id="h-s8" class="textarea" placeholder="Phần nào còn hữu ích hôm nay, phần nào cần điều chỉnh hoặc loại bỏ?">${this.esc(d.s8)}</textarea>
              </div>

              <div>
                <label class="flabel" for="h-s9">9. Điều kiện hoặc bằng chứng có thể khiến bạn đổi ý</label>
                <input id="h-s9" class="input" value="${this.esc(d.s9)}" placeholder="Văn bản gốc, dữ kiện lịch sử hay phản biện nào sẽ khiến bạn cập nhật?" />
              </div>

              <div class="box stack-sm">
                <div class="between">
                  <strong>Tự kiểm định Công bằng Trí tuệ (4 tiêu chí — Không chấm đồng thuận)</strong>
                  <span id="rb-score-badge" class="badge ${score === 4 ? 'b-verified' : 'b-example'}">${score}/4 tiêu chí</span>
                </div>
                <label class="check-row"><input id="rb-ev" type="checkbox" ${rb.ev ? 'checked' : ''} data-chg="syncHeritageDraft" /> <span>Đã phân biệt văn bản gốc với diễn giải hậu kỳ, không gán lời truyền miệng.</span></label>
                <label class="check-row"><input id="rb-steel" type="checkbox" ${rb.steel ? 'checked' : ''} data-chg="syncHeritageDraft" /> <span>Đã dựng phiên bản mạnh nhất (Steelman) trước khi phản biện.</span></label>
                <label class="check-row"><input id="rb-hist" type="checkbox" ${rb.hist ? 'checked' : ''} data-chg="syncHeritageDraft" /> <span>Đã đặt trong bối cảnh lịch sử nhưng không dùng bối cảnh để miễn trừ điểm mù đạo đức.</span></label>
                <label class="check-row"><input id="rb-fals" type="checkbox" ${rb.fals ? 'checked' : ''} data-chg="syncHeritageDraft" /> <span>Đã nêu rõ điều kiện cụ thể có thể làm thay đổi đánh giá của bản thân.</span></label>
              </div>

              <div class="between">
                <div class="row">
                  <button type="button" class="btn btn-sm" data-act="syncHeritageDraft" data-a="true">Lưu bản nháp</button>
                  <button type="button" class="btn btn-sm" data-act="clearHeritageDraft">Làm mới biểu mẫu</button>
                </div>
                <button type="button" class="btn btn-primary btn-sm" data-act="submitHeritageWork">Lưu vào Hồ sơ Phản biện ✓</button>
              </div>
            </div>
          `;
        }

        return `
          <div class="stack">
            <header>
              <div class="kicker">Nguyên tắc II-B · Chống giáo điều</div>
              <h1 class="page-title">Di sản Tư tưởng</h1>
              <p class="prose mt-6">Tôn trọng người đi trước nhưng không giao phó tư duy. Phân tầng 3 truyền thống lớn, đối chiếu ${Object.keys(DATA.HERITAGE_PROFILES).length} hồ sơ 10 phương diện, kiểm chứng trích dẫn và thực hành công bằng trí tuệ.</p>
            </header>
            <div class="tab-bar" role="tablist" aria-label="Phân mục Di sản Tư tưởng">
              <button type="button" id="her-tab-stratify" role="tab" tabindex="${activeTab === 'stratify' ? '0' : '-1'}" aria-controls="her-panel" aria-selected="${activeTab === 'stratify' ? 'true' : 'false'}" class="tab-btn ${activeTab === 'stratify' ? 'active' : ''}" data-act="setHeritageTab" data-a="stratify">A. Phân tầng</button>
              <button type="button" id="her-tab-aspects" role="tab" tabindex="${activeTab === 'aspects' ? '0' : '-1'}" aria-controls="her-panel" aria-selected="${activeTab === 'aspects' ? 'true' : 'false'}" class="tab-btn ${activeTab === 'aspects' ? 'active' : ''}" data-act="setHeritageTab" data-a="aspects">B. 10 phương diện (${Object.keys(DATA.HERITAGE_PROFILES).length})</button>
              <button type="button" id="her-tab-quotes" role="tab" tabindex="${activeTab === 'quotes' ? '0' : '-1'}" aria-controls="her-panel" aria-selected="${activeTab === 'quotes' ? 'true' : 'false'}" class="tab-btn ${activeTab === 'quotes' ? 'active' : ''}" data-act="setHeritageTab" data-a="quotes">C. Trích dẫn (${DATA.HERITAGE_QUOTES.length})</button>
              <button type="button" id="her-tab-exercise" role="tab" tabindex="${activeTab === 'exercise' ? '0' : '-1'}" aria-controls="her-panel" aria-selected="${activeTab === 'exercise' ? 'true' : 'false'}" class="tab-btn ${activeTab === 'exercise' ? 'active' : ''}" data-act="setHeritageTab" data-a="exercise">D. Bài tập 9 bước</button>
            </div>
            <div id="her-panel" role="tabpanel" aria-labelledby="her-tab-${this.esc(activeTab)}">
              ${sub}
            </div>
          </div>
        `;
      },

      selectHeritageTradition(tradId) {
        const trad = hasOwnKey(DATA.HERITAGE_TRADITIONS, tradId) ? DATA.HERITAGE_TRADITIONS[tradId] : null;
        if (!trad) return;
        this.heritageTraditionId = tradId;
        this.heritageLayerId = trad.layers[0].id;
        this.render();
      },

      startHeritageExercise(layerId) {
        let found = null;
        for (const tr of Object.values(DATA.HERITAGE_TRADITIONS)) {
          const ly = tr.layers.find(x => x.id === layerId);
          if (ly) { found = ly; break; }
        }
        if (found) STORE.state.heritageDraft.target = found.title;
        STORE.save();
        this.heritageTab = 'exercise';
        this.syncHash(false);
        this.render();
        window.scrollTo(0, 0);
      },

      startHeritageExerciseFromProfile(pid) {
        const p = hasOwnKey(DATA.HERITAGE_PROFILES, pid) ? DATA.HERITAGE_PROFILES[pid] : null;
        if (p) STORE.state.heritageDraft.target = p.name;
        STORE.save();
        this.heritageTab = 'exercise';
        this.syncHash(false);
        this.render();
        window.scrollTo(0, 0);
      },

      toggleQuoteReflect(qId) {
        this.flushActiveInputs();
        this.activeQuoteReflectId = this.activeQuoteReflectId === qId ? null : qId;
        this.render();
      },

      saveQuoteReflection(qId) {
        if (typeof this.blockIfRestorePending === 'function' && this.blockIfRestorePending()) return;
        const q = DATA.HERITAGE_QUOTES.find(x => x.id === qId);
        const text = (document.getElementById('hq-input-' + qId)?.value || '').trim();
        if (!text) {
          this.toast('Hãy viết suy ngẫm của bạn trước khi lưu.');
          return;
        }
        STORE.state.reflections.unshift({
          id: STORE.uid('rf'),
          date: STORE.localDateKey(),
          qId,
          question: q ? `[${q.author}] ${q.reflectQ}` : 'Suy ngẫm trích dẫn',
          answer: text
        });
        delete this.quoteReflectDrafts[qId];
        STORE.save();
        this.activeQuoteReflectId = null;
        this.toast('Đã lưu suy ngẫm vào Nhật ký Tư duy!');
        this.render();
      },

      applyHeritagePreset(pid) {
        const map = {
          p1: 'Tống Nho (Trình Chu Lý học)',
          p2: 'Aristotle (Logic & Politics)',
          p3: 'Immanuel Kant (Đạo đức học nghĩa vụ)',
          p4: 'Khổng Tử & Luận Ngữ',
          p5: 'Phật giáo Sơ kỳ & Kinh Kalama',
          p6: 'Chủ nghĩa Khắc kỷ (Stoicism)',
          p7: 'Hàn Phi Tử & Pháp gia',
          p8: 'Francis Bacon (The Advancement of Learning)',
          p9: 'Lão Tử, Trang Tử & Đạo gia (Daoism)',
          p10: 'Mặc Tử & Mặc gia (Tam biểu & Hậu Mặc)',
          p11: 'Ibn al-Haytham (Alhazen · Kitab al-Manazir)',
          p12: 'Lê Quý Đôn (Khảo biện & Vân đài loại ngữ)'
        };
        const targetVal = map[pid] || '';
        if ((typeof STORE !== 'undefined' && STORE && STORE._pendingImportCount > 0) || this._stagedHeritageForm) {
          const cap = this.captureHeritageFormDraft();
          cap.target = targetVal;
          this._pendingHeritageDraft = cap;
          if (this._stagedHeritageForm) this._stagedHeritageForm = JSON.parse(JSON.stringify(cap));
          const el = document.getElementById('h-target');
          if (el) el.value = targetVal;
          return;
        }
        this.syncHeritageDraft(false);
        STORE.state.heritageDraft.target = targetVal;
        STORE.save();
        this.render();
      },

      captureHeritageFormDraft(overrideStance) {
        const g = id => document.getElementById(id)?.value;
        const c = id => document.getElementById(id)?.checked;
        const base = this._stagedHeritageForm || this._pendingHeritageDraft || STORE.state.heritageDraft || STORE.defaults().heritageDraft;
        const activeStanceBtn = document.querySelector('#her-panel [data-act="setHeritageStance"].active');
        const stance = overrideStance || (activeStanceBtn && activeStanceBtn.dataset.a) || base.stance || 'conditional';
        const out = {
          target: g('h-target') !== undefined ? g('h-target') : (base.target || ''),
          stance,
          rubric: {
            ev: c('rb-ev') !== undefined ? !!c('rb-ev') : !!(base.rubric && base.rubric.ev),
            steel: c('rb-steel') !== undefined ? !!c('rb-steel') : !!(base.rubric && base.rubric.steel),
            hist: c('rb-hist') !== undefined ? !!c('rb-hist') : !!(base.rubric && base.rubric.hist),
            fals: c('rb-fals') !== undefined ? !!c('rb-fals') : !!(base.rubric && base.rubric.fals)
          }
        };
        ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9'].forEach(k => {
          const v = g('h-' + k);
          out[k] = v !== undefined ? v : (base[k] || '');
        });
        return out;
      },

      restorePendingHeritageDraft() {
        if (!this._pendingHeritageDraft) return;
        this._stagedHeritageForm = JSON.parse(JSON.stringify(this._pendingHeritageDraft));
        this.heritageTab = 'exercise';
        this.render();
        this.toast('Đã đưa bản nháp Di sản vào biểu mẫu (chưa ghi vào hồ sơ — hãy bấm Lưu để xác nhận).');
      },

      discardPendingHeritageDraft() {
        this._pendingHeritageDraft = null;
        this._stagedHeritageForm = null;
        this.render();
        this.toast('Đã bỏ bản nháp Di sản tạm.');
      },

      clearHeritageDraft() {
        if (typeof this.blockIfRestorePending === 'function' && this.blockIfRestorePending()) return;
        this._stagedHeritageForm = null;
        STORE.state.heritageDraft = STORE.defaults().heritageDraft;
        STORE.state.heritageDraft.target = '';
        STORE.save();
        this.toast('Đã làm mới biểu mẫu 9 bước.');
        this.render();
      },

      setHeritageStance(st) {
        if (typeof STORE !== 'undefined' && STORE && STORE._pendingImportCount > 0) {
          this._pendingHeritageDraft = this.captureHeritageFormDraft(st);
          ['conditional', 'support_cond', 'critique_focus'].forEach(k => {
            const btn = document.getElementById('h-stance-' + k);
            if (btn) {
              btn.classList.toggle('active', k === st);
              btn.setAttribute('aria-pressed', k === st ? 'true' : 'false');
            }
          });
          return;
        }
        if (this._stagedHeritageForm) {
          this._stagedHeritageForm = this.captureHeritageFormDraft(st);
          this._pendingHeritageDraft = JSON.parse(JSON.stringify(this._stagedHeritageForm));
          this.render({ preserveFocus: true });
          return;
        }
        this.syncHeritageDraft(false);
        STORE.state.heritageDraft.stance = st;
        STORE.save({ light: true });
        this.render({ preserveFocus: true });
      },

      setHeritageTab(tab) {
        this.flushActiveInputs();
        this.heritageTab = tab;
        this.syncHash(false);
        this.render();
      },

      syncHeritageDraft(notify, opts) {
        const commitStaged = !!(opts && opts.commitStaged);
        if (typeof STORE !== 'undefined' && STORE && STORE._pendingImportCount > 0) {
          this._pendingHeritageDraft = this.captureHeritageFormDraft();
          const badge = document.getElementById('rb-score-badge');
          if (badge) {
            const rb = this._pendingHeritageDraft.rubric;
            const score = [rb.ev, rb.steel, rb.hist, rb.fals].filter(Boolean).length;
            badge.textContent = `${score}/4 tiêu chí`;
            badge.className = `badge ${score === 4 ? 'b-verified' : 'b-example'}`;
          }
          if (notify && typeof this.blockIfRestorePending === 'function') this.blockIfRestorePending();
          return;
        }
        if (this._stagedHeritageForm && !notify && !commitStaged) {
          this._stagedHeritageForm = this.captureHeritageFormDraft();
          this._pendingHeritageDraft = JSON.parse(JSON.stringify(this._stagedHeritageForm));
          const badge = document.getElementById('rb-score-badge');
          if (badge) {
            const rb = this._stagedHeritageForm.rubric;
            const score = [rb.ev, rb.steel, rb.hist, rb.fals].filter(Boolean).length;
            badge.textContent = `${score}/4 tiêu chí`;
            badge.className = `badge ${score === 4 ? 'b-verified' : 'b-example'}`;
          }
          return;
        }
        const captured = this.captureHeritageFormDraft();
        const d = STORE.state.heritageDraft;
        let changed = false;
        if (captured.target !== d.target) { d.target = captured.target; changed = true; }
        if (captured.stance !== d.stance) { d.stance = captured.stance; changed = true; }
        ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9'].forEach(k => {
          if (captured[k] !== d[k]) { d[k] = captured[k]; changed = true; }
        });
        const prevRb = d.rubric || { ev: false, steel: false, hist: false, fals: false };
        const nextRb = captured.rubric;
        if (nextRb.ev !== !!prevRb.ev || nextRb.steel !== !!prevRb.steel || nextRb.hist !== !!prevRb.hist || nextRb.fals !== !!prevRb.fals) {
          changed = true;
        }
        d.rubric = nextRb;
        const badge = document.getElementById('rb-score-badge');
        if (badge) {
          const score = [d.rubric.ev, d.rubric.steel, d.rubric.hist, d.rubric.fals].filter(Boolean).length;
          badge.textContent = `${score}/4 tiêu chí`;
          badge.className = `badge ${score === 4 ? 'b-verified' : 'b-example'}`;
        }
        if (notify || commitStaged) {
          this._stagedHeritageForm = null;
          this._pendingHeritageDraft = null;
        }
        if (changed || notify) STORE.save();
        if (notify) this.toast('Đã lưu bản nháp.');
      },

      submitHeritageWork() {
        if (typeof STORE !== 'undefined' && STORE && STORE._pendingImportCount > 0) {
          this._pendingHeritageDraft = this.captureHeritageFormDraft();
          if (typeof this.blockIfRestorePending === 'function') this.blockIfRestorePending();
          return;
        }
        const preview = this.captureHeritageFormDraft();
        if (!preview.target.trim() || !preview.s1.trim() || !preview.s8.trim()) {
          this.toast('Vui lòng điền tối thiểu Đối tượng, Bước 1 và Bước 8.');
          return;
        }
        this.syncHeritageDraft(false, { commitStaged: true });
        const d = STORE.state.heritageDraft;
        STORE.state.heritageWorks.unshift({
          id: STORE.uid('hw'),
          date: STORE.localDateKey(),
          data: JSON.parse(JSON.stringify(d))
        });
        this._pendingHeritageDraft = null;
        this._stagedHeritageForm = null;
        STORE.save();
        this.toast('Đã lưu bài phân tích 9 bước vào Hồ sơ Phản biện!');
        this.render();
      }
});
