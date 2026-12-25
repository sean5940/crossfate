/** 한국 판의 밝은 판·어두운 판 역할 표다(ADR-0077 6절). 색 값의 정본은 `lib/design/kr-tokens.ts` 다. 순수 모듈이다. */
import { KR_TOKENS, type KrColorToken as SiteColorToken } from "@/lib/design/kr-tokens";

export type KrColorToken = SiteColorToken;

/** 공유 이미지와 신년 화면이 쓰는 색 표다. 두 판의 값이 같아 밝은 판을 그대로 내보낸다. */
export const KR_COLORS: Readonly<Record<KrColorToken, string>> = KR_TOKENS.light;

/** 신년 레이아웃의 `style` 에 넣는 CSS 변수다. */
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
  | "--kr-piece-4"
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
 * `piece-1` 은 읽기 조각이고 `piece-2`·`piece-3` 은 물러나는 조각이다. `piece-4` 는 채운 단추를 올리는 조각이다.
 * 어두운 판의 `piece-2`·`piece-3` 위에서는 채운 단추와 바탕의 대비가 3 에 못 미친다(2.87·2.76).
 * 어두운 판의 머리 그림 바탕은 뒤에 깔린 `JagaeHero` 가 비치도록 비운다.
 */
export const KR_THEMES: Readonly<Record<KrTheme, KrRoleTable>> = {
  day: {
    "--kr-bg": "kr-changho",
    "--kr-piece-1": "kr-saemosi",
    "--kr-piece-2": "kr-yeonjjok",
    "--kr-piece-3": "kr-yeonssuk",
    "--kr-piece-4": "kr-yeonchija",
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
    "--kr-piece-4": "kr-ottchil-raised",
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
