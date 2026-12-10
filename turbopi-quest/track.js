/* Track geometry for TurboPi Quest: the Marine Drive Circuit.
   Pure logic: closed centripetal Catmull-Rom spline through control points, resampled to even spacing. */
(function (root) {
  // Clockwise in screen space (y = world z). North edge with a hairpin "tongue", east sweep,
  // south straight (start/finish), and an S-bend up the west (sea) side.
  const CTRL = [
    [230, 92], [318, 98], [372, 165], [372, 285], [398, 370], [480, 410], [562, 370], [588, 285],
    [588, 165], [645, 100], [760, 90], [878, 150], [902, 330], [862, 478], [740, 536], [480, 542],
    [262, 538], [142, 502], [96, 400], [98, 270], [118, 160]
  ];

  function cr(p0, p1, p2, p3, t) {
    const a = 0.5, d = (p, q) => Math.pow(Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-6, a);
    const t0 = 0, t1 = t0 + d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3), u = t1 + (t2 - t1) * t;
    const lerp = (p, q, ta, tb) => [((tb - u) * p[0] + (u - ta) * q[0]) / (tb - ta), ((tb - u) * p[1] + (u - ta) * q[1]) / (tb - ta)];
    const A1 = lerp(p0, p1, t0, t1), A2 = lerp(p1, p2, t1, t2), A3 = lerp(p2, p3, t2, t3);
    const B1 = lerp(A1, A2, t0, t2), B2 = lerp(A2, A3, t1, t3);
    return lerp(B1, B2, t1, t2);
  }

  function buildTrack(ctrl, spacing) {
    const n = ctrl.length, dense = [];
    for (let i = 0; i < n; i++) {
      const p0 = ctrl[(i - 1 + n) % n], p1 = ctrl[i], p2 = ctrl[(i + 1) % n], p3 = ctrl[(i + 2) % n];
      for (let k = 0; k < 120; k++) dense.push(cr(p0, p1, p2, p3, k / 120));
    }
    const cum = [0];
    for (let i = 1; i <= dense.length; i++) {
      const a = dense[i - 1], b = dense[i % dense.length];
      cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
    }
    const total = cum[dense.length], N = Math.round(total / spacing), step = total / N, P = [];
    let j = 0;
    for (let k = 0; k < N; k++) {
      const s = k * step;
      while (cum[j + 1] < s) j++;
      const a = dense[j], b = dense[(j + 1) % dense.length], f = (s - cum[j]) / (cum[j + 1] - cum[j] || 1);
      P.push({ x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f });
    }
    for (let k = 0; k < N; k++) { const a = P[k], b = P[(k + 1) % N]; a.a = Math.atan2(b.y - a.y, b.x - a.x); }
    return P;
  }

  function minRadius(P, k = 6) {
    const L = P.length; let m = Infinity;
    for (let i = 0; i < L; i++) {
      const a = P[(i - k + L) % L], b = P[i], c = P[(i + k) % L];
      const ab = Math.hypot(b.x - a.x, b.y - a.y), bc = Math.hypot(c.x - b.x, c.y - b.y), ca = Math.hypot(a.x - c.x, a.y - c.y);
      const area2 = Math.abs((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
      if (area2 > 1e-9) m = Math.min(m, ab * bc * ca / (2 * area2));
    }
    return m;
  }

  function loopDist(i, j, L) { const d = Math.abs(i - j); return Math.min(d, L - d); }

  function selfIntersects(P, road) {
    const L = P.length;
    for (let i = 0; i < L; i += 2) for (let j = i + 41; j < L; j += 2)
      if (loopDist(i, j, L) > 40 && Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y) < road) return true;
    return false;
  }

  // distance from (x, y) to the track, ignoring points within `skip` steps of anchor i
  function clearance(P, x, y, i, skip) {
    let m = Infinity; const L = P.length;
    for (let k = 0; k < L; k++) if (loopDist(k, i, L) > skip) m = Math.min(m, Math.hypot(P[k].x - x, P[k].y - y));
    return m;
  }

  function safeSide(P, i, offset, road) {
    const p = P[i], nx = -Math.sin(p.a), ny = Math.cos(p.a);
    const A = { x: p.x + nx * offset, y: p.y + ny * offset }, B = { x: p.x - nx * offset, y: p.y - ny * offset };
    const ca = clearance(P, A.x, A.y, i, 40), cb = clearance(P, B.x, B.y, i, 40);
    const pick = ca >= cb ? A : B;
    pick.clear = Math.max(ca, cb); pick.side = ca >= cb ? 1 : -1;
    return pick;
  }

  const api = { CTRL, buildTrack, minRadius, selfIntersects, safeSide, clearance };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Track = api;
})(typeof window !== 'undefined' ? window : globalThis);
