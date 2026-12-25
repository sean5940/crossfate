/**
 * 종의 입체다. 몸통은 옆선을 돌려 만들고 용과 음통은 굵기가 변하는 관을 이어 만든다.
 * 꼭짓점마다 kind(무늬 종류)·step(조각 차례)·uv 를 싣고 무늬는 셰이더가 그린다.
 */
import * as THREE from "three";

import { bossY } from "./pattern.mjs";
import { BODY, DEG, FRAME, FRAMES, STEP, VIEW } from "./steps.mjs";

export const KIND = { body: 0, boss: 1, scales: 2, pipe: 3, strip: 4, lacquer: 5, eye: 6, wood: 7, rope: 8, woodEnd: 9, inside: 10 };

const PROFILE = [
  [0.985, 0], [1.012, 0.12], [1.04, 0.35], [1.056, 0.62], [1.056, 0.9], [1.04, 1.2], [1.008, 1.5], [0.962, 1.8], [0.905, 2.08], [0.842, 2.32], [0.79, 2.5],
  [0.752, 2.61], [0.69, 2.685], [0.6, 2.725], [0.45, 2.75], [0.25, 2.765], [0.0, 2.77],
];

function catmull(points, per) {
  const c = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, "centripetal");
  return c.getSpacedPoints(per);
}

/** 옆선. 아래 테두리에서 잰 길이 s 로 반지름과 높이를 준다. */
const profile = (() => {
  const pts = catmull(PROFILE.map(([r, y]) => [r, y, 0]), 900);
  const s = [0];
  for (let i = 1; i < pts.length; i += 1) s.push(s[i - 1] + pts[i].distanceTo(pts[i - 1]));
  return { pts, s, total: s[s.length - 1] };
})();

export function bodyAt(s) {
  const { pts, s: len, total } = profile;
  const f = Math.min(0.99999, Math.max(0, s / total)) * (pts.length - 1);
  const i = Math.floor(f), t = f - i;
  const a = pts[i], b = pts[i + 1];
  const r = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t;
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  return { r, y, nr: (b.y - a.y) / d, ny: -(b.x - a.x) / d, len: len[i] };
}
const around = (thetaDeg) => (thetaDeg - VIEW) * DEG;

