/**
 * 배포 시각 앞에 결제가 끝난 구매의 열람 시각을 배포 시각으로 채우는 운영 스크립트 진입점이다 (ADR-0003 6절).
 *
 * 실행 예
 *   node apps/web/scripts/ops/backfill-opened-at.ts --deployed-at 2026-12-01T00:00:00+09:00 --remote
 *
 * Node 22.18 이상이면 위 명령 그대로 돈다. 22.6 이상 22.18 미만이면 `node --experimental-strip-types apps/web/scripts/ops/...` 로 부른다.
 *
 * 인자
 *   --deployed-at <ISO 8601+오프셋>  운영자가 이 스크립트를 돌리기 직전에 정해 체크리스트의 열어보기 단계 운영 배포 항목에 적은 배포 시각 D 다.
 *                                    새 코드가 운영에 선 시각이나 마이그레이션을 돌린 시각이 아니다.
 *                                    오프셋이 없거나 달력에 없는 날이면 사용법 오류다.
 *   --local 또는 --remote            둘 중 하나를 꼭 준다. 기본값이 없다.
 *   --env <이름>                     wrangler 환경이다 (예: dev). 개발용 D1 을 가리킨다.
 *
 * 출력은 네 줄이다. 첫 줄에 실행 시각, 둘째 줄에 넣은 배포 시각, 셋째 줄에 바꾼 행 수, 끝에 JSON 한 줄이다.
 * 첫 줄의 실행 시각을 체크리스트의 열어보기 단계 운영 배포 항목에 있는 채우기 실행 시각 칸에 그대로 옮긴다.
 * 둘째 줄의 배포 시각은 같은 항목의 D 와 글자로 견준다.
 * 같은 배포 시각으로 다시 돌려도 더 바뀌지 않는다.
 *
 * 채운 열람 시각은 어느 경우에도 지우지 않는다. 그래서 배포 시각이 지금보다 뒤면 아무것도 쓰기 전에 종료 코드 1 로 거절한다.
 * 배포 시각을 하루 뒤로 잘못 적으면 아직 오지 않은 시각이 열람 시각으로 박히기 때문이다.
 *
 * 종료 코드
 *   0  채우기를 마쳤다 (바꾼 행이 0건이어도 0 이다)
 *   1  인자 오류, 배포 시각이 지금보다 뒤, 저장소 오류
 *
 * 운영 자격은 wrangler 로그인 상태에서 읽힌다. 이 파일에 값을 적지 않는다.
 * 에이전트는 사용자 승인 없이 --remote 로 돌리지 않는다.
 */

import { formatKst } from "../../server/time.ts";
import { parseOpsArgs, runAsEntry, runOps } from "./ops-cli.ts";
import type { OpsDeps, OpsResult } from "./ops-cli.ts";

const USAGE =
  "사용: node apps/web/scripts/ops/backfill-opened-at.ts --deployed-at <ISO 8601+오프셋> (--local | --remote) [--env <이름>]";

export function main(argv: string[], deps: OpsDeps = {}): Promise<OpsResult> {
  return runOps(USAGE, parseOpsArgs(argv, false), deps, async ({ deployedAt }, store, now) => {
    if (deployedAt.getTime() > now.getTime()) {
      throw new Error(`--deployed-at ${formatKst(deployedAt)} 이 지금(${formatKst(now)})보다 뒤다. 아무것도 쓰지 않았다.`);
    }
    // 서비스 `backfillOpenedAt` 은 `PurchaseStore` 전체를 받아 이 저장소(메서드 둘)를 넘길 수 없다. 서비스가 부르는 메서드를 바로 부른다.
    const { updated } = await store.backfillOpenedAt(deployedAt);
    const ranAtText = formatKst(now);
    const deployedAtText = formatKst(deployedAt);
    return [
      `실행 시각: ${ranAtText}`,
      `배포 시각 ${deployedAtText}`,
      `바꾼 행 수: ${updated}`,
      JSON.stringify({ ranAt: ranAtText, deployedAt: deployedAtText, updated }),
    ];
  });
}

runAsEntry(import.meta.url, main);
