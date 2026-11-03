/**
 * 열어본 뒤 환불된 건수를 세는 운영 스크립트 진입점이다 (ADR-0003 6절).
 *
 * 실행 예
 *   node apps/web/scripts/ops/refunded-after-open.ts --deployed-at 2026-12-01T00:00:00+09:00 --remote
 *
 * Node 22.18 이상이면 위 명령 그대로 돈다. 22.6 이상 22.18 미만이면 `node --experimental-strip-types apps/web/scripts/ops/...` 로 부른다.
 *
 * 인자
 *   --deployed-at <ISO 8601+오프셋>  운영자가 배포 순서 (4) 를 실행하기 직전에 정해 배포 체크리스트 3.4 에 적은 배포 시각 D 다.
 *                                    3.4 에 마지막으로 적은 D 를 준다. 새 코드가 운영에 선 시각이나 마이그레이션을 돌린 시각이 아니다.
 *                                    오프셋이 없거나 달력에 없는 날이면 사용법 오류다.
 *   --local 또는 --remote            둘 중 하나를 꼭 준다. 기본값이 없다.
 *   --env <이름>                     wrangler 환경이다 (예: dev). 개발용 D1 을 가리킨다.
 *
 * 열람 뒤 환불은 배포 시각 뒤에 결제가 확인되고 열람 시각과 환불 시각이 모두 있으며 환불 시각이 열람 시각보다 늦은 구매다.
 * 같은 순간은 세지 않는다. 처리 중 표시만 있고 환불 시각이 빈 구매는 배포 시각과 상관없이 따로 센다.
 * 취소는 됐는데 환불 시각을 못 쓴 구매가 여기 걸린다.
 *
 * 출력은 첫 줄에 배포 시각, 이어서 열람 뒤 환불 건수와 처리 중 표시만 있는 건수, 끝에 JSON 한 줄이다.
 *
 * 종료 코드
 *   0  세기를 마쳤다
 *   1  인자 오류, 저장소 오류
 *
 * 운영 자격은 wrangler 로그인 상태에서 읽힌다. 이 파일에 값을 적지 않는다.
 * 에이전트는 사용자 승인 없이 --remote 로 돌리지 않는다.
 */

import { countRefundedAfterOpen, formatRefundAfterOpen } from "../../server/metrics/unopened-rate.ts";
import { parseOpsArgs, runAsEntry, runOps } from "./ops-cli.ts";
import type { OpsDeps, OpsResult } from "./ops-cli.ts";

const USAGE =
  "사용: node apps/web/scripts/ops/refunded-after-open.ts --deployed-at <ISO 8601+오프셋> (--local | --remote) [--env <이름>]";

export function main(argv: string[], deps: OpsDeps = {}): Promise<OpsResult> {
  return runOps(USAGE, parseOpsArgs(argv, false), deps, async ({ deployedAt }, store) =>
    formatRefundAfterOpen(countRefundedAfterOpen(await store.listPurchaseTimes(), deployedAt)),
  );
}

runAsEntry(import.meta.url, main);
