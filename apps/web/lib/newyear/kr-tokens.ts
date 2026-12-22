/** 한국 판 색 토큰과 밝은 판·어두운 판의 역할 표다(ADR-0077 6절). 순수 모듈이고 아직 색 값이 없다. */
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

/** 값은 DESIGN.md 「한국 판」 색 역할에서 옮긴다. 이 파일 밖에서는 색 값을 글자로 적지 않는다. */
export const KR_COLORS: Readonly<Record<KrColorToken, string>> = {
  "kr-ottchil": "",
  "kr-ottchil-raised": "",
  "kr-mosi": "",
  "kr-ink-muted": "",
  "kr-mosi-muted": "",
  "kr-seam": "",
  "kr-skeleton": "",
  "kr-hongwha": "",
  "kr-jjok": "",
  "kr-chija": "",
  "kr-ssuk": "",
  "kr-somok": "",
  "kr-jagae": "",
  "kr-jagae-deep": "",
  "kr-changho": "",
  "kr-saemosi": "",
  "kr-seam-day": "",
  "kr-yeonjjok": "",
  "kr-yeonchija": "",
  "kr-yeonssuk": "",
  "kr-jjok-night": "",
  "kr-ssuk-night": "",
  "kr-seam-night": "",
  "kr-jagae-teal": "",
  "kr-jagae-pink": "",
  "kr-jagae-violet": "",
  "kr-chija-mid": "",
};

/** 신년 레이아웃과 첫 화면 입구 줄의 `style` 에 넣는 CSS 변수다. */
export function krCssVariables(): Record<`--${KrColorToken}`, string> {
  return Object.fromEntries(Object.entries(KR_COLORS).map(([token, value]) => [`--${token}`, value])) as Record<
    `--${KrColorToken}`,
    string
  >;
}

/** 밝은 판과 어두운 판이다. */
export type KrTheme = "day" | "night";

export type KrRoleVar =
  | "--kr-bg"
  | "--kr-piece-1"
  | "--kr-piece-2"
  | "--kr-piece-3"
  | "--kr-piece-hero"
  | "--kr-seam-line"
  | "--kr-text"
  | "--kr-text-muted"
  | "--kr-surface-head"
  | "--kr-surface-ddi"
  | "--kr-surface-book"
  | "--kr-nav-bg"
  | "--kr-nav-active";

type KrRoleTable = Readonly<Record<KrRoleVar, KrColorToken | "transparent">>;

const EMPTY_ROLES: KrRoleTable = {
  "--kr-bg": "transparent",
  "--kr-piece-1": "transparent",
  "--kr-piece-2": "transparent",
  "--kr-piece-3": "transparent",
  "--kr-piece-hero": "transparent",
  "--kr-seam-line": "transparent",
  "--kr-text": "transparent",
  "--kr-text-muted": "transparent",
  "--kr-surface-head": "transparent",
  "--kr-surface-ddi": "transparent",
  "--kr-surface-book": "transparent",
  "--kr-nav-bg": "transparent",
  "--kr-nav-active": "transparent",
};

/** 값은 색이 아니라 토큰 이름이다. 두 판의 키가 같다. */
export const KR_THEMES: Readonly<Record<KrTheme, KrRoleTable>> = { day: EMPTY_ROLES, night: EMPTY_ROLES };

/** 밝은 판을 기본으로 두고 어두운 판을 `prefers-color-scheme: dark` 로 덮는 CSS 다. 아직 빈 글이다. */
export function krThemeCss(scope: string): string {
  void scope;
  return "";
}
