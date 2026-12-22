/* Sanal saat: sayfanın bütün zamanı (rAF, zamanlayıcılar, performance.now, Date, CSS geçişleri ve animasyonları)
   yalnızca __vt.tick(dt) çağrılınca ilerler. Böylece her kare, yazılım çizimi ne kadar yavaş olursa olsun,
   gerçek cihazdaki 1/30 saniyelik adıma karşılık gelir. */
(() => {
  if (window.__vt) return;
  const realRAF = window.requestAnimationFrame.bind(window);
  let now = 0;
  const RealDate = Date, wall0 = RealDate.now();
  Object.defineProperty(performance, 'now', { value: () => now, configurable: true, writable: true });
  class VDate extends RealDate {
    constructor(...a) { if (a.length) super(...a); else super(wall0 + now); }
    static now() { return wall0 + now; }
  }
  window.Date = VDate;
  let rid = 0, rafQ = new Map();
  window.requestAnimationFrame = (cb) => { const id = ++rid; rafQ.set(id, cb); return id; };
  window.cancelAnimationFrame = (id) => { rafQ.delete(id); };
  let tid = 0;
  const timers = new Map();
  window.setTimeout = (fn, ms, ...a) => { const id = ++tid; timers.set(id, { at: now + (+ms || 0), fn, a }); return id; };
  window.clearTimeout = (id) => { timers.delete(id); };
  window.setInterval = (fn, ms, ...a) => { const e = Math.max(1, +ms || 0), id = ++tid; timers.set(id, { at: now + e, fn, a, every: e }); return id; };
  window.clearInterval = (id) => { timers.delete(id); };
  const seen = new WeakMap();
  function seek() {
    let n = 0;
    for (const a of document.getAnimations()) {
      if (a.timeline !== document.timeline) continue; // kaydırmaya bağlı animasyonlar kendi hâlinde kalır
      let t0 = seen.get(a);
      if (t0 === undefined) { t0 = now; seen.set(a, t0); }
      if (a.playState === 'finished') continue;
      const end = a.effect ? a.effect.getComputedTiming().endTime : Infinity, t = now - t0;
      try {
        if (t >= end) a.finish();
        else { a.pause(); a.currentTime = t; }
        n++;
      } catch (e) { /* yok say */ }
    }
    return n;
  }
  window.__vt = {
    get now() { return now; },
    tick(dt) {
      now += dt;
      for (;;) {
        let next = null, nid = 0;
        for (const [id, t] of timers) if (t.at <= now && (!next || t.at < next.at)) { next = t; nid = id; }
        if (!next) break;
        if (next.every) next.at += next.every; else timers.delete(nid);
        try { if (typeof next.fn === 'function') next.fn(...next.a); } catch (e) { console.error(e); }
      }
      const q = rafQ;
      rafQ = new Map();
      for (const [, cb] of q) { try { cb(now); } catch (e) { console.error(e); } }
      return seek();
    },
    settle: seek,
    frames(n) { return new Promise((res) => { const step = () => (n-- > 0 ? realRAF(step) : res()); step(); }); },
  };
})();
