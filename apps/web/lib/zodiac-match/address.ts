/** 띠 궁합의 주소다. 짝 주소에 실리는 것은 띠 번호 둘뿐이다. 쥐가 1, 돼지가 12이고 `a` 가 나, `b` 가 상대다. */
import { publicPath } from "@/i18n/public-path";
import type { ZodiacMatchLocale } from "@/i18n/zodiac-match-locales";
import { ddiSlugOf, type DdiSlug } from "@/server/newyear/constants";

import { ZODIAC_MATCH_PATH, zodiacSignPath } from "./paths";

/** 띠 번호 둘이다. 0 이 쥐다. */
export interface ZodiacPair {
  a: number;
  b: number;
}

/** 허브에 처음 보이는 짝은 뱀과 원숭이다. 이름이 셋 겹쳐 답이 왜 갈리는지 바로 보인다. */
export const FIRST_PAIR: ZodiacPair = { a: 5, b: 8 };

export function zodiacMatchHref(locale: ZodiacMatchLocale): string {
  return publicPath(locale, ZODIAC_MATCH_PATH);
}

export function zodiacSignHref(locale: ZodiacMatchLocale, slug: DdiSlug): string {
  return publicPath(locale, zodiacSignPath(slug));
}

/** `a` 띠의 쪽에서 `b` 띠를 말하는 자리다. */
export function zodiacEyeHref(locale: ZodiacMatchLocale, a: number, b: number): string {
  return `${zodiacSignHref(locale, ddiSlugOf(a))}#${ddiSlugOf(b)}`;
}

/** 주소에 싣는 값이다. */
export const pairParams = ({ a, b }: ZodiacPair): Readonly<Record<string, string>> => ({ a: String(a + 1), b: String(b + 1) });

export const pairQuery = (pair: ZodiacPair): string => `?${new URLSearchParams(pairParams(pair))}`;

export function zodiacPairHref(locale: ZodiacMatchLocale, pair: ZodiacPair): string {
  return `${zodiacMatchHref(locale)}${pairQuery(pair)}`;
}

type Param = string | string[] | undefined;

const branchOf = (value: Param): number | null => (typeof value === "string" && /^(?:[1-9]|1[0-2])$/.test(value) ? Number(value) - 1 : null);

/** 둘 다 1부터 12까지의 정수일 때만 짝이다. 아니면 null 이고 보통 허브를 연다. */
export function readPair({ a, b }: Readonly<Record<string, Param>>): ZodiacPair | null {
  const [mine, yours] = [branchOf(a), branchOf(b)];
  return mine === null || yours === null ? null : { a: mine, b: yours };
}
