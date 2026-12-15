'use strict';

/* =========================================================================
   UI SHELL (2/3): Ủy quyền sự kiện, Event Bus, Phím tắt & Lưu nháp tức thì
   ========================================================================= */
Object.assign(UI, {
      ACTIONS: {
        navigate: (el) => UI.navigate(el.dataset.a, el.dataset.b ? { sub: el.dataset.b } : undefined),
        openLesson: (el) => UI.openLesson(el.dataset.a),
        toggleDrawer: () => UI.toggleDrawer(),
        closeDrawer: () => UI.closeDrawer(true),
        closeModal: () => UI.closeModal(),
        openSearchModal: () => UI.openSearchModal(),
        openBadgesModal: (el) => UI.openBadgesModal(el.dataset.a),
        openCompetencyModal: () => UI.openCompetencyModal(),
        cycleFontSize: () => UI.cycleFontSize(),
        toggleTheme: () => UI.toggleTheme(),
        copyCurrentLink: () => UI.copyCurrentLink(),
        jumpFromSearch: (el) => UI.jumpFromSearch(el.dataset.a, el.dataset.b),
        openCritiqueByKey: (el) => UI.openCritiqueByKey(el.dataset.a),
        saveCritique: () => UI.saveCritique(),
        toggleQuickDash: () => { UI.quickDashCollapsed = !UI.quickDashCollapsed; UI.render(); },
        setOnboardingGoal: (el) => UI.setOnboardingGoal(el.dataset.a),
        dismissOnboarding: () => UI.dismissOnboarding(),
        openFirst10: () => UI.openFirst10(),
        closeFirst10: () => UI.closeFirst10(),
        setFirst10Step: (el) => UI.setFirst10Step(Number(el.dataset.a)),
        setFirst10Stance: (el) => UI.setFirst10Stance(el.dataset.a),
        setFirst10Conf: (el) => UI.setFirst10Conf(el.dataset.a, Number(el.dataset.b)),
        toggleFirst10Check: (el) => UI.toggleFirst10Check(el.dataset.a),
        completeFirst10: () => UI.completeFirst10(),
        resetFirst10: () => UI.resetFirst10(),
        sendFirst10ToJournal: () => UI.sendFirst10ToJournal(),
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
        applyStaleLessonDraft: (el) => UI.applyStaleLessonDraft(el.dataset.a, el.dataset.b),
        adoptConflictLessonDraft: (el) => UI.adoptConflictLessonDraft(el.dataset.a, el.dataset.b),
        discardLessonDraft: (el) => UI.discardLessonDraft(el.dataset.a, el.dataset.b, el.dataset.c ? Number(el.dataset.c) : null, el.dataset.d || null),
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
        restorePendingHeritageDraft: () => UI.restorePendingHeritageDraft(),
        discardPendingHeritageDraft: () => UI.discardPendingHeritageDraft(),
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
        toggleCounterVar: (el) => UI.toggleCounterVar(el.dataset.a, el.dataset.b, el.dataset.c === 'true'),
        verifyCounterexample: (el) => UI.verifyCounterexample(el.dataset.a),
        applyBayesPreset: (el) => UI.applyBayesPreset(el.dataset.a),
        setCalConf: (el) => UI.setCalConf(Number(el.dataset.a)),
        submitCalAnswer: (el) => UI.submitCalAnswer(el.dataset.a, el.dataset.b === 'true'),
        stepCalQuestion: (el) => UI.stepCalQuestion(Number(el.dataset.a)),
        resetCalibration: () => UI.resetCalibration(),
        setLabTab: (el) => UI.setLabTab(el.dataset.a),
        setLabScenario: (el) => UI.setLabScenario(el.dataset.a),
        setLabFilter: (el) => UI.setLabFilter(el.dataset.a),
        resetLabFilters: () => UI.resetLabFilters(),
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
        graphZoomIn: () => UI.setGraphZoom(UI.graphZoom + 0.35),
        graphZoomOut: () => UI.setGraphZoom(UI.graphZoom - 0.35),
        graphZoomReset: () => UI.setGraphZoom(1),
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
        resetRecallFilters: () => UI.resetRecallFilters(),
        revealRecall: () => UI.revealRecall(),
        rateRecall: (el) => UI.rateRecall(el.dataset.a, el.dataset.b),
        stepRecall: (el) => UI.stepRecall(Number(el.dataset.a)),
        exportJSON: () => STORE.exportJSON(),
        exportRecoveryJSON: () => STORE.exportRecoveryJSON(),
        exportMarkdown: () => STORE.exportMarkdown(),
        exportAnkiTSV: () => STORE.exportAnkiTSV(),
        triggerImportJSON: () => document.getElementById('import-json-input')?.click(),
        openEncryptModal: () => UI.openEncryptModal(),
        doEncryptExport: () => UI.doEncryptExport(),
        doDecryptImport: () => UI.doDecryptImport(),
        triggerImportPack: () => document.getElementById('import-pack-input')?.click(),
        downloadSamplePack: () => UI.downloadSamplePack(),
        removeContentPack: (el) => UI.removeContentPack(el.dataset.a),
        openPackBuilderModal: () => UI.openPackBuilderModal(),
        addPackBuilderConcept: () => UI.addPackBuilderConcept(),
        addPackBuilderCard: () => UI.addPackBuilderCard(),
        removePackBuilderItem: (el) => UI.removePackBuilderItem(el.dataset.a, Number(el.dataset.b)),
        installPackBuilder: () => UI.installPackBuilder(),
        downloadPackBuilder: () => UI.downloadPackBuilder(),
        confirmReset: () => UI.confirmReset(),
        confirmHardReset: () => UI.confirmHardReset(),
        doReset: () => {
          const clearAi = document.getElementById('reset-clear-ai')?.checked !== false;
          const res = STORE.reset();
          if (res && res.blocked) {
            UI.closeModal();
            return false;
          }
          UI.challengeState = {};
          if (clearAi && typeof AI_TUTOR !== 'undefined') AI_TUTOR.clearConfig();
          UI.closeModal(); UI.applyTheme(); UI.applyFontScale();
          UI.syncHash(true); UI.renderNav(); UI.render();
          UI.toast(clearAi ? 'Đã đặt lại dữ liệu và xóa cấu hình API AI.' : 'Đã đặt lại dữ liệu học tập về mặc định.');
        },
        hardReset: () => {
          if (typeof STORE !== 'undefined' && ((typeof STORE.isReadOnly === 'function' && STORE.isReadOnly()) || (typeof STORE.hasFutureSchemaInLocalStorage === 'function' && STORE.hasFutureSchemaInLocalStorage()))) {
            if (typeof UI !== 'undefined' && typeof UI.toast === 'function') {
              UI.toast('Từ chối xóa cứng: phát hiện dữ liệu phiên bản mới hơn hoặc đang ở chế độ chỉ đọc.');
            }
            return false;
          }
          const reload = () => { if (typeof location !== 'undefined') location.reload(); };
          if (typeof STORE !== 'undefined' && typeof STORE.commitState === 'function') {
            STORE.commitState(null, { mode: 'hard_reset' }).then((res) => {
              if (!res || !res.ok) {
                if (typeof UI !== 'undefined' && typeof UI.toast === 'function') {
                  UI.toast('Không thể xóa cứng an toàn lúc này; dữ liệu chưa bị xóa một phần.');
                }
                return;
              }
              try { if (typeof AI_TUTOR !== 'undefined') AI_TUTOR.clearConfig(); } catch (e) {}
              reload();
            }, () => {
              if (typeof UI !== 'undefined' && typeof UI.toast === 'function') {
                UI.toast('Xóa cứng thất bại do lỗi lưu trữ; dữ liệu chưa bị xóa một phần.');
              }
            });
            return;
          }
          reload();
        }
      },

      INPUT_ACTIONS: {
        setLibSearch: (el) => UI.setLibSearch(el.value),
        updateBayesLive: () => UI.updateBayesLive(),
        updateGlobalSearch: (el) => UI.updateGlobalSearch(el.value),
        updateLabSliders: () => UI.updateLabSliders(),
        updateLessonPostConf: (el) => UI.updateLessonPostConf(el.value, Number(el.dataset.a)),
        onLessonDraftInput: (el) => UI.onLessonDraftInput(el, el.dataset.a),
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
        setRecallTopicFilter: (el) => UI.setRecallTopicFilter(el.value),
        syncLessonRubric: () => UI.syncLessonRubric(),
        toggleChallengeCounterCheck: (el) => UI.toggleChallengeCounterCheck(el.dataset.a, !!el.checked)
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
        document.addEventListener('focusout', (e) => {
          const el = e.target && e.target.closest ? e.target.closest('[data-in="onLessonDraftInput"]') : null;
          if (!el || !STORE || !STORE.state) return;
          const field = el.dataset.a;
          if (typeof this._isLessonDraftDirty === 'function' && this._isLessonDraftDirty(STORE.state.lessonId, field)) {
            this.flushLessonFieldDraft(STORE.state.lessonId, field, el.value);
          }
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

      bindBusEvents() {
        if (this._busBound || typeof BUS === 'undefined' || !BUS || typeof BUS.on !== 'function') return;
        this._busBound = true;
        BUS.on('store:before-export', () => this.flushActiveInputs({ closing: typeof STORE !== 'undefined' && typeof STORE.isReadOnly === 'function' && STORE.isReadOnly() }));
        BUS.on('store:notify', (p) => { if (p && p.msg) this.toast(p.msg, p.opts); });
        BUS.on('store:readonly', () => {
          if (typeof STORE !== 'undefined' && STORE.state &&
              typeof document !== 'undefined' && document.getElementById('app-main')) {
            if (typeof this.flushAllActiveLessonDrafts === 'function') {
              this.flushAllActiveLessonDrafts();
            }
            this.flushActiveInputs({ closing: true });
            this.render({ preserveFocus: true });
          }
        });
        BUS.on('data:packs-updated', () => { this._graphCache = null; this._searchIndex = null; });
      },

      bindGlobalEvents() {
        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') {
            const modalOpen = document.getElementById('modal-root')?.classList.contains('open');
            if (modalOpen) this.closeModal();
            else if (this.drawerOpen) this.closeDrawer(true);
          } else if (e.key === 'Tab') {
            const modalOpen = document.getElementById('modal-root')?.classList.contains('open');
            const box = document.getElementById('modal-box');
            const trapRoot = (modalOpen && box)
              ? box
              : (this.drawerOpen && typeof window !== 'undefined' && window.innerWidth < 920 ? document.getElementById('nav-rail') : null);
            if (trapRoot) {
              const focusables = Array.from(trapRoot.querySelectorAll('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'))
                .filter(el => el.offsetParent !== null || trapRoot === box);
              if (focusables.length > 0) {
                const first = focusables[0], last = focusables[focusables.length - 1];
                if (e.shiftKey && (document.activeElement === first || !trapRoot.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
                else if (!e.shiftKey && (document.activeElement === last || !trapRoot.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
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
                  const nextId = tabs[nextIdx].id;
                  tabs[nextIdx].click();
                  const reFocused = nextId ? document.getElementById(nextId) : null;
                  if (reFocused && typeof reFocused.focus === 'function') reFocused.focus();
                  else if (tabs[nextIdx] && document.contains(tabs[nextIdx])) tabs[nextIdx].focus();
                }
              }
            }
          }
        });
        window.addEventListener('hashchange', (e) => {
          const curHash = window.location.hash;
          let eventHash = curHash;
          if (e && typeof e.newURL === 'string' && e.newURL) {
            const hashIdx = e.newURL.indexOf('#');
            eventHash = hashIdx >= 0 ? e.newURL.slice(hashIdx) : '';
          }
          if (Array.isArray(this._pendingAppHashes) && this._pendingAppHashes.length > 0) {
            const idx = this._pendingAppHashes.indexOf(eventHash);
            if (idx >= 0) {
              this._pendingAppHashes.splice(0, idx + 1);
              return;
            }
            this._pendingAppHashes.length = 0;
          }
          if (this._suppressHash) return;
          this.flushActiveInputs();
          this.applyHashRoute(curHash, true);
        });
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'hidden') {
            this.flushAllActiveLessonDrafts();
          }
        });
        window.addEventListener('pagehide', () => {
          this.flushAllActiveLessonDrafts();
        });
        window.addEventListener('beforeunload', () => {
          this.flushAllActiveLessonDrafts();
          this.flushActiveInputs({ closing: true });
        });
      },

      blockIfRestorePending() {
        if (typeof STORE === 'undefined' || !STORE || !(STORE._pendingImportCount > 0)) {
          return false;
        }
        if (typeof this.flushActiveInputs === 'function') {
          this.flushActiveInputs({ closing: true });
        }
        this.toast('Đang khôi phục bản sao lưu — thao tác tạm bị chặn để không ghi đè dữ liệu khôi phục. Nội dung bạn vừa nhập vẫn được giữ trong ô nhập để bạn lưu lại sau khi khôi phục xong.');
        return true;
      },

      /* Silently preserve any unsaved text inputs before re-rendering or switching views */
      flushActiveInputs(opts) {
        const isClosing = !!(opts && opts.closing);
        if (typeof this.flushAllActiveLessonDrafts === 'function') {
          this.flushAllActiveLessonDrafts();
        }
        let dirty = false;

        // 1. Lesson inputs (Tab 0 & Tab 4)
        const initTxt = document.getElementById('ls-init-text');
        const initConf = document.getElementById('ls-init-conf');
        const postTxt = document.getElementById('ls-post-text');
        const postConf = document.getElementById('ls-post-conf');
        const noteTxt = document.getElementById('ls-note');
        if (initTxt || postTxt || noteTxt) {
          const id = STORE.state.lessonId;
          const existing = STORE.state.lessonInputs[id];
          const prev = existing || { initText: '', initConf: 60, postText: '', postConf: 60, note: '' };
          const next = {
            initText: initTxt ? initTxt.value : prev.initText,
            initConf: initConf ? Number(initConf.value) : prev.initConf,
            postText: postTxt ? postTxt.value : prev.postText,
            postConf: postConf ? Number(postConf.value) : prev.postConf,
            note: noteTxt ? noteTxt.value : prev.note
          };
          const changed = !existing
            ? (next.initText.trim() !== '' || next.postText.trim() !== '' || next.note.trim() !== '' || next.initConf !== 60 || next.postConf !== 60)
            : (next.initText !== prev.initText || next.initConf !== prev.initConf || next.postText !== prev.postText || next.postConf !== prev.postConf || next.note !== prev.note);
          if (changed) {
            STORE.state.lessonInputs[id] = next;
            dirty = true;
          }
        }
        const lsRbFact = document.getElementById('ls-rb-fact');
        if (lsRbFact) {
          const id = STORE.state.lessonId;
          if (!STORE.state.lessonRubrics) STORE.state.lessonRubrics = {};
          const prevRb = STORE.state.lessonRubrics[id] || { factInfer: false, assumption: false, falsifier: false, updatedAt: 0 };
          const nextRb = {
            factInfer: !!lsRbFact.checked,
            assumption: !!document.getElementById('ls-rb-assump')?.checked,
            falsifier: !!document.getElementById('ls-rb-fals')?.checked,
            updatedAt: prevRb.updatedAt
          };
          if (nextRb.factInfer !== !!prevRb.factInfer || nextRb.assumption !== !!prevRb.assumption || nextRb.falsifier !== !!prevRb.falsifier) {
            nextRb.updatedAt = Date.now();
            STORE.state.lessonRubrics[id] = nextRb;
            dirty = true;
          }
        }

        // 2. Lab inputs (Tab A: Scenarios, Tab B: Custom Case, Tab D: Pre-mortem)
        const lbStance = document.getElementById('lb-stance');
        if (lbStance) {
          const scId = this.labScenarioId;
          const existing = STORE.state.labAudits[scId];
          const prev = existing || { stance: '', premises: '', conf: 65, postConf: 65, hidden: '', steelman: '', falsifier: '', check: '' };
          const lbPrem = document.getElementById('lb-prem');
          const lbConf = document.getElementById('lb-conf');
          const lbPostConf = document.getElementById('lb-post-conf');
          const lbHidden = document.getElementById('lb-hidden');
          const lbSteel = document.getElementById('lb-steel');
          const lbFals = document.getElementById('lb-fals');
          const lbCheck = document.getElementById('lb-check');
          const next = {
            stance: lbStance.value,
            premises: lbPrem ? lbPrem.value : prev.premises,
            conf: lbConf ? Number(lbConf.value) : prev.conf,
            postConf: lbPostConf ? Number(lbPostConf.value) : (prev.postConf ?? prev.conf),
            hidden: lbHidden ? lbHidden.value : prev.hidden,
            steelman: lbSteel ? lbSteel.value : prev.steelman,
            falsifier: lbFals ? lbFals.value : prev.falsifier,
            check: lbCheck ? lbCheck.value : prev.check,
            updatedAt: prev.updatedAt || 0
          };
          const hasContent = [next.stance, next.premises, next.hidden, next.steelman, next.falsifier, next.check].some(v => String(v || '').trim() !== '');
          const changed = !existing
            ? (hasContent || next.conf !== 65 || next.postConf !== 65)
            : (next.stance !== prev.stance || next.premises !== prev.premises || next.conf !== prev.conf || next.postConf !== prev.postConf || next.hidden !== prev.hidden || next.steelman !== prev.steelman || next.falsifier !== prev.falsifier || next.check !== prev.check);
          if (changed) {
            next.updatedAt = Date.now();
            STORE.state.labAudits[scId] = next;
            dirty = true;
          }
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
        if (!isClosing && document.getElementById('h-target')) {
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
            if (!STORE.state.challengeProgress) STORE.state.challengeProgress = {};
            const existing = STORE.state.challengeProgress[ch.id];
            const prev = existing || { choice: '', note: '', revealed: false, matched: false, selfVerifiedCounter: false, engineVerifiedCounter: false, counterAssignment: {}, updatedAt: 0 };
            if (chNote.value !== prev.note && (existing || chNote.value.trim() !== '')) {
              const next = Object.assign({}, prev, { note: chNote.value, updatedAt: Date.now() });
              STORE.state.challengeProgress[ch.id] = next;
              this.challengeState[ch.id] = next;
              dirty = true;
            }
          }
        }

        if (dirty && !isClosing) STORE.save();
      }
});
