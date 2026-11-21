/**
 * 기간 안 개인 결과 가운데 결제 확인된 luck-deep 구매가 딸린 결과의 비율을 재는 운영 스크립트 진입점이다 (ADR-0018 6절).
 *
 * 실행 예
 *   node apps/web/scripts/ops/conversion-rate.ts --from 2026-11-02T00:00:00+09:00 --to 2026-11-09T00:00:00+09:00 --remote
 *
 * Node 22.18 이상이면 위 명령 그대로 돈다. 22.6 이상 22.18 미만이면 `node --experimental-strip-types apps/web/scripts/ops/...` 로 부른다.
 *
 * 인자
 *   --from <ISO 8601+오프셋>  기간 시작이다. 이 시각에 만든 결과는 센다.
 *   --to <ISO 8601+오프셋>    기간 끝이다. 이 시각에 만든 결과는 세지 않는다. 시작보다 늦어야 한다. 두 시각 모두 오프셋이 없으면 사용법 오류다.
 *   --local 또는 --remote     둘 중 하나를 꼭 준다. 기본값이 없다.
 *   --env <이름>              wrangler 환경이다 (예: dev). 개발용 D1 을 가리킨다.
 *
 * 결제 확인된 구매는 결제가 확인되고 환불되지 않았고 테스트 결제가 아닌 luck-deep 구매다.
 * 한 결과에 구매가 둘이어도 결제 확인된 결과는 하나로 센다. 분모가 0 이면 비율은 계산 불가다.
 * 읽는 표는 결과 표(`readings`), 구매 표(`purchases`), 연기 테스트 표지 표(`smoke_markers`)다. 반응 표는 읽지 않는다. D1 은 읽기 전용으로만 부른다.
 * 표지가 붙은 결과는 결과 수와 결제 확인된 결과 수에서 뺀다. 표지 표가 없는 DB(이관 0009 전)에서는 실패로 끝난다.
 *
 * 출력은 첫 줄에 기간, 이어서 결과 수·결제 확인된 결과 수·전환 비율·결과가 없는 결제 수·뺀 표지 결과 수 줄, 끝에 JSON 한 줄이다.
 *
 * 종료 코드
 *   0  측정을 마쳤다
 *   1  인자 오류, 저장소 오류
 *
 * 운영 자격은 wrangler 로그인 상태에서 읽힌다. 이 파일에 값을 적지 않는다.
 * 에이전트는 사용자 승인 없이 --remote 로 돌리지 않는다.
 */

import { createD1ConversionSource } from "../../server/metrics/conversion-source.ts";
import { computeConversionExcludingMarked, formatMarkedConversion } from "../../server/metrics/smoke-exclusion.ts";
import { createD1SmokeMarkerStore } from "../../server/smoke-marker/smoke-marker-store.ts";
import { runAsEntry } from "./ops-cli.ts";
import type { OpsResult } from "./ops-cli.ts";
import { parsePeriodArgs, runPeriodOps } from "./ops-period-cli.ts";
import type { PeriodOpsDeps } from "./ops-period-cli.ts";

const USAGE =
  "사용: node apps/web/scripts/ops/conversion-rate.ts --from <ISO 8601+오프셋> --to <ISO 8601+오프셋> (--local | --remote) [--env <이름>]";

export function main(argv: string[], deps: PeriodOpsDeps = {}): Promise<OpsResult> {
  return runPeriodOps(USAGE, parsePeriodArgs(argv), deps, async (period, db) => {
    const source = createD1ConversionSource(db);
    const marked = await createD1SmokeMarkerStore(db).listMarkedResultIds();
    return formatMarkedConversion(
      computeConversionExcludingMarked(
        await source.listPersonalResults(),
        await source.listLuckDeepPurchases(),
        period,
        marked,
      ),
    );
  });
}

runAsEntry(import.meta.url, main);
