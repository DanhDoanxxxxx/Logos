'use strict';

    /* =========================================================================
       2. STORE LAYER — LocalStorage (`logos_v12_state`) + JSON Backup/Restore
       ========================================================================= */
    const STORE = {
      KEY: 'logos_v12_state',
      SCHEMA_VERSION: 2,
      IDB_NAME: 'logos_v3_db',
      IDB_STORE: 'kv',
      state: null,
      _baseDataCaptured: false,
      _baseConcepts: null,
      _baseLabScenarios: null,
      _baseRecallDeck: null,

      defaults() {
        return {
          schemaVersion: 2,
          _savedAt: 0,
          theme: 'light',
          fontScale: 'md',
          view: 'manifesto',
          depth: 'intermediate',
          lessonId: 'L1',
          lessonTab: 0,
          completed: [],
          bookmarks: [],
          lessonInputs: {},
          reflections: [],    // Saved answers to the 6 Manifesto questions
          journal: [
            {
              id: 'j_seed',
              date: this.localDateKey(),
              topic: 'Mẫu: Đọc lại nhiều lần vs Tự diễn giải chủ động',
              before: 'Đọc đi đọc lại sách nhiều lần là cách học hiệu quả nhất.',
              beforeConf: 80,
              evidence: 'Nghiên cứu về Active Recall cho thấy tự truy xuất và diễn giải lại bằng lời mình giúp nhớ sâu và phát hiện lỗ hổng tư duy tốt hơn.',
              after: 'Cần kết hợp tự diễn giải và tìm phản ví dụ thay vì đọc lặp lại thụ động.',
              afterConf: 75,
              falsifier: 'Phân tích gộp quy mô lớn chứng minh đọc lại thụ động vượt trội hơn tự truy xuất trong hiểu sâu.'
            }
          ],
          critiques: [],      // Lesson & AI critiques
          heritageWorks: [],  // Saved 9-step Heritage exercises
          heritageDraft: {
            target: 'Tống Nho (Trình Chu Lý học)',
            s1: '', s2: '', s3: '', s4: '', s5: '', s6: '', s7: '',
            stance: 'conditional', s8: '', s9: '',
            rubric: { ev: false, steel: false, hist: false, fals: false }
          },
          labAudits: {},
          customLabCases: [],
          premortems: [],
          customRecallCards: [],
          recallState: {},
          reviewLog: {},
          aiSessions: {},
          contentPacks: [],
          onboarding: { goal: '', done: false }
        };
      },

      normalize(parsed) {
        const base = this.defaults();
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return base;
        const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
        const isSafeKey = k => typeof k === 'string' && k !== '__proto__' && k !== 'constructor' && k !== 'prototype';
        const validViews = new Set(['manifesto', 'path', 'lesson', 'heritage', 'logic', 'lab', 'library', 'journal']);
        const validDepths = new Set(['basic', 'intermediate', 'advanced']);
        const validStances = new Set(['conditional', 'support_cond', 'critique_focus']);
        const validSeverities = new Set(['high', 'med', 'low']);
        const today = this.localDateKey();
        const merged = Object.assign({}, base);

        merged.theme = parsed.theme === 'dark' ? 'dark' : 'light';
        merged.fontScale = (parsed.fontScale === 'sm' || parsed.fontScale === 'lg') ? parsed.fontScale : 'md';
        merged.view = validViews.has(parsed.view) ? parsed.view : base.view;
        merged.depth = validDepths.has(parsed.depth) ? parsed.depth : base.depth;
        merged.lessonId = hasOwnKey(DATA.LESSONS, parsed.lessonId) ? parsed.lessonId : base.lessonId;
        merged.lessonTab = Number.isInteger(parsed.lessonTab) && parsed.lessonTab >= 0 && parsed.lessonTab <= 4 ? parsed.lessonTab : 0;

        merged.completed = Array.isArray(parsed.completed)
          ? Array.from(new Set(parsed.completed.filter(id => hasOwnKey(DATA.LESSONS, id))))
          : base.completed;
        merged.bookmarks = Array.isArray(parsed.bookmarks)
          ? Array.from(new Set(parsed.bookmarks.filter(id => hasOwnKey(DATA.LESSONS, id))))
          : base.bookmarks;

        const safeStr = (v, fallback = '') => (typeof v === 'string' ? v : fallback);
        const safeDate = v => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.trim()) ? v.trim() : today);
        const safeId = (val, prefix, idx) => {
          const s = typeof val === 'string' ? val.trim() : '';
          return /^[a-zA-Z0-9_-]{1,64}$/.test(s) ? s : `${prefix}_${idx}_${Date.now()}`;
        };
        const safeConf = (val, fallback) => {
          const n = Number(val);
          return Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : fallback;
        };
        const safeNonNeg = (v, fallback) => {
          const n = Number(v);
          return Number.isFinite(n) && n >= 0 ? n : fallback;
        };
        const safeEnum = (v, allowed, fallback) => (typeof v === 'string' && allowed.has(v) ? v : fallback);
        const cleanHeritageData = (raw, defaultTarget = '') => {
          const src = isObj(raw) ? raw : {};
          const rawRubric = isObj(src.rubric) ? src.rubric : {};
          return {
            target: safeStr(src.target, defaultTarget),
            s1: safeStr(src.s1), s2: safeStr(src.s2), s3: safeStr(src.s3),
            s4: safeStr(src.s4), s5: safeStr(src.s5), s6: safeStr(src.s6),
            s7: safeStr(src.s7), s8: safeStr(src.s8), s9: safeStr(src.s9),
            stance: safeEnum(src.stance, validStances, 'conditional'),
            rubric: {
              ev: !!rawRubric.ev,
              steel: !!rawRubric.steel,
              hist: !!rawRubric.hist,
              fals: !!rawRubric.fals
            }
          };
        };

        merged.reflections = Array.isArray(parsed.reflections)
          ? parsed.reflections.filter(isObj).map((r, idx) => ({
              id: safeId(r.id, 'rf', idx),
              date: safeDate(r.date),
              qId: typeof r.qId === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(r.qId) ? r.qId : '',
              question: safeStr(r.question),
              answer: safeStr(r.answer)
            }))
          : base.reflections;

        merged.journal = Array.isArray(parsed.journal)
          ? parsed.journal.filter(isObj).map((j, idx) => ({
              id: safeId(j.id, 'j', idx),
              date: safeDate(j.date),
              topic: safeStr(j.topic),
              before: safeStr(j.before),
              beforeConf: safeConf(j.beforeConf, 75),
              evidence: safeStr(j.evidence),
              after: safeStr(j.after),
              afterConf: safeConf(j.afterConf, 60),
              falsifier: safeStr(j.falsifier)
            }))
          : base.journal;

        merged.critiques = Array.isArray(parsed.critiques)
          ? parsed.critiques.filter(isObj).map((c, idx) => ({
              id: safeId(c.id, 'cr', idx),
              date: safeDate(c.date),
              target: safeStr(c.target, 'Nội dung LOGOS'),
              type: safeStr(c.type),
              body: safeStr(c.body)
            }))
          : base.critiques;

        merged.heritageWorks = Array.isArray(parsed.heritageWorks)
          ? parsed.heritageWorks.filter(w => isObj(w) && isObj(w.data)).map((w, idx) => ({
              id: safeId(w.id, 'hw', idx),
              date: safeDate(w.date),
              data: cleanHeritageData(w.data, '')
            }))
          : base.heritageWorks;

        merged.lessonInputs = {};
        if (isObj(parsed.lessonInputs)) {
          Object.entries(parsed.lessonInputs).forEach(([k, v]) => {
            if (!hasOwnKey(DATA.LESSONS, k) || !isObj(v)) return;
            merged.lessonInputs[k] = {
              initText: safeStr(v.initText),
              initConf: safeConf(v.initConf, 60),
              postText: safeStr(v.postText),
              postConf: safeConf(v.postConf, 60),
              note: safeStr(v.note)
            };
          });
        }

        merged.labAudits = {};
        if (isObj(parsed.labAudits)) {
          Object.entries(parsed.labAudits).forEach(([k, v]) => {
            if (!isSafeKey(k) || !/^[a-zA-Z0-9_-]{1,64}$/.test(k) || !isObj(v)) return;
            const c = safeConf(v.conf, 65);
            merged.labAudits[k] = {
              stance: safeStr(v.stance),
              premises: safeStr(v.premises),
              conf: c,
              postConf: safeConf(v.postConf, c),
              hidden: safeStr(v.hidden),
              steelman: safeStr(v.steelman),
              falsifier: safeStr(v.falsifier),
              check: safeStr(v.check)
            };
          });
        }

        merged.customLabCases = Array.isArray(parsed.customLabCases)
          ? parsed.customLabCases.filter(isObj).map((c, idx) => ({
              id: safeId(c.id, 'cl', idx),
              date: safeDate(c.date),
              title: safeStr(c.title),
              claim: safeStr(c.claim),
              grounds: safeStr(c.grounds),
              warrant: safeStr(c.warrant),
              rebuttal: safeStr(c.rebuttal),
              sources: safeStr(c.sources),
              steelman: safeStr(c.steelman),
              falsifier: safeStr(c.falsifier),
              conf: safeConf(c.conf, 65)
            }))
          : [];

        merged.premortems = Array.isArray(parsed.premortems)
          ? parsed.premortems.filter(isObj).map((p, idx) => ({
              id: safeId(p.id, 'pm', idx),
              date: safeDate(p.date),
              title: safeStr(p.title),
              baseRate: safeStr(p.baseRate),
              conf: safeConf(p.conf, 75),
              f1: safeStr(p.f1), s1: safeEnum(p.s1, validSeverities, 'high'), m1: safeStr(p.m1),
              f2: safeStr(p.f2), s2: safeEnum(p.s2, validSeverities, 'med'),  m2: safeStr(p.m2),
              f3: safeStr(p.f3), s3: safeEnum(p.s3, validSeverities, 'med'),  m3: safeStr(p.m3),
              upside: safeStr(p.upside),
              maxLoss: safeStr(p.maxLoss),
              killRule: safeStr(p.killRule)
            }))
          : [];

        merged.customRecallCards = Array.isArray(parsed.customRecallCards)
          ? parsed.customRecallCards
              .filter(c => isObj(c) && typeof c.q === 'string' && c.q.trim().length > 0)
              .map((c, idx) => ({
                id: safeId(c.id, 'crc', idx),
                topic: safeStr(c.topic, 'Tự tạo').trim() || 'Tự tạo',
                q: c.q.trim(),
                a: safeStr(c.a),
                custom: true
              }))
          : [];

        merged.recallState = {};
        if (isObj(parsed.recallState)) {
          Object.entries(parsed.recallState).forEach(([k, v]) => {
            if (!isSafeKey(k) || !/^[a-zA-Z0-9_-]{1,64}$/.test(k) || !isObj(v)) return;
            const days = Math.max(1, Math.round(safeNonNeg(v.days, 1)));
            const easeRaw = Number(v.ease);
            const ease = Number.isFinite(easeRaw) ? Math.max(1.3, Math.min(3.2, Math.round(easeRaw * 100) / 100)) : 2.5;
            const stabRaw = Number(v.stability);
            const stability = Number.isFinite(stabRaw) && stabRaw >= 1 ? Math.round(stabRaw * 10) / 10 : days;
            merged.recallState[k] = {
              days,
              streak: Math.round(safeNonNeg(v.streak, 0)),
              reviews: Math.round(safeNonNeg(v.reviews, 0)),
              nextReview: safeNonNeg(v.nextReview, 0),
              ease,
              stability,
              lapses: Math.round(safeNonNeg(v.lapses, 0)),
              lastReview: safeNonNeg(v.lastReview, 0)
            };
          });
        }

        merged.reviewLog = {};
        if (isObj(parsed.reviewLog)) {
          Object.entries(parsed.reviewLog).forEach(([dKey, cnt]) => {
            if (!/^\d{4}-\d{2}-\d{2}$/.test(dKey)) return;
            const n = Math.round(safeNonNeg(cnt, 0));
            if (n > 0) merged.reviewLog[dKey] = Math.min(999, n);
          });
        }

        merged.aiSessions = {};
        if (isObj(parsed.aiSessions)) {
          Object.entries(parsed.aiSessions).forEach(([sKey, arr]) => {
            if (!isSafeKey(sKey) || !/^[a-zA-Z0-9_:-]{1,64}$/.test(sKey) || !Array.isArray(arr)) return;
            const cleaned = arr
              .filter(m => isObj(m) && typeof m.text === 'string' && m.text.trim().length > 0)
              .slice(-20)
              .map(m => ({
                role: m.role === 'model' ? 'model' : 'user',
                text: m.text.slice(0, 8000),
                mode: safeStr(m.mode).slice(0, 120),
                ts: safeNonNeg(m.ts, 0)
              }));
            if (cleaned.length > 0) merged.aiSessions[sKey] = cleaned;
          });
        }

        merged.contentPacks = Array.isArray(parsed.contentPacks)
          ? parsed.contentPacks.filter(p => isObj(p) && typeof p.name === 'string' && p.name.trim().length > 0).slice(0, 20).map((p, idx) => ({
              id: safeId(p.id, 'pack', idx),
              name: p.name.trim().slice(0, 120),
              author: safeStr(p.author).slice(0, 80),
              installedAt: safeDate(p.installedAt),
              concepts: Array.isArray(p.concepts) ? p.concepts.filter(c => isObj(c) && typeof c.vi === 'string' && c.vi.trim()).slice(0, 100).map((c, ci) => ({
                id: safeId(c.id, `pk${idx}_c`, ci),
                cat: safeStr(c.cat, 'Logic').replace(/[\x00-\x1f\x7f]/g, '').trim().slice(0, 60) || 'Logic',
                vi: c.vi.trim().slice(0, 180),
                en: safeStr(c.en).slice(0, 180),
                origin: safeStr(c.origin).slice(0, 1000),
                mech: safeStr(c.mech).slice(0, 1000),
                confused: safeStr(c.confused).slice(0, 600),
                links: Array.isArray(c.links) ? c.links.filter(l => typeof l === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(l)).slice(0, 12) : [],
                lessonId: hasOwnKey(DATA.LESSONS, c.lessonId) ? c.lessonId : ''
              })) : [],
              labScenarios: Array.isArray(p.labScenarios) ? p.labScenarios.filter(sc => isObj(sc) && typeof sc.title === 'string' && sc.title.trim()).slice(0, 50).map((sc, si) => ({
                id: safeId(sc.id, `pk${idx}_sc`, si),
                tag: safeStr(sc.tag, 'Mở rộng').slice(0, 60),
                title: sc.title.trim().slice(0, 200),
                context: safeStr(sc.context).slice(0, 2000),
                question: safeStr(sc.question).slice(0, 600),
                relatedLessons: Array.isArray(sc.relatedLessons) ? sc.relatedLessons.filter(l => hasOwnKey(DATA.LESSONS, l)) : [],
                offlineQuestions: Array.isArray(sc.offlineQuestions) && sc.offlineQuestions.length >= 3
                  ? sc.offlineQuestions.slice(0, 3).map(q => safeStr(q))
                  : ['Giả định ẩn lớn nhất trong tình huống này là gì?', 'Lập luận Steelman mạnh nhất của phía ngược lại là gì?', 'Dữ kiện cụ thể nào sẽ khiến bạn cập nhật mức chắc chắn?'],
                perspectives: Array.isArray(sc.perspectives) ? sc.perspectives.filter(isObj).slice(0, 4).map(pr => ({
                  title: safeStr(pr.title).slice(0, 140),
                  text: safeStr(pr.text).slice(0, 1000)
                })) : []
              })) : [],
              recallCards: Array.isArray(p.recallCards) ? p.recallCards.filter(rc => isObj(rc) && typeof rc.q === 'string' && rc.q.trim()).slice(0, 200).map((rc, ri) => ({
                id: safeId(rc.id, `pk${idx}_rc`, ri),
                topic: safeStr(rc.topic, p.name.trim()).slice(0, 80),
                q: rc.q.trim().slice(0, 600),
                a: safeStr(rc.a).slice(0, 1200)
              })) : []
            }))
          : [];

        const validGoals = new Set(['', 'logic', 'bias', 'decision', 'heritage']);
        const rawOb = isObj(parsed.onboarding) ? parsed.onboarding : {};
        merged.onboarding = {
          goal: safeEnum(rawOb.goal, validGoals, ''),
          done: !!rawOb.done
        };
        merged.schemaVersion = this.SCHEMA_VERSION;
        merged._savedAt = safeNonNeg(parsed._savedAt, 0);
        merged.heritageDraft = isObj(parsed.heritageDraft)
          ? cleanHeritageData(parsed.heritageDraft, base.heritageDraft.target)
          : base.heritageDraft;

        return merged;
      },

      captureBaseData() {
        if (this._baseDataCaptured || typeof DATA === 'undefined') return;
        this._baseConcepts = DATA.CONCEPTS.slice();
        this._baseLabScenarios = DATA.LAB_SCENARIOS.slice();
        this._baseRecallDeck = DATA.RECALL_DECK.slice();
        this._baseDataCaptured = true;
      },

      applyContentPacks() {
        if (typeof DATA === 'undefined') return;
        this.captureBaseData();
        const packs = (this.state && Array.isArray(this.state.contentPacks)) ? this.state.contentPacks : [];
        const baseCIds = new Set(this._baseConcepts.map(x => x.id));
        const baseSIds = new Set(this._baseLabScenarios.map(x => x.id));
        const baseRIds = new Set(this._baseRecallDeck.map(x => x.id));

        const extraC = [], extraS = [], extraR = [];
        packs.forEach(p => {
          (p.concepts || []).forEach(c => { if (!baseCIds.has(c.id)) { baseCIds.add(c.id); extraC.push(c); } });
          (p.labScenarios || []).forEach(sc => { if (!baseSIds.has(sc.id)) { baseSIds.add(sc.id); extraS.push(sc); } });
          (p.recallCards || []).forEach(rc => { if (!baseRIds.has(rc.id)) { baseRIds.add(rc.id); extraR.push(rc); } });
        });

        DATA.CONCEPTS = this._baseConcepts.concat(extraC);
        DATA.LAB_SCENARIOS = this._baseLabScenarios.concat(extraS);
        DATA.RECALL_DECK = this._baseRecallDeck.concat(extraR);
      },

      installContentPack(rawText) {
        const parsed = JSON.parse(rawText);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Gói nội dung JSON không hợp lệ.');
        if (typeof parsed.name !== 'string' || !parsed.name.trim()) throw new Error('Thiếu tên gói nội dung ("name").');
        const temp = this.normalize({ contentPacks: [parsed] });
        if (!temp.contentPacks.length) throw new Error('Không thể chuẩn hóa gói nội dung.');
        const pack = temp.contentPacks[0];
        if (!pack.concepts.length && !pack.labScenarios.length && !pack.recallCards.length) {
          throw new Error('Gói nội dung phải có ít nhất 1 khái niệm, tình huống Lab hoặc thẻ ôn tập.');
        }
        if (!this.state) this.load();
        const existingIdx = this.state.contentPacks.findIndex(p => p.id === pack.id);
        if (existingIdx >= 0) this.state.contentPacks[existingIdx] = pack;
        else this.state.contentPacks.unshift(pack);
        this.applyContentPacks();
        this.save();
        return pack;
      },

      removeContentPack(packId) {
        if (!this.state) return;
        this.state.contentPacks = (this.state.contentPacks || []).filter(p => p.id !== packId);
        this.applyContentPacks();
        this.save();
      },

      sampleContentPackJSON() {
        return JSON.stringify({
          id: 'pack_sample_custom',
          name: 'Gói mẫu: Tư duy Hệ thống Cơ bản',
          author: 'Người tự học LOGOS',
          concepts: [
            {
              id: 'feedback_loop_sample',
              cat: 'Khoa học',
              vi: 'Vòng phản hồi (Feedback Loop)',
              en: 'Reinforcing & Balancing Feedback Loop',
              origin: 'Giải thích vì sao một tác động nhỏ trong hệ thống phức tạp có thể khuếch đại hoặc tự cân bằng theo thời gian.',
              mech: 'Đầu ra của hệ thống quay ngược trở lại làm đầu vào cho chu kỳ tiếp theo.',
              confused: 'Nhân quả tuyến tính một chiều (A → B không có phản hồi ngược).',
              links: ['goodhart_law', 'causation_correlation']
            }
          ],
          labScenarios: [],
          recallCards: [
            {
              id: 'rc_sample_fb',
              topic: 'Gói mẫu · Hệ thống',
              q: 'Phân biệt vòng phản hồi khuếch đại (Reinforcing) và vòng phản hồi cân bằng (Balancing).',
              a: 'Khuếch đại đẩy xu hướng tăng/giảm mạnh hơn (lãi kép, buồng vang); cân bằng kéo hệ thống về ngưỡng mục tiêu (bộ điều nhiệt).'
            }
          ]
        }, null, 2);
      },

      idbPut(key, val) {
        if (typeof indexedDB === 'undefined') return Promise.resolve(false);
        return new Promise((resolve) => {
          try {
            const req = indexedDB.open(this.IDB_NAME, 1);
            req.onupgradeneeded = () => {
              const db = req.result;
              if (!db.objectStoreNames.contains(this.IDB_STORE)) db.createObjectStore(this.IDB_STORE);
            };
            req.onsuccess = () => {
              try {
                const db = req.result;
                const tx = db.transaction(this.IDB_STORE, 'readwrite');
                tx.objectStore(this.IDB_STORE).put(val, key);
                tx.oncomplete = () => { db.close(); resolve(true); };
                tx.onerror = () => { db.close(); resolve(false); };
              } catch (e) { resolve(false); }
            };
            req.onerror = () => resolve(false);
          } catch (e) { resolve(false); }
        });
      },

      idbGet(key) {
        if (typeof indexedDB === 'undefined') return Promise.resolve(null);
        return new Promise((resolve) => {
          try {
            const req = indexedDB.open(this.IDB_NAME, 1);
            req.onupgradeneeded = () => {
              const db = req.result;
              if (!db.objectStoreNames.contains(this.IDB_STORE)) db.createObjectStore(this.IDB_STORE);
            };
            req.onsuccess = () => {
              try {
                const db = req.result;
                const tx = db.transaction(this.IDB_STORE, 'readonly');
                const getReq = tx.objectStore(this.IDB_STORE).get(key);
                getReq.onsuccess = () => { db.close(); resolve(getReq.result ?? null); };
                getReq.onerror = () => { db.close(); resolve(null); };
              } catch (e) { resolve(null); }
            };
            req.onerror = () => resolve(null);
          } catch (e) { resolve(null); }
        });
      },

      clearIDB() {
        if (typeof indexedDB === 'undefined') return Promise.resolve(false);
        return new Promise((resolve) => {
          try {
            const req = indexedDB.deleteDatabase(this.IDB_NAME);
            req.onsuccess = () => resolve(true);
            req.onerror = () => resolve(false);
            req.onblocked = () => resolve(false);
          } catch (e) { resolve(false); }
        });
      },

      async hydrateFromIDB() {
        const saved = await this.idbGet('state');
        if (saved && typeof saved === 'object') {
          const rawLocal = (() => { try { return localStorage.getItem(this.KEY); } catch (e) { return null; } })();
          const idbTs = Number(saved._savedAt || 0);
          const localTs = Number((this.state && this.state._savedAt) || 0);
          if (!rawLocal || idbTs > localTs) {
            this.state = this.normalize(saved);
            this.applyContentPacks();
            return true;
          }
        }
        return false;
      },

      getCrypto() {
        if (typeof crypto !== 'undefined' && crypto.subtle) return crypto;
        return null;
      },

      toBase64(bytes) {
        let bin = '';
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return btoa(bin);
      },

      fromBase64(b64) {
        const bin = atob(b64);
        const out = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
        return out;
      },

      async deriveAesKey(passphrase, salt, iterations) {
        const c = this.getCrypto();
        if (!c) throw new Error('Trình duyệt không hỗ trợ Web Crypto API (cần HTTPS hoặc localhost).');
        const enc = new TextEncoder();
        const keyMat = await c.subtle.importKey('raw', enc.encode(passphrase), 'PBKDF2', false, ['deriveKey']);
        return c.subtle.deriveKey(
          { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
          keyMat,
          { name: 'AES-GCM', length: 256 },
          false,
          ['encrypt', 'decrypt']
        );
      },

      buildBackupAad(version, alg, kdf, iterations) {
        return new TextEncoder().encode(`logos:v${version}:${alg}:${kdf}:${iterations}`);
      },

      async encryptBackup(passphrase) {
        const pass = String(passphrase || '');
        if (pass.length < 8) throw new Error('Mật khẩu mã hóa cần ít nhất 8 ký tự.');
        const c = this.getCrypto();
        if (!c) throw new Error('Trình duyệt không hỗ trợ Web Crypto API.');
        if (typeof UI !== 'undefined' && UI.flushActiveInputs) UI.flushActiveInputs();
        const salt = c.getRandomValues(new Uint8Array(16));
        const iv = c.getRandomValues(new Uint8Array(12));
        const version = 4;
        const alg = 'AES-GCM';
        const kdf = 'PBKDF2-SHA256';
        const iterations = 600000;
        const key = await this.deriveAesKey(pass, salt, iterations);
        const plain = new TextEncoder().encode(JSON.stringify(this.state));
        const additionalData = this.buildBackupAad(version, alg, kdf, iterations);
        const cipherBuf = await c.subtle.encrypt({ name: alg, iv, additionalData }, key, plain);
        return JSON.stringify({
          logosEncrypted: true,
          version,
          alg,
          kdf,
          iterations,
          salt: this.toBase64(salt),
          iv: this.toBase64(iv),
          ciphertext: this.toBase64(new Uint8Array(cipherBuf))
        }, null, 2);
      },

      async decryptBackup(rawText, passphrase) {
        const env = typeof rawText === 'string' ? JSON.parse(rawText) : rawText;
        if (!env || !env.logosEncrypted || !env.salt || !env.iv || !env.ciphertext) {
          throw new Error('Tệp sao lưu mã hóa không đúng định dạng.');
        }
        const c = this.getCrypto();
        if (!c) throw new Error('Trình duyệt không hỗ trợ Web Crypto API.');
        const salt = this.fromBase64(env.salt);
        const iv = this.fromBase64(env.iv);
        const cipher = this.fromBase64(env.ciphertext);
        const version = Number(env.version) || 3;
        const alg = String(env.alg || 'AES-GCM');
        const kdf = String(env.kdf || 'PBKDF2-SHA256');
        const iterations = Math.min(2000000, Math.max(1000, Math.round(Number(env.iterations) || 100000)));
        const key = await this.deriveAesKey(String(passphrase || ''), salt, iterations);
        const decParams = version >= 4
          ? { name: 'AES-GCM', iv, additionalData: this.buildBackupAad(version, alg, kdf, iterations) }
          : { name: 'AES-GCM', iv };
        let plainBuf;
        try {
          plainBuf = await c.subtle.decrypt(decParams, key, cipher);
        } catch (e) {
          throw new Error('Sai mật khẩu hoặc tệp sao lưu đã bị hỏng / chỉnh sửa.');
        }
        const decoded = new TextDecoder().decode(plainBuf);
        const parsed = JSON.parse(decoded);
        this.state = this.normalize(parsed);
        this.applyContentPacks();
        this.save();
        return this.state;
      },

      load() {
        this.captureBaseData();
        try {
          const raw = localStorage.getItem(this.KEY);
          if (!raw) { this.state = this.defaults(); this.applyContentPacks(); return; }
          this.state = this.normalize(JSON.parse(raw));
        } catch (e) {
          this.state = this.defaults();
        }
        this.applyContentPacks();
      },

      save() {
        if (this.state && typeof this.state === 'object') {
          this.state._savedAt = Date.now();
        }
        try {
          localStorage.setItem(this.KEY, JSON.stringify(this.state));
        } catch (e) {
          if (typeof UI !== 'undefined' && UI.toast) UI.toast('localStorage đầy — đang lưu dự phòng sang IndexedDB. Hãy xuất sao lưu JSON.');
        }
        this.idbPut('state', this.state);
      },

      exportJSON() {
        try {
          if (typeof UI !== 'undefined' && UI.flushActiveInputs) UI.flushActiveInputs();
          const blob = new Blob([JSON.stringify(this.state, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `logos-v3.6.0-backup-${this.localDateKey()}.json`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          UI.toast('Đã xuất tệp sao lưu JSON (không bao gồm khóa API cá nhân).');
        } catch (e) {
          UI.toast('Lỗi khi xuất tệp sao lưu.');
        }
      },

      exportMarkdown() {
        try {
          if (typeof UI !== 'undefined' && UI.flushActiveInputs) UI.flushActiveInputs();
          const st = this.state;
          const today = this.localDateKey();
          const lines = [
            '# SỔ TAY TỰ HỌC & TƯ DUY — LOGOS',
            `Ngày xuất: ${today} · Tiến trình bài học: ${st.completed.length}/${DATA.LESSON_ORDER.length}`,
            '',
            '---',
            ''
          ];

          lines.push('## 1. Nhật ký Hiệu chỉnh Niềm tin');
          if (!st.journal.length) lines.push('_Chưa có bản ghi._\n');
          st.journal.forEach(j => {
            lines.push(`### ${j.topic} (${j.date})`);
            lines.push(`- **Trước (${j.beforeConf}%):** ${j.before}`);
            lines.push(`- **Sau (${j.afterConf}%):** ${j.after}`);
            if (j.evidence) lines.push(`- **Dữ kiện / Lập luận mới:** ${j.evidence}`);
            if (j.falsifier) lines.push(`- **Điều kiện đổi ý:** ${j.falsifier}`);
            lines.push('');
          });

          lines.push('## 2. Suy ngẫm (Tuyên ngôn & Trích dẫn)');
          if (!st.reflections.length) lines.push('_Chưa có bản ghi._\n');
          st.reflections.forEach(r => {
            lines.push(`### ${r.question} (${r.date})`);
            lines.push(r.answer);
            lines.push('');
          });

          lines.push('## 3. Hồ sơ Phản biện (Bài học, Di sản & AI)');
          if (!st.critiques.length) lines.push('_Chưa có bản ghi._\n');
          st.critiques.forEach(c => {
            lines.push(`### ${c.target} [${c.type}] (${c.date})`);
            lines.push(c.body);
            lines.push('');
          });

          lines.push('## 4. Bài tập 9 bước Di sản Tư tưởng');
          if (!st.heritageWorks.length) lines.push('_Chưa có bản ghi._\n');
          st.heritageWorks.forEach(w => {
            const d = w.data || {};
            lines.push(`### ${d.target || 'Đối tượng'} (${w.date})`);
            if (d.s1) lines.push(`1. **Diễn giải:** ${d.s1}`);
            if (d.s2) lines.push(`2. **Vấn đề gốc:** ${d.s2}`);
            if (d.s3) lines.push(`3. **Đóng góp:** ${d.s3}`);
            if (d.s4) lines.push(`4. **Giới hạn:** ${d.s4}`);
            if (d.s5) lines.push(`5. **Steelman:** ${d.s5}`);
            if (d.s6) lines.push(`6. **Phản biện:** ${d.s6}`);
            if (d.s7) lines.push(`7. **So sánh:** ${d.s7}`);
            if (d.s8) lines.push(`8. **Đánh giá độc lập:** ${d.s8}`);
            if (d.s9) lines.push(`9. **Điều kiện đổi ý:** ${d.s9}`);
            lines.push('');
          });

          lines.push('## 5. Phân tích Tình huống Cá nhân (Thinking Lab)');
          if (!st.customLabCases.length) lines.push('_Chưa có bản ghi._\n');
          st.customLabCases.forEach(c => {
            lines.push(`### ${c.title} — Chắc chắn ${c.conf}% (${c.date})`);
            if (c.claim) lines.push(`- **Claim:** ${c.claim}`);
            if (c.grounds) lines.push(`- **Grounds:** ${c.grounds}`);
            if (c.warrant) lines.push(`- **Warrant ẩn:** ${c.warrant}`);
            if (c.rebuttal) lines.push(`- **Ngoại lệ:** ${c.rebuttal}`);
            if (c.sources) lines.push(`- **Đọc ngang (SIFT):** ${c.sources}`);
            if (c.steelman) lines.push(`- **Steelman đối lập:** ${c.steelman}`);
            if (c.falsifier) lines.push(`- **Điều kiện đổi ý:** ${c.falsifier}`);
            lines.push('');
          });

          lines.push('## 6. Hồ sơ Tiền tử thi (Pre-mortem)');
          if (!st.premortems.length) lines.push('_Chưa có bản ghi._\n');
          st.premortems.forEach(p => {
            lines.push(`### ${p.title} — Tự tin ${p.conf}% (${p.date})`);
            if (p.baseRate) lines.push(`- **Tỷ lệ nền tham chiếu:** ${p.baseRate}`);
            [1, 2, 3].forEach(n => {
              if (p['f' + n]) lines.push(`- **Nguyên nhân #${n} (${p['s' + n]}):** ${p['f' + n]}${p['m' + n] ? ` → Phòng ngừa: ${p['m' + n]}` : ''}`);
            });
            if (p.upside) lines.push(`- **Nếu đúng:** ${p.upside}`);
            if (p.maxLoss) lines.push(`- **Rủi ro tối đa nếu sai:** ${p.maxLoss}`);
            if (p.killRule) lines.push(`- **Ngưỡng cắt lỗ:** ${p.killRule}`);
            lines.push('');
          });

          lines.push('## 7. Ghi chú riêng trong các Bài học');
          const notes = Object.entries(st.lessonInputs).filter(([, v]) => v && (v.note || v.postText || v.initText));
          if (!notes.length) lines.push('_Chưa có ghi chú bài học._\n');
          notes.forEach(([lid, v]) => {
            const title = hasOwnKey(DATA.LESSONS, lid) ? DATA.LESSONS[lid].title : lid;
            lines.push(`### ${lid}: ${title}`);
            if (v.initText) lines.push(`- **Suy nghĩ ban đầu (${v.initConf}%):** ${v.initText}`);
            if (v.postText) lines.push(`- **Bài tập vận dụng (${v.postConf}%):** ${v.postText}`);
            if (v.note) lines.push(`- **Ghi chú riêng:** ${v.note}`);
            lines.push('');
          });

          lines.push('## 8. Thẻ Ôn tập Chủ động Tự tạo (Custom Active Recall)');
          if (!st.customRecallCards.length) lines.push('_Chưa có thẻ tự tạo._\n');
          st.customRecallCards.forEach(c => {
            lines.push(`### [${c.topic || 'Tự tạo'}] ${c.q}`);
            lines.push(`- **Điểm cốt lõi / Gợi ý tự kiểm tra:** ${c.a}`);
            lines.push('');
          });

          const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `logos-so-tay-tu-hoc-${today}.md`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          UI.toast('Đã xuất Sổ tay Học tập (.md).');
        } catch (e) {
          UI.toast('Lỗi khi xuất tệp Markdown.');
        }
      },

      buildAnkiTSV() {
        const cleanField = (str) => String(str || '')
          .replace(/\t/g, ' ')
          .replace(/\r?\n+/g, ' / ')
          .replace(/\s+/g, ' ')
          .trim();
        const makeTag = (topic, isCustom) => {
          const base = String(topic || 'LOGOS')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[đĐ]/g, 'd')
            .replace(/[^a-zA-Z0-9]+/g, '_')
            .replace(/^_+|_+$/g, '')
            .slice(0, 40) || 'LOGOS';
          return isCustom ? `LOGOS LOGOS_Custom ${base}` : `LOGOS ${base}`;
        };
        const header = [
          '#separator:tab',
          '#html:false',
          '#tags column:3'
        ];
        const rows = this.allRecallCards().map(c => {
          const front = cleanField(c.q);
          const back = cleanField(c.a);
          const tags = makeTag(c.topic, !!c.custom);
          return `${front}\t${back}\t${tags}`;
        });
        return header.concat(rows).join('\n') + '\n';
      },

      exportAnkiTSV() {
        try {
          if (typeof UI !== 'undefined' && UI.flushActiveInputs) UI.flushActiveInputs();
          const tsv = '\uFEFF' + this.buildAnkiTSV();
          const today = this.localDateKey();
          const blob = new Blob([tsv], { type: 'text/tab-separated-values;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `logos-anki-cards-${today}.tsv`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          UI.toast(`Đã xuất ${this.allRecallCards().length} thẻ ôn tập chuẩn Anki (.tsv).`);
        } catch (e) {
          UI.toast('Lỗi khi xuất tệp Anki.');
        }
      },

      importJSON(rawText) {
        const parsed = JSON.parse(rawText);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Invalid JSON');
        if (parsed.logosEncrypted) throw new Error('ENCRYPTED_BACKUP');
        this.state = this.normalize(parsed);
        this.applyContentPacks();
        this.save();
      },

      reset() {
        this.state = this.defaults();
        this.applyContentPacks();
        this.save();
      },

      allRecallCards() {
        const custom = (this.state && Array.isArray(this.state.customRecallCards)) ? this.state.customRecallCards : [];
        return custom.concat(DATA.RECALL_DECK);
      },

      dueRecallCount() {
        const now = Date.now();
        return this.allRecallCards().filter(c => {
          const r = this.state.recallState[c.id];
          return !r || !r.nextReview || r.nextReview <= now;
        }).length;
      },

      uid(prefix) {
        return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      },

      localDateKey(ts) {
        const d = ts ? new Date(ts) : new Date();
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
      },

      calcRecallIntervals(cardId) {
        const st = (this.state && this.state.recallState && this.state.recallState[cardId]) || {};
        const streak = Number(st.streak || 0);
        const prevDays = Math.max(1, Number(st.days || 1));
        const ease = Number.isFinite(Number(st.ease)) ? Math.max(1.3, Math.min(3.2, Number(st.ease))) : 2.5;

        const goodDays = streak === 0
          ? 3
          : streak === 1
            ? 6
            : Math.min(180, Math.max(prevDays + 1, Math.round(prevDays * ease)));

        const easyDays = streak === 0
          ? 7
          : streak === 1
            ? 14
            : Math.min(365, Math.max(goodDays + 3, Math.round(prevDays * (ease + 0.35))));

        return {
          hard: 1,
          good: goodDays,
          easy: easyDays
        };
      },

      rateRecallCard(cardId, grade) {
        if (!this.state) this.load();
        const prev = (this.state.recallState && this.state.recallState[cardId]) || {};
        const prevStreak = Number(prev.streak || 0);
        const prevReviews = Number(prev.reviews || 0);
        const prevEase = Number.isFinite(Number(prev.ease)) ? Math.max(1.3, Math.min(3.2, Number(prev.ease))) : 2.5;
        const prevStab = Number.isFinite(Number(prev.stability)) ? Math.max(1, Number(prev.stability)) : Math.max(1, Number(prev.days || 1));
        const prevLapses = Number(prev.lapses || 0);
        const intervals = this.calcRecallIntervals(cardId);
        const now = Date.now();

        let days = 1;
        let streak = 0;
        let ease = prevEase;
        let stability = prevStab;
        let lapses = prevLapses;

        if (grade === 'hard') {
          days = intervals.hard;
          streak = 0;
          ease = Math.max(1.3, Math.round((prevEase - 0.2) * 100) / 100);
          stability = Math.max(1, Math.round(prevStab * 0.5 * 10) / 10);
          if (prevReviews > 0) lapses = prevLapses + 1;
        } else if (grade === 'good') {
          days = intervals.good;
          streak = prevStreak + 1;
          ease = Math.min(3.2, Math.round((prevEase + 0.02) * 100) / 100);
          stability = days;
        } else {
          days = intervals.easy;
          streak = prevStreak + 2;
          ease = Math.min(3.2, Math.round((prevEase + 0.15) * 100) / 100);
          stability = days;
        }

        this.state.recallState[cardId] = {
          days,
          streak,
          reviews: prevReviews + 1,
          nextReview: now + days * 86400000,
          ease,
          stability,
          lapses,
          lastReview: now
        };

        if (!this.state.reviewLog || typeof this.state.reviewLog !== 'object') this.state.reviewLog = {};
        const todayKey = this.localDateKey(now);
        this.state.reviewLog[todayKey] = (this.state.reviewLog[todayKey] || 0) + 1;

        this.save();
        return this.state.recallState[cardId];
      },

      getReviewStreak() {
        const log = (this.state && this.state.reviewLog) || {};
        let streak = 0;
        const d = new Date();
        // If today has 0 reviews yet, allow counting streak up through yesterday
        const todayKey = this.localDateKey(d.getTime());
        if (!log[todayKey]) d.setDate(d.getDate() - 1);
        for (let i = 0; i < 365; i++) {
          const k = this.localDateKey(d.getTime());
          if (log[k] && log[k] > 0) {
            streak++;
            d.setDate(d.getDate() - 1);
          } else {
            break;
          }
        }
        return streak;
      }
    };
