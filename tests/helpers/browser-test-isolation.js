'use strict';

/* =========================================================================
   LOGOS Browser Test Isolation Harness (LOG-006 R2 / F06)
   - Must load AFTER js/core/store*.js & js/core/ai-tutor.js
   - Must load BEFORE js/ui/* and BEFORE any storage call
   - Redirects STORE, AI_TUTOR, Web Locks, and IndexedDB to a unique run-scoped
     namespace and installs fail-closed guards so real learner storage is never
     opened, mutated, or left corrupted even on helper init error or early close.
   ========================================================================= */
(function initLogosBrowserTestIsolation() {
  try {
    if (typeof STORE !== 'object' || !STORE || typeof AI_TUTOR !== 'object' || !AI_TUTOR) {
      throw new Error('[LOGOS_BT_ISOLATION] STORE và AI_TUTOR phải được nạp trước khi kích hoạt cô lập.');
    }

    const generateRunId = () => {
      if (typeof crypto !== 'undefined' && crypto && typeof crypto.getRandomValues === 'function') {
        const buf = new Uint8Array(8);
        crypto.getRandomValues(buf);
        let hex = '';
        for (let i = 0; i < buf.length; i++) hex += buf[i].toString(16).padStart(2, '0');
        return `${Date.now().toString(36)}_${hex}`;
      }
      return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    };

    const runId = generateRunId();
    const prefix = `logos_bt_${runId}_`;

    const prodStateKey = String(STORE.KEY || 'logos_v12_state');
    const prodIdbName = String(STORE.IDB_NAME || 'logos_v3_db');
    const prodAiKeys = {
      API_KEY_STORAGE: String(AI_TUTOR.API_KEY_STORAGE || 'logos_v12_apikey'),
      MODEL_STORAGE: String(AI_TUTOR.MODEL_STORAGE || 'logos_v12_model'),
      PROVIDER_STORAGE: String(AI_TUTOR.PROVIDER_STORAGE || 'logos_v12_provider'),
      ENDPOINT_STORAGE: String(AI_TUTOR.ENDPOINT_STORAGE || 'logos_v12_endpoint'),
      THINKING_LEVEL_STORAGE: String(AI_TUTOR.THINKING_LEVEL_STORAGE || 'logos_v12_thinking_level')
    };

    const isolatedStateKey = `${prefix}state`;
    const isolatedIdbName = `${prefix}db`;
    const isolatedLockName = `${prefix}lock`;
    const isolatedAiKeys = {
      API_KEY_STORAGE: `${prefix}apikey`,
      MODEL_STORAGE: `${prefix}model`,
      PROVIDER_STORAGE: `${prefix}provider`,
      ENDPOINT_STORAGE: `${prefix}endpoint`,
      THINKING_LEVEL_STORAGE: `${prefix}thinking_level`
    };

    const isBlockedStorageKey = (key) => !String(key).startsWith(prefix);
    const isBlockedIdbName = (name) => String(name) !== isolatedIdbName;

    // Close any pre-existing handle defensively before switching namespace
    if (typeof STORE.closeIDB === 'function') {
      try { STORE.closeIDB(); } catch (e) {}
    }

    // 1. Redirect STORE & AI_TUTOR namespaces BEFORE first storage operation
    STORE.KEY = isolatedStateKey;
    STORE.IDB_NAME = isolatedIdbName;
    STORE._withStorageLock = function isolatedWithStorageLock(fn) {
      if (typeof navigator !== 'undefined' && navigator && navigator.locks && typeof navigator.locks.request === 'function') {
        try {
          return navigator.locks.request(isolatedLockName, fn);
        } catch (e) {
          return Promise.resolve().then(fn);
        }
      }
      return Promise.resolve().then(fn);
    };

    AI_TUTOR.API_KEY_STORAGE = isolatedAiKeys.API_KEY_STORAGE;
    AI_TUTOR.MODEL_STORAGE = isolatedAiKeys.MODEL_STORAGE;
    AI_TUTOR.PROVIDER_STORAGE = isolatedAiKeys.PROVIDER_STORAGE;
    AI_TUTOR.ENDPOINT_STORAGE = isolatedAiKeys.ENDPOINT_STORAGE;
    AI_TUTOR.THINKING_LEVEL_STORAGE = isolatedAiKeys.THINKING_LEVEL_STORAGE;

    // 2. Install fail-closed runtime guards for Web Storage, IndexedDB & Service Worker
    if (typeof Storage === 'undefined' || !Storage.prototype) {
      throw new Error('[LOGOS_BT_ISOLATION] Thiếu Storage.prototype để cài rào chắn Web Storage.');
    }
    const origSetItem = Storage.prototype.setItem;
    const origRemoveItem = Storage.prototype.removeItem;
    const origClear = Storage.prototype.clear;
    if (typeof origSetItem !== 'function' || typeof origRemoveItem !== 'function' || typeof origClear !== 'function') {
      throw new Error('[LOGOS_BT_ISOLATION] Storage.prototype không hợp lệ.');
    }

    const guardedSetItem = function guardedSetItem(key, value) {
      const k = String(key);
      if (isBlockedStorageKey(k)) {
        throw new Error(`[LOGOS_BT_ISOLATION] Chặn ghi Storage ngoài kho cô lập: ${k}`);
      }
      return origSetItem.call(this, k, value);
    };
    const guardedRemoveItem = function guardedRemoveItem(key) {
      const k = String(key);
      if (isBlockedStorageKey(k)) {
        throw new Error(`[LOGOS_BT_ISOLATION] Chặn xóa Storage ngoài kho cô lập: ${k}`);
      }
      return origRemoveItem.call(this, k);
    };
    const guardedClear = function guardedClear() {
      throw new Error('[LOGOS_BT_ISOLATION] Chặn Storage.clear() trong trang kiểm thử cô lập.');
    };

    Storage.prototype.setItem = guardedSetItem;
    Storage.prototype.removeItem = guardedRemoveItem;
    Storage.prototype.clear = guardedClear;
    if (
      Storage.prototype.setItem !== guardedSetItem ||
      Storage.prototype.removeItem !== guardedRemoveItem ||
      Storage.prototype.clear !== guardedClear
    ) {
      throw new Error('[LOGOS_BT_ISOLATION] Không thể cài đặt rào chắn Storage.prototype.');
    }

    const hasIdb = typeof indexedDB !== 'undefined' && !!indexedDB;
    const idbProto = (typeof IDBFactory !== 'undefined' && IDBFactory.prototype)
      ? IDBFactory.prototype
      : (hasIdb ? Object.getPrototypeOf(indexedDB) : null);
    const origIdbOpen = idbProto && typeof idbProto.open === 'function' ? idbProto.open : null;
    const origIdbDelete = idbProto && typeof idbProto.deleteDatabase === 'function' ? idbProto.deleteDatabase : null;
    let guardedIdbOpen = null;
    let guardedIdbDelete = null;

    if (hasIdb) {
      if (!idbProto || !origIdbOpen || !origIdbDelete) {
        throw new Error('[LOGOS_BT_ISOLATION] Không thể xác định IDBFactory.prototype để cài rào chắn IndexedDB.');
      }
      guardedIdbOpen = function guardedIdbOpen(name, version) {
        const dbName = String(name);
        if (isBlockedIdbName(dbName)) {
          throw new Error(`[LOGOS_BT_ISOLATION] Chặn mở IndexedDB ngoài kho cô lập: ${dbName}`);
        }
        return arguments.length >= 2 ? origIdbOpen.call(this, dbName, version) : origIdbOpen.call(this, dbName);
      };
      guardedIdbDelete = function guardedIdbDelete(name) {
        const dbName = String(name);
        if (isBlockedIdbName(dbName)) {
          throw new Error(`[LOGOS_BT_ISOLATION] Chặn xóa IndexedDB ngoài kho cô lập: ${dbName}`);
        }
        return origIdbDelete.call(this, dbName);
      };
      idbProto.open = guardedIdbOpen;
      idbProto.deleteDatabase = guardedIdbDelete;
      if (idbProto.open !== guardedIdbOpen || idbProto.deleteDatabase !== guardedIdbDelete) {
        throw new Error('[LOGOS_BT_ISOLATION] Không thể cài đặt rào chắn IDBFactory.prototype.');
      }
    }

    let swRegisterBlockedCount = 0;
    if (typeof navigator !== 'undefined' && navigator.serviceWorker && typeof navigator.serviceWorker.register === 'function') {
      try {
        navigator.serviceWorker.register = function blockedSwRegister() {
          swRegisterBlockedCount++;
          return Promise.resolve(null);
        };
      } catch (e) {}
    }

    // 3. Defense-in-depth guard against any DOMContentLoaded bootstrap during UI script loading
    let bootstrapGuardActive = false;
    let blockedBootstrapListeners = 0;
    const origDocAddEventListener = (typeof document !== 'undefined' && typeof document.addEventListener === 'function')
      ? document.addEventListener
      : null;

    const guardAppBootstrap = () => {
      if (bootstrapGuardActive || !origDocAddEventListener) return;
      bootstrapGuardActive = true;
      document.addEventListener = function guardedDocAddEventListener(type, listener, options) {
        if (type === 'DOMContentLoaded') {
          blockedBootstrapListeners++;
          return;
        }
        return origDocAddEventListener.call(this, type, listener, options);
      };
    };

    const releaseAppBootstrapGuard = () => {
      if (!bootstrapGuardActive || !origDocAddEventListener) return;
      document.addEventListener = origDocAddEventListener;
      bootstrapGuardActive = false;
    };

    // 4. Isolated IDB fixture helpers (used by Section 7 L5 real-path test)
    const seedIsolatedIDB = async (entries) => {
      const db = await STORE.openIDB();
      if (!db) throw new Error('[LOGOS_BT_ISOLATION] Không mở được IndexedDB cô lập để gieo fixture.');
      return new Promise((resolve, reject) => {
        try {
          const tx = db.transaction([STORE.IDB_STORE], 'readwrite');
          const store = tx.objectStore(STORE.IDB_STORE);
          store.clear();
          Object.entries(entries || {}).forEach(([k, v]) => {
            store.put(v, k);
          });
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => reject(tx.error || new Error('seedIsolatedIDB tx error'));
          tx.onabort = () => reject(tx.error || new Error('seedIsolatedIDB tx aborted'));
        } catch (e) {
          reject(e);
        }
      });
    };

    const readIsolatedIDB = async (key) => {
      const db = await STORE.openIDB();
      if (!db) return { exists: false, value: null };
      return new Promise((resolve, reject) => {
        try {
          const tx = db.transaction([STORE.IDB_STORE], 'readonly');
          const store = tx.objectStore(STORE.IDB_STORE);
          const kReq = store.getKey(key);
          const vReq = store.get(key);
          let gotK = false, gotV = false, hasK = false, val = null;
          const done = () => {
            if (!gotK || !gotV) return;
            resolve(hasK ? { exists: true, value: val } : { exists: false, value: null });
          };
          kReq.onsuccess = () => { hasK = kReq.result !== undefined; gotK = true; done(); };
          kReq.onerror = () => reject(kReq.error || new Error('readIsolatedIDB getKey failed'));
          vReq.onsuccess = () => { val = vReq.result; gotV = true; done(); };
          vReq.onerror = () => reject(vReq.error || new Error('readIsolatedIDB get failed'));
        } catch (e) {
          reject(e);
        }
      });
    };

    const removePrefixedStorageKeys = (storageObj) => {
      if (!storageObj || !origRemoveItem) return 0;
      let removed = 0;
      try {
        const toRemove = [];
        for (let i = 0; i < storageObj.length; i++) {
          const k = storageObj.key(i);
          if (typeof k === 'string' && k.startsWith(prefix)) toRemove.push(k);
        }
        for (const k of toRemove) {
          origRemoveItem.call(storageObj, k);
          removed++;
        }
      } catch (e) {}
      return removed;
    };

    const drainPendingStoreWrites = async () => {
      for (let i = 0; i < 6; i++) {
        const chain = STORE._commitChain;
        const q = STORE._idbQueuePromise;
        if (!chain && !q) break;
        if (chain) { try { await chain; } catch (e) {} }
        if (q) { try { await q; } catch (e) {} }
        if (STORE._commitChain === chain && STORE._idbQueuePromise === q) break;
      }
    };

    let cleanedUp = false;
    const cleanup = async () => {
      if (cleanedUp) return { alreadyCleaned: true };
      cleanedUp = true;
      await drainPendingStoreWrites();
      if (typeof STORE.closeIDB === 'function') {
        try { STORE.closeIDB(); } catch (e) {}
      }
      const lsRemoved = removePrefixedStorageKeys(typeof localStorage !== 'undefined' ? localStorage : null);
      const ssRemoved = removePrefixedStorageKeys(typeof sessionStorage !== 'undefined' ? sessionStorage : null);
      let idbDeleted = false;
      if (hasIdb && origIdbDelete) {
        idbDeleted = await new Promise((resolve) => {
          let settled = false;
          const finish = (v) => { if (!settled) { settled = true; resolve(v); } };
          const timer = setTimeout(() => finish(false), 3000);
          try {
            const req = origIdbDelete.call(indexedDB, isolatedIdbName);
            req.onsuccess = () => { clearTimeout(timer); finish(true); };
            req.onerror = () => { clearTimeout(timer); finish(false); };
            req.onblocked = () => { clearTimeout(timer); finish(false); };
          } catch (e) {
            clearTimeout(timer);
            finish(false);
          }
        });
      }
      return { lsRemoved, ssRemoved, idbDeleted, isolatedIdbName, prefix };
    };

    // Best-effort run-scoped cleanup on pagehide; NEVER touches production keys/DB
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      const onEarlyClose = () => {
        try { if (typeof STORE.closeIDB === 'function') STORE.closeIDB(); } catch (e) {}
        removePrefixedStorageKeys(typeof localStorage !== 'undefined' ? localStorage : null);
        removePrefixedStorageKeys(typeof sessionStorage !== 'undefined' ? sessionStorage : null);
        try {
          if (hasIdb && origIdbDelete) origIdbDelete.call(indexedDB, isolatedIdbName);
        } catch (e) {}
      };
      window.addEventListener('pagehide', onEarlyClose);
    }

    const assertIsolated = () => {
      const aiVals = [
        AI_TUTOR.API_KEY_STORAGE,
        AI_TUTOR.MODEL_STORAGE,
        AI_TUTOR.PROVIDER_STORAGE,
        AI_TUTOR.ENDPOINT_STORAGE,
        AI_TUTOR.THINKING_LEVEL_STORAGE
      ];
      const prodAiSet = new Set(Object.values(prodAiKeys));
      return (
        STORE.KEY === isolatedStateKey &&
        STORE.KEY !== prodStateKey &&
        STORE.IDB_NAME === isolatedIdbName &&
        STORE.IDB_NAME !== prodIdbName &&
        aiVals.every(k => k.startsWith(prefix) && !prodAiSet.has(k))
      );
    };

    // Safe guard self-check: NEVER passes production key/DB names to setItem/open!
    const verifyGuardsSafely = () => {
      const policyCoversProd = (
        isBlockedStorageKey(prodStateKey) &&
        Object.values(prodAiKeys).every(k => isBlockedStorageKey(k)) &&
        isBlockedIdbName(prodIdbName) &&
        !isBlockedStorageKey(isolatedStateKey) &&
        !isBlockedIdbName(isolatedIdbName)
      );
      const wrappersActive = (
        Storage.prototype.setItem === guardedSetItem &&
        Storage.prototype.removeItem === guardedRemoveItem &&
        Storage.prototype.clear === guardedClear &&
        (!hasIdb || (idbProto.open === guardedIdbOpen && idbProto.deleteDatabase === guardedIdbDelete))
      );

      // Probe runtime enforcement using safe non-production sentinel names only
      const probeLsKey = `__logos_bt_guard_probe_ls_${runId}`;
      const probeSsKey = `__logos_bt_guard_probe_ss_${runId}`;
      const probeDbName = `__logos_bt_guard_probe_db_${runId}`;

      let lsBlocked = false;
      try {
        localStorage.setItem(probeLsKey, 'probe');
        try { origRemoveItem.call(localStorage, probeLsKey); } catch (e) {}
      } catch (e) {
        lsBlocked = /LOGOS_BT_ISOLATION/.test(String(e));
      }

      let ssBlocked = false;
      try {
        sessionStorage.setItem(probeSsKey, 'probe');
        try { origRemoveItem.call(sessionStorage, probeSsKey); } catch (e) {}
      } catch (e) {
        ssBlocked = /LOGOS_BT_ISOLATION/.test(String(e));
      }

      let idbBlocked = !hasIdb;
      if (hasIdb) {
        try {
          const req = indexedDB.open(probeDbName, 1);
          if (req) {
            req.onsuccess = () => {
              try { req.result.close(); } catch (e) {}
              try { origIdbDelete.call(indexedDB, probeDbName); } catch (e) {}
            };
          }
        } catch (e) {
          idbBlocked = /LOGOS_BT_ISOLATION/.test(String(e));
        }
      }

      return {
        ok: !!(policyCoversProd && wrappersActive && lsBlocked && ssBlocked && idbBlocked),
        policyCoversProd,
        wrappersActive,
        lsBlocked,
        ssBlocked,
        idbBlocked
      };
    };

    guardAppBootstrap();

    window.__LOGOS_BT_ISOLATION__ = {
      ready: true,
      initError: null,
      runId,
      prefix,
      prodStateKey,
      prodIdbName,
      prodAiKeys,
      isolatedStateKey,
      isolatedIdbName,
      isolatedLockName,
      isolatedAiKeys,
      get blockedBootstrapListeners() { return blockedBootstrapListeners; },
      get swRegisterBlockedCount() { return swRegisterBlockedCount; },
      isBlockedStorageKey,
      isBlockedIdbName,
      guardAppBootstrap,
      releaseAppBootstrapGuard,
      assertIsolated,
      verifyGuardsSafely,
      seedIsolatedIDB,
      readIsolatedIDB,
      drainPendingStoreWrites,
      cleanup
    };
  } catch (err) {
    window.__LOGOS_BT_ISOLATION__ = {
      ready: false,
      initError: String(err && err.message ? err.message : err),
      assertIsolated: () => false,
      verifyGuardsSafely: () => ({ ok: false, reason: 'init_failed' }),
      releaseAppBootstrapGuard: () => {},
      cleanup: async () => ({ skipped: true })
    };
  }
})();
