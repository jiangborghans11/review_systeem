// SOURCE of scene.js (the shipped file is this + three.js, tree-shaken into one bundle).
// Rebuild after an edit:  npm i three@0.170.0 esbuild  &&  npx esbuild scene.src.js --bundle --minify --format=esm --target=es2020 --outfile=scene.js
// Social Wave: lips holding twin cherries, real-time. Plain three.js, no add-ons, no model files.
// Everything is built from math at load, so the whole sculpture ships as a few KB of code.
import * as T from 'three';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function rng(seed) {
  return () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* ---------- studio: softboxes baked into an environment map ---------- */
function buildEnv(renderer) {
  const s = new T.Scene();
  const shellGeo = new T.SphereGeometry(30, 32, 24), sp = shellGeo.attributes.position, sc = new Float32Array(sp.count * 3);
  const dark = new T.Color(0x0b0406), paper = new T.Color(0xf9e6de).multiplyScalar(0.2), tmp = new T.Color();
  for (let i = 0; i < sp.count; i++) { tmp.copy(dark).lerp(paper, smooth(0.15, -0.75, sp.getY(i) / 30)); sc[i * 3] = tmp.r; sc[i * 3 + 1] = tmp.g; sc[i * 3 + 2] = tmp.b; }
  shellGeo.setAttribute('color', new T.BufferAttribute(sc, 3));
  s.add(new T.Mesh(shellGeo, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
  const soft = document.createElement('canvas'); soft.width = soft.height = 128;
  const sg = soft.getContext('2d');
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
    const ex = Math.min(x, 127 - x) / 30, ey = Math.min(y, 127 - y) / 30, v = Math.round(255 * smooth(0, 1, Math.min(ex, 1)) * smooth(0, 1, Math.min(ey, 1)));
    sg.fillStyle = `rgb(${v},${v},${v})`; sg.fillRect(x, y, 1, 1);
  }
  const softTex = new T.CanvasTexture(soft);
  const box = (w, h, color, k, pos, hard) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(k), map: hard ? null : softTex, side: T.DoubleSide }));
    m.position.set(pos[0], pos[1], pos[2]); m.lookAt(0, 0, 0); s.add(m);
  };
  box(11, 6.5, 0xffffff, 6.0, [-5, 8, 7]);        // key softbox, top left
  box(1.8, 12, 0xfff0ea, 9.0, [9, 1.5, 3.5]);     // strip, right edge
  box(1.5, 1.5, 0xffffff, 18, [3.2, 5.5, 9], 1);  // small hard light: the sparkle
  box(14, 9, 0xffd4cc, 0.6, [0, 2, -10]);         // back fill
  box(8, 12, 0xf9e6de, 0.7, [-11, -1, 2]);        // left fill
  const pm = new T.PMREMGenerator(renderer);
  const tex = pm.fromScene(s, 0.015).texture;
  pm.dispose();
  s.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  return tex;
}

/* ---------- lips ---------- */
const LIP = { Hu: 0.39, Hl: 0.47, Du: 0.27, Dl: 0.33, arch: 0.36, tuck: 0.12, lift: 0.03, parting: 0.034 };
const lipLine = u => LIP.lift * Math.pow(Math.abs(u), 3) - 0.04 * Math.exp(-Math.pow(u / 0.16, 2)) + 0.028 * Math.exp(-Math.pow((Math.abs(u) - 0.42) / 0.26, 2));
const lipGap = u => 0.004 + LIP.parting * Math.exp(-Math.pow(u / 0.2, 2));
const zBase = u => -LIP.arch * u * u - LIP.tuck * Math.pow(Math.abs(u), 5);

