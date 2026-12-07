'use strict';

/* =========================================================================
   UI (1/6): Trạng thái giao diện, Điều hướng, Tìm kiếm toàn cục, Modal & Lưu nháp
   ========================================================================= */
const UI = {
      drawerOpen: false,
      _suppressHash: false,
      lastFocusedEl: null,
      quickDashCollapsed: false,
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
      labAiReply: null,
      labLoading: false,
      customLabDraft: { title: '', claim: '', grounds: '', warrant: '', rebuttal: '', sources: '', steelman: '', falsifier: '', conf: 65 },
      customLabAiReply: null,
      customLabLoading: false,
      bayesState: { N: 1000, prior: 1, sens: 90, spec: 90, hLabel: 'mắc bệnh', eLabel: 'xét nghiệm Dương tính' },
      premortemDraft: { title: '', baseRate: '', conf: 75, f1: '', s1: 'high', m1: '', f2: '', s2: 'med', m2: '', f3: '', s3: 'med', m3: '', upside: '', maxLoss: '', killRule: '' },
      libSearch: '',
      libCat: 'Tất cả',
      libViewMode: 'list',
      graphSelectedId: 'bayesian_updating',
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
        s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
        s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
        s = s.replace(/(^|[^\w*])\*([^*\n]+)\*(?!\w)/g, '$1<em>$2</em>');
        return s;
      },

      renderSafeMd(text) {
        const raw = String(text || '').trim();
        if (!raw) return '';
        const fmtInline = (line) => this.renderSafeInlineMd(line);
        const lines = raw.split(/\r?\n/);
        const out = [];
        let listType = null;
        const closeList = () => { if (listType) { out.push(`</${listType}>`); listType = null; } };
        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line) { closeList(); continue; }
          const ulM = line.match(/^[-*•]\s+(.+)$/);
          const olM = line.match(/^\d+[.)]\s+(.+)$/);
          if (ulM) {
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
        closeList();
        return `<div class="md-body prose">${out.join('')}</div>`;
      },

      badge(key) {
        const b = hasOwnKey(DATA.BADGES, key) ? DATA.BADGES[key] : DATA.BADGES.theory;
        return `<span class="badge ${b.cls}" title="${this.esc(b.desc)}">${this.esc(b.label)}</span>`;
      },


      ACTIONS: {
        navigate: (el) => UI.navigate(el.dataset.a, el.dataset.b ? { sub: el.dataset.b } : undefined),
        openLesson: (el) => UI.openLesson(el.dataset.a),
        toggleDrawer: () => UI.toggleDrawer(),
        closeDrawer: () => UI.closeDrawer(),
        closeModal: () => UI.closeModal(),
        openSearchModal: () => UI.openSearchModal(),
        openBadgesModal: (el) => UI.openBadgesModal(el.dataset.a),
        cycleFontSize: () => UI.cycleFontSize(),
        toggleTheme: () => UI.toggleTheme(),
        copyCurrentLink: () => UI.copyCurrentLink(),
        jumpFromSearch: (el) => UI.jumpFromSearch(el.dataset.a, el.dataset.b),
        openCritiqueByKey: (el) => UI.openCritiqueByKey(el.dataset.a),
        saveCritique: () => UI.saveCritique(),
        toggleQuickDash: () => { UI.quickDashCollapsed = !UI.quickDashCollapsed; UI.render(); },
        setOnboardingGoal: (el) => UI.setOnboardingGoal(el.dataset.a),
        dismissOnboarding: () => UI.dismissOnboarding(),
        hideHomeRecall: () => { UI.homeRecallHidden = true; UI.render(); },
        revealHomeRecall: () => UI.revealHomeRecall(),
        skipHomeRecall: () => UI.skipHomeRecall(),
        rateHomeRecall: (el) => UI.rateHomeRecall(el.dataset.a, el.dataset.b),
        toggleManifestoQ: (el) => UI.toggleManifestoQ(el.dataset.a),
        saveManifestoReflection: (el) => UI.saveManifestoReflection(el.dataset.a),
        openConceptFromLesson: (el) => UI.openConceptFromLesson(el.dataset.a),
        setLessonTab: (el) => UI.setLessonTab(Number(el.dataset.a)),
        setDepth: (el) => UI.setDepth(el.dataset.a),
        saveLessonInit: (el) => UI.saveLessonInit(el.dataset.a === 'true'),
        saveLessonFinal: (el) => UI.saveLessonFinal(el.dataset.a === 'true'),
        sendLessonToJournal: (el) => UI.sendLessonToJournal(el.dataset.a),
        openQuickCreateCard: (el) => UI.openQuickCreateCard(el.dataset.a),
        closeAndQuickCreateCard: (el) => { UI.closeModal(); UI.openQuickCreateCard(el.dataset.a); },
        saveQuickCreateCard: () => UI.saveQuickCreateCard(),
        rateCheckpointCard: (el) => UI.rateCheckpointCard(el.dataset.a, el.dataset.b),
        toggleBookmark: (el) => UI.toggleBookmark(el.dataset.a),
        selectHeritageTradition: (el) => UI.selectHeritageTradition(el.dataset.a),
        setHeritageLayer: (el) => { UI.heritageLayerId = el.dataset.a; UI.render(); },
        startHeritageExercise: (el) => UI.startHeritageExercise(el.dataset.a),
        startHeritageExerciseFromProfile: (el) => UI.startHeritageExerciseFromProfile(el.dataset.a),
        setProfileCompareMode: (el) => { UI.profileCompareMode = el.dataset.a === 'true'; UI.render(); },
        setProfileId: (el) => { UI.profileId = el.dataset.a; UI.render(); },
        toggleQuoteReflect: (el) => UI.toggleQuoteReflect(el.dataset.a),
        saveQuoteReflection: (el) => UI.saveQuoteReflection(el.dataset.a),
        applyHeritagePreset: (el) => UI.applyHeritagePreset(el.dataset.a),
        setHeritageStance: (el) => UI.setHeritageStance(el.dataset.a),
        setHeritageTab: (el) => UI.setHeritageTab(el.dataset.a),
        syncHeritageDraft: (el) => UI.syncHeritageDraft(el.dataset.a === 'true'),
        clearHeritageDraft: () => UI.clearHeritageDraft(),
        submitHeritageWork: () => UI.submitHeritageWork(),
        setLogicPremTruth: (el) => UI.setLogicPremTruth(el.dataset.a, el.dataset.b),
        resetLogicVars: () => UI.resetLogicVars(),
        setLogicTab: (el) => UI.setLogicTab(el.dataset.a),
        selectLogicForm: (el) => UI.selectLogicForm(el.dataset.a),
        insertLogicSym: (el) => UI.insertLogicSym(el.dataset.a),
        applyLogicPreset: (el) => UI.applyLogicPreset(el.dataset.a),
        runCustomLogic: () => UI.runCustomLogic(),
        applySylPreset: (el) => UI.applySylPreset(el.dataset.a),
        setChallengeChoice: (el) => UI.setChallengeChoice(el.dataset.a, el.dataset.b),
        revealChallenge: (el) => UI.revealChallenge(el.dataset.a),
        stepChallenge: (el) => UI.stepChallenge(Number(el.dataset.a)),
        inspectChallengeRef: (el) => UI.inspectChallengeRef(el.dataset.a),
        applyBayesPreset: (el) => UI.applyBayesPreset(el.dataset.a),
        setLabTab: (el) => UI.setLabTab(el.dataset.a),
        setLabScenario: (el) => UI.setLabScenario(el.dataset.a),
        setLabFilter: (el) => UI.setLabFilter(el.dataset.a),
        stepLabScenario: (el) => UI.stepLabScenario(Number(el.dataset.a)),
        setLabMode: (el) => UI.setLabMode(el.dataset.a),
        saveAiConfig: () => UI.saveAiConfig(),
        clearAiConfig: () => UI.clearAiConfig(),
        pickAiModelPreset: (el) => UI.pickAiModelPreset(el.dataset.a),
        clearAiSession: (el) => UI.clearAiSession(el.dataset.a),
        cancelAiRequest: () => UI.cancelAiRequest(),
        saveLabAudit: (el) => UI.saveLabAudit(el.dataset.a),
        sendLabToJournal: (el) => UI.sendLabToJournal(el.dataset.a),
        askLabAI: (el) => UI.askLabAI(el.dataset.a),
        sendLabFollowup: (el) => UI.sendLabFollowup(el.dataset.a),
        askCustomLabAI: () => UI.askCustomLabAI(),
        sendCustomFollowup: () => UI.sendCustomFollowup(),
        saveCustomLabCase: () => UI.saveCustomLabCase(),
        clearCustomLabDraft: () => UI.clearCustomLabDraft(),
        loadCustomCaseToDraft: (el) => UI.loadCustomCaseToDraft(el.dataset.a),
        deleteCustomLabCase: (el) => UI.deleteCustomLabCase(el.dataset.a),
        savePremortem: () => UI.savePremortem(),
        clearPremortemDraft: () => UI.clearPremortemDraft(),
        deletePremortem: (el) => UI.deletePremortem(el.dataset.a),
        setLibViewMode: (el) => UI.setLibViewMode(el.dataset.a),
        setLibCat: (el) => { UI.libCat = el.dataset.a; UI.render(); },
        clearLibFilters: () => { UI.libSearch = ''; UI.libCat = 'Tất cả'; UI.syncHash(true); UI.render(); },
        jumpConcept: (el) => UI.jumpConcept(el.dataset.a),
        selectGraphConcept: (el) => UI.selectGraphConcept(el.dataset.a),
        setJournalTab: (el) => UI.setJournalTab(el.dataset.a),
        addJournal: () => UI.addJournal(),
        deleteJournal: (el) => UI.deleteJournal(el.dataset.a),
        deleteReflection: (el) => UI.deleteReflection(el.dataset.a),
        deleteCritique: (el) => UI.deleteCritique(el.dataset.a),
        deleteHeritageWork: (el) => UI.deleteHeritageWork(el.dataset.a),
        toggleNewCardForm: () => UI.toggleNewCardForm(),
        hideNewCardForm: () => { UI.showNewCardForm = false; UI.render(); },
        addCustomRecallCard: () => UI.addCustomRecallCard(),
        deleteCustomRecallCard: (el) => UI.deleteCustomRecallCard(el.dataset.a),
        setRecallFilter: (el) => UI.setRecallFilter(el.dataset.a),
        revealRecall: () => UI.revealRecall(),
        rateRecall: (el) => UI.rateRecall(el.dataset.a, el.dataset.b),
        stepRecall: (el) => UI.stepRecall(Number(el.dataset.a)),
        exportJSON: () => STORE.exportJSON(),
        exportMarkdown: () => STORE.exportMarkdown(),
        exportAnkiTSV: () => STORE.exportAnkiTSV(),
        triggerImportJSON: () => document.getElementById('import-json-input')?.click(),
        openEncryptModal: () => UI.openEncryptModal(),
        doEncryptExport: () => UI.doEncryptExport(),
        doDecryptImport: () => UI.doDecryptImport(),
        triggerImportPack: () => document.getElementById('import-pack-input')?.click(),
        downloadSamplePack: () => UI.downloadSamplePack(),
        removeContentPack: (el) => UI.removeContentPack(el.dataset.a),
        confirmReset: () => UI.confirmReset(),
        doReset: () => {
          STORE.reset(); UI.closeModal(); UI.applyTheme(); UI.applyFontScale();
          UI.syncHash(true); UI.renderNav(); UI.render(); UI.toast('Đã đặt lại dữ liệu về mặc định.');
        },
        hardReset: () => {
          try { localStorage.removeItem('logos_v12_state'); } catch (e) {}
          const reload = () => { if (typeof location !== 'undefined') location.reload(); };
          if (typeof STORE !== 'undefined' && typeof STORE.clearIDB === 'function') {
            STORE.clearIDB().then(reload, reload);
          } else {
            reload();
          }
        }
      },

      INPUT_ACTIONS: {
        setLibSearch: (el) => UI.setLibSearch(el.value),
        updateBayesLive: () => UI.updateBayesLive(),
        updateGlobalSearch: (el) => UI.updateGlobalSearch(el.value),
        updateLabSliders: () => UI.updateLabSliders(),
        updateLessonPostConf: (el) => UI.updateLessonPostConf(el.value, Number(el.dataset.a)),
        updateLogicLive: () => UI.updateLogicLive(),
        updateSylTermsLive: () => UI.updateSylTermsLive(),
        syncAiThinkingUI: () => UI.syncAiThinkingUI(),
        syncSliderLabel: (el) => {
          const t = document.getElementById(el.dataset.a);
          if (t) t.textContent = el.value + '%';
        }
      },

      CHANGE_ACTIONS: {
        setProfileCompareA: (el) => { UI.profileCompareA = el.value; UI.render(); },
        setProfileCompareB: (el) => { UI.profileCompareB = el.value; UI.render(); },
        setSylParam: (el) => UI.setSylParam(el.dataset.a, el.value),
        syncHeritageDraft: () => UI.syncHeritageDraft(false),
        updateBayesLive: () => UI.updateBayesLive(),
        setLabScenarioSelect: (el) => UI.setLabScenario(el.value),
        setLabLessonFilter: (el) => UI.setLabLessonFilter(el.value),
        onAiProviderChange: (el) => UI.onAiProviderChange(el.value),
        setRecallTopicFilter: (el) => UI.setRecallTopicFilter(el.value)
      },

      FOCUS_ACTIONS: {
        setLogicExprFocus: (el) => { UI.logicExprFocusId = el.dataset.a; }
      },

      bindDelegatedEvents() {
        if (this._delegatedBound) return;
        this._delegatedBound = true;
        document.addEventListener('click', (e) => {
          const t = e.target;
          if (t && t.id === 'modal-root') { this.closeModal(); return; }
          const el = t && t.closest ? t.closest('[data-act]') : null;
          if (!el) return;
          const fn = this.ACTIONS[el.dataset.act];
          if (typeof fn === 'function') fn(el, e);
        });
        document.addEventListener('input', (e) => {
          const el = e.target && e.target.closest ? e.target.closest('[data-in]') : null;
          if (!el) return;
          const fn = this.INPUT_ACTIONS[el.dataset.in];
          if (typeof fn === 'function') fn(el, e);
        });
        document.addEventListener('change', (e) => {
          const el = e.target && e.target.closest ? e.target.closest('[data-chg]') : null;
          if (!el) return;
          const fn = this.CHANGE_ACTIONS[el.dataset.chg];
          if (typeof fn === 'function') fn(el, e);
        });
        document.addEventListener('focusin', (e) => {
          const el = e.target && e.target.closest ? e.target.closest('[data-foc]') : null;
          if (!el) return;
          const fn = this.FOCUS_ACTIONS[el.dataset.foc];
          if (typeof fn === 'function') fn(el, e);
        });
        document.addEventListener('keydown', (e) => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          const el = e.target && e.target.closest ? e.target.closest('[role="button"][data-act]') : null;
          if (!el) return;
          const tag = (el.tagName || '').toUpperCase();
          if (tag === 'BUTTON' || tag === 'A' || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
          e.preventDefault();
          const fn = this.ACTIONS[el.dataset.act];
          if (typeof fn === 'function') fn(el, e);
        });
      },

      init() {
        STORE.load();
        this.applyTheme();
        this.applyFontScale();
        this.bindImport();
        this.bindDelegatedEvents();
        this.bindGlobalEvents();
        const initialHash = (typeof window !== 'undefined' && window.location && window.location.hash) || '';
        if (initialHash && initialHash.startsWith('#/')) {
          this.applyHashRoute(initialHash, false);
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
        this._suppressHash = true;
        try {
          if (replace && window.history && typeof window.history.replaceState === 'function') {
            window.history.replaceState(null, '', target);
          } else {
            window.location.hash = target;
          }
        } catch (e) {
          try { window.location.hash = target; } catch (e2) {}
        }
        setTimeout(() => { this._suppressHash = false; }, 0);
      },

      applyHashRoute(hashStr, shouldRender) {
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
          if (['scenarios', 'custom', 'bayes', 'premortem'].includes(sub)) this.labTab = sub;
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
          STORE.save();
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
        STORE.save();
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
            <button type="button" class="link-btn" style="font-size:12px; margin-left:4px;" data-act="openBadgesModal" data-a="science">Xem nguồn</button>
          </div>`;
      },

      bindGlobalEvents() {
        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') {
            const modalOpen = document.getElementById('modal-root')?.classList.contains('open');
            if (modalOpen) this.closeModal();
            else if (this.drawerOpen) this.closeDrawer();
          } else if (e.key === 'Tab') {
            const modalOpen = document.getElementById('modal-root')?.classList.contains('open');
            const box = document.getElementById('modal-box');
            if (modalOpen && box) {
              const focusables = Array.from(box.querySelectorAll('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'));
              if (focusables.length > 0) {
                const first = focusables[0], last = focusables[focusables.length - 1];
                if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
                else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
              }
            }
          } else if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
            const ae = document.activeElement;
            const tag = (ae?.tagName || '').toUpperCase();
            if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT' && !ae?.isContentEditable) {
              const modalOpen = document.getElementById('modal-root')?.classList.contains('open');
              if (!modalOpen) {
                e.preventDefault();
                this.openSearchModal();
              }
            }
          } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            const aid = document.activeElement?.id;
            if (aid === 'rc-draft' && !this.recallRevealed) { e.preventDefault(); this.revealRecall(); }
            else if (aid === 'home-rc-draft' && !this.homeRecallRevealed) { e.preventDefault(); this.revealHomeRecall(); }
          } else if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
            const aid = document.activeElement?.id;
            if (aid === 'lg-expr-conc') { e.preventDefault(); this.runCustomLogic(); }
            else if (aid === 'enc-pass-2') { e.preventDefault(); this.doEncryptExport(); }
            else if (aid === 'dec-pass') { e.preventDefault(); this.doDecryptImport(); }
            else if (aid === 'gs-input') {
              const hits = document.querySelectorAll('#gs-results .search-hit');
              if (hits.length > 0) {
                e.preventDefault();
                const target = hits[Math.min(this.searchActiveIdx, hits.length - 1)] || hits[0];
                target.click();
              }
            }
          } else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && document.activeElement?.id === 'gs-input') {
            const hits = document.querySelectorAll('#gs-results .search-hit');
            if (hits.length > 0) {
              e.preventDefault();
              this.searchActiveIdx = e.key === 'ArrowDown'
                ? (this.searchActiveIdx + 1) % hits.length
                : (this.searchActiveIdx - 1 + hits.length) % hits.length;
              hits.forEach((el, idx) => el.classList.toggle('active', idx === this.searchActiveIdx));
              hits[this.searchActiveIdx]?.scrollIntoView?.({ block: 'nearest' });
            }
          } else if (['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) {
            const active = document.activeElement;
            if (active && active.getAttribute && active.getAttribute('role') === 'tab') {
              const list = active.closest('[role="tablist"]');
              if (list) {
                const tabs = Array.from(list.querySelectorAll('[role="tab"]:not([disabled])'));
                const idx = tabs.indexOf(active);
                if (idx >= 0 && tabs.length > 1) {
                  e.preventDefault();
                  const nextIdx = e.key === 'ArrowRight' ? (idx + 1) % tabs.length
                    : e.key === 'ArrowLeft' ? (idx - 1 + tabs.length) % tabs.length
                    : e.key === 'Home' ? 0 : tabs.length - 1;
                  tabs[nextIdx].focus();
                  tabs[nextIdx].click();
                }
              }
            }
          }
        });
        window.addEventListener('hashchange', () => {
          if (this._suppressHash) return;
          this.flushActiveInputs();
          this.applyHashRoute(window.location.hash, true);
        });
        window.addEventListener('beforeunload', () => {
          this.flushActiveInputs();
        });
      },

      /* Silently preserve any unsaved text inputs before re-rendering or switching views */
      flushActiveInputs() {
        let dirty = false;

        // 1. Lesson inputs (Tab 0 & Tab 4)
        const initTxt = document.getElementById('ls-init-text');
        const initConf = document.getElementById('ls-init-conf');
        const postTxt = document.getElementById('ls-post-text');
        const postConf = document.getElementById('ls-post-conf');
        const noteTxt = document.getElementById('ls-note');
        if (initTxt || postTxt || noteTxt) {
          const id = STORE.state.lessonId;
          const prev = STORE.state.lessonInputs[id] || { initText: '', initConf: 60, postText: '', postConf: 60, note: '' };
          STORE.state.lessonInputs[id] = Object.assign({}, prev, {
            initText: initTxt ? initTxt.value : prev.initText,
            initConf: initConf ? Number(initConf.value) : prev.initConf,
            postText: postTxt ? postTxt.value : prev.postText,
            postConf: postConf ? Number(postConf.value) : prev.postConf,
            note: noteTxt ? noteTxt.value : prev.note
          });
          dirty = true;
        }

        // 2. Lab inputs (Tab A: Scenarios, Tab B: Custom Case, Tab D: Pre-mortem)
        const lbStance = document.getElementById('lb-stance');
        if (lbStance) {
          const scId = this.labScenarioId;
          const prev = STORE.state.labAudits[scId] || { stance: '', premises: '', conf: 65, postConf: 65, hidden: '', steelman: '', falsifier: '', check: '' };
          const lbPrem = document.getElementById('lb-prem');
          const lbConf = document.getElementById('lb-conf');
          const lbPostConf = document.getElementById('lb-post-conf');
          const lbHidden = document.getElementById('lb-hidden');
          const lbSteel = document.getElementById('lb-steel');
          const lbFals = document.getElementById('lb-fals');
          const lbCheck = document.getElementById('lb-check');
          STORE.state.labAudits[scId] = Object.assign({}, prev, {
            stance: lbStance.value,
            premises: lbPrem ? lbPrem.value : prev.premises,
            conf: lbConf ? Number(lbConf.value) : prev.conf,
            postConf: lbPostConf ? Number(lbPostConf.value) : (prev.postConf ?? prev.conf),
            hidden: lbHidden ? lbHidden.value : prev.hidden,
            steelman: lbSteel ? lbSteel.value : prev.steelman,
            falsifier: lbFals ? lbFals.value : prev.falsifier,
            check: lbCheck ? lbCheck.value : prev.check
          });
          dirty = true;
        }
        const lbFup = document.getElementById('lb-followup');
        if (lbFup) this.labFollowupDraft = lbFup.value;
        const clFup = document.getElementById('cl-followup');
        if (clFup) this.customFollowupDraft = clFup.value;
        const clTitle = document.getElementById('cl-title');
        if (clTitle) {
          this.customLabDraft = {
            title: clTitle.value,
            claim: document.getElementById('cl-claim')?.value || '',
            grounds: document.getElementById('cl-grounds')?.value || '',
            warrant: document.getElementById('cl-warrant')?.value || '',
            rebuttal: document.getElementById('cl-rebuttal')?.value || '',
            sources: document.getElementById('cl-sources')?.value || '',
            steelman: document.getElementById('cl-steelman')?.value || '',
            falsifier: document.getElementById('cl-falsifier')?.value || '',
            conf: Number(document.getElementById('cl-conf')?.value || 65)
          };
        }
        const pmTitle = document.getElementById('pm-title');
        if (pmTitle) {
          this.premortemDraft = {
            title: pmTitle.value,
            baseRate: document.getElementById('pm-br')?.value || '',
            conf: Number(document.getElementById('pm-conf')?.value || 75),
            f1: document.getElementById('pm-f1')?.value || '', s1: document.getElementById('pm-s1')?.value || 'high', m1: document.getElementById('pm-m1')?.value || '',
            f2: document.getElementById('pm-f2')?.value || '', s2: document.getElementById('pm-s2')?.value || 'med',  m2: document.getElementById('pm-m2')?.value || '',
            f3: document.getElementById('pm-f3')?.value || '', s3: document.getElementById('pm-s3')?.value || 'med',  m3: document.getElementById('pm-m3')?.value || '',
            upside: document.getElementById('pm-up')?.value || '',
            maxLoss: document.getElementById('pm-loss')?.value || '',
            killRule: document.getElementById('pm-kill')?.value || ''
          };
        }

        // 3. Heritage 9-step exercise draft
        if (document.getElementById('h-target')) {
          this.syncHeritageDraft(false);
          dirty = false; // syncHeritageDraft already saves
        }

        // 4. Manifesto & Heritage Quote open reflection drafts (in-memory)
        if (this.activeManifestoQ) {
          const mqEl = document.getElementById('mq-input-' + this.activeManifestoQ);
          if (mqEl) this.manifestoDrafts[this.activeManifestoQ] = mqEl.value;
        }
        if (this.activeQuoteReflectId) {
          const hqEl = document.getElementById('hq-input-' + this.activeQuoteReflectId);
          if (hqEl) this.quoteReflectDrafts[this.activeQuoteReflectId] = hqEl.value;
        }

        // 5. Journal new belief draft & Recall draft (in-memory)
        const jTopic = document.getElementById('j-topic');
        if (jTopic) {
          this.journalDraft = {
            topic: jTopic.value,
            before: document.getElementById('j-before')?.value || '',
            after: document.getElementById('j-after')?.value || '',
            beforeConf: Number(document.getElementById('j-bc')?.value || 75),
            afterConf: Number(document.getElementById('j-ac')?.value || 60),
            evidence: document.getElementById('j-ev')?.value || '',
            falsifier: document.getElementById('j-fals')?.value || ''
          };
        }
        const rcEl = document.getElementById('rc-draft');
        if (rcEl) this.recallDraft = rcEl.value;
        const hrcEl = document.getElementById('home-rc-draft');
        if (hrcEl) this.homeRecallDraft = hrcEl.value;
        const ncQ = document.getElementById('nc-q');
        if (ncQ) {
          this.newCardDraft = {
            topic: document.getElementById('nc-topic')?.value || '',
            q: ncQ.value,
            a: document.getElementById('nc-a')?.value || ''
          };
        }

        // 6. Logic Workshop active drafts (in-memory)
        const lgP = document.getElementById('lg-p-input');
        if (lgP) {
          this.logicCustomVars[this.logicFormId] = {
            P: lgP.value,
            Q: document.getElementById('lg-q-input')?.value || '',
            R: document.getElementById('lg-r-input')?.value || ''
          };
        }
        const lgEp = document.getElementById('lg-expr-prem');
        if (lgEp) {
          this.logicExprPremises = lgEp.value;
          this.logicExprConc = document.getElementById('lg-expr-conc')?.value || '';
        }
        const sylS = document.getElementById('syl-s-input');
        if (sylS) {
          this.sylState.S = sylS.value;
          this.sylState.M = document.getElementById('syl-m-input')?.value || this.sylState.M;
          this.sylState.P = document.getElementById('syl-p-input')?.value || this.sylState.P;
        }
        const chNote = document.getElementById('ch-note-input');
        if (chNote) {
          const ch = DATA.LOGIC_CHALLENGES[this.challengeIdx];
          if (ch) {
            this.challengeState[ch.id] = Object.assign({}, this.challengeState[ch.id] || {}, { note: chNote.value });
          }
        }

        if (dirty) STORE.save();
      },

      applyTheme() {
        const dark = STORE.state.theme === 'dark';
        document.documentElement.classList.toggle('dark', dark);
        const btn = document.getElementById('theme-toggle-btn');
        if (btn) btn.textContent = dark ? '☀' : '☾';
      },

      toggleTheme() {
        STORE.state.theme = STORE.state.theme === 'dark' ? 'light' : 'dark';
        this.applyTheme();
        STORE.save();
      },

      toggleDrawer() {
        this.drawerOpen = !this.drawerOpen;
        this.syncDrawer();
      },

      closeDrawer() {
        this.drawerOpen = false;
        this.syncDrawer();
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
        STORE.save();
        this.syncHash(false);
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
        STORE.save();
        this.syncHash(false);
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

      openModal(html) {
        const root = document.getElementById('modal-root');
        if (root && !root.classList.contains('open')) {
          this.lastFocusedEl = document.activeElement;
        }
        const box = document.getElementById('modal-box');
        box.innerHTML = html;
        if (root) root.classList.add('open');
        const firstBtn = box.querySelector('button, input, textarea, select');
        if (firstBtn) firstBtn.focus();
      },

      closeModal() {
        document.getElementById('modal-root')?.classList.remove('open');
        this._pendingEncryptedBackup = null;
        if (this.lastFocusedEl && typeof this.lastFocusedEl.focus === 'function') {
          this.lastFocusedEl.focus();
        }
        this.lastFocusedEl = null;
      },

      openBadgesModal(tab) {
        const active = tab === 'science' ? 'science' : 'badges';
        const badgeRows = Object.keys(DATA.BADGES).map(k => `
          <div style="padding:10px 0; border-bottom:1px solid var(--border);">
            <div style="margin-bottom:4px;">${this.badge(k)}</div>
            <p class="muted">${this.esc(DATA.BADGES[k].desc)}</p>
          </div>
        `).join('');

        const sciRows = Object.values(DATA.SCIENCE_METHODS).map(m => `
          <div class="stack-sm" style="padding:10px 0; border-bottom:1px solid var(--border); gap:4px;">
            <div style="font-size:14px; font-weight:600; color:var(--ink);">${this.esc(m.name)}</div>
            <p class="muted" style="color:var(--ink-2);">${this.esc(m.short)}</p>
            <div class="muted" style="font-size:12px;"><strong>Nguồn học thuật:</strong> ${this.esc(m.fullCite)}</div>
            <div><a href="https://scholar.google.com/scholar?q=${encodeURIComponent(m.scholarQ)}" target="_blank" rel="noopener noreferrer" style="font-size:12px; font-weight:600;">Kiểm chứng trên Google Scholar ↗</a></div>
          </div>
        `).join('');

        this.openModal(`
          <div class="between" style="margin-bottom:10px;">
            <h3>${active === 'science' ? 'Cơ sở Khoa học các Phương pháp trong LOGOS' : 'Quy ước Nhận thức (5 Nhãn Chắc chắn)'}</h3>
            <button type="button" class="icon-btn" data-act="closeModal" aria-label="Đóng">✕</button>
          </div>
          <div class="tab-bar" role="tablist" style="margin-bottom:10px;">
            <button type="button" role="tab" aria-selected="${active === 'badges' ? 'true' : 'false'}" class="tab-btn ${active === 'badges' ? 'active' : ''}" data-act="openBadgesModal" data-a="badges">5 Nhãn Chắc chắn</button>
            <button type="button" role="tab" aria-selected="${active === 'science' ? 'true' : 'false'}" class="tab-btn ${active === 'science' ? 'active' : ''}" data-act="openBadgesModal" data-a="science">Cơ sở Khoa học (${Object.keys(DATA.SCIENCE_METHODS).length})</button>
          </div>
          ${active === 'badges'
            ? `<p class="muted" style="margin-bottom:8px;">Mọi nội dung trong LOGOS đều phân biệt rõ mức độ chắc chắn để không tạo cảm giác chắc chắn giả tạo. Người học luôn có quyền phản biện cả bài học lẫn AI.</p>${badgeRows}`
            : `<p class="muted" style="margin-bottom:8px;">Các công cụ trong LOGOS không thiết kế theo cảm tính mà bám sát bằng chứng thực nghiệm trong khoa học nhận thức và tâm lý học giáo dục (mọi nguồn đều dẫn thẳng sang Google Scholar để tự kiểm chứng):</p>${sciRows}`
          }
          <div style="margin-top:14px; text-align:right;">
            <button type="button" class="btn btn-primary btn-sm" data-act="closeModal">Đã rõ</button>
          </div>
        `);
      },

      /* Global Search across Lessons, Concepts, Heritage Traditions/Profiles/Quotes & Lab (diacritic-insensitive) */
      collectGlobalSearchHits(query) {
        const q = this.normVi(query);
        const hits = [];
        if (!q) {
          DATA.LESSON_ORDER.slice(0, 5).forEach(id => {
            const l = DATA.LESSONS[id];
            hits.push({ type: 'Bài học', title: `${l.id}: ${l.title}`, sub: l.module, kind: 'lesson', payload: l.id });
          });
          hits.push({ type: 'Công cụ', title: 'Xưởng Logic (Bảng chân trị, Biểu thức & Venn)', sub: '4 không gian tương tác', kind: 'view', payload: 'logic' });
          hits.push({ type: 'Công cụ', title: 'Phòng Thí nghiệm Tư duy (' + DATA.LAB_SCENARIOS.length + ' tình huống, Bayes & Pre-mortem)', sub: '4 không gian thực chiến', kind: 'view', payload: 'lab' });
          return hits;
        }
        DATA.LESSON_ORDER.forEach(id => {
          const l = DATA.LESSONS[id];
          const hay = this.normVi([l.id, l.module, l.title, l.enVi, l.originQ, l.depth.basic, l.depth.intermediate, l.depth.advanced].join(' '));
          if (hay.includes(q)) hits.push({ type: 'Bài học', title: `${l.id}: ${l.title}`, sub: l.module, kind: 'lesson', payload: l.id });
        });
        DATA.CONCEPTS.forEach(c => {
          const hay = this.normVi([c.vi, c.en, c.cat, c.origin, c.mech].join(' '));
          if (hay.includes(q)) hits.push({ type: 'Khái niệm', title: c.vi, sub: `${c.cat} · ${c.en}`, kind: 'concept', payload: c.id });
        });
        Object.values(DATA.HERITAGE_TRADITIONS).forEach(tr => {
          tr.layers.forEach(ly => {
            const hay = this.normVi([tr.name, ly.period, ly.title, ly.context, ly.core, ly.critique].join(' '));
            if (hay.includes(q)) hits.push({ type: 'Di sản · Phân tầng', title: ly.title, sub: `${tr.name} · ${ly.period}`, kind: 'hlayer', payload: `${tr.id}:${ly.id}` });
          });
        });
        Object.values(DATA.HERITAGE_PROFILES).forEach(p => {
          const hay = this.normVi([p.name, p.era, ...p.aspects.map(a => a.t)].join(' '));
          if (hay.includes(q)) hits.push({ type: 'Di sản · 10 Phương diện', title: p.name, sub: p.era, kind: 'hprofile', payload: p.id });
        });
        DATA.HERITAGE_QUOTES.forEach(qt => {
          const hay = this.normVi([qt.author, qt.vi, qt.en, qt.verifyNote].join(' '));
          if (hay.includes(q)) hits.push({ type: 'Trích dẫn', title: qt.author, sub: qt.vi.slice(0, 90) + '...', kind: 'hquote', payload: qt.id });
        });
        DATA.LAB_SCENARIOS.forEach(sc => {
          const hay = this.normVi([sc.tag, sc.title, sc.context].join(' '));
          if (hay.includes(q)) hits.push({ type: 'Thinking Lab', title: sc.title, sub: sc.tag, kind: 'labsc', payload: sc.id });
        });
        return hits.slice(0, 18);
      },

      renderGlobalSearchResults() {
        const hits = this.collectGlobalSearchHits(this.globalSearchQuery);
        if (!hits.length) return '<div class="muted" style="padding:10px 0;">Không tìm thấy nội dung phù hợp trong toàn bộ LOGOS.</div>';
        if (this.searchActiveIdx >= hits.length) this.searchActiveIdx = 0;
        return hits.map((h, idx) => `
          <button type="button" class="search-hit ${idx === this.searchActiveIdx ? 'active' : ''}" data-act="jumpFromSearch" data-a="${this.esc(h.kind)}" data-b="${this.esc(h.payload)}">
            <div class="between">
              <strong style="font-size:13.5px; color:var(--ink);">${this.esc(h.title)}</strong>
              <span class="badge b-example">${this.esc(h.type)}</span>
            </div>
            <span class="muted" style="font-size:12px;">${this.esc(h.sub)}</span>
          </button>
        `).join('');
      },

      openSearchModal() {
        this.searchActiveIdx = 0;
        const layerCount = Object.values(DATA.HERITAGE_TRADITIONS).reduce((s, tr) => s + (tr.layers ? tr.layers.length : 0), 0);
        const profileCount = Object.keys(DATA.HERITAGE_PROFILES).length;
        this.openModal(`
          <div class="between" style="margin-bottom:8px;">
            <h3>Tìm kiếm Toàn cục LOGOS</h3>
            <button type="button" class="icon-btn" data-act="closeModal" aria-label="Đóng">✕</button>
          </div>
          <p class="muted" style="margin-bottom:10px;">${DATA.LESSON_ORDER.length} bài · ${DATA.CONCEPTS.length} khái niệm · ${profileCount} hồ sơ Di sản · ${DATA.LAB_SCENARIOS.length} tình huống Lab (phím <span class="mono">/</span>, <span class="mono">↑↓</span> + <span class="mono">Enter</span>).</p>
          <input id="gs-input" class="input" type="search" value="${this.esc(this.globalSearchQuery)}" data-in="updateGlobalSearch" placeholder="Nhập có dấu hoặc không dấu (ví dụ: nguy bien, Bayes, tong nho, doc ngang...)" />
          <div id="gs-results" class="stack-sm" style="margin-top:12px; max-height:52vh; overflow-y:auto;">
            ${this.renderGlobalSearchResults()}
          </div>
        `);
        const inp = document.getElementById('gs-input');
        if (inp) { inp.focus(); inp.select(); }
      },

      updateGlobalSearch(val) {
        this.globalSearchQuery = val;
        this.searchActiveIdx = 0;
        const box = document.getElementById('gs-results');
        if (box) box.innerHTML = this.renderGlobalSearchResults();
      },

      jumpFromSearch(kind, payload) {
        this.closeModal();
        if (kind === 'lesson') { this.openLesson(payload); return; }
        if (kind === 'view') { this.navigate(payload); return; }
        if (kind === 'concept') { this.openConceptFromLesson(payload); return; }
        if (kind === 'hlayer') {
          const [trId, lyId] = payload.split(':');
          this.heritageTraditionId = trId;
          this.heritageLayerId = lyId;
          this.navigate('heritage', { sub: 'stratify' });
          return;
        }
        if (kind === 'hprofile') {
          this.profileCompareMode = false;
          this.profileId = payload;
          this.navigate('heritage', { sub: 'aspects' });
          return;
        }
        if (kind === 'hquote') {
          this.activeQuoteReflectId = payload;
          this.navigate('heritage', { sub: 'quotes' });
          return;
        }
        if (kind === 'labsc') {
          this.labTab = 'scenarios';
          this.labScenarioId = payload;
          this.navigate('lab');
        }
      },

      /* Safe critique modal lookup by key (avoids quote-escaping bugs) */
      openCritiqueByKey(key) {
        const map = {
          logic_workshop: 'Xưởng Logic (Bảng chân trị, Biểu thức & Tam đoạn luận)',
          lab_ai: 'Phản hồi Gia sư AI Socratic (Thinking Lab)',
          lab_bayes: 'Bộ Mô phỏng Bayes & Tần suất Tự nhiên',
          lab_premortem: 'Xưởng Tiền tử thi & Ma trận Quyết định',
          general: 'Phản biện chung hệ thống LOGOS'
        };
        if (!map[key]) {
          const labSc = DATA.LAB_SCENARIOS.find(x => x.id === key);
          if (labSc) map[key] = `Phòng Thí nghiệm: ${labSc.title}`;
        }
        let label = map[key];
        if (!label && hasOwnKey(DATA.LESSONS, key)) {
          label = `Bài học ${key}: ${DATA.LESSONS[key].title}`;
        }
        if (!label && hasOwnKey(DATA.HERITAGE_PROFILES, key)) {
          label = `Hồ sơ 10 phương diện: ${DATA.HERITAGE_PROFILES[key].name}`;
        }
        if (!label) {
          for (const tr of Object.values(DATA.HERITAGE_TRADITIONS)) {
            const ly = tr.layers.find(x => x.id === key);
            if (ly) { label = `Phân tầng ${tr.name} — ${ly.title}`; break; }
          }
        }
        if (!label) {
          const hq = DATA.HERITAGE_QUOTES.find(x => x.id === key);
          if (hq) label = `Trích dẫn & Kiểm chứng: ${hq.author}`;
        }
        if (!label && typeof key === 'string' && key.startsWith('concept:')) {
          const cid = key.slice(8);
          const cObj = DATA.CONCEPTS.find(x => x.id === cid);
          if (cObj) label = `Thư viện Tri thức: ${cObj.vi}`;
        }
        label = label || 'Nội dung LOGOS';
        this.openModal(`
          <div class="between" style="margin-bottom:8px;">
            <h3>Phản biện Bài học / AI</h3>
            <button type="button" class="icon-btn" data-act="closeModal" aria-label="Đóng">✕</button>
          </div>
          <p class="muted" style="margin-bottom:12px;">Không có bài học, giáo trình hay câu trả lời AI nào được miễn trừ phản biện. Nhận định của bạn sẽ được lưu vào <strong>Hồ sơ Phản biện</strong>.</p>
          <div class="stack-sm">
            <div>
              <label class="flabel">Đối tượng bạn phản biện</label>
              <input id="cr-target" class="input" value="${this.esc(label)}" />
            </div>
            <div>
              <label class="flabel">Khía cạnh phát hiện</label>
              <select id="cr-type" class="select">
                <option value="Giả định ẩn / Lập luận chưa chặt">Giả định ẩn / Lập luận chưa chặt</option>
                <option value="Thiếu góc nhìn đối lập / Chưa Steelman">Thiếu góc nhìn đối lập / Chưa Steelman</option>
                <option value="Cần kiểm chứng lại nguồn / Bối cảnh lịch sử">Cần kiểm chứng lại nguồn / Bối cảnh lịch sử</option>
                <option value="AI định hướng / Áp đặt khung nhìn">AI định hướng / Áp đặt khung nhìn</option>
              </select>
            </div>
            <div>
              <label class="flabel">Lập luận phản biện &amp; Giả thuyết thay thế của bạn</label>
              <textarea id="cr-body" class="textarea" placeholder="Nêu rõ điểm chưa thuyết phục, phản ví dụ hoặc nguồn đối chiếu khác..."></textarea>
            </div>
            <div class="row" style="justify-content:flex-end; margin-top:6px;">
              <button type="button" class="btn btn-sm" data-act="closeModal">Hủy</button>
              <button type="button" class="btn btn-primary btn-sm" data-act="saveCritique">Lưu vào Hồ sơ Phản biện</button>
            </div>
          </div>
        `);
      },

      saveCritique() {
        const target = (document.getElementById('cr-target')?.value || '').trim();
        const type = document.getElementById('cr-type')?.value || '';
        const body = (document.getElementById('cr-body')?.value || '').trim();
        if (!body) {
          this.toast('Vui lòng nhập nội dung phản biện của bạn.');
          return;
        }
        STORE.state.critiques.unshift({
          id: STORE.uid('cr'),
          date: STORE.localDateKey(),
          target: target || 'Nội dung LOGOS',
          type,
          body
        });
        this.flushActiveInputs();
        STORE.save();
        this.closeModal();
        this.toast('Đã lưu vào Hồ sơ Phản biện.');
        this.render();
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
                <span class="rail-ico">${n.icon}</span>
                <span>${this.esc(n.label)}</span>
              </button>
            `).join('')}
          `;
        }).join('');
      },

      render() {
        const main = document.getElementById('app-main');
        if (!main) return;
        const v = STORE.state.view;
        try {
          if (v === 'manifesto') main.innerHTML = this.viewManifesto();
          else if (v === 'path') main.innerHTML = this.viewPath();
          else if (v === 'lesson') main.innerHTML = this.viewLesson();
          else if (v === 'heritage') main.innerHTML = this.viewHeritage();
          else if (v === 'logic') main.innerHTML = this.viewLogic();
          else if (v === 'lab') main.innerHTML = this.viewLab();
          else if (v === 'library') main.innerHTML = this.viewLibrary();
          else if (v === 'journal') main.innerHTML = this.viewJournal();
          else main.innerHTML = this.viewManifesto();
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
