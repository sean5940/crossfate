/**
 * 열어보기 단계 이후 결제 가운데 열람하지 않은 비율을 재는 운영 스크립트 진입점이다 (ADR-0003 6절).
 *
 * 실행 예
 *   node apps/web/scripts/ops/unopened-rate.ts --deployed-at 2026-12-01T00:00:00+09:00 --measured-at 2027-01-01T00:00:00+09:00 --remote
 *
 * Node 22.18 이상이면 위 명령 그대로 돈다. 22.6 이상 22.18 미만이면 `node --experimental-strip-types apps/web/scripts/ops/...` 로 부른다.
 *
 * 인자
 *   --deployed-at <ISO 8601+오프셋>  운영자가 배포 순서 (4) 를 실행하기 직전에 정해 배포 체크리스트 3.4 에 적은 배포 시각 D 다.
 *                                    3.4 에 마지막으로 적은 D 를 준다. 새 코드가 운영에 선 시각이나 마이그레이션을 돌린 시각이 아니다.
 *                                    이 시각 뒤에 결제가 확인된 구매만 센다.
 *   --measured-at <ISO 8601+오프셋>  측정 시각이다. 보통 재는 달 1일 00:00+09:00 을 준다. 두 시각 모두 오프셋이 없으면 사용법 오류다.
 *   --local 또는 --remote            둘 중 하나를 꼭 준다. 기본값이 없다.
 *   --env <이름>                     wrangler 환경이다 (예: dev). 개발용 D1 을 가리킨다.
 *
 * 분모는 배포 시각 뒤에 결제가 확인되고 결제 확인 뒤 168시간이 측정 시각까지 지난 구매다. 정각에 168시간이 찬 구매도 센다.
 * 분자(미열람)는 분모 가운데 열람 시각이 없거나 결제 확인 뒤 168시간이 지나서 연 구매다. 정각에 연 구매는 열람으로 센다.
 * 환불 여부는 보지 않는다. 열지 않고 환불된 구매도 미열람이다. 분모가 20건 미만이면 비율은 내되 판정하지 않는다.
 *
 * 출력은 첫 줄에 배포 시각과 측정 시각, 이어서 분모·미열람·미열람 비율·판정 줄, 끝에 JSON 한 줄이다.
 *
 * 종료 코드
 *   0  측정을 마쳤다
 *   1  인자 오류, 저장소 오류
 *
 * 운영 자격은 wrangler 로그인 상태에서 읽힌다. 이 파일에 값을 적지 않는다.
 * 에이전트는 사용자 승인 없이 --remote 로 돌리지 않는다.
 */

import { computeUnopenedRate, formatUnopenedRate } from "../../server/metrics/unopened-rate.ts";
import { parseOpsArgs, runAsEntry, runOps } from "./ops-cli.ts";
import type { OpsDeps, OpsResult } from "./ops-cli.ts";

const USAGE =
  "사용: node apps/web/scripts/ops/unopened-rate.ts --deployed-at <ISO 8601+오프셋> --measured-at <ISO 8601+오프셋> (--local | --remote) [--env <이름>]";

export function main(argv: string[], deps: OpsDeps = {}): Promise<OpsResult> {
  return runOps(USAGE, parseOpsArgs(argv, true), deps, async ({ deployedAt, measuredAt }, store) =>
    formatUnopenedRate(computeUnopenedRate(await store.listPurchaseTimes(), measuredAt, deployedAt)),
  );
}

runAsEntry(import.meta.url, main);
