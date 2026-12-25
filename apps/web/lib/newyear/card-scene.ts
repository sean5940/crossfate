/**
 * 새해 연하장 한 장에 무엇을 어디에 그리는지 정한다. 화면의 SVG 와 내보내는 그림이 이 목록 하나를 같이 읽어 둘이 어긋나지 않는다.
 * 순수 모듈이다. 서버에서도 같은 값이 나와야 하므로 글자 너비를 재지 않고 어림한다.
 */
import type { KrColorToken } from "@/lib/newyear/kr-tokens";

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1350;

export const CARD_STYLES = ["jogak", "jagae"] as const;
export type CardStyle = (typeof CARD_STYLES)[number];

export const CARD_TEXT_MAX = 80;
export const CARD_NAME_MAX = 12;

export interface CardPath {
  kind: "path";
  d: string;
  fill?: KrColorToken;
  stroke?: KrColorToken;
  width?: number;
  dash?: readonly number[];
  alpha?: number;
}
export interface CardLine {
  kind: "text";
  text: string;
  x: number;
  /** 글자의 밑줄 자리다. */
  y: number;
  size: number;
  weight: 500 | 700;
  fill: KrColorToken;
  anchor: "middle" | "end";
}
export interface CardDoll {
  kind: "doll";
  x: number;
  y: number;
  size: number;
}
export type CardItem = CardPath | CardLine | CardDoll;

export interface CardContent {
  text: string;
  name: string;
  /** 도장의 두 줄이다. */
  seal: readonly [string, string];
  address: string;
}

const f = (value: number) => String(Math.round(value * 10) / 10);
const poly = (points: readonly (readonly [number, number])[]) => `M${points.map(([x, y]) => `${f(x)} ${f(y)}`).join("L")}Z`;
const rect = (x0: number, y0: number, x1: number, y1: number) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]] as const;

