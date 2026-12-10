/* Mumbai sunset scenery for TurboPi Quest.
   addMumbaiScenery(THREE, scene, {W, H}) -> THREE.Group named "mumbai" */
window.addMumbaiScenery = function (T, scene, opts) {
  const W = opts.W, H = opts.H, CX = W / 2, CZ = H / 2;
  const root = new T.Group(); root.name = 'mumbai';
  const lin = c => new T.Color(c).convertSRGBToLinear();

  /* sky: gradient dome */
  const skyMat = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: lin('#2a1f4a') }, mid: { value: lin('#c2457a') }, low: { value: lin('#ff9a3c') }, sunDir: { value: new T.Vector3(-1, .06, 0).normalize() } },
    vertexShader: 'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 top,mid,low,sunDir;varying vec3 vP;void main(){float h=clamp(vP.y,0.,1.);vec3 c=mix(low,mid,smoothstep(0.,.18,h));c=mix(c,top,smoothstep(.18,.6,h));float s=max(dot(vP,sunDir),0.);c+=vec3(1.,.55,.2)*pow(s,24.)*.6;if(vP.y<0.)c=low*.55;gl_FragColor=vec4(c,1.);}'
  });
  const sky = new T.Mesh(new T.SphereGeometry(3000, 32, 16), skyMat);
  sky.name = 'sky'; sky.position.set(CX, 0, CZ); sky.renderOrder = -2;
  root.add(sky);

  /* sun: glowing disc low over the sea (west = -x) */
  const sc = document.createElement('canvas'); sc.width = sc.height = 256;
  const sx = sc.getContext('2d'), g = sx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(.28, 'rgba(255,190,90,1)'); g.addColorStop(.36, 'rgba(255,140,60,.55)'); g.addColorStop(1, 'rgba(255,110,60,0)');
  sx.fillStyle = g; sx.fillRect(0, 0, 256, 256);
  const sunTex = new T.CanvasTexture(sc); sunTex.encoding = T.sRGBEncoding;
  const sun = new T.Sprite(new T.SpriteMaterial({ map: sunTex, transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending }));
  sun.name = 'sun'; sun.scale.set(520, 520, 1); sun.position.set(CX - 2200, 150, CZ);
  root.add(sun);

  /* seeded random */
  let seed = 20261209;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  /* far painted skyline: open cylinder, sea gap facing -x */
  const pc = document.createElement('canvas'); pc.width = 4096; pc.height = 512;
  const px = pc.getContext('2d');
  const inSea = u => u > .66 && u < .84;           // cylinder u≈.75 faces -x
  const layer = (base, hMin, hMax, wMin, wMax, col, winA, winCol) => {
    let x = 0;
    while (x < 4096) {
      const w = wMin + rnd() * (wMax - wMin), u = (x + w / 2) / 4096;
      if (inSea(u)) { x += w; continue; }
      const edge = Math.min(Math.abs(u - .66), Math.abs(u - .84));
      const shore = edge < .04 ? .35 + edge / .04 * .65 : 1;  // towers taper down near the sea
      const h = (hMin + rnd() * (hMax - hMin)) * shore;
      px.fillStyle = col; px.fillRect(x, base - h, w - 2, h);
      if (rnd() < .25) { px.fillRect(x + w * .3, base - h - 14, w * .4, 14); }
      for (let wy = base - h + 6; wy < base - 4; wy += 7)
        for (let wx = x + 3; wx < x + w - 5; wx += 5)
          if (rnd() < winA) { px.fillStyle = winCol; px.fillRect(wx, wy, 2, 3); px.fillStyle = col; }
      x += w + rnd() * 6;
    }
  };
  layer(512, 90, 200, 26, 70, '#5b3c63', .10, 'rgba(255,200,140,.55)');
  layer(512, 40, 130, 20, 60, '#2a1d35', .30, '#ffcf7a');
  const pTex = new T.CanvasTexture(pc); pTex.encoding = T.sRGBEncoding;
  const pano = new T.Mesh(new T.CylinderGeometry(2400, 2400, 520, 96, 1, true),
    new T.MeshBasicMaterial({ map: pTex, transparent: true, side: T.BackSide, fog: false, depthWrite: false }));
  pano.name = 'panorama'; pano.position.set(CX, 258, CZ); pano.renderOrder = -1;
  root.add(pano);

  /* Arabian Sea to the west, with a glint toward the sun */
  const sea = new T.Mesh(new T.PlaneGeometry(2260, 3600),
    new T.MeshStandardMaterial({ color: lin('#1b2440'), roughness: .35, metalness: .4 }));
  sea.name = 'sea'; sea.rotation.x = -Math.PI / 2; sea.position.set(-1270, 1, 300); sea.receiveShadow = true;
  root.add(sea);
  const gc = document.createElement('canvas'); gc.width = 512; gc.height = 128;
  const gx = gc.getContext('2d');
  for (let i = 0; i < 260; i++) {
    const t = rnd(), y = 64 + (rnd() - .5) * 110 * (1 - t * .7);
    gx.fillStyle = `rgba(255,${150 + rnd() * 80 | 0},90,${.15 + t * .6})`;
    gx.fillRect(t * 512, y, 8 + rnd() * 30, 2);
  }
  const gTex = new T.CanvasTexture(gc); gTex.encoding = T.sRGBEncoding;
  const glint = new T.Mesh(new T.PlaneGeometry(2100, 420),
    new T.MeshBasicMaterial({ map: gTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
  glint.name = 'sea-glint'; glint.rotation.x = -Math.PI / 2; glint.position.set(-1250, 1.6, CZ);
  root.add(glint);

  /* ---------- 3D landmarks ---------- */
  const M = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ roughness: .8, metalness: .05 }, o, { color: lin(c) }));
  const put = (parent, geo, mat, x, y, z, ry) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); if (ry) m.rotation.y = ry; m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
  const winTex = (cols, rows, lit, wall) => {
    const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d');
    x.fillStyle = wall; x.fillRect(0, 0, 128, 256);
    const cw = 128 / cols, rh = 256 / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      x.fillStyle = rnd() < lit ? `rgb(255,${190 + rnd() * 50 | 0},${110 + rnd() * 60 | 0})` : '#1a1424';
      x.fillRect(i * cw + cw * .25, j * rh + rh * .25, cw * .5, rh * .45);
    }
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t;
  };

  /* Bandra-Worli Sea Link: cable-stayed bridge over the sea */
  const sl = new T.Group(); sl.name = 'sealink';
  const concrete = M('#cfc6c0', { roughness: .6 });
  put(sl, new T.BoxGeometry(26, 8, 1100), concrete, 0, 40, 0);
  for (let z = -500; z <= 500; z += 100) put(sl, new T.CylinderGeometry(4, 5, 40, 6), concrete, 0, 20, z);
  const legGeo = new T.BoxGeometry(8, 200, 8);
  const legA = put(sl, legGeo, concrete, -12, 140, 0); legA.rotation.z = -.09;
  const legB = put(sl, legGeo, concrete, 12, 140, 0); legB.rotation.z = .09;
  put(sl, new T.BoxGeometry(10, 70, 10), concrete, 0, 270, 0);
  const cableMat = new T.LineBasicMaterial({ color: lin('#f4e9df') });
  const pts = [];
  for (let k = 1; k <= 12; k++) for (const s of [-1, 1]) for (const sx of [-1, 1]) {
    pts.push(new T.Vector3(0, 290 - k * 6, 0), new T.Vector3(sx * 10, 44, s * k * 40));
  }
  const cables = new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), cableMat); sl.add(cables);
  const dl = new T.InstancedMesh(new T.SphereGeometry(2.2, 6, 4), new T.MeshBasicMaterial({ color: lin('#ffd27a') }), 44);
  { const d = new T.Object3D(); let i = 0; for (let z = -540; z <= 540; z += 50) for (const sx of [-12, 12]) { d.position.set(sx, 47, z); d.updateMatrix(); dl.setMatrixAt(i++, d.matrix); } dl.count = i; }
  sl.add(dl);
  sl.position.set(-700, 0, 350); root.add(sl);

  /* Marine Drive: curved seafront with the Queen's Necklace of streetlights */
  const md = new T.Group(); md.name = 'marinedrive';
  const curve = new T.QuadraticBezierCurve3(new T.Vector3(-200, 3, 720), new T.Vector3(-420, 3, 235), new T.Vector3(-200, 3, -250));
  const N = 60, cp = curve.getSpacedPoints(N);
  const road = [], idx = [];
  cp.forEach((p, i) => {
    const t = curve.getTangentAt(i / N), n = new T.Vector3(-t.z, 0, t.x);
    road.push(p.x + n.x * 22, 3, p.z + n.z * 22, p.x - n.x * 22, 3, p.z - n.z * 22);
    if (i < N) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  });
  const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute(road, 3)); rg.setIndex(idx); rg.computeVertexNormals();
  const roadMesh = new T.Mesh(rg, M('#2b2630', { side: T.DoubleSide, roughness: .9 })); roadMesh.receiveShadow = true; md.add(roadMesh);
  const lamps = new T.InstancedMesh(new T.SphereGeometry(3.4, 8, 6), new T.MeshBasicMaterial({ color: lin('#ffd27a') }), N + 1);
  lamps.name = 'marinedrive-lamps';
  const poles = new T.InstancedMesh(new T.CylinderGeometry(.8, .8, 18, 4), M('#3a3540'), N + 1);
  { const d = new T.Object3D(); cp.forEach((p, i) => {
      const t = curve.getTangentAt(i / N), n = new T.Vector3(-t.z, 0, t.x);
      d.position.set(p.x + n.x * 24, 21, p.z + n.z * 24); d.updateMatrix(); lamps.setMatrixAt(i, d.matrix);
      d.position.y = 12; d.updateMatrix(); poles.setMatrixAt(i, d.matrix);
    }); }
  md.add(lamps, poles);
  const glow = new T.PointLight('#ffc66b', 1.2, 700, 2); glow.name = 'md-glow'; glow.position.set(-300, 60, 235); md.add(glow);
  root.add(md);

  /* Gateway of India: basalt arch with four turrets */
  const gw = new T.Group(); gw.name = 'gateway';
  const basalt = M('#b59a74', { roughness: .9 }), basaltD = M('#8e7656', { roughness: .9 });
  put(gw, new T.BoxGeometry(34, 70, 44), basalt, -38, 35, 0);
  put(gw, new T.BoxGeometry(34, 70, 44), basalt, 38, 35, 0);
  put(gw, new T.BoxGeometry(110, 26, 46), basalt, 0, 83, 0);
  const arch = put(gw, new T.CylinderGeometry(21, 21, 44, 16, 1, false, 0, Math.PI), basaltD, 0, 58, 0); arch.rotation.set(Math.PI / 2, 0, Math.PI / 2);
  put(gw, new T.BoxGeometry(116, 6, 50), basaltD, 0, 98, 0);
  for (const [x, z] of [[-52, -20], [52, -20], [-52, 20], [52, 20]]) {
    put(gw, new T.CylinderGeometry(7, 8, 34, 8), basalt, x, 118, z);
    put(gw, new T.SphereGeometry(8, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), basaltD, x, 135, z);
  }
  put(gw, new T.BoxGeometry(150, 6, 80), M('#5a5048'), 0, 3, 0);
  gw.position.set(60, 0, -330); gw.rotation.y = -Math.PI / 12; root.add(gw);

  /* Taj Mahal Palace: wide hotel block with a red central dome */
  const tj = new T.Group(); tj.name = 'taj';
  const tjWin = winTex(10, 8, .5, '#c9a27a');
  const tjMat = new T.MeshStandardMaterial({ map: tjWin, emissiveMap: tjWin, emissive: new T.Color(.5, .38, .25), roughness: .8 });
  put(tj, new T.BoxGeometry(260, 110, 70), tjMat, 0, 55, 0);
  put(tj, new T.BoxGeometry(60, 130, 74), tjMat, 0, 65, 0);
  const red = M('#b2412e', { roughness: .6 });
  put(tj, new T.CylinderGeometry(24, 24, 18, 16), M('#c9a27a'), 0, 139, 0);
  put(tj, new T.SphereGeometry(26, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), red, 0, 148, 0);
  put(tj, new T.ConeGeometry(4, 18, 8), red, 0, 182, 0);
  for (const x of [-118, -60, 60, 118]) put(tj, new T.SphereGeometry(10, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), red, x, 110, 0);
  tj.position.set(340, 0, -400); root.add(tj);

  const winMats = [tjMat];
  /* modern high-rises behind the Taj */
  const tw = new T.Group(); tw.name = 'towers';
  for (let i = 0; i < 12; i++) {
    const h = 160 + rnd() * 260, w = 40 + rnd() * 34, d = 40 + rnd() * 30;
    const tex = winTex(6, 14, .35 + rnd() * .3, rnd() < .5 ? '#3b3346' : '#2c3442');
    tex.repeat.set(1, h / 200); tex.wrapT = T.RepeatWrapping;
    const mat = new T.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: new T.Color(.9, .75, .55), roughness: .5, metalness: .3 }); winMats.push(mat);
    put(tw, new T.BoxGeometry(w, h, d), mat, 560 + (i % 6) * 80 + rnd() * 30, h / 2, -330 - Math.floor(i / 6) * 150 - rnd() * 60);
  }
  root.add(tw);

  /* night mode: a moon, darker sky and sea, brighter windows and the Queen's Necklace */
  const mc = document.createElement('canvas'); mc.width = mc.height = 128; const mx = mc.getContext('2d');
  const mg = mx.createRadialGradient(64, 64, 0, 64, 64, 64); mg.addColorStop(0, 'rgba(255,250,235,1)'); mg.addColorStop(.32, 'rgba(240,236,220,1)'); mg.addColorStop(.4, 'rgba(200,210,255,.25)'); mg.addColorStop(1, 'rgba(200,210,255,0)');
  mx.fillStyle = mg; mx.fillRect(0, 0, 128, 128);
  const moon = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(mc), transparent: true, depthWrite: false, fog: false }));
  moon.name = 'moon'; moon.scale.set(300, 300, 1); moon.position.set(CX - 1900, 700, CZ + 500); moon.visible = false; root.add(moon);
  const day = { top: skyMat.uniforms.top.value.clone(), mid: skyMat.uniforms.mid.value.clone(), low: skyMat.uniforms.low.value.clone(),
    glow: glow.intensity, sea: sea.material.color.clone(), pano: pano.material.color.clone(), win: winMats.map(m => m.emissive.clone()) };
  const night = { top: lin('#05060f'), mid: lin('#1b1640'), low: lin('#3a2a55') };
  root.setNight = (on) => {
    const u = skyMat.uniforms;
    u.top.value.copy(on ? night.top : day.top); u.mid.value.copy(on ? night.mid : day.mid); u.low.value.copy(on ? night.low : day.low);
    sun.visible = !on; glint.visible = !on; moon.visible = on;
    glow.intensity = on ? 3.4 : day.glow;
    sea.material.color.copy(on ? lin('#0b1022') : day.sea);
    pano.material.color.copy(on ? new T.Color(.55, .55, .75) : day.pano);
    winMats.forEach((m, i) => m.emissive.copy(day.win[i]).multiplyScalar(on ? 1.6 : 1));
  };

  scene.add(root);
  return root;
};
