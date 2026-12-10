/* 3D models for TurboPi Quest, built by hand in three.js.
   buildRobot follows Adit's report photo (turbopi.jpg). Front of every model faces +x. */
(function (root) {
  function mk(T, parent, geo, mat, x, y, z, name, rot) {
    const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
    if (name) m.name = name;
    if (rot) m.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
    parent.add(m); return m;
  }

  function trussTexture(T) {
    // black plate with triangular cut-outs (alpha map: white = solid)
    const c = document.createElement('canvas'); c.width = 256; c.height = 96;
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 96); x.fillStyle = '#000';
    for (let i = 0; i < 5; i++) {
      const x0 = 22 + i * 44;
      x.beginPath(); x.moveTo(x0, 20); x.lineTo(x0 + 34, 20); x.lineTo(x0 + 17, 74); x.closePath(); x.fill();
      if (i < 4) { x.beginPath(); x.moveTo(x0 + 22, 74); x.lineTo(x0 + 56, 74); x.lineTo(x0 + 39, 22); x.closePath(); x.fill(); }
    }
    return new T.CanvasTexture(c);
  }

  function mecanumWheel(T, yellow, rubber, hubMat) {
    const w = new T.Group();
    // yellow lobed hub (10-sided disc reads as the moulded spokes in the photo)
    const hub = new T.Mesh(new T.CylinderGeometry(9.2, 9.2, 8, 10), yellow); hub.rotation.x = Math.PI / 2; hub.castShadow = true; w.add(hub);
    const cap = new T.Mesh(new T.CylinderGeometry(4.6, 4.6, 8.8, 14), hubMat); cap.rotation.x = Math.PI / 2; w.add(cap);
    // angled black rollers around the rim
    const rg = T.CapsuleGeometry ? new T.CapsuleGeometry(2.1, 6, 3, 6) : new T.CylinderGeometry(1.7, 1.7, 7, 6);
    for (let k = 0; k < 9; k++) {
      const a = k / 9 * Math.PI * 2, r = new T.Mesh(rg, rubber);
      r.name = 'roller'; r.position.set(Math.cos(a) * 8.6, Math.sin(a) * 8.6, 0);
      r.rotation.set(Math.PI / 4, 0, a); r.castShadow = true; w.add(r);
    }
    return w;
  }

  function buildRobot(T, M) {
    const g = new T.Group(); g.name = 'turbopi';
    const black = M('#16171a', { roughness: .45, metalness: .45 }), blackM = M('#0c0c0e', { roughness: .6, metalness: .3 });
    const yellow = M('#f5c400', { roughness: .35 }), rubber = M('#151515', { roughness: .9 });
    const silver = M('#c9ced6', { metalness: .85, roughness: .25 }), brass = M('#c9a25a', { metalness: .8, roughness: .3 });
    const green = M('#1f6b45', { roughness: .6 }), chip = M('#2a2d33', { roughness: .4 });

    // lower chassis with side screws
    mk(T, g, new T.BoxGeometry(50, 11, 24), black, -2, 11, 0, 'chassis');
    for (const z of [-12.2, 12.2]) for (const x of [-16, -6, 4, 14]) mk(T, g, new T.CylinderGeometry(.9, .9, .6, 6), silver, x, 12, z, 'screw', [Math.PI / 2, 0, 0]);
    // front block that carries the ultrasonic sensor
    mk(T, g, new T.BoxGeometry(14, 13, 22), black, 17, 21.5, 0, 'front-block');
    mk(T, g, new T.BoxGeometry(1, 8, 18), M('#2b2f36', { metalness: .6 }), 24.3, 21, 0, 'sonar-board');
    const sl = mk(T, g, new T.CylinderGeometry(3.4, 3.4, 4, 16), silver, 26.2, 21, -4.6, 'sonar-left', [0, 0, Math.PI / 2]);
    const sr = mk(T, g, new T.CylinderGeometry(3.4, 3.4, 4, 16), silver, 26.2, 21, 4.6, 'sonar-right', [0, 0, Math.PI / 2]);
    for (const s of [sl, sr]) mk(T, g, new T.CircleGeometry(2.6, 14), M('#3a3d42', { roughness: .9 }), 28.25, 21, s.position.z, 'sonar-mesh', [0, Math.PI / 2, 0]);
    // brass standoffs, Raspberry Pi board, chips and ports
    for (const [x, z] of [[-20, -9], [-20, 9], [4, -9], [4, 9]]) mk(T, g, new T.CylinderGeometry(1.1, 1.1, 14, 6), brass, x, 23.5, z, 'standoff');
    mk(T, g, new T.BoxGeometry(24, 1.6, 19), green, -8, 18, 0, 'pi-board');
    mk(T, g, new T.BoxGeometry(5, 1.6, 5), chip, -10, 19.4, 2, 'cpu');
    mk(T, g, new T.BoxGeometry(6, 4, 4), silver, -19, 20.6, -5, 'usb');
    mk(T, g, new T.BoxGeometry(6, 4, 4), silver, -19, 20.6, 1, 'usb');
    // top plate and the rear truss plate with triangular cut-outs
    mk(T, g, new T.BoxGeometry(30, 1.4, 24), black, -8, 31, 0, 'top-plate');
    const truss = new T.MeshStandardMaterial({ color: new T.Color('#16171a').convertSRGBToLinear(), roughness: .45, metalness: .45, alphaMap: trussTexture(T), alphaTest: .5, side: T.DoubleSide });
    mk(T, g, new T.PlaneGeometry(26, 10), truss, -23, 26, 0, 'truss', [0, Math.PI / 2, 0]);
    mk(T, g, new T.PlaneGeometry(26, 10), truss, -8, 26, 12.1, 'truss');
    // servo wires (orange, red, brown) arching from the Pi to the camera bracket
    const wireCols = ['#ff8a1c', '#d8312b', '#5b3a24'];
    wireCols.forEach((c, k) => {
      const z = -3 + k * 1.6;
      const curve = new T.CatmullRomCurve3([new T.Vector3(-4, 19.5, z), new T.Vector3(2, 34, z + 2), new T.Vector3(10, 36, z), new T.Vector3(14, 30, z - 1)]);
      mk(T, g, new T.TubeGeometry(curve, 12, .45, 5, false), M(c, { roughness: .6 }), 0, 0, 0, 'wire');
    });
    // pan-tilt camera bracket on the front block, camera board and lens
    mk(T, g, new T.BoxGeometry(6, 4, 8), blackM, 15, 30, -4, 'servo');
    mk(T, g, new T.BoxGeometry(2.4, 18, 12), black, 14, 39, -4, 'bracket');
    mk(T, g, new T.BoxGeometry(8, 2.4, 12), black, 17, 47, -4, 'bracket');
    mk(T, g, new T.BoxGeometry(2, 11, 11), M('#1d1f24', { roughness: .5 }), 21.5, 42, -4, 'camera-board');
    const cam = mk(T, g, new T.CylinderGeometry(3, 3.4, 5, 16), M('#08080a', { metalness: .6, roughness: .2 }), 25, 42, -4, 'camera', [0, 0, Math.PI / 2]);
    mk(T, g, new T.CircleGeometry(2.2, 16), M('#1a3a66', { metalness: .9, roughness: .05 }), 27.6, 42, -4, 'lens', [0, Math.PI / 2, 0]);
    const led = mk(T, g, new T.SphereGeometry(.8, 8, 6), new T.MeshStandardMaterial({ color: 0x441111, emissive: 0xff2a2a, emissiveIntensity: .2 }), 22.6, 37, 1, 'led');
    const cameraMount = new T.Object3D(); cameraMount.position.set(28, 42, -4); g.add(cameraMount);
    // four mecanum wheels
    const wheels = [];
    for (const [x, z] of [[15, -17], [15, 17], [-17, -17], [-17, 17]]) {
      const w = mecanumWheel(T, yellow, rubber, chip); w.position.set(x, 9.4, z); w.name = 'wheel'; g.add(w); wheels.push(w);
    }
    return { group: g, wheels, cameraMount, led, camera: cam };
  }

  function profile(T, pts) { const s = new T.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]); s.closePath(); return s; }
  function extrude(T, shape, depth, bevel) {
    const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 6 });
    g.translate(0, 0, -depth / 2); return g;
  }
  function carWheel(T, parent, x, z, r, w, hubMat) {
    const wg = new T.Group(); wg.name = 'wheel'; wg.position.set(x, r, z);
    const tyre = new T.Mesh(new T.CylinderGeometry(r, r, w, 16), new T.MeshStandardMaterial({ color: 0x111111, roughness: .9 }));
    tyre.rotation.x = Math.PI / 2; tyre.castShadow = true; wg.add(tyre);
    const cap = new T.Mesh(new T.CylinderGeometry(r * .55, r * .55, w + .4, 14), hubMat); cap.rotation.x = Math.PI / 2; wg.add(cap);
    parent.add(wg); return wg;
  }
  function lamp(T, color, base) { return new T.MeshStandardMaterial({ color: new T.Color(color).convertSRGBToLinear(), emissive: new T.Color(color), emissiveIntensity: base, roughness: .3 }); }

  // Premier Padmini kaali-peeli: rounded 1960s sedan, black body, yellow roof
  function buildTaxi(T, M) {
    const g = new T.Group(); g.name = 'taxi';
    const black = M('#0e0f11', { roughness: .25, metalness: .55 }), yellow = M('#ffcc00', { roughness: .35, metalness: .2 });
    const chrome = M('#d9dde3', { metalness: .95, roughness: .15 }), glass = M('#1a2430', { roughness: .1, metalness: .6 });
    const lower = profile(T, [[-27, 4], [27, 4], [28.5, 8], [27.5, 13], [24, 15.5], [-23, 15.5], [-27.5, 13], [-28.5, 8]]);
    mk(T, g, extrude(T, lower, 22, 2), black, 0, 0, 0, 'body-lower');
    const cabin = profile(T, [[-15, 15.5], [12, 15.5], [7, 25], [-11, 25]]);
    mk(T, g, extrude(T, cabin, 20, 1.5), yellow, 0, 0, 0, 'cabin');
    mk(T, g, extrude(T, profile(T, [[-11.5, 24.4], [7.5, 24.4], [7, 26.6], [-11, 26.6]]), 20, 1.5), yellow, 0, 0, 0, 'body-upper');
    mk(T, g, new T.BoxGeometry(20, 6.5, 23.4), glass, -2, 20.2, 0, 'windows');
    mk(T, g, extrude(T, profile(T, [[11.3, 16.6], [12.9, 16.6], [8.3, 24.4], [6.7, 24.4]]), 17, .4), glass, 0, 0, 0, 'windscreen');
    mk(T, g, extrude(T, profile(T, [[-14.4, 16.6], [-16, 16.6], [-12, 24.4], [-10.4, 24.4]]), 17, .4), glass, 0, 0, 0, 'rear-screen');
    const sc = document.createElement('canvas'); sc.width = 128; sc.height = 40; const sx = sc.getContext('2d');
    sx.fillStyle = '#fff2b8'; sx.fillRect(0, 0, 128, 40); sx.fillStyle = '#111'; sx.font = 'bold 28px sans-serif'; sx.textAlign = 'center'; sx.fillText('TAXI', 64, 30);
    const signTex = new T.CanvasTexture(sc);
    mk(T, g, new T.BoxGeometry(5, 3.4, 11), new T.MeshStandardMaterial({ map: signTex, emissive: 0xffe28a, emissiveIntensity: .35, emissiveMap: signTex }), -2, 30, 0, 'roof-sign');
    mk(T, g, new T.BoxGeometry(2, 2.6, 25), chrome, 29.6, 7, 0, 'bumper-front');
    mk(T, g, new T.BoxGeometry(2, 2.6, 25), chrome, -29.6, 7, 0, 'bumper-rear');
    mk(T, g, new T.BoxGeometry(1.2, 2.4, 10), chrome, 29.2, 11, 0, 'grille');
    const head = [], tail = [];
    for (const z of [-8.5, 8.5]) {
      const hm = lamp(T, '#fff4d6', .5);
      head.push(mk(T, g, new T.CylinderGeometry(2.1, 2.1, 1, 14), hm, 29, 11.5, z, 'headlight', [0, 0, Math.PI / 2]));
      const tm = lamp(T, '#ff2a1a', .4);
      tail.push(mk(T, g, new T.BoxGeometry(1, 2.2, 3.4), tm, -29.4, 11.5, z, 'taillight'));
    }
    const hub = M('#c9ced6', { metalness: .9, roughness: .2 });
    for (const [x, z] of [[17, -11.5], [17, 11.5], [-17, -11.5], [-17, 11.5]]) carWheel(T, g, x, z, 5.6, 4.5, hub);
    return { group: g, head, tail, brake: tail };
  }

  // BEST double-door city bus: rounded red body, window band, glowing route board
  function buildBus(T, M) {
    const g = new T.Group(); g.name = 'bus';
    const red = M('#c8102e', { roughness: .45, metalness: .2 }), glass = M('#16202b', { roughness: .1, metalness: .6 });
    const white = M('#f1f1ef', { roughness: .5 }), dark = M('#1c1c1f', { roughness: .8 });
    const body = profile(T, [[-41, 4], [41, 4], [42.5, 7], [42.5, 36], [40, 39], [-40, 39], [-42.5, 36], [-42.5, 7]]);
    mk(T, g, extrude(T, body, 28, 2.2), red, 0, 0, 0, 'body');
    mk(T, g, new T.BoxGeometry(80, 9, 32.6), glass, -1, 27, 0, 'windows');
    mk(T, g, new T.BoxGeometry(84, 2.4, 32.4), white, 0, 20.6, 0, 'stripe');
    mk(T, g, new T.BoxGeometry(1, 20, 32.4), glass, 43.2, 26, 0, 'windscreen');
    for (const x of [14, -18]) mk(T, g, new T.BoxGeometry(8, 22, 32.8), dark, x, 16, 0, 'door');
    const rc = document.createElement('canvas'); rc.width = 256; rc.height = 48; const rx = rc.getContext('2d');
    rx.fillStyle = '#111'; rx.fillRect(0, 0, 256, 48); rx.fillStyle = '#ffb000'; rx.font = 'bold 30px monospace'; rx.fillText('103 COLABA', 14, 35);
    const rt = new T.CanvasTexture(rc);
    mk(T, g, new T.PlaneGeometry(22, 4.2), new T.MeshStandardMaterial({ map: rt, emissiveMap: rt, emissive: 0xffffff, emissiveIntensity: .9 }), 44.6, 35.5, 0, 'route-board', [0, Math.PI / 2, 0]);
    const head = [], tail = [], brake = [];
    for (const z of [-11, 11]) {
      head.push(mk(T, g, new T.CylinderGeometry(2.4, 2.4, 1, 14), lamp(T, '#fff4d6', .5), 44.4, 9, z, 'headlight', [0, 0, Math.PI / 2]));
      const bm = lamp(T, '#ff2a1a', .35);
      const t = mk(T, g, new T.BoxGeometry(1, 4, 3), bm, -44.5, 10, z, 'taillight'); tail.push(t); brake.push(t);
    }
    const hub = M('#9aa0a8', { metalness: .8, roughness: .3 });
    for (const [x, z] of [[27, -14.5], [27, 14.5], [-27, -14.5], [-27, 14.5]]) carWheel(T, g, x, z, 7.5, 5, hub);
    return { group: g, head, tail, brake };
  }

  const api = { buildRobot, buildTaxi, buildBus };
  root.Models = Object.assign(root.Models || {}, api);
})(typeof window !== 'undefined' ? window : globalThis);
