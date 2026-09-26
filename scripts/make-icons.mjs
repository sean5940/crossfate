/**
 * 탭 아이콘과 홈 화면 아이콘을 그린다.
 *
 * 금빛 별 둘레에 눈금 고리를 두르고 네 방위에 보석 넷을 박은 모양이다.
 * 보석 넷은 계산 중 화면(LoadingOrbit)의 네 점처럼 네 가지 풀이를 뜻하고
 * 색도 그 화면과 같다.
 *
 * 크기에 따라 두 벌로 그린다.
 * - 홈 화면(apple-icon.png, 180 픽셀): 별밭, 눈금, 보석까지 다 넣는다.
 *   iOS 가 모서리를 깎고 투명한 곳을 검게 칠하므로 꽉 찬 사각형으로 둔다.
 * - 탭(icon.svg, favicon.ico): 16 픽셀에서는 눈금과 보석이 뭉개져 점 얼룩이
 *   된다. 고리와 네 갈래 별만 굵게 남기고 모서리를 둥글린다. 밝은 탭과
 *   어두운 탭 어디서나 보이도록 밤하늘 바탕을 깐다.
 *
 * Next 가 app/ 의 세 파일을 보고 <link rel="icon"> 과 apple-touch-icon 을
 * 붙인다. 레이아웃 코드는 건드리지 않는다. favicon.ico 는 구글 검색 결과와
 * SVG 를 못 읽는 브라우저가 쓴다.
 *
 * sharp 는 ICO 를 쓰지 못한다. 크기별 PNG 를 ICO 머리 뒤에 이어 붙인다.
 * PNG 를 담은 ICO 는 Windows Vista 이후와 지금 브라우저가 모두 읽는다.
 *
 * 사용법:
 *   node scripts/make-icons.mjs
 */

import { writeFileSync } from "node:fs";
import path from "node:path";

import sharp from "sharp";

/** apps/web/app/globals.css 의 색과 맞춘다. */
const C = {
  ink: "#0d0f16",
  glow: "#252c44",
  gold: "#d8b26a",
  goldHi: "#f7e6bd",
  goldLo: "#9c7638",
  goldSoft: "#f0dcb0",
  consensus: "#6aa9d8",
  split: "#e0736c",
};

const outDir = path.join("apps", "web", "app");

// ---------------------------------------------------------------- 그림 조각

const defs = `
  <radialGradient id="sky" cx="50%" cy="18%" r="85%">
    <stop offset="0%" stop-color="${C.glow}"/>
    <stop offset="55%" stop-color="#121521"/>
    <stop offset="100%" stop-color="${C.ink}"/>
  </radialGradient>
  <radialGradient id="halo">
    <stop offset="0%" stop-color="${C.goldHi}" stop-opacity="0.55"/>
    <stop offset="45%" stop-color="${C.gold}" stop-opacity="0.18"/>
    <stop offset="100%" stop-color="${C.gold}" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="orb" cx="40%" cy="35%" r="70%">
    <stop offset="0%" stop-color="#fffaf0"/>
    <stop offset="45%" stop-color="${C.goldHi}"/>
    <stop offset="100%" stop-color="${C.gold}"/>
  </radialGradient>`;

/** 한 변 512 캔버스. rounded 가 참이면 탭용으로 모서리를 둥글린다. */
function canvas(body, { rounded }) {
  const rx = rounded ? ' rx="112"' : "";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs>${defs}</defs>` +
    `<rect width="512" height="512"${rx} fill="url(#sky)"/>${body}</svg>`
  ).replace(/\n\s*/g, "");
}

/** 돌릴 때마다 같은 자리에 별이 찍히도록 씨앗을 고정한 난수. */
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 고리 바깥에만 작은 별을 흩뿌린다. */
function starField(count) {
  const rand = seeded(7);
  let out = "";
  for (let i = 0; i < count; i += 1) {
    const x = 30 + rand() * 452;
    const y = 30 + rand() * 452;
    const r = 0.8 + rand() * rand() * 3.2;
    const opacity = 0.25 + rand() * 0.6;
    if (Math.hypot(x - 256, y - 256) < 215) continue;
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#fff6e0" opacity="${opacity.toFixed(2)}"/>`;
  }
  return out;
}

/**
 * 가운데서 뻗는 네 갈래. 갈래마다 밝은 면과 어두운 면으로 나눠 깎은 듯
 * 보이게 한다. tip 은 끝까지의 거리, base 는 갈래 폭의 절반, waist 는 폭이
 * 가장 넓은 곳까지의 거리다.
 */
function rays({ tip, base, waist, light, dark, turn = 0, opacity = 1 }) {
  let out = "";
  for (let k = 0; k < 4; k += 1) {
    out += `<g transform="rotate(${turn + k * 90} 256 256)" opacity="${opacity}">
      <path d="M256 ${256 - tip}L${256 - base} ${256 - waist}L256 256Z" fill="${light}"/>
      <path d="M256 ${256 - tip}L${256 + base} ${256 - waist}L256 256Z" fill="${dark}"/>
    </g>`;
  }
  return out;
}

