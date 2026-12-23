/**
 * 첫 화면 오늘의 운세 입구의 상수와 주소 고르기다 (ADR-0055 6절). 부수 효과가 없어 서버·클라이언트가 함께 쓴다.
 */
import type { AppLocale } from "@/i18n/config";
import koEntry from "@/i18n/ko/home-omikuji-entry.json";
import { screenMessages } from "@/lib/i18n/stretch";
import { omikujiPath } from "@/server/omikuji/paths";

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

/**
 * `apps/web/i18n/ko/home-omikuji-entry.json` 의 `homeOmikujiEntry.*` 두 키다.
 * 입구는 한국어에서만 그린다. 영어 짝(`i18n/en/home-omikuji-entry.json`)은 문구 파일 키 짝 검사(TC-global-launch-004)를 맞추려고 둔다.
 * `HomeMessages` 에 칸을 더하지 않으려고 문구 파일을 따로 뒀다.
 */
export const HOME_OMIKUJI_ENTRY_COPY_KO: HomeOmikujiEntryCopy = screenMessages({
  lead: koEntry.homeOmikujiEntry.lead,
  link: koEntry.homeOmikujiEntry.link,
});

/** 입구가 가리킬 주소. 한국어면 `omikujiPath()`(`/santong`), 그 밖의 언어면 null 이다. */
export function homeOmikujiEntryHref(locale: AppLocale): string | null {
  return (HOME_OMIKUJI_ENTRY_LOCALES as readonly string[]).includes(locale) ? omikujiPath() : null;
}
