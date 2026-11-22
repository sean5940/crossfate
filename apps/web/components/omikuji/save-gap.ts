/**
 * 저장 영역의 세로 간격 값이다 (ADR-0048 6절). 순수 모듈이라 컴포넌트와 측정 스크립트가 함께 읽는다.
 * 음수 여백 클래스는 내지 않는다.
 */

/** 버튼 아래부터 안내 위까지(저장 상태 문단이 비었을 때), 문단 앞뒤(찼을 때)의 간격이다. 단위는 px 이다. */
export const SAVE_GAP_PX = 8;

/** 저장 안내 문단의 위 여백 클래스다. 늘 붙는다. */
export const SAVE_NOTE_MARGIN_CLASS = "mt-2";

/** 저장 상태 문단의 위 여백 클래스다. 문구가 있을 때만 `mt-2` 를 내고 비면 빈 문자열이다. */
export function saveStatusMarginClass(hasMessage: boolean): string {
  return hasMessage ? "mt-2" : "";
}
