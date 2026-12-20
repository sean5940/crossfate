/**
 * 쪽지 무료 열기 스위치다 (ADR-0069 2.8·6절. ADR 경로 `src/monetization/free-open.ts` 를 이 저장소의 판매 판정 자리에 둔다).
 *
 * 참이면 유료였던 자리를 모두 연다. 판정 순서는 「무료 열기 → 확정 구매 → 광고 열기 → 광고 모드 제안 → 지금 그대로」다.
 * 유료 자리를 그리는 판정과 결제 시작 서버 함수는 맨 앞에서 `isFreeOpen()` 을 부른다.
 * 앞 에픽 시험은 이 모듈을 거짓으로 대역해 결제 갈래를 본다. 그래서 값을 직접 읽지 않고 함수로 부른다.
 */

export const FREE_OPEN: boolean = true;

export function isFreeOpen(): boolean {
  return FREE_OPEN;
}
