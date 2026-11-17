// 수묵화 생성 스크립트(make-omikuji-ink.mjs)가 쓰는 붓 도구다. SVG 조각 글을 낸다.
// 먹은 한 색이고 진하기는 불투명도로만 바꾼다.

export const SIZE = 1080;
export const PAPER = "#f8f5ee";
export const INK = "#1d1c1a";

// 씨앗을 고정한 의사 난수(mulberry32). 같은 씨앗이면 같은 그림이 나온다.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const f = (n) => n.toFixed(1);

// 붓 자국 느낌을 주는 공통 필터: 번짐(blur)과 거친 가장자리(turbulence).
export const DEFS = `
<defs>
  <filter id="bleed" x="-20%" y="-20%" width="140%" height="140%">
    <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="9"/>
    <feGaussianBlur stdDeviation="1.2"/>
  </filter>
  <filter id="wash" x="-30%" y="-30%" width="160%" height="160%">
    <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="3" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="40"/>
    <feGaussianBlur stdDeviation="14"/>
  </filter>
  <filter id="mist"><feGaussianBlur stdDeviation="28"/></filter>
</defs>`;

export function ink(opacity) {
  return `fill="${INK}" fill-opacity="${opacity}"`;
}

export function strokeInk(opacity, width) {
  return `fill="none" stroke="${INK}" stroke-opacity="${opacity}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`;
}

// 먼 산 능선(옅은 먹 번짐). baseY 아래를 채운다.
export function ridge(r, baseY, amp, opacity, step = 60) {
  let d = `M -40 ${f(baseY)}`;
  for (let x = -40; x <= SIZE + 40; x += step) {
    d += ` L ${f(x)} ${f(baseY - amp * (0.4 + 0.6 * r()) * Math.abs(Math.sin(x / 260 + r())))}`;
  }
  d += ` L ${SIZE + 40} ${SIZE + 40} L -40 ${SIZE + 40} Z`;
  return `<path d="${d}" ${ink(opacity)} filter="url(#wash)"/>`;
}

// 소나무: 굽은 줄기와 가지 끝의 솔잎 뭉치.
export function pine(r, x, y, h) {
  const top = { x: x + 70, y: y - h };
  let s = `<path d="M ${x} ${y} C ${x - 30} ${y - h * 0.4}, ${x + 110} ${y - h * 0.6}, ${top.x} ${top.y}" ${strokeInk(0.85, 16)} filter="url(#bleed)"/>`;
  const tufts = [
    [top.x - 10, top.y - 10, 120],
    [top.x - 120, top.y + 60, 100],
    [top.x + 90, top.y + 40, 95],
    [top.x - 60, top.y + 140, 90],
  ];
  for (const [tx, ty, w] of tufts) {
    s += `<path d="M ${f(top.x)} ${f(top.y + 40)} Q ${f((tx + top.x) / 2)} ${f(ty + 20)} ${f(tx)} ${f(ty + 20)}" ${strokeInk(0.75, 7)} filter="url(#bleed)"/>`;
    for (let i = 0; i < 26; i++) {
      const a = Math.PI * (0.9 + r() * 1.2);
      const len = 18 + r() * 26;
      const px = tx + (r() - 0.5) * w;
      const py = ty + (r() - 0.5) * 28;
      s += `<path d="M ${f(px)} ${f(py)} l ${f(Math.cos(a) * len)} ${f(Math.sin(a) * len * 0.5)}" ${strokeInk(0.55 + r() * 0.25, 3)}/>`;
    }
  }
  return s;
}

// 매화 가지: 꺾인 가지와 다섯 꽃잎 꽃.
export function plum(r, x, y) {
  const pts = [[x, y]];
  let cx = x;
  let cy = y;
  for (let i = 0; i < 6; i++) {
    cx += 70 + r() * 40;
    cy -= 25 + r() * 30;
    pts.push([cx, cy]);
  }
  let s = `<path d="M ${pts.map(([a, b]) => `${f(a)} ${f(b)}`).join(" L ")}" ${strokeInk(0.85, 14)} filter="url(#bleed)"/>`;
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = pts[i];
    s += `<path d="M ${f(a)} ${f(b)} l ${f(30 + r() * 40)} ${f(20 + r() * 30)}" ${strokeInk(0.7, 6)}/>`;
    const fx = a + (r() - 0.5) * 50;
    const fy = b + (r() - 0.5) * 40;
    for (let k = 0; k < 5; k++) {
      const ang = (k / 5) * Math.PI * 2;
      s += `<circle cx="${f(fx + Math.cos(ang) * 11)}" cy="${f(fy + Math.sin(ang) * 11)}" r="9" fill="none" stroke="${INK}" stroke-opacity="0.6" stroke-width="2"/>`;
    }
    s += `<circle cx="${f(fx)}" cy="${f(fy)}" r="3" ${ink(0.8)}/>`;
  }
  return s;
}

// 대나무 한 줄기: 마디가 있는 굵은 줄과 잎. y 560 아래에서만 그린다.
export function bamboo(r, x, lean, opacity) {
  let s = "";
  let y = SIZE + 20;
  let cx = x;
  while (y > 560) {
    const seg = 90 + r() * 40;
    const nx = cx + lean * seg;
    s += `<path d="M ${f(cx)} ${f(y)} L ${f(nx)} ${f(y - seg + 8)}" ${strokeInk(opacity, 18)} filter="url(#bleed)"/>`;
    cx = nx;
    y -= seg;
    if (r() < 0.6) {
      const dir = r() < 0.5 ? -1 : 1;
      for (let k = 0; k < 3; k++) {
        const len = 60 + r() * 50;
        s += `<path d="M ${f(cx)} ${f(y)} q ${f(dir * len * 0.5)} ${f(-10 + k * 14)} ${f(dir * len)} ${f(10 + k * 22)}" ${strokeInk(opacity * 0.85, 9)} filter="url(#bleed)"/>`;
      }
    }
  }
  return s;
}
