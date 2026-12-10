'use strict';
/**
 * LOGOS GATE 4 Test Harness — FakeIndexedDB, FakeLocalStorage, FakeNavigatorLocks
 *
 * IMPORTANT: Passing tests against this harness yields PASS-FAKE-IDB ONLY.
 * PASS-FAKE-IDB does NOT replace PASS-BROWSER (real Chrome/Safari/Firefox IDB).
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const nodeCrypto = require('crypto');

function cloneValue(val) {
  if (typeof structuredClone === 'function') return structuredClone(val);
  return JSON.parse(JSON.stringify(val));
}

function makeDOMException(name, message) {
  const err = new Error(message || name);
  err.name = name;
  return err;
}

class FakeLocalStorage {
  constructor() {
    this._map = new Map();
    this.failNextSet = null; // Error | null
    this.failNextRemove = null;
    this.failAllWrites = null;
  }
  get length() { return this._map.size; }
  key(i) { return Array.from(this._map.keys())[i] || null; }
  getItem(k) { return this._map.has(String(k)) ? this._map.get(String(k)) : null; }
  setItem(k, v) {
    if (this.failAllWrites) throw this.failAllWrites;
    if (this.failNextSet) { const e = this.failNextSet; this.failNextSet = null; throw e; }
    this._map.set(String(k), String(v));
  }
  removeItem(k) {
    if (this.failAllWrites) throw this.failAllWrites;
    if (this.failNextRemove) { const e = this.failNextRemove; this.failNextRemove = null; throw e; }
    this._map.delete(String(k));
  }
  clear() {
    if (this.failAllWrites) throw this.failAllWrites;
    this._map.clear();
  }
  snapshot() { return Object.fromEntries(this._map.entries()); }
}

class FakeIDBRequest {
  constructor() {
    this.result = undefined;
    this.error = null;
    this.readyState = 'pending';
    this.onsuccess = null;
    this.onerror = null;
    this.onupgradeneeded = null;
    this.onblocked = null;
    this.transaction = null;
  }
  _succeed(result) {
    this.result = result;
    this.readyState = 'done';
    if (typeof this.onsuccess === 'function') this.onsuccess({ target: this });
  }
  _fail(error) {
    this.error = error;
    this.readyState = 'done';
    if (typeof this.onerror === 'function') this.onerror({ target: this });
  }
}

class FakeObjectStore {
  constructor(tx, name, backingMap) {
    this._tx = tx;
    this.name = name;
    this._map = backingMap;
  }
  _ensureActive() {
    if (this._tx._finished || this._tx._aborted) {
      throw makeDOMException('TransactionInactiveError', 'Transaction is not active');
    }
  }
  get(key) {
    this._ensureActive();
    const req = new FakeIDBRequest();
    req.transaction = this._tx;
    this._tx._enqueue(() => {
      const k = String(key);
      if (!this._map.has(k)) {
        req._succeed(undefined);
      } else {
        req._succeed(cloneValue(this._map.get(k)));
      }
    });
    return req;
  }
  getKey(key) {
    this._ensureActive();
    const req = new FakeIDBRequest();
    req.transaction = this._tx;
    this._tx._enqueue(() => {
      const k = String(key);
      req._succeed(this._map.has(k) ? k : undefined);
    });
    return req;
  }
  put(value, key) {
    this._ensureActive();
    if (this._tx.mode !== 'readwrite') {
      throw makeDOMException('ReadOnlyError', 'Transaction is readonly');
    }
    const req = new FakeIDBRequest();
    req.transaction = this._tx;
    const cloned = cloneValue(value);
    const k = String(key);
    this._tx._enqueue(() => {
      if (this._tx._db._env.failNextPut) {
        const e = this._tx._db._env.failNextPut;
        this._tx._db._env.failNextPut = null;
        this._tx._abortWith(e);
        req._fail(e);
        return;
      }
      this._map.set(k, cloned);
      req._succeed(k);
    });
    return req;
  }
  delete(key) {
    this._ensureActive();
    if (this._tx.mode !== 'readwrite') {
      throw makeDOMException('ReadOnlyError', 'Transaction is readonly');
    }
    const req = new FakeIDBRequest();
    req.transaction = this._tx;
    const k = String(key);
    this._tx._enqueue(() => {
      this._map.delete(k);
      req._succeed(undefined);
    });
    return req;
  }
  clear() {
    this._ensureActive();
    if (this._tx.mode !== 'readwrite') {
      throw makeDOMException('ReadOnlyError', 'Transaction is readonly');
    }
    const req = new FakeIDBRequest();
    req.transaction = this._tx;
    this._tx._enqueue(() => {
      this._map.clear();
      req._succeed(undefined);
    });
    return req;
  }
}

class FakeIDBTransaction {
  constructor(db, storeNames, mode) {
    this._db = db;
    this.mode = mode || 'readonly';
    this.objectStoreNames = Array.isArray(storeNames) ? storeNames.slice() : [storeNames];
    this.oncomplete = null;
    this.onerror = null;
    this.onabort = null;
    this.error = null;
    this._aborted = false;
    this._finished = false;
    this._ops = [];
    this._scheduled = false;
    // Snapshot working copy for atomic rollback on abort
    this._workingStores = new Map();
    for (const sName of this.objectStoreNames) {
      const realStore = db._record.stores.get(sName);
      if (!realStore) throw makeDOMException('NotFoundError', `Store ${sName} not found`);
      const copy = new Map();
      for (const [k, v] of realStore.entries()) copy.set(k, cloneValue(v));
      this._workingStores.set(sName, copy);
    }
    this._scheduleDrain();
  }
  objectStore(name) {
    if (!this._workingStores.has(name)) {
      throw makeDOMException('NotFoundError', `Store ${name} not in transaction scope`);
    }
    return new FakeObjectStore(this, name, this._workingStores.get(name));
  }
  _enqueue(fn) {
    this._ops.push(fn);
    this._scheduleDrain();
  }
  _scheduleDrain() {
    if (this._scheduled) return;
    this._scheduled = true;
    queueMicrotask(() => this._drain());
  }
  _drain() {
    this._scheduled = false;
    if (this._finished) return;
    while (this._ops.length > 0 && !this._aborted) {
      const op = this._ops.shift();
      try {
        op();
      } catch (e) {
        this._abortWith(e);
        return;
      }
    }
    if (this._aborted) return;
    // If more ops were queued synchronously by onsuccess handlers, keep draining
    if (this._ops.length > 0) {
      this._scheduleDrain();
      return;
    }
    // Commit atomically
    this._finished = true;
    if (this.mode === 'readwrite') {
      for (const [sName, workMap] of this._workingStores.entries()) {
        this._db._record.stores.set(sName, workMap);
      }
    }
    if (typeof this.oncomplete === 'function') this.oncomplete({ target: this });
  }
  _abortWith(err) {
    if (this._finished || this._aborted) return;
    this._aborted = true;
    this._finished = true;
    this.error = err || makeDOMException('AbortError', 'Transaction aborted');
    if (typeof this.onerror === 'function') this.onerror({ target: this });
    if (typeof this.onabort === 'function') this.onabort({ target: this });
  }
  abort() {
    if (this._finished || this._aborted) return;
    this._aborted = true;
    this._finished = true;
    this.error = makeDOMException('AbortError', 'Transaction aborted');
    queueMicrotask(() => {
      if (typeof this.onabort === 'function') this.onabort({ target: this });
    });
  }
}

class FakeIDBDatabase {
  constructor(env, record) {
    this._env = env;
    this._record = record;
    this.name = record.name;
    this.version = record.version;
    this.onversionchange = null;
    this._closed = false;
    this.objectStoreNames = {
      contains: (n) => record.stores.has(n)
    };
  }
  createObjectStore(name) {
    if (!this._record.stores.has(name)) {
      this._record.stores.set(name, new Map());
    }
    return { name };
  }
  transaction(storeNames, mode) {
    if (this._closed) {
      throw makeDOMException('InvalidStateError', 'Database connection is closing');
    }
    return new FakeIDBTransaction(this, storeNames, mode);
  }
  close() {
    this._closed = true;
    this._record.connections.delete(this);
  }
}

class FakeIDBEnvironment {
  constructor() {
    this.databases = new Map(); // name -> { name, version, stores: Map<storeName, Map>, connections: Set }
    this.failOpenError = null;  // Error | null
    this.blockOpen = false;
    this.failDeleteError = null;
    this.blockDelete = false;
    this.failNextPut = null;
  }

  seedRaw(dbName, version, storeName, entries) {
    let rec = this.databases.get(dbName);
    if (!rec) {
      rec = { name: dbName, version, stores: new Map(), connections: new Set() };
      this.databases.set(dbName, rec);
    } else {
      rec.version = version;
    }
    if (!rec.stores.has(storeName)) rec.stores.set(storeName, new Map());
    const store = rec.stores.get(storeName);
    for (const [k, v] of Object.entries(entries)) {
      store.set(String(k), cloneValue(v));
    }
  }

  readRaw(dbName, storeName, key) {
    const rec = this.databases.get(dbName);
    if (!rec) return { exists: false, value: undefined };
    const store = rec.stores.get(storeName);
    if (!store) return { exists: false, value: undefined };
    const k = String(key);
    if (!store.has(k)) return { exists: false, value: undefined };
    return { exists: true, value: cloneValue(store.get(k)) };
  }

  hasDatabase(dbName) {
    return this.databases.has(dbName);
  }

  createIndexedDB() {
    const env = this;
    return {
      open(name, requestedVersion) {
        const req = new FakeIDBRequest();
        queueMicrotask(() => {
          if (env.failOpenError) {
            req._fail(env.failOpenError);
            return;
          }
          if (env.blockOpen) {
            if (typeof req.onblocked === 'function') req.onblocked({ target: req });
            return;
          }
          let rec = env.databases.get(name);
          const reqVer = requestedVersion === undefined ? (rec ? rec.version : 1) : requestedVersion;
          if (rec && reqVer < rec.version) {
            req._fail(makeDOMException('VersionError', `Requested version (${reqVer}) is less than existing version (${rec.version}).`));
            return;
          }
          let needsUpgrade = false;
          if (!rec) {
            rec = { name, version: reqVer, stores: new Map(), connections: new Set() };
            env.databases.set(name, rec);
            needsUpgrade = true;
          } else if (reqVer > rec.version) {
            for (const conn of Array.from(rec.connections)) {
              if (!conn._closed && typeof conn.onversionchange === 'function') {
                conn.onversionchange({ oldVersion: rec.version, newVersion: reqVer });
              }
            }
            if (rec.connections.size > 0) {
              if (typeof req.onblocked === 'function') req.onblocked({ target: req });
              return;
            }
            rec.version = reqVer;
            needsUpgrade = true;
          }
          const db = new FakeIDBDatabase(env, rec);
          rec.connections.add(db);
          req.result = db;
          if (needsUpgrade && typeof req.onupgradeneeded === 'function') {
            req.onupgradeneeded({ target: req });
          }
          req._succeed(db);
        });
        return req;
      },
      deleteDatabase(name) {
        const req = new FakeIDBRequest();
        queueMicrotask(() => {
          if (env.failDeleteError) {
            req._fail(env.failDeleteError);
            return;
          }
          if (env.blockDelete) {
            if (typeof req.onblocked === 'function') req.onblocked({ target: req });
            return;
          }
          const rec = env.databases.get(name);
          if (rec && rec.connections.size > 0) {
            for (const conn of Array.from(rec.connections)) {
              if (!conn._closed && typeof conn.onversionchange === 'function') {
                conn.onversionchange({ oldVersion: rec.version, newVersion: null });
              }
            }
            if (rec.connections.size > 0) {
              if (typeof req.onblocked === 'function') req.onblocked({ target: req });
              return;
            }
          }
          env.databases.delete(name);
          req._succeed(undefined);
        });
        return req;
      }
    };
  }
}

class FakeNavigatorLocks {
  constructor() {
    this._queues = new Map();
  }
  request(name, optionsOrCb, maybeCb) {
    const cb = typeof optionsOrCb === 'function' ? optionsOrCb : maybeCb;
    const prev = this._queues.get(name) || Promise.resolve();
    let release;
    const next = new Promise(res => { release = res; });
    this._queues.set(name, prev.then(() => next));
    return prev.then(async () => {
      try {
        return await cb({ name });
      } finally {
        release();
      }
    });
  }
}

function createSharedBrowserEnv(opts = {}) {
  return {
    localStorage: new FakeLocalStorage(),
    idbEnv: new FakeIDBEnvironment(),
    locks: opts.enableLocks === false ? null : new FakeNavigatorLocks(),
    rootDir: opts.rootDir || path.join(__dirname, '..', '..')
  };
}

const CORE_UI_FILES = [
  'data/core', 'data/lessons', 'data/heritage', 'data/logic-lab', 'data/library-recall',
  'core/events', 'core/store', 'core/store-storage', 'core/store-competency', 'core/store-export-recall', 'core/logic-engine', 'core/ai-tutor',
  'ui/shell', 'ui/shell-events', 'ui/shell-modals', 'ui/view-manifesto', 'ui/views-learn', 'ui/view-heritage', 'ui/view-logic', 'ui/view-logic-challenges',
  'ui/view-lab', 'ui/view-lab-tools', 'ui/view-lab-ai', 'ui/view-library', 'ui/views-review', 'ui/view-backup-packs'
];

function createLogosTab(sharedEnv, opts = {}) {
  const root = sharedEnv.rootDir;
  const winListeners = new Map();
  let reloadCount = 0;
  const alerts = [];
  const confirms = [];
  const domElements = new Map(Object.entries(opts.domElements || {}));

  const fakeDoc = {
    addEventListener() {},
    getElementById(id) { return domElements.get(id) || null; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    documentElement: { classList: { toggle() {} } },
    body: { classList: { toggle() {} } }
  };

  const fakeWin = {
    addEventListener(type, fn) {
      if (!winListeners.has(type)) winListeners.set(type, []);
      winListeners.get(type).push(fn);
    },
    dispatchEvent(type, ev = {}) {
      const fns = winListeners.get(type) || [];
      for (const fn of fns) fn(ev);
    },
    scrollTo() {},
    confirm(msg) {
      confirms.push(msg);
      return opts.confirmResult !== undefined ? opts.confirmResult : true;
    },
    alert(msg) { alerts.push(msg); },
    location: {
      hash: '',
      protocol: opts.protocol || 'https:',
      href: opts.href || 'https://example.test/index.html',
      reload() { reloadCount++; }
    },
    history: { replaceState(s, t, url) { fakeWin.location.hash = url; } }
  };

  const ctx = {
    console,
    localStorage: sharedEnv.localStorage,
    sessionStorage: new FakeLocalStorage(),
    indexedDB: opts.disableIDB ? undefined : sharedEnv.idbEnv.createIndexedDB(),
    navigator: sharedEnv.locks ? { locks: sharedEnv.locks } : {},
    document: fakeDoc,
    window: fakeWin,
    location: fakeWin.location,
    confirm: fakeWin.confirm,
    alert: fakeWin.alert,
    setTimeout,
    clearTimeout,
    AbortController,
    URL,
    TextDecoder,
    TextEncoder,
    btoa: str => Buffer.from(str, 'binary').toString('base64'),
    atob: b64 => {
      const clean = String(b64).replace(/\s+/g, '');
      if (!/^[A-Za-z0-9+/]*={0,2}$/.test(clean) || clean.length % 4 === 1) throw new Error('Invalid Base64');
      return Buffer.from(clean, 'base64').toString('binary');
    },
    crypto: opts.disableCrypto ? undefined : nodeCrypto.webcrypto,
    fetch: null
  };
  fakeWin.localStorage = ctx.localStorage;
  fakeWin.indexedDB = ctx.indexedDB;
  fakeWin.navigator = ctx.navigator;
  fakeWin.crypto = ctx.crypto;

  vm.createContext(ctx);
  const sources = CORE_UI_FILES.map(f => fs.readFileSync(path.join(root, 'js', f + '.js'), 'utf8'));
  vm.runInContext(
    sources.join('\n;\n') + '\n;this.DATA=DATA;this.BUS=BUS;this.LOGIC=LOGIC;this.STORE=STORE;this.AI_TUTOR=AI_TUTOR;this.UI=UI;this.hasOwnKey=hasOwnKey;',
    ctx
  );

  return {
    ctx,
    DATA: ctx.DATA,
    BUS: ctx.BUS,
    LOGIC: ctx.LOGIC,
    STORE: ctx.STORE,
    UI: ctx.UI,
    window: fakeWin,
    document: fakeDoc,
    get reloadCount() { return reloadCount; },
    alerts,
    confirms,
    setDomElement(id, el) { domElements.set(id, el); }
  };
}

module.exports = {
  FakeLocalStorage,
  FakeIDBEnvironment,
  FakeNavigatorLocks,
  createSharedBrowserEnv,
  createLogosTab
};
