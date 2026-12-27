/**
 * 착지 기록을 Analytics Engine SQL API 로 읽어 유입 분류별 주간 보고를 만드는 모듈이다 (ADR-0034 6절).
 * ops 스크립트가 Node 로 직접 읽으므로 상대 경로에 `.ts` 확장자를 쓰고 타입만 `import type` 으로 가져온다.
 *
 * `runTrafficReport` 는 넘겨받은 `env`·`fetch`·`log`·`now` 만 쓴다. 토큰은 요청 머리글에만 싣고 어느 로그 줄에도 적지 않는다.
 */

import { parseArgs } from "node:util";

import { SRC_CLASSES } from "../../lib/traffic/landing-classify.ts";
import type { SrcClass } from "../../lib/traffic/landing-classify.ts";
import { formatKst, parseIsoWithOffset } from "../time.ts";

export const TRAFFIC_REPORT_ACCOUNT_ENV = "CLOUDFLARE_ACCOUNT_ID";
export const TRAFFIC_REPORT_TOKEN_ENV = "CLOUDFLARE_API_TOKEN";
/** 시험용으로 SQL API 주소를 덮어쓴다. */
export const TRAFFIC_REPORT_SQL_URL_ENV = "TRAFFIC_REPORT_SQL_URL";
export const LANDING_QUERY_ROW_LIMIT = 10000;
/** 게시 뒤 7일이다. */
export const POST_WINDOW_MS = 604800000;
export const PUBLISHER_HOSTS: Readonly<{
  disquiet: readonly ["disquiet.io", "www.disquiet.io"];
  geeknews: readonly ["news.hada.io"];
  x: readonly ["x.com", "twitter.com", "t.co"];
}> = {
  disquiet: ["disquiet.io", "www.disquiet.io"],
  geeknews: ["news.hada.io"],
  x: ["x.com", "twitter.com", "t.co"],
};

export type Publisher = keyof typeof PUBLISHER_HOSTS;

export interface LandingRow {
  at: Date;
  srcClass: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  refHost: string;
  weight: number;
}

/** from·to 는 KST 기준 YYYY-MM-DD 다. */
export interface TrafficArgs {
  from: string;
  to: string;
  posts: ReadonlyArray<{ publisher: Publisher; at: Date }>;
}

export class TrafficArgsError extends Error {}

export const TRAFFIC_REPORT_USAGE =
  "사용: node apps/web/scripts/ops/traffic-report.ts --from <YYYY-MM-DD> --to <YYYY-MM-DD> [--post <disquiet|geeknews|x>=<ISO 8601 + 오프셋>]...";

const DAY_MS = 86_400_000;
const WEEK_MS = 7 * DAY_MS;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const KST_MIDNIGHT = "T00:00:00+09:00";
const DEFAULT_SQL_URL_BASE = "https://api.cloudflare.com/client/v4/accounts";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readDateArg(flag: string, raw: string | undefined): string {
  if (raw === undefined) throw new TrafficArgsError(`${flag} 이 필요하다.`);
  if (!DATE_PATTERN.test(raw)) throw new TrafficArgsError(`${flag} 값 "${raw}" 은 YYYY-MM-DD 꼴이어야 한다.`);
  try {
    parseIsoWithOffset(`${raw}${KST_MIDNIGHT}`);
  } catch {
    throw new TrafficArgsError(`${flag} 값 "${raw}" 은 없는 날짜다.`);
  }
  return raw;
}

function readPublisher(raw: string): Publisher {
  const known = Object.keys(PUBLISHER_HOSTS) as Publisher[];
  const found = known.find((publisher) => publisher === raw);
  if (found === undefined) throw new TrafficArgsError(`--post 게시처 "${raw}" 을 모른다. ${known.join("·")} 중 하나여야 한다.`);
  return found;
}

/** 인자가 틀리면 `TrafficArgsError` 를 던진다. */
export function parseTrafficArgs(argv: readonly string[]): TrafficArgs {
  let values;
  try {
    values = parseArgs({
      args: [...argv],
      options: { from: { type: "string" }, to: { type: "string" }, post: { type: "string", multiple: true } },
      strict: true,
    }).values;
  } catch (error) {
    throw new TrafficArgsError(`인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}`);
  }

  const from = readDateArg("--from", values.from);
  const to = readDateArg("--to", values.to);
  if (from > to) throw new TrafficArgsError("--from 이 --to 보다 늦다.");

  const posts: Array<{ publisher: Publisher; at: Date }> = [];
  for (const raw of values.post ?? []) {
    const separator = raw.indexOf("=");
    if (separator < 0) throw new TrafficArgsError(`--post 값 "${raw}" 은 <게시처>=<시각> 꼴이어야 한다.`);
    const publisher = readPublisher(raw.slice(0, separator));
    if (posts.some((post) => post.publisher === publisher)) {
      throw new TrafficArgsError(`--post 게시처 ${publisher} 를 두 번 줬다.`);
    }
    let at: Date;
    try {
      at = parseIsoWithOffset(raw.slice(separator + 1));
    } catch {
      throw new TrafficArgsError(`--post ${publisher} 의 시각을 읽을 수 없다. 오프셋이 든 실제 시각이어야 한다.`);
    }
    posts.push({ publisher, at });
  }
  return { from, to, posts };
}

