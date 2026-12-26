/**
 * 직접 쓰는 소원의 순수 모듈이다. 쓴 글은 이 브라우저와 저장한 그림에만 남는다.
 * 서버와 주소에는 말로는 못 할 소원의 번호(`SECRET_WISH`)만 나간다. 여기서 만든 글을 요청이나 주소에 싣지 않는다.
 */

/** 쓸 수 있는 글자 수다. 눈에 보이는 글자로 센다. 한 글자가 좁은 영어와 태국어는 두 배다. */
export function ownWishLimit(locale: string): number {
  return locale === "en" || locale === "th" ? 60 : 30;
}

/** 적는 칸이 받는 가장 긴 글이다. 이모지 하나가 열 단위를 넘기도 해서 넉넉히 둔다. */
export const OWN_WISH_UNITS = 1000;

/** 눈에 보이는 글자로 나눈다. 여러 부호로 된 이모지도 하나다. */
export function visibleLetters(text: string): string[] {
  if (typeof Intl.Segmenter !== "function") return [...text];
  return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text), ({ segment }) => segment);
}

/** 글의 방향을 뒤집는 부호다. 옆 글까지 거꾸로 보이게 해서 뺀다. */
const TURNERS = /[\u202a-\u202e\u2066-\u2069]/g;
/** 자리만 차지하고 보이지 않는 글자다. 이것뿐이면 빈 글이다. */
const UNSEEN = /[\p{Cf}\u115f\u1160\u2800\u3164\uffa0]/gu;

/** 줄바꿈을 빈칸으로 바꾸고 앞뒤 빈칸을 뗀다. 보이는 글자가 없으면 빈 글이다. */
export function tidyOwnWish(raw: string): string {
  const text = raw.normalize("NFC").replace(TURNERS, "").replace(/[\s\p{Cc}]+/gu, " ").trim();
  return text.replace(UNSEEN, "").trim() === "" ? "" : text;
}

/** 브라우저 저장소에서 읽은 값이 직접 쓴 글인지 본다. */
export function isOwnWish(value: unknown): value is string {
  return typeof value === "string" && value.length <= OWN_WISH_UNITS * 2 && value !== "" && tidyOwnWish(value) === value;
}
