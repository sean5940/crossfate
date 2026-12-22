/** 한국 판 색 토큰과 밝은 판·어두운 판의 역할 표다(ADR-0077 6절). 순수 모듈이다. */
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

/**
 * 값은 색이 아니라 토큰 이름이다. 두 판의 키가 같다.
 *
 * `piece-1` 은 읽기 조각이고 `piece-2`·`piece-3` 은 물러나는 조각이다. 어두운 판의 머리 그림 바탕은
 * 뒤에 깔린 `JagaeHero` 가 비치도록 비운다.
 */
export const KR_THEMES: Readonly<Record<KrTheme, KrRoleTable>> = {
  day: {
    "--kr-bg": "kr-changho",
    "--kr-piece-1": "kr-saemosi",
    "--kr-piece-2": "kr-yeonjjok",
    "--kr-piece-3": "kr-yeonssuk",
    "--kr-piece-hero": "kr-chija",
    "--kr-seam-line": "kr-seam-day",
    "--kr-text": "kr-ottchil",
    "--kr-text-muted": "kr-ink-muted",
    "--kr-surface-head": "kr-chija",
    "--kr-surface-ddi": "kr-yeonchija",
    "--kr-surface-book": "kr-saemosi",
    "--kr-nav-bg": "kr-changho",
    "--kr-nav-active": "kr-yeonjjok",
  },
  night: {
    "--kr-bg": "kr-ottchil",
    "--kr-piece-1": "kr-ottchil-raised",
    "--kr-piece-2": "kr-jjok-night",
    "--kr-piece-3": "kr-ssuk-night",
    "--kr-piece-hero": "kr-ottchil",
    "--kr-seam-line": "kr-seam-night",
    "--kr-text": "kr-mosi",
    "--kr-text-muted": "kr-mosi-muted",
    "--kr-surface-head": "transparent",
    "--kr-surface-ddi": "kr-mosi-muted",
    "--kr-surface-book": "kr-mosi-muted",
    "--kr-nav-bg": "kr-ottchil-raised",
    "--kr-nav-active": "kr-jagae",
  },
};

function roleRule(scope: string, roles: KrRoleTable): string {
  const lines = Object.entries(roles).map(
    ([role, token]) => `${role}:${token === "transparent" ? token : `var(--${token})`}`,
  );
  return `${scope}{${lines.join(";")}}`;
}

/** 밝은 판을 기본으로 두고 어두운 판을 `prefers-color-scheme: dark` 로 덮는 CSS 다. */
export function krThemeCss(scope: string): string {
  return `${roleRule(scope, KR_THEMES.day)}@media (prefers-color-scheme: dark){${roleRule(scope, KR_THEMES.night)}}`;
}
