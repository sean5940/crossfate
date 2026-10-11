/**
 * 운영 스크립트 진입점: 배포 전에 결제가 확인된 구매에 열람 시각을 채운다.
 *
 * 인자는 `--deployed-at <ISO 8601 + 오프셋>` 이다. 바꾼 행 수를 출력한다. 종료 코드는
 * 성공이 0 이고 실패(인자 꼴 오류 포함)가 1 이다.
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
