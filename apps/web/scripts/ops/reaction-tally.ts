/**
 * 결과 항목 반응을 기간 안에서 항목 키별로 세는 운영 스크립트 진입점이다 (ADR-0018 6절).
 *
 * 실행 예
 *   node apps/web/scripts/ops/reaction-tally.ts --from 2026-11-02T00:00:00+09:00 --to 2026-11-09T00:00:00+09:00 --remote
 *
 * Node 22.18 이상이면 위 명령 그대로 돈다. 22.6 이상 22.18 미만이면 `node --experimental-strip-types apps/web/scripts/ops/...` 로 부른다.
 *
 * 인자
 *   --from <ISO 8601+오프셋>  기간 시작이다. 이 시각의 반응은 센다.
 *   --to <ISO 8601+오프셋>    기간 끝이다. 이 시각의 반응은 세지 않는다. 시작보다 늦어야 한다. 두 시각 모두 오프셋이 없으면 사용법 오류다.
 *   --local 또는 --remote     둘 중 하나를 꼭 준다. 기본값이 없다.
 *   --env <이름>              wrangler 환경이다 (예: dev). 개발용 D1 을 가리킨다.
 *   --by-subtype              세부형 코드별 묶음으로 센다. 없으면 아래 출력 그대로다 (ADR-0045 2.3).
 *                             출력은 첫 줄에 기간, 세부형 코드마다 합계 줄과 항목 줄, 세부형 코드 없는 묶음, 끝에 JSON 한 줄이다.
 *
 * 출력은 첫 줄에 기간, 이어서 항목 키마다 맞다·아니다 수와 맞다 비율 한 줄, 끝에 JSON 한 줄이다.
 * 기간 안에 반응이 없는 항목 키는 줄이 없다. D1 은 읽기 전용으로만 부른다.
 *
 * 종료 코드
 *   0  집계를 마쳤다
 *   1  인자 오류, 저장소 오류
 *
 * 운영 자격은 wrangler 로그인 상태에서 읽힌다. 이 파일에 값을 적지 않는다.
 * 에이전트는 사용자 승인 없이 --remote 로 돌리지 않는다.
 */

import { formatReactionTally, tallyReactions } from "../../server/metrics/reaction-tally.ts";
import { formatSubtypeTally, tallyReactionsBySubtype } from "../../server/metrics/subtype-tally.ts";
import { createD1ReactionStore } from "../../server/reactions/d1-reaction-store.ts";
import { runAsEntry } from "./ops-cli.ts";
import type { OpsResult } from "./ops-cli.ts";
import { parsePeriodArgs, runPeriodOps } from "./ops-period-cli.ts";
import type { PeriodOpsDeps } from "./ops-period-cli.ts";

const USAGE =
  "사용: node apps/web/scripts/ops/reaction-tally.ts --from <ISO 8601+오프셋> --to <ISO 8601+오프셋> (--local | --remote) [--env <이름>] [--by-subtype]";

const BY_SUBTYPE_FLAG = "--by-subtype";

export function main(argv: string[], deps: PeriodOpsDeps = {}): Promise<OpsResult> {
  // 기간 인자 해석기는 다른 집계 스크립트와 같이 쓰므로 이 스크립트만 쓰는 옵션은 앞에서 떼어 낸다.
  const bySubtype = argv.includes(BY_SUBTYPE_FLAG);
  const periodArgv = argv.filter((arg) => arg !== BY_SUBTYPE_FLAG);
  return runPeriodOps(USAGE, parsePeriodArgs(periodArgv), deps, async (period, db) => {
    const rows = await createD1ReactionStore(db).listReactionRows();
    return bySubtype
      ? formatSubtypeTally(tallyReactionsBySubtype(rows, period))
      : formatReactionTally(tallyReactions(rows, period));
  });
}

runAsEntry(import.meta.url, main);
