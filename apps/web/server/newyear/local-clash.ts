/**
 * 대만의 범태세(\u72af\u592a\u6b72)와 태국의 삐총(ปีชง)이다. 해마다 그해와 부딪친다고 보는 네 띠를 세고 한국의 삼재와는 다르다.
 * 글은 자료의 `year` 한 해에만 맞는다. 보려는 해가 바뀌면 네 띠와 글을 다시 적는다.
 */
import clashByLocale from "@/i18n/newyear-local-clash.json";
import type { NewyearLocale } from "@/i18n/newyear-locales";

import type { DdiSlug } from "./constants";

export interface ClashSign {
  slug: DdiSlug;
  name: string;
  text: string;
}

type ClashText = Omit<(typeof clashByLocale)["zh-hant"], "signs">;

export interface LocalClash extends ClashText {
  /** 자료에 적힌 차례다. */
  signs: readonly ClashSign[];
}

/** 자료의 글이 맞는 해다. */
export const LOCAL_CLASH_YEAR: number = clashByLocale.year;

/** 이런 셈이 없는 언어는 null 이다. */
export function localClash(locale: NewyearLocale): LocalClash | null {
  if (locale !== "zh-hant" && locale !== "th") return null;
  const { signs, ...text } = clashByLocale[locale];
  return { ...text, signs: Object.entries(signs).map(([slug, sign]) => ({ slug: slug as DdiSlug, ...sign })) };
}
