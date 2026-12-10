/* Traffic logic for TurboPi Quest: self-steering vehicles on the track.
   Pure logic: no three.js, no DOM. P is the track centreline: [{x, y, a}] about 3 units apart. */
(function (root) {
  const SPEC = { taxi: { r: 30, cruise: 120 }, bus: { r: 44, cruise: 90 } };
  const STEP = 3, LOOK = 23, LANE = 40, STOP_CLEAR = 12, FREE_CLEAR = 100;
  const ACC = 160, DEC = 400, TURN = 3;

  function createVehicle(kind, P, idx, opts) {
    const p = P[idx], s = SPEC[kind], rng = (opts && opts.rng) || Math.random;
    return { kind, x: p.x, y: p.y, h: p.a, v: 0, r: s.r, cruise: s.cruise, brakeT: 0, nextBrake: 12 + rng() * 13, blockedT: 0, s: idx };
  }

  function nearest(P, x, y) {
    let bi = 0, bd = Infinity;
    for (let k = 0; k < P.length; k++) { const d = (P[k].x - x) ** 2 + (P[k].y - y) ** 2; if (d < bd) { bd = d; bi = k; } }
    return { i: bi, d: Math.sqrt(bd) };
  }

  function gapAhead(P, me, others) {
    const L = P.length, from = me.s != null ? me.s : nearest(P, me.x, me.y).i;
    let best = 1e9, who = null;
    for (const o of others) {
      if (!o || o === me) continue;
      const n = nearest(P, o.x, o.y);
      if (n.d > LANE) continue;
      const a = ((n.i - Math.round(from)) % L + L) % L;
      if (a > L / 2) continue;                      // behind me (including across the index wrap)
      const dist = a * STEP;
      if (dist < best) { best = dist; who = o; }
    }
    return { dist: best, who };
  }

  function aiStep(V, dt, ctx) {
    const P = ctx.P, L = P.length, rng = ctx.rng || Math.random;
    const n = nearest(P, V.x, V.y); V.s = n.i;
    // steering: pure pursuit toward the centreline point ~70 ahead
    const T = P[(n.i + LOOK) % L];
    let dh = Math.atan2(T.y - V.y, T.x - V.x) - V.h;
    dh = Math.atan2(Math.sin(dh), Math.cos(dh));
    V.h += Math.max(-TURN * dt, Math.min(TURN * dt, dh));
    // gap to whatever is ahead, and the red light treated as a stopped car at the line
    // clearance = edge-to-edge distance (centre gap minus both radii)
    const ga = gapAhead(P, V, ctx.others || []);
    let gap = ga.who ? ga.dist - V.r - (ga.who.r || 0) : 1e9;
    if (ctx.light === 'red' && ctx.lightIdx < 1e6) {
      const dl = ((Math.round(ctx.lightIdx) - n.i) % L + L) % L;
      if (dl < L / 2) gap = Math.min(gap, dl * STEP - V.r);
    }
    // random braking, like real traffic
    V.nextBrake -= dt;
    if (V.nextBrake <= 0) { V.brakeT = 1.5 + rng() * 1.5; V.nextBrake = 12 + rng() * 13; }
    let target = gap <= STOP_CLEAR ? 0 : gap >= FREE_CLEAR ? V.cruise : V.cruise * (gap - STOP_CLEAR) / (FREE_CLEAR - STOP_CLEAR);
    target = Math.min(V.cruise, target);
    // slow for upcoming bends, like a real driver (heading change over the next ~90 units)
    const a1 = P[n.i].a, a2 = P[(n.i + 30) % L].a, bend = Math.abs(Math.atan2(Math.sin(a2 - a1), Math.cos(a2 - a1)));
    target = Math.min(target, Math.max(40, V.cruise - bend * 70));
    if (V.brakeT > 0) { V.brakeT -= dt; target = 0; }
    const dv = target - V.v;
    V.v += Math.max(-DEC * dt, Math.min(ACC * dt, dv));
    if (V.v < 0) V.v = 0;
    V.x += Math.cos(V.h) * V.v * dt; V.y += Math.sin(V.h) * V.v * dt;
  }

  function separate(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = (a.r || 30) + (b.r || 30);
    if (d >= min) return false;
    const nx = d > 1e-6 ? dx / d : 1, ny = d > 1e-6 ? dy / d : 0, push = (min - d) / 2;
    a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
    return true;
  }

  const api = { SPEC, createVehicle, nearest, gapAhead, aiStep, separate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Traffic = api;
})(typeof window !== 'undefined' ? window : globalThis);