// Cross-sections as closed loops in (t, z): t = 0 at the lip line, 1 at the outer border; z = forward.
// Both loops start at the back so the texture seam is never seen.
const UPPER_PROFILE = [[0.45, -0.22], [0.10, -0.10], [0.00, 0.46], [0.022, 0.70], [0.10, 0.91], [0.28, 1.00], [0.54, 0.84], [0.78, 0.46], [0.94, 0.15], [1.00, 0.00], [0.82, -0.16]];
const LOWER_PROFILE = [[0.45, -0.24], [0.10, -0.10], [0.00, 0.44], [0.025, 0.70], [0.12, 0.92], [0.33, 1.00], [0.58, 0.91], [0.81, 0.60], [0.96, 0.22], [1.00, 0.00], [0.82, -0.18]];

function lipGeometry(upper) {
  const NU = 150, NV = 48;
  const curve = new T.CatmullRomCurve3((upper ? UPPER_PROFILE : LOWER_PROFILE).map(p => new T.Vector3(p[0], p[1], 0)), true, 'centripetal');
  const prof = curve.getSpacedPoints(NV);
  const pos = new Float32Array((NU + 1) * NV * 3), col = new Float32Array((NU + 1) * NV * 3), uv = new Float32Array((NU + 1) * NV * 2);
  let k = 0, c = 0, q = 0;
  for (let i = 0; i <= NU; i++) {
    const u = clamp(-1 + 2 * i / NU, -0.9985, 0.9985), a = Math.abs(u);
    const mid = lipLine(u), gap = lipGap(u), round = Math.pow(1 - a * a, 0.78);
    let edge, border, depth;
    if (upper) {
      edge = mid + gap / 2;
      border = LIP.lift * a * a * a + LIP.Hu * Math.pow(1 - Math.pow(a, 1.55), 0.9) * (1 - 0.21 * Math.exp(-Math.pow(u / 0.105, 2)));
      depth = LIP.Du * round * (1 + 0.14 * Math.exp(-Math.pow(u / 0.2, 2)));
    } else {
      edge = mid - gap / 2;
      border = LIP.lift * a * a * a - LIP.Hl * Math.pow(1 - Math.pow(a, 2.2), 0.93);
      depth = LIP.Dl * round * (1 + 0.15 * Math.exp(-Math.pow((a - 0.29) / 0.2, 2)) - 0.11 * Math.exp(-Math.pow(u / 0.085, 2)));
    }
    const zb = zBase(u) + (upper ? 0.02 : 0);
    for (let j = 0; j < NV; j++) {
      const t = prof[j].x, zf = prof[j].y;
      pos[k++] = u; pos[k++] = edge + (border - edge) * t; pos[k++] = zb + depth * zf;
      const ao = lerp(0.55, 1, smooth(-0.15, 0.8, zf)) * lerp(0.8, 1, 1 - Math.pow(a, 5)) * lerp(0.32, 1, smooth(0, 0.055, t));
      col[c++] = ao; col[c++] = ao * ao; col[c++] = ao * ao;
      uv[q++] = i / NU; uv[q++] = j / NV;
    }
  }
  const idx = [];
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
    const a = i * NV + j, b = i * NV + (j + 1) % NV, d = (i + 1) * NV + j, e = (i + 1) * NV + (j + 1) % NV;
    if (upper) idx.push(a, b, d, b, e, d); else idx.push(a, d, b, b, d, e);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3));
  g.setAttribute('color', new T.BufferAttribute(col, 3));
  g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

function mouthGeometry() {
  const N = 60, pos = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const u = -0.97 + 1.94 * i / N, h = lipGap(u) / 2 + 0.06 * Math.pow(1 - u * u, 0.8), y = lipLine(u), z = zBase(u) + 0.012;
    pos.push(u, y - h, z, u, y + h, z);
    if (i < N) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  return g;
}

