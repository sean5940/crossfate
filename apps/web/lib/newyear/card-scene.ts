/**
 * 새해 연하장 한 장에 무엇을 어디에 그리는지 정한다. 화면의 SVG 와 내보내는 그림이 이 목록 하나를 같이 읽어 둘이 어긋나지 않는다.
 * 순수 모듈이다. 서버에서도 같은 값이 나와야 하므로 글자 너비를 재지 않고 어림한다.
 */
import type { NewyearCardLocale } from "@/i18n/newyear-card-locales";
import type { KrColorToken } from "@/lib/newyear/kr-tokens";

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1350;

export const CARD_STYLES = ["jogak", "jagae"] as const;
export type CardStyle = (typeof CARD_STYLES)[number];

/** 고쳐 쓸 수 있는 글자 수다. 영어와 태국어는 같은 말에 글자가 더 든다. */
export const CARD_LIMITS: Readonly<Record<NewyearCardLocale, { text: number; name: number }>> = {
  ko: { text: 80, name: 12 },
  en: { text: 200, name: 24 },
  ja: { text: 80, name: 12 },
  "zh-hant": { text: 80, name: 12 },
  th: { text: 200, name: 24 },
};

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
  /** 「새해 복 많이 받으세요」. 카드 가운데 큰 글씨 한 줄이다. */
  hello: string;
  text: string;
  name: string;
  /** 도장의 두 줄이다. */
  seal: readonly [string, string];
  address: string;
}

/** 본문의 한국말 줄이다. 제목 글꼴에 한글이 없는 언어의 카드는 이 줄만 한글 글꼴로 그린다. */
export const isHangulLine = ({ weight, text }: CardLine): boolean => weight === 500 && /[\uac00-\ud7a3]/.test(text);

const f = (value: number) => String(Math.round(value * 10) / 10);
const poly = (points: readonly (readonly [number, number])[]) => `M${points.map(([x, y]) => `${f(x)} ${f(y)}`).join("L")}Z`;
const rect = (x0: number, y0: number, x1: number, y1: number) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]] as const;

/** 제목 글꼴(Hahmlet)의 영문 너비를 글자 크기에 견준 값이다. 소문자는 a 부터, 대문자는 A 부터 차례다. */
const LOWER = [0.56, 0.64, 0.54, 0.67, 0.57, 0.4, 0.56, 0.68, 0.35, 0.31, 0.62, 0.32, 1.01, 0.7, 0.63, 0.67, 0.64, 0.46, 0.52, 0.41, 0.68, 0.58, 0.83, 0.59, 0.55, 0.53];
const UPPER = [0.85, 0.77, 0.82, 0.86, 0.77, 0.72, 0.86, 0.94, 0.43, 0.43, 0.84, 0.72, 1.1, 0.85, 0.94, 0.7, 0.94, 0.8, 0.67, 0.72, 0.9, 0.85, 1.2, 0.86, 0.85, 0.7];

/** 줄을 바꿔도 되는 자리를 나타내는 보이지 않는 글자다. `card-breaks.ts` 와 `server/newyear/card-texts.ts` 가 글에 넣고 여기서 나누면서 없앤다. 그림에는 남지 않는다. */
export const BREAK = "\u200b";
/** 빈칸이나 조사 뒤라도 줄을 바꾸지 않는 자리를 나타내는 보이지 않는 글자다. `BREAK` 처럼 나누면서 없앤다. */
export const GLUE = "\u2060";

/** 태국 글자의 너비다. 위아래에 붙는 모음과 부호는 자리를 차지하지 않는다. 기기 글꼴(Thonburi, Noto Serif Thai)을 재어 정했다. */
function thaiWidth(char: string): number {
  if (/[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]/.test(char)) return 0;
  if (/[\u0e0c\u0e0d\u0e12\u0e13]/.test(char)) return 0.85;
  return /[\u0e30\u0e32\u0e33\u0e40-\u0e44]/.test(char) ? 0.5 : 0.63;
}

