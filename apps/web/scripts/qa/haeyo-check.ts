/**
 * 화면 문장의 해요체 점검 스크립트 껍데기 (ADR-0029 6절).
 * 구현 task 가 위반을 한 줄씩 `source:key matched` 로 내고 있으면 종료 코드 1 로 끝내게 채운다.
 * 지금은 점검을 하지 않으므로 어떻게 부르든 종료 코드 1 로 끝난다.
 *
 * 운영자가 Node 로 직접 읽는 파일이다(`node apps/web/scripts/qa/haeyo-check.ts`). 외부 패키지를 import 하지 않는다.
 */

function main(argv: readonly string[]): number {
  void argv;
  console.error("해요체 점검은 아직 구현되지 않았습니다");
  return 1;
}

if (process.argv[1]?.endsWith("haeyo-check.ts")) {
  process.exit(main(process.argv.slice(2)));
}
