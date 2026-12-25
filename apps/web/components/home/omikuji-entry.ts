/**
 * 첫 화면 오늘의 운세 입구의 상수와 주소 고르기다 (ADR-0055 6절). 부수 효과가 없어 서버·클라이언트가 함께 쓴다.
 */
import type { AppLocale } from "@/i18n/config";
import enEntry from "@/i18n/en/home-omikuji-entry.json";
import jaEntry from "@/i18n/ja/home-omikuji-entry.json";
import koEntry from "@/i18n/ko/home-omikuji-entry.json";
import { screenMessages } from "@/lib/i18n/stretch";
import { OMIKUJI_LOCALES, isOmikujiLocale, omikujiPath, type OmikujiLocale } from "@/server/omikuji/paths";

/** 입구를 그리는 언어다. 산통 뽑기 화면을 연 언어와 늘 같다. */
export const HOME_OMIKUJI_ENTRY_LOCALES = OMIKUJI_LOCALES;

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
 * `HomeMessages` 에 칸을 더하지 않으려고 문구 파일을 따로 뒀다.
 */
export const HOME_OMIKUJI_ENTRY_COPY_KO: HomeOmikujiEntryCopy = screenMessages({
  lead: koEntry.homeOmikujiEntry.lead,
  link: koEntry.homeOmikujiEntry.link,
});

/** `SANTONG_LOCALES` 에 언어를 더하면 여기에도 그 언어 파일(`i18n/<언어>/home-omikuji-entry.json`)을 이어야 타입이 맞는다. */
const COPY: Readonly<Record<OmikujiLocale, HomeOmikujiEntryCopy>> = {
  ko: HOME_OMIKUJI_ENTRY_COPY_KO,
  en: screenMessages(enEntry.homeOmikujiEntry),
  ja: screenMessages(jaEntry.homeOmikujiEntry),
};

export function homeOmikujiEntryCopy(locale: OmikujiLocale): HomeOmikujiEntryCopy {
  return COPY[locale];
}

/** 입구가 가리킬 주소. 산통 뽑기 화면이 없는 언어면 null 이다. */
export function homeOmikujiEntryHref(locale: AppLocale): string | null {
  return isOmikujiLocale(locale) ? omikujiPath(locale) : null;
}
