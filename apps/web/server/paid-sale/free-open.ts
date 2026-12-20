/**
 * 쪽지 무료 열기 스위치다 (ADR-0069 6절. ADR 경로 `src/monetization/free-open.ts` 를 이 저장소의 판매 판정 자리에 둔다).
 *
 * 지금은 스텁이라 거짓이다. 유료 자리를 닫는 task(TASK-1)가 참으로 바꾸고 판정 함수들이 이 값을 읽는다.
 */

export const FREE_OPEN: boolean = false;

export function isFreeOpen(): boolean {
  return FREE_OPEN;
}
