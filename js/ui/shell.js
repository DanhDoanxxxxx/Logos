'use strict';

/* =========================================================================
   UI (1/6): Trạng thái giao diện, Điều hướng, Tìm kiếm toàn cục, Modal & Lưu nháp
   ========================================================================= */
/** @type {LogosUI} */
const UI = {
      drawerOpen: false,
      _suppressHash: false,
      _initialHash: '',
      _labReqToken: 0,
      _customReqToken: 0,
      _drawerLastFocus: null,
      _cryptoBusy: false,
      _graphCache: null,
      _searchIndex: null,
      _pendingEncryptedBackup: null,
      lastFocusedEl: null,
      quickDashCollapsed: false,
      first10Open: false,
      first10Draft: null,
      homeRecallHidden: false,
      homeRecallCardId: null,
      homeRecallDraft: '',
      homeRecallRevealed: false,
      showNewCardForm: false,
      newCardDraft: { topic: '', q: '', a: '' },
      globalSearchQuery: '',
      searchActiveIdx: 0,
      activeManifestoQ: null,
      manifestoDrafts: {},
      heritageTab: 'stratify',
      heritageTraditionId: 'confucian',
      heritageLayerId: 'c1',
      profileId: 'song_neo',
      profileCompareMode: false,
      profileCompareA: 'song_neo',
      profileCompareB: 'han_feizi',
      activeQuoteReflectId: null,
      quoteReflectDrafts: {},
      logicTab: 'forms',
      logicFormId: 'ac',
      logicCustomVars: {},
      logicPremTruth: { p1: 'true', p2: 'true' },
      logicExprPremises: 'P -> Q\nQ -> R\n¬R',
      logicExprConc: '¬P',
      logicExprFocusId: 'lg-expr-prem',
      sylState: { m1: 'A', m2: 'A', mc: 'A', fig: 2, S: 'con mèo', M: 'động vật có vú', P: 'con chó' },
      challengeIdx: 0,
      challengeState: {},
      labTab: 'scenarios',
      labScenarioId: 'sc1',
      labFilter: 'all',
      labLessonFilter: 'all',
      labMode: 'offline',
      labLoading: false,
      labLoadingScenarioId: null,
      customLabActiveId: '',
      customLabDraft: { title: '', claim: '', grounds: '', warrant: '', rebuttal: '', sources: '', steelman: '', falsifier: '', conf: 65 },
      customLabLoading: false,
      bayesState: { N: 1000, prior: 1, sens: 90, spec: 90, hLabel: 'mắc bệnh', eLabel: 'xét nghiệm Dương tính' },
      premortemDraft: { title: '', baseRate: '', conf: 75, f1: '', s1: 'high', m1: '', f2: '', s2: 'med', m2: '', f3: '', s3: 'med', m3: '', upside: '', maxLoss: '', killRule: '' },
      calIdx: 0,
      calOrder: null,
      calConf: 70,
      packBuilderDraft: { name: '', author: '', concepts: [], recallCards: [] },
      libSearch: '',
      libCat: 'Tất cả',
      libViewMode: 'list',
      graphSelectedId: 'bayesian_updating',
      graphZoom: 1,
      labFollowupDraft: '',
      customFollowupDraft: '',
      labStreamText: '',
      customStreamText: '',
      journalTab: 'beliefs',
      journalDraft: { topic: '', before: '', after: '', beforeConf: 75, afterConf: 60, evidence: '', falsifier: '' },
      recallFilter: 'due',
      recallTopicFilter: 'all',
      recallIdx: 0,
      recallRevealed: false,
      recallDraft: '',

      esc(str) {
        if (str === null || str === undefined) return '';
        return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
      },

      safeExternalUrl(url) {
        const s = String(url || '').trim();
        if (!s) return '';
        try {
          const u = new URL(s);
          return u.protocol === 'https:' ? u.href : '';
        } catch (e) {
          return '';
        }
      },

      normVi(str) {
        return String(str || '')
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[đĐ]/g, 'd')
          .toLowerCase()
          .replace(/\s+/g, ' ')
          .trim();
      },

      renderSafeInlineMd(line) {
        let s = this.esc(line);
        const codeTokens = [];
        s = s.replace(/`([^`]+)`/g, (_, inner) => {
          const idx = codeTokens.length;
          codeTokens.push(`<code>${inner}</code>`);
          return `\u0000CODE${idx}\u0000`;
        });
        s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
        s = s.replace(/(^|[^\w*])\*([^*\n]+)\*(?!\w)/g, '$1<em>$2</em>');
        if (codeTokens.length > 0) {
          s = s.replace(/\u0000CODE(\d+)\u0000/g, (_, idx) => codeTokens[Number(idx)] || '');
        }
        return s;
      },

      renderSafeMd(text) {
        const raw = String(text || '').trim();
        if (!raw) return '';
        const fmtInline = (line) => this.renderSafeInlineMd(line);
        const lines = raw.split(/\r?\n/);
        const out = [];
        let listType = null;
        let inCode = false;
        let codeBuf = [];
        const closeList = () => { if (listType) { out.push(`</${listType}>`); listType = null; } };
        const flushCode = () => {
          out.push(`<pre class="md-pre"><code>${this.esc(codeBuf.join('\n'))}</code></pre>`);
          codeBuf = [];
          inCode = false;
        };
        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (line.startsWith('```')) {
            closeList();
            if (inCode) flushCode();
            else { inCode = true; codeBuf = []; }
            continue;
          }
          if (inCode) {
            codeBuf.push(rawLine);
            continue;
          }
          if (!line) { closeList(); continue; }
          const hM = line.match(/^#{1,4}\s+(.+)$/);
          const bqM = line.match(/^>\s?(.*)$/);
          const ulM = line.match(/^[-*•]\s+(.+)$/);
          const olM = line.match(/^\d+[.)]\s+(.+)$/);
          if (hM) {
            closeList();
            out.push(`<h4 class="md-h">${fmtInline(hM[1])}</h4>`);
          } else if (bqM) {
            closeList();
            out.push(`<blockquote class="md-quote">${fmtInline(bqM[1])}</blockquote>`);
          } else if (ulM) {
            if (listType !== 'ul') { closeList(); out.push('<ul>'); listType = 'ul'; }
            out.push(`<li>${fmtInline(ulM[1])}</li>`);
          } else if (olM) {
            if (listType !== 'ol') { closeList(); out.push('<ol>'); listType = 'ol'; }
            out.push(`<li>${fmtInline(olM[1])}</li>`);
          } else {
            closeList();
            out.push(`<p>${fmtInline(line)}</p>`);
          }
        }
        if (inCode) flushCode();
        closeList();
        return `<div class="md-body prose">${out.join('')}</div>`;
      },

      badge(key) {
        const b = hasOwnKey(DATA.BADGES, key) ? DATA.BADGES[key] : DATA.BADGES.theory;
        return `<span class="badge ${b.cls}" title="${this.esc(b.desc)}">${this.esc(b.label)}</span>`;
      },

      sourceLevelNote(level) {
        if (!level || !DATA.SOURCE_LEVELS || !hasOwnKey(DATA.SOURCE_LEVELS, level)) return '';
        const lv = DATA.SOURCE_LEVELS[level];
        return `<span class="mono t-115 muted" title="${this.esc(lv.desc)}">[${this.esc(lv.code)}: ${this.esc(lv.label)}]</span>`;
      },

      icon(name) {
        const paths = {
          manifesto: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H16v14H6.5A2.5 2.5 0 0 1 4 14.5v-9Z"/><path d="M8 7h5M8 10.5h5"/>',
          path: '<path d="M4 5h12M4 10h12M4 15h8"/><circle cx="15" cy="15" r="1.5"/>',
          heritage: '<path d="M3 16.5h14M4.5 7.5h11M6 7.5v9M10 7.5v9M14 7.5v9M3.5 7.5L10 3.5l6.5 4"/>',
          logic: '<path d="M5 4v12M5 10h10M11.5 6.5L15 10l-3.5 3.5"/>',
          lab: '<circle cx="10" cy="10" r="6.5"/><circle cx="10" cy="10" r="2.3"/><path d="M10 3.5v2M10 14.5v2M3.5 10h2M14.5 10h2"/>',
          library: '<rect x="3.5" y="3.5" width="5.5" height="5.5" rx="1"/><rect x="11" y="3.5" width="5.5" height="5.5" rx="1"/><rect x="3.5" y="11" width="5.5" height="5.5" rx="1"/><rect x="11" y="11" width="5.5" height="5.5" rx="1"/>',
          journal: '<path d="M13.5 3.5l3 3L7 16H4v-3l9.5-9.5Z"/><path d="M11.5 5.5l3 3"/>',
          moon: '<path d="M15.8 11.9A6.5 6.5 0 0 1 8.1 4.2a6.5 6.5 0 1 0 7.7 7.7Z"/>',
          sun: '<circle cx="10" cy="10" r="3.5"/><path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4"/>'
        };
        const p = hasOwnKey(paths, name) ? paths[name] : paths.manifesto;
        return `<svg class="ui-ico" viewBox="0 0 20 20" aria-hidden="true">${p}</svg>`;
      },

      init() {
        this.bindBusEvents();
        STORE.load();
        this.applyTheme();
        this.applyFontScale();
        this.bindImport();
        this.bindDelegatedEvents();
        this.bindGlobalEvents();
        const initialHash = (typeof window !== 'undefined' && window.location && window.location.hash) || '';
        this._initialHash = (initialHash && initialHash.startsWith('#/')) ? initialHash : '';
        if (this._initialHash) {
          this.applyHashRoute(this._initialHash, false, false);
        } else {
          this.syncHash(true);
        }
        this.renderNav();
        this.render();
      },

      buildHash() {
        const s = STORE.state;
        if (!s) return '#/manifesto';
        const v = s.view || 'manifesto';
        if (v === 'lesson') {
          const tab = Number.isInteger(s.lessonTab) ? s.lessonTab : 0;
          return tab > 0 ? `#/lesson/${s.lessonId}/${tab}` : `#/lesson/${s.lessonId}`;
        }
        if (v === 'heritage') return `#/heritage/${this.heritageTab || 'stratify'}`;
        if (v === 'logic') return `#/logic/${this.logicTab || 'forms'}`;
        if (v === 'lab') return `#/lab/${this.labTab || 'scenarios'}`;
        if (v === 'journal') return `#/journal/${this.journalTab || 'beliefs'}`;
        if (v === 'library') {
          const exact = this.libSearch && DATA.CONCEPTS.find(c => this.normVi(c.vi.split('(')[0]) === this.normVi(this.libSearch));
          if (exact) return `#/concept/${exact.id}`;
          return this.libViewMode === 'graph' ? '#/library/graph' : '#/library';
        }
        return `#/${v}`;
      },

      syncHash(replace) {
        if (typeof window === 'undefined' || !window.location) return;
        const target = this.buildHash();
        if (window.location.hash === target) return;
        try {
          if (replace && window.history && typeof window.history.replaceState === 'function') {
            window.history.replaceState(null, '', target);
            return;
          }
          if (!Array.isArray(this._pendingAppHashes)) this._pendingAppHashes = [];
          this._pendingAppHashes.push(target);
          window.location.hash = target;
        } catch (e) {
          try {
            if (!Array.isArray(this._pendingAppHashes)) this._pendingAppHashes = [];
            this._pendingAppHashes.push(target);
            window.location.hash = target;
          } catch (e2) {}
        }
      },

      applyHashRoute(hashStr, shouldRender, shouldSave = true) {
        const clean = String(hashStr || '').replace(/^#\/?/, '').trim();
        if (!clean) return false;
        const parts = clean.split('/').map(p => {
          try { return decodeURIComponent(p); } catch (e) { return p; }
        });
        const head = parts[0];
        const sub = parts[1] || '';
        const arg2 = parts[2] || '';
        let matched = false;

        if (head === 'lesson' && hasOwnKey(DATA.LESSONS, sub)) {
          STORE.state.view = 'lesson';
          STORE.state.lessonId = sub;
          const t = Number(arg2);
          STORE.state.lessonTab = Number.isInteger(t) && t >= 0 && t <= 4 ? t : 0;
          matched = true;
        } else if (head === 'concept') {
          const target = DATA.CONCEPTS.find(c => c.id === sub);
          if (target) {
            STORE.state.view = 'library';
            this.libViewMode = 'list';
            this.graphSelectedId = target.id;
            this.libCat = 'Tất cả';
            this.libSearch = target.vi.split('(')[0].trim();
            matched = true;
          }
        } else if (head === 'library') {
          STORE.state.view = 'library';
          this.libViewMode = sub === 'graph' ? 'graph' : 'list';
          matched = true;
        } else if (head === 'heritage') {
          STORE.state.view = 'heritage';
          if (['stratify', 'aspects', 'quotes', 'exercise'].includes(sub)) this.heritageTab = sub;
          matched = true;
        } else if (head === 'logic') {
          STORE.state.view = 'logic';
          if (['forms', 'custom', 'syllogism', 'challenge'].includes(sub)) this.logicTab = sub;
          matched = true;
        } else if (head === 'lab') {
          STORE.state.view = 'lab';
          if (['scenarios', 'custom', 'bayes', 'premortem', 'calibration'].includes(sub)) this.labTab = sub;
          matched = true;
        } else if (head === 'journal') {
          STORE.state.view = 'journal';
          if (['beliefs', 'critiques', 'recall', 'backup'].includes(sub)) this.journalTab = sub;
          matched = true;
        } else if (['manifesto', 'path'].includes(head)) {
          STORE.state.view = head;
          matched = true;
        }

        if (matched) {
          if (shouldSave) STORE.save({ light: true });
          if (shouldRender) {
            this.closeDrawer();
            this.renderNav();
            this.render();
          }
        }
        return matched;
      },

      copyCurrentLink() {
        this.syncHash(true);
        const url = (typeof window !== 'undefined' && window.location) ? window.location.href : this.buildHash();
        if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(url)
            .then(() => this.toast('Đã sao chép liên kết trực tiếp!'))
            .catch(() => this.toast('Liên kết: ' + this.buildHash()));
        } else {
          this.toast('Liên kết: ' + this.buildHash());
        }
      },

      applyFontScale() {
        const fs = STORE.state.fontScale || 'md';
        document.documentElement.classList.toggle('fs-sm', fs === 'sm');
        document.documentElement.classList.toggle('fs-lg', fs === 'lg');
        const btn = document.getElementById('font-toggle-btn');
        if (btn) btn.textContent = fs === 'sm' ? 'A-' : fs === 'lg' ? 'A+' : 'A';
      },

      cycleFontSize() {
        const order = ['sm', 'md', 'lg'];
        const cur = STORE.state.fontScale || 'md';
        const next = order[(order.indexOf(cur) + 1) % order.length];
        STORE.state.fontScale = next;
        this.applyFontScale();
        STORE.save({ light: true });
        const label = next === 'sm' ? 'Nhỏ (14px)' : next === 'lg' ? 'Lớn (17px)' : 'Vừa (15px)';
        this.toast(`Cỡ chữ đọc: ${label}`);
      },

      methodFootnote(ids, customLead) {
        const list = (Array.isArray(ids) ? ids : [ids]).map(id => (hasOwnKey(DATA.SCIENCE_METHODS, id) ? DATA.SCIENCE_METHODS[id] : null)).filter(Boolean);
        if (!list.length) return '';
        const cites = list.map(m => `${this.esc(m.name)} (${this.esc(m.cite)})`).join(' · ');
        const lead = customLead ? this.esc(customLead) + ' ' : '';
        return `
          <div class="method-note">
            <strong>Cơ sở khoa học:</strong> ${lead}${cites}.
            <button type="button" class="link-btn t-12 ml-4" data-act="openBadgesModal" data-a="science">Xem nguồn</button>
          </div>`;
      },

      applyTheme() {
        const dark = STORE.state.theme === 'dark';
        document.documentElement.classList.toggle('dark', dark);
        const btn = document.getElementById('theme-toggle-btn');
        if (btn) btn.innerHTML = this.icon(dark ? 'sun' : 'moon');
      },

      toggleTheme() {
        STORE.state.theme = STORE.state.theme === 'dark' ? 'light' : 'dark';
        this.applyTheme();
        STORE.save({ light: true });
      },

      toggleDrawer() {
        this.drawerOpen = !this.drawerOpen;
        if (this.drawerOpen) {
          this._drawerLastFocus = document.activeElement;
          this.syncDrawer();
          const rail = document.getElementById('nav-rail');
          const firstFocus = rail?.querySelector('button:not([disabled]), [tabindex]:not([tabindex="-1"])');
          if (firstFocus && typeof firstFocus.focus === 'function') firstFocus.focus();
        } else {
          this.syncDrawer();
          const restore = this._drawerLastFocus || document.getElementById('menu-toggle-btn');
          if (restore && typeof restore.focus === 'function') restore.focus();
          this._drawerLastFocus = null;
        }
      },

      closeDrawer(restoreFocus = false) {
        const wasOpen = this.drawerOpen;
        this.drawerOpen = false;
        this.syncDrawer();
        if (wasOpen && restoreFocus) {
          const restore = this._drawerLastFocus || document.getElementById('menu-toggle-btn');
          if (restore && typeof restore.focus === 'function') restore.focus();
        }
        this._drawerLastFocus = null;
      },

      syncDrawer() {
        document.getElementById('nav-rail')?.classList.toggle('open', this.drawerOpen);
        document.getElementById('drawer-backdrop')?.classList.toggle('open', this.drawerOpen);
        const btn = document.getElementById('menu-toggle-btn');
        if (btn) btn.setAttribute('aria-expanded', this.drawerOpen ? 'true' : 'false');
      },

      navigate(view, opts) {
        this.flushActiveInputs();
        STORE.state.view = view;
        if (opts && opts.sub && view === 'heritage') this.heritageTab = opts.sub;
        if (opts && opts.sub && view === 'journal') this.journalTab = opts.sub;
        if (opts && opts.sub && view === 'logic') this.logicTab = opts.sub;
        if (opts && opts.sub && view === 'lab') this.labTab = opts.sub;
        if (opts && opts.sub && view === 'library') this.libViewMode = opts.sub === 'graph' ? 'graph' : 'list';
        STORE.save({ light: true });
        this.syncHash(false);
        if (document.getElementById('modal-root')?.classList.contains('open')) this.closeModal();
        this.closeDrawer();
        this.renderNav();
        this.render();
        window.scrollTo(0, 0);
      },

      openLesson(id) {
        if (!hasOwnKey(DATA.LESSONS, id)) return;
        this.flushActiveInputs();
        STORE.state.lessonId = id;
        STORE.state.lessonTab = 0;
        STORE.state.view = 'lesson';
        STORE.save({ light: true });
        this.syncHash(false);
        if (document.getElementById('modal-root')?.classList.contains('open')) this.closeModal();
        this.closeDrawer();
        this.renderNav();
        this.render();
        window.scrollTo(0, 0);
      },

      toast(msg, opts) {
        const root = document.getElementById('toast-root');
        if (!root) return;
        const el = document.createElement('div');
        el.className = 'toast';
        const span = document.createElement('span');
        span.textContent = msg;
        el.appendChild(span);
        const duration = (opts && Number(opts.duration)) || (opts && opts.onAction ? 6000 : 3000);
        let timer = null;
        if (opts && opts.actionLabel && typeof opts.onAction === 'function') {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'toast-action';
          btn.textContent = opts.actionLabel;
          btn.addEventListener('click', () => {
            if (timer) clearTimeout(timer);
            el.remove();
            opts.onAction();
          });
          el.appendChild(btn);
        }
        root.appendChild(el);
        timer = setTimeout(() => el.remove(), duration);
      },

      renderNav() {
        const cur = STORE.state.view === 'lesson' ? 'path' : STORE.state.view;
        const groups = ['Nền tảng', 'Thực hành', 'Tra cứu & Tự học'];
        const list = document.getElementById('rail-nav-list');
        if (!list) return;
        list.innerHTML = groups.map(g => {
          const items = DATA.NAV.filter(n => n.group === g);
          return `
            <div class="rail-section-label">${g}</div>
            ${items.map(n => `
              <button type="button" class="rail-item ${cur === n.id ? 'active' : ''}" ${cur === n.id ? 'aria-current="page"' : ''} data-act="navigate" data-a="${UI.esc(n.id)}">
                <span class="rail-ico">${this.icon(n.id)}</span>
                <span>${this.esc(n.label)}</span>
              </button>
            `).join('')}
          `;
        }).join('');
      },

      renderReadOnlyBanner() {
        if (typeof STORE === 'undefined' || typeof STORE.isReadOnly !== 'function' || !STORE.isReadOnly()) return '';
        const reason = STORE._readOnlyReason || 'read_only';
        const ver = STORE._futureVersion ? ` v${STORE._futureVersion}` : '';
        const labels = {
          app_schema_future: `Phát hiện dữ liệu phiên bản mới hơn${ver}. Ứng dụng chuyển sang chế độ chỉ đọc (read-only) để bảo toàn dữ liệu.`,
          db_version_newer: 'Cơ sở dữ liệu IndexedDB thuộc phiên bản mới hơn. Đang ở chế độ chỉ đọc để tránh ghi đè.',
          db_version_changed: 'Phiên bản cơ sở dữ liệu vừa thay đổi ở tab khác. Hãy tải lại trang để đồng bộ.',
          stale_tab: 'Tab này đang giữ bản dữ liệu cũ hơn tab khác. Đã khóa chỉ đọc để chống ghi đè; hãy tải lại trang hoặc xuất gói khôi phục.',
          confirmed_out_of_protocol_state: 'Phát hiện dữ liệu bị thay đổi ngoài giao thức (lệch dấu vết nội dung hoặc sai trạng thái phiên bản). Dữ liệu lưu hiện có được giữ nguyên; hãy xuất gói khôi phục.',
          corrupt_metadata: 'Metadata phiên bản lưu trữ bị hỏng. Đã khóa chỉ đọc để chờ khôi phục thủ công.',
          corrupt_idb_state: 'Bản ghi dữ liệu trong IndexedDB không hợp lệ. Đã khóa chỉ đọc để bảo toàn.',
          corrupt_ls_state: 'Dữ liệu trong localStorage không hợp lệ. Đã khóa chỉ đọc để bảo toàn.',
          ambiguous: 'Phát hiện xung đột dữ liệu giữa localStorage và IndexedDB. Đã sao lưu 2 khe và khóa chỉ đọc.',
          open_error: 'Không mở được IndexedDB. Đã khóa chỉ đọc theo chính sách bảo toàn dữ liệu.',
          open_blocked: 'IndexedDB đang bị chặn bởi tab khác. Đã khóa chỉ đọc; hãy đóng các tab cũ và tải lại.'
        };
        const msg = labels[reason] || 'Ứng dụng đang ở chế độ chỉ đọc (read-only) để bảo toàn dữ liệu.';
        return `<div class="vbar-accent stack-sm" role="alert"><div><strong>Chế độ chỉ đọc (Read-Only):</strong> ${this.esc(msg)}</div><div class="row gap-6"><button type="button" class="btn btn-sm" data-act="exportRecoveryJSON">Xuất gói khôi phục (.json)</button><button type="button" class="btn btn-sm" data-act="exportJSON">Xuất bản đang mở (.json)</button></div></div>`;
      },

      render(opts) {
        const main = document.getElementById('app-main');
        if (!main) return;
        const preserveFocus = !!(opts && opts.preserveFocus);
        const focusId = preserveFocus && typeof document !== 'undefined' && document.activeElement && main.contains(document.activeElement)
          ? (document.activeElement.id || '')
          : '';
        const openAccIds = [];
        if (typeof main.querySelectorAll === 'function') {
          main.querySelectorAll('details[data-acc-id][open]').forEach(d => {
            if (d.dataset && d.dataset.accId) openAccIds.push(d.dataset.accId);
          });
        }
        const v = STORE.state.view;
        try {
          const roBanner = this.renderReadOnlyBanner();
          let html = '';
          if (v === 'manifesto') html = this.viewManifesto();
          else if (v === 'path') html = this.viewPath();
          else if (v === 'lesson') html = this.viewLesson();
          else if (v === 'heritage') html = this.viewHeritage();
          else if (v === 'logic') html = this.viewLogic();
          else if (v === 'lab') html = this.viewLab();
          else if (v === 'library') html = this.viewLibrary();
          else if (v === 'journal') html = this.viewJournal();
          else html = this.viewManifesto();
          main.innerHTML = roBanner + html;
          if (openAccIds.length > 0 && typeof main.querySelector === 'function') {
            openAccIds.forEach(accId => {
              const target = main.querySelector(`details[data-acc-id="${accId}"]`);
              if (target) target.open = true;
            });
          }
          if (focusId) {
            const el = document.getElementById(focusId);
            if (el && typeof el.focus === 'function') el.focus();
          }
        } catch (err) {
          main.innerHTML = `
            <div class="vbar-accent stack-sm">
              <h3>Đã xảy ra lỗi hiển thị</h3>
              <p class="muted">${this.esc(err.message)}</p>
              <div class="row">
                <button type="button" class="btn btn-primary btn-sm" data-act="navigate" data-a="manifesto">Về trang chính</button>
                <button type="button" class="btn btn-sm" data-act="exportJSON">Sao lưu JSON</button>
              </div>
            </div>`;
        }
      }
};
