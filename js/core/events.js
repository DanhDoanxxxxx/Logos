'use strict';

/* =========================================================================
   CORE (0/4): Event Bus (Pub-Sub) — Unidirectional Decoupling (Core -> View)
   ========================================================================= */
const BUS = {
  _listeners: Object.create(null),

  on(event, handler) {
    if (typeof event !== 'string' || typeof handler !== 'function') return () => {};
    if (!this._listeners[event]) this._listeners[event] = new Set();
    this._listeners[event].add(handler);
    return () => this.off(event, handler);
  },

  once(event, handler) {
    if (typeof event !== 'string' || typeof handler !== 'function') return () => {};
    const wrapper = (payload) => {
      this.off(event, wrapper);
      handler(payload);
    };
    return this.on(event, wrapper);
  },

  off(event, handler) {
    const set = this._listeners[event];
    if (!set) return;
    if (typeof handler === 'function') set.delete(handler);
    else set.clear();
  },

  emit(event, payload) {
    const set = this._listeners[event];
    if (!set || set.size === 0) return 0;
    let called = 0;
    Array.from(set).forEach((fn) => {
      try {
        fn(payload);
        called++;
      } catch (err) {
        if (typeof console !== 'undefined' && console.error) {
          console.error(`[LOGOS BUS] Listener error on "${event}":`, err);
        }
      }
    });
    return called;
  },

  listenerCount(event) {
    const set = this._listeners[event];
    return set ? set.size : 0;
  },

  clear() {
    this._listeners = Object.create(null);
  }
};
