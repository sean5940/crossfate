/**
 * 올해 단계 재열람 비율을 재는 운영 스크립트 진입점이다 (ADR-0008 6절).
 *
 * 실행 예
 *   node apps/web/scripts/ops/yearly-revisit.ts --record --remote
 *
 * 인자
 *   --record               켜면 `revisit_reports` 에 한 행(`yearly`, 대상 2027, 종류 result)을 쌓는다.
 *   --local 또는 --remote  D1 대상이다. 운영은 늘 `--remote` 를 준다(개발 서버는 `--remote --env dev`).
 *                          안 주면 앱의 저장소 getter 를 쓰는 시험 전용 길이라 Node 직접 실행에서는 빈 결과가 나온다.
 *   --env <이름>           wrangler 환경이다.
 *
 * 분모는 2026년(KST)에 만든 결과, 분자는 그 가운데 2027년 1월 네 주 안에 다시 연 결과다.
 * 결과의 만든 시각은 `readings.created_at` 이고 지워진 결과는 분모에 들지 않는다.
 * 연기 테스트 표지(`smoke_markers`)가 붙은 결과는 분모와 분자에서 빼고, `--record` 도 뺀 뒤 분모·분자를 쌓는다.
 * 표지 표를 읽지 못하면 실패로 끝나고 행은 쌓지 않는다.
 * 출력은 실행 시각 줄, 설명 줄, 분모·분자·비율 줄, 뺀 표지 결과 수 줄, 끝에 JSON 한 줄이다.
 *
 * 종료 코드
 *   0  계산을 마쳤다(`--record` 면 기록까지)
 *   1  인자 오류, 저장소 오류
 *
 * 에이전트는 사용자 승인 없이 --remote 로 돌리지 않는다.
 */

import { YEARLY_REVISIT_WEEKS, toReportRows } from "../../server/metrics/revisit.ts";
import {
  computeYearlyRevisitExcludingMarked,
  formatMarkedYearlyRevisit,
} from "../../server/metrics/smoke-exclusion.ts";
import { runAsEntry } from "./ops-cli.ts";
import type { OpsResult } from "./ops-cli.ts";
import { parseRevisitArgs, runRevisit } from "./revisit-cli.ts";
import type { RevisitDeps } from "./revisit-cli.ts";

const USAGE = "사용: node apps/web/scripts/ops/yearly-revisit.ts [--record] [--local | --remote] [--env <이름>]";

export function main(argv: string[], deps: RevisitDeps = {}): Promise<OpsResult> {
  return runRevisit(USAGE, parseRevisitArgs(argv, ["record"], []), deps, async (args, stores, ranAt) => {
    const results = await stores.results.listResultsCreated();
    const views = await stores.views.listViews(YEARLY_REVISIT_WEEKS);
    const marked = await stores.markers.listMarkedResultIds();
    const counted = computeYearlyRevisitExcludingMarked(results, views, marked);
    if (args.record) await stores.reports.append(toReportRows(counted.revisit, ranAt));
    return { exitCode: 0, lines: formatMarkedYearlyRevisit(counted, ranAt) };
  });
}

runAsEntry(import.meta.url, main);