/** 덮어쓰기 주소가 우선이고 없으면 계정으로 만든 주소다. 계정이 없으면 null 이다. */
export function sqlUrlFor(env: Readonly<Record<string, string | undefined>>): string | null {
  const override = env[TRAFFIC_REPORT_SQL_URL_ENV];
  if (override !== undefined && override !== "") return override;
  const account = env[TRAFFIC_REPORT_ACCOUNT_ENV];
  if (account === undefined || account === "") return null;
  return `${DEFAULT_SQL_URL_BASE}/${encodeURIComponent(account)}/analytics_engine/sql`;
}

/** 끝은 `FORMAT JSON` 이다. */
export function landingQuery(from: Date, to: Date): string {
  const fromSeconds = Math.floor(from.getTime() / 1000);
  const toSeconds = Math.floor(to.getTime() / 1000);
  return (
    "SELECT toUnixTimestamp(timestamp) AS ts, blob1 AS src_class, blob2 AS utm_source, blob3 AS utm_medium, " +
    "blob4 AS utm_campaign, blob7 AS ref_host, _sample_interval AS sample_interval FROM crossfate_landing " +
    `WHERE timestamp >= toDateTime(${fromSeconds}) AND timestamp < toDateTime(${toSeconds}) ` +
    // 앞단이 착지를 한 번씩만 적는지 보려고 우리가 연 것이다.
    "AND blob4 != 'snap-check' " +
    `ORDER BY ts LIMIT ${LANDING_QUERY_ROW_LIMIT} FORMAT JSON`
  );
}

function readNumber(value: unknown): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function readText(row: Record<string, unknown>, key: string, index: number): string {
  const value = row[key];
  if (typeof value !== "string") throw new Error(`data ${index} 번째 줄의 ${key} 칸이 글이 아니다.`);
  return value;
}

/** 본문은 `{ data: [{ ts, src_class, utm_source, utm_medium, utm_campaign, ref_host, sample_interval }] }` 꼴이다. 꼴이 틀리면 던진다. */
export function parseLandingRows(body: unknown): LandingRow[] {
  if (!isRecord(body) || !Array.isArray(body.data)) throw new Error("응답에 data 목록이 없다.");
  return body.data.map((raw: unknown, index: number) => {
    if (!isRecord(raw)) throw new Error(`data ${index} 번째 줄이 객체가 아니다.`);
    const seconds = readNumber(raw.ts);
    if (seconds === null) throw new Error(`data ${index} 번째 줄의 ts 칸이 숫자가 아니다.`);
    const interval = readNumber(raw.sample_interval);
    return {
      at: new Date(seconds * 1000),
      srcClass: readText(raw, "src_class", index),
      utmSource: readText(raw, "utm_source", index),
      utmMedium: readText(raw, "utm_medium", index),
      utmCampaign: readText(raw, "utm_campaign", index),
      refHost: readText(raw, "ref_host", index),
      weight: interval !== null && interval >= 1 ? interval : 1,
    };
  });
}

export interface SrcCounts {
  bySrc: Record<SrcClass, number>;
  total: number;
  identified: number;
  unknownPercent: number | null;
}

/** KST 날짜이고 end 는 그 주 마지막 날이다. */
export interface WeekRow extends SrcCounts {
  start: string;
  end: string;
}

export interface BreakdownRow {
  srcClass: "share" | "post";
  utmSource: string;
  utmCampaign: string;
  count: number;
}

export interface PostRow {
  publisher: Publisher;
  at: Date;
  postLandings: number;
  referralLandings: number;
}

export interface TrafficReport {
  from: string;
  to: string;
  weeks: WeekRow[];
  total: SrcCounts;
  breakdown: BreakdownRow[];
  posts: PostRow[];
}

function emptyCounts(): Record<SrcClass, number> {
  return { share: 0, post: 0, search_google: 0, search_naver: 0, search_other: 0, ai: 0, referral: 0, unknown: 0 };
}

function srcClassOf(row: LandingRow): SrcClass {
  return (SRC_CLASSES as readonly string[]).includes(row.srcClass) ? (row.srcClass as SrcClass) : "unknown";
}

