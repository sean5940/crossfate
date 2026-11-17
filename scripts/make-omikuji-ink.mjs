// 오미쿠지 결과 화면의 수묵화 일곱 장을 만든다 (ADR-0035 2.5, UX-omikuji-draw-02 자산 목록).
//
// 쓰는 법: 저장소 루트에서 `node scripts/make-omikuji-ink.mjs`
// 결과: apps/web/public/omikuji/ink/<grade>.webp 일곱 장(1080×1080, 먹 한 색, 흰 화선지 바탕).
//
// 그림은 SVG 로 직접 그리고 sharp 로 webp 로 옮긴다. 난수 씨앗을 고정해 다시 돌려도 같은 그림이 나온다.
// 위쪽 절반(y < 540)에는 옅은 먹(불투명도 0.35 이하)만 둔다. 이미지 저장 때 시조를 얹을 여백이다.
// 무섭거나 어두운 덩어리는 두지 않는다. 가장 진한 먹도 넓은 면으로 칠하지 않고 선과 작은 점으로만 쓴다.

import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

import { DEFS, INK, PAPER, SIZE, bamboo, f, ink, pine, plum, ridge, rng, strokeInk } from "./omikuji-ink-brush.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = path.join(ROOT, "apps/web/public/omikuji/ink");

const SCENES = {
  // 동쪽 산 소나무 위로 아침 해가 걸린 그림
  daeun: (r) =>
    [
      `<circle cx="760" cy="330" r="90" fill="none" stroke="${INK}" stroke-opacity="0.3" stroke-width="5" filter="url(#bleed)"/>`,
      ridge(r, 470, 120, 0.12),
      ridge(r, 690, 140, 0.22),
      pine(r, 300, 1000, 330),
      ridge(r, 980, 60, 0.18, 90),
    ].join(""),
  // 보름달 아래 매화 가지가 핀 그림
  jungun: (r) =>
    [
      `<circle cx="720" cy="300" r="120" fill="none" stroke="${INK}" stroke-opacity="0.28" stroke-width="5" filter="url(#bleed)"/>`,
      `<ellipse cx="540" cy="400" rx="420" ry="60" ${ink(0.06)} filter="url(#mist)"/>`,
      plum(r, 120, 1000),
    ].join(""),
  // 바람에 살짝 기운 대나무 몇 줄기 그림
  soun: (r) =>
    [
      `<ellipse cx="540" cy="380" rx="460" ry="70" ${ink(0.05)} filter="url(#mist)"/>`,
      bamboo(r, 330, 0.12, 0.55),
      bamboo(r, 480, 0.16, 0.85),
      bamboo(r, 640, 0.1, 0.7),
      bamboo(r, 790, 0.18, 0.45),
    ].join(""),
  // 잔잔한 물 위 돌다리가 이어진 그림
  botong: (r) => {
    let s = ridge(r, 520, 90, 0.1);
    for (let i = 0; i < 9; i++) {
      s += `<path d="M ${f(80 + r() * 120)} ${f(760 + i * 28)} l ${f(500 + r() * 300)} 0" ${strokeInk(0.18, 3)}/>`;
    }
    for (let i = 0; i < 6; i++) {
      s += `<ellipse cx="${f(160 + i * 150)}" cy="${f(820 + Math.sin(i) * 20)}" rx="58" ry="20" ${ink(0.7)} filter="url(#bleed)"/>`;
    }
    return s;
  },
  // 옅은 안개 속 산길이 굽어 오르는 그림
  sohyung: (r) =>
    [
      ridge(r, 500, 160, 0.14),
      ridge(r, 720, 120, 0.2),
      `<ellipse cx="540" cy="640" rx="520" ry="90" fill="${PAPER}" fill-opacity="0.85" filter="url(#mist)"/>`,
      `<path d="M 300 1060 C 520 960, 360 880, 560 820 S 700 700, 640 600" ${strokeInk(0.75, 12)} filter="url(#bleed)"/>`,
      `<path d="M 380 1060 C 600 960, 440 880, 620 820 S 760 700, 680 600" ${strokeInk(0.45, 8)} filter="url(#bleed)"/>`,
      pine(r, 820, 1040, 200),
    ].join(""),
  // 비 내리는 처마 아래 빈 의자가 놓인 그림
  junghyung: (r) => {
    let s = "";
    for (let i = 0; i < 46; i++) {
      s += `<path d="M ${f(r() * SIZE)} ${f(r() * 520)} l -10 46" ${strokeInk(0.18, 2)}/>`;
    }
    s += `<path d="M 60 600 Q 540 540 1020 600" ${strokeInk(0.85, 20)} filter="url(#bleed)"/>`;
    s += `<path d="M 120 610 L 120 1020 M 960 610 L 960 1020" ${strokeInk(0.6, 12)} filter="url(#bleed)"/>`;
    // 의자: 등받이·앉는 판·다리 넷, 선으로만.
    s += `<path d="M 470 760 L 470 900 M 470 860 L 620 860 M 620 860 L 620 960 M 470 860 L 470 960 M 500 880 L 500 980 M 600 880 L 600 980" ${strokeInk(0.85, 9)} filter="url(#bleed)"/>`;
    s += `<path d="M 80 1010 L 1000 1010" ${strokeInk(0.3, 6)}/>`;
    return s;
  },
  // 먹구름 아래 처마 끝에 작은 등불이 켜진 그림
  daehyung: (r) =>
    [
      `<ellipse cx="380" cy="300" rx="320" ry="90" ${ink(0.16)} filter="url(#wash)"/>`,
      `<ellipse cx="760" cy="250" rx="260" ry="70" ${ink(0.12)} filter="url(#wash)"/>`,
      `<path d="M 40 640 Q 520 560 980 650" ${strokeInk(0.85, 20)} filter="url(#bleed)"/>`,
      `<path d="M 900 640 L 900 700" ${strokeInk(0.7, 4)}/>`,
      // 등불: 비어 있는 둥근 등과 작은 심지. 바탕보다 밝은 무리를 둘러 켜진 느낌을 낸다.
      `<circle cx="900" cy="760" r="90" fill="#ffffff" fill-opacity="0.9" filter="url(#mist)"/>`,
      `<ellipse cx="900" cy="760" rx="38" ry="52" fill="none" stroke="${INK}" stroke-opacity="0.8" stroke-width="6" filter="url(#bleed)"/>`,
      `<ellipse cx="900" cy="768" rx="6" ry="10" ${ink(0.55)}/>`,
      ridge(r, 1000, 70, 0.2, 90),
    ].join(""),
};

const SEEDS = { daeun: 11, jungun: 23, soun: 37, botong: 41, sohyung: 53, junghyung: 67, daehyung: 79 };

mkdirSync(OUT_DIR, { recursive: true });
for (const [grade, draw] of Object.entries(SCENES)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">${DEFS}<rect width="${SIZE}" height="${SIZE}" fill="${PAPER}"/>${draw(rng(SEEDS[grade]))}</svg>`;
  const out = path.join(OUT_DIR, `${grade}.webp`);
  await sharp(Buffer.from(svg)).resize(SIZE, SIZE).webp({ quality: 82 }).toFile(out);
  console.log(out);
}
