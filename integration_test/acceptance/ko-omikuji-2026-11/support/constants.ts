/**
 * ko-omikuji-2026-11 인수 시험의 독립 상수다(테스트 계획 1절 공통 규칙).
 *
 * 구현 상수를 import 해 견주지 않는다. 화면 명세 UX-ko-omikuji-2026-11-01 3절 문구와 UX Key 레지스트리 값을 글자째 적는다.
 */

/** 이 증분 입구 Key 둘이다. */
export const ENTRY = "ux.ko_omikuji_2026_11.01.omikuji_entry";
export const LEAD = "ux.ko_omikuji_2026_11.01.omikuji_entry_lead";

/** 앞 에픽 첫 화면 Key 셋이다. */
export const CARD_LIST = "ux.epic_20261102.01.card_list";
export const CARD_PERSONAL = "ux.epic_20261102.01.card_personal";
export const READING_COUNT = "ux.epic_20261102.01.reading_count";

/** 뽑기 화면 Key 둘이다(앞 증분 epic-20261119-i2). */
export const REMAINING = "ux.epic_20261119_i2.01.remaining";
export const SHAKE_START = "ux.epic_20261119_i2.01.shake_start";

/** 입구 문구다. 글자는 공백을 하나로 접고 앞뒤를 자른 값으로 견준다. */
export const LEAD_TEXT = "생년월일 없이, 폰을 흔들어 하루 세 번 뽑는 오늘의 운세도 있어요.";
export const LINK_TEXT = "흔들어 뽑는 오늘의 운세도 하루 세 번 무료예요";

/** 경로다. */
export const OMIKUJI = "/santong";
export const BIRTH = "/birth";

/** GA4 대역 측정 ID 다. 환경 변수에 넣지 않고 대역 인자로만 쓴다. */
export const TEST_MEASUREMENT_ID = "G-TEST0000";

/** gtag 제어 키다. 이 셋을 뺀 매개변수를 「실은 값」 이라 부른다. */
export const GTAG_CONTROL_KEYS: readonly string[] = ["transport_type", "event_callback", "event_timeout"];

/**
 * 분석 클라이언트가 모든 이벤트에 붙이는 GA4 페이지 기본 칸이다(epic-20261102 `GA4_BASE_PARAMS` 와 같은 셋).
 * 계획 원문의 「실은 값」 은 제어 키 셋만 빼라고 적었다. 그러나 기준 판의 `home_view` 도 이 셋을 함께 실어
 * 원문 그대로면 TC-005 (가)의 `{ layout: 'dashboard' }` 가 어떤 구현으로도 맞지 않는다. 그래서 이 셋도 뺀다.
 * 개인 값 검사(FORBID)는 이 칸까지 담은 호출 전체를 본다.
 */
export const GA4_PAGE_KEYS: readonly string[] = ["page_location", "page_referrer", "page_title"];

/** 공백을 한 칸으로 접고 앞뒤를 자른 글자다. */
export function fold(text: string | null | undefined): string {
  return (text ?? "").replace(/\s+/g, " ").trim();
}

/** `[data-ux-key="key"]` 요소 전부다. */
export function allByKey(root: ParentNode, key: string): Element[] {
  return Array.from(root.querySelectorAll(`[data-ux-key="${key}"]`));
}

/** 클래스 낱말 목록이다. 클래스가 없으면 빈 목록이다. */
export function classWords(element: Element): string[] {
  return (element.getAttribute("class") ?? "").split(/\s+/).filter((word) => word !== "");
}

/** `first` 가 문서 순서에서 `second` 보다 앞이다. 같은 요소면 거짓이다. */
export function precedes(first: Element, second: Element): boolean {
  // Node.DOCUMENT_POSITION_FOLLOWING = 4. node 환경에는 전역 Node 가 없어 숫자로 쓴다.
  return (first.compareDocumentPosition(second) & 4) !== 0;
}

/** `a` 와 `b` 를 함께 담는 가장 가까운 조상이다. 둘 중 하나가 다른 하나를 담으면 그 요소다. */
export function commonAncestor(a: Element, b: Element): Element | null {
  for (let current: Element | null = a; current !== null; current = current.parentElement) {
    if (current.contains(b)) return current;
  }
  return null;
}
