/**
 * 생일로 받는 한국 이름(`/korean-name`)을 가진 언어다. 주소, 사이트맵, 언어 이동, 입구 링크가 모두 이 목록을 읽는다.
 *
 * 언어를 더하는 차례
 * 1. `content/korean-name/copy/<언어>.json`(화면 문구)과 `names/<언어>.json`(이름과 한자의 뜻)을 쓴다. 짓는 법 쪽도 열면 `how/<언어>.json` 도 쓴다.
 * 2. 아래 목록과 `content/korean-name/index.ts`, `lib/korean-name/load.ts` 의 표에 한 줄씩 더한다. 빠진 줄은 타입 오류로 드러난다.
 * 3. `names:samples <언어>` 로 첫 화면의 보기 카드를, `share:previews` 로 이름마다의 공유 그림을 그린다. 공유 그림 글꼴에 글자가 모자라면 `share-cards.ts` 에서 기본 그림을 쓰게 둔다.
 *
 * Worker 진입점이 부르므로 다른 모듈을 가져오지 않는다.
 */
export const KOREAN_NAME_LOCALES = ["ko", "en", "ja", "zh-hant", "th"] as const;

/** 색인하고 입구를 두는 언어다. 한국어 쪽은 외국인 친구에게 지어 주는 도구라 찾는 사람만 연다. */
export const KOREAN_NAME_INDEXED_LOCALES = ["en", "ja", "zh-hant", "th"] as const;

export type KoreanNameLocale = (typeof KOREAN_NAME_LOCALES)[number];
export type KoreanNameIndexedLocale = (typeof KOREAN_NAME_INDEXED_LOCALES)[number];

/** 카드와 보내는 링크의 언어다. 한국어 화면은 외국인 친구에게 보내는 자리라 카드를 영어로 만든다. */
export function nameCardLocale(locale: KoreanNameLocale): KoreanNameIndexedLocale {
  return locale === "ko" ? "en" : locale;
}

export function isKoreanNameLocale(locale: string): locale is KoreanNameLocale {
  return (KOREAN_NAME_LOCALES as readonly string[]).includes(locale);
}

export function isKoreanNameIndexedLocale(locale: string): locale is KoreanNameIndexedLocale {
  return (KOREAN_NAME_INDEXED_LOCALES as readonly string[]).includes(locale);
}
