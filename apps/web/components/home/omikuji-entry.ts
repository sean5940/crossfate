/**
 * 첫 화면 오늘의 운세 입구의 상수와 주소 고르기다 (ADR-0055 6절). 부수 효과가 없어 서버·클라이언트가 함께 쓴다.
 *
 * TASK-0a 판: 상수는 승인된 값 그대로다. `homeOmikujiEntryHref` 는 스텁이라 늘 null 이고 TASK-1 이 몸체를 채운다.
 */
import type { AppLocale } from "@/i18n/config";

export const HOME_OMIKUJI_ENTRY_LOCALES: readonly ["ko"] = ["ko"] as const;

export const HOME_OMIKUJI_ENTRY_UX_KEYS: Readonly<{
  lead: "ux.ko_omikuji_2026_11.01.omikuji_entry_lead";
  link: "ux.ko_omikuji_2026_11.01.omikuji_entry";
}> = {
  lead: "ux.ko_omikuji_2026_11.01.omikuji_entry_lead",
  link: "ux.ko_omikuji_2026_11.01.omikuji_entry",
};

export const HOME_OMIKUJI_ENTRY_PLACEMENT = "home" as const;

export interface HomeOmikujiEntryCopy {
  lead: string;
  link: string;
}

/** `apps/web/i18n/ko/` 의 `homeOmikujiEntry.*` 와 같은 값이다(그 문구 키는 TASK-1 이 더한다). */
export const HOME_OMIKUJI_ENTRY_COPY_KO: HomeOmikujiEntryCopy = {
  lead: "생년월일 없이, 폰을 흔들어 하루 세 번 뽑는 오늘의 운세도 있어요.",
  link: "흔들어 오늘의 운세 뽑기",
};

/**
 * 입구가 가리킬 주소. 한국어면 `omikujiPath()`(`/omikuji`), 그 밖의 언어면 null 이다.
 * 스텁: 입구가 아직 없으므로 늘 null 이다.
 */
export function homeOmikujiEntryHref(locale: AppLocale): string | null {
  void locale;
  return null;
}
