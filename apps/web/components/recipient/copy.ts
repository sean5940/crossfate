/**
 * 공유 링크를 받은 사람의 화면 글이다. 만든 사람에게만 보이는 「보내기」 와 「다른 사람과도 보기」 글도 여기 둔다.
 *
 * `ui.json` 은 브라우저로도 가고 아홉 파일을 함께 고쳐야 해서 따로 뒀다. 서버 컴포넌트만 읽고 브라우저 부품에는 글을 넘긴다.
 */
import { honor, type Locale } from "@crossfate/narrate";

import { fmt } from "@/i18n/format";
import dictionary from "@/i18n/recipient.json";

export type RecipientCopy = (typeof dictionary)["ko"];

/** 언어를 더하고 글을 빠뜨리면 여기서 타입 오류가 난다. */
const COPY: Readonly<Record<Locale, RecipientCopy>> = dictionary;

export function recipientCopy(locale: Locale): RecipientCopy {
  return COPY[locale];
}

/** 받은 사람이 보는 결과의 제목이다. 닉네임이 없으면 「나의」 가 없는 `neutral` 을 쓴다. */
export function recipientTitle(locale: Locale, nickname: string | undefined, neutral: string): string {
  return nickname ? recipientCopy(locale).titleWithName.replace("{nickname}", () => nickname) : neutral;
}

/** 「지민님의 유형」 이다. 닉네임이 없으면 「이 사람의 유형」 이다. */
export function typeOfLabel(locale: Locale, nickname: string | undefined): string {
  const copy = recipientCopy(locale);
  return nickname ? fmt(copy.typeOfNamed, { name: honor(nickname, locale) }) : copy.typeOfUnnamed;
}

/** 「지민님과 내 궁합 보기」 다. 결과 위쪽과 끝의 주 단추가 같은 글을 쓴다. */
export function matchWithLabel(locale: Locale, nickname: string | undefined): string {
  const copy = recipientCopy(locale);
  return nickname ? fmt(copy.matchNamed, { name: honor(nickname, locale) }) : copy.matchUnnamed;
}

/**
 * 끝 주 단추 아래 안내 줄이다. 만든 사람용 안내의 첫 조각(「링크를 보내면 …」)만 받은 사람 글로 바꾼다.
 * 파는 판에서 뒤에 붙는 가격 조각은 그대로 남긴다.
 */
export function recipientMatchNote(locale: Locale, makerNote: string): string {
  return [recipientCopy(locale).matchNote, ...makerNote.split(" · ").slice(1)].join(" · ");
}
