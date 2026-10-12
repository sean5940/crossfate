/**
 * 열어보기 전 환불 비율을 재는 운영 스크립트 진입점이다 (ADR-0003 6절).
 *
 * 지금은 스텁이다. 인자를 읽지 않고 안내 한 줄을 낸 뒤 종료 코드 1 로 끝난다.
 * 구현 task 가 `--deployed-at`·`--measured-at` 을 `parseIsoWithOffset` 으로 읽고 `computeUnopenedRate` 결과를 `formatUnopenedRate` 로 출력한다.
 */

export function main(): number {
  console.error("unopened-rate: 아직 구현하지 않은 스텁이다. 아무 일도 하지 않았다.");
  return 1;
}

process.exitCode = main();
