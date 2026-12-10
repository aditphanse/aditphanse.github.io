/* Lightweight physics for the cardboard box in TurboPi Quest.
   Pure logic: no three.js, no DOM. World plane is (x, z); the robot's z is car.y. */
(function (root) {
  const BOX_R = 28, CAR_R = 30;
  const FRICTION = 0.035, SPIN_DECAY = 0.05, STOP = 2;
  const TILT_K = 60, TILT_C = 8;

  function createBox(home) {
    return { x: home.x, z: home.z, a: home.a, vx: 0, vz: 0, w: 0, tilt: 0, tiltV: 0, home: { x: home.x, z: home.z, a: home.a } };
  }

  function resetBox(b) {
    b.x = b.home.x; b.z = b.home.z; b.a = b.home.a;
    b.vx = b.vz = b.w = b.tilt = b.tiltV = 0;
  }

  function isMoving(b) { return Math.hypot(b.vx, b.vz) > STOP || Math.abs(b.w) > 0.05; }

  function stepBox(b, dt, obstacles) {
    b.x += b.vx * dt; b.z += b.vz * dt; b.a += b.w * dt;
    const f = Math.pow(FRICTION, dt);
    b.vx *= f; b.vz *= f; b.w *= Math.pow(SPIN_DECAY, dt);
    if (Math.hypot(b.vx, b.vz) < STOP) { b.vx = 0; b.vz = 0; }
    if (Math.abs(b.w) < 0.05) b.w = 0;
    // tilt: damped spring back to flat (semi-implicit Euler, sub-stepped for large dt)
    const n = Math.max(1, Math.ceil(dt / 0.01)), h = dt / n;
    for (let i = 0; i < n; i++) { b.tiltV += (-TILT_K * b.tilt - TILT_C * b.tiltV) * h; b.tilt += b.tiltV * h; }
    if (Math.abs(b.tilt) < 1e-4 && Math.abs(b.tiltV) < 1e-3) { b.tilt = 0; b.tiltV = 0; }
    for (const o of obstacles || []) {
      const dx = b.x - o.x, dz = b.z - o.z, d = Math.hypot(dx, dz), min = BOX_R + o.r;
      if (d >= min) continue;
      const nx = d > 1e-6 ? dx / d : 1, nz = d > 1e-6 ? dz / d : 0;
      b.x = o.x + nx * min; b.z = o.z + nz * min;
      const vn = b.vx * nx + b.vz * nz;
      if (vn < 0) { b.vx -= 1.5 * vn * nx; b.vz -= 1.5 * vn * nz; }   // reflect, keeping half the normal speed
    }
  }

  function collideRobot(b, car) {
    const dx = b.x - car.x, dz = b.z - car.y, d = Math.hypot(dx, dz), min = BOX_R + CAR_R;
    if (d >= min) return false;
    const nx = d > 1e-6 ? dx / d : Math.cos(car.h), nz = d > 1e-6 ? dz / d : Math.sin(car.h);
    // push the robot fully out of overlap
    car.x = b.x - nx * min; car.y = b.z - nz * min;
    const cvx = Math.cos(car.h) * car.v, cvz = Math.sin(car.h) * car.v;
    const along = cvx * nx + cvz * nz;
    if (along <= 0) return true;                       // touching but not driving into it
    const ix = nx * along * 1.3, iz = nz * along * 1.3;
    b.vx += ix; b.vz += iz;
    // spin from an off-centre hit: offset of the robot's line of travel from the box centre
    const hx = Math.cos(car.h), hz = Math.sin(car.h), off = dx * hz - dz * hx;
    b.w += off * along * 0.004 * 0.05;
    b.tiltV += Math.min(0.5, along * 1.3 / 600) * 20;
    car.v *= 0.4;
    return true;
  }

  const api = { BOX_R, CAR_R, createBox, resetBox, stepBox, collideRobot, isMoving };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BoxPhysics = api;
})(typeof window !== 'undefined' ? window : globalThis);
