/**
 * 앱 전체가 쓰는 한국 판 색 정본이다(ADR-0078 6절). 순수 모듈이다.
 * 값은 DESIGN.md 「한국 판」 색 역할에서 옮긴다. 이 파일 밖에서는 색 값을 글자로 적지 않는다.
 */
export type KrColorToken =
  | "kr-ottchil"
  | "kr-ottchil-raised"
  | "kr-mosi"
  | "kr-ink-muted"
  | "kr-mosi-muted"
  | "kr-seam"
  | "kr-skeleton"
  | "kr-hongwha"
  | "kr-jjok"
  | "kr-chija"
  | "kr-ssuk"
  | "kr-somok"
  | "kr-jagae"
  | "kr-jagae-deep"
  | "kr-changho"
  | "kr-saemosi"
  | "kr-seam-day"
  | "kr-yeonjjok"
  | "kr-yeonchija"
  | "kr-yeonssuk"
  | "kr-jjok-night"
  | "kr-ssuk-night"
  | "kr-seam-night"
  | "kr-jagae-teal"
  | "kr-jagae-pink"
  | "kr-jagae-violet"
  | "kr-chija-mid";

export type KrTheme = "light" | "dark";

const COLORS: Readonly<Record<KrColorToken, string>> = {
  "kr-ottchil": "#1c1714",
  "kr-ottchil-raised": "#2a221d",
  "kr-mosi": "#efe6d8",
  "kr-ink-muted": "#4f4640",
  "kr-mosi-muted": "#c9bdab",
  "kr-seam": "#cdbfa9",
  "kr-skeleton": "#e2d7c5",
  "kr-hongwha": "#b8546a",
  "kr-jjok": "#34506f",
  "kr-chija": "#d8b25a",
  "kr-ssuk": "#55633a",
  "kr-somok": "#9b2f3f",
  "kr-jagae": "#cfe0dc",
  "kr-jagae-deep": "#9fc4c0",
  "kr-changho": "#e7e2d3",
  "kr-saemosi": "#fcfbf6",
  "kr-seam-day": "#9c8f78",
  "kr-yeonjjok": "#c9d6e0",
  "kr-yeonchija": "#f0dfae",
  "kr-yeonssuk": "#d3dbbf",
  "kr-jjok-night": "#26303d",
  "kr-ssuk-night": "#2e3424",
  "kr-seam-night": "#120e0c",
  "kr-jagae-teal": "#a8dcd3",
  "kr-jagae-pink": "#ecc6d3",
  "kr-jagae-violet": "#c9c2ea",
  "kr-chija-mid": "#e5c77e",
};

/** 색 이름이 물감 하나를 가리켜 두 판의 값이 같다. 판마다 달라지는 것은 어느 색을 어디에 쓰느냐다(`lib/newyear/kr-tokens.ts` 의 `KR_THEMES`). */
export const KR_TOKENS: Readonly<Record<KrTheme, Readonly<Record<KrColorToken, string>>>> = {
  light: COLORS,
  dark: COLORS,
};

export const KR_RADIUS = { patch: 0, button: 4 } as const;

export const KR_FONT = { heading: "Hahmlet", body: "Gothic A1" } as const;

interface ContrastPair {
  fg: KrColorToken;
  bg: KrColorToken;
  min: 4.5 | 3;
  role: "text" | "border" | "focus" | "error";
}

function pairs(role: ContrastPair["role"], fg: KrColorToken, bgs: readonly KrColorToken[]): ContrastPair[] {
  return bgs.map((bg) => ({ fg, bg, min: role === "text" ? 4.5 : 3, role }));
}

/** 글자나 테두리가 얹히는 바탕이다. */
const LIGHT_SHEETS = ["kr-changho", "kr-saemosi", "kr-yeonjjok", "kr-yeonchija", "kr-yeonssuk", "kr-chija"] as const;
const DARK_SHEETS = ["kr-ottchil", "kr-ottchil-raised", "kr-jjok-night", "kr-ssuk-night"] as const;

/** 두 판이 실제로 겹쳐 쓰는 색 짝과 지켜야 할 대비 하한이다(WCAG 2.2). */
export const CONTRAST_PAIRS: Readonly<Record<KrTheme, ReadonlyArray<ContrastPair>>> = {
  light: [
    ...pairs("text", "kr-ottchil", LIGHT_SHEETS),
    ...pairs("border", "kr-ottchil", LIGHT_SHEETS),
    ...pairs("focus", "kr-ottchil", LIGHT_SHEETS),
    ...pairs("error", "kr-somok", ["kr-changho", "kr-saemosi"]),
  ],
  dark: [
    ...pairs("text", "kr-mosi", DARK_SHEETS),
    ...pairs("text", "kr-mosi-muted", DARK_SHEETS),
    ...pairs("border", "kr-mosi", DARK_SHEETS),
    ...pairs("focus", "kr-jagae", DARK_SHEETS),
    ...pairs("error", "kr-hongwha", ["kr-ottchil", "kr-ottchil-raised"]),
  ],
};

/** WCAG 상대 휘도다. `#rrggbb` 만 받는다. */
function luminance(hex: string): number {
  const value = Number.parseInt(hex.slice(1), 16);
  const linear = (shift: number): number => {
    const channel = ((value >> shift) & 0xff) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(16) + 0.7152 * linear(8) + 0.0722 * linear(0);
}

/** 두 색의 명도 대비다(1~21). 차례를 바꿔도 같다. */
export function contrastRatio(fgHex: string, bgHex: string): number {
  const fg = luminance(fgHex);
  const bg = luminance(bgHex);
  return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
}

/** 루트 레이아웃이 `:root` 에 낼 CSS 변수 한 줄이다. */
export function krCssVariables(theme: KrTheme): string {
  return Object.entries(KR_TOKENS[theme])
    .map(([token, hex]) => `--${token}:${hex};`)
    .join("");
}