class Builder {
  constructor() {
    this.pos = [];
    this.nor = [];
    this.uv = [];
    this.tag = [];
    this.tan = [];
    this.idx = [];
  }
  vertex(p, n, u, v, kind, step, t) {
    this.pos.push(p.x, p.y, p.z);
    this.nor.push(n.x, n.y, n.z);
    this.uv.push(u, v);
    this.tag.push(kind, step);
    this.tan.push(t.x, t.y, t.z);
    return this.pos.length / 3 - 1;
  }
  grid(rows, cols, make) {
    const base = this.pos.length / 3;
    for (let i = 0; i <= rows; i += 1) for (let j = 0; j <= cols; j += 1) make(i / rows, j / cols);
    for (let i = 0; i < rows; i += 1) {
      for (let j = 0; j < cols; j += 1) {
        const a = base + i * (cols + 1) + j;
        this.idx.push(a, a + 1, a + cols + 1, a + 1, a + cols + 2, a + cols + 1);
      }
    }
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute("aUv", new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute("aTag", new THREE.Float32BufferAttribute(this.tag, 2));
    g.setAttribute("aTan", new THREE.Float32BufferAttribute(this.tan, 3));
    g.setIndex(this.idx);
    return g;
  }
}

/** 굵기가 변하는 관. flat 은 옆으로 눌린 정도, up 은 단면의 위쪽이다. */
export function sweep(b, points, radius, { kind, step, n = 72, m = 28, flat = 1, up = new THREE.Vector3(0, 1, 0), map = (p) => p, uScale = 1 }) {
  const c = catmull(points, n);
  let len = 0;
  const frames = c.map((p, i) => {
    const t = c[Math.min(n, i + 1)].clone().sub(c[Math.max(0, i - 1)]).normalize();
    if (i) len += p.distanceTo(c[i - 1]);
    return { p, t, len };
  });
  let side = new THREE.Vector3().crossVectors(up, frames[0].t);
  if (side.lengthSq() < 1e-4) side = new THREE.Vector3(1, 0, 0);
  side.normalize();
  for (const f of frames) {
    side = side.clone().addScaledVector(f.t, -side.dot(f.t)).normalize();
    f.side = side;
    f.top = new THREE.Vector3().crossVectors(f.t, side).normalize();
  }
  const total = len;
  b.grid(n, m, (fi, fj) => {
    const f = frames[Math.round(fi * n)];
    const a = fj * Math.PI * 2;
    const r = Math.max(1e-4, radius(fi));
    const dr = (radius(Math.min(1, fi + 0.01)) - radius(Math.max(0, fi - 0.01))) / (0.02 * total);
    const dir = f.side.clone().multiplyScalar(Math.cos(a) * flat).addScaledVector(f.top, Math.sin(a));
    const nor = f.side.clone().multiplyScalar(Math.cos(a) / flat).addScaledVector(f.top, Math.sin(a)).normalize().addScaledVector(f.t, -dr).normalize();
    const p = f.p.clone().addScaledVector(dir, r);
    b.vertex(map(p), map(nor, true), (f.len / uScale), fj, kind, step, map(f.t.clone(), true));
  });
  return total;
}

function addBody(b) {
  b.grid(620, 720, (fi, fj) => {
    const s = fi * profile.total;
    const q = bodyAt(s);
    const deg = fj * 360 - 180 + 35;
    const a = around(deg);
    const n = new THREE.Vector3(Math.sin(a) * q.nr, q.ny, Math.cos(a) * q.nr).normalize();
    b.vertex(new THREE.Vector3(Math.sin(a) * q.r, q.y, Math.cos(a) * q.r), n, (deg - BODY.thetaMin) / (BODY.thetaMax - BODY.thetaMin), s / BODY.length, KIND.body, 0, new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)));
  });
  // 입술과 안쪽
  const lip = [[0.985, 0], [0.97, -0.018], [0.93, -0.02], [0.9, 0.0], [0.9, 0.5], [0.8, 1.2]];
  b.grid(lip.length - 1, 240, (fi, fj) => {
    const i = Math.round(fi * (lip.length - 1));
    const a = fj * Math.PI * 2;
    const [r, y] = lip[i];
    const [r0, y0] = lip[Math.max(0, i - 1)], [r1, y1] = lip[Math.min(lip.length - 1, i + 1)];
    const nr = y1 - y0, ny = -(r1 - r0);
    b.vertex(new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r), new THREE.Vector3(Math.sin(a) * nr, ny, Math.cos(a) * nr).normalize(), fj, fi, i > 2 ? KIND.inside : KIND.lacquer, 0, new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)));
  });
}

/** 유두. 연꽃 받침 위에 솟은 꼭지다. */
function addBosses(b) {
  for (const f of FRAMES) {
    for (let k = 0; k < 9; k += 1) {
      const s = bossY(Math.floor(k / 3));
      const q = bodyAt(s);
      // 무늬 판은 각도로 재므로 반지름이 줄어든 만큼 각도를 그대로 쓴다.
      const deg = f.theta + (((k % 3) - 1) * FRAME.pitchX) / DEG;
      const a = around(deg);
      const n = new THREE.Vector3(Math.sin(a) * q.nr, q.ny, Math.cos(a) * q.nr).normalize();
      const t = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a));
      const u = new THREE.Vector3().crossVectors(n, t).normalize();
      const c = new THREE.Vector3(Math.sin(a) * q.r, q.y, Math.cos(a) * q.r);
      const step = f.key === "center" ? STEP.bosses[k] : f.key === "left" ? STEP.frameLeft : STEP.frameRight;
      const R = 0.043, H = 0.072;
      // 옆선: 잘록한 목에서 봉오리로 부풀고 끝이 둥글다.
      const pr = catmull([[0.0, H, 0], [0.016, H * 0.985, 0], [0.034, H * 0.83, 0], [R, H * 0.55, 0], [0.037, H * 0.28, 0], [0.031, H * 0.1, 0], [0.036, -0.004, 0]], 28);
      b.grid(28, 40, (fi, fj) => {
        const i = Math.round(fi * 28);
        const p = pr[i], d = pr[Math.min(28, i + 1)].clone().sub(pr[Math.max(0, i - 1)]);
        const ph = fj * Math.PI * 2;
        const radial = t.clone().multiplyScalar(Math.cos(ph)).addScaledVector(u, Math.sin(ph));
        const nor = radial.clone().multiplyScalar(-d.y).addScaledVector(n, d.x).normalize();
        if (i === 0) nor.copy(n);
        b.vertex(c.clone().addScaledVector(radial, p.x).addScaledVector(n, p.y), nor, fj, fi, KIND.boss, step, t);
      });
    }
  }
}