/** 고리 눈금. */
function ticks(inner, outer, count, width, opacity) {
  let out = "";
  for (let i = 0; i < count; i += 1) {
    const a = (Math.PI * 2 * i) / count;
    const at = (r, fn) => (256 + fn(a) * r).toFixed(1);
    out += `<line x1="${at(inner, Math.cos)}" y1="${at(inner, Math.sin)}" x2="${at(outer, Math.cos)}" y2="${at(outer, Math.sin)}" stroke="${C.gold}" stroke-width="${width}" stroke-opacity="${opacity}" stroke-linecap="round"/>`;
  }
  return out;
}

/** 고리에 박힌 보석 하나. 금테를 두르고 위쪽에 반사광을 얹는다. */
function gem(cx, cy, color) {
  return `<circle cx="${cx}" cy="${cy}" r="20" fill="${C.ink}"/>
    <circle cx="${cx}" cy="${cy}" r="20" fill="none" stroke="${C.gold}" stroke-width="3"/>
    <circle cx="${cx}" cy="${cy}" r="15" fill="${color}"/>
    <circle cx="${cx - 5.25}" cy="${cy - 5.25}" r="5.25" fill="#fff" opacity="0.55"/>`;
}

// ---------------------------------------------------------------- 두 벌

const fullIcon = canvas(
  `
  ${starField(70)}
  <circle cx="256" cy="256" r="150" fill="url(#halo)"/>
  <circle cx="256" cy="256" r="202" fill="none" stroke="${C.gold}" stroke-width="5" stroke-opacity="0.85"/>
  <circle cx="256" cy="256" r="186" fill="none" stroke="${C.gold}" stroke-width="1.6" stroke-opacity="0.5"/>
  ${ticks(188, 199, 72, 1.6, 0.45)}
  ${ticks(184, 200, 12, 3, 0.8)}
  <circle cx="256" cy="256" r="118" fill="none" stroke="${C.gold}" stroke-width="2" stroke-opacity="0.45" stroke-dasharray="3 9" stroke-linecap="round"/>
  <circle cx="256" cy="256" r="62" fill="none" stroke="${C.gold}" stroke-width="2" stroke-opacity="0.6"/>
  ${rays({ tip: 128, base: 16, waist: 28, light: C.goldSoft, dark: C.gold, turn: 45, opacity: 0.9 })}
  ${rays({ tip: 182, base: 30, waist: 40, light: C.goldHi, dark: C.goldLo })}
  <circle cx="256" cy="256" r="26" fill="url(#orb)"/>
  ${gem(256, 54, C.goldSoft)}
  ${gem(458, 256, C.consensus)}
  ${gem(256, 458, C.split)}
  ${gem(54, 256, C.gold)}
`,
  { rounded: false },
);

const tabIcon = canvas(
  `
  <circle cx="256" cy="256" r="196" fill="none" stroke="${C.gold}" stroke-width="22" stroke-opacity="0.7"/>
  ${rays({ tip: 230, base: 58, waist: 62, light: C.goldHi, dark: C.goldLo })}
  <circle cx="256" cy="256" r="40" fill="url(#orb)"/>
`,
  { rounded: true },
);

// ---------------------------------------------------------------- 내보내기

/** 512 캔버스를 1024 픽셀로 그린 뒤 줄여 가장자리를 매끄럽게 한다. */
function raster(svg, size) {
  return sharp(Buffer.from(svg), { density: 144 }).resize(size, size);
}

/** 크기별 PNG 를 ICO 하나로 묶는다. 머리 6바이트 + 장마다 16바이트 목차. */
function toIco(images) {
  const head = Buffer.alloc(6 + images.length * 16);
  head.writeUInt16LE(0, 0);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(({ size, data }, i) => {
    const at = 6 + i * 16;
    head.writeUInt8(size, at);
    head.writeUInt8(size, at + 1);
    head.writeUInt16LE(1, at + 4);
    head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(data.length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...images.map((image) => image.data)]);
}

writeFileSync(path.join(outDir, "icon.svg"), tabIcon);

const icoImages = [];
for (const size of [16, 32, 48]) {
  icoImages.push({ size, data: await raster(tabIcon, size).png().toBuffer() });
}
writeFileSync(path.join(outDir, "favicon.ico"), toIco(icoImages));

await raster(fullIcon, 180)
  .flatten({ background: C.ink })
  .png({ compressionLevel: 9 })
  .toFile(path.join(outDir, "apple-icon.png"));

console.log(`${outDir} 에 icon.svg, favicon.ico(16·32·48), apple-icon.png(180) 를 썼습니다.`);