// Fine vertical lip creases as a normal map, so the gloss breaks into streaks the way lipstick does.
function creaseTexture() {
  const Wd = 2048, Hd = 256, c = document.createElement('canvas'); c.width = Wd; c.height = Hd;
  const g = c.getContext('2d'), r = rng(7);
  g.fillStyle = '#808080'; g.fillRect(0, 0, Wd, Hd);
  for (let i = 0; i < 460; i++) {
    const x = r() * Wd, dark = r() > 0.3, w = 1.5 + r() * 5;
    g.strokeStyle = dark ? `rgba(0,0,0,${0.06 + r() * 0.16})` : `rgba(255,255,255,${0.04 + r() * 0.1})`;
    g.lineWidth = w;
    g.beginPath(); g.moveTo(x + (r() - 0.5) * 10, -4);
    g.bezierCurveTo(x + (r() - 0.5) * 16, 90, x + (r() - 0.5) * 16, 170, x + (r() - 0.5) * 10, Hd + 4);
    g.stroke();
  }
  const img = g.getImageData(0, 0, Wd, Hd), d = img.data;
  let h = new Float32Array(Wd * Hd), t = new Float32Array(Wd * Hd);
  for (let i = 0; i < Wd * Hd; i++) h[i] = d[i * 4] / 255;
  for (let pass = 0; pass < 2; pass++) {            // soften across the lip
    for (let y = 0; y < Hd; y++) for (let x = 0; x < Wd; x++) {
      let s = 0; for (let k = -2; k <= 2; k++) s += h[y * Wd + ((x + k + Wd) % Wd)];
      t[y * Wd + x] = s / 5;
    }
    [h, t] = [t, h];
  }
  for (let y = 0; y < Hd; y++) for (let x = 0; x < Wd; x++) {
    const dx = (h[y * Wd + (x + 1) % Wd] - h[y * Wd + (x - 1 + Wd) % Wd]) * 9;
    const dy = (h[((y + 1) % Hd) * Wd + x] - h[((y - 1 + Hd) % Hd) * Wd + x]) * 2;
    const l = Math.hypot(dx, dy, 1), o = (y * Wd + x) * 4;
    d[o] = (-dx / l * 0.5 + 0.5) * 255; d[o + 1] = (-dy / l * 0.5 + 0.5) * 255; d[o + 2] = (1 / l * 0.5 + 0.5) * 255; d[o + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const tex = new T.CanvasTexture(c); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.anisotropy = 8;
  return tex;
}

/* ---------- cherries ---------- */
function cherryGeometry(radius, sutureAt) {
  const g = new T.SphereGeometry(1, 88, 64), p = g.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const phi = Math.acos(clamp(y, -1, 1)), th = Math.atan2(z, x);
    let d = Math.abs(th - sutureAt); if (d > Math.PI) d = Math.PI * 2 - d;
    const dimple = Math.exp(-Math.pow(phi / 0.42, 2)), tip = Math.exp(-Math.pow((Math.PI - phi) / 0.3, 2));
    const groove = 0.035 * Math.exp(-Math.pow(d / 0.2, 2)) * Math.pow(Math.sin(phi), 0.7);
    const wide = (1 + 0.065 * y) * (1 - groove);
    p.setXYZ(i, x * wide * radius, (y * 0.94 - 0.42 * dimple + 0.035 * tip) * radius, z * wide * radius);
    const ao = (1 - 0.5 * Math.exp(-Math.pow(phi / 0.36, 2))) * (1 - 0.35 * groove / 0.035 * 0.3);
    col[i * 3] = ao; col[i * 3 + 1] = ao * ao; col[i * 3 + 2] = ao * ao;
  }
  g.setAttribute('color', new T.BufferAttribute(col, 3));
  g.computeVertexNormals();
  // the sphere's own seam: weld normals across it
  const n = g.attributes.normal, W = 89;
  for (let row = 0; row <= 64; row++) {
    const a = row * W, b = a + 88;
    const nx = n.getX(a) + n.getX(b), ny = n.getY(a) + n.getY(b), nz = n.getZ(a) + n.getZ(b), l = Math.hypot(nx, ny, nz) || 1;
    n.setXYZ(a, nx / l, ny / l, nz / l); n.setXYZ(b, nx / l, ny / l, nz / l);
  }
  return g;
}

function speckleTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
  const g = c.getContext('2d'), r = rng(21);
  g.fillStyle = '#dcdcdc'; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 34; i++) {
    const x = r() * 1024, y = r() * 512, s = 50 + r() * 130, gr = g.createRadialGradient(x, y, 0, x, y, s);
    gr.addColorStop(0, `rgba(118,92,92,${0.22 + r() * 0.24})`); gr.addColorStop(1, 'rgba(118,92,92,0)');
    g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2);
  }
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = `rgba(255,236,220,${0.18 + r() * 0.38})`;
    g.beginPath(); g.arc(r() * 1024, 70 + r() * 372, 0.45 + r() * 0.75, 0, 7); g.fill();
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.anisotropy = 4;
  return t;
}

