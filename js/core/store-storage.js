'use strict';

/* =========================================================================
   STORE (2/4): Gói nội dung mở rộng, IndexedDB, CAS/Backup, Mã hóa AES-GCM & Lưu/Tải
   ========================================================================= */
Object.assign(STORE, {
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
        this._dataRev = (this._dataRev || 0) + 1;
        this._emit('data:packs-updated', { rev: this._dataRev });
      },

      installContentPack(rawText) {
        if (this.isReadOnly()) {
          throw new Error('Ứng dụng đang ở chế độ chỉ đọc; không thể cài đặt gói nội dung.');
        }
        if (typeof rawText === 'string' && new TextEncoder().encode(rawText).byteLength > this.MAX_IMPORT_BYTES) {
          throw new Error('Tệp gói nội dung vượt quá giới hạn 5 MB.');
        }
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
        if (existingIdx >= 0) {
          this.state.contentPacks[existingIdx] = pack;
        } else {
          if (this.state.contentPacks.length >= this.MAX_CONTENT_PACKS) {
            throw new Error(`Đã đạt giới hạn tối đa ${this.MAX_CONTENT_PACKS} gói nội dung. Hãy gỡ bớt gói cũ trước khi nạp thêm.`);
          }
          this.state.contentPacks.unshift(pack);
        }
        this.applyContentPacks();
        this.save();
        return pack;
      },

      removeContentPack(packId) {
        if (this.isReadOnly()) {
          this._emit('store:notify', { msg: 'Ứng dụng đang ở chế độ chỉ đọc; không thể gỡ gói nội dung.' });
          return false;
        }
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

      /* -------------------------------------------------------------------
         P1-01.1: Pure Primitives (UTF-8 Byte-Level Digest, Canonical JSON,
                  Key-Order Independent isEqualIdbRecord, AUD-11a Validator)
         ------------------------------------------------------------------- */
      _isPlainObject(v) {
        if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
        if (Object.prototype.toString.call(v) !== '[object Object]') return false;
        const proto = Object.getPrototypeOf(v);
        return proto === null || Object.getPrototypeOf(proto) === null;
      },

      _isForbiddenKey(k) {
        return k === '__proto__' || k === 'constructor' || k === 'prototype';
      },

      _fnv1aDualBytes(bytes) {
        let h1 = 0x811c9dc5;
        for (let i = 0; i < bytes.length; i++) {
          h1 ^= bytes[i];
          h1 = Math.imul(h1, 0x01000193) >>> 0;
        }
        let h2 = 0x9e3779b1;
        for (let i = bytes.length - 1; i >= 0; i--) {
          h2 ^= bytes[i];
          h2 = Math.imul(h2, 0x01000193) >>> 0;
        }
        return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
      },

      canonicalStringify(val) {
        const ancestors = new Set();
        const walk = (node) => {
          if (node === null) return 'null';
          const t = typeof node;
          if (t === 'boolean') return node ? 'true' : 'false';
          if (t === 'string') return JSON.stringify(node);
          if (t === 'number') {
            if (!Number.isFinite(node) || Object.is(node, -0)) return null;
            return JSON.stringify(node);
          }
          if (t !== 'object') return null; // undefined, function, symbol, bigint -> unverifiable
          if (ancestors.has(node)) return null; // circular reference
          ancestors.add(node);
          try {
            if (Array.isArray(node)) {
              const parts = [];
              for (let i = 0; i < node.length; i++) {
                const s = walk(node[i]);
                if (s === null) return null;
                parts.push(s);
              }
              return '[' + parts.join(',') + ']';
            }
            if (!this._isPlainObject(node)) return null;
            const keys = Object.keys(node).sort();
            const parts = [];
            for (let i = 0; i < keys.length; i++) {
              const k = keys[i];
              const s = walk(node[k]);
              if (s === null) return null;
              parts.push(JSON.stringify(k) + ':' + s);
            }
            return '{' + parts.join(',') + '}';
          } finally {
            ancestors.delete(node); // DAG-safe: shared references allowed
          }
        };
        return walk(val);
      },

      isEqualIdbRecord(a, b) {
        const ancA = new Set();
        const ancB = new Set();
        const checkValid = (node, anc) => {
          if (node === null) return true;
          const t = typeof node;
          if (t === 'boolean' || t === 'string') return true;
          if (t === 'number') return Number.isFinite(node) && !Object.is(node, -0);
          if (t !== 'object') return false;
          if (anc.has(node)) return false;
          anc.add(node);
          try {
            if (Array.isArray(node)) {
              for (let i = 0; i < node.length; i++) {
                if (!checkValid(node[i], anc)) return false;
              }
              return true;
            }
            if (!this._isPlainObject(node)) return false;
            const keys = Object.keys(node);
            for (let i = 0; i < keys.length; i++) {
              if (!checkValid(node[keys[i]], anc)) return false;
            }
            return true;
          } finally {
            anc.delete(node);
          }
        };
        if (!checkValid(a, ancA) || !checkValid(b, ancB)) return 'unverifiable';

        const cmp = (x, y) => {
          if (x === y) return true;
          if (x === null || y === null || typeof x !== 'object' || typeof y !== 'object') return false;
          const arrX = Array.isArray(x);
          const arrY = Array.isArray(y);
          if (arrX !== arrY) return false;
          if (arrX) {
            if (x.length !== y.length) return false;
            for (let i = 0; i < x.length; i++) {
              if (!cmp(x[i], y[i])) return false;
            }
            return true;
          }
          const kx = Object.keys(x);
          const ky = Object.keys(y);
          if (kx.length !== ky.length) return false;
          for (let i = 0; i < kx.length; i++) {
            const k = kx[i];
            if (!Object.prototype.hasOwnProperty.call(y, k)) return false;
            if (!cmp(x[k], y[k])) return false;
          }
          return true;
        };
        return cmp(a, b) ? 'equal' : 'not_equal';
      },

      computeRawDigest(str) {
        const s = typeof str === 'string' ? str : String(str || '');
        const bytes = new TextEncoder().encode(s);
        return {
          byteLength: bytes.byteLength,
          rawDigest: `fnv1a2_raw_v1_${bytes.byteLength}_${this._fnv1aDualBytes(bytes)}`
        };
      },

      computeStateDigest(state) {
        const canonical = this.canonicalStringify(state);
        if (canonical === null) return null;
        const bytes = new TextEncoder().encode(canonical);
        return {
          byteLength: bytes.byteLength,
          stateDigest: `fnv1a2_state_v1_${bytes.byteLength}_${this._fnv1aDualBytes(bytes)}`
        };
      },

      computeBackupContentDigest(lsRaw, idbState) {
        const enc = new TextEncoder();
        const hasLs = typeof lsRaw === 'string';
        const idbCan = (idbState !== null && idbState !== undefined) ? this.canonicalStringify(idbState) : null;
        if (idbState !== null && idbState !== undefined && idbCan === null) return null;
        const hasIdb = idbCan !== null;
        const mode = (hasLs && hasIdb) ? 'BOTH' : hasLs ? 'LS_ONLY' : hasIdb ? 'IDB_ONLY' : 'EMPTY';
        const lsBytes = hasLs ? enc.encode(lsRaw) : new Uint8Array(0);
        const idbBytes = hasIdb ? enc.encode(idbCan) : new Uint8Array(0);
        const header = enc.encode(`V1:${mode}:${lsBytes.byteLength}:`);
        const sep = enc.encode(`|${idbBytes.byteLength}:`);
        const frame = new Uint8Array(header.byteLength + lsBytes.byteLength + sep.byteLength + idbBytes.byteLength);
        let off = 0;
        frame.set(header, off); off += header.byteLength;
        frame.set(lsBytes, off); off += lsBytes.byteLength;
        frame.set(sep, off); off += sep.byteLength;
        frame.set(idbBytes, off);
        return {
          mode,
          lsByteLength: lsBytes.byteLength,
          idbByteLength: idbBytes.byteLength,
          contentDigest: `fnv1a2_v1_${mode}_${lsBytes.byteLength}_${idbBytes.byteLength}_${this._fnv1aDualBytes(frame)}`
        };
      },

      generateRevEpochId() {
        if (typeof crypto === 'undefined' || !crypto || typeof crypto.getRandomValues !== 'function') {
          return null;
        }
        try {
          const buf = new Uint8Array(16);
          crypto.getRandomValues(buf);
          let hex = '';
          for (let i = 0; i < buf.length; i++) hex += buf[i].toString(16).padStart(2, '0');
          return 're1_' + hex;
        } catch (e) {
          return null;
        }
      },

      isValidRevEpochId(id) {
        return typeof id === 'string' && /^re1_[0-9a-f]{32}$/.test(id);
      },

      isValidMetaStateRev(meta) {
        if (!this._isPlainObject(meta)) return false;
        if (!this.isValidRevEpochId(meta.revEpochId)) return false;
        if (!Number.isSafeInteger(meta.rev) || meta.rev < 1) return false;
        if (typeof meta.savedAt !== 'number' || !Number.isFinite(meta.savedAt) || meta.savedAt < 0) return false;
        if (typeof meta.stateDigest !== 'string' || !meta.stateDigest.startsWith('fnv1a2_state_v1_')) return false;
        return true;
      },

      validateV4StateStrict(candidate) {
        if (!this._isPlainObject(candidate)) return { valid: false, reason: 'not_plain_object' };
        const rootKeys = Object.keys(candidate);
        for (let i = 0; i < rootKeys.length; i++) {
          if (this._isForbiddenKey(rootKeys[i])) return { valid: false, reason: 'forbidden_root_key' };
        }
        if (candidate.schemaVersion !== this.SCHEMA_VERSION) {
          return { valid: false, reason: 'schema_version_mismatch' };
        }
        if (this.canonicalStringify(candidate) === null) {
          return { valid: false, reason: 'non_json_compatible_value' };
        }
        const arrayFields = [
          'completed', 'bookmarks', 'reflections', 'journal', 'critiques',
          'heritageWorks', 'customLabCases', 'premortems', 'customRecallCards',
          'contentPacks', 'competencyEvidence'
        ];
        for (const f of arrayFields) {
          if (Object.prototype.hasOwnProperty.call(candidate, f) && !Array.isArray(candidate[f])) {
            return { valid: false, reason: `field_not_array:${f}` };
          }
        }
        const mapFields = [
          'lessonInputs', 'labAudits', 'recallState', 'reviewLog', 'aiSessions',
          'onboarding', 'heritageDraft', 'challengeProgress', 'calibrationAnswers', 'lessonRubrics'
        ];
        for (const f of mapFields) {
          if (Object.prototype.hasOwnProperty.call(candidate, f) && !this._isPlainObject(candidate[f])) {
            return { valid: false, reason: `field_not_object:${f}` };
          }
        }
        return { valid: true };
      },

      classifyAndValidateState(candidate) {
        if (!this._isPlainObject(candidate)) return { status: 'corrupt', reason: 'not_plain_object' };
        const rootKeys = Object.keys(candidate);
        for (let i = 0; i < rootKeys.length; i++) {
          if (this._isForbiddenKey(rootKeys[i])) return { status: 'corrupt', reason: 'forbidden_root_key' };
        }
        const v = candidate.schemaVersion;
        if (typeof v === 'number' && Number.isFinite(v) && v > this.SCHEMA_VERSION) {
          return { status: 'future', futureVersion: v };
        }
        if (v === undefined || (typeof v === 'number' && Number.isSafeInteger(v) && v >= 0 && v < this.SCHEMA_VERSION)) {
          let clone;
          try {
            clone = JSON.parse(JSON.stringify(candidate));
          } catch (e) {
            return { status: 'corrupt', reason: 'clone_failed' };
          }
          const migrated = this.migrate(clone);
          const check = this.validateV4StateStrict(migrated);
          if (!check.valid) return { status: 'corrupt', reason: check.reason };
          return { status: 'valid', state: migrated, migratedFrom: v === undefined ? 0 : v };
        }
        if (v === this.SCHEMA_VERSION) {
          const check = this.validateV4StateStrict(candidate);
          if (!check.valid) return { status: 'corrupt', reason: check.reason };
          return { status: 'valid', state: candidate };
        }
        return { status: 'corrupt', reason: 'invalid_schema_version' };
      },

      /* -------------------------------------------------------------------
         P1-01.2: IDB Lifecycle, Epochs, db.onversionchange, Web Locks
         ------------------------------------------------------------------- */
      _withStorageLock(fn) {
        if (typeof navigator !== 'undefined' && navigator && navigator.locks && typeof navigator.locks.request === 'function') {
          return navigator.locks.request('logos_v4_storage_lock', fn);
        }
        return Promise.resolve().then(fn);
      },

      _idbReadPairSync(store, key1, key2, onDone, onError) {
        try {
          const r = { k1: undefined, v1: undefined, k2: undefined, v2: undefined, count: 0, failed: false };
          const check = () => {
            if (r.failed) return;
            r.count++;
            if (r.count === 4) {
              onDone(
                r.k1 === undefined ? { exists: false, value: null } : { exists: true, value: r.v1 },
                r.k2 === undefined ? { exists: false, value: null } : { exists: true, value: r.v2 }
              );
            }
          };
          const fail = (err) => {
            if (r.failed) return;
            r.failed = true;
            onError(err || new Error('IDB read failed'));
          };
          const k1Req = store.getKey(key1);
          const v1Req = store.get(key1);
          const k2Req = store.getKey(key2);
          const v2Req = store.get(key2);
          k1Req.onsuccess = () => { r.k1 = k1Req.result; check(); };
          k1Req.onerror = () => fail(k1Req.error);
          v1Req.onsuccess = () => { r.v1 = v1Req.result; check(); };
          v1Req.onerror = () => fail(v1Req.error);
          k2Req.onsuccess = () => { r.k2 = k2Req.result; check(); };
          k2Req.onerror = () => fail(k2Req.error);
          v2Req.onsuccess = () => { r.v2 = v2Req.result; check(); };
          v2Req.onerror = () => fail(v2Req.error);
        } catch (e) {
          onError(e);
        }
      },

      _idbReadEntry(store, key) {
        return new Promise((resolve, reject) => {
          try {
            const kReq = store.getKey(key);
            const vReq = store.get(key);
            let hasKey = false, gotKey = false, val = undefined, gotVal = false;
            const done = () => {
              if (!gotKey || !gotVal) return;
              if (!hasKey) resolve({ exists: false, value: null });
              else resolve({ exists: true, value: val });
            };
            kReq.onsuccess = () => { hasKey = kReq.result !== undefined; gotKey = true; done(); };
            kReq.onerror = () => reject(kReq.error || new Error('IDB getKey failed'));
            vReq.onsuccess = () => { val = vReq.result; gotVal = true; done(); };
            vReq.onerror = () => reject(vReq.error || new Error('IDB get failed'));
          } catch (e) {
            reject(e);
          }
        });
      },

      openIDB() {
        if (typeof indexedDB === 'undefined') {
          this._idbStatus = 'absent';
          return Promise.resolve(null);
        }
        if (this._idbConn) return Promise.resolve(this._idbConn);
        if (this._idbOpenPromise) return this._idbOpenPromise;
        this._openEpoch = (this._openEpoch || 0) + 1;
        const myEpoch = this._openEpoch;
        this._idbOpenPromise = new Promise((resolve) => {
          try {
            const req = indexedDB.open(this.IDB_NAME, 1);
            req.onupgradeneeded = () => {
              const db = req.result;
              if (!db.objectStoreNames.contains(this.IDB_STORE)) db.createObjectStore(this.IDB_STORE);
            };
            req.onsuccess = () => {
              const db = req.result;
              if (this._openEpoch !== myEpoch) {
                try { db.close(); } catch (e) {}
                this._idbOpenPromise = null;
                resolve(null);
                return;
              }
              db.onversionchange = () => {
                this._openEpoch = (this._openEpoch || 0) + 1;
                this._stateEpoch = (this._stateEpoch || 0) + 1;
                if (this._activeTxs) {
                  for (const tx of Array.from(this._activeTxs)) {
                    try { tx.abort(); } catch (e) {}
                  }
                  this._activeTxs.clear();
                }
                try { db.close(); } catch (e) {}
                if (this._idbConn === db) this._idbConn = null;
                this._idbStatus = 'db_version_changed';
                this.setReadOnly('db_version_changed');
              };
              db.onclose = () => {
                if (this._idbConn === db) this._idbConn = null;
              };
              this._idbConn = db;
              this._idbStatus = 'ready';
              this._idbOpenPromise = null;
              resolve(db);
            };
            req.onerror = () => {
              this._idbOpenPromise = null;
              const errName = req.error && req.error.name ? req.error.name : '';
              if (errName === 'VersionError') {
                this._idbStatus = 'db_version_newer';
                this.setReadOnly('db_version_newer');
              } else {
                this._idbStatus = 'open_error';
                this.setReadOnly('open_error');
              }
              resolve(null);
            };
            req.onblocked = () => {
              this._idbOpenPromise = null;
              this._idbStatus = 'open_blocked';
              this.setReadOnly('open_blocked');
              resolve(null);
            };
          } catch (e) {
            this._idbOpenPromise = null;
            this._idbStatus = 'open_error';
            this.setReadOnly('open_error');
            resolve(null);
          }
        });
        return this._idbOpenPromise;
      },

      closeIDB() {
        if (this._idbConn) {
          try { this._idbConn.close(); } catch (e) {}
          this._idbConn = null;
        }
        this._idbOpenPromise = null;
      },

      async idbPut(key, val) {
        const db = await this.openIDB();
        if (!db) return false;
        return new Promise((resolve) => {
          try {
            const tx = db.transaction(this.IDB_STORE, 'readwrite');
            tx.objectStore(this.IDB_STORE).put(val, key);
            tx.oncomplete = () => resolve(true);
            tx.onerror = () => resolve(false);
            tx.onabort = () => resolve(false);
          } catch (e) {
            this.closeIDB();
            resolve(false);
          }
        });
      },

      async idbGet(key) {
        const db = await this.openIDB();
        if (!db) return null;
        return new Promise((resolve) => {
          try {
            const tx = db.transaction(this.IDB_STORE, 'readonly');
            const getReq = tx.objectStore(this.IDB_STORE).get(key);
            getReq.onsuccess = () => resolve(getReq.result ?? null);
            getReq.onerror = () => resolve(null);
          } catch (e) {
            this.closeIDB();
            resolve(null);
          }
        });
      },

      queueIdbSave(snapshot) {
        this._idbPendingState = snapshot;
        if (this._idbWriting) return this._idbQueuePromise || Promise.resolve(true);
        this._idbWriting = true;
        const drain = async () => {
          let ok = true;
          try {
            while (this._idbPendingState !== null) {
              const next = this._idbPendingState;
              this._idbPendingState = null;
              ok = await this.idbPut('state', next);
            }
          } finally {
            this._idbWriting = false;
            this._idbQueuePromise = null;
          }
          return ok;
        };
        this._idbQueuePromise = drain();
        return this._idbQueuePromise;
      },

      clearIDB() {
        this._idbPendingState = null;
        this.closeIDB();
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

      /* -------------------------------------------------------------------
         P1-01.3: Unified commitState (normal, hard_reset, authorized_metadata_recovery)
         ------------------------------------------------------------------- */
      async commitState(nextState, opts) {
        const mode = (opts && opts.mode) || 'normal';
        if (mode !== 'authorized_metadata_recovery' && this.isReadOnly()) {
          return { ok: false, blocked: true, reason: this._readOnlyReason };
        }
        if (mode === 'authorized_metadata_recovery') {
          const cls = this.classifyAndValidateState(nextState);
          if (cls.status !== 'valid') {
            return { ok: false, reason: 'invalid_recovery_state' };
          }
          nextState = cls.state;
        }
        if (typeof indexedDB === 'undefined') {
          // D-3 Variant B: absent IDB -> LS-only
          try {
            if (mode === 'hard_reset') {
              localStorage.removeItem(this.KEY);
            } else {
              const ser = (opts && opts.serialized) || JSON.stringify(nextState);
              localStorage.setItem(this.KEY, ser);
            }
            this._emit('store:saved', { savedAt: (nextState && nextState._savedAt) || Date.now() });
            return { ok: true, idbAbsent: true };
          } catch (e) {
            this._emit('store:save-incomplete', { reason: 'ls_write_failed', error: e.message });
            return { ok: false, reason: 'ls_write_failed' };
          }
        }

        return this._withStorageLock(async () => {
          const db = await this.openIDB();
          if (!db) {
            return { ok: false, blocked: true, reason: this._readOnlyReason || 'idb_unavailable' };
          }
          let stateDigestObj = null;
          let serialized = (opts && opts.serialized) || '';
          if (mode !== 'hard_reset') {
            stateDigestObj = this.computeStateDigest(nextState);
            if (!stateDigestObj) return { ok: false, reason: 'unverifiable_state' };
            if (!serialized) {
              try { serialized = JSON.stringify(nextState); } catch (e) { return { ok: false, reason: 'serialize_failed' }; }
            }
          }

          if (!this._activeTxs) this._activeTxs = new Set();
          const txResult = await new Promise((resolve) => {
            let tx;
            let outcome = null;
            try {
              tx = db.transaction([this.IDB_STORE], 'readwrite');
            } catch (e) {
              this.closeIDB();
              resolve({ ok: false, reason: 'tx_open_failed' });
              return;
            }
            this._activeTxs.add(tx);
            const store = tx.objectStore(this.IDB_STORE);
            tx.oncomplete = () => {
              this._activeTxs.delete(tx);
              resolve(outcome || { ok: true });
            };
            tx.onabort = () => {
              this._activeTxs.delete(tx);
              resolve(outcome || { ok: false, reason: 'tx_aborted' });
            };
            tx.onerror = () => {
              this._activeTxs.delete(tx);
              resolve(outcome || { ok: false, reason: 'tx_error' });
            };

            const abortWith = (res, roReason) => {
              outcome = res;
              if (roReason) this.setReadOnly(roReason);
              try { tx.abort(); } catch (e) {}
            };

            this._idbReadPairSync(store, 'meta:state_rev', 'state', (metaEntry, stateEntry) => {
              if (mode === 'authorized_metadata_recovery') {
                const newEpoch = this.generateRevEpochId();
                if (!newEpoch) return abortWith({ ok: false, reason: 'entropy_unavailable' }, 'entropy_unavailable');
                const nextMeta = {
                  revEpochId: newEpoch,
                  rev: 1,
                  savedAt: Number(nextState._savedAt || Date.now()),
                  stateDigest: stateDigestObj.stateDigest
                };
                store.put(nextState, 'state');
                store.put(nextMeta, 'meta:state_rev');
                outcome = { ok: true, meta: nextMeta };
                return;
              }

              if (stateEntry.exists && this.isFutureSchemaObject(stateEntry.value)) {
                return abortWith({ ok: false, reason: 'app_schema_future' }, 'app_schema_future');
              }

              if (mode === 'hard_reset') {
                if (opts && opts.expectedStateSnapshot !== undefined) {
                  const curVal = stateEntry.exists ? stateEntry.value : null;
                  const eq = this.isEqualIdbRecord(curVal, opts.expectedStateSnapshot);
                  if (eq !== 'equal') {
                    return abortWith({ ok: false, reason: 'snapshot_mismatch' });
                  }
                }
                let nextMeta;
                if (metaEntry.exists) {
                  if (!this.isValidMetaStateRev(metaEntry.value)) {
                    return abortWith({ ok: false, reason: 'corrupt_metadata' }, 'corrupt_metadata');
                  }
                  if (metaEntry.value.rev >= Number.MAX_SAFE_INTEGER) {
                    return abortWith({ ok: false, reason: 'revision_exhausted' }, 'revision_exhausted');
                  }
                  if (this._knownMeta && (metaEntry.value.revEpochId !== this._knownMeta.revEpochId || metaEntry.value.rev !== this._knownMeta.rev)) {
                    return abortWith({ ok: false, reason: 'stale_tab' }, 'stale_tab');
                  }
                  nextMeta = {
                    revEpochId: metaEntry.value.revEpochId,
                    rev: metaEntry.value.rev + 1,
                    savedAt: Date.now(),
                    stateDigest: 'fnv1a2_state_v1_0_811c9dc59e3779b1',
                    deleted: true
                  };
                } else {
                  const newEpoch = this.generateRevEpochId();
                  if (!newEpoch) return abortWith({ ok: false, reason: 'entropy_unavailable' }, 'entropy_unavailable');
                  nextMeta = {
                    revEpochId: newEpoch,
                    rev: 1,
                    savedAt: Date.now(),
                    stateDigest: 'fnv1a2_state_v1_0_811c9dc59e3779b1',
                    deleted: true
                  };
                }
                store.delete('state');
                store.put(nextMeta, 'meta:state_rev');
                outcome = { ok: true, meta: nextMeta };
                return;
              }

              // mode === 'normal'
              let nextMeta;
              if (metaEntry.exists) {
                if (!this.isValidMetaStateRev(metaEntry.value)) {
                  return abortWith({ ok: false, reason: 'corrupt_metadata' }, 'corrupt_metadata');
                }
                if (metaEntry.value.rev >= Number.MAX_SAFE_INTEGER) {
                  return abortWith({ ok: false, reason: 'revision_exhausted' }, 'revision_exhausted');
                }
                if (this._knownMeta) {
                  if (metaEntry.value.revEpochId !== this._knownMeta.revEpochId || metaEntry.value.rev !== this._knownMeta.rev) {
                    return abortWith({ ok: false, reason: 'stale_tab' }, 'stale_tab');
                  }
                } else if (stateEntry.exists) {
                  return abortWith({ ok: false, reason: 'stale_tab' }, 'stale_tab');
                }
                nextMeta = {
                  revEpochId: metaEntry.value.revEpochId,
                  rev: metaEntry.value.rev + 1,
                  savedAt: Number(nextState._savedAt || 0),
                  stateDigest: stateDigestObj.stateDigest
                };
              } else {
                const newEpoch = this.generateRevEpochId();
                if (!newEpoch) return abortWith({ ok: false, reason: 'entropy_unavailable' }, 'entropy_unavailable');
                nextMeta = {
                  revEpochId: newEpoch,
                  rev: 1,
                  savedAt: Number(nextState._savedAt || 0),
                  stateDigest: stateDigestObj.stateDigest
                };
              }
              store.put(nextState, 'state');
              store.put(nextMeta, 'meta:state_rev');
              outcome = { ok: true, meta: nextMeta };
            }, () => {
              abortWith({ ok: false, reason: 'tx_read_error' });
            });
          });

          if (!txResult || !txResult.ok) return txResult || { ok: false, reason: 'unknown' };

          // IDB commit succeeded!
          this._knownMeta = txResult.meta;
          if (mode === 'authorized_metadata_recovery') {
            this._readOnlyReason = null;
            this._futureVersion = null;
          }
          // Mirror to localStorage AFTER IDB commit (C4)
          try {
            if (mode === 'hard_reset') {
              localStorage.removeItem(this.KEY);
            } else {
              localStorage.setItem(this.KEY, serialized);
            }
          } catch (e) {
            this._emit('store:save-incomplete', { savedAt: txResult.meta.savedAt, reason: 'ls_mirror_failed' });
            this._emit('store:notify', { msg: 'localStorage đầy — dữ liệu đã lưu an toàn vào IndexedDB. Hãy xuất sao lưu JSON.' });
            return { ok: true, incomplete: true, meta: txResult.meta };
          }
          this._emit('store:saved', { savedAt: txResult.meta.savedAt, rev: txResult.meta.rev });
          return { ok: true, meta: txResult.meta };
        });
      },

      /* -------------------------------------------------------------------
         P1-01.4: 2-Slot Conflict Backup (C3) & Raw LS Backup (D-7 / C6)
         ------------------------------------------------------------------- */
      async backupRawLsKey(backupKey, rawStr) {
        if (typeof rawStr !== 'string') return { ok: false, reason: 'invalid_raw' };
        const rev = this.computeRawDigest(rawStr);
        const payload = { raw: rawStr, sourceRevision: rev, savedAt: Date.now() };
        const wrote = await this.idbPut(backupKey, payload);
        if (!wrote) return { ok: false, reason: 'idb_write_failed' };
        const readBack = await this.idbGet(backupKey);
        if (!readBack || readBack.raw !== rawStr || !readBack.sourceRevision || readBack.sourceRevision.rawDigest !== rev.rawDigest) {
          return { ok: false, reason: 'readback_mismatch' };
        }
        return { ok: true, sourceRevision: rev };
      },

      async writeConflictBackup(lsRaw, idbState) {
        return this._withStorageLock(async () => {
          const db = await this.openIDB();
          if (!db) return { ok: false, reason: 'idb_unavailable' };
          const backupId = this.generateRevEpochId();
          if (!backupId) return { ok: false, reason: 'entropy_unavailable' };
          const content = this.computeBackupContentDigest(lsRaw, idbState);
          if (!content) return { ok: false, reason: 'unverifiable_backup_content' };
          const prevPtr = await this.idbGet('backup:conflict_active');
          const prevSlot = (prevPtr && prevPtr.slot === 'a') ? 'a' : (prevPtr && prevPtr.slot === 'b') ? 'b' : null;
          const prevGen = (prevPtr && Number.isSafeInteger(prevPtr.generation) && prevPtr.generation >= 0) ? prevPtr.generation : 0;
          const targetSlot = prevSlot === 'a' ? 'b' : 'a';
          const slotKey = targetSlot === 'a' ? 'backup:conflict_a' : 'backup:conflict_b';

          const record = {
            backupId,
            slot: targetSlot,
            generation: prevGen + 1,
            savedAt: Date.now(),
            contentDigest: content.contentDigest,
            lsRaw: typeof lsRaw === 'string' ? lsRaw : null,
            lsRevision: typeof lsRaw === 'string' ? this.computeRawDigest(lsRaw) : null,
            idbState: idbState !== undefined ? idbState : null
          };

          // Tx1: write target slot
          const wrote = await this.idbPut(slotKey, record);
          if (!wrote) return { ok: false, reason: 'slot_write_failed' };
          // Tx2: read-back verify backupId + isEqualIdbRecord
          const verified = await this.idbGet(slotKey);
          if (!verified || verified.backupId !== backupId || this.isEqualIdbRecord(verified, record) !== 'equal') {
            return { ok: false, reason: 'slot_verify_failed' };
          }
          // Tx3: flip active pointer
          const nextPtr = {
            slot: targetSlot,
            backupId,
            generation: record.generation,
            contentDigest: content.contentDigest,
            status: 'active',
            updatedAt: Date.now()
          };
          const ptrOk = await this.idbPut('backup:conflict_active', nextPtr);
          if (!ptrOk) return { ok: false, reason: 'pointer_write_failed' };
          return { ok: true, slot: targetSlot, backupId, generation: record.generation, contentDigest: content.contentDigest };
        });
      },

      async markConflictResolved(backupId) {
        return this._withStorageLock(async () => {
          const ptr = await this.idbGet('backup:conflict_active');
          if (!ptr || ptr.backupId !== backupId) return { ok: false, reason: 'pointer_mismatch' };
          const updated = Object.assign({}, ptr, { status: 'resolved_manual_restore', resolvedAt: Date.now() });
          const ok = await this.idbPut('backup:conflict_active', updated);
          return ok ? { ok: true, pointer: updated } : { ok: false, reason: 'pointer_update_failed' };
        });
      },

      /* -------------------------------------------------------------------
         Future Schema & Read-Only Guards + Boot Reconciliation (AUD-01/C6/D-7)
         ------------------------------------------------------------------- */
      isFutureSchemaObject(obj) {
        if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
        const v = obj.schemaVersion;
        return typeof v === 'number' && Number.isFinite(v) && v > this.SCHEMA_VERSION;
      },

      isReadOnly() {
        return !!this._readOnlyReason;
      },

      setReadOnly(reason, meta) {
        this._readOnlyReason = reason || 'read_only';
        if (meta && typeof meta === 'object') {
          if (meta.futureVersion !== undefined) this._futureVersion = meta.futureVersion;
        }
        this._emit('store:readonly', { reason: this._readOnlyReason, futureVersion: this._futureVersion || null });
      },

      hasFutureSchemaInLocalStorage() {
        try {
          const raw = localStorage.getItem(this.KEY);
          if (!raw) return false;
          const parsed = JSON.parse(raw);
          return this.isFutureSchemaObject(parsed);
        } catch (e) {
          return false;
        }
      },

      async hydrateFromIDB() {
        // Backwards-compatible fallback for Node tests without indexedDB that mock STORE.idbGet
        if (typeof indexedDB === 'undefined') {
          const saved = await this.idbGet('state');
          if (this.isFutureSchemaObject(saved)) {
            this.setReadOnly('app_schema_future', { futureVersion: saved.schemaVersion });
            this._emit('store:notify', { msg: `Phát hiện dữ liệu schema v${saved.schemaVersion} mới hơn phiên bản hiện tại (v${this.SCHEMA_VERSION}). Chuyển sang chế độ chỉ đọc để bảo toàn dữ liệu.` });
            return false;
          }
          if (this.isReadOnly()) return false;
          if (saved && typeof saved === 'object') {
            const rawLocal = (() => { try { return localStorage.getItem(this.KEY); } catch (e) { return null; } })();
            const idbTs = Number(saved._savedAt || 0);
            const localTs = Number((this.state && this.state._savedAt) || 0);
            if (!rawLocal || idbTs > localTs) {
              this.state = this.normalize(saved, { source: 'persisted' });
              this.applyContentPacks();
              try { localStorage.setItem(this.KEY, JSON.stringify(this.state)); } catch (e) {}
              return true;
            }
          }
          return false;
        }

        const db = await this.openIDB();
        if (!db) return false;

        // D-7 / I7: Backup corrupted LS raw and verify read-back BEFORE releasing boot gate or touching LS
        if (typeof this._pendingCorruptLsRaw === 'string') {
          const bakCorrupt = await this.backupRawLsKey('backup:ls_corrupt', this._pendingCorruptLsRaw);
          if (!bakCorrupt || !bakCorrupt.ok) {
            this.setReadOnly('backup_failed');
            return false;
          }
          this._pendingCorruptLsRaw = null;
          this._bootGatePending = false;
        }

        const { metaEntry, stateEntry } = await new Promise((resolve) => {
          try {
            const tx = db.transaction([this.IDB_STORE], 'readonly');
            const store = tx.objectStore(this.IDB_STORE);
            this._idbReadPairSync(store, 'meta:state_rev', 'state',
              (m, s) => resolve({ metaEntry: m, stateEntry: s }),
              () => resolve({ metaEntry: { exists: false, value: null }, stateEntry: { exists: false, value: null } })
            );
          } catch (e) {
            resolve({ metaEntry: { exists: false, value: null }, stateEntry: { exists: false, value: null } });
          }
        });

        // Future schema check in IDB
        if (stateEntry.exists && this.isFutureSchemaObject(stateEntry.value)) {
          this.setReadOnly('app_schema_future', { futureVersion: stateEntry.value.schemaVersion });
          this._emit('store:notify', { msg: `Phát hiện dữ liệu schema v${stateEntry.value.schemaVersion} mới hơn phiên bản hiện tại (v${this.SCHEMA_VERSION}). Chuyển sang chế độ chỉ đọc để bảo toàn dữ liệu.` });
          return false;
        }

        // Metadata & AUD-01 content integrity check (catches same-_savedAt legacy writer overwrite!)
        if (metaEntry.exists) {
          if (!this.isValidMetaStateRev(metaEntry.value)) {
            this.setReadOnly('corrupt_metadata');
            return false;
          }
          if (stateEntry.exists) {
            const digestObj = this.computeStateDigest(stateEntry.value);
            const savedAtMatch = metaEntry.value.savedAt === Number(stateEntry.value._savedAt || 0);
            const digestMatch = !!(digestObj && digestObj.stateDigest === metaEntry.value.stateDigest);
            if (!savedAtMatch || !digestMatch) {
              this.setReadOnly('confirmed_out_of_protocol_state');
              return false;
            }
          }
          this._knownMeta = metaEntry.value;
        }

        if (this.isReadOnly()) return false;

        if (stateEntry.exists && stateEntry.value && typeof stateEntry.value === 'object') {
          const cls = this.classifyAndValidateState(stateEntry.value);
          if (cls.status === 'future') {
            this.setReadOnly('app_schema_future', { futureVersion: cls.futureVersion });
            return false;
          }
          if (cls.status !== 'valid') {
            this.setReadOnly('corrupt_idb_state');
            return false;
          }
          const saved = cls.state;
          const rawLocal = (() => { try { return localStorage.getItem(this.KEY); } catch (e) { return null; } })();
          let parsedLocal = null;
          let localValid = false;
          if (rawLocal) {
            try {
              const p = JSON.parse(rawLocal);
              const lCls = this.classifyAndValidateState(p);
              if (lCls.status === 'valid') {
                parsedLocal = lCls.state;
                localValid = true;
              }
            } catch (e) {}
          }
          const idbTsRaw = saved._savedAt;
          const localTsRaw = parsedLocal ? parsedLocal._savedAt : (this.state && this.state._savedAt);
          const idbTsValid = typeof idbTsRaw === 'number' && Number.isFinite(idbTsRaw) && idbTsRaw > 0;
          const localTsValid = typeof localTsRaw === 'number' && Number.isFinite(localTsRaw) && localTsRaw > 0;
          const idbTs = idbTsValid ? idbTsRaw : 0;
          const localTs = localTsValid ? localTsRaw : 0;

          // D-1 / C3: When both IDB and LS have valid states with equal or invalid _savedAt, check full content equality
          if (localValid && ((!idbTsValid || !localTsValid) || idbTs === localTs)) {
            const eq = this.isEqualIdbRecord(saved, parsedLocal);
            if (eq !== 'equal') {
              await this.writeConflictBackup(rawLocal, saved);
              this.setReadOnly('ambiguous');
              this._emit('store:notify', { msg: 'Phát hiện xung đột dữ liệu giữa localStorage và IndexedDB (cùng thời điểm lưu hoặc thiếu dấu thời gian). Đã sao lưu 2 khe và chuyển sang chế độ chỉ đọc.' });
              return false;
            }
          }

          if (!rawLocal || !localValid || idbTs > localTs) {
            // C6 / I7: Backup valid older LS raw and verify read-back BEFORE hydrate overwrites LS
            if (rawLocal && localValid) {
              const bakPre = await this.backupRawLsKey('backup:ls_pre_hydrate', rawLocal);
              if (!bakPre || !bakPre.ok) {
                this.setReadOnly('backup_failed');
                return false;
              }
            }
            this.state = this.normalize(saved, { source: 'persisted' });
            this.applyContentPacks();
            try { localStorage.setItem(this.KEY, JSON.stringify(this.state)); } catch (e) {}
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
        this._emit('store:before-export');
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
        if (typeof rawText === 'string' && new TextEncoder().encode(rawText).byteLength > this.MAX_IMPORT_BYTES) {
          throw new Error('Tệp sao lưu vượt quá giới hạn 5 MB.');
        }
        const env = typeof rawText === 'string' ? JSON.parse(rawText) : rawText;
        if (!env || !env.logosEncrypted || !env.salt || !env.iv || !env.ciphertext) {
          throw new Error('Tệp sao lưu mã hóa không đúng định dạng.');
        }
        const c = this.getCrypto();
        if (!c) throw new Error('Trình duyệt không hỗ trợ Web Crypto API.');
        let salt, iv, cipher;
        try {
          salt = this.fromBase64(String(env.salt));
          iv = this.fromBase64(String(env.iv));
          cipher = this.fromBase64(String(env.ciphertext));
        } catch (e) {
          throw new Error('Tệp sao lưu mã hóa bị hỏng dữ liệu (Base64 không hợp lệ).');
        }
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
        if (this.isReadOnly()) {
          throw new Error('Ứng dụng đang ở chế độ chỉ đọc để bảo toàn dữ liệu hiện có; không thể nhập đè bản sao lưu.');
        }
        const cls = this.classifyAndValidateState(parsed);
        if (cls.status === 'future') {
          const msg = `Từ chối nhập tệp sao lưu: schema v${cls.futureVersion} mới hơn phiên bản hiện tại (v${this.SCHEMA_VERSION}). Hãy cập nhật LOGOS trước khi khôi phục.`;
          this._emit('store:notify', { msg });
          const err = new Error(msg);
          err.code = 'FUTURE_SCHEMA';
          throw err;
        }
        if (cls.status !== 'valid') {
          const msg = `Từ chối nhập tệp sao lưu: cấu trúc dữ liệu không hợp lệ (${cls.reason || 'corrupt'}).`;
          this._emit('store:notify', { msg });
          const err = new Error(msg);
          err.code = 'CORRUPT_SCHEMA';
          throw err;
        }
        this.state = this.normalize(cls.state, { source: 'import' });
        this.applyContentPacks();
        this.save();
        return this.state;
      },

      load() {
        this.captureBaseData();
        this._readOnlyReason = null;
        this._futureVersion = null;
        this._knownMeta = null;
        this._pendingCorruptLsRaw = null;
        this._bootGatePending = false;
        try {
          const raw = localStorage.getItem(this.KEY);
          if (!raw) { this.state = this.defaults(); this.applyContentPacks(); return; }
          let parsed;
          try {
            parsed = JSON.parse(raw);
          } catch (parseErr) {
            this._pendingCorruptLsRaw = raw;
            this._bootGatePending = true;
            this.state = this.defaults();
            this.applyContentPacks();
            return;
          }
          const cls = this.classifyAndValidateState(parsed);
          if (cls.status === 'future') {
            this.setReadOnly('app_schema_future', { futureVersion: cls.futureVersion });
            this.state = this.defaults();
            this.applyContentPacks();
            this._emit('store:notify', { msg: `Phát hiện dữ liệu schema v${cls.futureVersion} mới hơn phiên bản hiện tại (v${this.SCHEMA_VERSION}). Chuyển sang chế độ chỉ đọc để bảo toàn dữ liệu.` });
            return;
          }
          if (cls.status !== 'valid') {
            this._pendingCorruptLsRaw = raw;
            this.setReadOnly('corrupt_ls_state');
            this.state = this.defaults();
            this.applyContentPacks();
            this._emit('store:notify', { msg: `Phát hiện dữ liệu localStorage không hợp lệ (${cls.reason || 'corrupt'}). Chuyển sang chế độ chỉ đọc để bảo toàn.` });
            return;
          }
          this.state = this.normalize(cls.state, { source: 'persisted' });
        } catch (e) {
          this.state = this.defaults();
        }
        this.applyContentPacks();
      },

      save(opts) {
        if (this._bootGatePending) {
          return { ok: false, blocked: true, reason: 'boot_gate_pending' };
        }
        if (this.isReadOnly()) {
          return { ok: false, blocked: true, reason: this._readOnlyReason };
        }
        const isLight = !!(opts && opts.light);
        if (this.state && typeof this.state === 'object') {
          if (!isLight) this.syncCompetencyEvidence(this.state);
          this.state._savedAt = Date.now();
        }
        let serialized = '';
        try {
          serialized = JSON.stringify(this.state);
        } catch (e) {
          return { ok: false, reason: 'serialize_failed' };
        }
        let snapshot = this.state;
        try { snapshot = JSON.parse(serialized); } catch (e) {}

        if (typeof indexedDB === 'undefined') {
          let lsOk = true;
          try {
            localStorage.setItem(this.KEY, serialized);
          } catch (e) {
            lsOk = false;
            this._emit('store:save-incomplete', { savedAt: this.state?._savedAt || 0, reason: 'ls_write_failed' });
            this._emit('store:notify', { msg: 'localStorage đầy — không thể lưu cục bộ. Hãy xuất sao lưu JSON.' });
          }
          this.queueIdbSave(snapshot);
          if (lsOk) this._emit('store:saved', { savedAt: this.state?._savedAt || 0 });
        } else {
          // Queue through unified CAS commitState (IDB primary -> LS mirror, C4 events)
          this._commitChain = (this._commitChain || Promise.resolve()).then(() =>
            this.commitState(snapshot, { mode: 'normal', serialized })
          );
        }

        if (!isLight && typeof BUS !== 'undefined' && BUS && typeof BUS.listenerCount === 'function' && BUS.listenerCount('assessment:updated') > 0) {
          const summary = this.evaluateCompetencies(this.state);
          this._emit('assessment:updated', {
            assessedCount: summary.assessedCount,
            demonstratedCount: summary.demonstratedCount,
            totalEvidences: summary.totalEvidences
          });
        }
        return { ok: true };
      },

      reset() {
        if (this.isReadOnly()) {
          this._emit('store:notify', { msg: 'Ứng dụng đang ở chế độ chỉ đọc để bảo toàn dữ liệu; không thể đặt lại.' });
          return { ok: false, blocked: true, reason: this._readOnlyReason };
        }
        this.state = this.defaults();
        this.applyContentPacks();
        this.save();
      }
});
