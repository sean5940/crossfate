/**
 * 주간 재열람 비율을 못 잰 월요일을 찾는 운영 스크립트 진입점이다 (ADR-0008 6절).
 *
 * 실행 예
 *   node apps/web/scripts/ops/revisit-mondays.ts --since 2026-10-12 --until 2026-11-02 --remote
 *
 * 인자
 *   --since <YYYY-MM-DD>   살필 첫 날이다. 이 날 이후의 월요일부터 본다.
 *   --until <YYYY-MM-DD>   살필 마지막 날이다. 기본값은 실행 시각의 KST 날짜다.
 *   --local 또는 --remote  D1 대상이다. 운영은 늘 `--remote` 를 준다(개발 서버는 `--remote --env dev`).
 *                          안 주면 앱의 저장소 getter 를 쓰는 시험 전용 길이라 Node 직접 실행에서는 빈 결과가 나온다.
 *   --env <이름>           wrangler 환경이다.
 *
 * 월요일마다 그 앞 주를 대상으로 한 weekly 행이 그날(KST)에 남았는지 본다. 없으면 빠진 월요일이다.
 * 출력은 빠진 월요일마다 한 줄, 수 한 줄, 끝에 JSON 한 줄(`{ since, until, missing, count }`)이다.
 *
 * 종료 코드
 *   0  빠진 월요일이 없다
 *   1  인자 오류(since 가 until 보다 늦은 경우 포함), 저장소 오류
 *   2  빠진 월요일이 있다
 *
 * 기존 cron 은 매일 03:00 KST 다 (`apps/web/wrangler.jsonc:27-30,43-44`).
 * 에이전트는 사용자 승인 없이 --remote 로 돌리지 않는다.
 */

import { kstDateKey } from "../../server/fortune-calendar/kst-period.ts";
import { missingRevisitMondays } from "../../server/metrics/revisit.ts";
import { runAsEntry } from "./ops-cli.ts";
import type { OpsResult } from "./ops-cli.ts";
import { parseRevisitArgs, runRevisit } from "./revisit-cli.ts";
import type { RevisitDeps } from "./revisit-cli.ts";

const USAGE =
  "사용: node apps/web/scripts/ops/revisit-mondays.ts --since <YYYY-MM-DD> [--until <YYYY-MM-DD>] [--local | --remote] [--env <이름>]";

export function main(argv: string[], deps: RevisitDeps = {}): Promise<OpsResult> {
  return runRevisit(USAGE, parseRevisitArgs(argv, ["since", "until"], ["since"]), deps, async (args, stores, now) => {
    const since = args.since ?? "";
    const until = args.until ?? kstDateKey(now);
    if (since > until) {
      return { exitCode: 1, lines: [`--since ${since} 가 --until ${until} 보다 늦다.`, USAGE] };
    }
    const missing = missingRevisitMondays(await stores.reports.list(), since, until);
    return {
      exitCode: missing.length > 0 ? 2 : 0,
      lines: [...missing, `빠진 월요일 ${missing.length}개`, JSON.stringify({ since, until, missing, count: missing.length })],
    };
  });
}

runAsEntry(import.meta.url, main);