/** 제목 글꼴의 글자 너비를 글자 크기에 견준 값이다. 한글은 거의 한 칸을 채운다. */
function widthOf(text: string): number {
  let width = 0;
  for (const char of text) width += /\s/.test(char) ? 0.3 : /[.,!?'"]/.test(char) ? 0.34 : /[\u0020-\u024f]/.test(char) ? 0.6 : 0.95;
  return width;
}

/** 한 줄보다 긴 낱말은 글자에서 끊는다. */
function wordsOf(paragraph: string, max: number): string[] {
  return paragraph.split(/\s+/).filter(Boolean).flatMap((word) => {
    const parts: string[] = [];
    let part = "";
    for (const char of word) {
      if (part !== "" && widthOf(part + char) > max) {
        parts.push(part);
        part = "";
      }
      part += char;
    }
    return [...parts, part];
  });
}

/** 가장 적은 줄 수로 나누되 줄 길이가 고르게 되는 자리에서 끊는다. */
function balanced(paragraph: string, max: number): string[] {
  const words = wordsOf(paragraph, max);
  // best[i] 는 i 번째 낱말부터 끝까지를 나눈 결과다.
  const best: { lines: number; cost: number; next: number }[] = [];
  best[words.length] = { lines: 0, cost: 0, next: words.length };
  for (let from = words.length - 1; from >= 0; from--) {
    for (let to = from + 1; to <= words.length; to++) {
      const width = widthOf(words.slice(from, to).join(" "));
      if (width > max && to > from + 1) break;
      const rest = best[to]!;
      const lines = rest.lines + 1;
      const cost = rest.cost + (max - width) ** 2;
      const now = best[from];
      if (now === undefined || lines < now.lines || (lines === now.lines && cost < now.cost)) best[from] = { lines, cost, next: to };
    }
  }
  const lines: string[] = [];
  for (let at = 0; at < words.length; at = best[at]!.next) lines.push(words.slice(at, best[at]!.next).join(" "));
  return lines;
}

const TEXT_SIZES = [60, 56, 52, 48, 45, 42, 38] as const;
const LEADING = 1.5;

/** 글을 칸에 맞게 나누고 들어가는 것 가운데 가장 큰 글자를 고른다. 될 수 있으면 문장마다 줄을 바꾼다. */
export function fitCardText(text: string, width: number, height: number): { size: number; lines: string[] } {
  const written = text.trim();
  const bySentence = written.replace(/([.!?])\s+/g, "$1\n");
  const flat = written.replace(/\s+/g, " ");
  let last = { size: 38, lines: [] as string[] };
  for (const size of TEXT_SIZES) {
    for (const source of size < 45 ? [flat] : [bySentence, flat]) {
      const lines = source.split("\n").flatMap((paragraph) => balanced(paragraph, width / size));
      last = { size, lines };
      if (lines.length * size * LEADING <= height) return last;
    }
  }
  return last;
}

/** 글을 칸 한가운데에 놓는다. */
function textItems(text: string, box: { cx: number; top: number; width: number; height: number }, fill: KrColorToken): CardLine[] {
  const { size, lines } = fitCardText(text, box.width, box.height);
  const step = size * LEADING;
  const first = box.top + (box.height - lines.length * step) / 2 + step / 2 + size * 0.35;
  return lines.map((line, index) => ({
    kind: "text",
    text: line,
    x: box.cx,
    y: Math.round(first + index * step),
    size,
    weight: 500,
    fill,
    anchor: "middle",
  }));
}

/** 오른쪽 아래에 찍는 붉은 도장과 그 왼쪽의 이름이다. */
function signItems({ name, seal }: CardContent, right: number, top: number, fill: KrColorToken): CardItem[] {
  const side = 116;
  const left = right - side;
  const line = (text: string, y: number, size: number): CardLine => ({ kind: "text", text, x: left + side / 2, y, size, weight: 700, fill: "kr-saemosi", anchor: "middle" });
  return [
    { kind: "path", d: poly(rect(left, top, right, top + side)), fill: "kr-hongwha" },
    { kind: "path", d: poly(rect(left + 7, top + 7, right - 7, top + side - 7)), stroke: "kr-saemosi", width: 2 },
    line(seal[0], top + 53, 34),
    line(seal[1], top + 92, 33),
    ...(name.trim() === "" ? [] : [{ kind: "text", text: name.trim(), x: left - 24, y: top + 74, size: 42, weight: 700, fill, anchor: "end" } as const]),
  ];
}

type Patch = readonly [KrColorToken, readonly (readonly [number, number])[]];

/** 조각보의 조각이다. 가운데 연한 치자 조각에 인형이 앉고 그 아래 흰 모시 조각에 글을 쓴다. */
const PATCHES: readonly Patch[] = [
  ["kr-yeonjjok", [[0, 0], [170, 0], [0, 170]]],
  ["kr-chija-mid", [[170, 0], [170, 170], [0, 170]]],
  ["kr-saemosi", rect(170, 0, 430, 120)],
  ["kr-yeonssuk", rect(430, 0, 770, 120)],
  ["kr-jjok", rect(770, 0, 910, 120)],
  ["kr-yeonssuk", [[910, 0], [1080, 0], [1080, 170]]],
  ["kr-chija", [[910, 0], [1080, 170], [910, 170]]],
  ["kr-yeonssuk", rect(0, 170, 170, 330)],
  ["kr-saemosi", rect(0, 330, 170, 520)],
  ["kr-yeonjjok", rect(0, 520, 170, 660)],
  ["kr-yeonjjok", rect(910, 170, 1080, 400)],
  ["kr-ssuk", rect(910, 400, 1080, 500)],
  ["kr-chija-mid", rect(910, 500, 1080, 660)],
  ["kr-yeonchija", rect(170, 120, 910, 660)],
  ["kr-chija", rect(0, 660, 80, 940)],
  ["kr-jjok", rect(0, 940, 80, 1050)],
  ["kr-yeonssuk", rect(0, 1050, 80, 1230)],
  ["kr-saemosi", rect(80, 660, 1000, 1230)],
  ["kr-yeonssuk", rect(1000, 660, 1080, 830)],
  ["kr-yeonchija", rect(1000, 830, 1080, 1110)],
  ["kr-yeonjjok", rect(1000, 1110, 1080, 1230)],
  ["kr-yeonjjok", [[0, 1230], [230, 1230], [110, 1350], [0, 1350]]],
  ["kr-chija-mid", [[230, 1230], [850, 1230], [970, 1350], [110, 1350]]],
  ["kr-yeonssuk", [[850, 1230], [1080, 1230], [1080, 1350], [970, 1350]]],
];

/** 조각이 만나는 자리다. 솔기를 한 번만 지나가게 조각과 따로 적는다. */
const SEAMS =
  "M170 120H910M0 170H170M910 170H1080M0 330H170M0 520H170M910 400H1080M910 500H1080M0 660H1080M0 940H80M0 1050H80M1000 830H1080M1000 1110H1080M0 1230H1080" +
  "M170 0V660M910 0V660M430 0V120M770 0V120M80 660V1230M1000 660V1230" +
  "M170 0L0 170M910 0L1080 170M230 1230L110 1350M850 1230L970 1350";

function jogakScene(content: CardContent): CardItem[] {
  return [
    ...PATCHES.map(([fill, points]): CardPath => ({ kind: "path", d: poly(points), fill })),
    // 홑겹 모시를 마주 댄 자리에 시접이 비치고 그 위를 감침질 땀이 지나간다.
    { kind: "path", d: SEAMS, stroke: "kr-seam-day", width: 18, alpha: 0.24 },
    { kind: "path", d: SEAMS, stroke: "kr-seam-day", width: 4 },
    { kind: "path", d: SEAMS, stroke: "kr-saemosi", width: 11, dash: [2.5, 13.5], alpha: 0.85 },
    { kind: "doll", x: 240, y: 98, size: 600 },
    ...textItems(content.text, { cx: 540, top: 716, width: 800, height: 336 }, "kr-ottchil"),
    ...signItems(content, 948, 1078, "kr-ottchil"),
    { kind: "text", text: content.address, x: 540, y: 1302, size: 30, weight: 500, fill: "kr-ottchil", anchor: "middle" },
  ];
}

const JAGAE_TONES: readonly KrColorToken[] = ["kr-jagae", "kr-jagae-pink", "kr-jagae-teal", "kr-jagae-violet", "kr-jagae-deep"];
/** 귀갑 조각 하나의 칸이다. 옆 줄은 반 칸 내려와 맞물린다. */
const TILE = { stepX: 45, stepY: 50, halfW: 28.2, inner: 14.1, halfH: 23.5 } as const;
/** 인형 뒤에 놓는 큰 귀갑이다. `rings` 는 가운데 조각에서 바깥으로 몇 겹인지다. */
const MEDAL = { x: 540, y: 400, rings: 5 } as const;

/** 큰 귀갑의 테두리다. 아래쪽은 인형의 받침이 가려 거기서 끊는다. */
const MEDAL_EDGE = "M340 604L268 566V234L540 96L812 234V566L740 604";

function tile(cx: number, cy: number): string {
  const { halfW, inner, halfH } = TILE;
  return poly([[cx - halfW, cy], [cx - inner, cy - halfH], [cx + inner, cy - halfH], [cx + halfW, cy], [cx + inner, cy + halfH], [cx - inner, cy + halfH]]);
}

/** 옻칠 위에 박은 자개다. 인형 뒤의 큰 귀갑은 옅은 빛으로 고르게, 테두리는 다섯 빛으로 박는다. */
function jagaeTiles(): CardPath[] {
  const medal = new Map<KrColorToken, string>();
  const frame = new Map<KrColorToken, string>();
  for (let column = -12; column <= 12; column++) {
    for (let row = -9; row <= 19; row++) {
      const x = MEDAL.x + column * TILE.stepX;
      const y = MEDAL.y + (row + (column % 2 === 0 ? 0 : 0.5)) * TILE.stepY;
      const pick = Math.abs(column * 7 + row * 3 + column * row);
      const inMedal = Math.abs(column) <= MEDAL.rings && Math.abs(y - MEDAL.y) / TILE.stepY <= MEDAL.rings - Math.abs(column) / 2;
      const edge = Math.min(x, CARD_WIDTH - x, y, CARD_HEIGHT - y);
      if (inMedal) {
        const tone = pick % 11 === 5 ? "kr-jagae-pink" : pick % 13 === 6 ? "kr-jagae-violet" : pick % 7 === 3 ? "kr-jagae-teal" : "kr-jagae";
        medal.set(tone, (medal.get(tone) ?? "") + tile(x, y));
      } else if (edge < 26) {
        const tone = JAGAE_TONES[pick % JAGAE_TONES.length]!;
        frame.set(tone, (frame.get(tone) ?? "") + tile(x, y));
      }
    }
  }
  const paths = (tiles: ReadonlyMap<KrColorToken, string>, alpha: number) => [...tiles].map(([fill, d]): CardPath => ({ kind: "path", d, fill, alpha }));
  return [...paths(frame, 0.92), ...paths(medal, 0.94)];
}

function jagaeScene(content: CardContent): CardItem[] {
  return [
    { kind: "path", d: poly(rect(0, 0, CARD_WIDTH, CARD_HEIGHT)), fill: "kr-ottchil" },
    ...jagaeTiles(),
    // 끊음질한 상사 선이다.
    { kind: "path", d: poly(rect(70, 70, 1010, 1280)), stroke: "kr-jagae", width: 4, dash: [18, 5] },
    { kind: "path", d: MEDAL_EDGE, stroke: "kr-jagae", width: 4, dash: [18, 5] },
    { kind: "doll", x: 250, y: 130, size: 580 },
    ...textItems(content.text, { cx: 540, top: 736, width: 800, height: 326 }, "kr-mosi"),
    ...signItems(content, 948, 1082, "kr-mosi"),
    { kind: "text", text: content.address, x: 540, y: 1252, size: 30, weight: 500, fill: "kr-mosi-muted", anchor: "middle" },
  ];
}

export function cardScene(style: CardStyle, content: CardContent): readonly CardItem[] {
  return style === "jogak" ? jogakScene(content) : jagaeScene(content);
}
