// SOURCE of scene.js (the shipped file is this + three.js, tree-shaken into one bundle).
// Rebuild after an edit:  npm i three@0.170.0 esbuild  &&  npx esbuild scene.src.js --bundle --minify --format=esm --target=es2020 --outfile=scene.js
// Social Wave: twin cherries (optionally held by lips), real-time. Plain three.js, no add-ons, no model files.
// Everything is built from math at load: shapes, skin textures, water beads and the studio light.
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
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/* ---------- studio: softboxes baked into an environment map ---------- */
function buildEnv(renderer) {
  const s = new T.Scene();
  const shellGeo = new T.SphereGeometry(30, 32, 24), sp = shellGeo.attributes.position, sc = new Float32Array(sp.count * 3);
  const dark = new T.Color(0x0b0406), paper = new T.Color(0xf9e6de).multiplyScalar(0.2), tmp = new T.Color();
  for (let i = 0; i < sp.count; i++) { tmp.copy(dark).lerp(paper, smooth(0.15, -0.75, sp.getY(i) / 30)); sc[i * 3] = tmp.r; sc[i * 3 + 1] = tmp.g; sc[i * 3 + 2] = tmp.b; }
  shellGeo.setAttribute('color', new T.BufferAttribute(sc, 3));
  s.add(new T.Mesh(shellGeo, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
  const soft = cv(128, 128), sg = soft.getContext('2d');
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
    const ex = Math.min(x, 127 - x) / 34, ey = Math.min(y, 127 - y) / 34, v = Math.round(255 * smooth(0, 1, Math.min(ex, 1)) * smooth(0, 1, Math.min(ey, 1)));
    sg.fillStyle = `rgb(${v},${v},${v})`; sg.fillRect(x, y, 1, 1);
  }
  const softTex = new T.CanvasTexture(soft);
  const box = (w, h, color, k, pos, hard) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(k), map: hard ? null : softTex, side: T.DoubleSide }));
    m.position.set(pos[0], pos[1], pos[2]); m.lookAt(0, 0, 0); s.add(m);
  };
  box(11, 6.5, 0xffffff, 6.2, [-5, 8, 7]);        // key softbox, top left
  box(7, 4.5, 0xfff6f0, 3.6, [7, 8, -2]);         // second softbox, top right, a little behind
  box(1.8, 12, 0xfff0ea, 8.5, [9, 1.5, 3.5]);     // strip, right edge
  box(1.5, 10, 0xfff4ee, 7.5, [-9, 0.5, -4.5]);   // kicker, back left: the thin rim that lifts an edge off the page
  box(1.2, 1.2, 0xffffff, 22, [3.2, 5.5, 9], 1);  // small hard light: the sparkle
  box(14, 9, 0xffd4cc, 0.6, [0, 2, -10]);         // back fill
  box(8, 12, 0xf9e6de, 0.6, [-11, -1, 2]);        // left fill
  const pm = new T.PMREMGenerator(renderer);
  const tex = pm.fromScene(s, 0.012).texture;
  pm.dispose();
  s.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  return tex;
}

/* ---------- procedural textures ---------- */
// value noise that tiles left to right, painted into g
function tileNoise(g, w, h, cells, r, alpha) {
  const ch = Math.max(2, Math.round(cells * h / w)), c = cv(cells + 1, ch), x = c.getContext('2d'), id = x.createImageData(cells + 1, ch);
  for (let j = 0; j < ch; j++) for (let i = 0; i <= cells; i++) {
    const o = (j * (cells + 1) + i) * 4, v = i === cells ? id.data[j * (cells + 1) * 4] : (r() * 255) | 0;
    id.data[o] = id.data[o + 1] = id.data[o + 2] = v; id.data[o + 3] = 255;
  }
  x.putImageData(id, 0, 0);
  g.globalAlpha = alpha; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(c, 0.5, 0, cells, ch, 0, 0, w, h);
  g.globalAlpha = 1;
}
function heightToNormal(c, sx, sy) {
  const g = c.getContext('2d'), W = c.width, H = c.height, img = g.getImageData(0, 0, W, H), d = img.data, h = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) h[i] = d[i * 4] / 255;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (h[y * W + (x + 1) % W] - h[y * W + (x - 1 + W) % W]) * sx;
    const dy = (h[Math.min(H - 1, y + 1) * W + x] - h[Math.max(0, y - 1) * W + x]) * sy;
    const l = Math.hypot(dx, dy, 1), o = (y * W + x) * 4;
    d[o] = (-dx / l * 0.5 + 0.5) * 255; d[o + 1] = (-dy / l * 0.5 + 0.5) * 255; d[o + 2] = (1 / l * 0.5 + 0.5) * 255; d[o + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8;
  return t;
}

