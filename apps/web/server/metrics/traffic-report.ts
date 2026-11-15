/* eslint-disable @typescript-eslint/no-unused-vars -- 몸체는 TASK-2 가 채우는 스텁 */
/**
 * 착지 기록을 Analytics Engine SQL API 로 읽어 유입 분류별 주간 보고를 만드는 모듈이다 (ADR-0034 6절).
 * ops 스크립트가 Node 로 직접 읽으므로 상대 경로에 `.ts` 확장자를 쓰고 타입만 `import type` 으로 가져온다.
 *
 * 지금은 스텁이라 함수가 칸마다 기본값을 낸다. 상수는 설계 원문 값이다.
 */

import type { SrcClass } from "../../lib/traffic/landing-classify.ts";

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

/** 인자가 틀리면 `TrafficArgsError` 를 던진다. */
export function parseTrafficArgs(argv: readonly string[]): TrafficArgs {
  return { from: "", to: "", posts: [] };
}

/** 덮어쓰기 주소가 우선이고 없으면 계정으로 만든 주소다. 계정이 없으면 null 이다. */
export function sqlUrlFor(env: Readonly<Record<string, string | undefined>>): string | null {
  return null;
}

/** 끝은 `FORMAT JSON` 이다. */
export function landingQuery(from: Date, to: Date): string {
  return "";
}

/** 본문은 `{ data: [{ ts, src_class, utm_source, utm_medium, utm_campaign, ref_host, sample_interval }] }` 꼴이다. 꼴이 틀리면 던진다. */
export function parseLandingRows(body: unknown): LandingRow[] {
  return [];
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

/** 몸체는 가중치(sample_interval)를 합해 센다. */
export function buildTrafficReport(rows: readonly LandingRow[], args: TrafficArgs): TrafficReport {
  return {
    from: args.from,
    to: args.to,
    weeks: [],
    total: {
      bySrc: {
        share: 0,
        post: 0,
        search_google: 0,
        search_naver: 0,
        search_other: 0,
        ai: 0,
        referral: 0,
        unknown: 0,
      },
      total: 0,
      identified: 0,
      unknownPercent: null,
    },
    breakdown: [],
    posts: [],
  };
}

/** 몸체는 끝 줄에 `{"record":"traffic_report",…}` JSON 을 낸다. */
export function formatTrafficReport(report: TrafficReport, ranAt: Date): string[] {
  return [];
}

/** 몸체는 자격이 없으면 요청을 보내지 않고 종료 코드 2 로 끝난다. */
export async function runTrafficReport(options: {
  argv: readonly string[];
  env: Readonly<Record<string, string | undefined>>;
  fetch: typeof fetch;
  log(line: string): void;
  now: Date;
}): Promise<{ exitCode: 0 | 1 | 2; requests: number }> {
  return { exitCode: 0, requests: 0 };
}
