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
 * 출력은 실행 시각 줄, 설명 줄, 분모·분자·비율 줄, 끝에 JSON 한 줄이다.
 *
 * 종료 코드
 *   0  계산을 마쳤다(`--record` 면 기록까지)
 *   1  인자 오류, 저장소 오류
 *
 * 에이전트는 사용자 승인 없이 --remote 로 돌리지 않는다.
 */

import {
  YEARLY_REVISIT_WEEKS,
  computeYearlyRevisit,
  formatYearlyRevisit,
  toReportRows,
} from "../../server/metrics/revisit.ts";
import { runAsEntry } from "./ops-cli.ts";
import type { OpsResult } from "./ops-cli.ts";
import { parseRevisitArgs, runRevisit } from "./revisit-cli.ts";
import type { RevisitDeps } from "./revisit-cli.ts";

const USAGE = "사용: node apps/web/scripts/ops/yearly-revisit.ts [--record] [--local | --remote] [--env <이름>]";

export function main(argv: string[], deps: RevisitDeps = {}): Promise<OpsResult> {
  return runRevisit(USAGE, parseRevisitArgs(argv, ["record"], []), deps, async (args, stores, ranAt) => {
    const results = await stores.results.listResultsCreated();
    const views = await stores.views.listViews(YEARLY_REVISIT_WEEKS);
    const result = computeYearlyRevisit(results, views);
    if (args.record) await stores.reports.append(toReportRows(result, ranAt));
    return { exitCode: 0, lines: formatYearlyRevisit(result, ranAt) };
  });
}

runAsEntry(import.meta.url, main);