/* ---------- light through flesh: a cheap stand-in for subsurface scattering ----------
   Fruit and lips are not paint on plastic. Light enters, scatters and leaves somewhere else,
   so shadows glow red and thin edges light up. Three terms: light from behind the surface
   (environment), a back light shining through, and a soft wrap near the edges. */
function addSubsurface(mat, color, amount) {
  mat.userData.sss = { uSssColor: { value: new T.Color(color) }, uSss: { value: new T.Vector3(amount[0], amount[1], amount[2]) } };
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, mat.userData.sss);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uSssColor;\nuniform vec3 uSss;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      {
        vec3 sN = normalize( normal ), sV = normalize( vViewPosition );
        float thin = pow( 1.0 - saturate( dot( sN, sV ) ), 1.5 );
        #if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
          reflectedLight.indirectDiffuse += getIBLIrradiance( -sN ) * RECIPROCAL_PI * uSssColor * uSss.x * ( 0.18 + 0.82 * thin );
        #endif
        #if NUM_DIR_LIGHTS > 0
          for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
            vec3 sL = directionalLights[ i ].direction;
            float through = pow( saturate( dot( sV, - normalize( sL + sN * 0.5 ) ) ), 2.2 );
            float wrap = saturate( ( dot( sN, sL ) + 0.55 ) / 1.55 ) * thin;
            reflectedLight.directDiffuse += directionalLights[ i ].color * uSssColor * ( through * uSss.y + wrap * uSss.z );
          }
        #endif
      }`);
  };
  mat.customProgramCacheKey = () => 'sss';
  return mat;
}

/* ---------- lips ---------- */
const LIP = { Hu: 0.40, Hl: 0.48, Du: 0.28, Dl: 0.34, arch: 0.36, tuck: 0.12, lift: 0.035, parting: 0.034 };
const lipLine = u => LIP.lift * Math.pow(Math.abs(u), 3) - 0.04 * Math.exp(-Math.pow(u / 0.16, 2)) + 0.028 * Math.exp(-Math.pow((Math.abs(u) - 0.42) / 0.26, 2));
const lipGap = u => 0.004 + LIP.parting * Math.exp(-Math.pow(u / 0.2, 2));
const zBase = u => -LIP.arch * u * u - LIP.tuck * Math.pow(Math.abs(u), 5);
// Cross-sections as closed loops in (t, z): t = 0 at the lip line, 1 at the outer border; z = forward.
const UPPER_PROFILE = [[0.45, -0.22], [0.10, -0.10], [0.00, 0.46], [0.022, 0.70], [0.10, 0.91], [0.28, 1.00], [0.54, 0.84], [0.78, 0.46], [0.94, 0.15], [1.00, 0.00], [0.82, -0.16]];
const LOWER_PROFILE = [[0.45, -0.24], [0.10, -0.10], [0.00, 0.44], [0.025, 0.70], [0.12, 0.92], [0.33, 1.00], [0.58, 0.91], [0.81, 0.60], [0.96, 0.22], [1.00, 0.00], [0.82, -0.18]];

function lipGeometry(upper) {
  const NU = 160, NV = 52;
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
      border = LIP.lift * a * a * a + LIP.Hu * Math.pow(1 - Math.pow(a, 1.55), 0.9) * (1 - 0.22 * Math.exp(-Math.pow(u / 0.1, 2)));
      depth = LIP.Du * round * (1 + 0.16 * Math.exp(-Math.pow(u / 0.2, 2)));
    } else {
      edge = mid - gap / 2;
      border = LIP.lift * a * a * a - LIP.Hl * Math.pow(1 - Math.pow(a, 2.2), 0.93);
      depth = LIP.Dl * round * (1 + 0.15 * Math.exp(-Math.pow((a - 0.29) / 0.2, 2)) - 0.11 * Math.exp(-Math.pow(u / 0.085, 2)));
    }
    const zb = zBase(u) + (upper ? 0.02 : 0);
    for (let j = 0; j < NV; j++) {
      const t = prof[j].x, zf = prof[j].y;
      pos[k++] = u; pos[k++] = edge + (border - edge) * t; pos[k++] = zb + depth * zf;
      // tone: deeper at the line, the corners and the outer border, fullest red on the bulge
      const ao = lerp(0.5, 1, smooth(-0.15, 0.8, zf)) * lerp(0.78, 1, 1 - Math.pow(a, 5)) * lerp(0.34, 1, smooth(0, 0.055, t)) * lerp(1, 0.82, smooth(0.7, 1, t));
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
// fine vertical creases plus skin grain, so gloss breaks into streaks and glints the way lipstick does
function creaseTexture() {
  const Wd = 2048, Hd = 256, c = cv(Wd, Hd), g = c.getContext('2d'), r = rng(7);
  g.fillStyle = '#808080'; g.fillRect(0, 0, Wd, Hd);
  for (let i = 0; i < 520; i++) {
    const x = r() * Wd, darkLine = r() > 0.3, w = 1.5 + r() * 5;
    g.strokeStyle = darkLine ? `rgba(0,0,0,${0.06 + r() * 0.17})` : `rgba(255,255,255,${0.04 + r() * 0.1})`;
    g.lineWidth = w;
    g.beginPath(); g.moveTo(x + (r() - 0.5) * 10, -4);
    g.bezierCurveTo(x + (r() - 0.5) * 18, 90, x + (r() - 0.5) * 18, 170, x + (r() - 0.5) * 10, Hd + 4);
    g.stroke();
  }
  tileNoise(g, Wd, Hd, 512, r, 0.10);
  const img = g.getImageData(0, 0, Wd, Hd), d = img.data;
  let h = new Float32Array(Wd * Hd), t = new Float32Array(Wd * Hd);
  for (let i = 0; i < Wd * Hd; i++) h[i] = d[i * 4];
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < Hd; y++) for (let x = 0; x < Wd; x++) {
      let s = 0; for (let k = -2; k <= 2; k++) s += h[y * Wd + ((x + k + Wd) % Wd)];
      t[y * Wd + x] = s / 5;
    }
    [h, t] = [t, h];
  }
  for (let i = 0; i < Wd * Hd; i++) d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = h[i];
  g.putImageData(img, 0, 0);
  return heightToNormal(c, 9, 2.4);
}

/* ---------- cherries ---------- */
// unit-sphere point -> cherry: shoulders, stem cavity, the seam down one side, a soft point at the bottom
function cherryWarp(x, y, z, seam, out) {
  const phi = Math.acos(clamp(y, -1, 1)), th = Math.atan2(z, x), sinp = Math.sin(phi);
  let d = Math.abs(th - seam); if (d > Math.PI) d = Math.PI * 2 - d;
  const cavity = Math.exp(-Math.pow(phi / 0.40, 2));
  const tip = Math.exp(-Math.pow((Math.PI - phi) / 0.55, 2)), scar = Math.exp(-Math.pow((Math.PI - phi) / 0.07, 2));
  const groove = 0.05 * Math.exp(-Math.pow(d / 0.17, 2)) * Math.pow(sinp, 0.6) * (0.35 + 0.65 * Math.exp(-Math.pow(phi / 1.5, 2)));
  const cheeks = 0.024 * Math.exp(-Math.pow((d - 0.5) / 0.32, 2)) * sinp;
  const lump = 0.010 * Math.sin(3 * th + 1.3) * Math.sin(2 * phi + 0.4) + 0.006 * Math.sin(5 * th + 2.1) * Math.sin(3 * phi + 1.0);
  const wide = (1 + 0.085 * y) * (1 - groove + cheeks + lump);
  const notch = 0.06 * Math.exp(-Math.pow(d / 0.32, 2)) * Math.exp(-Math.pow((phi - 0.6) / 0.32, 2));
  out.x = x * wide; out.z = z * wide * 0.95;
  out.y = y * 0.93 - 0.40 * cavity - 0.045 * tip + 0.03 * scar - notch;
  return groove;
}
function cherryGeometry(radius, seam, lite) {
  const SU = lite ? 80 : 128, SV = lite ? 56 : 92;
  const g = new T.SphereGeometry(1, SU, SV), p = g.attributes.position, col = new Float32Array(p.count * 3), o = { x: 0, y: 0, z: 0 };
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), phi = Math.acos(clamp(y, -1, 1));
    const groove = cherryWarp(p.getX(i), y, p.getZ(i), seam, o);
    p.setXYZ(i, o.x * radius, o.y * radius, o.z * radius);
    const ao = (1 - 0.55 * Math.exp(-Math.pow(phi / 0.34, 2))) * (1 - groove * 3.2);
    col[i * 3] = ao; col[i * 3 + 1] = ao * ao; col[i * 3 + 2] = ao * ao;
  }
  g.setAttribute('color', new T.BufferAttribute(col, 3));
  g.computeVertexNormals();
  const n = g.attributes.normal, W = SU + 1;   // weld the sphere's own seam
  for (let row = 0; row <= SV; row++) {
    const a = row * W, b = a + SU;
    const nx = n.getX(a) + n.getX(b), ny = n.getY(a) + n.getY(b), nz = n.getZ(a) + n.getZ(b), l = Math.hypot(nx, ny, nz) || 1;
    n.setXYZ(a, nx / l, ny / l, nz / l); n.setXYZ(b, nx / l, ny / l, nz / l);
  }
  return g;
}
// one drop about to fall
function dripGeometry(r) {
  const pts = [];
  for (let i = 0; i <= 22; i++) { const t = i / 22, a = t * Math.PI; pts.push(new T.Vector2(Math.sin(a) * r * (0.55 + 0.45 * Math.pow(t, 1.6)), -t * r * 2.7 + r * 0.25 + Math.cos(a) * r * 0.25)); }
  pts[0].x = 0; pts[22].x = 0;
  return new T.LatheGeometry(pts, 18);
}
// colour: streaks running stem to tip, cloudy mottling, pale freckles
function cherrySkin(lite) {
  const W = lite ? 512 : 1024, H = W / 2, small = cv(W / 2, H / 2), s = small.getContext('2d'), r = rng(21);
  s.fillStyle = '#e2e2e2'; s.fillRect(0, 0, W / 2, H / 2);
  tileNoise(s, W / 2, H / 2, 10, r, 0.22); tileNoise(s, W / 2, H / 2, 28, r, 0.12);
  for (let i = 0; i < 190; i++) {
    const x = r() * W / 2, light = r() > 0.62;
    s.strokeStyle = light ? `rgba(255,236,230,${0.04 + r() * 0.07})` : `rgba(70,30,36,${0.04 + r() * 0.1})`;
    s.lineWidth = 1 + r() * 4;
    s.beginPath(); s.moveTo(x, 6 + r() * 30); s.bezierCurveTo(x + (r() - 0.5) * 14, H * 0.17, x + (r() - 0.5) * 14, H * 0.33, x + (r() - 0.5) * 8, H / 2 - 6 - r() * 30); s.stroke();
  }
  const c = cv(W, H), g = c.getContext('2d');
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(small, 0, 0, W, H);
  for (let i = 0; i < (lite ? 700 : 1700); i++) {
    g.fillStyle = `rgba(255,232,214,${0.10 + r() * 0.26})`;
    g.beginPath(); g.ellipse(r() * W, H * 0.16 + r() * H * 0.74, 0.5 + r() * 0.9, 0.35 + r() * 0.5, 0, 0, 7); g.fill();
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = T.RepeatWrapping; t.anisotropy = 8;
  return t;
}
// relief: very fine grain so reflections wobble like skin instead of sitting on glass
function cherryGrain(lite) {
  const W = lite ? 512 : 1024, H = W / 2, c = cv(W, H), g = c.getContext('2d'), r = rng(33);
  g.fillStyle = '#808080'; g.fillRect(0, 0, W, H);
  tileNoise(g, W, H, 24, r, 0.5); tileNoise(g, W, H, 90, r, 0.28); tileNoise(g, W, H, 300, r, 0.16);
  return heightToNormal(c, 2.2, 2.2);
}
// water: hundreds of beads placed on the real surface, a fine mist plus a few fat drops
function beads(radius, seam, count, seed, mat) {
  const r = rng(seed), geo = new T.SphereGeometry(1, 10, 8), mesh = new T.InstancedMesh(geo, mat, count);
  const P = new T.Vector3(), A = new T.Vector3(), B = new T.Vector3(), N = new T.Vector3(), X = new T.Vector3(), Y = new T.Vector3(), down = new T.Vector3(0, -1, 0);
  const o = { x: 0, y: 0, z: 0 }, m = new T.Matrix4(), basis = new T.Matrix4();
  const at = (th, phi, v) => { cherryWarp(Math.sin(phi) * Math.cos(th), Math.cos(phi), Math.sin(phi) * Math.sin(th), seam, o); return v.set(o.x * radius, o.y * radius, o.z * radius); };
  for (let i = 0; i < count; i++) {
    const th = r() * Math.PI * 2, phi = Math.acos(lerp(0.80, -0.97, r()));
    at(th, phi, P); at(th + 0.02, phi, A); at(th, phi + 0.02, B);
    N.crossVectors(A.sub(P), B.sub(P)).normalize(); if (N.dot(P) < 0) N.negate();
    const k = r(), size = radius * (k < 0.86 ? lerp(0.006, 0.016, r()) : k < 0.98 ? lerp(0.019, 0.034, r()) : lerp(0.038, 0.054, r()));
    Y.copy(down).addScaledVector(N, -down.dot(N)); if (Y.lengthSq() < 1e-4) Y.set(1, 0, 0); Y.normalize();
    X.crossVectors(Y, N).normalize();
    const sag = size > radius * 0.04 ? 1.28 : 1;                       // fat drops hang a little
    basis.makeBasis(X.clone().multiplyScalar(size), Y.clone().multiplyScalar(size * sag), N.clone().multiplyScalar(size * 0.58));
    m.copy(basis).setPosition(P.addScaledVector(N, size * 0.12));
    mesh.setMatrixAt(i, m);
  }
  mesh.instanceMatrix.needsUpdate = true; mesh.frustumCulled = false;
  return mesh;
}

function stemGeometry(points, r0, r1, rMid, seed) {
  const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(p[0], p[1], p[2])), false, 'centripetal');
  const S = 72, R = 12, fr = curve.computeFrenetFrames(S, false), pos = [], col = [], idx = [], r = rng(seed);
  const wood = new T.Color(0x66461f), sap = new T.Color(0x8a8a2c), leaf = new T.Color(0x7a9430), ring = new T.Color(0x4c4a18), cc = new T.Color();
  const knots = [0.22 + r() * 0.2, 0.55 + r() * 0.2];
  for (let i = 0; i <= S; i++) {
    const t = i / S, c = curve.getPointAt(t), N = fr.normals[i], B = fr.binormals[i];
    let rad = lerp(rMid, r0, Math.pow(1 - t, 6)) + (r1 - rMid) * Math.pow(t, 10);
    for (const kn of knots) rad += 0.004 * Math.exp(-Math.pow((t - kn) / 0.02, 2));
    if (t < 0.2) cc.copy(wood).lerp(sap, smooth(0.03, 0.2, t)); else cc.copy(sap).lerp(leaf, smooth(0.2, 0.85, t));
    cc.lerp(ring, smooth(0.955, 1, t) * 0.7);
    const fleck = 0.9 + 0.2 * Math.sin(t * 61 + seed) * Math.sin(t * 23);
    for (let j = 0; j < R; j++) {
      const a = j / R * Math.PI * 2, cs = Math.cos(a) * rad, sn = Math.sin(a) * rad;
      pos.push(c.x + N.x * cs + B.x * sn, c.y + N.y * cs + B.y * sn, c.z + N.z * cs + B.z * sn);
      col.push(cc.r * fleck, cc.g * fleck, cc.b * fleck);
      if (i < S) { const p = i * R + j, q = i * R + (j + 1) % R; idx.push(p, q, p + R, q, q + R, p + R); }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// the woody spur both stems grow from
function spurGeometry() {
  const g = new T.SphereGeometry(1, 20, 14), p = g.attributes.position, col = new Float32Array(p.count * 3);
  const bark = new T.Color(0x5b3d1e), cut = new T.Color(0xa98a5a), cc = new T.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const bump = 1 + 0.16 * Math.sin(x * 7 + 1) * Math.sin(y * 6 + 2) + 0.10 * Math.sin(z * 9 + x * 5);
    const flat = y > 0.55 ? 0.55 + (y - 0.55) * 0.25 : y;               // sliced flat on top
    p.setXYZ(i, x * 0.074 * bump, flat * 0.07 + 0.012, z * 0.066 * bump);
    cc.copy(bark).lerp(cut, smooth(0.5, 0.62, y)); const v = 0.85 + 0.3 * Math.sin(x * 13 + z * 11);
    col[i * 3] = cc.r * v; col[i * 3 + 1] = cc.g * v; col[i * 3 + 2] = cc.b * v;
  }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals();
  return g;
}

/* ---------- stage ---------- */
export function createStage(canvas, opts = {}) {
  const lite = !!opts.lite, withLips = opts.lips !== false;
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.VSMShadowMap;

  const scene = new T.Scene();
  scene.environment = buildEnv(renderer);
  const FOV = 26, camera = new T.PerspectiveCamera(FOV, 1, 0.05, 80);

  const key = new T.DirectionalLight(0xffffff, 1.5);
  key.position.set(-2.0, 3.6, 9); key.castShadow = true;
  key.shadow.mapSize.set(lite ? 1024 : 2048, lite ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -3.2, right: 3.2, top: 3.2, bottom: -3.2, near: 1, far: 22 });
  key.shadow.radius = 14; key.shadow.blurSamples = 18; key.shadow.bias = -0.0004;
  const through = new T.DirectionalLight(0xffe8e0, 1.25);       // from behind and below: this is the light that shines through the fruit
  through.position.set(3.2, -2.6, -7);
  scene.add(key, key.target, through, through.target);

  const shadowMat = new T.ShadowMaterial({ color: 0x2a0006, opacity: 0.24 });
  const catcher = new T.Mesh(new T.PlaneGeometry(16, 16), shadowMat);
  catcher.position.z = -0.62; catcher.receiveShadow = true; scene.add(catcher);

  const root = new T.Group(); scene.add(root);
  const CENTER_Y = 0.74;

  // lips
  const lips = new T.Group(); let upper = null, lower = null;
  if (withLips) {
    const lipMat = addSubsurface(new T.MeshPhysicalMaterial({
      color: 0xc9142e, roughness: 0.42, clearcoat: 0.62, clearcoatRoughness: 0.12, vertexColors: true,
      emissive: 0x220006, emissiveIntensity: 0.4
    }), 0xff2030, [0.10, 0.14, 0.10]);
    lipMat.normalMap = lipMat.clearcoatNormalMap = creaseTexture();
    lipMat.normalScale.set(1.0, 1.0); lipMat.clearcoatNormalScale.set(0.6, 0.6);
    upper = new T.Mesh(lipGeometry(true), lipMat); lower = new T.Mesh(lipGeometry(false), lipMat);
    upper.castShadow = lower.castShadow = true;
    lips.add(upper, lower, new T.Mesh(mouthGeometry(), new T.MeshBasicMaterial({ color: 0x140103 })));
    lips.position.y = CENTER_Y; root.add(lips);
  }

  // twin cherries: two pendulums on one spur
  const cherryMat = addSubsurface(new T.MeshPhysicalMaterial({
    color: 0x6c0617, roughness: 0.3, clearcoat: 0.92, clearcoatRoughness: 0.045, vertexColors: true,
    map: cherrySkin(lite), emissive: 0x120003, emissiveIntensity: 0.5
  }), 0xff1226, [0.27, 0.44, 0.11]);
  cherryMat.normalMap = cherryMat.clearcoatNormalMap = cherryGrain(lite);
  cherryMat.normalScale.set(0.32, 0.32); cherryMat.clearcoatNormalScale.set(0.11, 0.11);
  const beadMat = addSubsurface(new T.MeshPhysicalMaterial({
    color: 0x860a1d, roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0, envMapIntensity: 1.9, emissive: 0x120003, emissiveIntensity: 0.5
  }), 0xff2a3a, [0.10, 0.5, 0.04]);
  const stemMat = addSubsurface(new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.4 }), 0xc8e060, [0.07, 0.14, 0.05]);
  const R = 0.40, joint = new T.Group();
  joint.position.set(0, CENTER_Y + lipLine(0), 0.115); root.add(joint);
  const spur = new T.Mesh(spurGeometry(), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 }));
  spur.castShadow = true; joint.add(spur);

  const defs = [
    { c: [-0.43, -1.20, 0.13], spin: 0.9, seam: 2.2, seed: 5 },
    { c: [0.44, -1.47, 0.20], spin: -1.3, seam: 0.6, seed: 9 }
  ];
  const pends = defs.map((d, i) => {
    const g = new T.Group(), [cx, cy, cz] = d.c, top = cy + R * 0.55;
    const stem = new T.Mesh(stemGeometry([[0, 0, 0], [cx * 0.10, -0.03, 0.12], [cx * 0.42, cy * 0.30, cz + 0.10], [cx * 0.87, cy * 0.72, cz + 0.025], [cx, top, cz]], 0.042, 0.03, 0.0185, d.seed), stemMat);
    const cherry = new T.Mesh(cherryGeometry(R, d.seam, lite), cherryMat);
    cherry.position.set(cx, cy, cz); cherry.rotation.set(0.12 * (i ? 1 : -1), d.spin, 0.08 * (i ? -1 : 1));
    cherry.add(beads(R, d.seam, lite ? 220 : 520, d.seed * 7, beadMat));
    if (i === 1) { const drip = new T.Mesh(dripGeometry(R * 0.07), beadMat); drip.position.set(0.012, -R * 0.925, 0.03); cherry.add(drip); }
    stem.castShadow = cherry.castShadow = true;
    g.add(stem, cherry); joint.add(g);
    return { g, cherry, cx, cy, L: Math.abs(cy), ax: 0, az: 0, vx: 0, vz: 0, phase: i * 2.1 };
  });

  /* state */
  const S = { w: 1, h: 1, ax: 0.5, ay: 0.5, ppu: 100, mode: 'hero', progress: 0, px: 0, py: 0, yaw: 0, pitch: 0, yawV: 0, time: 0, lift: 0 };
  const v3 = new T.Vector3(), tgt = new T.Vector3(), camFrom = new T.Vector3(), camTo = new T.Vector3();

  function resize(w, h, dpr) {
    S.w = w; S.h = h;
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  // where the sculpture's centre sits (canvas px) and how many px one unit is
  function setAnchor(x, y, ppu) { S.ax = x; S.ay = y; S.ppu = ppu; }
  function setPointer(nx, ny) { S.px = clamp(nx, -1, 1); S.py = clamp(ny, -1, 1); }
  function setProgress(p) { S.progress = clamp(p, 0, 1); }
  // 'hero' = lips holding the pair (when lips are on); otherwise the pair on its own, a little larger
  function setMode(m) {
    S.mode = m; const solo = m !== 'hero' || !withLips;
    lips.visible = !solo; S.lift = solo ? 0.34 : 0; root.scale.setScalar(solo ? 1.14 : 1);
  }
  function flick(which, ix, iz) {
    pends.forEach((p, i) => { if (which === i || which < 0) { p.vx += ix; p.vz += iz; } });
  }
  function settle() { pends.forEach(p => { p.ax = p.az = p.vx = p.vz = 0; }); S.yaw = S.pitch = S.yawV = 0; S.time = 0; }

  function tick(dt) {
    dt = clamp(dt, 0.001, 0.05); S.time += dt;
    const t = S.time, calm = 1 - smooth(0, 0.5, S.progress);
    // the sculpture follows the pointer, softly
    const yawT = S.px * 0.40 * calm + Math.sin(t * 0.55) * 0.045 * calm, pitchT = S.py * 0.17 * calm + Math.sin(t * 0.8 + 1) * 0.02 * calm;
    const prevYaw = S.yaw, k = 1 - Math.exp(-dt * 4.2);
    S.yaw += (yawT - S.yaw) * k; S.pitch += (pitchT - S.pitch) * k;
    const yawV = (S.yaw - prevYaw) / dt, yawA = (yawV - S.yawV) / dt; S.yawV = yawV;
    root.rotation.set(S.pitch, S.yaw, Math.sin(t * 0.47) * 0.012 * calm);
    root.position.y = S.lift + Math.sin(t * 1.05) * 0.018 * calm;
    if (upper) { upper.position.y = Math.sin(t * 1.3) * 0.004; lower.position.y = -Math.sin(t * 1.3) * 0.006; }

    // pendulums
    const W2 = 30, DAMP = 0.85;
    for (const p of pends) {
      const fx = -W2 * p.ax - DAMP * p.vx - yawA * 0.012 - yawV * 0.05 + Math.sin(t * 0.9 + p.phase) * 0.22 * calm;
      const fz = -W2 * p.az - DAMP * p.vz + Math.sin(t * 0.7 + p.phase * 1.7) * 0.10 * calm;
      p.vx = clamp(p.vx + fx * dt, -4.5, 4.5); p.vz = clamp(p.vz + fz * dt, -3.5, 3.5);
      p.ax = clamp(p.ax + p.vx * dt, -0.6, 0.6); p.az = clamp(p.az + p.vz * dt, -0.45, 0.45);
    }
    // keep the two from passing through each other
    const [a, b] = pends, xa = a.cx + a.L * a.ax, xb = b.cx + b.L * b.ax, over = (2 * R * 0.94) - (xb - xa);
    if (over > 0) { const push = over * 26; a.vx -= push * dt; b.vx += push * dt; a.ax -= over * 0.25 / a.L; b.ax += over * 0.25 / b.L; }
    for (const p of pends) p.g.rotation.set(p.az * calm - S.pitch, 0, p.ax * calm);

    // camera: framed on the anchor, then diving into the right-hand cherry
    const tan = Math.tan(FOV * Math.PI / 360), d0 = S.h / (2 * S.ppu * tan), sc = root.scale.x;
    const e = S.progress < 0.5 ? 4 * S.progress ** 3 : 1 - Math.pow(-2 * S.progress + 2, 3) / 2;
    camFrom.set(0, 0, d0);
    b.cherry.getWorldPosition(tgt);
    camTo.set(tgt.x * 0.985, tgt.y + R * sc * 0.05, tgt.z + R * sc * 1.42);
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
    return { x: (v3.x * 0.5 + 0.5) * S.w, y: (-v3.y * 0.5 + 0.5) * S.h, r: R * root.scale.x * S.h / (2 * dist * Math.tan(FOV * Math.PI / 360)) };
  }
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', () => { scene.environment = buildEnv(renderer); });
  setMode('hero');

  return { resize, setAnchor, setPointer, setProgress, setMode, flick, settle, tick, render, cherryScreen, state: S };
}
