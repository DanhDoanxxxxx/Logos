'use strict';

/* =========================================================================
   UI (6/6): Thư viện Tri thức, Nhật ký Hiệu chỉnh, Ôn tập Chủ động & Khởi chạy
   ========================================================================= */
Object.assign(UI, {
      /* =======================================================================
         VIEW 6: THƯ VIỆN TRI THỨC (CONCEPTS — SEARCH, FILTER, CROSS-LINKS)
         ======================================================================= */
      getConceptLinks(concept) {
        const ids = new Set(Array.isArray(concept.links) ? concept.links : []);
        DATA.CONCEPTS.forEach(other => {
          if (other.id !== concept.id && Array.isArray(other.links) && other.links.includes(concept.id)) {
            ids.add(other.id);
          }
        });
        return Array.from(ids).map(id => DATA.CONCEPTS.find(x => x.id === id)).filter(Boolean);
      },

      renderLibraryCards() {
        const q = this.normVi(this.libSearch);
        const list = DATA.CONCEPTS.filter(c => {
          const okCat = this.libCat === 'Tất cả' || c.cat === this.libCat;
          const okQ = !q || this.normVi([c.vi, c.en, c.origin, c.mech, c.confused].join(' ')).includes(q);
          return okCat && okQ;
        });
        const hasFilter = this.libCat !== 'Tất cả' || !!q;
        if (list.length === 0) {
          return `<div class="vbar-soft between"><span class="muted">Không tìm thấy khái niệm phù hợp.</span>${hasFilter ? '<button type="button" class="btn btn-sm" data-act="clearLibFilters">Xóa bộ lọc</button>' : ''}</div>`;
        }
        const statusRow = hasFilter
          ? `<div class="between muted" style="font-size:12.5px;"><span>Đang hiển thị <strong>${list.length}</strong> / ${DATA.CONCEPTS.length} khái niệm</span><button type="button" class="link-btn" data-act="clearLibFilters">Xóa bộ lọc</button></div>`
          : '';
        return statusRow + `<div class="ed-list">` + list.map(c => `
          <article class="ed-row">
            <div class="between">
              <span class="ed-meta" style="color:var(--accent);">${this.esc(c.cat)}</span>
              <span class="ed-meta">${this.esc(c.en)}</span>
            </div>
            <h3 style="font-size:18.5px;">${this.esc(c.vi)}</h3>
            <p class="prose" style="font-size:14px;"><strong>Vấn đề nó giải quyết:</strong> ${this.esc(c.origin)}</p>
            <p class="prose" style="font-size:14px;"><strong>Cơ chế cốt lõi:</strong> ${this.esc(c.mech)}</p>
            <p class="muted"><strong>Dễ nhầm lẫn với:</strong> ${this.esc(c.confused)}</p>
            <div class="between" style="padding-top:4px;">
              <div class="row" style="gap:5px;">
                <span class="muted" style="font-size:11.5px;">Liên kết:</span>
                ${this.getConceptLinks(c).map(t => `<button type="button" class="chip" data-act="jumpConcept" data-a="${this.esc(t.id)}">${this.esc(t.vi.split('(')[0].trim())}</button>`).join('')}
              </div>
              <div class="row">
                ${c.lessonId ? `<button type="button" class="btn btn-sm" data-act="openLesson" data-a="${UI.esc(c.lessonId)}">Bài ${this.esc(c.lessonId)}</button>` : ''}
                ${c.cat === 'Di sản tư tưởng' ? `<button type="button" class="btn btn-sm" data-act="navigate" data-a="heritage">Di sản</button>` : ''}
                <button type="button" class="btn btn-sm" data-act="openCritiqueByKey" data-a="concept:${this.esc(c.id)}">Phản biện</button>
              </div>
            </div>
          </article>
        `).join('') + `</div>`;
      },

      renderKnowledgeGraph() {
        const q = this.normVi(this.libSearch);
        const baseCats = ['Logic', 'Ngụy biện', 'Thiên kiến', 'Tâm lý nhận thức', 'Nhận thức luận', 'Khoa học', 'Truyền thông', 'Xác suất & Quyết định', 'Di sản tư tưởng'];
        const extraCats = Array.from(new Set(DATA.CONCEPTS.map(c => c.cat).filter(cat => cat && !baseCats.includes(cat))));
        const catList = baseCats.concat(extraCats);
        const palette = ['#2563EB', '#DC2626', '#D97706', '#7C3AED', '#0F766E', '#059669', '#0284C7', '#4F46E5', '#9333EA', '#BE185D', '#0D9488'];
        const catColor = Object.fromEntries(catList.map((c, i) => [c, palette[i % palette.length]]));

        const W = 860, H = 640, cx = W / 2, cy = H / 2;
        const byCat = {};
        catList.forEach(c => { byCat[c] = []; });
        DATA.CONCEPTS.forEach(c => {
          if (!byCat[c.cat]) byCat[c.cat] = [];
          byCat[c.cat].push(c);
        });

        // Chia góc tỷ lệ theo số lượng khái niệm từng nhóm + rải nhiều vòng đồng tâm + giãn va chạm tất định
        const activeCats = catList.filter(cat => (byCat[cat] || []).length > 0);
        const weights = activeCats.map(cat => Math.max(4, (byCat[cat] || []).length));
        const totalWeight = weights.reduce((a, b) => a + b, 0) || 1;
        const catGap = 0.09;
        const usableArc = Math.max(Math.PI, Math.PI * 2 - activeCats.length * catGap);

        const pos = {};
        const catLabels = [];
        let cursorAngle = -Math.PI / 2;
        activeCats.forEach((cat, ci) => {
          const items = (byCat[cat] || []).slice().sort((a, b) => this.getConceptLinks(b).length - this.getConceptLinks(a).length);
          const span = usableArc * (weights[ci] / totalWeight);
          const midAngle = cursorAngle + span / 2;
          const color = hasOwnKey(catColor, cat) ? catColor[cat] : '#2C4A63';
          catLabels.push({
            cat,
            color,
            x: cx + Math.cos(midAngle) * 292,
            y: cy + Math.sin(midAngle) * 292
          });

          // Rải nút theo nhiều vòng bán kính tùy số lượng nút trong nhóm
          const rings = items.length <= 5 ? [168, 224]
            : items.length <= 10 ? [130, 186, 238]
            : [112, 158, 204, 248];
          const buckets = rings.map(() => []);
          items.forEach((c, idx) => {
            const deg = this.getConceptLinks(c).length;
            if (deg >= 7 && buckets[0].length < Math.max(2, Math.ceil(items.length / rings.length))) {
              buckets[0].push({ c, deg });
            } else {
              // Ưu tiên vòng ngoài có chu vi lớn hơn
              const ringIdx = (idx % (rings.length - 1)) + 1;
              buckets[Math.min(rings.length - 1, ringIdx)].push({ c, deg });
            }
          });
          buckets.forEach((bucket, ri) => {
            const radius = rings[ri];
            const padSpan = span * 0.86;
            const startA = midAngle - padSpan / 2;
            bucket.forEach(({ c, deg }, bi) => {
              const frac = bucket.length > 1 ? bi / (bucket.length - 1) : 0.5;
              const angle = startA + frac * padSpan;
              pos[c.id] = {
                x: cx + Math.cos(angle) * radius,
                y: cy + Math.sin(angle) * radius,
                color,
                deg
              };
            });
          });
          cursorAngle += span + catGap;
        });

        // Khử chồng lấn tất định (đảm bảo mọi cặp nút cách nhau >= 22px)
        const nodeIds = Object.keys(pos);
        const minDist = 22;
        for (let iter = 0; iter < 36; iter++) {
          let moved = false;
          for (let i = 0; i < nodeIds.length; i++) {
            const a = pos[nodeIds[i]];
            for (let j = i + 1; j < nodeIds.length; j++) {
              const b = pos[nodeIds[j]];
              let dx = b.x - a.x;
              let dy = b.y - a.y;
              let d = Math.hypot(dx, dy);
              if (d < minDist) {
                if (d < 0.01) { dx = 1; dy = 0.5; d = Math.hypot(dx, dy); }
                const push = (minDist - d) / 2 + 0.25;
                const ux = dx / d, uy = dy / d;
                a.x -= ux * push; a.y -= uy * push;
                b.x += ux * push; b.y += uy * push;
                moved = true;
              }
            }
          }
          for (let i = 0; i < nodeIds.length; i++) {
            const p = pos[nodeIds[i]];
            p.x = Math.max(48, Math.min(W - 48, p.x));
            p.y = Math.max(48, Math.min(H - 48, p.y));
          }
          if (!moved) break;
        }
        nodeIds.forEach(id => {
          pos[id].x = Math.round(pos[id].x);
          pos[id].y = Math.round(pos[id].y);
        });

        const matchedSet = new Set(DATA.CONCEPTS.filter(c => {
          const okCat = this.libCat === 'Tất cả' || c.cat === this.libCat;
          const okQ = !q || this.normVi([c.vi, c.en, c.origin, c.mech, c.confused].join(' ')).includes(q);
          return okCat && okQ;
        }).map(c => c.id));

        const hasFilter = this.libCat !== 'Tất cả' || !!q;
        let sel = DATA.CONCEPTS.find(c => c.id === this.graphSelectedId) || DATA.CONCEPTS[0];
        if (hasFilter && matchedSet.size > 0 && !matchedSet.has(sel.id)) {
          const firstMatch = DATA.CONCEPTS.find(c => matchedSet.has(c.id));
          if (firstMatch) { sel = firstMatch; this.graphSelectedId = firstMatch.id; }
        }
        const selNeighbors = new Set(this.getConceptLinks(sel).map(n => n.id));

        // Deduplicated undirected edges
        const seenEdges = new Set();
        const edgeSvg = [];
        DATA.CONCEPTS.forEach(c => {
          this.getConceptLinks(c).forEach(nb => {
            const key = c.id < nb.id ? `${c.id}|${nb.id}` : `${nb.id}|${c.id}`;
            if (seenEdges.has(key) || !pos[c.id] || !pos[nb.id]) return;
            seenEdges.add(key);
            const isHi = c.id === sel.id || nb.id === sel.id;
            const isDim = hasFilter && (!matchedSet.has(c.id) || !matchedSet.has(nb.id)) && !isHi;
            edgeSvg.push(`<line x1="${pos[c.id].x}" y1="${pos[c.id].y}" x2="${pos[nb.id].x}" y2="${pos[nb.id].y}" class="kg-edge ${isHi ? 'hi' : isDim ? 'dim' : ''}" />`);
          });
        });

        const nodeSvg = DATA.CONCEPTS.map(c => {
          const p = pos[c.id];
          if (!p) return '';
          const isSel = c.id === sel.id;
          const isNb = selNeighbors.has(c.id);
          const isDim = hasFilter ? !matchedSet.has(c.id) : false;
          const r = isSel ? 9 : isNb ? 7.5 : Math.min(8, 4.5 + p.deg * 0.45);
          const shortName = c.vi.split('(')[0].trim();
          const showLbl = isSel || isNb || (hasFilter && matchedSet.has(c.id) && matchedSet.size <= 14);
          return `
            <g class="kg-node ${isSel ? 'selected' : ''} ${isDim ? 'dim' : ''}" tabindex="0" role="button" aria-label="${this.esc(c.vi)}" data-act="selectGraphConcept" data-a="${this.esc(c.id)}">
              <circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${p.color}"><title>${this.esc(c.vi)} (${this.esc(c.cat)})</title></circle>
              ${showLbl ? `<text x="${p.x}" y="${p.y - r - 4}" text-anchor="middle" class="kg-label">${this.esc(shortName.length > 22 ? shortName.slice(0, 20) + '…' : shortName)}</text>` : ''}
            </g>`;
        }).join('');

        const catSvg = catLabels.map(cl =>
          `<text x="${Math.round(cl.x)}" y="${Math.round(cl.y)}" text-anchor="middle" class="kg-cat-lbl" fill="${cl.color}">${this.esc(cl.cat)}</text>`
        ).join('');

        const links = this.getConceptLinks(sel);
        return `
          <div class="stack-md">
            <div class="graph-wrap">
              <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Bản đồ liên kết ${DATA.CONCEPTS.length} khái niệm tư duy trong LOGOS">
                ${edgeSvg.join('')}
                ${nodeSvg}
                ${catSvg}
              </svg>
              <div class="between muted" style="font-size:12px; margin-top:6px;">
                <span>Đang hiển thị ${matchedSet.size}/${DATA.CONCEPTS.length} khái niệm · ${seenEdges.size} liên kết hai chiều</span>
                <span>Nhấn vào nút bất kỳ để xem chi tiết &amp; mạng liên kết</span>
              </div>
            </div>

            <article class="vbar-primary stack-sm">
              <div class="between">
                <span class="ed-meta" style="color:var(--accent);">${this.esc(sel.cat)}</span>
                <span class="ed-meta">${this.esc(sel.en)}</span>
              </div>
              <h3 style="font-size:19px;">${this.esc(sel.vi)}</h3>
              <p class="prose" style="font-size:14px;"><strong>Vấn đề nó giải quyết:</strong> ${this.esc(sel.origin)}</p>
              <p class="prose" style="font-size:14px;"><strong>Cơ chế cốt lõi:</strong> ${this.esc(sel.mech)}</p>
              <p class="muted"><strong>Dễ nhầm lẫn với:</strong> ${this.esc(sel.confused)}</p>
              <div class="between" style="padding-top:4px;">
                <div class="row" style="gap:5px;">
                  <span class="muted" style="font-size:11.5px;">Liên kết (${links.length}):</span>
                  ${links.map(t => `<button type="button" class="chip" data-act="selectGraphConcept" data-a="${this.esc(t.id)}">${this.esc(t.vi.split('(')[0].trim())}</button>`).join('')}
                </div>
                <div class="row">
                  ${sel.lessonId ? `<button type="button" class="btn btn-sm" data-act="openLesson" data-a="${UI.esc(sel.lessonId)}">Bài ${this.esc(sel.lessonId)}</button>` : ''}
                  ${sel.cat === 'Di sản tư tưởng' ? `<button type="button" class="btn btn-sm" data-act="navigate" data-a="heritage">Di sản</button>` : ''}
                  <button type="button" class="btn btn-sm" data-act="openCritiqueByKey" data-a="concept:${this.esc(sel.id)}">Phản biện</button>
                </div>
              </div>
            </article>
          </div>
        `;
      },

      selectGraphConcept(conceptId) {
        if (!DATA.CONCEPTS.find(c => c.id === conceptId)) return;
        this.graphSelectedId = conceptId;
        const box = document.getElementById('lib-results');
        if (box && this.libViewMode === 'graph') box.innerHTML = this.renderKnowledgeGraph();
        else this.render();
      },

      setLibViewMode(mode) {
        this.libViewMode = mode === 'graph' ? 'graph' : 'list';
        this.syncHash(false);
        this.render();
      },

      viewLibrary() {
        const baseCats = ['Logic', 'Ngụy biện', 'Thiên kiến', 'Tâm lý nhận thức', 'Nhận thức luận', 'Khoa học', 'Truyền thông', 'Xác suất & Quyết định', 'Di sản tư tưởng'];
        const extraCats = Array.from(new Set(DATA.CONCEPTS.map(c => c.cat).filter(cat => cat && !baseCats.includes(cat))));
        const cats = ['Tất cả'].concat(baseCats, extraCats);
        return `
          <div class="stack">
            <header class="between">
              <div>
                <div class="kicker">Liên kết khái niệm</div>
                <h1 class="page-title">Thư viện Tri thức</h1>
              </div>
              <div class="seg">
                <button type="button" class="${this.libViewMode === 'list' ? 'active' : ''}" data-act="setLibViewMode" data-a="list">Danh sách (${DATA.CONCEPTS.length})</button>
                <button type="button" class="${this.libViewMode === 'graph' ? 'active' : ''}" data-act="setLibViewMode" data-a="graph">Bản đồ Khái niệm (SVG)</button>
              </div>
            </header>
            <p class="prose" style="margin-top:-12px;">Mỗi khái niệm trình bày vấn đề gốc mà nó giải quyết, cơ chế cốt lõi, khái niệm dễ nhầm lẫn và liên kết chéo sang các khái niệm liên quan.</p>

            <div class="stack-sm">
              <input id="lib-search" class="input" type="search" value="${this.esc(this.libSearch)}" data-in="setLibSearch" placeholder="Tìm có dấu hoặc không dấu theo tên Việt, Anh hoặc cơ chế..." />
              <div class="row">
                ${cats.map(cat => `<button type="button" class="btn btn-sm ${this.libCat === cat ? 'btn-primary' : ''}" data-act="setLibCat" data-a="${this.esc(cat)}">${this.esc(cat)}</button>`).join('')}
              </div>
            </div>

            <div id="lib-results" class="stack-md">
              ${this.libViewMode === 'graph' ? this.renderKnowledgeGraph() : this.renderLibraryCards()}
            </div>
          </div>
        `;
      },

      /* Update only #lib-results so Vietnamese IME composition is never broken */
      setLibSearch(v) {
        this.libSearch = v;
        const box = document.getElementById('lib-results');
        if (box) box.innerHTML = this.libViewMode === 'graph' ? this.renderKnowledgeGraph() : this.renderLibraryCards();
      },

      jumpConcept(conceptId) {
        const target = DATA.CONCEPTS.find(x => x.id === conceptId);
        if (!target) return;
        this.libCat = 'Tất cả';
        this.libSearch = target.vi.split('(')[0].trim();
        this.syncHash(false);
        this.render();
      },

      renderRecallHeatmap() {
        const log = (STORE.state && STORE.state.reviewLog) || {};
        const totalReviews = Object.values(STORE.state.recallState || {}).reduce((s, r) => s + Number(r.reviews || 0), 0);
        const stabs = Object.values(STORE.state.recallState || {}).map(r => Number(r.stability || r.days || 1));
        const avgStab = stabs.length ? (stabs.reduce((a, b) => a + b, 0) / stabs.length).toFixed(1) : '0';
        const streakDays = STORE.getReviewStreak();

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const cells = [];
        const weeks = 13;
        const totalDays = weeks * 7;
        const cellSize = 14, gap = 3, step = cellSize + gap;

        for (let i = 0; i < totalDays; i++) {
          const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (totalDays - 1) + i);
          const key = STORE.localDateKey(d.getTime());
          const cnt = Number(log[key] || 0);
          const lvl = cnt === 0 ? 'hm-0' : cnt <= 2 ? 'hm-1' : cnt <= 5 ? 'hm-2' : 'hm-3';
          const col = Math.floor(i / 7);
          const row = i % 7;
          const x = col * step + 2;
          const y = row * step + 2;
          cells.push(`<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" rx="2.5" class="${lvl}"><title>${key}: ${cnt} lượt ôn</title></rect>`);
        }

        const svgW = weeks * step + 4;
        const svgH = 7 * step + 4;
        return `
          <div class="panel heatmap-wrap">
            <div class="between" style="font-size:12.5px;">
              <strong>Nhịp ôn tập 91 ngày gần nhất (SM-2 / FSRS-lite)</strong>
              <span class="mono muted">Chuỗi: <strong>${streakDays} ngày</strong> · Tổng ôn: <strong>${totalReviews}</strong> · Độ bền TB: <strong>${avgStab} ngày</strong></span>
            </div>
            <svg viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="Biểu đồ nhiệt hoạt động ôn tập 91 ngày gần nhất">
              ${cells.join('')}
            </svg>
            <div class="between muted" style="font-size:11.5px;">
              <span>13 tuần qua (di chuột vào ô để xem ngày)</span>
              <span>Ít ■ ■ ■ Nhiều</span>
            </div>
          </div>
        `;
      },

      /* =======================================================================
         VIEW 7: NHẬT KÝ & ÔN TẬP (4 SUB-TABS)
         ======================================================================= */
      viewJournal() {
        let sub = '';

        if (this.journalTab === 'beliefs') {
          sub = `
            <div class="stack-md">
              <div class="box stack-sm">
                <h3 style="font-size:18px;">Ghi nhận một lần Hiệu chỉnh Niềm tin</h3>
                <input id="j-topic" class="input" value="${this.esc(this.journalDraft.topic)}" placeholder="Chủ đề / Vấn đề..." />
                <div class="grid-2">
                  <div class="stack-sm" style="gap:5px;">
                    <input id="j-before" class="input" value="${this.esc(this.journalDraft.before)}" placeholder="Niềm tin ban đầu..." />
                    <div class="between"><span class="muted">Độ chắc chắn ban đầu:</span><strong id="j-bc-v" class="mono">${this.journalDraft.beforeConf}%</strong></div>
                    <input id="j-bc" type="range" min="0" max="100" step="5" value="${this.journalDraft.beforeConf}" data-in="syncSliderLabel" data-a="j-bc-v" />
                  </div>
                  <div class="stack-sm" style="gap:5px;">
                    <input id="j-after" class="input" value="${this.esc(this.journalDraft.after)}" placeholder="Niềm tin sau cập nhật..." />
                    <div class="between"><span class="muted">Độ chắc chắn mới:</span><strong id="j-ac-v" class="mono">${this.journalDraft.afterConf}%</strong></div>
                    <input id="j-ac" type="range" min="0" max="100" step="5" value="${this.journalDraft.afterConf}" data-in="syncSliderLabel" data-a="j-ac-v" />
                  </div>
                </div>
                <input id="j-ev" class="input" value="${this.esc(this.journalDraft.evidence)}" placeholder="Bằng chứng hoặc lập luận mới..." />
                <input id="j-fals" class="input" value="${this.esc(this.journalDraft.falsifier)}" placeholder="Điều kiện nào trong tương lai sẽ tiếp tục làm bạn đổi ý?" />
                <div style="text-align:right;"><button type="button" class="btn btn-primary btn-sm" data-act="addJournal">Lưu vào Nhật ký</button></div>
              </div>

              ${this.renderCalibrationSummary()}

              <div class="stack-sm">
                <h3 style="font-size:17px;">Lịch sử Hiệu chỉnh Niềm tin (${STORE.state.journal.length})</h3>
                <div class="ed-list">
                ${STORE.state.journal.map(item => `
                  <div class="ed-row" style="gap:6px;">
                    <div class="between">
                      <strong>${this.esc(item.topic)}</strong>
                      <div class="row"><span class="ed-meta">${this.esc(item.date)}</span><button type="button" class="btn btn-sm" data-act="deleteJournal" data-a="${UI.esc(item.id)}">Xóa</button></div>
                    </div>
                    <div class="grid-2" style="font-size:13.5px;">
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
                  <h3 style="font-size:17px;">Suy ngẫm (${STORE.state.reflections.length})</h3>
                  <div class="row">
                    <button type="button" class="btn btn-sm" data-act="navigate" data-a="manifesto">6 câu khởi đầu</button>
                    <button type="button" class="btn btn-sm" data-act="navigate" data-a="heritage" data-b="quotes">5 trích dẫn</button>
                  </div>
                </div>
                ${STORE.state.reflections.length === 0
                  ? '<p class="muted">Chưa có suy ngẫm nào. Mở 6 câu hỏi ở trang Tư tưởng &amp; Khởi nguyên để bắt đầu.</p>'
                  : `<div class="ed-list">${STORE.state.reflections.map(r => `
                    <div class="ed-row" style="gap:4px;">
                      <div class="between">
                        <strong style="font-size:14px;">${this.esc(r.question)}</strong>
                        <div class="row"><span class="ed-meta">${this.esc(r.date)}</span><button type="button" class="btn btn-sm" data-act="deleteReflection" data-a="${UI.esc(r.id)}">Xóa</button></div>
                      </div>
                      <p class="prose" style="font-size:14px;">${this.esc(r.answer)}</p>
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
                  <h3 style="font-size:18px;">Phản biện Bài học &amp; Phản hồi AI (${STORE.state.critiques.length})</h3>
                  <button type="button" class="btn btn-sm" data-act="openCritiqueByKey" data-a="general">+ Viết phản biện mới</button>
                </div>
                ${STORE.state.critiques.length === 0
                  ? '<p class="muted">Chưa có bản ghi nào. Bạn có thể bấm “Phản biện bài học này” hoặc “Phản biện phản hồi AI này” ở bất kỳ bài học hoặc phòng thí nghiệm nào.</p>'
                  : STORE.state.critiques.map(c => `
                    <div class="vbar-soft stack-sm" style="gap:5px;">
                      <div class="between">
                        <strong>${this.esc(c.target)}</strong>
                        <div class="row"><span class="badge b-debated">${this.esc(c.type)}</span><button type="button" class="btn btn-sm" data-act="deleteCritique" data-a="${UI.esc(c.id)}">Xóa</button></div>
                      </div>
                      <p class="prose" style="font-size:14px;">${this.esc(c.body)}</p>
                      <span class="mono muted" style="font-size:11px;">${this.esc(c.date)}</span>
                    </div>
                  `).join('')
                }
              </div>

              <hr class="hairline" />

              <div class="stack-sm">
                <div class="between">
                  <h3 style="font-size:18px;">Bài tập 9 bước Di sản Tư tưởng (${STORE.state.heritageWorks.length})</h3>
                  <button type="button" class="btn btn-sm btn-primary" data-act="navigate" data-a="heritage" data-b="exercise">+ Làm bài mới</button>
                </div>
                ${STORE.state.heritageWorks.length === 0
                  ? '<p class="muted">Chưa có bài phân tích 9 bước nào được lưu.</p>'
                  : STORE.state.heritageWorks.map(w => `
                    <details class="acc">
                      <summary>
                        <span>${this.esc(w.data.target)} <span class="mono muted" style="font-weight:400; font-size:11.5px;">(${this.esc(w.date)})</span></span>
                        <span class="badge b-theory">${w.data.stance === 'conditional' ? 'Hai chiều có điều kiện' : w.data.stance === 'support_cond' ? 'Ủng hộ có điều kiện' : 'Phản biện trọng tâm'}</span>
                      </summary>
                      <div class="stack-sm" style="font-size:13.5px; color:var(--ink-2);">
                        <div><strong>1. Diễn giải:</strong> ${this.esc(w.data.s1)}</div>
                        ${w.data.s2 ? `<div><strong>2. Vấn đề gốc:</strong> ${this.esc(w.data.s2)}</div>` : ''}
                        ${w.data.s3 ? `<div><strong>3. Đóng góp:</strong> ${this.esc(w.data.s3)}</div>` : ''}
                        ${w.data.s4 ? `<div><strong>4. Giới hạn:</strong> ${this.esc(w.data.s4)}</div>` : ''}
                        ${w.data.s5 ? `<div><strong>5. Steelman:</strong> ${this.esc(w.data.s5)}</div>` : ''}
                        ${w.data.s6 ? `<div><strong>6. Phản biện:</strong> ${this.esc(w.data.s6)}</div>` : ''}
                        ${w.data.s7 ? `<div><strong>7. So sánh:</strong> ${this.esc(w.data.s7)}</div>` : ''}
                        <div><strong>8. Đánh giá độc lập:</strong> ${this.esc(w.data.s8)}</div>
                        ${w.data.s9 ? `<div><strong>9. Điều kiện đổi ý:</strong> ${this.esc(w.data.s9)}</div>` : ''}
                        <div style="text-align:right;"><button type="button" class="btn btn-sm" data-act="deleteHeritageWork" data-a="${UI.esc(w.id)}">Xóa bài này</button></div>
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
          const now = Date.now();
          const nc = this.newCardDraft;

          const newCardPanel = this.showNewCardForm ? `
            <div class="box stack-sm">
              <div class="between">
                <strong style="font-size:15px;">Tạo Thẻ Ôn tập Chủ động của riêng bạn</strong>
                <button type="button" class="btn btn-sm" data-act="hideNewCardForm">Đóng</button>
              </div>
              <input id="nc-topic" class="input" value="${this.esc(nc.topic)}" placeholder="Chủ đề / Phân hệ (ví dụ: L6 · Nhân quả, Đời sống...)" />
              <textarea id="nc-q" class="textarea" placeholder="Câu hỏi tự kiểm tra (mặt trước) — nên viết câu hỏi mở “Vì sao / Phân biệt / Dựng phản ví dụ”...">${this.esc(nc.q)}</textarea>
              <textarea id="nc-a" class="textarea" placeholder="Điểm cốt lõi cần nhớ bằng lời của bạn (mặt sau)...">${this.esc(nc.a)}</textarea>
              <div class="between">
                <span class="muted" style="font-size:12px;">Thẻ tự tạo được ưu tiên đưa vào lịch lặp lại ngắt quãng &amp; xuất cùng Sổ tay (.md).</span>
                <button type="button" class="btn btn-primary btn-sm" data-act="addCustomRecallCard">Lưu thẻ mới ✓</button>
              </div>
            </div>
          ` : '';

          const recallTopicGroups = ['all'].concat(DATA.LESSON_ORDER, ['Di sản', 'Lab', 'Tự tạo']);
          const controlsBar = `
            <div class="stack-sm" style="gap:8px;">
              <div class="between">
                <div class="seg">
                  <button type="button" class="${this.recallFilter === 'due' ? 'active' : ''}" data-act="setRecallFilter" data-a="due">Đến hạn (${dueCount})</button>
                  <button type="button" class="${this.recallFilter === 'all' ? 'active' : ''}" data-act="setRecallFilter" data-a="all">Tất cả (${allCards.length})</button>
                  ${customCount > 0 ? `<button type="button" class="${this.recallFilter === 'custom' ? 'active' : ''}" data-act="setRecallFilter" data-a="custom">Tự tạo (${customCount})</button>` : ''}
                </div>
                <div class="row" style="gap:6px;">
                  <button type="button" class="btn btn-sm" data-act="exportAnkiTSV">Xuất Anki (.tsv)</button>
                  <button type="button" class="btn btn-sm ${this.showNewCardForm ? '' : 'btn-primary'}" data-act="toggleNewCardForm">${this.showNewCardForm ? 'Ẩn khung tạo thẻ' : '+ Tạo thẻ của tôi'}</button>
                </div>
              </div>
              <div class="between">
                <span class="muted" style="font-size:12px;">Lọc chủ đề (mẹo: <span class="mono">Ctrl+Enter</span> mở đáp án):</span>
                <select class="select" style="width:auto; min-width:170px; padding:4px 10px; font-size:12.5px;" aria-label="Lọc thẻ ôn tập theo chủ đề" data-chg="setRecallTopicFilter">
                  ${recallTopicGroups.map(g => {
                    const lbl = g === 'all' ? 'Mọi chủ đề' : hasOwnKey(DATA.LESSONS, g) ? `${g}: ${(DATA.LESSONS[g].title || '').split('—')[0].trim().slice(0, 26)}` : g;
                    return `<option value="${this.esc(g)}" ${this.recallTopicFilter === g ? 'selected' : ''}>${this.esc(lbl)}</option>`;
                  }).join('')}
                </select>
              </div>
            </div>
          `;

          if (deck.length === 0) {
            sub = `
              <div class="stack-md">
                ${controlsBar}
                ${newCardPanel}
                <div class="vbar-accent stack-sm">
                  <h3 style="font-size:19px;">Đã hoàn thành toàn bộ thẻ đến hạn hôm nay</h3>
                  <p class="prose" style="font-size:14px;">Khoảng giãn cách sẽ tự động tăng dần sau mỗi lần bạn vận dụng tốt. Bạn có thể tạo thêm thẻ mới từ trải nghiệm đọc sách/tự học hoặc xem lại toàn bộ bộ thẻ.</p>
                  <div class="row">
                    <button type="button" class="btn btn-sm" data-act="setRecallFilter" data-a="all">Xem tất cả ${allCards.length} thẻ →</button>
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
                    <div class="row" style="gap:6px;">
                      ${card.custom ? '<span class="badge b-hypothesis">Thẻ tự tạo</span>' : ''}
                      <span class="badge ${!st || st.nextReview <= now ? 'b-debated' : 'b-verified'}">${statusTxt}</span>
                    </div>
                  </div>
                  <h3 style="font-size:19px;">${this.esc(card.q)}</h3>
                  <textarea id="rc-draft" class="textarea" placeholder="Tự diễn giải bằng lời bạn trước khi xem đáp án...">${this.esc(this.recallDraft)}</textarea>
                  ${!this.recallRevealed
                    ? `<div class="between"><button type="button" class="btn btn-primary btn-sm" data-act="revealRecall">Xem đáp án</button>${card.custom ? `<button type="button" class="btn btn-sm" data-act="deleteCustomRecallCard" data-a="${UI.esc(card.id)}">Xóa thẻ</button>` : ''}</div>`
                    : `<div class="ed-sub">
                        <strong>Điểm cốt lõi:</strong>
                        <p class="prose" style="font-size:14px;">${this.esc(card.a)}</p>
                        <div class="row" style="margin-top:4px;">
                          <span class="muted">Mức nhớ:</span>
                          <button type="button" class="btn btn-sm" data-act="rateRecall" data-a="${UI.esc(card.id)}" data-b="hard">Còn mờ (${intervals.hard}n)</button>
                          <button type="button" class="btn btn-sm" data-act="rateRecall" data-a="${UI.esc(card.id)}" data-b="good">Cơ bản (${intervals.good}n)</button>
                          <button type="button" class="btn btn-primary btn-sm" data-act="rateRecall" data-a="${UI.esc(card.id)}" data-b="easy">Vận dụng tốt (${intervals.easy}n)</button>
                        </div>
                      </div>`
                  }
                  <div class="between" style="padding-top:8px; border-top:1px solid var(--border);">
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
          const notes = Object.entries(STORE.state.lessonInputs).filter(([, v]) => v && v.note && v.note.trim());
          sub = `
            <div class="stack-md">
              <div class="vbar-soft stack-sm">
                <h3 style="font-size:18px;">Sao lưu &amp; Khôi phục</h3>
                <p class="prose" style="font-size:14px;">Dữ liệu lưu cục bộ trên trình duyệt (<span class="mono">logos_v12_state</span> kèm gương IndexedDB). Hỗ trợ xuất JSON, mã hóa AES-GCM 256-bit, Sổ tay Markdown và thẻ Anki.</p>
                <div class="row" style="margin-top:4px;">
                  <button type="button" class="btn btn-primary btn-sm" data-act="exportJSON">Xuất JSON</button>
                  <button type="button" class="btn btn-sm" data-act="openEncryptModal">Sao lưu mã hóa (AES-GCM)</button>
                  <button type="button" class="btn btn-sm" data-act="exportMarkdown">Xuất Sổ tay (.md)</button>
                  <button type="button" class="btn btn-sm" data-act="exportAnkiTSV">Xuất Anki (.tsv)</button>
                  <button type="button" class="btn btn-sm" data-act="triggerImportJSON">Khôi phục (.json)</button>
                  <button type="button" class="btn btn-danger btn-sm" data-act="confirmReset">Đặt lại dữ liệu</button>
                </div>
              </div>

              <div class="ed-sub">
                <div class="between">
                  <h3 style="font-size:17px;">Gói nội dung mở rộng (${(STORE.state.contentPacks || []).length})</h3>
                  <div class="row" style="gap:6px;">
                    <button type="button" class="btn btn-sm" data-act="downloadSamplePack">Tải gói mẫu</button>
                    <button type="button" class="btn btn-primary btn-sm" data-act="triggerImportPack">+ Nạp gói (.json)</button>
                  </div>
                </div>
                <p class="muted" style="font-size:13px;">Nạp thêm khái niệm, tình huống Lab hoặc thẻ ôn tập từ tệp JSON bên ngoài.</p>
                ${!(STORE.state.contentPacks || []).length
                  ? '<p class="muted" style="font-size:12.5px;">Chưa cài gói nội dung nào.</p>'
                  : `<div class="ed-list">${STORE.state.contentPacks.map(p => `
                    <div class="ed-row" style="padding:10px 0; font-size:13px;">
                      <div class="between">
                        <div>
                          <strong>${this.esc(p.name)}</strong> ${p.author ? `<span class="muted">· ${this.esc(p.author)}</span>` : ''}
                          <div class="muted" style="font-size:12px;">${(p.concepts || []).length} khái niệm · ${(p.labScenarios || []).length} tình huống · ${(p.recallCards || []).length} thẻ</div>
                        </div>
                        <button type="button" class="btn btn-sm" data-act="removeContentPack" data-a="${this.esc(p.id)}">Gỡ gói</button>
                      </div>
                    </div>
                  `).join('')}</div>`
                }
              </div>

              <div class="ed-sub">
                <h3 style="font-size:17px;">Bài đã đánh dấu &amp; Ghi chú riêng</h3>
                ${STORE.state.bookmarks.length === 0 && notes.length === 0 ? '<p class="muted">Chưa có bài đánh dấu hoặc ghi chú.</p>' : ''}
                ${STORE.state.bookmarks.length > 0 ? `<div class="row">${STORE.state.bookmarks.map(id => `<button type="button" class="chip" data-act="openLesson" data-a="${UI.esc(id)}">★ ${id}</button>`).join('')}</div>` : ''}
                ${notes.length > 0 ? `<div class="ed-list">${notes.map(([id, v]) => `<div class="ed-row" style="padding:9px 0; font-size:13.5px;"><span><strong>${id}:</strong> ${this.esc(v.note)}</span></div>`).join('')}</div>` : ''}
              </div>
            </div>
          `;
        }

        return `
          <div class="stack">
            <header>
              <div class="kicker">Siêu nhận thức &amp; dữ liệu</div>
              <h1 class="page-title">Nhật ký &amp; Ôn tập</h1>
            </header>
            <div class="tab-bar" role="tablist">
              <button type="button" role="tab" aria-selected="${this.journalTab === 'beliefs' ? 'true' : 'false'}" class="tab-btn ${this.journalTab === 'beliefs' ? 'active' : ''}" data-act="setJournalTab" data-a="beliefs">A. Nhật ký</button>
              <button type="button" role="tab" aria-selected="${this.journalTab === 'critiques' ? 'true' : 'false'}" class="tab-btn ${this.journalTab === 'critiques' ? 'active' : ''}" data-act="setJournalTab" data-a="critiques">B. Phản biện (${STORE.state.critiques.length + STORE.state.heritageWorks.length})</button>
              <button type="button" role="tab" aria-selected="${this.journalTab === 'recall' ? 'true' : 'false'}" class="tab-btn ${this.journalTab === 'recall' ? 'active' : ''}" data-act="setJournalTab" data-a="recall">C. Ôn tập (${STORE.dueRecallCount()}/${STORE.allRecallCards().length})</button>
              <button type="button" role="tab" aria-selected="${this.journalTab === 'backup' ? 'true' : 'false'}" class="tab-btn ${this.journalTab === 'backup' ? 'active' : ''}" data-act="setJournalTab" data-a="backup">D. Sao lưu</button>
            </div>
            ${sub}
          </div>
        `;
      },

      addJournal() {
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
        const list = STORE.state.journal || [];
        if (list.length === 0) return '';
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
          <div class="ed-sub" style="gap:6px;">
            <div class="between" style="font-size:13px;">
              <strong>Xu hướng hiệu chỉnh (${list.length} bản ghi)</strong>
              <span class="ed-meta">TB Trước: <strong>${avgBefore}%</strong> → Sau: <strong>${avgAfter}%</strong> (${avgDelta >= 0 ? '+' + avgDelta : avgDelta}%)</span>
            </div>
            <div class="muted" style="font-size:12.5px;">${trendTxt} Có <strong>${withFalsifier}/${list.length}</strong> bản ghi đã nêu điều kiện đổi ý.</div>
          </div>
        `;
      },

      toggleNewCardForm() {
        this.flushActiveInputs();
        this.showNewCardForm = !this.showNewCardForm;
        this.render();
      },

      addCustomRecallCard() {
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
      },

      openEncryptModal() {
        this.openModal(`
          <div class="between" style="margin-bottom:8px;">
            <h3>Xuất Sao lưu Mã hóa (AES-GCM 256-bit)</h3>
            <button type="button" class="icon-btn" data-act="closeModal" aria-label="Đóng">✕</button>
          </div>
          <p class="muted" style="margin-bottom:10px;">Dữ liệu được mã hóa cục bộ bằng mật khẩu của bạn (PBKDF2-SHA256 600.000 vòng chuẩn OWASP + AES-GCM 256-bit kèm xác thực AAD). Hãy ghi nhớ mật khẩu vì không thể khôi phục nếu quên.</p>
          <div class="stack-sm">
            <div>
              <label class="flabel">Mật khẩu mã hóa (tối thiểu 8 ký tự)</label>
              <input id="enc-pass-1" type="password" class="input" autocomplete="new-password" placeholder="Nhập mật khẩu..." />
            </div>
            <div>
              <label class="flabel">Xác nhận lại mật khẩu</label>
              <input id="enc-pass-2" type="password" class="input" autocomplete="new-password" placeholder="Nhập lại mật khẩu..." />
            </div>
            <div class="row" style="justify-content:flex-end; margin-top:6px;">
              <button type="button" class="btn btn-sm" data-act="closeModal">Hủy</button>
              <button type="button" class="btn btn-primary btn-sm" data-act="doEncryptExport">Mã hóa &amp; Tải tệp</button>
            </div>
          </div>
        `);
      },

      async doEncryptExport() {
        const p1 = document.getElementById('enc-pass-1')?.value || '';
        const p2 = document.getElementById('enc-pass-2')?.value || '';
        if (p1.length < 8) { this.toast('Mật khẩu cần ít nhất 8 ký tự.'); return; }
        if (p1 !== p2) { this.toast('Hai ô mật khẩu không trùng khớp.'); return; }
        try {
          const encryptedText = await STORE.encryptBackup(p1);
          const today = STORE.localDateKey();
          const blob = new Blob([encryptedText], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `logos-v3.6.0-encrypted-${today}.json`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          this.closeModal();
          this.toast('Đã xuất tệp sao lưu mã hóa AES-GCM!');
        } catch (err) {
          this.toast(err.message || 'Không thể mã hóa bản sao lưu.');
        }
      },

      openDecryptModal(rawText) {
        this._pendingEncryptedBackup = rawText;
        this.openModal(`
          <div class="between" style="margin-bottom:8px;">
            <h3>Giải mã Bản sao lưu LOGOS</h3>
            <button type="button" class="icon-btn" data-act="closeModal" aria-label="Đóng">✕</button>
          </div>
          <p class="muted" style="margin-bottom:10px;">Tệp này được mã hóa bằng AES-GCM. Nhập mật khẩu để giải mã và khôi phục dữ liệu của bạn.</p>
          <div class="stack-sm">
            <div>
              <label class="flabel">Mật khẩu giải mã</label>
              <input id="dec-pass" type="password" class="input" autocomplete="current-password" placeholder="Nhập mật khẩu đã đặt..." />
            </div>
            <div class="row" style="justify-content:flex-end; margin-top:6px;">
              <button type="button" class="btn btn-sm" data-act="closeModal">Hủy</button>
              <button type="button" class="btn btn-primary btn-sm" data-act="doDecryptImport">Giải mã &amp; Khôi phục</button>
            </div>
          </div>
        `);
      },

      async doDecryptImport() {
        const pass = document.getElementById('dec-pass')?.value || '';
        if (!pass || !this._pendingEncryptedBackup) { this.toast('Vui lòng nhập mật khẩu.'); return; }
        try {
          await STORE.decryptBackup(this._pendingEncryptedBackup, pass);
          this._pendingEncryptedBackup = null;
          this.closeModal();
          this.applyTheme();
          this.applyFontScale();
          this.syncHash(true);
          this.renderNav();
          this.render();
          this.toast('Đã giải mã và khôi phục bản sao lưu thành công!');
        } catch (err) {
          this.toast(err.message || 'Sai mật khẩu giải mã.');
        }
      },

      downloadSamplePack() {
        try {
          const blob = new Blob([STORE.sampleContentPackJSON()], { type: 'application/json;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'logos-content-pack-sample.json';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          this.toast('Đã tải tệp Gói nội dung mẫu (.json).');
        } catch (e) {
          this.toast('Lỗi khi tải gói mẫu.');
        }
      },

      removeContentPack(packId) {
        STORE.removeContentPack(packId);
        this.toast('Đã gỡ gói nội dung mở rộng.');
        this.render();
      },

      bindImport() {
        const inp = document.getElementById('import-json-input');
        if (inp) {
          inp.addEventListener('change', (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
              const raw = ev.target.result;
              try {
                STORE.importJSON(raw);
                this.applyTheme();
                this.applyFontScale();
                this.syncHash(true);
                this.renderNav();
                this.render();
                this.toast('Đã khôi phục dữ liệu từ bản sao lưu JSON!');
              } catch (err) {
                if (err && err.message === 'ENCRYPTED_BACKUP') {
                  this.openDecryptModal(raw);
                } else {
                  this.toast('Tệp JSON không hợp lệ.');
                }
              }
              inp.value = '';
            };
            reader.readAsText(file);
          });
        }
        const packInp = document.getElementById('import-pack-input');
        if (packInp) {
          packInp.addEventListener('change', (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
              try {
                const pack = STORE.installContentPack(ev.target.result);
                this.render();
                this.toast(`Đã nạp gói nội dung “${pack.name}”!`);
              } catch (err) {
                this.toast(err.message || 'Gói nội dung JSON không hợp lệ.');
              }
              packInp.value = '';
            };
            reader.readAsText(file);
          });
        }
      },

      confirmReset() {
        this.openModal(`
          <h3>Đặt lại toàn bộ dữ liệu?</h3>
          <p class="muted" style="margin-top:8px;">Thao tác này xóa toàn bộ tiến trình, suy ngẫm, nhật ký và hồ sơ phản biện trên trình duyệt này. Bạn nên xuất bản sao lưu JSON trước.</p>
          <div class="row" style="justify-content:flex-end; margin-top:16px;">
            <button type="button" class="btn btn-sm" data-act="closeModal">Hủy</button>
            <button type="button" class="btn btn-danger btn-sm" data-act="doReset">Xác nhận đặt lại</button>
          </div>
        `);
      }
});

    /* =========================================================================
       6. SAFE BOOTSTRAP WITH ERROR BOUNDARY
       ========================================================================= */
    document.addEventListener('DOMContentLoaded', () => {
      try {
        UI.init();
        STORE.hydrateFromIDB().then((restored) => {
          if (restored) { UI.applyTheme(); UI.applyFontScale(); UI.renderNav(); UI.render(); }
        });
        if (typeof window !== 'undefined' && window.location &&
            (window.location.protocol === 'http:' || window.location.protocol === 'https:') &&
            typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
          navigator.serviceWorker.register('./sw.js').catch(() => {});
        }
      } catch (err) {
        try { UI.bindDelegatedEvents(); } catch (e2) {}
        const main = document.getElementById('app-main');
        if (main) {
          main.innerHTML = `
            <div class="vbar-accent stack-sm">
              <h3>Không thể khởi chạy LOGOS v3.6.0</h3>
              <p class="muted">Chi tiết kỹ thuật: ${UI.esc(String((err && err.message) || err))}</p>
              <button type="button" class="btn btn-primary btn-sm" data-act="hardReset">Khôi phục trạng thái mặc định</button>
            </div>`;
        }
      }
    });
