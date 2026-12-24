// td-fx.js: shared motion, drag, dice and sound for Train Day. Classic script, loaded after core.js and after the
// GSAP scripts (vendor/gsap.min.js, Flip, MotionPathPlugin, Draggable, InertiaPlugin). Matter.js is loaded on demand
// by TD.fx.dice. Every effect returns a Promise and degrades to its end state at once when GSAP is missing, when
// prefers-reduced-motion is set, or while TD.fx.skip() runs. Nothing here stores play history.
//
//   TD.fx.move(el, toEl | {x, y}, opts)       slide; opts.into reparents (FLIP); opts.from flies in from an old spot
//   TD.fx.arc(el | token, from, to, opts)     curved hop (seeds, shells). A token with `html` loses its round
//                                            background: the html must carry its own. With a CSS transform
//                                            animation running on el, set animation:none first.
//   TD.fx.pop / land / capture / shake / glowLine(els, color, { total, gap, sound }) / unglow / burst / count
//   Taps on a draggable piece arrive as Draggable's own click ~50 ms later; games that need exact tap order can
//   read taps on pointerup instead.
//   TD.fx.sequence([...]), TD.fx.wait(ms), TD.fx.skip()
//   TD.fx.drag(el, { targets, legal, onHover, onDrop, onCancel, bounds, fingerLift })   on touch the lifted piece is
//                                   drawn 28 px toward the far edge (fingerLift: px, 0 = off)
//   TD.fx.dice(container, n, { values, seed, onSettled })
//   TD.fx.transition(updateFn)
//   TD.fx.budget(ms) -> { cancel }                wall-clock deadline: skip() when ms pass
//   TD.fx.endCard(show, { min, max }) -> ready()   end card at least min ms after the win, at most max (wall clock)
//   TD.sound(name, { volume, force }), TD.sound.enabled(), TD.sound.setOn(bool), TD.sound.unlock(),
//   TD.sound.applyToBeep() (TD.beep's old names map to these soft sounds)
//   Touch taps: WebKit can send a click 700 ms or more after pointerup. A game that handles pointerup and then ignores
//   "the following click" should use a flag that the next pointerdown clears, not a time window.
(function () {
  'use strict';
  const TD = window.TD || (window.TD = {});
  const NS = 'http://www.w3.org/2000/svg';
  // Where this script lives, so vendor/matter.min.js is found next to it.
  const BASE = ((document.currentScript && document.currentScript.src) || location.href).replace(/[^/]*$/, '');

  const G = () => (typeof window.gsap !== 'undefined' && window.gsap && window.gsap.to ? window.gsap : null);
  let registered = false;
  const gs = () => {
    const g = G();
    if (g && !registered) {
      registered = true;
      const plugins = [window.Flip, window.MotionPathPlugin, window.Draggable, window.InertiaPlugin].filter(Boolean);
      try { if (plugins.length) g.registerPlugin(...plugins); } catch (e) { /* already registered */ }
    }
    return g;
  };
  gs();

  const fx = (TD.fx = {});
  const mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  let instant = 0; // > 0 while skip() runs or a skipped sequence step is being started
  let quietCues = 0; // > 0 while skip() runs: no burst of sounds
  let skipGen = 0;
  fx.speed = 1; // > 1 is faster; 0 means every effect is instant
  fx.reduced = () => !!(mq && mq.matches);
  fx.still = () => instant > 0 || fx.reduced() || !gs() || !fx.speed;
  const D = (s) => (fx.still() ? 0 : s / (fx.speed || 1));
  const cue = (name) => { if (name && !quietCues && TD.sound) TD.sound(name); };

  // ---------- running effects (for skip) ----------
  const live = new Set(); // GSAP tweens and timelines
  const timers = new Set(); // { fire } for waits when GSAP is missing
  const views = new Set(); // view transitions
  // Run a GSAP tween or timeline factory; resolves when it completes, is skipped or is killed.
  function run(make) {
    return new Promise((resolve) => {
      let done = false, anim = null;
      const fin = () => { if (done) return; done = true; if (anim) live.delete(anim); resolve(); };
      anim = make(fin);
      if (!anim) return fin();
      live.add(anim);
      if (done) live.delete(anim);
      else if (fx.still() || !anim.duration()) {
        // Zero-length timelines don't render their children on progress(1): finish each child in order first.
        if (anim.getChildren) anim.getChildren(true, true, true).forEach((c) => c.progress(1));
        anim.progress(1); fin();
      }
    });
  }
  const tween = (target, vars, from) => run((fin) => {
    const g = gs(); const v = Object.assign({ lazy: false }, vars, { duration: D(vars.duration == null ? 0.3 : vars.duration), onComplete: fin, onInterrupt: fin });
    return from ? g.fromTo(target, from, v) : g.to(target, v);
  });
  const timeline = (build) => run((fin) => { const tl = gs().timeline({ defaults: { lazy: false }, onComplete: fin, onInterrupt: fin }); build(tl); return tl; });

  // ---------- geometry ----------
  const isSvg = (el) => typeof SVGElement !== 'undefined' && el instanceof SVGElement && el.tagName.toLowerCase() !== 'svg';
  const isEl = (x) => x && typeof x === 'object' && x.nodeType === 1;
  const centerOf = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  // Screen (client) centre of an element, or a point passed through. Points may be { x, y } or a DOMRect.
  fx.where = (t) => {
    if (isEl(t)) return centerOf(t.getBoundingClientRect());
    if (t && t.width != null && t.left != null) return centerOf(t);
    return t ? { x: t.x, y: t.y } : null;
  };
  // Translation (x, y) currently on an element: GSAP's when present, else ours.
  const getXY = (el) => {
    const g = gs();
    if (g) return { x: +g.getProperty(el, 'x') || 0, y: +g.getProperty(el, 'y') || 0 };
    return el.__tdxy || { x: 0, y: 0 };
  };
  const setXY = (el, x, y) => {
    const g = gs();
    if (g) { g.set(el, { x, y }); return; }
    // No GSAP: put our translation in front of the element's own transform (kept from the first time we touch it).
    if (el.__tdbase == null) el.__tdbase = isSvg(el) ? (el.getAttribute('transform') || '') : (el.style.transform || '');
    el.__tdxy = { x, y };
    if (isSvg(el)) el.setAttribute('transform', `translate(${x} ${y}) ${el.__tdbase}`.trim());
    else el.style.transform = `translate(${x}px, ${y}px) ${el.__tdbase}`.trim();
  };
  const setProps = (el, p) => { // instant end state for opacity / scale without GSAP
    const g = gs();
    if (g) { g.set(el, p); return; }
    if (p.opacity != null) el.style.opacity = p.opacity;
    if (p.autoAlpha != null) { el.style.opacity = p.autoAlpha; el.style.visibility = p.autoAlpha ? '' : 'hidden'; }
  };
  // CSS transitions on an element (a game's own `transition: transform`, or style.css's reduced-motion rule that
  // gives everything a 0.01 ms transition) would lag behind GSAP and make measurements stale. While td-fx measures or
  // moves an element it holds them off, then flushes styles before giving the element its own transition back.
  const hold = (el) => {
    if (!el || !el.style) return;
    if (!el.__tdh) { el.__tdh = { n: 0, v: el.style.getPropertyValue('transition'), p: el.style.getPropertyPriority('transition') }; el.style.setProperty('transition', 'none', 'important'); }
    el.__tdh.n++;
  };
  const release = (el) => {
    const h = el && el.__tdh;
    if (!h || --h.n > 0) return;
    void getComputedStyle(el).transform;
    el.style.removeProperty('transition');
    if (h.v) el.style.setProperty('transition', h.v, h.p);
    el.__tdh = null;
  };
  const held = (el, make) => { hold(el); let p; try { p = make(); } catch (e) { release(el); throw e; } return Promise.resolve(p).finally(() => release(el)); };
  // The screen images of the element's x and y translation axes, measured by nudging it: this works through any
  // mix of CSS transforms (a board turned 180°), SVG viewBox scaling and SVG group transforms.
  function axes(el) {
    hold(el);
    const p = getXY(el), c0 = fx.where(el);
    setXY(el, p.x + 100, p.y); const cx = fx.where(el);
    setXY(el, p.x, p.y + 100); const cy = fx.where(el);
    setXY(el, p.x, p.y);
    release(el);
    const a = (cx.x - c0.x) / 100, b = (cx.y - c0.y) / 100, c = (cy.x - c0.x) / 100, d = (cy.y - c0.y) / 100;
    const det = a * d - b * c;
    return { p, c0, a, b, c, d, det, ok: Math.abs(det) > 1e-6 };
  }
  // Translation values that put el's centre on the screen point s (several points share one measurement).
  function solver(el) {
    const m = axes(el);
    return (s) => {
      const dx = s.x - m.c0.x, dy = s.y - m.c0.y;
      if (!m.ok) return { x: m.p.x + dx, y: m.p.y + dy };
      return { x: m.p.x + (m.d * dx - m.c * dy) / m.det, y: m.p.y + (-m.b * dx + m.a * dy) / m.det };
    };
  }
  fx.pxScale = (el) => { const m = axes(el); return Math.hypot(m.a, m.b) || 1; }; // screen px per local unit
  const ownerRect = (el) => (isSvg(el) && el.ownerSVGElement ? el.ownerSVGElement.getBoundingClientRect() : null);
  const inside = (r, p, pad) => r && p.x >= r.left - pad && p.x <= r.right + pad && p.y >= r.top - pad && p.y <= r.bottom + pad;
  const layer = () => {
    let l = document.querySelector('.td-fx-layer');
    if (!l) { l = document.createElement('div'); l.className = 'td-fx-layer'; l.setAttribute('aria-hidden', 'true'); document.body.appendChild(l); }
    return l;
  };
  // A fixed-position copy of an element, for flights that leave its SVG (which would clip it).
  function ghost(el) {
    const r = el.getBoundingClientRect();
    const w = document.createElement('div');
    w.className = 'td-fx-ghost';
    Object.assign(w.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    if (isSvg(el)) {
      const bb = el.getBBox();
      const s = document.createElementNS(NS, 'svg');
      s.setAttribute('viewBox', `${bb.x} ${bb.y} ${bb.width || 1} ${bb.height || 1}`);
      s.setAttribute('width', r.width); s.setAttribute('height', r.height);
      s.style.overflow = 'visible';
      const c = el.cloneNode(true);
      c.removeAttribute('transform'); c.style.transform = ''; c.removeAttribute('id');
      s.appendChild(c); w.appendChild(s);
    } else {
      const c = el.cloneNode(true);
      c.removeAttribute('id');
      Object.assign(c.style, { width: r.width + 'px', height: r.height + 'px', margin: '0', transform: 'none', position: 'static' });
      w.appendChild(c);
    }
    layer().appendChild(w);
    return w;
  }
  // Fly a ghost of el between two screen points; the real element is hidden meanwhile.
  function flyGhost(el, fromPt, toPt, o) {
    const gEl = ghost(el);
    const here = fx.where(gEl);
    const hide = el.style.visibility;
    el.style.visibility = 'hidden';
    const sx = fromPt.x - here.x, sy = fromPt.y - here.y, ex = toPt.x - here.x, ey = toPt.y - here.y;
    const dist = Math.hypot(ex - sx, ey - sy);
    const apex = o.arc ? o.height != null ? o.height : Math.min(160, 30 + dist * 0.3) : 0;
    const top = Math.min(sy, ey) - apex;
    const pts = [{ x: sx, y: sy }, { x: (sx + ex) / 2, y: top }, { x: ex, y: ey }];
    return timeline((tl) => {
      const g = gs();
      g.set(gEl, { x: sx, y: sy, scale: o.fromScale || 1 });
      const v = { duration: D(o.duration || Math.min(0.75, 0.3 + dist / 1800)), ease: o.ease || 'power1.inOut' };
      if (o.arc) curve(tl, gEl, pts, v); else tl.to(gEl, Object.assign({ x: ex, y: ey }, v), 0);
      if (o.toScale != null) tl.to(gEl, { scale: o.toScale, opacity: o.fade ? 0 : 1, duration: v.duration, ease: 'power1.in' }, 0);
    }).then(() => { gEl.remove(); if (!o.keepHidden) el.style.visibility = hide; });
  }
  // Add a curved path to a timeline: MotionPathPlugin when present, else a quadratic Bézier by hand.
  function curve(tl, target, pts, v) {
    if (window.MotionPathPlugin) {
      tl.to(target, Object.assign({ motionPath: { path: pts, curviness: 1.1 } }, v), 0);
    } else {
      const g = gs(), o = { t: 0 }, [a, c, b] = pts;
      tl.to(o, Object.assign({ t: 1, onUpdate: () => {
        const t = o.t, u = 1 - t;
        g.set(target, { x: u * u * a.x + 2 * u * t * (2 * c.x - (a.x + b.x) / 2) + t * t * b.x, y: u * u * a.y + 2 * u * t * (2 * c.y - (a.y + b.y) / 2) + t * t * b.y });
      } }, v), 0);
    }
  }

  // ---------- move ----------
  // TD.fx.move(el, to, opts) -> Promise<el>
  //   to: an Element (el's centre slides onto its centre), { x, y } (translation in el's own units, like GSAP x/y),
  //       { x, y } with opts.screen (a point on screen), or null with opts.from.
  //   opts.into: true -> append el into `to` (or opts.into = container) and FLIP it from where it was.
  //            Its resting place there is its layout / attribute position (x and y transforms reset to 0).
  //   opts.before: insert before this node instead of appending.
  //   opts.from: Element, screen point or TD.fx.where() result: el is already in its new place (for games that
  //            repaint) and glides in from there. A flight that would leave el's SVG uses a fixed-position copy.
  //   opts.duration (s, default .3), opts.ease, opts.lift (scale at mid-move, default 1.06), opts.sound.
  fx.move = function (el, to, opts) {
    const o = opts || {};
    if (!el) return Promise.resolve(el);
    cue(o.sound);
    const into = o.into ? (isEl(o.into) ? o.into : to) : null;
    if (into) {
      const fromPt = fx.where(el);
      const Flip = window.Flip;
      if (gs() && Flip && !isSvg(el) && !fx.still()) {
        const state = Flip.getState(el);
        if (o.before) into.insertBefore(el, o.before); else into.appendChild(el);
        gs().set(el, { x: 0, y: 0 });
        return run((fin) => Flip.from(state, { duration: D(o.duration || 0.32), ease: o.ease || 'power2.inOut', scale: true, onComplete: fin, onInterrupt: fin })).then(() => el);
      }
      if (o.before) into.insertBefore(el, o.before); else into.appendChild(el);
      setXY(el, 0, 0);
      return fx.move(el, null, Object.assign({}, o, { into: null, from: fromPt, sound: null }));
    }
    if (!to && o.from) {
      const fromPt = fx.where(o.from);
      if (fx.still() || !fromPt) return Promise.resolve(el);
      const r = ownerRect(el);
      if (r && !inside(r, fromPt, 4)) return flyGhost(el, fromPt, fx.where(el), o).then(() => el);
      const end = getXY(el), start = solver(el)(fromPt);
      return held(el, () => lifted(el, start, end, o));
    }
    let end;
    if (isEl(to)) end = solver(el)(fx.where(to));
    else if (to && o.screen) end = solver(el)(to);
    else if (to) end = { x: to.x, y: to.y };
    else return Promise.resolve(el);
    if (!gs()) { setXY(el, end.x, end.y); return Promise.resolve(el); }
    return held(el, () => lifted(el, getXY(el), end, o));
  };
  function lifted(el, start, end, o) {
    const lift = o.lift == null ? 1.06 : o.lift;
    return timeline((tl) => {
      const d = D(o.duration || 0.3);
      tl.fromTo(el, { x: start.x, y: start.y }, { x: end.x, y: end.y, duration: d, ease: o.ease || 'power2.inOut' }, 0);
      if (lift !== 1 && d) {
        tl.to(el, { scale: lift, duration: d / 2, ease: 'power1.out', transformOrigin: '50% 50%', smoothOrigin: false }, 0);
        tl.to(el, { scale: 1, duration: d / 2, ease: 'power1.in' }, d / 2);
      }
    }).then(() => el);
  }

  // ---------- arc ----------
  // TD.fx.arc(el, from, to, opts): el hops along a curve from `from` to `to` (Elements or screen points;
  //   from = null means where el is now). If el's flight would leave its SVG, a fixed copy flies instead.
  // TD.fx.arc({ color, size, html }, from, to, opts): a temporary token (a seed or a shell) flies over the page and
  //   is removed at the end (opts.keep keeps it and the Promise resolves with it).
  // opts: height (px above the higher end, default from the distance), duration, ease, spin (deg), sound (at landing),
  //   scale (size at the top of the hop, default 1.15).
  fx.arc = function (el, from, to, opts) {
    const o = opts || {};
    const toPt = fx.where(to);
    if (!isEl(el)) {
      const tok = el || {};
      const fromPt = fx.where(from) || toPt;
      if (fx.still() || !toPt) { cue(o.sound); return Promise.resolve(null); }
      const size = tok.size || 16;
      const t = document.createElement('div');
      t.className = 'td-fx-token' + (tok.cls ? ' ' + tok.cls : '');
      Object.assign(t.style, { width: size + 'px', height: size + 'px', marginLeft: -size / 2 + 'px', marginTop: -size / 2 + 'px' });
      if (tok.html) t.innerHTML = tok.html; else t.style.background = tok.color || '#7a4a22';
      layer().appendChild(t);
      const dist = Math.hypot(toPt.x - fromPt.x, toPt.y - fromPt.y);
      const apex = o.height != null ? o.height : Math.min(160, 24 + dist * 0.32);
      const pts = [fromPt, { x: (fromPt.x + toPt.x) / 2, y: Math.min(fromPt.y, toPt.y) - apex }, toPt];
      return timeline((tl) => {
        const d = D(o.duration || Math.min(0.8, 0.32 + dist / 1600));
        gs().set(t, { x: fromPt.x, y: fromPt.y });
        curve(tl, t, pts, { duration: d, ease: o.ease || 'power1.inOut' });
        const s = o.scale == null ? 1.15 : o.scale;
        tl.to(t, { scale: s, duration: d / 2, ease: 'sine.out' }, 0).to(t, { scale: 1, duration: d / 2, ease: 'sine.in' }, d / 2);
        if (o.spin) tl.to(t, { rotation: o.spin, duration: d, ease: 'none' }, 0);
      }).then(() => { cue(o.sound); if (o.keep) return t; t.remove(); return null; });
    }
    const fromPt = from ? fx.where(from) : fx.where(el);
    if (!toPt) return Promise.resolve(el);
    if (!gs()) { setXY(el, ...Object.values(solver(el)(toPt))); cue(o.sound); return Promise.resolve(el); }
    const dist = Math.hypot(toPt.x - fromPt.x, toPt.y - fromPt.y);
    const apex = o.height != null ? o.height : Math.min(160, 24 + dist * 0.32);
    const r = ownerRect(el);
    if (r && !fx.still() && (!inside(r, fromPt, 4) || !inside(r, toPt, 4) || Math.min(fromPt.y, toPt.y) - apex < r.top - 4)) {
      // Leaves the SVG: fly a copy over the page, then put el at the end point.
      const end = solver(el)(toPt);
      return flyGhost(el, fromPt, toPt, Object.assign({ arc: true }, o)).then(() => held(el, () => setXY(el, end.x, end.y))).then(() => { cue(o.sound); return el; });
    }
    const sol = solver(el);
    hold(el);
    const pts = [fromPt, { x: (fromPt.x + toPt.x) / 2, y: Math.min(fromPt.y, toPt.y) - apex }, toPt].map(sol);
    return timeline((tl) => {
      const d = D(o.duration || Math.min(0.8, 0.32 + dist / 1600));
      gs().set(el, pts[0]);
      curve(tl, el, pts, { duration: d, ease: o.ease || 'power1.inOut' });
      const s = o.scale == null ? 1.15 : o.scale;
      tl.to(el, { scale: s, duration: d / 2, ease: 'sine.out', transformOrigin: '50% 50%', smoothOrigin: false }, 0).to(el, { scale: 1, duration: d / 2, ease: 'sine.in' }, d / 2);
      if (o.spin) tl.to(el, { rotation: '+=' + o.spin, duration: d, ease: 'none' }, 0);
    }).then(() => { release(el); cue(o.sound); return el; });
  };

  // ---------- small effects ----------
  // TD.fx.pop(el, { scale = 1.14, sound }): a quick swell and back (a score changed, a choice made).
  fx.pop = function (el, opts) {
    const o = opts || {};
    cue(o.sound);
    if (!el || !gs()) return Promise.resolve(el);
    return held(el, () => timeline((tl) => {
      tl.to(el, { scale: o.scale || 1.14, duration: D(0.11), ease: 'power2.out', transformOrigin: '50% 50%', smoothOrigin: false })
        .to(el, { scale: 1, duration: D(0.16), ease: 'power2.inOut' });
    })).then(() => el);
  };
  // TD.fx.land(el, { sound }): a piece settles onto the board (from a little larger and lighter).
  fx.land = function (el, opts) {
    const o = opts || {};
    cue(o.sound);
    if (!el || !gs()) return Promise.resolve(el);
    return held(el, () => tween(el, { scale: 1, opacity: 1, duration: 0.28, ease: 'back.out(1.6)', transformOrigin: '50% 50%', smoothOrigin: false }, { scale: 1.22, opacity: 0.35 })).then(() => el);
  };
  // TD.fx.capture(el, toTray?, { remove, sound }): the piece leaves the board. With a tray (an Element) it flies there
  //   and shrinks, then the tray gives a small pop. End state: el hidden (visibility hidden, opacity 0); remove: true
  //   takes it out of the DOM instead. into: true (HTML pieces only) moves it into the tray and keeps it visible.
  fx.capture = function (el, toTray, opts) {
    const o = opts || {};
    if (!el) return Promise.resolve(el);
    cue(o.sound === undefined ? 'capture' : o.sound);
    const end = () => {
      if (o.remove) el.remove(); else setProps(el, { autoAlpha: 0 });
      return el;
    };
    if (toTray && o.into && !isSvg(el)) {
      return fx.move(el, toTray, { into: true, duration: 0.42 }).then(() => (toTray && fx.pop(toTray, { scale: 1.06 }))).then(() => el);
    }
    if (fx.still()) return held(el, end);
    if (toTray) {
      return flyGhost(el, fx.where(el), fx.where(toTray), { arc: true, height: 40, duration: 0.45, toScale: 0.55, keepHidden: true })
        .then(() => { end(); el.style.visibility = o.remove ? '' : 'hidden'; return fx.pop(toTray, { scale: 1.06 }); }).then(() => el);
    }
    return held(el, () => tween(el, { scale: 0.6, opacity: 0, duration: 0.32, ease: 'power2.in', transformOrigin: '50% 50%', smoothOrigin: false })).then(end);
  };
  // TD.fx.shake(el, { px = 5 }): a small, slow "not there" wobble that ends exactly where it started.
  fx.shake = function (el, opts) {
    const o = opts || {};
    if (!el || fx.still()) return Promise.resolve(el);
    cue(o.sound);
    const px = (o.px || 5) / fx.pxScale(el), x0 = getXY(el).x;
    return held(el, () => timeline((tl) => {
      [-1, 0.8, -0.5, 0.25, 0].forEach((k, i) => tl.to(el, { x: x0 + k * px, duration: D(i === 0 ? 0.06 : 0.08), ease: 'sine.inOut' }));
    })).then(() => el);
  };
  // TD.fx.glowLine(els, color, { gap = .14, sound }): a winning line lights up one piece after another and stays lit
  //   until the game repaints or TD.fx.unglow(scope) is called. SVG pieces get a ring drawn beside them (works in a
  //   rotated board); HTML elements get the class td-fx-glow.
  fx.glowLine = function (els, color, opts) {
    const o = opts || {};
    const list = Array.from(els || []).filter(Boolean);
    const col = color || '#f2b632';
    const light = (el) => {
      if (!el.isConnected) return [];
      if (isSvg(el)) {
        const halo = mark(el, 'td-fx-glowmark td-fx-halo', col, true);
        const ring = mark(el, 'td-fx-glowmark', col, false);
        return [halo, ring];
      }
      el.classList.add('td-fx-glow'); el.style.setProperty('--td-glow', col);
      return [el];
    };
    if (fx.still()) { list.forEach(light); return Promise.resolve(list); }
    const steps = list.map((el, i) => () => {
      const ms = light(el);
      if (i === list.length - 1) cue(o.sound);
      if (!el.isConnected) return null;
      return Promise.all([fx.pop(el, { scale: 1.1 }), ...ms.filter((m) => m && m !== el).map((m) => tween(m, { opacity: 1, duration: 0.2 }, { opacity: 0 }))]);
    });
    // opts.total (seconds): light the whole line within this time, however long it is (staggered starts).
    if (o.total && list.length > 1) {
      const step = (o.total * 1000) / list.length;
      return Promise.all(steps.map((s, i) => fx.wait(i * step).then(s))).then(() => list);
    }
    return fx.sequence(steps.flatMap((s, i) => (i ? [(o.gap || 0.14) * 1000, s] : [s]))).then(() => list);
  };
  fx.unglow = function (scope) {
    const root = scope || document;
    root.querySelectorAll('.td-fx-glowmark').forEach((m) => m.remove());
    root.querySelectorAll('.td-fx-glow').forEach((e) => e.classList.remove('td-fx-glow'));
  };
  // A ring (or halo) beside an SVG element, in the same coordinate system and transform. Used by glowLine and drag.
  function mark(el, cls, color, behind, inset) {
    let bb;
    try { bb = el.getBBox(); } catch (e) { return null; }
    const tag = el.tagName.toLowerCase();
    const round = tag === 'circle' || tag === 'ellipse' || el.getAttribute('data-td-shape') === 'circle';
    const m = document.createElementNS(NS, round ? 'circle' : 'rect');
    const pad = Math.max(bb.width, bb.height) * (inset ? -0.06 : 0.04);
    if (round) {
      m.setAttribute('cx', bb.x + bb.width / 2); m.setAttribute('cy', bb.y + bb.height / 2);
      m.setAttribute('r', Math.max(bb.width, bb.height) / 2 + pad);
    } else {
      m.setAttribute('x', bb.x - pad); m.setAttribute('y', bb.y - pad);
      m.setAttribute('width', bb.width + 2 * pad); m.setAttribute('height', bb.height + 2 * pad);
      m.setAttribute('rx', Math.min(bb.width, bb.height) * 0.18);
    }
    const tr = el.getAttribute('transform');
    if (tr) m.setAttribute('transform', tr);
    if (el.style.transform) m.style.transform = el.style.transform;
    m.setAttribute('class', cls);
    m.setAttribute('vector-effect', 'non-scaling-stroke');
    m.setAttribute('pointer-events', 'none');
    m.setAttribute('aria-hidden', 'true');
    m.style.setProperty('--td-glow', color);
    if (!el.parentNode) return null; // the piece was removed (Take back, repaint) before it could glow
    el.parentNode.insertBefore(m, behind ? el : el.nextSibling);
    return m;
  }

  // TD.fx.burst(x, y, color, { n = 10, spread = 46 }) or TD.fx.burst(el, color): a few soft dots drift out and fade
  //   (about 700 ms, no flashing). Nothing is drawn with reduced motion.
  fx.burst = function (x, y, color, opts) {
    if (isEl(x)) { const p = fx.where(x); opts = color; color = y; x = p.x; y = p.y; }
    const o = opts || {};
    if (fx.still()) return Promise.resolve();
    const n = o.n || 10, spread = o.spread || 46;
    const box = document.createElement('div');
    box.className = 'td-fx-burst';
    box.style.setProperty('--td-burst', color || '#f2b632');
    Object.assign(box.style, { left: x + 'px', top: y + 'px' });
    const dots = [];
    for (let i = 0; i < n; i++) {
      const d = document.createElement('i');
      d.className = 'td-fx-dot' + (i % 3 === 2 ? ' light' : '');
      const s = 5 + (i % 3) * 2;
      Object.assign(d.style, { width: s + 'px', height: s + 'px', marginLeft: -s / 2 + 'px', marginTop: -s / 2 + 'px' });
      box.appendChild(d); dots.push(d);
    }
    layer().appendChild(box);
    return timeline((tl) => {
      dots.forEach((d, i) => {
        const a = (i / n) * Math.PI * 2 + (i % 2 ? 0.25 : -0.1), r = spread * (0.6 + ((i * 37) % 10) / 25);
        tl.fromTo(d, { x: 0, y: 0, scale: 0.6, opacity: 0.95 }, { x: Math.cos(a) * r, y: Math.sin(a) * r, scale: 1, duration: D(0.62), ease: 'power2.out' }, 0);
        tl.to(d, { opacity: 0, duration: D(0.4), ease: 'power1.in' }, D(0.3));
      });
    }).then(() => box.remove());
  };

  // TD.fx.count(el, from, to, { duration, format }): numbers roll from one value to the next. End: el shows `to`.
  fx.count = function (el, from, to, opts) {
    const o = opts || {};
    const fmt = o.format || ((v) => String(Math.round(v)));
    if (!el) return Promise.resolve();
    if (fx.still() || from === to) { el.textContent = fmt(to); return Promise.resolve(); }
    const obj = { v: from };
    el.textContent = fmt(from);
    return tween(obj, { v: to, duration: o.duration || Math.min(0.8, 0.18 + Math.abs(to - from) * 0.035), ease: 'power1.out', onUpdate: () => { el.textContent = fmt(obj.v); } })
      .then(() => { el.textContent = fmt(to); });
  };

  // ---------- sequencing ----------
  // TD.fx.wait(ms): a pause that TD.fx.skip() ends early.
  fx.wait = function (ms) {
    if (fx.still() || !ms) return Promise.resolve();
    const g = gs();
    // An empty tween, not delayedCall: a delayedCall reports duration() 0, which run() would finish at once.
    // Frames can be throttled (Low Power Mode, a half-hidden tab): a wall-clock timer ends the wait on time anyway.
    if (g) return run((fin) => { const tw = g.to({}, { duration: D(ms / 1000), onComplete: fin, onInterrupt: fin }); setTimeout(() => { if (tw.isActive() || tw.progress() < 1) tw.progress(1); }, D(ms / 1000) * 1000 + 120); return tw; });
    return new Promise((res) => { const t = { fire: () => { clearTimeout(t.id); timers.delete(t); res(); } }; t.id = setTimeout(t.fire, ms); timers.add(t); });
  };
  // TD.fx.sequence(steps) -> Promise. Steps run one after another; each is a function returning a Promise (or not),
  //   a number (a pause in ms), a Promise, or an array of those run together. After TD.fx.skip() the remaining steps
  //   run with every effect at its end state, so the game state still comes out right.
  fx.sequence = async function (steps) {
    const gen = skipGen;
    const start = (s) => {
      if (s == null) return null;
      if (typeof s === 'number') return fx.wait(s);
      if (Array.isArray(s)) return Promise.all(s.map(start));
      if (typeof s === 'function') return s();
      return s;
    };
    for (const s of steps || []) {
      const fast = skipGen !== gen;
      let r;
      if (fast) instant++;
      try { r = start(s); } finally { if (fast) instant--; }
      await r;
    }
  };
  // TD.fx.skip(): finish everything that is moving now (for a Skip button or Take back). Promises resolve at once.
  fx.skip = function () {
    skipGen++;
    quietCues++;
    instant++;
    try {
      let guard = 0;
      while (live.size && guard++ < 20) for (const a of Array.from(live)) { live.delete(a); try { a.progress(1); } catch (e) { /* gone */ } }
      for (const t of Array.from(timers)) t.fire();
      for (const v of Array.from(views)) { try { v.skipTransition(); } catch (e) { /* done */ } }
    } finally { quietCues--; instant--; }
  };
  fx.busy = () => live.size + timers.size + views.size > 0;
  // TD.fx.endCard(show, { min = 900, max = 2500 }) -> ready(): call it at the winning tap. Call ready() when the win
  //   glow is done; show() runs once, at least min ms after the winning tap, and at the latest max ms after it even
  //   if frames are throttled and ready() comes late.
  fx.endCard = function (show, opts) {
    const o = opts || {}, t0 = performance.now(), min = o.min == null ? 900 : o.min;
    let fired = false;
    const fire = () => { if (fired) return; fired = true; clearTimeout(cap); try { show(); } catch (e) { console.error(e); } };
    const cap = setTimeout(fire, o.max || 2500);
    return () => { const wait = min - (performance.now() - t0); if (wait > 0) setTimeout(fire, wait); else fire(); };
  };
  // TD.fx.budget(ms) -> { cancel() }: a wall-clock deadline for a long effect. When ms pass, TD.fx.skip() lands
  //   everything at once. Frame-driven caps run long on slow devices; this one does not.
  fx.budget = function (ms) {
    const id = setTimeout(() => fx.skip(), ms);
    return { cancel() { clearTimeout(id); } };
  };

  // ---------- view transitions ----------
  // TD.fx.transition(updateFn) -> Promise: cross-fades the page from before to after updateFn (screen changes).
  fx.transition = function (fn) {
    if (!document.startViewTransition || fx.still()) { fn(); return Promise.resolve(); }
    let vt;
    try { vt = document.startViewTransition(() => fn()); } catch (e) { fn(); return Promise.resolve(); }
    views.add(vt);
    return vt.updateCallbackDone.then(() => vt.finished.catch(() => {})).finally(() => views.delete(vt));
  };

  // ---------- drag ----------
  // TD.fx.drag(el, opts) -> { kill(), enable(), disable(), draggable }
  //   targets: Elements, a NodeList, a selector (looked up in opts.root or document) or a function, read at drag start.
  //   legal(target, el) -> bool, or an array of the legal targets (default: all targets).
  //   onHover(target | null, el), onDrop(target, el) (return false to send the piece back), onCancel(el),
  //   onStart(el), bounds (Element or rect: keeps the piece on that player's half), threshold (px before a drag
  //   starts, default 6: a tap below this stays an ordinary click), snap (default true), magnet (default true: a drop
  //   near a legal target counts), raise (default true: SVG pieces move to the top of their group while dragged),
  //   handle (an Element the drag starts from instead of el, e.g. a tap layer over the board), clickables (default:
  //   true when el is a <button> or <a>, so buttons can be dragged).
  // Every legal target gets a soft pulsing ring while dragging; the one under the piece turns gold. Several pieces
  // can be dragged at once with different fingers. Works inside boards turned 180° with CSS or SVG transforms.
  const drags = new Set();
  // A drag (dropped or sent back) must not also count as a tap: swallow clicks for a moment after it ends.
  let swallowClicksUntil = 0;
  // Draggable swallows the real click on a tapped piece and sends its own synthetic click at (0, 0). Games that read
  // the tap position (e.clientX/Y) then see a tap off the board. Re-send that click with the finger's real position.
  let lastUp = null;
  document.addEventListener('pointerup', (e) => { lastUp = { x: e.clientX, y: e.clientY, t: performance.now() }; }, true);
  document.addEventListener('click', (e) => {
    if (!e.isTrusted && !e.tdFixed && e.clientX === 0 && e.clientY === 0 && lastUp && performance.now() - lastUp.t < 1500) {
      e.stopImmediatePropagation(); e.preventDefault();
      const ev = new MouseEvent('click', { bubbles: true, cancelable: true, view: window, clientX: lastUp.x, clientY: lastUp.y, screenX: lastUp.x, screenY: lastUp.y });
      ev.tdFixed = true;
      e.target.dispatchEvent(ev);
      return;
    }
    if (performance.now() < swallowClicksUntil) { swallowClicksUntil = 0; e.stopPropagation(); e.preventDefault(); }
  }, true);
  fx.drag = function (el, opts) {
    const o = opts || {};
    const g = gs(), Drag = window.Draggable;
    for (const d of Array.from(drags)) if (!d.el.isConnected || d.el === el) d.kill();
    const stub = { el, kill() {}, enable() {}, disable() {}, draggable: null, active: false };
    if (!g || !Drag || !el) return stub;
    let start = null, list = [], hover = null, marks = new Map(), dragging = false;
    const resolveTargets = () => {
      const t = typeof o.targets === 'function' ? o.targets(el) : o.targets;
      if (!t) return [];
      if (typeof t === 'string') return Array.from((o.root || document).querySelectorAll(t));
      return Array.from(t.length != null ? t : [t]).filter(Boolean);
    };
    const isLegal = (t) => (typeof o.legal === 'function' ? !!o.legal(t, el) : Array.isArray(o.legal) ? o.legal.includes(t) : true);
    const showMarks = () => {
      for (const t of list) {
        t.classList.add('td-fx-legal');
        if (o.color) t.style.setProperty('--td-legal', o.color); // rings in the mover's colour
        if (isSvg(t)) { const m = mark(t, 'td-fx-mark', o.color || '#2a9d8f', false, true); if (m) { if (o.color) m.style.setProperty('--td-legal', o.color); marks.set(t, m); } }
      }
    };
    const clearMarks = () => {
      for (const t of list) { t.classList.remove('td-fx-legal', 'td-fx-hover'); if (o.color) t.style.removeProperty('--td-legal'); }
      marks.forEach((m) => m.remove()); marks.clear();
    };
    const setHover = (t) => {
      if (t === hover) return;
      if (hover) { hover.classList.remove('td-fx-hover'); const m = marks.get(hover); if (m) m.classList.remove('hover'); }
      hover = t;
      if (t) { t.classList.add('td-fx-hover'); const m = marks.get(t); if (m) m.classList.add('hover'); cue(o.hoverSound === undefined ? null : o.hoverSound); }
      if (o.onHover) o.onHover(t, el);
    };
    let rects = [], c0 = null, p0 = null, touch = false, off = { x: 0, y: 0 };
    // On touch the lifted piece is drawn about 28 px toward the far edge (o.fingerLift, 0 turns it off), so the finger
    // does not hide it. The shift is in the piece's own frame: up for the near seat, down on a board turned 180°.
    // Targets are then read where the piece is drawn, not under the finger.
    const fingerLift = () => {
      const px = o.fingerLift != null ? +o.fingerLift : 28;
      off = { x: 0, y: 0 };
      if (!touch || !px) return;
      const a = fx.where(el);
      el.style.translate = '0 ' + -px + 'px';
      const b = fx.where(el);
      off = { x: b.x - a.x, y: b.y - a.y };
    };
    const unlift = () => { if (el.style.translate) el.style.translate = ''; off = { x: 0, y: 0 }; };
    // Where the piece's centre is now: its centre at press plus how far the pointer has moved (no ticker lag).
    const pick = (d) => {
      const p = d && c0 && p0 ? { x: c0.x + d.pointerX - p0.x + off.x, y: c0.y + d.pointerY - p0.y + off.y } : fx.where(el);
      if (isEl(o.bounds)) { const b = o.bounds.getBoundingClientRect(); p.x = Math.max(b.left, Math.min(b.right, p.x)); p.y = Math.max(b.top, Math.min(b.bottom, p.y)); }
      let best = null, bd = Infinity;
      for (const { t, r, c } of rects) {
        const pad = Math.min(r.width, r.height) * 0.15;
        const d = Math.hypot(p.x - c.x, p.y - c.y);
        const within = p.x >= r.left - pad && p.x <= r.right + pad && p.y >= r.top - pad && p.y <= r.bottom + pad;
        const near = o.magnet !== false && d < Math.max(r.width, r.height) * 0.75;
        if ((within || near) && d < bd) { bd = d; best = t; }
      }
      return best;
    };
    const back = () => {
      cue(o.cancelSound === undefined ? null : o.cancelSound);
      return timeline((tl) => {
        tl.to(el, { x: start.x, y: start.y, scale: 1, duration: D(0.26), ease: 'power2.out' });
      }).then(() => { inst.update(); return fx.shake(el, { px: 4 }); }).then(() => { release(el); dropZ(); if (o.onCancel) o.onCancel(el); });
    };
    // While dragged, an HTML piece sits above the board (z 60) but below pass covers (100) and guides (110).
    let prevZ = null, prevPos = null, lifted = false;
    const liftZ = () => {
      if (isSvg(el) || lifted) return; lifted = true;
      prevZ = el.style.zIndex; prevPos = el.style.position;
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      el.style.zIndex = '60';
    };
    const dropZ = () => { if (!lifted) return; lifted = false; el.style.zIndex = prevZ || ''; el.style.position = prevPos || ''; };
    const inst = Drag.create(el, {
      type: 'x,y',
      minimumMovement: o.threshold || 6,
      bounds: o.bounds || null,
      // handle: start the drag from another element (a tap layer over the pieces); the piece still moves.
      trigger: o.handle || undefined,
      // Buttons and links don't drag by default in Draggable; pieces drawn as buttons need this.
      dragClickables: o.clickables != null ? !!o.clickables : (el.tagName === 'BUTTON' || el.tagName === 'A'),
      zIndexBoost: false, // Draggable's boost leaves a pressed piece at z-index 1000, above covers and end cards
      onPress() {
        start = getXY(el); c0 = fx.where(el); p0 = { x: this.pointerX, y: this.pointerY };
        const ev = this.pointerEvent;
        touch = !!(ev && (ev.pointerType === 'touch' || /^touch/.test(ev.type || '')));
      },
      onDragStart() {
        dragging = true;
        hold(el);
        liftZ();
        list = resolveTargets().filter(isLegal);
        rects = list.map((t) => { const r = t.getBoundingClientRect(); return { t, r, c: centerOf(r) }; });
        showMarks();
        el.classList.add('td-fx-dragging');
        if (isSvg(el) && o.raise !== false && el.parentNode && el.parentNode.lastChild !== el) el.parentNode.appendChild(el);
        fingerLift();
        g.to(el, { scale: o.liftScale || 1.12, duration: D(0.12), ease: 'power2.out', transformOrigin: '50% 50%', smoothOrigin: false, overwrite: 'auto' });
        cue(o.pickSound === undefined ? 'pick' : o.pickSound);
        if (o.onStart) o.onStart(el);
      },
      onDrag() { setHover(pick(this)); },
      onDragEnd() {
        dragging = false;
        swallowClicksUntil = performance.now() + 350; // the browser may send a click for the finger that dragged
        const t = pick(this);
        unlift();
        setHover(null);
        clearMarks();
        el.classList.remove('td-fx-dragging');
        if (!t) { back(); return; }
        const done = () => {
          dropZ();
          const r = o.onDrop ? o.onDrop(t, el) : undefined;
          Promise.resolve(r).then((ok) => { if (ok === false && el.isConnected) back(); });
        };
        if (o.snap === false) { g.to(el, { scale: 1, duration: D(0.12) }); release(el); done(); return; }
        cue(o.dropSound === undefined ? 'place' : o.dropSound);
        const end = solver(el)(fx.where(t));
        timeline((tl) => { tl.to(el, { x: end.x, y: end.y, scale: 1, duration: D(0.14), ease: 'power2.out' }); })
          .then(() => { inst.update(); release(el); done(); });
      },
    })[0];
    el.setAttribute('data-td-drag', '');
    const ctl = {
      el, draggable: inst, get active() { return dragging; },
      kill() { clearMarks(); unlift(); el.classList.remove('td-fx-dragging'); el.removeAttribute('data-td-drag'); try { inst.kill(); } catch (e) { /* gone */ } drags.delete(ctl); },
      enable() { inst.enable(); }, disable() { inst.disable(); },
    };
    drags.add(ctl);
    return ctl;
  };
  // TD.fx.undrag(scope): stop dragging for every piece inside scope (default: pieces no longer on the page).
  fx.undrag = function (scope) {
    for (const d of Array.from(drags)) if (!d.el.isConnected || (scope && scope.contains(d.el))) d.kill();
  };

  // ---------- dice ----------
  // TD.fx.dice(container, n, { values, seed, onSettled, size, from: 'left'|'right'|'top'|'bottom', sound })
  //   -> Promise<values>. Dice tumble across the container (it becomes a small felt tray) and settle in about a
  //   second, showing `values` if given, else values from `seed`, else random ones. Matter.js is loaded on first use;
  //   without it a simpler built-in tumble runs. Reduced motion: the dice appear with their values at once.
  // TD.fx.matterSrc: where Matter.js is loaded from. Set it to null (e.g. in the one-file download, which has no
  // vendor folder) to use the built-in tumble straight away.
  fx.matterSrc = BASE + 'vendor/matter.min.js';
  fx.preload = () => loadMatter();
  let matterP = null;
  function loadMatter() {
    if (window.Matter) return Promise.resolve(window.Matter);
    if (!fx.matterSrc) return Promise.resolve(null);
    if (matterP) return matterP;
    matterP = new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = fx.matterSrc;
      const t = setTimeout(() => resolve(null), 1500);
      s.onload = () => { clearTimeout(t); resolve(window.Matter || null); };
      s.onerror = () => { clearTimeout(t); matterP = null; resolve(null); };
      document.head.appendChild(s);
    });
    return matterP;
  }
  const rng = (seed) => { let a = (seed >>> 0) || 1; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const PIPS = { 1: [[50, 50]], 2: [[27, 27], [73, 73]], 3: [[27, 27], [50, 50], [73, 73]], 4: [[27, 27], [73, 27], [27, 73], [73, 73]],
    5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]], 6: [[27, 25], [73, 25], [27, 50], [73, 50], [27, 75], [73, 75]] };
  const faceSvg = (v) => `<svg viewBox="0 0 100 100" aria-hidden="true">${PIPS[v].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9.5"/>`).join('')}</svg>`;
  const trays = new WeakMap();
  fx.dice = function (container, n, opts) {
    const o = opts || {};
    n = Math.max(1, Math.min(6, n || 1));
    const R = o.seed != null ? rng(o.seed) : Math.random;
    const values = o.values ? o.values.slice(0, n) : [];
    while (values.length < n) values.push(1 + Math.floor(R() * 6));
    const prev = trays.get(container);
    if (prev) prev.finish();
    container.classList.add('td-dice-tray');
    container.querySelectorAll(':scope > .td-die').forEach((d) => d.remove());
    const W = container.clientWidth || 300, H = container.clientHeight || 130;
    const S = o.size || Math.round(Math.max(36, Math.min(64, W / (n + 2.2), H * 0.46)));
    const dice = values.map((v) => {
      const d = document.createElement('div');
      d.className = 'td-die';
      d.setAttribute('role', 'img');
      Object.assign(d.style, { width: S + 'px', height: S + 'px' });
      if (o.color) d.style.background = o.color;
      container.appendChild(d);
      return d;
    });
    container.setAttribute('aria-label', 'Dice: ' + values.join(' and '));
    const put = (d, x, y, a, s, v) => {
      d.style.transform = `translate(${x - S / 2}px, ${y - S / 2}px) rotate(${a}rad)` + (s && s !== 1 ? ` scale(${s})` : '');
      if (v && d.__v !== v) { d.__v = v; d.innerHTML = faceSvg(v); d.setAttribute('aria-label', String(v)); }
    };
    // Resting row (also the reduced-motion end state).
    const rest = values.map((_, i) => ({ x: W / 2 + (i - (n - 1) / 2) * S * 1.35, y: H / 2 }));
    const settle = () => { dice.forEach((d, i) => put(d, rest[i].x, rest[i].y, 0, 1, values[i])); };
    const finishWith = () => { if (o.onSettled) o.onSettled(values.slice()); return values.slice(); };
    if (fx.still()) { settle(); return Promise.resolve(finishWith()); }
    cue(o.sound === undefined ? 'roll' : o.sound);
    const ctl = { finish() { if (ctl.anim) ctl.anim.progress(1); } };
    trays.set(container, ctl);
    return loadMatter().then((M) => {
      const frames = simulate(M, { W, H, S, n, R, from: o.from || 'left', rest });
      // Faces: change each time a die has rolled about one side length; the last change shows its value.
      dice.forEach((d, i) => {
        const fr = frames.map((f) => f[i]);
        let dist = 0, face = 1 + Math.floor(R() * 6);
        const changes = [];
        for (let k = 1; k < fr.length; k++) {
          dist += Math.hypot(fr[k].x - fr[k - 1].x, fr[k].y - fr[k - 1].y) + Math.abs(fr[k].a - fr[k - 1].a) * S * 0.3;
          if (dist > S * 0.85 && k < fr.length - 16) { dist = 0; changes.push(k); }
        }
        if (changes.length < 2) changes.push(4, 12);
        const ks = Array.from(new Set(changes)).sort((a, b) => a - b), last = ks[ks.length - 1];
        for (let k = 0; k < fr.length; k++) {
          if (ks.includes(k)) {
            if (k === last) face = values[i];
            else { let f = face; while (f === face || (ks.indexOf(k) === ks.length - 2 && f === values[i])) f = 1 + Math.floor(R() * 6); face = f; }
          }
          fr[k].v = face;
        }
      });
      const total = frames.length;
      const proxy = { t: 0 };
      const show = () => {
        const k = Math.min(total - 1, Math.floor(proxy.t * (total - 1) + 0.0001));
        const f = frames[k], lift = proxy.t < 0.3 ? 1 + 0.16 * (1 - proxy.t / 0.3) : 1;
        dice.forEach((d, i) => put(d, f[i].x, f[i].y, f[i].a, lift, f[i].v));
      };
      let clickAt = frames.hits.slice(0, 3), ci = 0;
      return run((fin) => {
        const tw = gs().to(proxy, { t: 1, duration: D(total / 60), ease: 'none', onUpdate: () => {
          show();
          while (ci < clickAt.length && proxy.t * (total - 1) >= clickAt[ci]) { ci++; cue('wood-click'); }
        }, onComplete: fin, onInterrupt: fin });
        ctl.anim = tw;
        return tw;
      }).then(() => { proxy.t = 1; show(); dice.forEach((d, i) => put(d, frames[total - 1][i].x, frames[total - 1][i].y, frames[total - 1][i].a, 1, values[i])); trays.delete(container); return finishWith(); });
    });
  };
  // Pre-simulates the throw (Matter.js when loaded, else a small built-in model) so the animation has a fixed length
  // and Skip can jump to the end. Returns frames[k][i] = { x, y, a } and frames.hits (frame numbers of knocks).
  function simulate(M, c) {
    const { W, H, S, n, R } = c;
    const STEPS = 62, out = [], hits = [];
    const starts = [];
    for (let i = 0; i < n; i++) {
      const lane = (i + 0.5) / n;
      const p = c.from === 'right' ? { x: W - S * 0.7, y: H * (0.25 + 0.5 * lane) } : c.from === 'top' ? { x: W * (0.2 + 0.6 * lane), y: S * 0.7 }
        : c.from === 'bottom' ? { x: W * (0.2 + 0.6 * lane), y: H - S * 0.7 } : { x: S * 0.7, y: H * (0.25 + 0.5 * lane) };
      const dir = c.from === 'right' ? [-1, 0] : c.from === 'top' ? [0, 1] : c.from === 'bottom' ? [0, -1] : [1, 0];
      const along = c.from === 'top' || c.from === 'bottom' ? H : W;
      const sp = along * (0.024 + 0.012 * R());
      starts.push({ x: p.x, y: p.y, vx: dir[0] * sp + (R() - 0.5) * sp * 0.5, vy: dir[1] * sp + (R() - 0.5) * sp * 0.5, w: (R() < 0.5 ? -1 : 1) * (0.18 + 0.2 * R()) });
    }
    if (M) {
      const { Engine, Bodies, Composite, Body, Events } = M;
      const eng = Engine.create({ gravity: { x: 0, y: 0, scale: 0 } });
      const T = 80;
      const walls = [Bodies.rectangle(W / 2, -T / 2, W + 2 * T, T, { isStatic: true }), Bodies.rectangle(W / 2, H + T / 2, W + 2 * T, T, { isStatic: true }),
        Bodies.rectangle(-T / 2, H / 2, T, H + 2 * T, { isStatic: true }), Bodies.rectangle(W + T / 2, H / 2, T, H + 2 * T, { isStatic: true })];
      const bodies = starts.map((s) => {
        const b = Bodies.rectangle(s.x, s.y, S, S, { chamfer: { radius: S * 0.16 }, restitution: 0.42, friction: 0.08, frictionAir: 0.045, density: 0.002 });
        Body.setAngle(b, R() * Math.PI);
        Body.setVelocity(b, { x: s.vx, y: s.vy }); Body.setAngularVelocity(b, s.w);
        return b;
      });
      Composite.add(eng.world, walls.concat(bodies));
      let step = 0;
      Events.on(eng, 'collisionStart', (e) => {
        if (e.pairs.some((p) => Math.hypot(p.bodyA.velocity.x - p.bodyB.velocity.x, p.bodyA.velocity.y - p.bodyB.velocity.y) > 2.5) && (!hits.length || step - hits[hits.length - 1] > 5)) hits.push(step);
      });
      for (step = 0; step < STEPS; step++) {
        if (step > 34) bodies.forEach((b) => { Body.setVelocity(b, { x: b.velocity.x * 0.86, y: b.velocity.y * 0.86 }); Body.setAngularVelocity(b, b.angularVelocity * 0.82); });
        Engine.update(eng, 1000 / 60);
        out.push(bodies.map((b) => ({ x: b.position.x, y: b.position.y, a: b.angle })));
      }
      Composite.clear(eng.world, false); Engine.clear(eng);
    } else {
      const st = starts.map((s) => Object.assign({ a: R() * Math.PI }, s));
      for (let step = 0; step < STEPS; step++) {
        const f = step > 34 ? 0.86 : 0.955;
        st.forEach((s) => {
          s.x += s.vx; s.y += s.vy; s.a += s.w; s.vx *= f; s.vy *= f; s.w *= f;
          const m = S * 0.6;
          if (s.x < m || s.x > W - m) { s.vx = -s.vx * 0.5; s.x = Math.max(m, Math.min(W - m, s.x)); if (!hits.length || step - hits[hits.length - 1] > 5) hits.push(step); }
          if (s.y < m || s.y > H - m) { s.vy = -s.vy * 0.5; s.y = Math.max(m, Math.min(H - m, s.y)); }
        });
        out.push(st.map((s) => ({ x: s.x, y: s.y, a: s.a })));
      }
    }
    // Square the dice up over the last frames, and keep them inside the tray.
    const last = out[STEPS - 1], K = 16;
    last.forEach((d, i) => {
      const q = Math.PI / 2, target = Math.round(d.a / q) * q, da = target - d.a;
      const m = S * 0.62;
      const tx = Math.max(m, Math.min(W - m, d.x)), ty = Math.max(m, Math.min(H - m, d.y));
      for (let k = STEPS - K; k < STEPS; k++) {
        const t = (k - (STEPS - K) + 1) / K, e = t * t * (3 - 2 * t);
        out[k][i].a += da * e;
        out[k][i].x += (tx - last[i].x) * e; out[k][i].y += (ty - last[i].y) * e;
      }
    });
    out.hits = hits;
    return out;
  }

  // ---------- sound ----------
  // TD.sound(name, { volume }) plays a short, quiet sound made in code. Names: tap, wood-click, pick, place, slide,
  // capture, splash, boom-soft, chime, pop, page, nope, roll, win-soft, bell. It plays only when TD.sound.enabled()
  // (or with { force: true }: the timer's bell, which has its own switch).
  // Quiet carriage: TD.sound.QUIET_CARRIAGE (default true) keeps sound off each session until someone turns it on
  // with TD.sound.setOn(true). TD.muted() (core.js) still turns everything off.
  const SKEY = 'td:sound-session';
  let ctx = null, master = null, noiseBuf = null;
  const audio = () => {
    try {
      if (!ctx) {
        const C = window.AudioContext || window.webkitAudioContext;
        if (!C) return null;
        ctx = new C();
        master = ctx.createGain(); master.gain.value = 0.55; master.connect(ctx.destination);
        noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.6), ctx.sampleRate);
        const ch = noiseBuf.getChannelData(0); const r = rng(7);
        for (let i = 0; i < ch.length; i++) ch[i] = r() * 2 - 1;
      }
      // iOS leaves the context 'interrupted' after a lock or an app switch; resume anything that is not running.
      if (ctx.state !== 'running' && ctx.resume) ctx.resume().catch(() => {});
      return ctx;
    } catch (e) { return null; }
  };
  const env = (g, t, vol, attack, dur) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  };
  const tone = (t, f, dur, o) => {
    o = o || {};
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    env(g, t, (o.vol || 0.1) * vol, o.attack || 0.004, dur);
    osc.connect(g); g.connect(master);
    osc.start(t); osc.stop(t + dur + 0.03);
  };
  const noise = (t, dur, o) => {
    o = o || {};
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noiseBuf;
    f.type = o.filter || 'bandpass'; f.Q.value = o.q || 1;
    f.frequency.setValueAtTime(o.f || 1200, t);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    env(g, t, (o.vol || 0.1) * vol, o.attack || 0.003, dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t, Math.random() * 0.2); src.stop(t + dur + 0.03);
  };
  let vol = 1;
  const SOUNDS = {
    tap: (t) => { noise(t, 0.025, { f: 2600, q: 5, vol: 0.35 }); },
    'wood-click': (t) => { noise(t, 0.035, { f: 1900, q: 7, vol: 0.5 }); tone(t, 1150, 0.04, { to: 850, type: 'triangle', vol: 0.05 }); },
    pick: (t) => { tone(t, 560, 0.05, { to: 680, vol: 0.05 }); },
    place: (t) => { tone(t, 290, 0.09, { to: 170, vol: 0.13 }); noise(t, 0.04, { filter: 'lowpass', f: 900, vol: 0.16 }); },
    slide: (t) => { noise(t, 0.16, { f: 900, to: 480, q: 1.2, vol: 0.1, attack: 0.04 }); },
    capture: (t) => { SOUNDS['wood-click'](t); tone(t + 0.06, 520, 0.07, { to: 360, type: 'triangle', vol: 0.06 }); noise(t + 0.06, 0.04, { f: 1500, q: 6, vol: 0.3 }); },
    splash: (t) => { noise(t, 0.38, { filter: 'lowpass', f: 2600, to: 260, vol: 0.16, attack: 0.012 }); tone(t, 190, 0.2, { to: 90, vol: 0.04 }); },
    'boom-soft': (t) => { tone(t, 105, 0.36, { to: 44, vol: 0.2, attack: 0.006 }); noise(t, 0.3, { filter: 'lowpass', f: 420, to: 110, vol: 0.18 }); },
    chime: (t) => { tone(t, 1046.5, 0.6, { vol: 0.05 }); tone(t, 1568, 0.45, { vol: 0.022 }); tone(t + 0.002, 2093, 0.25, { vol: 0.01 }); },
    pop: (t) => { tone(t, 420, 0.07, { to: 880, vol: 0.09 }); },
    page: (t) => { noise(t, 0.15, { filter: 'highpass', f: 2400, to: 5200, vol: 0.05, attack: 0.05 }); },
    nope: (t) => { tone(t, 247, 0.09, { type: 'triangle', vol: 0.06 }); tone(t + 0.1, 196, 0.13, { type: 'triangle', vol: 0.06 }); },
    roll: (t) => { [0, 0.07, 0.15, 0.26].forEach((d, i) => noise(t + d, 0.03, { f: 1700 + i * 180, q: 6, vol: 0.28 - i * 0.04 })); },
    'win-soft': (t) => { [523.25, 659.25, 783.99].forEach((f, i) => tone(t + i * 0.11, f, 0.4, { vol: 0.05 })); },
    // The timer's bell: three clear strikes, louder than the piece sounds, so a table looking at paper hears it.
    bell: (t) => { [0, 0.42, 0.84].forEach((d) => { tone(t + d, 1318.5, 0.7, { vol: 0.16 }); tone(t + d, 1975.5, 0.4, { vol: 0.05 }); tone(t + d + 0.002, 659.25, 0.5, { vol: 0.06 }); }); },
  };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && ctx && ctx.state !== 'running') { try { ctx.resume().catch(() => {}); } catch (e) { /* closed */ } } });
  let lastPlay = {};
  // opts.force plays even with sound off (the timer's bell, which has its own switch).
  TD.sound = function (name, opts) {
    if ((!TD.sound.enabled() && !(opts && opts.force)) || !SOUNDS[name]) return false;
    const now = performance.now();
    if (lastPlay[name] && now - lastPlay[name] < 40) return false; // a pile of identical sounds at once reads as noise
    lastPlay[name] = now;
    if (!audio()) return false;
    vol = (opts && opts.volume) || 1;
    try { SOUNDS[name](ctx.currentTime + 0.005); } catch (e) { return false; }
    return true;
  };
  TD.sound.names = Object.keys(SOUNDS);
  TD.sound.QUIET_CARRIAGE = true;
  const sessionOn = () => { try { return sessionStorage.getItem(SKEY) === 'on'; } catch (e) { return false; } };
  TD.sound.enabled = () => !(TD.muted && TD.muted()) && (!TD.sound.QUIET_CARRIAGE || sessionOn());
  // Turn sound on or off for this session. Turning it on also clears core.js's saved mute, so the two agree.
  // Call it from a tap: iPad Safari only starts audio inside a user gesture.
  TD.sound.setOn = (on) => {
    try { sessionStorage.setItem(SKEY, on ? 'on' : 'off'); } catch (e) { /* private mode */ }
    if (TD.store && TD.muted) TD.store.set('muted', !on);
    if (on) audio();
    return TD.sound.enabled();
  };
  TD.sound.toggle = () => TD.sound.setOn(!TD.sound.enabled());
  // Unlock audio inside a tap (iPad Safari starts audio only in a user gesture). Safe to call often.
  TD.sound.unlock = () => !!audio();
  // Make core.js's TD.beep use these soft sounds at one volume, and follow the quiet-carriage default
  // (the platform owner calls this once). Old names: win, good, bad, tick, done.
  const BEEP = { win: 'win-soft', good: 'pop', bad: 'nope', tick: 'tap', done: 'chime' };
  TD.sound.applyToBeep = () => {
    if (!TD.beep || TD.beep.__tdq) return;
    TD.beep = function (k) { if (TD.sound.enabled()) TD.sound(BEEP[k || 'tick'] || (SOUNDS[k] ? k : 'tap')); };
    TD.beep.__tdq = true;
  };
})();
