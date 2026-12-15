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
        if (candidate.logosRecoveryBundle === true || Object.prototype.hasOwnProperty.call(candidate, 'logosRecoveryBundle')) {
          return { status: 'corrupt', reason: 'recovery_bundle_not_backup' };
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
              this.clearAllLessonDrafts();
              this._syncConfirmedLessonSnapshot(this.defaults());
            } else {
              const ser = (opts && opts.serialized) || JSON.stringify(nextState);
              localStorage.setItem(this.KEY, ser);
              this._syncConfirmedLessonSnapshot(nextState);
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

            const checkExistingMetaIntegrity = (metaVal, stEntry) => {
              if (!this.isValidMetaStateRev(metaVal)) {
                return { ok: false, reason: 'corrupt_metadata', roReason: 'corrupt_metadata' };
              }
              if (metaVal.rev >= Number.MAX_SAFE_INTEGER) {
                return { ok: false, reason: 'revision_exhausted', roReason: 'revision_exhausted' };
              }
              if (metaVal.deleted === true && stEntry.exists) {
                return { ok: false, reason: 'confirmed_out_of_protocol_state', roReason: 'confirmed_out_of_protocol_state', conflictIdbState: stEntry.value };
              }
              if (!metaVal.deleted && !stEntry.exists) {
                return { ok: false, reason: 'confirmed_out_of_protocol_state', roReason: 'confirmed_out_of_protocol_state', conflictIdbState: null };
              }
              if (stEntry.exists && !metaVal.deleted) {
                const curDigest = this.computeStateDigest(stEntry.value);
                const savedAtMatch = metaVal.savedAt === Number(stEntry.value._savedAt || 0);
                const digestMatch = !!(curDigest && curDigest.stateDigest === metaVal.stateDigest);
                if (!savedAtMatch || !digestMatch) {
                  return { ok: false, reason: 'confirmed_out_of_protocol_state', roReason: 'confirmed_out_of_protocol_state', conflictIdbState: stEntry.value };
                }
              }
              return { ok: true };
            };

            const checkNoMetaAdoption = (stEntry) => {
              if (this._knownMeta) {
                return { ok: false, reason: 'confirmed_out_of_protocol_state', roReason: 'confirmed_out_of_protocol_state', conflictIdbState: stEntry.exists ? stEntry.value : null };
              }
              if (stEntry.exists) {
                const curDigest = this.computeStateDigest(stEntry.value);
                const matchesObservedLegacy = !!(
                  this._knownLegacyState &&
                  curDigest &&
                  curDigest.stateDigest === this._knownLegacyState.stateDigest &&
                  Number(stEntry.value._savedAt || 0) === this._knownLegacyState.savedAt
                );
                if (!matchesObservedLegacy) {
                  return { ok: false, reason: 'confirmed_out_of_protocol_state', roReason: 'confirmed_out_of_protocol_state', conflictIdbState: stEntry.value };
                }
              }
              return { ok: true };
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
                  const integrity = checkExistingMetaIntegrity(metaEntry.value, stateEntry);
                  if (!integrity.ok) {
                    return abortWith({ ok: false, reason: integrity.reason, conflictIdbState: integrity.conflictIdbState }, integrity.roReason);
                  }
                  if (this._knownMeta && (metaEntry.value.revEpochId !== this._knownMeta.revEpochId || metaEntry.value.rev !== this._knownMeta.rev)) {
                    return abortWith({ ok: false, reason: 'stale_tab', conflictIdbState: stateEntry.exists ? stateEntry.value : null }, 'stale_tab');
                  }
                  nextMeta = {
                    revEpochId: metaEntry.value.revEpochId,
                    rev: metaEntry.value.rev + 1,
                    savedAt: Date.now(),
                    stateDigest: 'fnv1a2_state_v1_0_811c9dc59e3779b1',
                    deleted: true
                  };
                } else {
                  const noMetaCheck = checkNoMetaAdoption(stateEntry);
                  if (!noMetaCheck.ok) {
                    return abortWith({ ok: false, reason: noMetaCheck.reason, conflictIdbState: noMetaCheck.conflictIdbState }, noMetaCheck.roReason);
                  }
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
                const integrity = checkExistingMetaIntegrity(metaEntry.value, stateEntry);
                if (!integrity.ok) {
                  return abortWith({ ok: false, reason: integrity.reason, conflictIdbState: integrity.conflictIdbState }, integrity.roReason);
                }
                if (this._knownMeta) {
                  if (metaEntry.value.revEpochId !== this._knownMeta.revEpochId || metaEntry.value.rev !== this._knownMeta.rev) {
                    return abortWith({ ok: false, reason: 'stale_tab', conflictIdbState: stateEntry.exists ? stateEntry.value : null }, 'stale_tab');
                  }
                } else if (stateEntry.exists) {
                  return abortWith({ ok: false, reason: 'stale_tab', conflictIdbState: stateEntry.value }, 'stale_tab');
                }
                nextMeta = {
                  revEpochId: metaEntry.value.revEpochId,
                  rev: metaEntry.value.rev + 1,
                  savedAt: Number(nextState._savedAt || 0),
                  stateDigest: stateDigestObj.stateDigest
                };
              } else {
                const noMetaCheck = checkNoMetaAdoption(stateEntry);
                if (!noMetaCheck.ok) {
                  return abortWith({ ok: false, reason: noMetaCheck.reason, conflictIdbState: noMetaCheck.conflictIdbState }, noMetaCheck.roReason);
                }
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

          if (!txResult || !txResult.ok) {
            const failRes = txResult || { ok: false, reason: 'unknown' };
            if (failRes.reason === 'confirmed_out_of_protocol_state' || failRes.reason === 'stale_tab') {
              let conflictBackup = null;
              if (failRes.conflictIdbState !== undefined) {
                const rawForBackup = serialized || (() => { try { return localStorage.getItem(this.KEY); } catch (e) { return null; } })();
                try {
                  conflictBackup = await this._writeConflictBackupUnlocked(rawForBackup, failRes.conflictIdbState);
                } catch (e) {}
              }
              this._emit('store:save-incomplete', {
                savedAt: (nextState && nextState._savedAt) || 0,
                reason: failRes.reason,
                conflictBackup: conflictBackup && conflictBackup.ok ? conflictBackup : null
              });
              const notifyMsg = failRes.reason === 'confirmed_out_of_protocol_state'
                ? 'Lưu chưa hoàn tất: phát hiện dữ liệu bị thay đổi ngoài giao thức (có thể từ phiên bản khác). Dữ liệu hiện có được giữ nguyên và ứng dụng chuyển sang chế độ chỉ đọc để bạn xuất bản khôi phục.'
                : 'Lưu chưa hoàn tất: tab này đang giữ phiên bản cũ hơn tab khác. Dữ liệu mới hơn được giữ nguyên; hãy tải lại trang hoặc xuất bản khôi phục.';
              this._emit('store:notify', { msg: notifyMsg });
              return { ok: false, reason: failRes.reason, conflictBackup: conflictBackup && conflictBackup.ok ? conflictBackup : null };
            }
            return failRes;
          }

          // IDB commit succeeded!
          this._knownMeta = txResult.meta;
          this._knownLegacyState = null;
          if (mode === 'authorized_metadata_recovery') {
            this._readOnlyReason = null;
            this._futureVersion = null;
          }
          // Primary IDB commit succeeded — update confirmed lesson snapshot before LS mirror attempt
          this._syncConfirmedLessonSnapshot(mode === 'hard_reset' ? this.defaults() : nextState);

          // Mirror to localStorage AFTER IDB commit (C4)
          try {
            if (mode === 'hard_reset') {
              localStorage.removeItem(this.KEY);
              this.clearAllLessonDrafts();
            } else {
              localStorage.setItem(this.KEY, serialized);
            }
          } catch (e) {
            this._emit('store:save-incomplete', { savedAt: txResult.meta.savedAt, reason: 'ls_mirror_failed' });
            this._emit('store:notify', { msg: 'localStorage đầy — dữ liệu đã lưu an toàn vào IndexedDB. Hãy xuất sao lưu JSON.' });
            return { ok: true, incomplete: true, reason: 'ls_mirror_failed', meta: txResult.meta };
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

      async _writeConflictBackupUnlocked(lsRaw, idbState) {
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
      },

      async writeConflictBackup(lsRaw, idbState) {
        return this._withStorageLock(() => this._writeConflictBackupUnlocked(lsRaw, idbState));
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

        // Metadata & AUD-01 content integrity check (catches same-_savedAt legacy writer & tombstone violations)
        if (metaEntry.exists) {
          if (!this.isValidMetaStateRev(metaEntry.value)) {
            this.setReadOnly('corrupt_metadata');
            return false;
          }
          if (metaEntry.value.deleted === true && stateEntry.exists) {
            this.setReadOnly('confirmed_out_of_protocol_state');
            return false;
          }
          if (!metaEntry.value.deleted && !stateEntry.exists) {
            this.setReadOnly('confirmed_out_of_protocol_state');
            return false;
          }
          if (stateEntry.exists && !metaEntry.value.deleted) {
            const digestObj = this.computeStateDigest(stateEntry.value);
            const savedAtMatch = metaEntry.value.savedAt === Number(stateEntry.value._savedAt || 0);
            const digestMatch = !!(digestObj && digestObj.stateDigest === metaEntry.value.stateDigest);
            if (!savedAtMatch || !digestMatch) {
              this.setReadOnly('confirmed_out_of_protocol_state');
              return false;
            }
          }
          this._knownMeta = metaEntry.value;
          this._knownLegacyState = null;
        } else if (stateEntry.exists && stateEntry.value && typeof stateEntry.value === 'object') {
          const legacyDigest = this.computeStateDigest(stateEntry.value);
          this._knownLegacyState = legacyDigest
            ? { savedAt: Number(stateEntry.value._savedAt || 0), stateDigest: legacyDigest.stateDigest }
            : null;
        } else {
          this._knownLegacyState = null;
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
            this._syncConfirmedLessonSnapshot(this.state);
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

      checkBackupExportRestorable(serializedText, stateObj) {
        const byteLength = typeof serializedText === 'string' ? new TextEncoder().encode(serializedText).byteLength : 0;
        const maxBytes = this.MAX_IMPORT_BYTES;
        const lim = typeof this.validateBackupRoundTripLimits === 'function'
          ? this.validateBackupRoundTripLimits(stateObj)
          : { ok: true, violations: [] };
        const violations = lim.violations.slice();
        if (byteLength > maxBytes) {
          violations.unshift(`Dung lượng tệp ${(byteLength / (1024 * 1024)).toFixed(2)} MB vượt giới hạn nhập ${(maxBytes / (1024 * 1024)).toFixed(0)} MB`);
        }
        return { restorable: violations.length === 0, byteLength, maxBytes, violations };
      },

      _commitImportedState(nextState, opts) {
        const deferApply = !!(opts && opts.deferApplyUntilCommit);
        if (this._bootGatePending) {
          const blockedRes = { ok: false, blocked: true, reason: 'boot_gate_pending' };
          return Object.assign({}, blockedRes, { commitPromise: Promise.resolve(blockedRes) });
        }
        if (this.isReadOnly()) {
          const blockedRes = { ok: false, blocked: true, reason: this._readOnlyReason };
          return Object.assign({}, blockedRes, { commitPromise: Promise.resolve(blockedRes) });
        }
        const prevState = this.state;
        this.syncCompetencyEvidence(nextState);
        nextState._savedAt = Date.now();
        let serialized = '';
        try {
          serialized = JSON.stringify(nextState);
        } catch (e) {
          const errRes = { ok: false, reason: 'serialize_failed' };
          return Object.assign({}, errRes, { commitPromise: Promise.resolve(errRes) });
        }
        let snapshot = nextState;
        try { snapshot = JSON.parse(serialized); } catch (e) {}

        if (!deferApply) {
          this.state = nextState;
          this.applyContentPacks();
        }
        this._pendingImportCount = (this._pendingImportCount || 0) + 1;

        const finalize = (res) => {
          this._pendingImportCount = Math.max(0, (this._pendingImportCount || 1) - 1);
          const finalRes = res || { ok: false, reason: 'commit_failed' };
          this._lastImportCommit = finalRes;
          if (finalRes.ok) {
            this._profileGeneration = (this._profileGeneration || 0) + 1;
            if (deferApply) {
              this.state = nextState;
              this.applyContentPacks();
            }
            if (typeof this.markAllLessonDraftsStale === 'function') {
              this.markAllLessonDraftsStale('after_import');
            }
            if (typeof BUS !== 'undefined' && BUS && typeof BUS.listenerCount === 'function' && BUS.listenerCount('assessment:updated') > 0) {
              const summary = this.evaluateCompetencies(this.state);
              this._emit('assessment:updated', {
                assessedCount: summary.assessedCount,
                demonstratedCount: summary.demonstratedCount,
                totalEvidences: summary.totalEvidences
              });
            }
            return Object.assign({}, finalRes, { state: this.state });
          }
          if (!deferApply) {
            this.state = prevState;
            this.applyContentPacks();
          }
          return finalRes;
        };

        if (typeof indexedDB === 'undefined') {
          let lsOk = true;
          try {
            localStorage.setItem(this.KEY, serialized);
          } catch (e) {
            lsOk = false;
            this._emit('store:save-incomplete', { savedAt: nextState._savedAt || 0, reason: 'ls_write_failed' });
            this._emit('store:notify', { msg: 'localStorage đầy — không thể lưu cục bộ. Hãy xuất sao lưu JSON.' });
          }
          if (lsOk) {
            this._syncConfirmedLessonSnapshot(snapshot);
            this._emit('store:saved', { savedAt: nextState._savedAt || 0 });
          }
          const syncFinal = finalize(lsOk
            ? { ok: true, idbAbsent: true, savedAt: nextState._savedAt || 0 }
            : { ok: false, reason: 'ls_write_failed', savedAt: nextState._savedAt || 0 }
          );
          return Object.assign({}, syncFinal, { commitPromise: Promise.resolve(syncFinal) });
        }

        const runCommit = () => this.commitState(snapshot, { mode: 'normal', serialized }).then(finalize);
        const commitPromise = (this._commitChain || Promise.resolve()).then(runCommit, runCommit);
        this._commitChain = commitPromise;
        return { ok: true, commitPromise, state: nextState };
      },

      async decryptBackup(rawText, passphrase) {
        if (typeof rawText === 'string' && new TextEncoder().encode(rawText).byteLength > this.MAX_IMPORT_BYTES) {
          const msg = 'Tệp sao lưu vượt quá giới hạn 5 MB.';
          const err = new Error(msg);
          err.code = 'IMPORT_LIMIT_EXCEEDED';
          throw err;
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
        if (plainBuf && plainBuf.byteLength > this.MAX_IMPORT_BYTES) {
          const msg = 'Nội dung giải mã vượt quá giới hạn 5 MB.';
          this._emit('store:notify', { msg });
          const err = new Error(msg);
          err.code = 'IMPORT_LIMIT_EXCEEDED';
          throw err;
        }
        const decoded = new TextDecoder().decode(plainBuf);
        const parsed = JSON.parse(decoded);
        if (parsed && typeof parsed === 'object' && (parsed.logosRecoveryBundle === true || Object.prototype.hasOwnProperty.call(parsed, 'logosRecoveryBundle'))) {
          const msg = 'Từ chối nhập trực tiếp: đây là Gói khôi phục sự cố (logosRecoveryBundle) gồm nhiều bản chụp, không phải tệp sao lưu đơn.';
          this._emit('store:notify', { msg, opts: { duration: 8000 } });
          const err = new Error(msg);
          err.code = 'RECOVERY_BUNDLE';
          throw err;
        }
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
        if (typeof this.validateBackupRoundTripLimits === 'function') {
          const lim = this.validateBackupRoundTripLimits(cls.state);
          if (!lim.ok) {
            const msg = `Từ chối nhập để tránh cắt bớt dữ liệu: ${lim.violations.join('; ')}. Hồ sơ hiện có được giữ nguyên.`;
            this._emit('store:notify', { msg, opts: { duration: 8000 } });
            const err = new Error(msg);
            err.code = 'IMPORT_LIMIT_EXCEEDED';
            throw err;
          }
        }
        const nextState = this.normalize(cls.state, { source: 'backup' });
        const commitWrap = this._commitImportedState(nextState, { deferApplyUntilCommit: true });
        const finalRes = (commitWrap && commitWrap.commitPromise) ? await commitWrap.commitPromise : commitWrap;
        if (!finalRes || !finalRes.ok) {
          const err = new Error('Khôi phục chưa hoàn tất: không thể xác nhận ghi vào kho lưu trữ chính. Dữ liệu hiện có vẫn được giữ nguyên.');
          err.code = 'IMPORT_COMMIT_FAILED';
          err.reason = (finalRes && finalRes.reason) || 'commit_failed';
          throw err;
        }
        return this.state;
      },

      load() {
        this.captureBaseData();
        this._readOnlyReason = null;
        this._futureVersion = null;
        this._knownMeta = null;
        this._knownLegacyState = null;
        this._pendingCorruptLsRaw = null;
        this._bootGatePending = false;
        this._pendingImportCount = 0;
        this._profileGeneration = 0;
        try {
          const raw = localStorage.getItem(this.KEY);
          if (!raw) { this.state = this.defaults(); this._syncConfirmedLessonSnapshot(this.state); this.applyContentPacks(); return; }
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
        this._syncConfirmedLessonSnapshot(this.state);
        this.applyContentPacks();
      },

      save(opts) {
        if (this._bootGatePending) {
          const blockedRes = { ok: false, blocked: true, reason: 'boot_gate_pending' };
          return Object.assign({}, blockedRes, { commitPromise: Promise.resolve(blockedRes) });
        }
        if (this._pendingImportCount > 0) {
          const blockedRes = { ok: false, blocked: true, reason: 'import_in_progress' };
          if (!opts || !opts.light) {
            this._emit('store:notify', { msg: 'Đang khôi phục bản sao lưu — thao tác lưu tạm bị chặn để không ghi đè dữ liệu khôi phục. Nội dung bạn vừa gõ vẫn được giữ tạm.' });
          }
          return Object.assign({}, blockedRes, { commitPromise: Promise.resolve(blockedRes) });
        }
        if (this.isReadOnly()) {
          const blockedRes = { ok: false, blocked: true, reason: this._readOnlyReason };
          return Object.assign({}, blockedRes, { commitPromise: Promise.resolve(blockedRes) });
        }
        const capturedGen = this._profileGeneration || 0;
        const isLight = !!(opts && opts.light);
        if (this.state && typeof this.state === 'object') {
          if (!isLight) this.syncCompetencyEvidence(this.state);
          this.state._savedAt = Date.now();
        }
        let serialized = '';
        try {
          serialized = JSON.stringify(this.state);
        } catch (e) {
          const errRes = { ok: false, reason: 'serialize_failed' };
          return Object.assign({}, errRes, { commitPromise: Promise.resolve(errRes) });
        }
        let snapshot = this.state;
        try { snapshot = JSON.parse(serialized); } catch (e) {}

        let commitPromise;
        let syncOk = true;
        let syncReason = null;
        if (typeof indexedDB === 'undefined') {
          let lsOk = true;
          try {
            localStorage.setItem(this.KEY, serialized);
          } catch (e) {
            lsOk = false;
            syncOk = false;
            syncReason = 'ls_write_failed';
            this._emit('store:save-incomplete', { savedAt: this.state?._savedAt || 0, reason: 'ls_write_failed' });
            this._emit('store:notify', { msg: 'localStorage đầy — không thể lưu cục bộ. Hãy xuất sao lưu JSON.' });
          }
          this.queueIdbSave(snapshot);
          if (lsOk) {
            this._syncConfirmedLessonSnapshot(snapshot);
            this._emit('store:saved', { savedAt: this.state?._savedAt || 0 });
          }
          commitPromise = Promise.resolve(lsOk
            ? { ok: true, idbAbsent: true, savedAt: this.state?._savedAt || 0 }
            : { ok: false, reason: 'ls_write_failed', savedAt: this.state?._savedAt || 0 }
          );
        } else {
          // Queue through unified CAS commitState (IDB primary -> LS mirror, C4 events)
          const runCommit = () => {
            if ((this._profileGeneration || 0) !== capturedGen) {
              return Promise.resolve({ ok: false, blocked: true, reason: 'superseded_by_import' });
            }
            return this.commitState(snapshot, { mode: 'normal', serialized });
          };
          commitPromise = (this._commitChain || Promise.resolve()).then(runCommit, runCommit);
          this._commitChain = commitPromise;
        }

        if (!isLight && typeof BUS !== 'undefined' && BUS && typeof BUS.listenerCount === 'function' && BUS.listenerCount('assessment:updated') > 0) {
          const summary = this.evaluateCompetencies(this.state);
          this._emit('assessment:updated', {
            assessedCount: summary.assessedCount,
            demonstratedCount: summary.demonstratedCount,
            totalEvidences: summary.totalEvidences
          });
        }
        return syncOk
          ? { ok: true, commitPromise }
          : { ok: false, reason: syncReason, commitPromise };
      },

      reset() {
        if (this.isReadOnly()) {
          this._emit('store:notify', { msg: 'Ứng dụng đang ở chế độ chỉ đọc để bảo toàn dữ liệu; không thể đặt lại.' });
          return { ok: false, blocked: true, reason: this._readOnlyReason };
        }
        this.clearAllLessonDrafts();
        this.state = this.defaults();
        this.applyContentPacks();
        this.save();
      },

      /* -------------------------------------------------------------------
         LOG-002: Isolated Lesson Draft Store (${STORE.KEY}_lesson_drafts)
         Separate from main state/meta:state_rev so typing drafts never mutates
         confirmed progress, completion, or CAS revision/digest.
         ------------------------------------------------------------------- */
      LESSON_DRAFT_FIELDS: ['initText', 'postText', 'note'],

      _syncConfirmedLessonSnapshot(stateObj) {
        const src = (stateObj && stateObj.lessonInputs && typeof stateObj.lessonInputs === 'object')
          ? stateObj.lessonInputs
          : {};
        const copy = {};
        for (const [lid, rec] of Object.entries(src)) {
          if (this._isForbiddenKey(lid) || !rec || typeof rec !== 'object') continue;
          copy[lid] = {
            initText: typeof rec.initText === 'string' ? rec.initText : '',
            postText: typeof rec.postText === 'string' ? rec.postText : '',
            note: typeof rec.note === 'string' ? rec.note : ''
          };
        }
        this._confirmedLessonInputs = copy;
      },

      getConfirmedLessonField(lessonId, field) {
        if (!lessonId || !this.LESSON_DRAFT_FIELDS.includes(field)) return '';
        if (this._confirmedLessonInputs && Object.prototype.hasOwnProperty.call(this._confirmedLessonInputs, lessonId)) {
          const v = this._confirmedLessonInputs[lessonId][field];
          return typeof v === 'string' ? v : '';
        }
        const inp = this.state && this.state.lessonInputs && this.state.lessonInputs[lessonId];
        return inp && typeof inp[field] === 'string' ? inp[field] : '';
      },

      getLessonDraftKey() {
        return `${this.KEY}_lesson_drafts`;
      },

      getTabSessionId() {
        if (this._tabSessionId) return this._tabSessionId;
        let rnd = '';
        try {
          if (typeof crypto !== 'undefined' && crypto && typeof crypto.getRandomValues === 'function') {
            const b = new Uint8Array(8);
            crypto.getRandomValues(b);
            for (let i = 0; i < b.length; i++) rnd += b[i].toString(16).padStart(2, '0');
          }
        } catch (e) {}
        if (!rnd) rnd = Math.random().toString(36).slice(2, 12);
        this._tabSessionId = `tab_${Date.now().toString(36)}_${rnd}`;
        return this._tabSessionId;
      },

      generateLessonDraftId() {
        this._lessonDraftIdCounter = (this._lessonDraftIdCounter || 0) + 1;
        let rnd = '';
        try {
          if (typeof crypto !== 'undefined' && crypto && typeof crypto.getRandomValues === 'function') {
            const b = new Uint8Array(8);
            crypto.getRandomValues(b);
            for (let i = 0; i < b.length; i++) rnd += b[i].toString(16).padStart(2, '0');
          }
        } catch (e) {}
        if (!rnd) rnd = Math.random().toString(36).slice(2, 12);
        return `ld_${Date.now().toString(36)}_${this._lessonDraftIdCounter.toString(36)}_${rnd}`;
      },

      readLessonDrafts() {
        const empty = { version: 1, lessons: {} };
        try {
          const raw = localStorage.getItem(this.getLessonDraftKey());
          if (!raw) return empty;
          const parsed = JSON.parse(raw);
          if (!this._isPlainObject(parsed) || !this._isPlainObject(parsed.lessons)) return empty;
          const cleanLessons = {};
          for (const [lid, fieldsObj] of Object.entries(parsed.lessons)) {
            if (this._isForbiddenKey(lid) || !this._isPlainObject(fieldsObj)) continue;
            const cleanFields = {};
            for (const f of this.LESSON_DRAFT_FIELDS) {
              const rec = fieldsObj[f];
              if (!this._isPlainObject(rec) || typeof rec.value !== 'string') continue;
              const entry = {
                value: rec.value,
                baseValue: typeof rec.baseValue === 'string' ? rec.baseValue : '',
                baseSavedAt: Number.isFinite(Number(rec.baseSavedAt)) ? Number(rec.baseSavedAt) : 0,
                updatedAt: Number.isFinite(Number(rec.updatedAt)) ? Number(rec.updatedAt) : 0,
                seq: Number.isSafeInteger(rec.seq) && rec.seq > 0 ? rec.seq : 1
              };
              if (typeof rec.draftId === 'string' && rec.draftId) entry.draftId = rec.draftId;
              if (typeof rec.writerId === 'string' && rec.writerId) entry.writerId = rec.writerId;
              if (typeof rec.staleReason === 'string' && rec.staleReason) entry.staleReason = rec.staleReason;
              if (Array.isArray(rec.conflictDrafts) && rec.conflictDrafts.length > 0) {
                const cleanConflicts = [];
                for (const c of rec.conflictDrafts) {
                  if (!this._isPlainObject(c) || typeof c.value !== 'string') continue;
                  cleanConflicts.push({
                    value: c.value,
                    baseValue: typeof c.baseValue === 'string' ? c.baseValue : '',
                    updatedAt: Number.isFinite(Number(c.updatedAt)) ? Number(c.updatedAt) : 0,
                    writerId: typeof c.writerId === 'string' ? c.writerId : '',
                    seq: Number.isSafeInteger(c.seq) && c.seq > 0 ? c.seq : 1,
                    ...(typeof c.draftId === 'string' && c.draftId ? { draftId: c.draftId } : {})
                  });
                }
                if (cleanConflicts.length > 0) entry.conflictDrafts = cleanConflicts;
              }
              cleanFields[f] = entry;
            }
            if (Object.keys(cleanFields).length > 0) cleanLessons[lid] = cleanFields;
          }
          return { version: 1, lessons: cleanLessons };
        } catch (e) {
          return empty;
        }
      },

      _writeLessonDrafts(doc) {
        const key = this.getLessonDraftKey();
        try {
          if (!doc || !doc.lessons || Object.keys(doc.lessons).length === 0) {
            localStorage.removeItem(key);
            return { ok: true, empty: true };
          }
          localStorage.setItem(key, JSON.stringify({ version: 1, lessons: doc.lessons }));
          return { ok: true };
        } catch (e) {
          return { ok: false, reason: 'draft_storage_failed', error: String(e && e.message ? e.message : e) };
        }
      },

      getLessonDraft(lessonId, field) {
        if (!lessonId || !this.LESSON_DRAFT_FIELDS.includes(field)) return null;
        const doc = this.readLessonDrafts();
        return (doc.lessons[lessonId] && doc.lessons[lessonId][field]) || null;
      },

      resolveLessonFieldDraft(lessonId, field, confirmedValue, confirmedSavedAt) {
        const draft = this.getLessonDraft(lessonId, field);
        if (!draft) return { status: 'none', draft: null };
        const confStr = String(confirmedValue ?? '');
        if (draft.staleReason) {
          return { status: 'stale', draft, reason: draft.staleReason };
        }
        if (draft.baseValue === confStr) {
          if (draft.value === confStr) return { status: 'matches_confirmed', draft };
          return { status: 'active', draft };
        }
        if (draft.value === confStr) return { status: 'matches_confirmed', draft };
        return { status: 'stale', draft, reason: 'confirmed_changed' };
      },

      saveLessonDraft(lessonId, field, value, confirmedValue, confirmedSavedAt, opts) {
        if (!lessonId || this._isForbiddenKey(lessonId) || !this.LESSON_DRAFT_FIELDS.includes(field)) {
          return { ok: false, reason: 'invalid_draft_target' };
        }
        const doc = this.readLessonDrafts();
        const valStr = String(value ?? '');
        const confStr = String(confirmedValue ?? '');
        const confTs = Number(confirmedSavedAt || 0);
        const tabId = this.getTabSessionId();
        const expectedSeq = (opts && Number.isSafeInteger(opts.expectedSeq)) ? opts.expectedSeq : null;
        const existing = (doc.lessons[lessonId] && doc.lessons[lessonId][field]) || null;

        if (valStr === confStr) {
          if (!existing) {
            return { ok: true, cleared: true, unchanged: true, updatedAt: Date.now() };
          }
          if (existing.staleReason) {
            return { ok: true, preservedStale: true, draft: existing, updatedAt: Date.now() };
          }
          const ownedByThisTab = !existing.writerId || existing.writerId === tabId || (expectedSeq !== null && existing.seq === expectedSeq);
          if (!ownedByThisTab) {
            return { ok: true, preservedOtherTab: true, draft: existing, updatedAt: Date.now() };
          }
          if (Array.isArray(existing.conflictDrafts) && existing.conflictDrafts.length > 0) {
            const [promoted, ...rest] = existing.conflictDrafts;
            doc.lessons[lessonId][field] = {
              value: promoted.value,
              baseValue: promoted.baseValue,
              baseSavedAt: confTs,
              updatedAt: promoted.updatedAt || Date.now(),
              seq: (existing.seq || 1) + 1,
              draftId: promoted.draftId || this.generateLessonDraftId(),
              writerId: promoted.writerId || '',
              staleReason: 'other_tab_draft',
              ...(rest.length ? { conflictDrafts: rest } : {})
            };
          } else if (doc.lessons[lessonId]) {
            delete doc.lessons[lessonId][field];
            if (Object.keys(doc.lessons[lessonId]).length === 0) delete doc.lessons[lessonId];
          }
          const wr = this._writeLessonDrafts(doc);
          return wr.ok ? { ok: true, cleared: true, updatedAt: Date.now() } : wr;
        }

        if (!doc.lessons[lessonId]) doc.lessons[lessonId] = {};
        const keepBase = existing && !existing.staleReason && existing.baseValue === confStr;
        const conflicts = Array.isArray(existing && existing.conflictDrafts) ? existing.conflictDrafts.slice() : [];
        const isOtherTabConcurrent = existing && existing.writerId && existing.writerId !== tabId &&
          existing.value !== valStr && !(expectedSeq !== null && existing.seq === expectedSeq);
        if (isOtherTabConcurrent) {
          const prevCopy = {
            value: existing.value,
            baseValue: existing.baseValue,
            updatedAt: existing.updatedAt || Date.now(),
            writerId: existing.writerId,
            seq: existing.seq || 1,
            ...(existing.draftId ? { draftId: existing.draftId } : {})
          };
          const deduped = conflicts.filter(c => c.value !== prevCopy.value && c.value !== valStr);
          deduped.unshift(prevCopy);
          conflicts.length = 0;
          conflicts.push(...deduped.slice(0, 5));
        }
        const entry = {
          value: valStr,
          baseValue: keepBase ? existing.baseValue : confStr,
          baseSavedAt: keepBase ? existing.baseSavedAt : confTs,
          updatedAt: Date.now(),
          seq: (existing && Number.isSafeInteger(existing.seq) ? existing.seq : 0) + 1,
          draftId: this.generateLessonDraftId(),
          writerId: tabId
        };
        if (conflicts.length > 0) entry.conflictDrafts = conflicts;
        doc.lessons[lessonId][field] = entry;
        const wr = this._writeLessonDrafts(doc);
        return wr.ok ? { ok: true, draft: entry, hadConflict: conflicts.length > 0 } : wr;
      },

      adoptConflictLessonDraft(lessonId, field, index, confirmedValue, confirmedSavedAt) {
        if (!lessonId || !this.LESSON_DRAFT_FIELDS.includes(field)) return { ok: false };
        const doc = this.readLessonDrafts();
        const cur = doc.lessons[lessonId] && doc.lessons[lessonId][field];
        if (!cur || !Array.isArray(cur.conflictDrafts) || !cur.conflictDrafts[index]) return { ok: false };
        const chosen = cur.conflictDrafts[index];
        const rest = cur.conflictDrafts.filter((_, i) => i !== index);
        if (cur.value !== chosen.value) {
          rest.unshift({
            value: cur.value,
            baseValue: cur.baseValue,
            updatedAt: cur.updatedAt || Date.now(),
            writerId: cur.writerId || '',
            seq: cur.seq || 1,
            ...(cur.draftId ? { draftId: cur.draftId } : {})
          });
        }
        const nextEntry = {
          value: chosen.value,
          baseValue: String(confirmedValue ?? cur.baseValue ?? ''),
          baseSavedAt: Number(confirmedSavedAt || 0),
          updatedAt: Date.now(),
          seq: (cur.seq || 1) + 1,
          draftId: this.generateLessonDraftId(),
          writerId: this.getTabSessionId()
        };
        if (rest.length > 0) nextEntry.conflictDrafts = rest.slice(0, 5);
        doc.lessons[lessonId][field] = nextEntry;
        const wr = this._writeLessonDrafts(doc);
        return wr.ok ? { ok: true, draft: nextEntry } : wr;
      },

      clearLessonDraft(lessonId, field, opts) {
        if (!lessonId || !this.LESSON_DRAFT_FIELDS.includes(field)) return { ok: false, reason: 'invalid_draft_target' };
        const doc = this.readLessonDrafts();
        if (!doc.lessons[lessonId] || !Object.prototype.hasOwnProperty.call(doc.lessons[lessonId], field)) {
          return { ok: true, alreadyEmpty: true, remainingCount: 0 };
        }
        const cur = doc.lessons[lessonId][field];
        const expectedDraftId = (opts && typeof opts.expectedDraftId === 'string' && opts.expectedDraftId) ? opts.expectedDraftId : null;
        const expectedSeq = (opts && Number.isSafeInteger(opts.expectedSeq)) ? opts.expectedSeq : null;
        const curDraftId = (typeof cur.draftId === 'string' && cur.draftId) ? cur.draftId : null;
        if (expectedDraftId !== null) {
          if (curDraftId !== expectedDraftId) {
            return { ok: false, reason: 'draft_version_changed', currentDraft: cur };
          }
        } else if (curDraftId !== null && expectedSeq !== null) {
          return { ok: false, reason: 'draft_version_changed', currentDraft: cur };
        }
        if (expectedSeq !== null && cur.seq !== expectedSeq) {
          return { ok: false, reason: 'draft_version_changed', currentDraft: cur };
        }
        if (opts && typeof opts.expectedValue === 'string' && cur.value !== opts.expectedValue) {
          return { ok: false, reason: 'draft_version_changed', currentDraft: cur };
        }
        if (Array.isArray(cur.conflictDrafts) && cur.conflictDrafts.length > 0) {
          const [promoted, ...rest] = cur.conflictDrafts;
          const nextEntry = {
            value: promoted.value,
            baseValue: promoted.baseValue,
            baseSavedAt: Number(cur.baseSavedAt || 0),
            updatedAt: promoted.updatedAt || Date.now(),
            seq: (Number.isSafeInteger(cur.seq) ? cur.seq : 1) + 1,
            draftId: promoted.draftId || this.generateLessonDraftId(),
            writerId: promoted.writerId || '',
            staleReason: promoted.staleReason || cur.staleReason || 'other_tab_draft'
          };
          if (rest.length > 0) nextEntry.conflictDrafts = rest;
          doc.lessons[lessonId][field] = nextEntry;
          const wr = this._writeLessonDrafts(doc);
          return wr.ok ? { ok: true, promoted: nextEntry, remainingCount: 1 + rest.length } : wr;
        }
        delete doc.lessons[lessonId][field];
        if (Object.keys(doc.lessons[lessonId]).length === 0) delete doc.lessons[lessonId];
        const wr = this._writeLessonDrafts(doc);
        return wr.ok ? { ok: true, clearedAllForField: true, remainingCount: 0 } : wr;
      },

      reconcileLessonDraftsAfterCommit(lessonId, submittedFields, newSavedAt) {
        if (!lessonId || !submittedFields || typeof submittedFields !== 'object') return { ok: true };
        const doc = this.readLessonDrafts();
        const lObj = doc.lessons[lessonId];
        if (!lObj) return { ok: true };
        const tabId = this.getTabSessionId();
        let changed = false;
        for (const [field, submittedVal] of Object.entries(submittedFields)) {
          if (!this.LESSON_DRAFT_FIELDS.includes(field) || !lObj[field]) continue;
          const cur = lObj[field];
          const subStr = String(submittedVal ?? '');
          if (cur.value === subStr) {
            if (Array.isArray(cur.conflictDrafts) && cur.conflictDrafts.length > 0) {
              const [promoted, ...rest] = cur.conflictDrafts;
              lObj[field] = {
                value: promoted.value,
                baseValue: promoted.baseValue,
                baseSavedAt: Number(newSavedAt || 0),
                updatedAt: promoted.updatedAt || Date.now(),
                seq: (cur.seq || 1) + 1,
                draftId: promoted.draftId || this.generateLessonDraftId(),
                writerId: promoted.writerId || '',
                staleReason: 'other_tab_draft',
                ...(rest.length ? { conflictDrafts: rest } : {})
              };
            } else {
              delete lObj[field];
            }
            changed = true;
          } else if (!cur.writerId || cur.writerId === tabId) {
            // Newer text was typed in this tab while commit was in-flight: keep draft & rebase onto newly confirmed snapshot
            cur.baseValue = subStr;
            cur.baseSavedAt = Number(newSavedAt || 0);
            delete cur.staleReason;
            changed = true;
          }
          // If written by another tab with different value, keep it intact with its original baseValue so it becomes recoverable stale draft
        }
        if (Object.keys(lObj).length === 0) delete doc.lessons[lessonId];
        return changed ? this._writeLessonDrafts(doc) : { ok: true };
      },

      markAllLessonDraftsStale(reason) {
        const doc = this.readLessonDrafts();
        let changed = false;
        for (const lid of Object.keys(doc.lessons)) {
          for (const field of Object.keys(doc.lessons[lid])) {
            doc.lessons[lid][field].staleReason = reason || 'stale';
            changed = true;
          }
        }
        return changed ? this._writeLessonDrafts(doc) : { ok: true };
      },

      clearAllLessonDrafts() {
        try {
          localStorage.removeItem(this.getLessonDraftKey());
          return { ok: true };
        } catch (e) {
          return { ok: false, reason: 'draft_clear_failed' };
        }
      }
});