function stemGeometry(points, r0, r1, rMid) {
  const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(p[0], p[1], p[2])), false, 'centripetal');
  const S = 56, R = 10, fr = curve.computeFrenetFrames(S, false), pos = [], col = [], idx = [];
  const brown = new T.Color(0x6a4720), lime = new T.Color(0x7f8d2c), green = new T.Color(0x55701f), cc = new T.Color();
  for (let i = 0; i <= S; i++) {
    const t = i / S, c = curve.getPointAt(t), N = fr.normals[i], B = fr.binormals[i];
    const rad = lerp(rMid, r0, Math.pow(1 - t, 7)) + (r1 - rMid) * Math.pow(t, 9) + 0.0018 * Math.sin(t * 34);
    if (t < 0.1) cc.copy(brown).lerp(lime, t / 0.1); else cc.copy(lime).lerp(green, smooth(0.1, 0.85, t));
    for (let j = 0; j < R; j++) {
      const a = j / R * Math.PI * 2, cs = Math.cos(a) * rad, sn = Math.sin(a) * rad;
      pos.push(c.x + N.x * cs + B.x * sn, c.y + N.y * cs + B.y * sn, c.z + N.z * cs + B.z * sn);
      col.push(cc.r, cc.g, cc.b);
      if (i < S) { const p = i * R + j, q = i * R + (j + 1) % R; idx.push(p, q, p + R, q, q + R, p + R); }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/* ---------- stage ---------- */
export function createStage(canvas, opts = {}) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.VSMShadowMap;

  const scene = new T.Scene();
  scene.environment = buildEnv(renderer);
  const FOV = 26, camera = new T.PerspectiveCamera(FOV, 1, 0.05, 80);

  const key = new T.DirectionalLight(0xffffff, 1.5);
  key.position.set(-2.0, 3.6, 9); key.castShadow = true;
  key.shadow.mapSize.set(opts.lite ? 1024 : 2048, opts.lite ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -3.2, right: 3.2, top: 3.2, bottom: -3.2, near: 1, far: 22 });
  key.shadow.radius = 14; key.shadow.blurSamples = 18; key.shadow.bias = -0.0004;
  scene.add(key, key.target);

  const shadowMat = new T.ShadowMaterial({ color: 0x2a0006, opacity: 0.24 });
  const catcher = new T.Mesh(new T.PlaneGeometry(16, 16), shadowMat);
  catcher.position.z = -0.62; catcher.receiveShadow = true; scene.add(catcher);

  const root = new T.Group(); scene.add(root);
  const CENTER_Y = 0.74;

  // lips
  const lipMat = new T.MeshPhysicalMaterial({
    color: 0xd2132f, roughness: 0.30, clearcoat: 1, clearcoatRoughness: 0.06, vertexColors: true,
    emissive: 0x2a0008, emissiveIntensity: 0.5
  });
  lipMat.normalMap = lipMat.clearcoatNormalMap = creaseTexture();
  lipMat.normalScale.set(0.8, 0.8); lipMat.clearcoatNormalScale.set(0.3, 0.3);
  const lips = new T.Group();
  const upper = new T.Mesh(lipGeometry(true), lipMat), lower = new T.Mesh(lipGeometry(false), lipMat);
  const mouth = new T.Mesh(mouthGeometry(), new T.MeshBasicMaterial({ color: 0x160104 }));
  upper.castShadow = lower.castShadow = true;
  lips.add(upper, lower, mouth);
  lips.position.y = CENTER_Y; root.add(lips);

  // twin cherries: two pendulums on one joint
  const cherryMat = new T.MeshPhysicalMaterial({
    color: 0xbd0a22, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.045, vertexColors: true,
    map: speckleTexture(), emissive: 0x33000a, emissiveIntensity: 0.55
  });
  const stemMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 });
  const R = 0.40, joint = new T.Group();
  joint.position.set(0, CENTER_Y + lipLine(0), 0.115); root.add(joint);
  const nub = new T.Mesh(new T.SphereGeometry(0.058, 16, 12), new T.MeshStandardMaterial({ color: 0x6b4520, roughness: 0.7 }));
  nub.scale.set(1.25, 0.8, 1); nub.castShadow = true; joint.add(nub);

  const defs = [
    { c: [-0.43, -1.20, 0.13], spin: 0.9, suture: 2.2 },
    { c: [0.44, -1.47, 0.20], spin: -1.3, suture: 0.6 }
  ];
  const pends = defs.map((d, i) => {
    const g = new T.Group(), [cx, cy, cz] = d.c;
    const top = cy + R * 0.56;
    const stem = new T.Mesh(stemGeometry([[0, 0, 0], [cx * 0.10, -0.03, 0.13], [cx * 0.42, cy * 0.30, cz + 0.10], [cx * 0.86, cy * 0.72, cz + 0.02], [cx, top, cz]], 0.046, 0.034, 0.0205), stemMat);
    const cherry = new T.Mesh(cherryGeometry(R, d.suture), cherryMat);
    cherry.position.set(cx, cy, cz); cherry.rotation.set(0.12 * (i ? 1 : -1), d.spin, 0.08 * (i ? -1 : 1));
    stem.castShadow = cherry.castShadow = true;
    g.add(stem, cherry); joint.add(g);
    return { g, cherry, cx, cy, L: Math.abs(cy), ax: 0, az: 0, vx: 0, vz: 0, phase: i * 2.1 };
  });

  /* state */
  const S = {
    w: 1, h: 1, ax: 0.5, ay: 0.5, ppu: 100, mode: 'hero', progress: 0,
    px: 0, py: 0, yaw: 0, pitch: 0, yawV: 0, time: 0, lift: 0
  };
  const v3 = new T.Vector3(), tgt = new T.Vector3(), camFrom = new T.Vector3(), camTo = new T.Vector3();

  function resize(w, h, dpr) {
    S.w = w; S.h = h;
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  // where the sculpture's centre sits (canvas px) and how many px one unit is (lips are 2 units wide)
  function setAnchor(x, y, ppu) { S.ax = x; S.ay = y; S.ppu = ppu; }
  function setPointer(nx, ny) { S.px = clamp(nx, -1, 1); S.py = clamp(ny, -1, 1); }
  function setProgress(p) { S.progress = clamp(p, 0, 1); }
  // 'hero' = lips holding the pair; 'outro' = the pair on its own, a little larger
  function setMode(m) {
    S.mode = m; lips.visible = m === 'hero';
    S.lift = m === "hero" ? 0 : 0.30; root.scale.setScalar(m === "hero" ? 1 : 1.18);
  }
  function flick(which, ix, iz) {
    pends.forEach((p, i) => { if (which === i || which < 0) { p.vx += ix * (i === which || which < 0 ? 1 : 0.35); p.vz += iz; } });
  }
  function settle() { pends.forEach(p => { p.ax = p.az = p.vx = p.vz = 0; }); S.yaw = S.pitch = S.yawV = 0; }

  function tick(dt) {
    dt = clamp(dt, 0.001, 0.05); S.time += dt;
    const t = S.time, calm = 1 - smooth(0, 0.5, S.progress);
    // lips follow the pointer, softly
    const yawT = S.px * 0.40 * calm + Math.sin(t * 0.55) * 0.045 * calm, pitchT = S.py * 0.17 * calm + Math.sin(t * 0.8 + 1) * 0.02 * calm;
    const prevYaw = S.yaw, k = 1 - Math.exp(-dt * 4.2);
    S.yaw += (yawT - S.yaw) * k; S.pitch += (pitchT - S.pitch) * k;
    const yawV = (S.yaw - prevYaw) / dt, yawA = (yawV - S.yawV) / dt; S.yawV = yawV;
    root.rotation.set(S.pitch, S.yaw, Math.sin(t * 0.47) * 0.012 * calm);
    root.position.y = S.lift + Math.sin(t * 1.05) * 0.018 * calm;
    upper.position.y = Math.sin(t * 1.3) * 0.004; lower.position.y = -Math.sin(t * 1.3) * 0.006;

    // pendulums
    const W2 = 30, DAMP = 0.85;
    for (const p of pends) {
      let fx = -W2 * p.ax - DAMP * p.vx - yawA * 0.012 - yawV * 0.05 + Math.sin(t * 0.9 + p.phase) * 0.22 * calm;
      let fz = -W2 * p.az - DAMP * p.vz + Math.sin(t * 0.7 + p.phase * 1.7) * 0.10 * calm;
      p.vx = clamp(p.vx + fx * dt, -4.5, 4.5); p.vz = clamp(p.vz + fz * dt, -3.5, 3.5);
      p.ax = clamp(p.ax + p.vx * dt, -0.6, 0.6); p.az = clamp(p.az + p.vz * dt, -0.45, 0.45);
    }
    // keep the two from passing through each other
    const [a, b] = pends, xa = a.cx + a.L * a.ax, xb = b.cx + b.L * b.ax, over = (2 * R * 0.94) - (xb - xa);
    if (over > 0) { const push = over * 26; a.vx -= push * dt; b.vx += push * dt; a.ax -= over * 0.25 / a.L; b.ax += over * 0.25 / b.L; }
    for (const p of pends) p.g.rotation.set(p.az * calm - S.pitch, 0, p.ax * calm);

    // camera: framed on the anchor, then diving into the right-hand cherry
    const tan = Math.tan(FOV * Math.PI / 360), d0 = S.h / (2 * S.ppu * tan);
    const e = S.progress < 0.5 ? 4 * S.progress ** 3 : 1 - Math.pow(-2 * S.progress + 2, 3) / 2;
    camFrom.set(0, 0, d0);
    b.cherry.getWorldPosition(tgt);
    camTo.set(tgt.x * 0.985, tgt.y + R * 0.05, tgt.z + R * 1.42);
    camera.position.lerpVectors(camFrom, camTo, e);
    v3.set(0, 0, 0).lerp(tgt, smooth(0, 0.55, S.progress));
    camera.lookAt(v3);
    const off = 1 - smooth(0, 0.6, S.progress);
    camera.setViewOffset(S.w, S.h, (S.w / 2 - S.ax) * off, (S.h / 2 - S.ay) * off, S.w, S.h);
    shadowMat.opacity = 0.24 * (1 - smooth(0.02, 0.4, S.progress));
    catcher.visible = shadowMat.opacity > 0.002;
  }
  function render() { renderer.render(scene, camera); }
  // screen position (canvas px) and radius of each cherry, for hit-testing flicks
  function cherryScreen(i) {
    pends[i].cherry.getWorldPosition(v3); const dist = camera.position.distanceTo(v3);
    v3.project(camera);
    return { x: (v3.x * 0.5 + 0.5) * S.w, y: (-v3.y * 0.5 + 0.5) * S.h, r: R * S.h / (2 * dist * Math.tan(FOV * Math.PI / 360)) };
  }
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', () => { scene.environment = buildEnv(renderer); });

  return { resize, setAnchor, setPointer, setProgress, setMode, flick, settle, tick, render, cherryScreen, state: S };
}
