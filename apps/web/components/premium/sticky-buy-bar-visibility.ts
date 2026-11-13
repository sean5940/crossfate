/**
 * 결제 안내 카드가 화면 위로 지나갔는지 판정한다. 고정 구매 막대는 이 값이 참일 때만 보인다.
 * 카드가 화면 안에 걸쳐 있거나 아직 화면 아래에 있으면 거짓이다. 카드 아래 끝이 화면 위 끝(0)에 닿으면 지나간 것으로 본다.
 */
export function isCardPassedAbove(entry: { isIntersecting: boolean; bottom: number }): boolean {
  return !entry.isIntersecting && entry.bottom <= 0;
}
