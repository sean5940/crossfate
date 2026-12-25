/**
 * 나무패에 자개를 박는 도구다. 색은 한국 판 자개 토큰만 쓴다(DESIGN.md 「한국 판」).
 *
 * 면은 줄음질처럼 조각을 이어 붙인 무늬로 칠하고 선은 끊음질처럼 짧게 끊는다.
 * 조각마다 옻칠 테를 둘러 이웃한 조각 사이에 틈이 보인다.
 */
import { KR_TOKENS } from "../../lib/design/kr-tokens.ts";

const T = KR_TOKENS.light;
export const LACQUER = T["kr-ottchil"];

/** 자개 다섯 빛이다. */
const SHELL = {
  pale: T["kr-jagae"],
  deep: T["kr-jagae-deep"],
  teal: T["kr-jagae-teal"],
  pink: T["kr-jagae-pink"],
  violet: T["kr-jagae-violet"],
} as const;

export type Tone = keyof typeof SHELL;

/** 한 빛의 무늬에 섞이는 이웃 빛이다. 앞의 것이 자주 나온다. */
const MIX: Readonly<Record<Tone, readonly Tone[]>> = {
  pale: ["pale", "pale", "teal", "pale", "violet", "pale", "pink"],
  deep: ["deep", "deep", "teal", "deep", "violet", "deep"],
  teal: ["teal", "teal", "pale", "teal", "deep", "teal"],
  pink: ["pink", "pink", "pale", "pink", "violet", "pink"],
  violet: ["violet", "violet", "pink", "violet", "pale", "violet"],
};

/** 같은 그림이 늘 같게 나오도록 씨앗에서 뽑는다. */
function random(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state ^ (state >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0;
    return ((state ^ (state >>> 13)) >>> 0) / 0x1_0000_0000;
  };
}

const f = (value: number) => value.toFixed(1);

const TILE = 132;
const CELLS = 4;
/** 조각 사이에 드러나는 옻칠의 반 폭이다. */
const SEAM = 0.5;

/** 이어 붙여도 끊기지 않는 조각 무늬 한 칸이다. */
function mosaic(tone: Tone, seed: number): string {
  const next = random(seed);
  const step = TILE / CELLS;
  const jitter = Array.from({ length: CELLS * CELLS }, () => [(next() - 0.5) * step * 0.62, (next() - 0.5) * step * 0.62] as const);
  const point = (col: number, row: number): [number, number] => {
    const [dx, dy] = jitter[((row + CELLS) % CELLS) * CELLS + ((col + CELLS) % CELLS)]!;
    return [col * step + dx, row * step + dy];
  };
  const shards: string[] = [];
  for (let row = -1; row <= CELLS; row += 1) {
    for (let col = -1; col <= CELLS; col += 1) {
      const key = ((row + CELLS) % CELLS) * CELLS + ((col + CELLS) % CELLS);
      const corners = [point(col, row), point(col + 1, row), point(col + 1, row + 1), point(col, row + 1)];
      // 넷에 하나는 세모 둘로 쪼갠다.
      const pieces = key % 4 === seed % 4 ? [[corners[0]!, corners[1]!, corners[2]!], [corners[0]!, corners[2]!, corners[3]!]] : [corners];
      pieces.forEach((piece, i) => {
        const [mx, my] = [0, 1].map((axis) => piece.reduce((sum, at) => sum + at[axis as 0 | 1], 0) / piece.length) as [number, number];
        const inset = piece.map(([x, y]) => {
          const length = Math.hypot(x - mx, y - my);
          const k = Math.max(0, 1 - (SEAM * 1.5) / length);
          return `${f(mx + (x - mx) * k)} ${f(my + (y - my) * k)}`;
        });
        const mix = MIX[tone];
        const shade = mix[(key * 3 + i) % mix.length]!;
        shards.push(`<path d="M${inset.join("L")}Z" fill="url(#g-${shade}-${key % 3})"/>`);
      });
    }
  }
  return `<pattern id="m-${tone}" width="${TILE}" height="${TILE}" patternUnits="userSpaceOnUse" patternTransform="rotate(${17 + seed * 23})">${shards.join("")}</pattern>`;
}

/** 자개는 보는 쪽에 따라 빛이 바뀐다. 조각 안에서 이웃 빛으로 옮겨 가는 칠이다. */
function sheens(): string {
  const turns = ["x1='0' y1='0' x2='1' y2='1'", "x1='1' y1='0' x2='0' y2='1'", "x1='0' y1='1' x2='.4' y2='0'"];
  const pairs: Readonly<Record<Tone, Tone>> = { pale: "teal", deep: "pale", teal: "deep", pink: "violet", violet: "pink" };
  return (Object.keys(SHELL) as Tone[])
    .flatMap((tone) => turns.map((turn, i) => `<linearGradient id="g-${tone}-${i}" ${turn}><stop offset="${i === 1 ? 0.35 : 0.15}" stop-color="${SHELL[tone]}"/><stop offset="1" stop-color="${SHELL[pairs[tone]]}"/></linearGradient>`))
    .join("");
}

export const DEFS = `<defs>${sheens()}${(Object.keys(SHELL) as Tone[]).map((tone, i) => mosaic(tone, i + 1)).join("")}</defs>`;

