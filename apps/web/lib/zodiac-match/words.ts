/** 두 띠를 말하는 짧은 글을 조립한다. 서버와 브라우저가 같은 글을 내야 해 순수 모듈로 둔다. */
import { gapOf, sideOf, threadOf, tiesOf } from "@crossfate/engines/zodiac-match";

import type { ZodiacUi, ZodiacWordKey } from "@/content/zodiac-match/types";
import { fmt } from "@/i18n/format";
import type { ZodiacMatchLocale } from "@/i18n/zodiac-match-locales";
import { wordGap } from "@/lib/i18n/word-gap";
import { ddiSlugOf } from "@/server/newyear/constants";

/** 화면에 부르는 이름이다. `full` 은 「뱀띠」, `tile` 은 고르는 칸의 「뱀」 이다. */
export interface SignNames {
  full: readonly string[];
  tile: readonly string[];
}

/** 이름마다 화면에서 부르는 말이다. */
export type TieWords = Readonly<Record<ZodiacWordKey, string>>;

/** 까닭 글의 열쇠다. 번호가 작은 띠가 앞에 온다. */
export const lineKey = (a: number, b: number): string => `${ddiSlugOf(Math.min(a, b))}-${ddiSlugOf(Math.max(a, b))}`;

export function pairVars({ full }: SignNames, a: number, b: number): { a: string; b: string } {
  return { a: full[a] ?? "", b: full[b] ?? "" };
}

/** 문장을 한 문단으로 잇는다. 일본어와 번체는 문장 사이를 띄지 않는다. */
export const joinText = (locale: string, sentences: readonly string[]): string => sentences.join(locale === "ja" ? "" : wordGap(locale));

/** 실의 모양을 읽어 주는 글이다. */
export function sceneLabel(locale: ZodiacMatchLocale, scene: ZodiacUi["scene"], names: SignNames, a: number, b: number): string {
  const { base, marks } = threadOf(a, b);
  return fmt(joinText(locale, [scene[base], ...marks.map((mark) => scene[mark])]), pairVars(names, a, b));
}

/**
 * 좁은 자리에 적는 이름이다. 첫 이름 하나만 적고 좋은 이름이나 이웃에 나쁜 이름이 겹치면 둘을 적는다.
 * 이름이 없으면 `none` 하나다.
 */
export function mainTies(a: number, b: number): readonly ZodiacWordKey[] {
  const ties = tiesOf(a, b);
  const [first] = ties;
  if (first === undefined) return ["none"];
  const rough = ties.find((tie) => sideOf(tie) === "bad");
  return sideOf(first) === "bad" || rough === undefined ? [first] : [first, rough];
}

/** 「짝·고침」 */
export const tieText = (words: TieWords, ties: readonly ZodiacWordKey[]): string => ties.map((tie) => words[tie]).join("·");

/** 「3살 아래거나 9살 위」. 같은 띠면 `same` 을 쓴다. */
export function gapShortText(texts: { gap: string; same: string }, a: number, b: number): string {
  const younger = gapOf(a, b);
  return younger === 0 ? texts.same : fmt(texts.gap, { younger, older: 12 - younger });
}

/** 「원숭이띠는 뱀띠보다 3살 아래거나 9살 위예요」. 같은 띠면 `same` 을 쓴다. */
export function gapText(texts: { gap: string; same: string }, names: SignNames, a: number, b: number): string {
  const younger = gapOf(a, b);
  return younger === 0 ? texts.same : fmt(texts.gap, { ...pairVars(names, a, b), younger, older: 12 - younger });
}
