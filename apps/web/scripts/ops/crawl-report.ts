/**
 * 검색·미리보기·AI 로봇이 공개 쪽을 얼마나 읽어 갔는지 Analytics Engine 에서 읽어 로봇마다 한 묶음으로 낸다.
 * 기록하는 쪽은 `server/landing/crawl.ts` 다. 사람의 요청은 들어 있지 않다.
 *
 * 인자
 *   --from <YYYY-MM-DD>  시작일(KST)이다.
 *   --to <YYYY-MM-DD>    끝일(KST)이다. 그날까지 센다.
 *   --crawler <이름>     로봇 하나만 본다(naver, google, bing …). 이때는 읽은 주소를 모두 적는다.
 *
 * 환경 변수 CLOUDFLARE_ACCOUNT_ID·CLOUDFLARE_API_TOKEN 이 둘 다 있어야 한다.
 * 종료 코드 0 정상, 1 조회·해석 실패, 2 인자 오류나 자격 없음.
 */
import { parseArgs } from "node:util";

import { sqlUrlFor, TRAFFIC_REPORT_ACCOUNT_ENV, TRAFFIC_REPORT_TOKEN_ENV } from "../../server/metrics/traffic-report.ts";
import { runAsEntry } from "./ops-cli.ts";
import type { OpsResult } from "./ops-cli.ts";

const USAGE = "사용: node apps/web/scripts/ops/crawl-report.ts --from <YYYY-MM-DD> --to <YYYY-MM-DD> [--crawler <이름>]";
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DAY_SECONDS = 86_400;
const ROW_LIMIT = 10_000;
/** 로봇을 고르지 않았을 때 로봇마다 적는 주소 수다. */
const TOP_PATHS = 8;

export interface CrawlRow {
  crawler: string;
  verified: string;
  status: string;
  path: string;
  hits: number;
  last: number;
}

function kstMidnightSeconds(date: string): number {
  if (!DATE_PATTERN.test(date)) throw new Error(`날짜 "${date}" 은 YYYY-MM-DD 꼴이어야 한다.`);
  const ms = Date.parse(`${date}T00:00:00+09:00`);
  if (Number.isNaN(ms)) throw new Error(`날짜 "${date}" 은 없는 날짜다.`);
  return Math.floor(ms / 1000);
}

/** 칸 차례는 `CRAWL_BLOB_FIELDS`(crawler, verified, status, path_group, locale, path)와 같다. */
export function crawlQuery(from: string, to: string): string {
  const start = kstMidnightSeconds(from);
  const end = kstMidnightSeconds(to) + DAY_SECONDS;
  if (end <= start) throw new Error("--from 이 --to 보다 늦다.");
  return (
    "SELECT blob1 AS crawler, blob2 AS verified, blob3 AS status, blob6 AS path, " +
    "SUM(_sample_interval) AS hits, toUnixTimestamp(MAX(timestamp)) AS last FROM crossfate_crawl " +
    `WHERE timestamp >= toDateTime(${start}) AND timestamp < toDateTime(${end}) ` +
    `GROUP BY crawler, verified, status, path ORDER BY hits DESC LIMIT ${ROW_LIMIT} FORMAT JSON`
  );
}

export function parseCrawlRows(body: unknown): CrawlRow[] {
  const data = (body as { data?: unknown } | null)?.data;
  if (!Array.isArray(data)) throw new Error("응답에 data 목록이 없다.");
  return data.map((raw: Record<string, unknown>) => ({
    crawler: String(raw.crawler ?? ""),
    verified: String(raw.verified ?? ""),
    status: String(raw.status ?? ""),
    path: String(raw.path ?? ""),
    hits: Number(raw.hits ?? 0),
    last: Number(raw.last ?? 0),
  }));
}

function sumBy(rows: readonly CrawlRow[], keyOf: (row: CrawlRow) => string): [string, number][] {
  const totals = new Map<string, number>();
  for (const row of rows) totals.set(keyOf(row), (totals.get(keyOf(row)) ?? 0) + row.hits);
  return [...totals].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
}

function kstTime(seconds: number): string {
  return new Date((seconds + 9 * 3600) * 1000).toISOString().slice(0, 16).replace("T", " ");
}

export function formatCrawlReport(rows: readonly CrawlRow[], crawler?: string): string[] {
  const picked = crawler === undefined ? rows : rows.filter((row) => row.crawler === crawler);
  if (picked.length === 0) return [crawler === undefined ? "기록 없음" : `${crawler} 기록 없음`];
  const lines: string[] = [];
  for (const [name, hits] of sumBy(picked, (row) => row.crawler)) {
    const own = picked.filter((row) => row.crawler === name);
    const verified = own.filter((row) => row.verified === "1").reduce((sum, row) => sum + row.hits, 0);
    const statuses = sumBy(own, (row) => row.status).map(([status, count]) => `${status}=${count}`).join(" ");
    const paths = sumBy(own, (row) => row.path);
    const last = Math.max(...own.map((row) => row.last));
    lines.push(`${name}  읽음 ${hits}  주소 ${paths.length}개  확인된 로봇 ${verified}  ${statuses}  마지막 ${kstTime(last)}`);
    const shown = crawler === undefined ? paths.slice(0, TOP_PATHS) : paths;
    for (const [path, count] of shown) lines.push(`  ${count}  ${path}`);
  }
  return lines;
}

export async function main(
  argv: string[],
  env: Readonly<Record<string, string | undefined>> = process.env,
  fetcher: typeof fetch = fetch,
): Promise<OpsResult> {
  let query: string;
  let crawler: string | undefined;
  try {
    const { values } = parseArgs({
      args: argv,
      options: { from: { type: "string" }, to: { type: "string" }, crawler: { type: "string" } },
      strict: true,
    });
    if (values.from === undefined || values.to === undefined) throw new Error("--from 과 --to 가 필요하다.");
    query = crawlQuery(values.from, values.to);
    crawler = values.crawler;
  } catch (error) {
    return { exitCode: 2, lines: [error instanceof Error ? error.message : String(error), USAGE] };
  }

  const url = sqlUrlFor(env);
  const token = env[TRAFFIC_REPORT_TOKEN_ENV];
  if (url === null || token === undefined || token === "") {
    return { exitCode: 2, lines: [`${TRAFFIC_REPORT_ACCOUNT_ENV} 와 ${TRAFFIC_REPORT_TOKEN_ENV} 가 둘 다 필요하다.`] };
  }
  try {
    const response = await fetcher(url, { method: "POST", headers: { authorization: `Bearer ${token}` }, body: query });
    if (!response.ok) return { exitCode: 1, lines: [`조회 실패 ${response.status}`] };
    return { exitCode: 0, lines: formatCrawlReport(parseCrawlRows(await response.json()), crawler) };
  } catch (error) {
    return { exitCode: 1, lines: [`조회 실패 ${error instanceof Error ? error.message : String(error)}`] };
  }
}

runAsEntry(import.meta.url, main);
