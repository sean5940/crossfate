/**
 * 쪽지 무료 열기 스위치다 (ADR-0069 2.8·6절. ADR 경로 `src/monetization/free-open.ts` 를 이 저장소의 판매 판정 자리에 둔다).
 *
 * 참이면 유료였던 자리를 모두 연다. 판정 순서는 「무료 열기 → 확정 구매 → 광고 열기 → 광고 모드 제안 → 지금 그대로」다.
 * 유료 자리를 그리는 판정과 결제 시작 서버 함수는 맨 앞에서 `isFreeOpen()` 을 부른다.
 * 앞 에픽 시험은 이 모듈을 거짓으로 대역해 결제 갈래를 본다. 그래서 값을 직접 읽지 않고 함수로 부른다.
 *
 * 「모두 무료」라고 적은 글은 이 값을 읽지 않는다. 다시 유료로 바꾸려면 먼저 약관을 개정해 알리고(`i18n/legal/free-open-revision.json`)
 * 첫 화면 문답(`i18n/{ko,en}/faq.json`)과 궁합 소개·초대 안내(`i18n/{ko,en}/ui.json` 의 `home.match`·`invite.lead`)를 함께 고친다.
 * 산 궁합의 공유 안내(언어마다 `ui.json` 의 `share.match.note`)에서 「두 사람 각자의 결과」 도 뺀다. 궁합 화면이 상대의 결과로 가는 링크를 걷어 이제 맞지 않는다.
 * 기간 상품의 복귀(결제 복귀 라우트의 `periodReturn`)는 결제가 됐는지 모르는 때도 실패로 보낸다. 리포트처럼 갈라 두 번 내지 않게 한다.
 */

export const FREE_OPEN: boolean = true;

export function isFreeOpen(): boolean {
  return FREE_OPEN;
}