/** 부드럽게 이어 붙인 덩어리(용의 머리)를 격자에서 뽑아낸다. */
function blob(b, sdf, lo, hi, cell, map, kind, step) {
  const n = [0, 1, 2].map((d) => Math.ceil((hi[d] - lo[d]) / cell) + 1);
  const at = (i, j, k) => i + n[0] * (j + n[1] * k);
  const v = new Float32Array(n[0] * n[1] * n[2]);
  for (let k = 0; k < n[2]; k += 1) for (let j = 0; j < n[1]; j += 1) for (let i = 0; i < n[0]; i += 1) v[at(i, j, k)] = sdf(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell);
  const id = new Int32Array(v.length).fill(-1);
  const E = 0.0015;
  for (let k = 0; k < n[2] - 1; k += 1) {
    for (let j = 0; j < n[1] - 1; j += 1) {
      for (let i = 0; i < n[0] - 1; i += 1) {
        let cnt = 0, sx = 0, sy = 0, sz = 0;
        const corner = (c) => v[at(i + (c & 1), j + ((c >> 1) & 1), k + ((c >> 2) & 1))];
        for (let c = 0; c < 8; c += 1) {
          for (const d of [1, 2, 4]) {
            if (c & d) continue;
            const a = corner(c), e = corner(c | d);
            if (a < 0 === e < 0) continue;
            const f = a / (a - e);
            sx += (c & 1) + (d === 1 ? f : 0);
            sy += ((c >> 1) & 1) + (d === 2 ? f : 0);
            sz += ((c >> 2) & 1) + (d === 4 ? f : 0);
            cnt += 1;
          }
        }
        if (!cnt) continue;
        const x = lo[0] + (i + sx / cnt) * cell, y = lo[1] + (j + sy / cnt) * cell, z = lo[2] + (k + sz / cnt) * cell;
        const g = new THREE.Vector3(sdf(x + E, y, z) - sdf(x - E, y, z), sdf(x, y + E, z) - sdf(x, y - E, z), sdf(x, y, z + E) - sdf(x, y, z - E)).normalize();
        id[at(i, j, k)] = b.vertex(map(new THREE.Vector3(x, y, z)), map(g, true), x, Math.atan2(z, y) / (Math.PI * 2) + 0.5, kind, step, map(new THREE.Vector3(1, 0, 0), true));
      }
    }
  }
  const quad = (a, c, d, e, flip) => {
    if (a < 0 || c < 0 || d < 0 || e < 0) return;
    if (flip) b.idx.push(a, c, d, a, d, e);
    else b.idx.push(a, d, c, a, e, d);
  };
  for (let k = 1; k < n[2] - 1; k += 1) {
    for (let j = 1; j < n[1] - 1; j += 1) {
      for (let i = 1; i < n[0] - 1; i += 1) {
        const s = v[at(i, j, k)] < 0;
        if (s !== v[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], s);
        if (s !== v[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], s);
        if (s !== v[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], s);
      }
    }
  }
}

const smin = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
const smax = (a, b, k) => -smin(-a, -b, k);