function toSrcCounts(bySrc: Record<SrcClass, number>): SrcCounts {
  const total = SRC_CLASSES.reduce((sum, key) => sum + bySrc[key], 0);
  return {
    bySrc,
    total,
    identified: total - bySrc.unknown,
    // 정수 산술로 먼저 반올림해 부동소수점 오차가 소수 한 자리에 끼지 않게 한다.
    unknownPercent: total === 0 ? null : Math.round((bySrc.unknown * 1000) / total) / 10,
  };
}

/** 기간은 `[from 00:00 KST, to 다음 날 00:00 KST)` 다. KST 는 서머타임이 없어 하루가 늘 24시간이다. */
function periodOf(args: TrafficArgs): { start: number; endExclusive: number } {
  return {
    start: parseIsoWithOffset(`${args.from}${KST_MIDNIGHT}`).getTime(),
    endExclusive: parseIsoWithOffset(`${args.to}${KST_MIDNIGHT}`).getTime() + DAY_MS,
  };
}

function kstDate(ms: number): string {
  return formatKst(new Date(ms)).slice(0, 10);
}

function compareText(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** 몸체는 가중치(sample_interval)를 합해 센다. */
export function buildTrafficReport(rows: readonly LandingRow[], args: TrafficArgs): TrafficReport {
  const { start, endExclusive } = periodOf(args);
  const weekCount = Math.ceil((endExclusive - start) / WEEK_MS);
  const weekCounts = Array.from({ length: weekCount }, emptyCounts);
  const totalCounts = emptyCounts();
  const breakdownByKey = new Map<string, BreakdownRow>();

  for (const row of rows) {
    const at = row.at.getTime();
    if (at < start || at >= endExclusive) continue;
    const srcClass = srcClassOf(row);
    const week = weekCounts[Math.floor((at - start) / WEEK_MS)];
    if (week === undefined) continue;
    week[srcClass] += row.weight;
    totalCounts[srcClass] += row.weight;

    if (srcClass === "share" || srcClass === "post") {
      const key = JSON.stringify([srcClass, row.utmSource, row.utmCampaign]);
      const entry = breakdownByKey.get(key);
      if (entry === undefined) {
        breakdownByKey.set(key, { srcClass, utmSource: row.utmSource, utmCampaign: row.utmCampaign, count: row.weight });
      } else {
        entry.count += row.weight;
      }
    }
  }

  const weeks = weekCounts.map((bySrc, index) => ({
    start: kstDate(start + index * WEEK_MS),
    end: kstDate(Math.min(start + (index + 1) * WEEK_MS, endExclusive) - DAY_MS),
    ...toSrcCounts(bySrc),
  }));

  const breakdown = [...breakdownByKey.values()].sort(
    (a, b) =>
      b.count - a.count ||
      compareText(`${a.srcClass} ${a.utmSource} ${a.utmCampaign}`, `${b.srcClass} ${b.utmSource} ${b.utmCampaign}`),
  );

  const posts = args.posts.map(({ publisher, at }) => {
    const windowStart = at.getTime();
    const windowEnd = windowStart + POST_WINDOW_MS;
    const hosts: readonly string[] = PUBLISHER_HOSTS[publisher];
    let postLandings = 0;
    let referralLandings = 0;
    for (const row of rows) {
      const rowAt = row.at.getTime();
      if (rowAt < windowStart || rowAt >= windowEnd) continue;
      if (row.srcClass === "post" && row.utmSource === publisher) postLandings += row.weight;
      else if (row.srcClass === "referral" && hosts.includes(row.refHost)) referralLandings += row.weight;
    }
    return { publisher, at, postLandings, referralLandings };
  });

  return { from: args.from, to: args.to, weeks, total: toSrcCounts(totalCounts), breakdown, posts };
}

function percentText(percent: number | null): string {
  return percent === null ? "-" : `${percent.toFixed(1)}%`;
}

function countsText(counts: SrcCounts): string {
  const perSrc = SRC_CLASSES.map((key) => `${key}=${counts.bySrc[key]}`).join(" ");
  return `전체 ${counts.total}  확인 ${counts.identified}  unknown ${percentText(counts.unknownPercent)}  ${perSrc}`;
}

/** 몸체는 끝 줄에 `{"record":"traffic_report",…}` JSON 을 낸다. */
export function formatTrafficReport(report: TrafficReport, ranAt: Date): string[] {
  const lines = [`기간 ${report.from} ~ ${report.to} (KST)  실행 ${formatKst(ranAt)}`];
  for (const week of report.weeks) lines.push(`주 ${week.start} ~ ${week.end}  ${countsText(week)}`);
  lines.push(`기간 합계  ${countsText(report.total)}`);

  lines.push("출처 나눔");
  if (report.breakdown.length === 0) lines.push("  없음");
  for (const row of report.breakdown) lines.push(`  ${row.srcClass} ${row.utmSource} ${row.utmCampaign}  ${row.count}`);

  if (report.posts.length > 0) {
    lines.push("게시처별 게시 뒤 7일 착지");
    for (const post of report.posts) {
      lines.push(`  ${post.publisher} ${formatKst(post.at)}  post ${post.postLandings}  referral ${post.referralLandings}`);
    }
  }

  lines.push(
    JSON.stringify({
      record: "traffic_report",
      from: report.from,
      to: report.to,
      ranAt: formatKst(ranAt),
      weeks: report.weeks,
      total: report.total,
      breakdown: report.breakdown,
      posts: report.posts.map((post) => ({ ...post, at: formatKst(post.at) })),
    }),
  );
  return lines;
}

/** 조회 범위는 기간과 모든 게시 창을 덮는 가장 이른 시각부터 가장 늦은 시각까지다. */
function queryRangeOf(args: TrafficArgs): { from: Date; to: Date } {
  const { start, endExclusive } = periodOf(args);
  let from = start;
  let to = endExclusive;
  for (const post of args.posts) {
    from = Math.min(from, post.at.getTime());
    to = Math.max(to, post.at.getTime() + POST_WINDOW_MS);
  }
  return { from: new Date(from), to: new Date(to) };
}

/** Cloudflare 오류 본문에서 오류 코드만 읽는다. 꼴이 다르면 빈 목록이다. */
function cloudflareCodes(text: string): string[] {
  try {
    const parsed: unknown = JSON.parse(text);
    if (!isRecord(parsed) || !Array.isArray(parsed.errors)) return [];
    return parsed.errors.flatMap((error: unknown) =>
      isRecord(error) && typeof error.code === "number" ? [String(error.code)] : [],
    );
  } catch {
    return [];
  }
}

/** 몸체는 자격이 없으면 요청을 보내지 않고 종료 코드 2 로 끝난다. */
export async function runTrafficReport(options: {
  argv: readonly string[];
  env: Readonly<Record<string, string | undefined>>;
  fetch: typeof fetch;
  log(line: string): void;
  now: Date;
}): Promise<{ exitCode: 0 | 1 | 2; requests: number }> {
  const { argv, env, log, now } = options;

  let args: TrafficArgs;
  try {
    args = parseTrafficArgs(argv);
  } catch (error) {
    if (!(error instanceof TrafficArgsError)) throw error;
    log(`traffic_report_args_invalid ${error.message}`);
    log(TRAFFIC_REPORT_USAGE);
    return { exitCode: 2, requests: 0 };
  }

  const account = env[TRAFFIC_REPORT_ACCOUNT_ENV];
  const token = env[TRAFFIC_REPORT_TOKEN_ENV];
  const url = sqlUrlFor(env);
  if (account === undefined || account === "" || token === undefined || token === "" || url === null) {
    log(`traffic_report_credentials_missing ${TRAFFIC_REPORT_ACCOUNT_ENV} 와 ${TRAFFIC_REPORT_TOKEN_ENV} 가 둘 다 필요하다.`);
    return { exitCode: 2, requests: 0 };
  }

  const range = queryRangeOf(args);
  let response: Response;
  try {
    response = await options.fetch(url, {
      method: "POST",
      headers: { authorization: `Bearer ${token}` },
      body: landingQuery(range.from, range.to),
    });
  } catch {
    // 오류 메시지에 요청 정보가 실릴 수 있어 적지 않는다.
    log("traffic_report_failed reason=request_error");
    return { exitCode: 1, requests: 1 };
  }

  let text = "";
  try {
    text = await response.text();
  } catch {
    // 본문을 읽지 못하면 아래에서 상태나 본문 꼴 오류로 끝난다.
  }

  if (!response.ok) {
    const codes = cloudflareCodes(text);
    log(`traffic_report_failed status=${response.status} codes=${codes.length > 0 ? codes.join(",") : "-"}`);
    return { exitCode: 1, requests: 1 };
  }

  let rows: LandingRow[];
  try {
    rows = parseLandingRows(JSON.parse(text));
  } catch {
    log(`traffic_report_failed status=${response.status} reason=body_invalid`);
    return { exitCode: 1, requests: 1 };
  }
  if (rows.length >= LANDING_QUERY_ROW_LIMIT) {
    log(`traffic_report_failed status=${response.status} reason=truncated rows=${rows.length} 기간을 나눠 다시 돌려야 한다.`);
    return { exitCode: 1, requests: 1 };
  }

  for (const line of formatTrafficReport(buildTrafficReport(rows, args), now)) log(line);
  return { exitCode: 0, requests: 1 };
}
