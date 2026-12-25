/**
 * 종 몸통에 박을 자개 무늬를 평평한 판에 그린다.
 * 판은 두 장이다. mask 는 자개가 있는 자리(조각 사이 틈은 비운다), id 는 조각마다의 차례·난수·결 방향이다.
 * 무늬는 통일신라 종의 짜임(당좌·비천상·유곽·상대·하대)을 따르고 손으로 새로 그렸다. 사진이나 남의 그림을 쓰지 않는다.
 */
import { BODY, DEG, FRAME, FRAMES, STEP, VIEW } from "./steps.mjs";

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function paintPattern(scale) {
  const x0 = BODY.thetaMin * DEG;
  const width = Math.round((BODY.thetaMax - BODY.thetaMin) * DEG * scale);
  const height = Math.round(BODY.length * scale);
  const make = () => {
    const c = document.createElement("canvas");
    c.width = width;
    c.height = height;
    const g = c.getContext("2d");
    g.fillStyle = "#000";
    g.fillRect(0, 0, width, height);
    // 가로는 각도(라디안), 세로는 아래에서 위로 잰 길이다.
    g.setTransform(scale, 0, 0, -scale, -x0 * scale, height);
    g.lineJoin = "round";
    g.lineCap = "round";
    return [c, g];
  };
  const [maskCanvas, M] = make();
  const [idCanvas, I] = make();
  const rand = rng(33);
  const SEAM = 0.0042;

  /** 자개 한 조각. 가장자리를 틈만큼 깎아 이웃 조각과의 사이로 옻칠이 보이게 한다. */
  function piece(path, step, angle = 0, seam = SEAM) {
    const r = Math.floor(rand() * 256);
    const a = Math.floor((((angle / Math.PI) % 1) + 1) % 1 * 255);
    I.fillStyle = I.strokeStyle = `rgb(${step * 7},${r},${a})`;
    I.lineWidth = 0.004;
    I.fill(path);
    I.stroke(path);
    M.fillStyle = "#fff";
    M.fill(path);
    if (seam > 0) {
      M.strokeStyle = "#000";
      M.lineWidth = seam;
      M.stroke(path);
    }
  }
  /** 조각 위에 칼로 새긴 가는 선 */
  function engrave(points, w = 0.0035) {
    M.strokeStyle = "#000";
    M.lineWidth = w;
    M.beginPath();
    curve(points, 24).forEach(([x, y], i) => (i ? M.lineTo(x, y) : M.moveTo(x, y)));
    M.stroke();
  }
  function poly(points) {
    const p = new Path2D();
    points.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
    p.closePath();
    return p;
  }
  function disc(x, y, r) {
    const p = new Path2D();
    p.arc(x, y, r, 0, Math.PI * 2);
    return p;
  }
  /** 점을 지나는 부드러운 곡선 */
  function curve(pts, per = 16) {
    if (pts.length < 3) return pts;
    const out = [];
    for (let i = 0; i < pts.length - 1; i += 1) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let k = 0; k < per; k += 1) {
        const t = k / per, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((d) => 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t3)));
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }
  /** 굵기가 변하는 획. 끊음질처럼 cut 길이마다 비스듬히 잘라 조각으로 박는다. */
  function ribbon(pts, widthAt, step, cut = 0.045, slant = 0.35) {
    const c = curve(pts, 28);
    const len = [0];
    for (let i = 1; i < c.length; i += 1) len.push(len[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
    const total = len[len.length - 1];
    const at = (s) => {
      const q = Math.min(total, Math.max(0, s));
      let i = 1;
      while (i < len.length - 1 && len[i] < q) i += 1;
      const f = (q - len[i - 1]) / Math.max(1e-6, len[i] - len[i - 1]);
      const x = c[i - 1][0] + (c[i][0] - c[i - 1][0]) * f, y = c[i - 1][1] + (c[i][1] - c[i - 1][1]) * f;
      const a = c[Math.max(0, i - 2)], b = c[Math.min(c.length - 1, i + 1)];
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return { x, y, tx: (b[0] - a[0]) / d, ty: (b[1] - a[1]) / d };
    };
    const n = Math.max(1, Math.round(total / cut));
    for (let k = 0; k < n; k += 1) {
      const a = (k / n) * total, b = ((k + 1) / n) * total;
      const left = [], right = [];
      for (let j = 0; j <= 7; j += 1) {
        const f = j / 7;
        const base = a + (b - a) * f;
        const w = widthAt(base / total) / 2;
        const skew = Math.min(w * slant, (b - a) * 0.4);
        const l = at(k === 0 && j === 0 ? base : k === n - 1 && j === 7 ? base : base + skew);
        const r = at(k === 0 && j === 0 ? base : k === n - 1 && j === 7 ? base : base - skew);
        left.push([l.x - l.ty * w, l.y + l.tx * w]);
        right.push([r.x + r.ty * w, r.y - r.tx * w]);
      }
      const m = at((a + b) / 2);
      piece(poly([...left, ...right.reverse()]), step, Math.atan2(m.ty, m.tx));
    }
  }
  const taper = (w, tip = 0.15, start = 0.35) => (t) => w * Math.min(1, start + t * 6) * (tip + (1 - tip) * Math.pow(1 - Math.max(0, t - 0.15) / 0.85, 0.8));
  const leafW = (w) => (t) => w * Math.pow(Math.sin(Math.PI * Math.min(0.98, 0.06 + t * 0.94)), 0.75);

  /** 꽃잎 하나. 가운데 결을 새긴다. */
  function petal(cx, cy, angle, r0, r1, half, step, point = 0.25, split = false) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const at = (r, w) => [cx + ca * r - sa * w, cy + sa * r + ca * w];
    const side = (sign) => {
      const out = [];
      for (let i = 0; i <= 16; i += 1) {
        const t = i / 16;
        const w = half * Math.pow(Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.84)), 0.62) * (1 - point * t * t * 0.4);
        out.push(at(r0 + (r1 - r0) * t, sign * (i === 16 ? 0 : w)));
      }
      return out;
    };
    if (split) {
      piece(poly([...side(1), ...side(-1).reverse().slice(0, 1), at(r0, 0)]), step, angle + 0.4);
      piece(poly([...side(-1), at(r0, 0)]), step, angle - 0.4);
    } else {
      piece(poly([...side(1), ...side(-1).reverse()]), step, angle);
      engrave([at(r0 + (r1 - r0) * 0.12, 0), at(r0 + (r1 - r0) * 0.72, 0)], 0.003);
    }
  }
  const TAU = Math.PI * 2;
  function pearls(ax, ay, bx, by, r, gap, stepAt) {
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / gap));
    for (let i = 0; i < n; i += 1) {
      const f = (i + 0.5) / n;
      const x = ax + (bx - ax) * f, y = ay + (by - ay) * f;
      piece(disc(x, y, r), typeof stepAt === "function" ? stepAt(x) : stepAt, rand() * 3, 0.002);
    }
  }
  /** 끊음질 줄. 가는 자개 실을 짧게 끊어 잇는다. */
  function line(ax, ay, bx, by, w, cut, stepAt) {
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / cut));
    const dx = (bx - ax) / n, dy = (by - ay) / n, d = Math.hypot(dx, dy);
    const nx = (-dy / d) * (w / 2), ny = (dx / d) * (w / 2);
    for (let i = 0; i < n; i += 1) {
      const x = ax + dx * i, y = ay + dy * i;
      const p = poly([[x + nx, y + ny], [x + dx + nx, y + dy + ny], [x + dx - nx, y + dy - ny], [x - nx, y - ny]]);
      piece(p, typeof stepAt === "function" ? stepAt(x + dx / 2) : stepAt, Math.atan2(dy, dx), 0.003);
    }
  }
  function flower(x, y, r, step, petals = 8, turn = 0) {
    for (let i = 0; i < petals; i += 1) petal(x, y, turn + (i / petals) * TAU, r * 0.3, r, (r * 2.1) / petals, step, 0.2);
    piece(disc(x, y, r * 0.26), step, 0.6);
  }
  /** 고려 나전의 넝쿨. 물결 줄기에 쉼표꼴 잎과 여덟 잎 꽃을 단다. */
  function vine(ax, bx, y, amp, wave, stepAt, flowerR) {
    const n = Math.round((bx - ax) / wave);
    const w = (bx - ax) / n;
    for (let i = 0; i < n; i += 1) {
      const x = ax + w * i, s = i % 2 ? -1 : 1, cx = x + w / 2, step = stepAt(cx);
      const stem = [];
      for (let k = 0; k <= 8; k += 1) stem.push([x + (w * k) / 8, y + s * amp * Math.sin((Math.PI * k) / 8)]);
      ribbon(stem, () => 0.0125, step, 0.036, 0.5);
      flower(cx, y - s * amp * 0.2, flowerR, step, 8, i);
      const leaf = (px, py, ang, l, bend, wd) => {
        const c = Math.cos(ang), q = Math.sin(ang);
        ribbon([[px, py], [px + c * l * 0.5 - q * bend * 0.6, py + q * l * 0.5 + c * bend * 0.6], [px + c * l - q * bend * -0.2, py + q * l + c * bend * -0.2]], leafW(wd), step, 1);
      };
      const l = amp * 0.72;
      leaf(x + w * 0.13, y + s * amp * 0.38, s * 1.95, l, 0.014, 0.03);
      leaf(x + w * 0.27, y + s * amp * 0.74, s * 0.9, l * 0.55, -0.01, 0.024);
      leaf(x + w * 0.73, y + s * amp * 0.74, s * 2.25, l * 0.55, 0.01, 0.024);
      leaf(x + w * 0.87, y + s * amp * 0.38, s * 1.2, l, -0.014, 0.03);
      leaf(x + w * 0.04, y - s * amp * 0.18, -s * 1.15, l * 0.95, 0.014, 0.028);
      leaf(x + w * 0.96, y - s * amp * 0.18, -s * 2.0, l * 0.95, -0.014, 0.028);
    }
  }
  const L = BODY.thetaMin * DEG, R = BODY.thetaMax * DEG;
  /** 띠를 나눌 때 각도가 아니라 화면에 보이는 폭으로 나눈다. 가장자리 조각도 붙은 티가 난다. */
  const segment = (steps) => (x) => {
    const t = x - VIEW * DEG;
    const seen = Math.abs(t) >= Math.PI / 2 ? Math.sign(t) : Math.sin(t);
    return steps[Math.min(steps.length - 1, Math.floor(((seen + 1) / 2) * steps.length))];
  };

  // 하대: 진주 줄 둘 사이에 넝쿨
  {
    const at = segment(STEP.lowerBand);
    line(L, 0.05, R, 0.05, 0.017, 0.07, at);
    pearls(L, 0.082, R, 0.082, 0.0125, 0.031, at);
    vine(L, R, 0.2, 0.074, 0.27, at, 0.064);
    pearls(L, 0.318, R, 0.318, 0.0125, 0.031, at);
    line(L, 0.35, R, 0.35, 0.017, 0.07, at);
  }
  // 상대: 넝쿨과 아래로 향한 반원 꽃
  {
    const at = segment(STEP.upperBand);
    const y = FRAME.top;
    line(L, y + 0.018, R, y + 0.018, 0.016, 0.07, at);
    pearls(L, y + 0.048, R, y + 0.048, 0.0115, 0.029, at);
    vine(L, R, y + 0.148, 0.062, 0.228, at, 0.053);
    pearls(L, y + 0.246, R, y + 0.246, 0.0115, 0.029, at);
    line(L, y + 0.276, R, y + 0.276, 0.016, 0.07, at);
  }
  // 어깨: 천판을 두른 연꽃잎
  {
    const n = 34, w = (R - L) / n;
    for (let i = 0; i < n; i += 1) {
      const x = L + w * (i + 0.5);
      petal(x, 2.665, Math.PI / 2, 0, 0.17, w * 0.44, STEP.shoulder, 0.2, true);
      petal(x + w / 2, 2.82, Math.PI / 2, 0, 0.13, w * 0.36, STEP.shoulder, 0.2);
    }
  }
  // 유곽: 띠와 아홉 자리의 연꽃 받침
  for (const f of FRAMES) {
    const cx = f.theta * DEG, { bottom: b, top: t, half: h, band: w } = FRAME;
    const step = f.key === "center" ? STEP.frame : f.key === "left" ? STEP.frameLeft : STEP.frameRight;
    const xs = [cx - h, cx + h];
    for (const inset of [0, w]) {
      line(cx - h + inset, b + inset, cx + h - inset, b + inset, 0.013, 0.06, step);
      line(cx - h + inset, b + inset, cx - h + inset, t, 0.013, 0.06, step);
      line(cx + h - inset, b + inset, cx + h - inset, t, 0.013, 0.06, step);
    }
    const flowers = (ax, ay, bx, by, n) => {
      for (let i = 0; i < n; i += 1) {
        const q = (i + 0.5) / n, x = ax + (bx - ax) * q, y = ay + (by - ay) * q;
        flower(x, y, 0.023, step, 6, i * 0.5);
        if (i < n - 1) piece(disc(x + (bx - ax) / n / 2, y + (by - ay) / n / 2, 0.0075), step, 1, 0.002);
      }
    };
    flowers(xs[0] + w, b + w / 2, xs[1] - w, b + w / 2, 8);
    flowers(xs[0] + w / 2, b, xs[0] + w / 2, t, 10);
    flowers(xs[1] - w / 2, b, xs[1] - w / 2, t, 10);
    for (let k = 0; k < 9; k += 1) {
      const x = cx + ((k % 3) - 1) * FRAME.pitchX, y = bossY(Math.floor(k / 3));
      const s = f.key === "center" ? STEP.bosses[k] : step;
      for (let i = 0; i < 9; i += 1) petal(x, y, (i / 9) * TAU + 0.35, 0.036, 0.077, 0.0215, s, 0.2);
    }
  }
  // 당좌: 씨방, 겹꽃잎, 진주 고리
  {
    const x = 0, y = 0;
    for (const g of [M, I]) { g.save(); g.translate(0, 0.86); g.scale(1.17, 1.17); }
    piece(disc(x, y, 0.017), STEP.dangjwa, 0.3);
    for (let i = 0; i < 8; i += 1) piece(disc(x + 0.037 * Math.cos((i / 8) * TAU), y + 0.037 * Math.sin((i / 8) * TAU), 0.0115), STEP.dangjwa, i);
    for (let i = 0; i < 24; i += 1) {
      const a = (i / 24) * TAU, b = ((i + 1) / 24) * TAU;
      piece(poly([[x + 0.055 * Math.cos(a), y + 0.055 * Math.sin(a)], [x + 0.067 * Math.cos(a), y + 0.067 * Math.sin(a)], [x + 0.067 * Math.cos(b), y + 0.067 * Math.sin(b)], [x + 0.055 * Math.cos(b), y + 0.055 * Math.sin(b)]]), STEP.dangjwa, a, 0.0025);
    }
    for (let i = 0; i < 8; i += 1) petal(x, y, (i / 8) * TAU, 0.072, 0.152, 0.029, STEP.dangjwa, 0.2, true);
    for (let i = 0; i < 8; i += 1) petal(x, y, ((i + 0.5) / 8) * TAU, 0.118, 0.216, 0.037, STEP.dangjwa, 0.35, true);
    for (let i = 0; i < 8; i += 1) petal(x, y, (i / 8) * TAU, 0.158, 0.21, 0.02, STEP.dangjwa, 0.35);
    for (let i = 0; i < 48; i += 1) {
      const a = (i / 48) * TAU, b = ((i + 1) / 48) * TAU;
      const q = (r, t) => [x + r * Math.cos(t), y + r * Math.sin(t)];
      piece(poly([q(0.228, a), q(0.24, a), q(0.24, b), q(0.228, b)]), STEP.dangjwa, a, 0.0025);
      piece(disc(...q(0.257, (a + b) / 2), 0.0115), STEP.dangjwa, a, 0.002);
      if (i % 2 === 0) petal(x, y, a, 0.274, 0.305, 0.016, STEP.dangjwa, 0.2);
    }
    for (const g of [M, I]) g.restore();
  }
  // 비천상: 구름을 타고 당좌 쪽으로 날아오는 하늘사람 둘
  flyer(33.5 * DEG, 1.02, 1.1, STEP.flyerA, "lotus");
  flyer(76 * DEG, 1.05, 1.1, STEP.flyerB, "flute");

  /** 두 곡선 사이를 결 따라 여러 가닥으로 나눠 채운다. 옷자락과 구름 꼬리에 쓴다. */
  function loft(top, bottom, strands, step, cut, endAt = () => 1, seam = 0.0034) {
    const A = curve(top, 24), B = curve(bottom, 24), n = 64;
    const on = (c, t) => { const q = t * (c.length - 1), i = Math.min(c.length - 2, Math.floor(q)), r = q - i; return [c[i][0] + (c[i + 1][0] - c[i][0]) * r, c[i][1] + (c[i + 1][1] - c[i][1]) * r]; };
    const at = (t, w) => { const p = on(A, t), q = on(B, t); return [p[0] + (q[0] - p[0]) * w, p[1] + (q[1] - p[1]) * w]; };
    for (let k = 0; k < strands; k += 1) {
      const w0 = k / strands, w1 = (k + 1) / strands, end = endAt(k);
      let len = 0;
      for (let i = 1; i <= n; i += 1) { const p = at((i / n) * end, (w0 + w1) / 2), q = at(((i - 1) / n) * end, (w0 + w1) / 2); len += Math.hypot(p[0] - q[0], p[1] - q[1]); }
      const m = Math.max(1, Math.round(len / cut)), off = (k % 2) * 0.5;
      for (let i = 0; i <= m; i += 1) {
        const t0 = Math.max(0, (i - off) / m) * end, t1 = Math.min(1, (i + 1 - off) / m) * end;
        if (t1 - t0 < 1e-3) continue;
        const up = [], down = [];
        const last = t1 >= end - 1e-6;
        for (let j = 0; j <= 8; j += 1) {
          const t = t0 + ((t1 - t0) * j) / 8;
          // 자락 끝은 둥글게 모은다.
          const pinch = last ? Math.pow(j / 8, 3) * 0.42 : 0;
          up.push(at(t, w0 + (w1 - w0) * pinch));
          down.push(at(t, w1 - (w1 - w0) * pinch));
        }
        const p = at(t0, w0), q = at(t1, w0);
        piece(poly([...up, ...down.reverse()]), step, Math.atan2(q[1] - p[1], q[0] - p[0]), seam);
      }
    }
  }

  function flyer(ox, oy, k, step, holds) {
    const p = (x, y) => [ox + x * k, oy + y * k];
    const P = (list) => list.map(([x, y]) => p(x, y));
    const flow = (w) => (t) => k * w * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, 0.1 + t * 1.1))) * (t > 0.8 ? 1 - ((t - 0.8) / 0.2) * 0.75 : 1);
    // 하늘옷: 머리 위로 둥글게 부풀었다가 두 가닥이 뒤로 길게 날린다.
    ribbon(P([[-0.2, 0.135], [-0.225, 0.2], [-0.185, 0.3], [-0.1, 0.385], [0.01, 0.41], [0.105, 0.36], [0.135, 0.27], [0.1, 0.19]]), flow(0.024), step.ribbon, 0.05, 0.6);
    ribbon(P([[0.085, 0.185], [0.17, 0.225], [0.25, 0.31], [0.35, 0.335], [0.43, 0.295], [0.5, 0.33]]), flow(0.026), step.ribbon, 0.05, 0.6);
    ribbon(P([[0.08, 0.14], [0.17, 0.155], [0.26, 0.215], [0.36, 0.225], [0.44, 0.175], [0.51, 0.2]]), flow(0.024), step.ribbon, 0.05, 0.6);
    ribbon(P([[-0.135, 0.085], [-0.175, 0.055], [-0.215, 0.075], [-0.235, 0.03], [-0.205, -0.01]]), flow(0.018), step.ribbon, 0.04, 0.6);
    // 구름: 고사리처럼 말린 머리 셋과 뒤로 흐르는 꼬리
    loft(P([[-0.1, -0.175], [0.0, -0.172], [0.12, -0.15], [0.26, -0.168], [0.4, -0.12], [0.49, -0.055]]), P([[-0.125, -0.232], [-0.02, -0.245], [0.12, -0.21], [0.26, -0.225], [0.4, -0.165], [0.49, -0.062]]), 3, step.cloud, 0.08, (i) => [0.99, 0.86, 0.94][i]);
    ribbon(P([[0.16, -0.255], [0.26, -0.265], [0.36, -0.215], [0.45, -0.205]]), flow(0.015), step.cloud, 0.05, 0.6);
    ribbon(P([[-0.03, -0.29], [0.06, -0.3], [0.14, -0.285], [0.24, -0.305]]), flow(0.015), step.cloud, 0.05, 0.6);
    for (const [cx, cy, r, s, turn] of [[-0.165, -0.205, 0.06, 1, 0.2], [-0.115, -0.12, 0.052, -1, 0.4], [-0.03, -0.142, 0.036, 1, 0.4], [0.185, -0.118, 0.042, -1, 0.3], [-0.075, -0.292, 0.036, 1, 0.1]]) {
      const spiral = [];
      for (let i = 0; i <= 14; i += 1) {
        const a = turn - 0.9 + (i / 14) * TAU * 1.45, q = r * (1 - Math.pow(i / 14, 0.9) * 0.8);
        spiral.push([cx + s * q * Math.cos(a), cy + q * Math.sin(a)]);
      }
      ribbon(P(spiral), (t) => k * r * (0.36 - 0.1 * t), step.cloud, 0.034, 0.3);
    }
    // 치마: 무릎을 앞으로 굽히고 자락이 뒤로 길게 날린다.
    loft(P([[0.062, 0.1], [0.115, 0.066], [0.19, 0.052], [0.29, 0.082], [0.4, 0.115]]), P([[-0.006, 0.082], [-0.112, 0.042], [-0.098, -0.05], [0.09, -0.105], [0.34, -0.05]]), 7, step.body, 0.085, (i) => [0.93, 1, 0.9, 0.99, 0.88, 0.97, 0.9][i]);
    // 저고리
    loft(P([[0.063, 0.103], [0.076, 0.145], [0.074, 0.185], [0.045, 0.222]]), P([[-0.004, 0.088], [-0.02, 0.13], [-0.018, 0.178], [0.008, 0.22]]), 3, step.body, 0.07);
    ribbon(P([[-0.008, 0.086], [0.03, 0.09], [0.066, 0.104]]), () => k * 0.017, step.body, 0.03);
    // 팔: 넓은 소매가 손목에서 늘어진다.
    const lift = holds === "lotus" ? 0 : 0.028;
    loft(P([[0.03, 0.205], [-0.03, 0.158 + lift], [-0.085, 0.178 + lift]]), P([[0.045, 0.16], [-0.012, 0.075], [-0.082, 0.082 + lift]]), 4, step.body, 0.07, () => 1);
    ribbon(P([[-0.084, 0.172 + lift], [-0.112, 0.182 + lift]]), () => k * 0.017, step.body, 1);
    if (holds === "lotus") {
      for (let i = 0; i < 5; i += 1) petal(...p(-0.125, 0.196), Math.PI / 2 + (i - 2) * 0.5, 0.006 * k, 0.068 * k, 0.0135 * k, step.body, 0.3);
      piece(disc(...p(-0.125, 0.19), 0.011 * k), step.body, 1);
      ribbon(P([[-0.125, 0.182], [-0.118, 0.13], [-0.132, 0.075]]), () => k * 0.008, step.body, 0.03);
    } else {
      ribbon(P([[0.012, 0.262], [-0.155, 0.196]]), () => k * 0.0145, step.body, 0.05, 0);
    }
    // 목과 머리. 앞(당좌 쪽)을 보는 옆얼굴, 쪽 찐 머리, 꽃관.
    ribbon(P([[0.024, 0.212], [0.016, 0.243]]), () => k * 0.024, step.body, 1);
    const face = [[-0.03, 0.262], [-0.0385, 0.27], [-0.033, 0.281], [-0.031, 0.297], [-0.012, 0.31], [0.016, 0.304], [0.026, 0.28], [0.02, 0.252], [0.002, 0.236], [-0.018, 0.237], [-0.028, 0.25], [-0.03, 0.262]];
    piece(poly(curve(P(face), 8)), step.body, 0.2);
    engrave(P([[-0.029, 0.284], [-0.02, 0.2815], [-0.0125, 0.285]]), 0.0036);
    engrave(P([[-0.028, 0.252], [-0.019, 0.2535]]), 0.003);
    piece(poly(curve(P([[-0.03, 0.302], [-0.012, 0.326], [0.018, 0.324], [0.043, 0.298], [0.046, 0.262], [0.032, 0.246], [0.024, 0.258], [0.031, 0.282], [0.018, 0.306], [-0.01, 0.314], [-0.03, 0.302]]), 8)), step.body, 0.9);
    piece(poly(curve(P([[0.004, 0.328], [-0.004, 0.348], [0.01, 0.37], [0.03, 0.358], [0.028, 0.328], [0.004, 0.328]]), 8)), step.body, 2);
    for (let i = 0; i < 4; i += 1) piece(disc(...p(-0.034 + i * 0.0125, 0.318 + i * 0.0065 - (i > 2 ? 0.004 : 0)), 0.0062 * k), step.body, i, 0.002);
  }

  return { mask: maskCanvas, id: idCanvas };
}

/** 유곽 안 꼭지의 높이. 0 이 맨 아랫줄이다. */
export function bossY(row) {
  return FRAME.bottom + FRAME.band + 0.098 + row * FRAME.pitchY + 0.0;
}