/** 용뉴와 음통. 용은 머리를 당좌 쪽으로 두고 몸을 굽혀 고리가 되고 뒤의 음통을 감는다. */
function addCrown(b) {
  const yaw = around(0);
  const F = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
  const S = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const base = 2.74;
  // (앞, 위, 옆) → 세상 좌표
  const map = (p, dir = false) => new THREE.Vector3(0, dir ? p.y : p.y + base, 0).addScaledVector(F, p.x).addScaledVector(S, p.z);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // 음통: 대나무 마디처럼 띠를 두른 소리통
  const pipeR = (t) => 0.118 + 0.022 * t + 0.012 * Math.pow(Math.abs(Math.sin(t * Math.PI * 4)), 0.35) + (t > 0.95 ? 0.012 : 0);
  sweep(b, [[-0.3, -0.03, 0], [-0.3, 0.3, 0], [-0.3, 0.6, 0], [-0.3, 0.8, 0]], pipeR, { kind: KIND.pipe, step: STEP.pipe, n: 120, m: 64, up: V(1, 0, 0), map, uScale: 1 });
  sweep(b, [[-0.3, 0.8, 0], [-0.3, 0.803, 0], [-0.3, 0.79, 0], [-0.3, 0.6, 0]], (t) => 0.152 - 0.05 * Math.min(1, t * 3), { kind: KIND.inside, step: 0, n: 16, m: 48, up: V(1, 0, 0), map });

  // 몸통: 음통 곁에서 솟아 활처럼 굽고 머리로 내려온다.
  const spine = [[-0.12, -0.02, 0.1], [-0.17, 0.16, 0.13], [-0.13, 0.36, 0.1], [0.0, 0.53, 0.04], [0.17, 0.6, 0], [0.34, 0.55, 0], [0.445, 0.42, 0], [0.47, 0.29, 0]];
  const bodyR = (t) => 0.062 + 0.046 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.78)) + 0.006 * t;
  sweep(b, spine, bodyR, { kind: KIND.scales, step: STEP.dragonBody, n: 170, m: 48, up: V(0, 0, 1), map });
  // 등지느러미
  const c = new THREE.CatmullRomCurve3(spine.map((p) => V(...p)), false, "centripetal");
  for (let i = 0; i < 17; i += 1) {
    const t = 0.1 + (i / 16) * 0.84;
    const p = c.getPointAt(t), d = c.getTangentAt(t);
    const out = V(d.y, -d.x, 0).multiplyScalar(-1).normalize();
    const r = bodyR(t);
    const h = 0.05 + 0.03 * Math.sin(Math.PI * t);
    const a = p.clone().addScaledVector(out, r * 0.82);
    const tip = a.clone().addScaledVector(out, h).addScaledVector(d, -0.045);
    sweep(b, [a.toArray(), a.clone().lerp(tip, 0.5).addScaledVector(d, 0.008).toArray(), tip.toArray()], (q) => 0.03 * (1 - q) + 0.002, { kind: KIND.strip, step: STEP.dragonHead, n: 10, m: 12, flat: 0.32, up: V(0, 0, 1), map });
  }
  // 앞발 둘과 뒷발. 발톱 넷으로 천판을 움켜쥔다.
  const leg = (pts, r, toes, spread) => {
    sweep(b, pts, (t) => r * (1 - 0.5 * t) + 0.012 * Math.sin(Math.PI * t), { kind: KIND.scales, step: STEP.dragonBody, n: 40, m: 24, up: V(0, 0, 1), map });
    const e = V(...pts[pts.length - 1]);
    for (let i = 0; i < 4; i += 1) {
      const a = toes + (i - 1.5) * spread;
      const d = V(Math.cos(a), 0, Math.sin(a));
      const m1 = e.clone().addScaledVector(d, 0.05).add(V(0, 0.022, 0)), m2 = e.clone().addScaledVector(d, 0.1).add(V(0, -0.028, 0));
      sweep(b, [e.toArray(), m1.toArray(), m2.toArray()], (t) => 0.021 * (1 - t * 0.9), { kind: KIND.strip, step: STEP.dragonHead, n: 14, m: 12, map });
    }
    // 무릎 뒤 불꽃 갈기
    const k = V(...pts[1]);
    for (let i = 0; i < 3; i += 1) sweep(b, [k.toArray(), k.clone().add(V(-0.06, 0.03 + i * 0.012, 0.01 * i)).toArray(), k.clone().add(V(-0.12 - i * 0.02, 0.075 + i * 0.03, 0.012 * i)).toArray()], (t) => 0.016 * (1 - t), { kind: KIND.strip, step: STEP.dragonHead, n: 12, m: 10, flat: 0.5, map });
  };
  leg([[0.36, 0.45, 0.06], [0.27, 0.3, 0.2], [0.35, 0.15, 0.23], [0.33, 0.045, 0.24]], 0.058, 0.3, 0.5);
  leg([[0.36, 0.45, -0.06], [0.27, 0.3, -0.2], [0.35, 0.15, -0.23], [0.33, 0.045, -0.24]], 0.058, -0.3, 0.5);
  leg([[-0.12, 0.3, 0.13], [0.02, 0.22, 0.26], [-0.04, 0.1, 0.29], [0.0, 0.03, 0.31]], 0.056, 0.6, 0.5);

  // 머리: 살짝 숙여 천판을 문다.
  const pitch = -0.42, hs = 1.22, hc = [0.5, 0.245];
  const hmap = (p, dir = false) => {
    const k = dir ? 1 : hs;
    const x = (p.x * Math.cos(pitch) - p.y * Math.sin(pitch)) * k, y = (p.x * Math.sin(pitch) + p.y * Math.cos(pitch)) * k;
    return map(V(dir ? x : x + hc[0], dir ? y : y + hc[1], p.z * k), dir);
  };
  const ell = (x, y, z, cx, cy, cz, rx, ry, rz) => {
    const dx = (x - cx) / rx, dy = (y - cy) / ry, dz = (z - cz) / rz;
    const q = Math.hypot(dx, dy, dz), g = Math.hypot(dx / rx, dy / ry, dz / rz) || 1;
    return (q * (q - 1)) / g;
  };
  const sdf = (x, y, z0) => {
    const z = Math.abs(z0);
    let d = ell(x, y, z, 0, 0, 0, 0.115, 0.088, 0.082);
    d = smin(d, ell(x, y, z, 0.13, -0.004, 0, 0.115, 0.042, 0.06), 0.05);
    d = smin(d, ell(x, y, z, 0.232, 0.022, 0, 0.036, 0.034, 0.052), 0.03);
    d = smin(d, ell(x, y, z, 0.225, 0.034, 0.034, 0.024, 0.022, 0.02), 0.018);
    d = smax(d, -ell(x, y, z, 0.247, 0.034, 0.036, 0.012, 0.01, 0.009), 0.008);
    d = smin(d, ell(x, y, z, 0.076, 0.071, 0.056, 0.052, 0.017, 0.028), 0.022);
    d = smin(d, ell(x, y, z, -0.03, -0.045, 0.055, 0.062, 0.05, 0.042), 0.035);
    d = smax(d, -ell(x, y, z, 0.07, 0.045, 0.082, 0.032, 0.025, 0.026), 0.012);
    const jaw = smin(ell(x, y, z, 0.105, -0.088 - x * 0.12, 0, 0.115, 0.02, 0.046), ell(x, y, z, -0.01, -0.07, 0, 0.06, 0.04, 0.06), 0.04);
    d = smin(d, jaw, 0.02);
    return d;
  };
  blob(b, sdf, [-0.16, -0.17, -0.13], [0.3, 0.13, 0.13], 0.0052, hmap, KIND.lacquer, STEP.dragonHead);
  for (const s of [1, -1]) {
    // 눈: 마지막 한 조각
    const eye = V(0.074, 0.043, 0.066 * s);
    const look = V(0.72, 0.02, 0.69 * s).normalize(), ex = new THREE.Vector3().crossVectors(V(0, 1, 0), look).normalize(), ey = new THREE.Vector3().crossVectors(look, ex);
    b.grid(20, 28, (fi, fj) => {
      const a = fi * Math.PI, ph = fj * Math.PI * 2;
      const n = look.clone().multiplyScalar(Math.cos(a)).addScaledVector(ex, Math.sin(a) * Math.cos(ph)).addScaledVector(ey, Math.sin(a) * Math.sin(ph));
      b.vertex(hmap(eye.clone().addScaledVector(n, 0.0215)), hmap(n, true), fj, fi, KIND.eye, STEP.dragonEye, hmap(V(1, 0, 0), true));
    });
    const strand = (pts, r, flat = 0.6, kind = KIND.strip) => sweep(b, pts.map(([x, y, z]) => [x, y, z * s]), (t) => r * Math.pow(1 - t, 0.75) + 0.0012, { kind, step: STEP.dragonHead, n: 36, m: 14, flat, map: hmap });
    // 뿔
    strand([[-0.01, 0.075, 0.035], [-0.075, 0.13, 0.055], [-0.15, 0.135, 0.075], [-0.225, 0.185, 0.085]], 0.02, 1);
    strand([[-0.095, 0.135, 0.06], [-0.125, 0.175, 0.06], [-0.135, 0.21, 0.062]], 0.012, 1);
    // 귀와 갈기
    strand([[-0.045, 0.045, 0.07], [-0.1, 0.075, 0.115], [-0.16, 0.07, 0.125]], 0.022, 0.4);
    strand([[-0.06, 0.02, 0.07], [-0.14, 0.03, 0.105], [-0.2, 0.0, 0.1], [-0.27, 0.045, 0.1]], 0.019);
    strand([[-0.06, -0.02, 0.075], [-0.14, -0.025, 0.105], [-0.2, -0.06, 0.1], [-0.27, -0.025, 0.105]], 0.019);
    strand([[-0.05, -0.06, 0.07], [-0.11, -0.085, 0.1], [-0.165, -0.125, 0.095], [-0.23, -0.1, 0.1]], 0.018);
    strand([[-0.02, -0.085, 0.055], [-0.06, -0.125, 0.075], [-0.115, -0.165, 0.075]], 0.014);
    // 눈썹과 콧수염
    strand([[0.115, 0.07, 0.042], [0.06, 0.092, 0.062], [0.0, 0.1, 0.082], [-0.05, 0.128, 0.09]], 0.013);
    strand([[0.225, 0.012, 0.048], [0.215, -0.015, 0.085], [0.14, -0.03, 0.115], [0.07, 0.0, 0.14], [0.02, -0.03, 0.15]], 0.0085, 1);
    // 이빨
    for (const [x, len] of [[0.21, 0.05], [0.165, 0.026], [0.13, 0.024], [0.095, 0.022]]) {
      strand([[x, -0.022, 0.036], [x + 0.004, -0.022 - len * 0.6, 0.037], [x - 0.004, -0.022 - len, 0.035]], 0.0085, 1);
    }
  }
  // 여의주를 문 듯 말린 혀
  sweep(b, [[0.05, -0.07, 0], [0.14, -0.074, 0], [0.21, -0.07, 0], [0.235, -0.045, 0]], (t) => 0.018 * (1 - t * 0.7), { kind: KIND.strip, step: STEP.dragonHead, n: 24, m: 14, flat: 1.5, map: hmap });
}

