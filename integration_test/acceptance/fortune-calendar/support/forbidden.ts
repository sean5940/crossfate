/**
 * 사지 않은 기간의 상세 본문이 응답에 새는지 찾는 금지 목록 도우미다 (테스트 계획 1절 본문 금지 목록).
 *
 * - `buildPeriodForbidden(label, parts)`: 상품이나 경우 하나의 금지 목록을 만든다.
 *     prose  상세 풀이처럼 문장으로 이어진 본문이다. 마침표·느낌표·물음표 뒤 공백으로 나눠 10자 이상인 조각만 남긴다.
 *     exact  나누지 않고 그대로 넣는 문자열이다. 데이트 코스 문장, 로또 다섯 줄, 다섯 줄의 JSON 배열 꼴(`[3,11,19,24,32,41]`)이 든다.
 *     free   같은 응답에 무료로 보이는 문장이다. 한 줄 운세·올해 운세·그해 궁합 문장·그해 한 줄이 든다.
 *   조각이 free 문장의 부분 문자열이면 그 조각을 뺀다. 무료로 보이는 글을 유료 누출로 세는 거짓 실패를 막으려는 것이다.
 *   빼고 남은 조각이 하나도 없으면 던진다. 금지 목록이 비어 아무것도 못 잡는 거짓 통과를 막으려는 것이다.
 * - `leakedIn(forbidden, haystack)`: `haystack` 에서 찾아낸 금지 조각이다. 새는 것이 없으면 빈 배열이다.
 *   응답 원문과 HTML 에서 뽑은 텍스트 둘을 모두 뒤지고, 조각 원문과 JSON 이스케이프 꼴을 모두 찾는다.
 *   HTML 은 `"`·`&`·`'` 를 엔티티로 바꾸고 JSON 은 `"` 앞에 역슬래시를 붙여서다.
 *   시험은 `expect(leakedIn(forbidden, html)).toEqual([])` 꼴로 쓴다. 이 단언이 거짓 통과하지 않게 대조군으로
 *   같은 기간을 연 구매로 바꿔 금지 조각이 보이는지 함께 본다.
 *
 * 이 파일은 apps/web 을 불러오지 않는다. 조각의 재료(`weeklyDeepSections` 등의 값)는 시험이 구현 함수로 얻어 넘긴다.
 */

import { JSDOM } from "jsdom";

export const MIN_FRAGMENT_LENGTH = 10;

export interface ForbiddenParts {
  prose?: readonly string[];
  exact?: readonly string[];
  free?: readonly string[];
}

export interface PeriodForbidden {
  label: string;
  fragments: readonly string[];
  /** 무료로 보이는 문장 안에 들어 있어 뺀 조각이다. */
  removed: readonly string[];
}

/** `.`·`!`·`?` 뒤 공백이나 줄바꿈으로 본문을 나눈 문장들이다. 10자 거르기 전 모습이다. */
export function splitSentences(body: string): string[] {
  return body.split(/(?<=[.!?])\s+/);
}

export function buildPeriodForbidden(label: string, parts: ForbiddenParts): PeriodForbidden {
  const prose = (parts.prose ?? []).flatMap(splitSentences).filter((sentence) => sentence.length >= MIN_FRAGMENT_LENGTH);
  const exact = parts.exact ?? [];
  if (exact.some((text) => text === "")) throw new Error(`${label}: 빈 문자열은 금지 조각으로 넣을 수 없다`);
  const candidates = [...new Set([...prose, ...exact])];
  const free = parts.free ?? [];
  const removed = candidates.filter((fragment) => free.some((text) => text.includes(fragment)));
  const fragments = candidates.filter((fragment) => !removed.includes(fragment));
  if (fragments.length === 0) {
    throw new Error(`${label}: 금지 목록 조각 0개다. 본문 재료가 비었거나 모두 무료 문장에 들어 있어 아무것도 잡지 못한다`);
  }
  return { label, fragments, removed };
}

/** HTML 을 읽어 태그를 빼고 엔티티를 푼 텍스트를 돌려준다. */
export function htmlToText(html: string): string {
  const dom = new JSDOM(html);
  const text = dom.window.document.documentElement.textContent ?? "";
  dom.window.close();
  return text;
}

/** JSON 문자열 안에서 쓰는 꼴이다. 따옴표 앞에 역슬래시가 붙는다. */
function jsonEscaped(fragment: string): string {
  return JSON.stringify(fragment).slice(1, -1);
}

export function leakedIn(forbidden: PeriodForbidden | readonly string[], haystack: string): string[] {
  const fragments = "fragments" in forbidden ? forbidden.fragments : forbidden;
  // 빈 목록이면 무엇을 넣어도 빈 배열이 나와 누출 없음 단언이 거짓 통과한다.
  if (fragments.length === 0) throw new Error("leakedIn: 금지 조각 0개로는 누출 여부를 가를 수 없다");
  const texts = [haystack, htmlToText(haystack)];
  return fragments.filter((fragment) => {
    const forms = [fragment, jsonEscaped(fragment)];
    return texts.some((text) => forms.some((form) => text.includes(form)));
  });
}
