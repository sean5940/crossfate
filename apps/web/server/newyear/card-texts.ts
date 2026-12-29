/** 연하장에 적을 띠의 인사말이다. 줄을 바꿔도 되는 자리와 바꾸지 않는 자리를 보이지 않는 글자로 표시해 넘긴다. */
import japaneseBreaks from "@/content/newyear/card-breaks/ja.json";
import kept from "@/content/newyear/card-breaks/kept.json";
import thaiBreaks from "@/content/newyear/card-breaks/th.json";
import chineseBreaks from "@/content/newyear/card-breaks/zh-hant.json";
import cardGreetingsByLocale from "@/content/newyear/card-greetings.json";
import type { NewyearCardLocale } from "@/i18n/newyear-card-locales";
import { withoutBreaks } from "@/lib/newyear/card-breaks";
import { BREAK, GLUE } from "@/lib/newyear/card-scene";

import type { DdiSlug } from "./constants";
import type { DdiStory } from "./ddi-story";

type Greetings = DdiStory["greetings"];
type SomeGreetings = Partial<Record<NewyearCardLocale, Partial<Record<DdiSlug, Partial<Greetings>>>>>;

/** 카드 머리의 새해 인사와 말이 겹치지 않게 고쳐 쓴 글이다. 없는 띠는 띠 쪽의 인사말을 그대로 쓴다. */
const rewritten: SomeGreetings = cardGreetingsByLocale;

/**
 * 구절 사이에 `|` 를 적은 인사말이다. 카드는 그 자리에서만 줄을 바꾼다. 낱말 사이를 띄지 않는 언어는 기기마다 다른 낱말 사전을 쓰지 않아 서버와 브라우저의 첫 카드가 같다.
 * 일본어는 히라가나가 한 줄보다 길게 이어져 낱말 가운데가 잘리는 글에만 적는다.
 */
const marked: SomeGreetings = { ja: japaneseBreaks, "zh-hant": chineseBreaks, th: thaiBreaks };

/** 줄이 갈리면 우습거나 다르게 읽히는 말이다. 「누구인지 아는 / 개처럼 저희 발소리를」 같은 줄을 막는다. */
function keepWhole(locale: NewyearCardLocale, text: string): string {
  const plain = withoutBreaks(text);
  return kept[locale]
    .filter((phrase) => plain.includes(phrase))
    .reduce((now, phrase) => {
      const letters = [...phrase];
      const pattern = letters.map((letter) => letter.replace(/[.*+?^${}()|[\]\\]/, "\\$&")).join(`[${BREAK}${GLUE}]*`);
      return now.replace(new RegExp(pattern, "g"), letters.join(GLUE));
    }, text);
}

export function cardTextsOf(locale: NewyearCardLocale, slug: DdiSlug, story: DdiStory): Greetings {
  const texts: Greetings = { ...story.greetings, ...rewritten[locale]?.[slug], ...marked[locale]?.[slug] };
  const markOf = (text: string) => keepWhole(locale, text.replaceAll("|", BREAK));
  return { parent: markOf(texts.parent), friend: markOf(texts.friend), child: markOf(texts.child) };
}
