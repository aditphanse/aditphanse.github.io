/* Robot camera view for TurboPi Quest: an inset rendered from the robot's camera mast, with an
   overlay drawn from game state in the style of Adit's OpenCV debug view. Labelled as simulated. */
(function (root) {
  function createCamView(T, renderer, scene, host) {
    const box = host.querySelector('#camBox'), ov = host.querySelector('#camOv');
    const camera = new T.PerspectiveCamera(62, 4 / 3, 1, 4000);
    let open = window.innerWidth >= 640;
    const btn = host.querySelector('#camToggle');
    function apply() { box.classList.toggle('open', open); if (btn) btn.setAttribute('aria-pressed', open); }
    function setOpen(b) { open = !!b; apply(); }
    function isOpen() { return open; }
    apply();
    const v = new T.Vector3();
    const proj = (p, w, h) => { v.set(p[0], p[1], p[2]).project(camera); return { x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h, ok: v.z < 1 && v.z > -1 }; };

    function render(state) {
      if (!open) return { lane: null, steer: state.steer, light: null, sonarCm: state.sonarCm, open: false };
      const cr = renderer.domElement.getBoundingClientRect(), br = box.getBoundingClientRect();
      const w = br.width, h = br.height, x = br.left - cr.left, y = cr.height - (br.top - cr.top) - h;
      camera.aspect = w / h; camera.updateProjectionMatrix();
      renderer.setScissorTest(true); renderer.setScissor(x, y, w, h); renderer.setViewport(x, y, w, h);
      renderer.render(scene, camera);
      renderer.setScissorTest(false); renderer.setViewport(0, 0, cr.width, cr.height);

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (ov.width !== Math.round(w * dpr) || ov.height !== Math.round(h * dpr)) { ov.width = Math.round(w * dpr); ov.height = Math.round(h * dpr); }
      const g = ov.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
      const line = (pts, col, dash, width) => {
        const q = pts.map(p => proj(p, w, h)).filter(p => p.ok); if (q.length < 2) return 0;
        g.strokeStyle = col; g.lineWidth = width; g.setLineDash(dash || []); g.beginPath();
        q.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.stroke(); g.setLineDash([]); return q.length;
      };
      // detected lane edges and lane centre
      const nl = line(state.lane.left, '#36f28a', null, 3), nr = line(state.lane.right, '#36f28a', null, 3);
      line(state.lane.centre, '#ffc21f', [6, 6], 2);
      // steering arrow
      const sx = w / 2, sy = h - 18, ang = Math.max(-1, Math.min(1, state.steer * 2.2));
      g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.sin(ang) * 26, sy - Math.cos(ang) * 26); g.stroke();
      g.beginPath(); g.arc(sx, sy, 4, 0, 7); g.fillStyle = '#fff'; g.fill();
      // traffic light detection box
      let light = null;
      if (state.light) {
        const c = proj(state.light.pos, w, h);
        if (c.ok && c.x > 0 && c.x < w && c.y > 0 && c.y < h) {
          const d = camera.position.distanceTo(v.set(state.light.pos[0], state.light.pos[1], state.light.pos[2]));
          const bw = Math.max(10, Math.min(60, 2200 / d)), bh = bw * 2.6;
          const col = { red: '#ff4d3d', yellow: '#ffc21f', green: '#2fd27c' }[state.light.color];
          g.strokeStyle = col; g.lineWidth = 2; g.strokeRect(c.x - bw / 2, c.y - bh / 2, bw, bh);
          g.fillStyle = col; g.font = '600 11px Inter, sans-serif'; g.fillText(state.light.color.toUpperCase(), c.x - bw / 2, c.y - bh / 2 - 4);
          light = { color: state.light.color, box: [c.x - bw / 2, c.y - bh / 2, bw, bh] };
        }
      }
      // readouts
      g.font = '600 11px "JetBrains Mono", monospace'; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(4, h - 22, 128, 18);
      g.fillStyle = '#fff'; g.fillText(state.sonarCm == null ? 'SONAR  clear' : 'SONAR  ' + Math.round(state.sonarCm) + ' cm', 8, h - 9);
      g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(w - 86, h - 22, 82, 18); g.fillStyle = nl && nr ? '#36f28a' : '#ff4d3d';
      g.fillText(nl && nr ? 'LANE  OK' : 'LANE  LOST', w - 82, h - 9);
      return { lane: { left: nl, right: nr }, steer: state.steer, light, sonarCm: state.sonarCm, open: true };
    }
    if (btn) btn.addEventListener('click', () => setOpen(!open));
    return { camera, render, setOpen, isOpen };
  }
  root.CamView = { createCamView };
})(typeof window !== 'undefined' ? window : globalThis);