/** 자개 면이다. `dim` 이 작을수록 옻칠이 비쳐 어둡다. */
export function shell(d: string, tone: Tone, dim = 1, seam = 5): string {
  return `<path d="${d}" fill="${LACQUER}" stroke="${LACQUER}" stroke-width="${seam * 2}" stroke-linejoin="round"/><path d="${d}" fill="url(#m-${tone})" fill-opacity="${dim}"/>`;
}

/** 이음새 없이 한 조각으로 오린 작은 자개다. */
export function chip(d: string, tone: Tone, dim = 1, seam = 3): string {
  return `<path d="${d}" fill="url(#g-${tone}-0)" fill-opacity="${dim}" stroke="${LACQUER}" stroke-width="${seam * 2}" stroke-linejoin="round" paint-order="stroke"/>`;
}

/** 자개 위에 새긴 선이다. */
export function cut(d: string, width = 3.5): string {
  return `<path d="${d}" fill="none" stroke="${LACQUER}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

/** 끊음질 선이다. 짧은 자개 실을 이어 놓는다. */
export function thread(d: string, tone: Tone = "pale", width = 4, dash = "13 2.6"): string {
  return `<path d="${d}" fill="none" stroke="${LACQUER}" stroke-width="${width + 6}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${SHELL[tone]}" stroke-width="${width}" stroke-dasharray="${dash}" stroke-linejoin="round"/>`;
}

export const disc = (x: number, y: number, rx: number, ry = rx) => `M${f(x - rx)} ${f(y)}a${f(rx)} ${f(ry)} 0 1 0 ${f(rx * 2)} 0a${f(rx)} ${f(ry)} 0 1 0 ${f(-rx * 2)} 0Z`;

export const group = (transform: string, ...parts: readonly string[]) => `<g transform="${transform}">${parts.join("")}</g>`;

export const CARD = { width: 600, height: 800 } as const;

/** 모서리를 접은 나무패다. */
function plaque(inset: number, corner: number): string {
  const [l, t, r, b] = [inset, inset, CARD.width - inset, CARD.height - inset];
  return `M${l + corner} ${t}H${r - corner}L${r} ${t + corner}V${b - corner}L${r - corner} ${b}H${l + corner}L${l} ${b - corner}V${t + corner}Z`;
}

/** 가장자리를 두르는 귀갑문 띠다. 육각 조각이 변을 따라 맞물린다. */
function hexBand(): string {
  const tones: readonly Tone[] = ["pale", "teal", "pale", "violet", "deep", "pale", "pink"];
  const pieces: string[] = [];
  const hex = (cx: number, cy: number, half: number, index: number, upright: boolean) => {
    const wide = [[-half, 0], [-half * 0.52, -13], [half * 0.52, -13], [half, 0], [half * 0.52, 13], [-half * 0.52, 13]] as const;
    const at = wide.map(([x, y]) => (upright ? `${f(cx + y)} ${f(cy + x)}` : `${f(cx + x)} ${f(cy + y)}`));
    const tone = tones[index % tones.length]!;
    pieces.push(`<path d="M${at.join("L")}Z" fill="url(#g-${tone}-${index % 3})" fill-opacity="${[0.95, 0.72, 0.86][index % 3]}"/>`);
    // 조각 가운데를 작은 육각으로 새긴다.
    const inner = wide.map(([x, y]) => (upright ? `${f(cx + y * 0.42)} ${f(cy + x * 0.42)}` : `${f(cx + x * 0.42)} ${f(cy + y * 0.42)}`));
    pieces.push(`<path d="M${inner.join("L")}Z" fill="${LACQUER}"/>`);
  };
  const run = (from: number, to: number, count: number, place: (at: number, half: number, index: number) => void) => {
    const pitch = (to - from) / count;
    for (let i = 0; i < count; i += 1) place(from + pitch * (i + 0.5), pitch / 2 - 1.4, i);
  };
  run(58, CARD.width - 58, 15, (at, half, i) => { hex(at, 36, half, i, false); hex(at, CARD.height - 36, half, i + 3, false); });
  run(58, CARD.height - 58, 21, (at, half, i) => { hex(36, at, half, i + 1, true); hex(CARD.width - 36, at, half, i + 5, true); });
  return pieces.join("");
}

/** 물건 하나를 박은 나무패 한 장이다. */
export function card(subject: string): string {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD.width}" height="${CARD.height}" viewBox="0 0 ${CARD.width} ${CARD.height}">${DEFS}` +
    `<defs><radialGradient id="gloss" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="${T["kr-ottchil-raised"]}"/><stop offset="1" stop-color="${LACQUER}"/></radialGradient></defs>` +
    `<path d="${plaque(2, 26)}" fill="${T["kr-seam-night"]}"/><path d="${plaque(6, 25)}" fill="url(#gloss)"/>` +
    `<path d="${plaque(13, 22)}" fill="none" stroke="${SHELL.pale}" stroke-width="2.4" stroke-dasharray="15 3"/>` +
    hexBand() +
    `<path d="${plaque(59, 6)}" fill="none" stroke="${SHELL.pale}" stroke-width="2.4" stroke-dasharray="15 3"/>` +
    `${subject}</svg>`
  );
}
