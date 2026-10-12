/**
 * 배포 시각 이전에 결제가 끝난 구매의 열람 시각을 채우는 운영 스크립트 진입점이다 (ADR-0003 6절).
 *
 * 지금은 스텁이다. 인자를 읽지 않고 안내 한 줄을 낸 뒤 종료 코드 1 로 끝난다.
 * 구현 task 가 `--deployed-at <ISO 8601 + 오프셋>` 을 `parseIsoWithOffset` 으로 읽고 `backfillOpenedAt` 을 부른다.
 */

export function main(): number {
  console.error("backfill-opened-at: 아직 구현하지 않은 스텁이다. 아무 일도 하지 않았다.");
  return 1;
}

process.exitCode = main();
