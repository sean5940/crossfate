/** 앱 전체가 쓰는 한국 판 색 정본의 자리다(ADR-0078 6절). 색 값과 대비 쌍은 아직 비어 있다. 순수 모듈이다. */

/** 신년 화면의 토큰(`lib/newyear/kr-tokens.ts`)과 이름이 같다. 신년 모듈은 이 파일을 다시 내보내게 바뀐다. */
const TOKEN_NAMES = [
  "kr-ottchil",
  "kr-ottchil-raised",
  "kr-mosi",
  "kr-ink-muted",
  "kr-mosi-muted",
  "kr-seam",
  "kr-skeleton",
  "kr-hongwha",
  "kr-jjok",
  "kr-chija",
  "kr-ssuk",
  "kr-somok",
  "kr-jagae",
  "kr-jagae-deep",
  "kr-changho",
  "kr-saemosi",
  "kr-seam-day",
  "kr-yeonjjok",
  "kr-yeonchija",
  "kr-yeonssuk",
  "kr-jjok-night",
  "kr-ssuk-night",
  "kr-seam-night",
  "kr-jagae-teal",
  "kr-jagae-pink",
  "kr-jagae-violet",
  "kr-chija-mid",
] as const;

export type KrColorToken = (typeof TOKEN_NAMES)[number];

export type KrTheme = "light" | "dark";

const emptyColors = (): Readonly<Record<KrColorToken, string>> =>
  Object.fromEntries(TOKEN_NAMES.map((name) => [name, ""])) as Record<KrColorToken, string>;

export const KR_TOKENS: Readonly<Record<KrTheme, Readonly<Record<KrColorToken, string>>>> = {
  light: emptyColors(),
  dark: emptyColors(),
};

export const KR_RADIUS = { patch: 0, button: 4 } as const;

export const KR_FONT = { heading: "Hahmlet", body: "Gothic A1" } as const;

export const CONTRAST_PAIRS: Readonly<
  Record<
    KrTheme,
    ReadonlyArray<{ fg: KrColorToken; bg: KrColorToken; min: 4.5 | 3; role: "text" | "border" | "focus" | "error" }>
  >
> = { light: [], dark: [] };

/** 두 색의 명도 대비다. 아직 계산하지 않고 0 을 낸다. */
export function contrastRatio(fgHex: string, bgHex: string): number {
  void [fgHex, bgHex];
  return 0;
}

/** 루트 레이아웃이 낼 CSS 변수 한 줄이다. 아직 빈 문자열이다. */
export function krCssVariables(theme: KrTheme): string {
  void theme;
  return "";
}