/** 종을 매단 쇠고리. 용의 굽은 등 밑을 지나 양쪽으로 올라가 한 가닥 쇠막대가 된다. */
function addHanger(b) {
  const yaw = around(0);
  const F = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)), S = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const at = (y, z) => F.clone().multiplyScalar(0.13).addScaledVector(S, z).add(new THREE.Vector3(0, 2.74 + y, 0)).toArray();
  sweep(b, [at(0.86, 0.012), at(0.76, 0.1), at(0.6, 0.142), at(0.48, 0.09), at(0.45, 0), at(0.48, -0.09), at(0.6, -0.142), at(0.76, -0.1), at(0.86, -0.012)], () => 0.024, { kind: KIND.lacquer, step: 0, n: 90, m: 18, up: F });
  sweep(b, [at(0.83, 0), at(1.4, 0), at(2.0, 0), at(2.6, 0)], (t) => (t < 0.03 ? 0.05 : 0.026), { kind: KIND.lacquer, step: 0, n: 90, m: 20, up: F });
}

export function bellGeometry() {
  const b = new Builder();
  addBody(b);
  addBosses(b);
  addCrown(b);
  addHanger(b);
  return b.build();
}

/** 당목. 당좌를 향해 가로로 매단 소나무 통나무다. out 은 종 겉에서 떨어진 거리다. */
export function strikerGeometry(out) {
  const b = new Builder();
  const yaw = around(0);
  const F = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
  const hit = bodyAt(0.86);
  const R = 0.135, LEN = 2.1;
  const at = (d, y = 0) => F.clone().multiplyScalar(hit.r + out + d).add(new THREE.Vector3(0, hit.y + y, 0));
  const r = (t) => R * (t < 0.012 ? 0.93 + (t / 0.012) * 0.07 : 1);
  sweep(b, [at(0).toArray(), at(LEN * 0.33).toArray(), at(LEN * 0.66).toArray(), at(LEN).toArray()], r, { kind: KIND.wood, step: 0, n: 160, m: 64 });
  // 뒤쪽 마구리. 나이테가 보인다.
  const side = new THREE.Vector3(F.z, 0, -F.x);
  b.grid(24, 64, (fi, fj) => {
    const a = fj * Math.PI * 2;
    b.vertex(at(LEN + 0.001).addScaledVector(side, -Math.cos(a) * R * fi).add(new THREE.Vector3(0, Math.sin(a) * R * fi, 0)), F, fj, fi, KIND.woodEnd, 0, side);
  });
  // 쇠테와 매단 밧줄
  for (const d of [0.1, 0.5, 1.5]) sweep(b, [at(d).toArray(), at(d + 0.035).toArray(), at(d + 0.07).toArray()], () => R * 1.035, { kind: KIND.lacquer, step: 0, n: 8, m: 64 });
  for (const d of [0.535, 1.535]) {
    for (const lean of [-0.32, 0.32]) {
      const from = at(d, R * 0.8), to = at(d + lean, 3.4);
      sweep(b, [from.toArray(), from.clone().lerp(to, 0.5).toArray(), to.toArray()], () => 0.0165, { kind: KIND.rope, step: 0, n: 200, m: 14, up: new THREE.Vector3(1, 0, 0) });
    }
  }
  return b.build();
}
