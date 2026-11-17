/**
 * 기간 안 만 14세 미만 결과 수를 재는 운영 스크립트 진입점이다 (ADR-0036 2.8).
 *
 * 실행 예
 *   node apps/web/scripts/ops/age-judgment-tally.ts --from 2026-11-02T00:00:00+09:00 --to 2026-11-09T00:00:00+09:00 --remote
 *
 * 인자
 *   --from <ISO 8601+오프셋>  기간 시작이다. 이 시각에 만든 결과는 센다.
 *   --to <ISO 8601+오프셋>    기간 끝이다. 이 시각에 만든 결과는 세지 않는다. 시작보다 늦어야 한다.
 *   --local 또는 --remote     둘 중 하나를 꼭 준다. 기본값이 없다.
 *   --env <이름>              wrangler 환경이다 (예: dev). 개발용 D1 을 가리킨다.
 *
 * 출력은 기간 줄, 개인 결과 수, 만 14세 미만 결과 수, 결제 시작이 있는 만 14세 미만 결과 수 줄, 끝에 JSON 한 줄이다.
 * 생년월일·아이디·닉네임은 싣지 않는다. 결제 시작 수는 잴 수 없으면 「잴 수 없음」 이다.
 * D1 은 읽기 전용으로만 부른다.
 *
 * 종료 코드
 *   0  측정을 마쳤다
 *   1  인자 오류, 저장소 오류
 *
 * 운영 자격은 wrangler 로그인 상태에서 읽힌다. 이 파일에 값을 적지 않는다.
 * 에이전트는 사용자 승인 없이 --remote 로 돌리지 않는다.
 */

import {
  PAYMENT_START_MEASURABLE,
  PAYMENT_START_ROW_PRODUCTS,
  computeJudgmentTally,
  formatJudgmentTally,
} from "../../server/metrics/judgment-tally.ts";
import { createD1JudgmentTallySource } from "../../server/metrics/judgment-tally-source.ts";
import { runAsEntry } from "./ops-cli.ts";
import type { OpsResult } from "./ops-cli.ts";
import { parsePeriodArgs, runPeriodOps } from "./ops-period-cli.ts";
import type { PeriodOpsDeps } from "./ops-period-cli.ts";

const USAGE =
  "사용: node apps/web/scripts/ops/age-judgment-tally.ts --from <ISO 8601+오프셋> --to <ISO 8601+오프셋> (--local | --remote) [--env <이름>]";

export function main(argv: string[], deps: PeriodOpsDeps = {}): Promise<OpsResult> {
  return runPeriodOps(USAGE, parsePeriodArgs(argv), deps, async (period, db) => {
    const source = createD1JudgmentTallySource(db);
    return formatJudgmentTally(
      computeJudgmentTally(
        {
          results: await source.listPersonalResultBirths(),
          paymentStarts: await source.listPaymentStartRows(PAYMENT_START_ROW_PRODUCTS),
          marked: await source.listMarkedResultIds(),
          paymentStartMeasurable: PAYMENT_START_MEASURABLE,
        },
        period,
      ),
    );
  });
}

runAsEntry(import.meta.url, main);
