'use strict';

    /* =========================================================================
       2. STORE LAYER — LocalStorage (`logos_v12_state`) + JSON Backup/Restore
       ========================================================================= */
    /** @type {LogosStore} */
    const STORE = {
      KEY: 'logos_v12_state',
      SCHEMA_VERSION: 4,
      MIN_EVIDENCE_PER_COMPETENCY: 2,
      IDB_NAME: 'logos_v3_db',
      IDB_STORE: 'kv',
      MAX_IMPORT_BYTES: 5 * 1024 * 1024,
      MAX_LIST_ITEMS: 500,
      MAX_TEXT_LEN: 10000,
      MAX_BACKUP_LIST_ITEMS: 5000,
      MAX_BACKUP_TEXT_LEN: 250000,
      MAX_CONTENT_PACKS: 20,
      state: null,
      _dataRev: 0,
      _baseDataCaptured: false,
      _baseConcepts: null,
      _baseLabScenarios: null,
      _baseRecallDeck: null,
      _idbConn: null,
      _idbOpenPromise: null,
      _idbWriting: false,
      _idbPendingState: null,
      _idbQueuePromise: null,

      defaults() {
        return {
          schemaVersion: 4,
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
          onboarding: { goal: '', done: false, first10: null },
          challengeProgress: {},
          lessonRubrics: {},
          competencyEvidence: [],
          calibrationAnswers: {}
        };
      },

      _emit(event, payload) {
        if (typeof BUS !== 'undefined' && BUS && typeof BUS.emit === 'function') {
          BUS.emit(event, payload);
        }
      },

      MIGRATIONS: {
        // v0 (unversioned legacy logos_v12_state) -> v1
        0(raw) {
          const out = Object.assign({}, raw);
          if (!out.recallState || typeof out.recallState !== 'object') out.recallState = {};
          if (!out.reviewLog || typeof out.reviewLog !== 'object') out.reviewLog = {};
          if (!out.aiSessions || typeof out.aiSessions !== 'object') out.aiSessions = {};
          if (!Array.isArray(out.contentPacks)) out.contentPacks = [];
          out.schemaVersion = 1;
          return out;
        },
        // v1 -> v2 (FSRS-lite stability/lapses, adaptive onboarding, sync timestamp)
        1(raw) {
          const out = Object.assign({}, raw);
          if (out.recallState && typeof out.recallState === 'object' && !Array.isArray(out.recallState)) {
            const nextRecall = {};
            Object.entries(out.recallState).forEach(([k, v]) => {
              if (!v || typeof v !== 'object' || Array.isArray(v)) return;
              const numOr = (val, fb) => (val !== null && val !== undefined && val !== '' && Number.isFinite(Number(val)) ? Number(val) : fb);
              const baseDays = Math.max(1, numOr(v.days, 1));
              nextRecall[k] = Object.assign({}, v, {
                ease: numOr(v.ease, 2.5),
                stability: Math.max(1, numOr(v.stability, baseDays)),
                lapses: Math.max(0, numOr(v.lapses, 0)),
                lastReview: Math.max(0, numOr(v.lastReview, 0))
              });
            });
            out.recallState = nextRecall;
          }
          if (!out.onboarding || typeof out.onboarding !== 'object') {
            out.onboarding = { goal: '', done: false };
          }
          if (!Number.isFinite(Number(out._savedAt))) out._savedAt = 0;
          out.schemaVersion = 2;
          return out;
        },
        // v2 -> v3 (3-tier assessment: persisted Logic Challenge progress, Lesson rubrics & Demonstrated Competency evidence)
        2(raw) {
          const out = Object.assign({}, raw);
          if (!out.challengeProgress || typeof out.challengeProgress !== 'object' || Array.isArray(out.challengeProgress)) {
            out.challengeProgress = {};
          }
          if (!out.lessonRubrics || typeof out.lessonRubrics !== 'object' || Array.isArray(out.lessonRubrics)) {
            out.lessonRubrics = {};
          }
          if (!Array.isArray(out.competencyEvidence)) {
            out.competencyEvidence = [];
          }
          out.schemaVersion = 3;
          return out;
        },
        // v3 -> v4 (Engine-verified Logic Counterexamples, Quantitative Calibration Brier Score & Lab Audit timestamps)
        3(raw) {
          const out = Object.assign({}, raw);
          if (!out.calibrationAnswers || typeof out.calibrationAnswers !== 'object' || Array.isArray(out.calibrationAnswers)) {
            out.calibrationAnswers = {};
          }
          out.schemaVersion = 4;
          return out;
        }
      },

      migrate(parsed) {
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return parsed;
        let cur = Object.assign({}, parsed);
        let ver = Number.isInteger(cur.schemaVersion) && cur.schemaVersion >= 0 ? cur.schemaVersion : 0;
        while (ver < this.SCHEMA_VERSION) {
          const fn = this.MIGRATIONS[ver];
          if (typeof fn === 'function') cur = fn(cur);
          ver++;
          cur.schemaVersion = ver;
        }
        return cur;
      },

      isValidCalendarDate(v) {
        if (typeof v !== 'string') return false;
        const s = v.trim();
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
        if (!m) return false;
        const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
        if (mo < 1 || mo > 12 || d < 1 || d > 31) return false;
        const dt = new Date(Date.UTC(y, mo - 1, d));
        return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
      },

      validateBackupRoundTripLimits(candidate) {
        const violations = [];
        if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
          return { ok: true, violations };
        }
        const maxList = this.MAX_BACKUP_LIST_ITEMS || 5000;
        const maxText = this.MAX_BACKUP_TEXT_LEN || 250000;
        const listKeys = ['reflections', 'journal', 'critiques', 'heritageWorks', 'customLabCases', 'premortems', 'customRecallCards'];
        for (const lk of listKeys) {
          if (Array.isArray(candidate[lk]) && candidate[lk].length > maxList) {
            violations.push(`Danh sách ${lk} có ${candidate[lk].length} mục (vượt giới hạn an toàn ${maxList} mục)`);
          }
        }
        let maxFoundLen = 0;
        let maxFoundField = '';
        const scanText = (val, path) => {
          if (typeof val === 'string') {
            if (val.length > maxText && val.length > maxFoundLen) {
              maxFoundLen = val.length;
              maxFoundField = path;
            }
            return;
          }
          if (!val || typeof val !== 'object') return;
          if (Array.isArray(val)) {
            for (let i = 0; i < val.length; i++) scanText(val[i], `${path}[${i}]`);
            return;
          }
          for (const [k, v] of Object.entries(val)) {
            if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
            scanText(v, path ? `${path}.${k}` : k);
          }
        };
        const textRoots = ['lessonInputs', 'reflections', 'journal', 'critiques', 'heritageWorks', 'heritageDraft', 'labAudits', 'customLabCases', 'premortems', 'customRecallCards', 'aiSessions', 'challengeProgress'];
        for (const rk of textRoots) {
          if (candidate[rk] !== undefined) scanText(candidate[rk], rk);
        }
        if (maxFoundLen > maxText) {
          violations.push(`Trường ${maxFoundField} dài ${maxFoundLen} ký tự (vượt giới hạn an toàn ${maxText} ký tự/trường)`);
        }
        return { ok: violations.length === 0, violations };
      },

      getCalibrationQuestionMap() {
        const list = (typeof DATA !== 'undefined' && DATA && Array.isArray(DATA.CALIBRATION_QUESTIONS))
          ? DATA.CALIBRATION_QUESTIONS
          : [];
        const map = new Map();
        for (let i = 0; i < list.length; i++) {
          const q = list[i];
          if (q && typeof q.id === 'string' && q.id) map.set(q.id, q);
        }
        return map;
      },

      evaluateCalibrationAnswer(qid, rawEntry, qMap) {
        if (typeof qid !== 'string' || !qid || !rawEntry || typeof rawEntry !== 'object') return null;
        const map = qMap || this.getCalibrationQuestionMap();
        const qDef = map.get(qid);
        if (!qDef) return null;
        const rawConfNum = (rawEntry.conf === null || rawEntry.conf === undefined || rawEntry.conf === '') ? NaN : Number(rawEntry.conf);
        const conf = Number.isFinite(rawConfNum) ? Math.max(50, Math.min(99, Math.round(rawConfNum))) : 70;
        const answer = !!rawEntry.answer;
        const correct = answer === !!qDef.answer;
        const p = conf / 100;
        const y = correct ? 1 : 0;
        const brier = Math.round(((p - y) ** 2) * 10000) / 10000;
        const rawTs = Number(rawEntry.ts);
        const ts = (Number.isFinite(rawTs) && rawTs >= 0) ? rawTs : 0;
        return { qid, qDef, answer, conf, correct, brier, ts };
      },

      getVerifiedCalibrationEntries(st) {
        const s = st || this.state || this.defaults();
        const ansMap = (s && s.calibrationAnswers && typeof s.calibrationAnswers === 'object') ? s.calibrationAnswers : {};
        const qMap = this.getCalibrationQuestionMap();
        const out = [];
        Object.entries(ansMap).forEach(([qid, rawEntry]) => {
          const scored = this.evaluateCalibrationAnswer(qid, rawEntry, qMap);
          if (scored) out.push(scored);
        });
        return out;
      },

      normalize(parsed, opts) {
        const source = (opts && (opts.source === 'persisted' || opts.source === 'backup')) ? opts.source : 'import';
        const preserveContent = source === 'persisted' || source === 'backup';
        const capLists = !preserveContent;
        const truncatedLists = [];
        const largeLists = [];
        let droppedCalConf = 0;
        const base = this.defaults();
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return base;
        parsed = this.migrate(parsed);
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

        const maxItems = this.MAX_LIST_ITEMS;
        const maxText = this.MAX_TEXT_LEN;
        const safeStr = (v, fallback = '', lim = maxText) => (typeof v === 'string' ? (preserveContent ? v : v.slice(0, lim)) : fallback);
        const safeDate = v => (this.isValidCalendarDate(v) ? v.trim() : today);
        const capLearnerList = (arr, name) => {
          if (arr.length <= maxItems) return arr;
          if (!capLists) {
            if (source === 'backup') largeLists.push(`${name} (${arr.length} mục)`);
            return arr;
          }
          truncatedLists.push(`${name} (cắt ${arr.length - maxItems}/${arr.length}, giữ ${maxItems})`);
          return arr.slice(0, maxItems);
        };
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
          ? capLearnerList(parsed.reflections.filter(isObj), 'reflections').map((r, idx) => ({
              id: safeId(r.id, 'rf', idx),
              date: safeDate(r.date),
              qId: typeof r.qId === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(r.qId) ? r.qId : '',
              question: safeStr(r.question, '', 500),
              answer: safeStr(r.answer)
            }))
          : base.reflections;

        merged.journal = Array.isArray(parsed.journal)
          ? capLearnerList(parsed.journal.filter(isObj), 'journal').map((j, idx) => {
              const entry = {
                id: safeId(j.id, 'j', idx),
                date: safeDate(j.date),
                topic: safeStr(j.topic, '', 300),
                before: safeStr(j.before),
                beforeConf: safeConf(j.beforeConf, 75),
                evidence: safeStr(j.evidence),
                after: safeStr(j.after),
                afterConf: safeConf(j.afterConf, 60),
                falsifier: safeStr(j.falsifier)
              };
              if (typeof j.originKey === 'string' && /^[a-zA-Z0-9_:-]{1,96}$/.test(j.originKey.trim())) {
                entry.originKey = j.originKey.trim();
              }
              return entry;
            })
          : base.journal;

        merged.critiques = Array.isArray(parsed.critiques)
          ? capLearnerList(parsed.critiques.filter(isObj), 'critiques').map((c, idx) => ({
              id: safeId(c.id, 'cr', idx),
              date: safeDate(c.date),
              target: safeStr(c.target, 'Nội dung LOGOS', 300),
              type: safeStr(c.type, '', 200),
              body: safeStr(c.body)
            }))
          : base.critiques;

        merged.heritageWorks = Array.isArray(parsed.heritageWorks)
          ? capLearnerList(parsed.heritageWorks.filter(w => isObj(w) && isObj(w.data)), 'heritageWorks').map((w, idx) => ({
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
              check: safeStr(v.check),
              updatedAt: safeNonNeg(v.updatedAt, 0)
            };
          });
        }

        merged.customLabCases = Array.isArray(parsed.customLabCases)
          ? capLearnerList(parsed.customLabCases.filter(isObj), 'customLabCases').map((c, idx) => ({
              id: safeId(c.id, 'cl', idx),
              date: safeDate(c.date),
              title: safeStr(c.title, '', 300),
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
          ? capLearnerList(parsed.premortems.filter(isObj), 'premortems').map((p, idx) => ({
              id: safeId(p.id, 'pm', idx),
              date: safeDate(p.date),
              title: safeStr(p.title, '', 300),
              baseRate: safeStr(p.baseRate, '', 500),
              conf: safeConf(p.conf, 75),
              f1: safeStr(p.f1, '', 2000), s1: safeEnum(p.s1, validSeverities, 'high'), m1: safeStr(p.m1, '', 2000),
              f2: safeStr(p.f2, '', 2000), s2: safeEnum(p.s2, validSeverities, 'med'),  m2: safeStr(p.m2, '', 2000),
              f3: safeStr(p.f3, '', 2000), s3: safeEnum(p.s3, validSeverities, 'med'),  m3: safeStr(p.m3, '', 2000),
              upside: safeStr(p.upside),
              maxLoss: safeStr(p.maxLoss),
              killRule: safeStr(p.killRule, '', 1000)
            }))
          : [];

        merged.customRecallCards = Array.isArray(parsed.customRecallCards)
          ? capLearnerList(
              parsed.customRecallCards.filter(c => isObj(c) && typeof c.q === 'string' && c.q.trim().length > 0),
              'customRecallCards'
            ).map((c, idx) => ({
                id: safeId(c.id, 'crc', idx),
                topic: safeStr(c.topic, 'Tự tạo', 120).trim() || 'Tự tạo',
                q: preserveContent ? c.q.trim() : c.q.trim().slice(0, 1000),
                a: safeStr(c.a, '', 3000),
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
            if (!this.isValidCalendarDate(dKey)) return;
            const n = Math.round(safeNonNeg(cnt, 0));
            if (n > 0) merged.reviewLog[dKey] = Math.min(999, n);
          });
        }

        merged.aiSessions = {};
        if (isObj(parsed.aiSessions)) {
          Object.entries(parsed.aiSessions).forEach(([sKey, arr]) => {
            if (!isSafeKey(sKey) || !/^[a-zA-Z0-9_:-]{1,64}$/.test(sKey) || !Array.isArray(arr)) return;
            const cleaned = (preserveContent ? arr.filter(m => isObj(m) && typeof m.text === 'string' && m.text.trim().length > 0) : arr
              .filter(m => isObj(m) && typeof m.text === 'string' && m.text.trim().length > 0)
              .slice(-20))
              .map(m => {
                const entry = {
                  role: m.role === 'model' ? 'model' : 'user',
                  text: preserveContent ? m.text : m.text.slice(0, 8000),
                  mode: preserveContent ? safeStr(m.mode) : safeStr(m.mode).slice(0, 120),
                  ts: safeNonNeg(m.ts, 0)
                };
                if (m.offline === true) entry.offline = true;
                return entry;
              });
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
        const validF10Stances = new Set(['', 'buy', 'skeptical', 'unsure']);
        const validF10Checks = new Set(['control_group', 'sample_bias', 'subjective_measure', 'natural_fallacy']);
        let cleanFirst10 = null;
        if (isObj(rawOb.first10)) {
          const f = rawOb.first10;
          const rawStep = Math.round(Number(f.step));
          const step = Number.isInteger(rawStep) ? Math.max(1, Math.min(4, rawStep)) : 1;
          const checks = Array.isArray(f.checks)
            ? Array.from(new Set(f.checks.filter(c => typeof c === 'string' && validF10Checks.has(c))))
            : [];
          cleanFirst10 = {
            step,
            stance: safeEnum(f.stance, validF10Stances, ''),
            initConf: safeConf(f.initConf, 70),
            reason: safeStr(f.reason, '', preserveContent ? 4000 : 1200),
            checks,
            selfCritique: safeStr(f.selfCritique, '', preserveContent ? 4000 : 1200),
            changeCondition: safeStr(f.changeCondition, '', preserveContent ? 4000 : 1200),
            postConf: safeConf(f.postConf, 60),
            conclusion: safeStr(f.conclusion, '', preserveContent ? 4000 : 1200),
            completed: !!f.completed,
            completedAt: safeNonNeg(f.completedAt, 0),
            sentToJournal: !!f.sentToJournal
          };
        }
        merged.onboarding = {
          goal: safeEnum(rawOb.goal, validGoals, ''),
          done: !!rawOb.done,
          first10: cleanFirst10
        };
        merged.schemaVersion = this.SCHEMA_VERSION;
        merged._savedAt = safeNonNeg(parsed._savedAt, 0);
        merged.heritageDraft = isObj(parsed.heritageDraft)
          ? cleanHeritageData(parsed.heritageDraft, base.heritageDraft.target)
          : base.heritageDraft;

        const validChChoices = new Set(['', 'valid_check', 'invalid']);
        merged.challengeProgress = {};
        if (isObj(parsed.challengeProgress)) {
          const chEntries = Object.entries(parsed.challengeProgress);
          (preserveContent ? chEntries : chEntries.slice(0, maxItems)).forEach(([k, v]) => {
            if (!isSafeKey(k) || !/^[a-zA-Z0-9_-]{1,64}$/.test(k) || !isObj(v)) return;
            const cleanAssign = {};
            if (isObj(v.counterAssignment)) {
              Object.entries(v.counterAssignment).slice(0, 6).forEach(([vk, vv]) => {
                if (/^[A-Z]$/.test(vk)) cleanAssign[vk] = !!vv;
              });
            }
            merged.challengeProgress[k] = {
              choice: safeEnum(v.choice, validChChoices, ''),
              note: safeStr(v.note, '', 2000),
              revealed: !!v.revealed,
              matched: !!v.matched,
              selfVerifiedCounter: !!v.selfVerifiedCounter,
              engineVerifiedCounter: !!v.engineVerifiedCounter,
              counterAssignment: cleanAssign,
              updatedAt: safeNonNeg(v.updatedAt, 0)
            };
          });
        }

        merged.calibrationAnswers = {};
        if (isObj(parsed.calibrationAnswers)) {
          const validCalConfs = new Set([50, 60, 70, 80, 90, 99]);
          const calQMap = this.getCalibrationQuestionMap();
          const calEntries = Object.entries(parsed.calibrationAnswers);
          (preserveContent ? calEntries : calEntries.slice(0, 100)).forEach(([k, v]) => {
            if (!isSafeKey(k) || !/^[a-zA-Z0-9_-]{1,64}$/.test(k) || !isObj(v)) return;
            if (!calQMap.has(k)) return;
            const rawConfNum = (v.conf === null || v.conf === undefined || v.conf === '') ? NaN : Number(v.conf);
            const rawConf = Number.isFinite(rawConfNum) ? Math.round(rawConfNum) : NaN;
            if (!validCalConfs.has(rawConf) && (source === 'import' || source === 'backup')) {
              droppedCalConf++;
              return;
            }
            const conf = validCalConfs.has(rawConf) ? rawConf : safeConf(v.conf, 70);
            const scored = this.evaluateCalibrationAnswer(k, {
              answer: !!v.answer,
              conf,
              ts: safeNonNeg(v.ts, 0)
            }, calQMap);
            if (!scored) return;
            merged.calibrationAnswers[k] = {
              answer: scored.answer,
              conf: scored.conf,
              correct: scored.correct,
              brier: scored.brier,
              ts: scored.ts
            };
          });
        }

        merged.lessonRubrics = {};
        if (isObj(parsed.lessonRubrics)) {
          Object.entries(parsed.lessonRubrics).forEach(([k, v]) => {
            if (!hasOwnKey(DATA.LESSONS, k) || !isObj(v)) return;
            merged.lessonRubrics[k] = {
              factInfer: !!v.factInfer,
              assumption: !!v.assumption,
              falsifier: !!v.falsifier,
              updatedAt: safeNonNeg(v.updatedAt, 0)
            };
          });
        }

        const validCompIds = new Set(Array.isArray(DATA.COMPETENCIES) ? DATA.COMPETENCIES.map(c => c.id) : [
          'c1_premises', 'c2_fact_infer', 'c3_falsifier', 'c4_assumptions', 'c5_transfer', 'c6_calibration'
        ]);
        const validSrcTypes = new Set(['lesson', 'logic_challenge', 'lab_scenario', 'custom_lab', 'premortem', 'heritage', 'journal', 'calibration']);
        const validVerifyBy = new Set(['structural', 'rubric_selfcheck', 'engine', 'machine_checked_practice']);
        const seenEv = new Set();
        merged.competencyEvidence = [];
        if (Array.isArray(parsed.competencyEvidence)) {
          parsed.competencyEvidence.filter(isObj).forEach((ev, idx) => {
            if (merged.competencyEvidence.length >= maxItems) return;
            if (!validCompIds.has(ev.competencyId) || !validSrcTypes.has(ev.sourceType)) return;
            const sKey = typeof ev.sourceKey === 'string' ? ev.sourceKey.trim().slice(0, 96) : '';
            if (!sKey || !/^[a-zA-Z0-9_:-]{1,96}$/.test(sKey)) return;
            const dedup = `${ev.competencyId}|${sKey}`;
            if (seenEv.has(dedup)) return;
            const rawScore = Math.round(Number(ev.rubricScore));
            if (!Number.isInteger(rawScore) || rawScore < 1 || rawScore > 3) return;
            seenEv.add(dedup);
            merged.competencyEvidence.push({
              id: safeId(ev.id, 'ev', idx),
              competencyId: ev.competencyId,
              sourceType: ev.sourceType,
              sourceKey: sKey,
              rubricScore: rawScore,
              summary: safeStr(ev.summary, '', 240),
              date: safeDate(ev.date),
              verifiedBy: safeEnum(ev.verifiedBy, validVerifyBy, 'structural')
            });
          });
        }

        this.syncCompetencyEvidence(merged);
        if ((source === 'import' || source === 'backup') && (truncatedLists.length > 0 || largeLists.length > 0 || droppedCalConf > 0)) {
          const parts = [];
          if (truncatedLists.length > 0) parts.push(`Đã cắt giới hạn nhập (tối đa ${maxItems}/danh sách): ${truncatedLists.join('; ')}.`);
          if (largeLists.length > 0) parts.push(`Danh sách vượt mốc tham chiếu ${maxItems} mục (${largeLists.join('; ')}) — đã giữ nguyên toàn bộ dữ liệu trong giới hạn tệp 5 MB.`);
          if (droppedCalConf > 0) parts.push(`Đã loại ${droppedCalConf} mục hiệu chỉnh có mức tự tin (conf) ngoài tập hợp lệ {50, 60, 70, 80, 90, 99}.`);
          if (typeof this._emit === 'function') this._emit('store:notify', { msg: parts.join(' ') });
        }
        return merged;
      }
    };
