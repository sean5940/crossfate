/**
 * 하루 글과 까닭 글, 규칙 글의 번역이다. 한국어 글은 엔진이 낸다.
 * 결과를 그리려 할 때 화면 언어 하나만 받는다. 첫 묶음에 들어가지 않게 바로 import 하지 않는다.
 */
import type { TaekilPurpose } from "@crossfate/engines/date-tools";

import type { AppLocale } from "@/i18n/config";
import type { TenGod } from "@/content/date-tools/codes";

type RawTexts = typeof import("@/content/date-tools/texts/en.json");

export type DateToolTexts = Omit<RawTexts, "reason"> & {
  /** 까닭은 이끄는 문장(`plain`·`sonFree`)과 목적마다의 풀이로 나눠 둔다. */
  reason: {
    plain: string;
    sonFree: string;
    text: Readonly<Record<TaekilPurpose, Readonly<Partial<Record<TenGod, string>>>>>;
  };
};

const LOADERS: Readonly<Record<Exclude<AppLocale, "ko">, () => Promise<{ default: DateToolTexts }>>> = {
  en: () => import("@/content/date-tools/texts/en.json"),
  ja: () => import("@/content/date-tools/texts/ja.json"),
  "zh-hant": () => import("@/content/date-tools/texts/zh-hant.json"),
  th: () => import("@/content/date-tools/texts/th.json"),
  vi: () => import("@/content/date-tools/texts/vi.json"),
};

/** 한국어면 null 이다. 받지 못하면 던진다. 화면은 계산하지 못한 것과 같이 다시 시도를 보인다. */
export async function loadDateToolTexts(locale: AppLocale): Promise<DateToolTexts | null> {
  return locale === "ko" ? null : (await LOADERS[locale]()).default;
}
