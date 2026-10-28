/**
 * 주간 재열람 비율을 재는 운영 스크립트 진입점이다 (ADR-0008 6절).
 *
 * 실행 예
 *   node apps/web/scripts/ops/weekly-revisit.ts --week 2026-10-19 --record --remote
 *
 * 인자
 *   --week <YYYY-MM-DD, 월요일>  대상 주다. 앞 주에 연 주소 가운데 이 주에 다시 연 주소의 비율을 종류(궁합·결과·그룹)마다 낸다.
 *   --record                    켜면 `revisit_reports` 에 종류마다 한 행씩 세 행을 쌓는다.
 *   --local 또는 --remote       D1 대상이다. 운영은 늘 `--remote` 를 준다(개발 서버는 `--remote --env dev`).
 *                               안 주면 앱의 저장소 getter 를 쓰는 시험 전용 길이라 Node 직접 실행에서는 빈 결과가 나온다.
 *   --env <이름>                wrangler 환경이다.
 *
 * 출력은 실행 시각 줄, 종류마다 한 줄, 끝에 JSON 한 줄이다. 분모가 0 이면 비율은 `없음`(JSON 은 null)이다.
 *
 * 종료 코드
 *   0  계산을 마쳤다(`--record` 면 기록까지)
 *   1  인자 오류(월요일이 아닌 주 포함), 저장소 오류. 이때 실행 기록은 쓰지 않는다.
 *
 * 에이전트는 사용자 승인 없이 --remote 로 돌리지 않는다.
 */

import { computeWeeklyRevisit, formatWeeklyRevisit, toReportRows } from "../../server/metrics/revisit.ts";
import { runAsEntry } from "./ops-cli.ts";
import type { OpsResult } from "./ops-cli.ts";
import { parseRevisitArgs, runRevisit } from "./revisit-cli.ts";
import type { RevisitDeps } from "./revisit-cli.ts";
import { previousWeekKey } from "../../server/fortune-calendar/kst-period.ts";

const USAGE =
  "사용: node apps/web/scripts/ops/weekly-revisit.ts --week <YYYY-MM-DD, 월요일> [--record] [--local | --remote] [--env <이름>]";

export function main(argv: string[], deps: RevisitDeps = {}): Promise<OpsResult> {
  return runRevisit(USAGE, parseRevisitArgs(argv, ["week", "record"], ["week"]), deps, async (args, stores, ranAt) => {
    const week = args.week ?? "";
    const views = await stores.views.listViews([previousWeekKey(week), week]);
    const result = computeWeeklyRevisit(views, week);
    if (args.record) await stores.reports.append(toReportRows(result, ranAt));
    return { exitCode: 0, lines: formatWeeklyRevisit(result, ranAt) };
  });
}

runAsEntry(import.meta.url, main);
