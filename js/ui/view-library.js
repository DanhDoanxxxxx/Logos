'use strict';

/* =========================================================================
   UI REVIEW (1/3): Thư viện Tri thức, Đồ thị Khái niệm SVG & Biểu đồ nhiệt
   ========================================================================= */
Object.assign(UI, {
      /* =======================================================================
         VIEW 6: THƯ VIỆN TRI THỨC (CONCEPTS — SEARCH, FILTER, CROSS-LINKS)
         ======================================================================= */
      getGraphCache() {
        const concepts = DATA.CONCEPTS;
        const rev = (typeof STORE !== 'undefined' && STORE._dataRev) || 0;
        const c = this._graphCache;
        if (c && c.ref === concepts && c.len === concepts.length && c.rev === rev) {
          return c;
        }

        const conceptById = new Map();
        concepts.forEach(item => conceptById.set(item.id, item));

        // O(N + E) undirected adjacency map
        const adjSets = new Map();
        concepts.forEach(item => adjSets.set(item.id, new Set()));
        concepts.forEach(item => {
          const s = adjSets.get(item.id);
          (Array.isArray(item.links) ? item.links : []).forEach(tid => {
            if (tid !== item.id && conceptById.has(tid)) {
              s.add(tid);
              adjSets.get(tid).add(item.id);
            }
          });
        });
        const adj = new Map();
        adjSets.forEach((idSet, cid) => {
          adj.set(cid, Array.from(idSet).map(id => conceptById.get(id)).filter(Boolean));
        });

        const baseCats = ['Logic', 'Ngụy biện', 'Thiên kiến', 'Tâm lý nhận thức', 'Nhận thức luận', 'Khoa học', 'Truyền thông', 'Xác suất & Quyết định', 'Di sản tư tưởng'];
        const extraCats = Array.from(new Set(concepts.map(item => item.cat).filter(cat => cat && !baseCats.includes(cat))));
        const catList = baseCats.concat(extraCats);
        const palette = ['var(--kg-c0)', 'var(--kg-c1)', 'var(--kg-c2)', 'var(--kg-c3)', 'var(--kg-c4)', 'var(--kg-c5)', 'var(--kg-c6)', 'var(--kg-c7)', 'var(--kg-c8)', 'var(--kg-c9)', 'var(--kg-c10)'];
        const catColor = Object.fromEntries(catList.map((cat, i) => [cat, palette[i % palette.length]]));

        const W = 860, H = 640, cx = W / 2, cy = H / 2;
        const byCat = Object.create(null);
        catList.forEach(cat => { byCat[cat] = []; });
        concepts.forEach(item => {
          if (!byCat[item.cat]) byCat[item.cat] = [];
          byCat[item.cat].push(item);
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
          const items = (byCat[cat] || []).slice().sort((a, b) => (adj.get(b.id)?.length || 0) - (adj.get(a.id)?.length || 0));
          const span = usableArc * (weights[ci] / totalWeight);
          const midAngle = cursorAngle + span / 2;
          const color = hasOwnKey(catColor, cat) ? catColor[cat] : '#2C4A63';
          catLabels.push({
            cat,
            color,
            x: Math.round(cx + Math.cos(midAngle) * 292),
            y: Math.round(cy + Math.sin(midAngle) * 292)
          });

          const rings = items.length <= 5 ? [168, 224]
            : items.length <= 10 ? [130, 186, 238]
            : [112, 158, 204, 248];
          const buckets = rings.map(() => []);
          items.forEach((item, idx) => {
            const deg = adj.get(item.id)?.length || 0;
            if (deg >= 7 && buckets[0].length < Math.max(2, Math.ceil(items.length / rings.length))) {
              buckets[0].push({ c: item, deg });
            } else {
              const ringIdx = (idx % (rings.length - 1)) + 1;
              buckets[Math.min(rings.length - 1, ringIdx)].push({ c: item, deg });
            }
          });
          buckets.forEach((bucket, ri) => {
            const radius = rings[ri];
            const padSpan = span * 0.86;
            const startA = midAngle - padSpan / 2;
            bucket.forEach(({ c: item, deg }, bi) => {
              const frac = bucket.length > 1 ? bi / (bucket.length - 1) : 0.5;
              const angle = startA + frac * padSpan;
              pos[item.id] = {
                x: cx + Math.cos(angle) * radius,
                y: cy + Math.sin(angle) * radius,
                color,
                deg
              };
            });
          });
          cursorAngle += span + catGap;
        });

        // Khử chồng lấn tất định (đảm bảo mọi cặp nút cách nhau >= 22px) — chạy 1 lần và lưu cache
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

        const seenEdges = new Set();
        const edges = [];
        concepts.forEach(item => {
          (adj.get(item.id) || []).forEach(nb => {
            const key = item.id < nb.id ? `${item.id}|${nb.id}` : `${nb.id}|${item.id}`;
            if (seenEdges.has(key) || !pos[item.id] || !pos[nb.id]) return;
            seenEdges.add(key);
            edges.push([item.id, nb.id]);
          });
        });

        this._graphCacheBuilds = (this._graphCacheBuilds || 0) + 1;
        this._graphCache = { ref: concepts, len: concepts.length, rev, W, H, conceptById, adj, pos, catLabels, edges };
        return this._graphCache;
      },

      getConceptLinks(concept) {
        if (!concept || !concept.id) return [];
        return this.getGraphCache().adj.get(concept.id) || [];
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
          ? `<div class="between muted t-125"><span>Đang hiển thị <strong>${list.length}</strong> / ${DATA.CONCEPTS.length} khái niệm</span><button type="button" class="link-btn" data-act="clearLibFilters">Xóa bộ lọc</button></div>`
          : '';
        return statusRow + `<div class="ed-list">` + list.map(c => `
          <article class="ed-row">
            <div class="between">
              <span class="ed-meta c-accent">${this.esc(c.cat)}</span>
              <span class="ed-meta">${this.esc(c.en)}</span>
            </div>
            <h3 class="t-185">${this.esc(c.vi)}</h3>
            <p class="prose t-14"><strong>Vấn đề nó giải quyết:</strong> ${this.esc(c.origin)}</p>
            <p class="prose t-14"><strong>Cơ chế cốt lõi:</strong> ${this.esc(c.mech)}</p>
            <p class="muted"><strong>Dễ nhầm lẫn với:</strong> ${this.esc(c.confused)}</p>
            <div class="between pt-4">
              <div class="row gap-5">
                <span class="muted t-115">Liên kết:</span>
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
        const cache = this.getGraphCache();
        const { W, H, conceptById, pos, catLabels, edges } = cache;

        const matchedSet = new Set(DATA.CONCEPTS.filter(c => {
          const okCat = this.libCat === 'Tất cả' || c.cat === this.libCat;
          const okQ = !q || this.normVi([c.vi, c.en, c.origin, c.mech, c.confused].join(' ')).includes(q);
          return okCat && okQ;
        }).map(c => c.id));

        const hasFilter = this.libCat !== 'Tất cả' || !!q;
        let sel = conceptById.get(this.graphSelectedId) || DATA.CONCEPTS[0];
        if (hasFilter && matchedSet.size > 0 && !matchedSet.has(sel.id)) {
          const firstMatch = DATA.CONCEPTS.find(c => matchedSet.has(c.id));
          if (firstMatch) { sel = firstMatch; this.graphSelectedId = firstMatch.id; }
        }
        const links = this.getConceptLinks(sel);
        const selNeighbors = new Set(links.map(n => n.id));

        const edgeSvg = edges.map(([aId, bId]) => {
          const isHi = aId === sel.id || bId === sel.id;
          const isDim = hasFilter && (!matchedSet.has(aId) || !matchedSet.has(bId)) && !isHi;
          return `<line x1="${pos[aId].x}" y1="${pos[aId].y}" x2="${pos[bId].x}" y2="${pos[bId].y}" class="kg-edge ${isHi ? 'hi' : isDim ? 'dim' : ''}" />`;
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
              <rect x="${p.x - 12}" y="${p.y - 12}" width="24" height="24" rx="12" class="kg-hit" />
              <circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${p.color}"><title>${this.esc(c.vi)} (${this.esc(c.cat)})</title></circle>
              ${showLbl ? `<text x="${p.x}" y="${p.y - r - 4}" text-anchor="middle" class="kg-label">${this.esc(shortName.length > 22 ? shortName.slice(0, 20) + '…' : shortName)}</text>` : ''}
            </g>`;
        }).join('');

        const catSvg = catLabels.map(cl =>
          `<text x="${cl.x}" y="${cl.y}" text-anchor="middle" class="kg-cat-lbl">${this.esc(cl.cat)}</text>`
        ).join('');

        const zoom = Math.max(1, Math.min(2.4, Number(this.graphZoom) || 1));
        const vw = Math.round(W / zoom);
        const vh = Math.round(H / zoom);
        const focusP = (zoom > 1 && pos[sel.id]) ? pos[sel.id] : { x: W / 2, y: H / 2 };
        const vx = Math.max(0, Math.min(W - vw, Math.round(focusP.x - vw / 2)));
        const vy = Math.max(0, Math.min(H - vh, Math.round(focusP.y - vh / 2)));
        const guideSvg = [112, 168, 224].map(r => `<ellipse cx="${W / 2}" cy="${H / 2}" rx="${r}" ry="${r}" class="kg-guide" />`).join('');

        return `
          <div class="stack-md">
            <div class="graph-wrap">
              <div class="graph-toolbar">
                <span class="muted t-12">Đang hiển thị <strong>${matchedSet.size}/${DATA.CONCEPTS.length}</strong> khái niệm · ${edges.length} liên kết</span>
                <div class="row gap-4">
                  <button type="button" class="btn btn-sm" data-act="graphZoomOut" aria-label="Thu nhỏ bản đồ" ${zoom <= 1 ? 'disabled' : ''}>−</button>
                  <button type="button" class="btn btn-sm mono" data-act="graphZoomReset" aria-label="Đặt lại tỷ lệ 100%">${Math.round(zoom * 100)}%</button>
                  <button type="button" class="btn btn-sm" data-act="graphZoomIn" aria-label="Phóng to bản đồ vào khái niệm đang chọn" ${zoom >= 2.4 ? 'disabled' : ''}>+</button>
                </div>
              </div>
              <svg viewBox="${vx} ${vy} ${vw} ${vh}" role="img" aria-label="Bản đồ liên kết ${DATA.CONCEPTS.length} khái niệm tư duy trong LOGOS">
                ${guideSvg}
                ${edgeSvg.join('')}
                ${nodeSvg}
                ${catSvg}
              </svg>
              <div class="between muted t-12 mt-6">
                <span>Nhấn nút bất kỳ để xem chi tiết &amp; tâm phóng to</span>
                <span>Màu nhóm theo bảng mực in editorial</span>
              </div>
            </div>

            <article class="vbar-primary stack-sm">
              <div class="between">
                <span class="ed-meta c-accent">${this.esc(sel.cat)}</span>
                <span class="ed-meta">${this.esc(sel.en)}</span>
              </div>
              <h3 class="t-19">${this.esc(sel.vi)}</h3>
              <p class="prose t-14"><strong>Vấn đề nó giải quyết:</strong> ${this.esc(sel.origin)}</p>
              <p class="prose t-14"><strong>Cơ chế cốt lõi:</strong> ${this.esc(sel.mech)}</p>
              <p class="muted"><strong>Dễ nhầm lẫn với:</strong> ${this.esc(sel.confused)}</p>
              <div class="between pt-4">
                <div class="row gap-5">
                  <span class="muted t-115">Liên kết (${links.length}):</span>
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
        const ae = typeof document !== 'undefined' ? document.activeElement : null;
        const wasGraphNode = !!(ae && ae.classList && ae.classList.contains('kg-node'));
        this.graphSelectedId = conceptId;
        const box = document.getElementById('lib-results');
        if (box && this.libViewMode === 'graph') {
          box.innerHTML = this.renderKnowledgeGraph();
          if (wasGraphNode) {
            const target = Array.from(box.querySelectorAll('.kg-node')).find(el => el.dataset && el.dataset.a === conceptId);
            if (target && typeof target.focus === 'function') target.focus();
          }
        } else this.render();
      },

      setGraphZoom(val) {
        const ae = typeof document !== 'undefined' ? document.activeElement : null;
        const activeAct = ae && ae.dataset ? ae.dataset.act : '';
        this.graphZoom = Math.max(1, Math.min(2.4, Math.round(Number(val) * 100) / 100));
        const box = document.getElementById('lib-results');
        if (box && this.libViewMode === 'graph') {
          box.innerHTML = this.renderKnowledgeGraph();
          if (activeAct) {
            const btn = box.querySelector(`button[data-act="${activeAct}"]:not([disabled])`) || box.querySelector('button[data-act="graphZoomReset"]');
            if (btn && typeof btn.focus === 'function') btn.focus();
          }
        } else this.render();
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
              <div class="seg" role="group" aria-label="Chế độ xem Thư viện">
                <button type="button" class="${this.libViewMode === 'list' ? 'active' : ''}" aria-pressed="${this.libViewMode === 'list' ? 'true' : 'false'}" data-act="setLibViewMode" data-a="list">Danh sách (${DATA.CONCEPTS.length})</button>
                <button type="button" class="${this.libViewMode === 'graph' ? 'active' : ''}" aria-pressed="${this.libViewMode === 'graph' ? 'true' : 'false'}" data-act="setLibViewMode" data-a="graph">Bản đồ Khái niệm (SVG)</button>
              </div>
            </header>
            <p class="prose mt-neg12">Mỗi khái niệm trình bày vấn đề gốc mà nó giải quyết, cơ chế cốt lõi, khái niệm dễ nhầm lẫn và liên kết chéo sang các khái niệm liên quan.</p>

            <div class="stack-sm">
              <input id="lib-search" class="input" type="search" aria-label="Tìm kiếm khái niệm trong Thư viện Tri thức" value="${this.esc(this.libSearch)}" data-in="setLibSearch" placeholder="Tìm có dấu hoặc không dấu theo tên Việt, Anh hoặc cơ chế..." />
              <div class="chip-rail">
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
        const monthLbls = [];
        const totalDays = 91;
        const startDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (totalDays - 1));
        const startDow = startDate.getDay(); // 0 = CN, 1 = T2, ..., 6 = T7
        const totalCols = Math.ceil((startDow + totalDays) / 7);
        const cellSize = 14, gap = 3, step = cellSize + gap;
        const leftPad = 24, topPad = 15;
        let lastMonth = -1;

        for (let i = 0; i < totalDays; i++) {
          const d = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i);
          const key = STORE.localDateKey(d.getTime());
          const cnt = Number(log[key] || 0);
          const lvl = cnt === 0 ? 'hm-0' : cnt <= 2 ? 'hm-1' : cnt <= 5 ? 'hm-2' : 'hm-3';
          const slot = startDow + i;
          const col = Math.floor(slot / 7);
          const row = d.getDay();
          const x = leftPad + col * step;
          const y = topPad + row * step;
          if ((i === 0 || row === 0) && d.getMonth() !== lastMonth) {
            lastMonth = d.getMonth();
            monthLbls.push(`<text x="${x}" y="10" class="hm-label">Th${d.getMonth() + 1}</text>`);
          }
          cells.push(`<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" rx="2.5" class="${lvl}" data-dow="${row}" data-date="${key}"><title>${key}: ${cnt} lượt ôn</title></rect>`);
        }

        const dayLbls = [
          { row: 1, t: 'T2' },
          { row: 3, t: 'T4' },
          { row: 5, t: 'T6' }
        ].map(dl => `<text x="2" y="${topPad + dl.row * step + 10}" class="hm-label">${dl.t}</text>`).join('');

        const svgW = leftPad + totalCols * step + 4;
        const svgH = topPad + 7 * step + 2;
        return `
          <div class="panel heatmap-wrap">
            <div class="between t-125">
              <strong>Nhịp ôn tập 91 ngày gần nhất (SM-2 / FSRS-lite)</strong>
              <span class="mono muted">Chuỗi: <strong>${streakDays} ngày</strong> · Tổng ôn: <strong>${totalReviews}</strong> · Độ bền TB: <strong>${avgStab} ngày</strong></span>
            </div>
            <svg viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="Biểu đồ nhiệt hoạt động ôn tập 91 ngày gần nhất">
              ${monthLbls.join('')}
              ${dayLbls}
              ${cells.join('')}
            </svg>
            <div class="between muted t-115">
              <span>13 tuần qua (di chuột vào ô để xem ngày)</span>
              <span class="hm-legend"><span>Ít</span><span class="hm-sw hm-sw-0"></span><span class="hm-sw hm-sw-1"></span><span class="hm-sw hm-sw-2"></span><span class="hm-sw hm-sw-3"></span><span>Nhiều</span></span>
            </div>
          </div>
        `;
      }
});