function charWidth(char: string): number {
  if (char === BREAK || char === GLUE) return 0;
  if (/\s/.test(char)) return 0.26;
  if (/[.,'"!:;-]/.test(char)) return 0.38;
  const code = char.codePointAt(0) ?? 0;
  if (code >= 97 && code <= 122) return LOWER[code - 97]!;
  if (code >= 65 && code <= 90) return UPPER[code - 65]!;
  if (code < 0x250) return 0.68;
  if (code >= 0x0e01 && code <= 0x0e5b) return thaiWidth(char);
  // 한글은 거의 한 칸을 채우고 가나와 그림 글자는 한 칸을 다 쓴다.
  return /[가-힣]/.test(char) ? 0.93 : 1;
}

/** 글자 크기를 1 로 볼 때 한 줄의 너비다. */
export function widthOf(text: string): number {
  let width = 0;
  for (const char of text) width += charWidth(char);
  return width;
}

/** 줄을 바꿔도 되는 조각이다. `spaced` 면 앞 조각과 한 칸 띈다. */
interface Unit {
  text: string;
  spaced: boolean;
  /** 구절 가운데의 표시한 자리다. 줄 길이가 비슷하면 빈칸이나 부호 뒤에서 먼저 끊는다. */
  loose?: boolean;
}

const HAS_KANA = /[\u3040-\u30ff]/;
const IS_HIRAGANA = /[\u3041-\u3096]/;
/** 닫는 부호다. 줄 첫머리에 두지 않는다. */
const CLOSES = /[、。！？」』）]/;

/** 표시한 글은 그 자리에서 나눈다. 띄어 쓰지 않는 일본어는 조사 뒤와 문장 부호 뒤에서만 끊는다. 「お茶」 처럼 앞에 붙는 말은 떼지 않는다. */
function phrasesOf(word: string): string[] {
  if (word.includes(BREAK)) return word.split(BREAK).filter(Boolean);
  if (!HAS_KANA.test(word)) return [word];
  const phrases: string[] = [];
  let phrase = "";
  for (const char of word) {
    const before = phrase.at(-1) ?? "";
    const closes = CLOSES.test(before) && !CLOSES.test(char);
    const turns = IS_HIRAGANA.test(before) && !/[おご]/.test(before) && !IS_HIRAGANA.test(char) && !/[、。！？」』）ー々\u2060]/.test(char);
    if (phrase !== "" && (closes || turns)) {
      phrases.push(phrase);
      phrase = "";
    }
    phrase += char;
  }
  return [...phrases, phrase];
}

/** 앞말에 기대는 낱말이다. 「하고 싶은 걸」, 「싶은 것부터」, 「맡을 테니」 처럼 앞 낱말과 한 줄에 둔다. */
export const LEANS_BACK = /^(?:[걸것게건수때데줄뿐채적지만][.,!?]?|(?:것|테니(?!스)|텐데).*)$/;

/** 태국어의 되풀이 부호와 끝말(\u0e19\u0e30)이다. 앞말과 빈칸을 두고 쓰지만 줄 첫머리에 오지 않는다. */
const THAI_LEANS_BACK = /^(?:[\u0e46\u0e2f]|\u0e19\u0e30$)/;

/** 「해 주시는」 처럼 그 밖의 한 글자 낱말은 뒤 낱말과 한 줄에 둔다. */
function wordsOf(paragraph: string, max: number): string[] {
  const words: string[] = [];
  for (const word of paragraph.split(/\s+/).filter(Boolean)) {
    const last = words.at(-1);
    const joined = last?.endsWith(GLUE) || LEANS_BACK.test(word) || (last !== undefined && /^[가-힣]$/.test(last) && word.length > 1);
    if (last !== undefined && (THAI_LEANS_BACK.test(word) || (joined && widthOf(`${last} ${word}`) <= max))) words[words.length - 1] = `${last} ${word}`;
    else words.push(word);
  }
  return words;
}

/** 한 줄보다 긴 조각은 글자에서 끊는다. 닫는 부호는 다음 줄 첫머리로 보내지 않고 한 글자까지 넘치게 둔다. 그보다 길게 이은 부호는 카드 밖에서 잘리므로 끊는다. */
function unitsOf(paragraph: string, max: number): Unit[] {
  return wordsOf(paragraph, max).flatMap((word) => {
    const parts: string[] = [];
    for (const phrase of phrasesOf(word)) {
      let part = "";
      for (const char of phrase) {
        if (part !== "" && widthOf(part + char) > max + (CLOSES.test(char) ? 1 : 0)) {
          parts.push(part);
          part = "";
        }
        part += char;
      }
      parts.push(part);
    }
    const marked = word.includes(BREAK);
    return parts.map((text, index) => ({ text, spaced: index === 0, loose: marked && index > 0 && !/[\u3001\u3002\uff01\uff0c\uff1a\uff1b\uff1f]$/.test(parts[index - 1] ?? "") }));
  });
}

const lineOf = (units: readonly Unit[]): string => units.map(({ text, spaced }, index) => (spaced && index > 0 ? ` ${text}` : text)).join("").replaceAll(GLUE, "");

/** 구절 가운데서 끊는 값이다. 줄 끝이 두 글자 남짓 비는 것과 같게 본다. */
const LOOSE_COST = 6;

/** 가장 적은 줄 수로 나누되 줄 길이가 고르게 되는 자리에서 끊는다. */
export function balanced(paragraph: string, max: number): string[] {
  const words = unitsOf(paragraph, max);
  // best[i] 는 i 번째 낱말부터 끝까지를 나눈 결과다.
  const best: { lines: number; cost: number; next: number }[] = [];
  best[words.length] = { lines: 0, cost: 0, next: words.length };
  for (let from = words.length - 1; from >= 0; from--) {
    for (let to = from + 1; to <= words.length; to++) {
      const width = widthOf(lineOf(words.slice(from, to)));
      if (width > max && to > from + 1) break;
      const rest = best[to]!;
      const lines = rest.lines + 1;
      const cost = rest.cost + (max - width) ** 2 + (words[to]?.loose === true ? LOOSE_COST : 0);
      const now = best[from];
      if (now === undefined || lines < now.lines || (lines === now.lines && cost < now.cost)) best[from] = { lines, cost, next: to };
    }
  }
  const lines: string[] = [];
  for (let at = 0; at < words.length; at = best[at]!.next) lines.push(lineOf(words.slice(at, best[at]!.next)));
  return lines;
}

const TEXT_SIZES = [56, 52, 48, 45, 42, 40, 38, 36] as const;
const LEADING = 1.5;

/** 글을 칸에 맞게 나누고 들어가는 것 가운데 가장 큰 글자를 고른다. 될 수 있으면 문장마다 줄을 바꾼다. 겹쳐 쓴 부호는 떼지 않는다. */
export function fitCardText(text: string, width: number, height: number): { size: number; lines: string[] } {
  const written = text.trim();
  const bySentence = written.replace(/([.!?])\s+|([。！？])(?=[^。！？!?…～」』）\s])/g, "$1$2\n");
  const flat = written.replace(/\s+/g, " ");
  let last = { size: 36, lines: [] as string[] };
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

/** 새해 인사 한 줄이다. 인사가 길면 글자를 줄여 한 줄을 지킨다. */
function helloItem(hello: string, y: number, fill: KrColorToken): CardLine {
  return { kind: "text", text: hello, x: 540, y, size: Math.min(78, Math.floor(860 / widthOf(hello))), weight: 700, fill, anchor: "middle" };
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
    line(seal[1], top + 92, Math.min(33, Math.floor(98 / widthOf(seal[1])))),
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
  ["kr-saemosi", rect(0, 330, 170, 480)],
  ["kr-yeonjjok", rect(0, 480, 170, 600)],
  ["kr-yeonjjok", rect(910, 170, 1080, 380)],
  ["kr-ssuk", rect(910, 380, 1080, 470)],
  ["kr-chija-mid", rect(910, 470, 1080, 600)],
  ["kr-yeonchija", rect(170, 120, 910, 600)],
  ["kr-chija", rect(0, 600, 80, 940)],
  ["kr-jjok", rect(0, 940, 80, 1050)],
  ["kr-yeonssuk", rect(0, 1050, 80, 1230)],
  ["kr-saemosi", rect(80, 600, 1000, 1230)],
  ["kr-yeonssuk", rect(1000, 600, 1080, 830)],
  ["kr-yeonchija", rect(1000, 830, 1080, 1110)],
  ["kr-yeonjjok", rect(1000, 1110, 1080, 1230)],
  ["kr-yeonjjok", [[0, 1230], [230, 1230], [110, 1350], [0, 1350]]],
  ["kr-chija-mid", [[230, 1230], [850, 1230], [970, 1350], [110, 1350]]],
  ["kr-yeonssuk", [[850, 1230], [1080, 1230], [1080, 1350], [970, 1350]]],
];

/** 조각이 만나는 자리다. 솔기를 한 번만 지나가게 조각과 따로 적는다. */
const SEAMS =
  "M170 120H910M0 170H170M910 170H1080M0 330H170M0 480H170M910 380H1080M910 470H1080M0 600H1080M0 940H80M0 1050H80M1000 830H1080M1000 1110H1080M0 1230H1080" +
  "M170 0V600M910 0V600M430 0V120M770 0V120M80 600V1230M1000 600V1230" +
  "M170 0L0 170M910 0L1080 170M230 1230L110 1350M850 1230L970 1350";

function jogakScene(content: CardContent): CardItem[] {
  return [
    ...PATCHES.map(([fill, points]): CardPath => ({ kind: "path", d: poly(points), fill })),
    // 홑겹 모시를 마주 댄 자리에 시접이 비치고 그 위를 감침질 땀이 지나간다.
    { kind: "path", d: SEAMS, stroke: "kr-seam-day", width: 18, alpha: 0.24 },
    { kind: "path", d: SEAMS, stroke: "kr-seam-day", width: 4 },
    { kind: "path", d: SEAMS, stroke: "kr-saemosi", width: 11, dash: [2.5, 13.5], alpha: 0.85 },
    { kind: "doll", x: 270, y: 92, size: 540 },
    helloItem(content.hello, 712, "kr-ottchil"),
    ...textItems(content.text, { cx: 540, top: 744, width: 820, height: 318 }, "kr-ottchil"),
    ...signItems(content, 948, 1078, "kr-ottchil"),
    { kind: "text", text: content.address, x: 540, y: 1302, size: 30, weight: 500, fill: "kr-ottchil", anchor: "middle" },
  ];
}

const JAGAE_TONES: readonly KrColorToken[] = ["kr-jagae", "kr-jagae-pink", "kr-jagae-teal", "kr-jagae-violet", "kr-jagae-deep"];
/** 귀갑 조각 하나의 칸이다. 옆 줄은 반 칸 내려와 맞물린다. */
const TILE = { stepX: 45, stepY: 50, halfW: 28.2, inner: 14.1, halfH: 23.5 } as const;
/** 인형 뒤에 놓는 큰 귀갑이다. `rings` 는 가운데 조각에서 바깥으로 몇 겹인지다. */
const MEDAL = { x: 540, y: 350, rings: 4 } as const;

/** 큰 귀갑의 테두리다. 아래쪽은 인형의 받침이 가려 거기서 끊는다. */
const MEDAL_EDGE = "M370 495L313 465V235L540 96L767 235V465L710 495";

function tile(cx: number, cy: number): string {
  const { halfW, inner, halfH } = TILE;
  return poly([[cx - halfW, cy], [cx - inner, cy - halfH], [cx + inner, cy - halfH], [cx + halfW, cy], [cx + inner, cy + halfH], [cx - inner, cy + halfH]]);
}

/** 옻칠 위에 박은 자개다. 인형 뒤의 큰 귀갑은 옅은 빛으로 고르게, 테두리는 다섯 빛으로 박는다. */
function jagaeTiles(): CardPath[] {
  const medal = new Map<KrColorToken, string>();
  const frame = new Map<KrColorToken, string>();
  for (let column = -12; column <= 12; column++) {
    for (let row = -8; row <= 20; row++) {
      const x = MEDAL.x + column * TILE.stepX;
      const y = MEDAL.y + (row + (column % 2 === 0 ? 0 : 0.5)) * TILE.stepY;
      const pick = Math.abs(column * 4 + row * 3 + column * row);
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
    { kind: "doll", x: 270, y: 92, size: 540 },
    helloItem(content.hello, 712, "kr-chija-mid"),
    ...textItems(content.text, { cx: 540, top: 744, width: 820, height: 318 }, "kr-mosi"),
    ...signItems(content, 948, 1082, "kr-mosi"),
    { kind: "text", text: content.address, x: 540, y: 1252, size: 30, weight: 500, fill: "kr-mosi-muted", anchor: "middle" },
  ];
}

export function cardScene(style: CardStyle, content: CardContent): readonly CardItem[] {
  return style === "jogak" ? jogakScene(content) : jagaeScene(content);
}
