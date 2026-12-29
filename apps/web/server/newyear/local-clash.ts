/**
 * 대만의 범태세(\u72af\u592a\u6b72)와 태국의 삐총(ปีชง)이다. 해마다 그해와 부딪친다고 보는 네 띠를 세고 한국의 삼재와는 다르다.
 * 명단은 만드는 곳마다 조금 달라 네 띠 말고도 넣는 곳이 있는 띠를 `others` 에 둔다.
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

type ClashText = Omit<(typeof clashByLocale)["zh-hant"], "signs" | "others">;

export interface LocalClash extends ClashText {
  /** 자료에 적힌 차례다. */
  signs: readonly ClashSign[];
  /** 흔한 명단에는 없지만 넣는 곳도 있는 띠다. `name` 은 제목에 혼자 서는 말이다. */
  others: readonly ClashSign[];
}

const listOf = (signs: Readonly<Record<string, Omit<ClashSign, "slug">>>): readonly ClashSign[] => Object.entries(signs).map(([slug, sign]) => ({ slug: slug as DdiSlug, ...sign }));

/** 자료의 글이 맞는 해다. */
export const LOCAL_CLASH_YEAR: number = clashByLocale.year;

/** 이런 셈이 없는 언어는 null 이다. */
export function localClash(locale: NewyearLocale): LocalClash | null {
  if (locale !== "zh-hant" && locale !== "th") return null;
  const { signs, others, ...text } = clashByLocale[locale];
  return { ...text, signs: listOf(signs), others: listOf(others) };
}

/** 그 띠가 어느 명단에 드는지다. 어디에도 없으면 null 이다. `usual` 은 흔한 명단(번체는 언론의 명단)에 드는지다. */
export function clashOf(clash: LocalClash, slug: DdiSlug): (ClashSign & { usual: boolean }) | null {
  const of = (list: readonly ClashSign[]) => list.find((sign) => sign.slug === slug);
  const sign = of(clash.signs);
  if (sign !== undefined) return { ...sign, usual: true };
  const other = of(clash.others);
  return other === undefined ? null : { ...other, usual: false };
}
