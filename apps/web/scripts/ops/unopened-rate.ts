/**
 * 운영 스크립트 진입점: 결제 확인 뒤 7일이 지나도록 열지 않은 구매의 비율을 낸다.
 *
 * 인자는 `--measured-at <ISO 8601 + 오프셋>` 이다. `formatUnopenedRate` 의 출력을
 * 표준 출력에 쓴다. 종료 코드는 성공이 0 이고 실패가 1 이다.
 *
 * 이 파일은 스텁이다. 인자를 읽지 않고 저장소도 부르지 않는다. 구현되지 않았다는 안내를
 * 표준 오류에 쓰고 종료 코드 1 로 끝난다. 시험이 import 해도 종료 코드를 건드리지
 * 않도록 직접 실행했을 때만 진입한다.
 */

import { fileURLToPath } from "node:url";

export function main(): number {
  process.stderr.write("아직 구현되지 않은 스텁이다\n");
  return 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = main();
}
