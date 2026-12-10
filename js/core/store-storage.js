'use strict';

/* =========================================================================
   STORE (2/4): Gói nội dung mở rộng, IndexedDB, Mã hóa AES-GCM & Lưu/Tải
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
        if (typeof rawText === 'string' && rawText.length > this.MAX_IMPORT_BYTES) {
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

      openIDB() {
        if (typeof indexedDB === 'undefined') return Promise.resolve(null);
        if (this._idbConn) return Promise.resolve(this._idbConn);
        if (this._idbOpenPromise) return this._idbOpenPromise;
        this._idbOpenPromise = new Promise((resolve) => {
          try {
            const req = indexedDB.open(this.IDB_NAME, 1);
            req.onupgradeneeded = () => {
              const db = req.result;
              if (!db.objectStoreNames.contains(this.IDB_STORE)) db.createObjectStore(this.IDB_STORE);
            };
            req.onsuccess = () => {
              const db = req.result;
              db.onversionchange = () => {
                try { db.close(); } catch (e) {}
                if (this._idbConn === db) this._idbConn = null;
              };
              db.onclose = () => {
                if (this._idbConn === db) this._idbConn = null;
              };
              this._idbConn = db;
              this._idbOpenPromise = null;
              resolve(db);
            };
            req.onerror = () => { this._idbOpenPromise = null; resolve(null); };
            req.onblocked = () => { this._idbOpenPromise = null; resolve(null); };
          } catch (e) {
            this._idbOpenPromise = null;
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

      async hydrateFromIDB() {
        const saved = await this.idbGet('state');
        if (saved && typeof saved === 'object') {
          const rawLocal = (() => { try { return localStorage.getItem(this.KEY); } catch (e) { return null; } })();
          const idbTs = Number(saved._savedAt || 0);
          const localTs = Number((this.state && this.state._savedAt) || 0);
          if (!rawLocal || idbTs > localTs) {
            this.state = this.normalize(saved);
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
        if (typeof rawText === 'string' && rawText.length > this.MAX_IMPORT_BYTES) {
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
        const futureVer = Number(parsed && parsed.schemaVersion);
        this.state = this.normalize(parsed);
        this.applyContentPacks();
        this.save();
        if (Number.isFinite(futureVer) && futureVer > this.SCHEMA_VERSION) {
          this._emit('store:notify', { msg: `Lưu ý: Tệp sao lưu thuộc schema v${futureVer} mới hơn phiên bản hiện tại (v${this.SCHEMA_VERSION}); một số trường mới có thể chưa được giữ lại.` });
        }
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

      save(opts) {
        const isLight = !!(opts && opts.light);
        if (this.state && typeof this.state === 'object') {
          if (!isLight) this.syncCompetencyEvidence(this.state);
          this.state._savedAt = Date.now();
        }
        let serialized = '';
        try {
          serialized = JSON.stringify(this.state);
        } catch (e) {
          return;
        }
        try {
          localStorage.setItem(this.KEY, serialized);
        } catch (e) {
          this._emit('store:notify', { msg: 'localStorage đầy — đang lưu dự phòng sang IndexedDB. Hãy xuất sao lưu JSON.' });
        }
        let snapshot = this.state;
        try { snapshot = JSON.parse(serialized); } catch (e) {}
        this.queueIdbSave(snapshot);
        this._emit('store:saved', { savedAt: this.state?._savedAt || 0 });
        if (!isLight && typeof BUS !== 'undefined' && BUS && typeof BUS.listenerCount === 'function' && BUS.listenerCount('assessment:updated') > 0) {
          const summary = this.evaluateCompetencies(this.state);
          this._emit('assessment:updated', {
            assessedCount: summary.assessedCount,
            demonstratedCount: summary.demonstratedCount,
            totalEvidences: summary.totalEvidences
          });
        }
      },

      reset() {
        this.state = this.defaults();
        this.applyContentPacks();
        this.save();
      }
});
