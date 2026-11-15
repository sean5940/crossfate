/**
 * 착지 기록으로 유입 분류별 주간 보고를 내는 운영 스크립트 진입점이다 (ADR-0034 6절).
 *
 * 인자
 *   --from <YYYY-MM-DD>  보고 시작일(KST)이다.
 *   --to <YYYY-MM-DD>    보고 끝일(KST)이다.
 *   --post <disquiet|geeknews|x>=<ISO 8601 + 오프셋>  게시 시각이다. 게시처마다 한 번씩 줄 수 있다.
 *
 * 환경 변수 CLOUDFLARE_ACCOUNT_ID·CLOUDFLARE_API_TOKEN 이 둘 다 있어야 한다.
 * 종료 코드 0 정상, 1 조회·해석 실패, 2 인자 오류나 자격 없음.
 */

import { runTrafficReport } from "../../server/metrics/traffic-report.ts";
import { runAsEntry } from "./ops-cli.ts";
import type { OpsResult } from "./ops-cli.ts";

export async function main(argv: string[]): Promise<OpsResult> {
  const lines: string[] = [];
  const { exitCode } = await runTrafficReport({
    argv,
    env: process.env,
    fetch: globalThis.fetch,
    log: (line) => lines.push(line),
    now: new Date(),
  });
  return { exitCode, lines };
}

runAsEntry(import.meta.url, main);
