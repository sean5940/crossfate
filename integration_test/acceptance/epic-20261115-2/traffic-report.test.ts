// @vitest-environment node
/**
 * 보고 스크립트 인수 시험이다(TC-epic-20261115-2-012·013, ADR-0034 2.5).
 * `node:http` 시험 서버를 127.0.0.1 빈 포트에 띄워 `runTrafficReport` 가 보내는 요청을 기록하고
 * 정한 줄을 돌려준다. Cloudflare API 에는 닿지 않는다.
 */
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  POST_WINDOW_MS,
  PUBLISHER_HOSTS,
  TrafficArgsError,
  parseTrafficArgs,
  runTrafficReport,
} from "@/server/metrics/traffic-report";

const TEST_CF_TOKEN = "cf-test-token-0123456789";
const NOW = new Date("2026-12-16T09:00:00+09:00");

interface RecordedRequest {
  method: string | undefined;
  path: string | undefined;
  authorization: string | undefined;
  body: string;
}

interface ServerRow {
  ts: number;
  src_class: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  ref_host: string;
  sample_interval: number | string;
}

const unixSeconds = (iso: string) => Date.parse(iso) / 1000;

function serverRow(at: string, srcClass: string, extra: Partial<Omit<ServerRow, "ts" | "src_class">> = {}): ServerRow {
  return {
    ts: unixSeconds(at),
    src_class: srcClass,
    utm_source: "",
    utm_medium: "",
    utm_campaign: "",
    ref_host: "",
    sample_interval: 1,
    ...extra,
  };
}

let server: Server;
let serverUrl = "";
let served: ServerRow[] = [];
const requests: RecordedRequest[] = [];

beforeAll(async () => {
  server = createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer) => chunks.push(chunk));
    req.on("end", () => {
      requests.push({
        method: req.method,
        path: req.url,
        authorization: req.headers.authorization,
        body: Buffer.concat(chunks).toString("utf8"),
      });
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ meta: [], data: served, rows: served.length }));
    });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  serverUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}/sql`;
});

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

/** 시험 서버 기록을 비우고 서버가 돌려줄 줄을 정한다. */
function serve(rows: ServerRow[]) {
  requests.length = 0;
  served = rows;
}

async function runReport(argv: string[], envOverride?: Record<string, string | undefined>) {
  const logs: string[] = [];
  const result = await runTrafficReport({
    argv,
    env: envOverride ?? {
      CLOUDFLARE_ACCOUNT_ID: "test-account",
      CLOUDFLARE_API_TOKEN: TEST_CF_TOKEN,
      TRAFFIC_REPORT_SQL_URL: serverUrl,
    },
    fetch: globalThis.fetch,
    log: (line) => logs.push(line),
    now: NOW,
  });
  return { result, logs };
}

function lastJson(logs: string[]): Record<string, unknown> | undefined {
  try {
    return JSON.parse(logs.at(-1) ?? "") as Record<string, unknown>;
  } catch {
    return undefined;
  }
}

/** SQL 본문의 `toDateTime(<초>)` 둘을 읽는다. 앞이 시작, 뒤가 끝이다. */
function queryRange(body: string): number[] {
  return [...body.matchAll(/toDateTime\((\d+)\)/g)].map((match) => Number(match[1]));
}

describe("TC-epic-20261115-2-012 주별 출처 표", () => {
  const FIRST_WEEK = [
    serverRow("2026-12-01T00:10:00+09:00", "share", { utm_source: "kakao", utm_medium: "share", utm_campaign: "match" }),
    serverRow("2026-12-03T12:00:00+09:00", "share", { utm_source: "kakao", utm_medium: "share", utm_campaign: "match" }),
    serverRow("2026-12-05T08:00:00+09:00", "share", { utm_source: "kakao", utm_medium: "share", utm_campaign: "match" }),
    serverRow("2026-12-02T10:00:00+09:00", "search_google", { ref_host: "www.google.com", sample_interval: 10 }),
    serverRow("2026-12-04T10:00:00+09:00", "search_google", { ref_host: "www.google.com", sample_interval: "10" }),
    serverRow("2026-12-01T09:00:00+09:00", "unknown"),
    serverRow("2026-12-02T09:00:00+09:00", "unknown"),
    serverRow("2026-12-04T09:00:00+09:00", "unknown"),
    serverRow("2026-12-06T09:00:00+09:00", "unknown"),
    serverRow("2026-12-07T23:59:59+09:00", "unknown"),
  ];
  const SECOND_WEEK = [
    serverRow("2026-12-09T10:00:00+09:00", "post", { utm_source: "disquiet", utm_medium: "post", utm_campaign: "maker" }),
    serverRow("2026-12-10T10:00:00+09:00", "post", { utm_source: "disquiet", utm_medium: "post", utm_campaign: "maker" }),
    serverRow("2026-12-11T10:00:00+09:00", "post", { utm_source: "disquiet", utm_medium: "post", utm_campaign: "maker" }),
    serverRow("2026-12-12T10:00:00+09:00", "post", { utm_source: "disquiet", utm_medium: "post", utm_campaign: "maker" }),
    serverRow("2026-12-08T00:30:00+09:00", "unknown"),
    serverRow("2026-12-10T09:00:00+09:00", "unknown"),
    serverRow("2026-12-12T09:00:00+09:00", "unknown"),
    serverRow("2026-12-14T09:00:00+09:00", "unknown"),
  ];
  const ARGV = ["--from", "2026-12-01", "--to", "2026-12-14"];
  const NO_COUNT = { share: 0, post: 0, search_google: 0, search_naver: 0, search_other: 0, ai: 0, referral: 0, unknown: 0 };

  it("TC-epic-20261115-2-012 자격이 있으면 요청 한 번으로 가중한 주별 출처 표와 unknown 비율과 출처 나눔을 낸다", async () => {
    serve([...FIRST_WEEK, ...SECOND_WEEK]);

    const { result, logs } = await runReport(ARGV);

    expect(result.exitCode).toBe(0);
    expect(result.requests).toBe(1);
    expect(requests).toHaveLength(1);
    const sent = requests[0];
    expect(sent?.method).toBe("POST");
    expect(sent?.authorization).toBe(`Bearer ${TEST_CF_TOKEN}`);
    expect(sent?.body).toContain("crossfate_landing");
    expect(sent?.body).toContain("_sample_interval");
    expect(sent?.body).toContain(`toDateTime(${unixSeconds("2026-12-01T00:00:00+09:00")})`);
    expect(sent?.body).toContain(`toDateTime(${unixSeconds("2026-12-15T00:00:00+09:00")})`);

    const report = lastJson(logs) as {
      record: string;
      weeks: Array<{ start: string; end: string; bySrc: Record<string, number>; total: number; identified: number; unknownPercent: number | null }>;
      total: { total: number; identified: number; unknownPercent: number | null };
      breakdown: Array<{ srcClass: string; utmSource: string; utmCampaign: string; count: number }>;
      posts: unknown[];
    };
    expect(report?.record).toBe("traffic_report");
    expect(report.weeks).toHaveLength(2);
    const [first, second] = report.weeks;
    expect(first?.start).toBe("2026-12-01");
    expect(first?.end).toBe("2026-12-07");
    expect(first?.bySrc).toEqual({ ...NO_COUNT, share: 3, search_google: 20, unknown: 5 });
    expect(first?.total).toBe(28);
    expect(first?.identified).toBe(23);
    expect(first?.unknownPercent).toBe(17.9);
    expect(second?.start).toBe("2026-12-08");
    expect(second?.end).toBe("2026-12-14");
    expect(second?.bySrc).toEqual({ ...NO_COUNT, post: 4, unknown: 4 });
    expect(second?.total).toBe(8);
    expect(second?.identified).toBe(4);
    expect(second?.unknownPercent).toBe(50);
    expect(report.total.total).toBe(36);
    expect(report.total.identified).toBe(27);
    expect(report.total.unknownPercent).toBe(25);
    expect(report.breakdown).toHaveLength(2);
    expect(report.breakdown).toEqual(
      expect.arrayContaining([
        { srcClass: "share", utmSource: "kakao", utmCampaign: "match", count: 3 },
        { srcClass: "post", utmSource: "disquiet", utmCampaign: "maker", count: 4 },
      ]),
    );
    expect(report.posts).toEqual([]);
    const humanLines = logs.slice(0, -1).join("\n");
    for (const percent of ["17.9", "50.0", "25.0"]) expect(humanLines).toContain(percent);
    expect(logs.some((line) => line.includes(TEST_CF_TOKEN))).toBe(false);
  });

  it("TC-epic-20261115-2-012 토큰이 없거나 비면 요청을 보내지 않고 자격 없음 줄을 낸 채 0 이 아닌 코드로 끝난다", async () => {
    serve([...FIRST_WEEK, ...SECOND_WEEK]);
    const withoutToken = { CLOUDFLARE_ACCOUNT_ID: "test-account", TRAFFIC_REPORT_SQL_URL: serverUrl };
    const emptyToken = { ...withoutToken, CLOUDFLARE_API_TOKEN: "" };

    for (const [label, env] of [
      ["토큰 키 없음", withoutToken],
      ["토큰이 빈 문자열", emptyToken],
    ] as const) {
      requests.length = 0;
      const { result, logs } = await runReport(ARGV, env);

      expect(requests, `${label} 시험 서버가 받은 요청`).toHaveLength(0);
      expect(result.requests, `${label} 반환 requests`).toBe(0);
      expect(result.exitCode, `${label} 종료 코드`).not.toBe(0);
      expect(
        logs.some((line) => line.includes("traffic_report_credentials_missing")),
        `${label} 자격 없음 줄`,
      ).toBe(true);
    }
  });
});

describe("TC-epic-20261115-2-013 게시처별 7일 착지", () => {
  const POST_ARGV = ["--from", "2026-12-08", "--to", "2026-12-14", "--post", "disquiet=2026-12-08T10:00:00+09:00"];
  const ROWS = [
    serverRow("2026-12-08T09:59:00+09:00", "post", { utm_source: "disquiet", utm_medium: "post", utm_campaign: "maker" }),
    serverRow("2026-12-08T10:00:00+09:00", "post", { utm_source: "disquiet", utm_medium: "post", utm_campaign: "maker" }),
    serverRow("2026-12-15T09:59:00+09:00", "post", { utm_source: "disquiet", utm_medium: "post", utm_campaign: "maker" }),
    serverRow("2026-12-15T10:00:00+09:00", "post", { utm_source: "disquiet", utm_medium: "post", utm_campaign: "maker" }),
    serverRow("2026-12-10T12:00:00+09:00", "referral", { ref_host: "disquiet.io" }),
    serverRow("2026-12-09T12:00:00+09:00", "post", { utm_source: "geeknews", utm_medium: "post", utm_campaign: "maker" }),
    serverRow("2026-12-09T13:00:00+09:00", "referral", { ref_host: "news.hada.io" }),
    serverRow("2026-12-16T12:00:00+09:00", "referral", { ref_host: "www.disquiet.io" }),
  ];

  it("TC-epic-20261115-2-013 조회 범위가 게시 창을 덮고 게시 시각부터 7일 안의 착지만 센다", async () => {
    expect(POST_WINDOW_MS).toBe(604800000);
    expect(PUBLISHER_HOSTS.disquiet).toContain("disquiet.io");
    serve(ROWS);

    const { result, logs } = await runReport(POST_ARGV);

    expect(result.exitCode).toBe(0);
    expect(requests).toHaveLength(1);
    const [start, end] = queryRange(requests[0]?.body ?? "");
    expect(start).toBeLessThanOrEqual(unixSeconds("2026-12-08T00:00:00+09:00"));
    expect(end).toBeGreaterThanOrEqual(unixSeconds("2026-12-15T10:00:00+09:00"));
    const report = lastJson(logs) as { posts: Array<{ publisher: string; postLandings: number; referralLandings: number }> };
    expect(report?.posts).toHaveLength(1);
    expect(report.posts[0]?.publisher).toBe("disquiet");
    expect(report.posts[0]?.postLandings).toBe(2);
    expect(report.posts[0]?.referralLandings).toBe(1);
  });

  it("TC-epic-20261115-2-013 주지 않은 게시처 geeknews·x 는 JSON 에도 사람이 읽는 줄에도 게시처 줄이 없다", async () => {
    expect(POST_WINDOW_MS).toBe(604800000);
    expect(PUBLISHER_HOSTS.disquiet).toContain("disquiet.io");
    serve(ROWS);

    const { result, logs } = await runReport(POST_ARGV);

    expect(result.exitCode).toBe(0);
    expect(requests).toHaveLength(1);
    const report = lastJson(logs) as { posts: Array<{ publisher: string }> };
    expect(report?.posts.map((row) => row.publisher)).toEqual(["disquiet"]);
    // 게시처 줄의 모양은 원문이 정하지 않았다. 출처 나눔 줄은 utm 캠페인 이름을 함께 적으므로(maker) 그 줄은 뺀다.
    const humanLines = logs.slice(0, -1);
    for (const publisherLine of humanLines.filter((line) => line.includes("geeknews"))) {
      expect(publisherLine).toContain("maker");
    }
    for (const host of [...PUBLISHER_HOSTS.geeknews, ...PUBLISHER_HOSTS.x]) {
      expect(
        humanLines.some((line) => line.includes(host)),
        `사람이 읽는 줄에 ${host}`,
      ).toBe(false);
    }
    expect(humanLines.some((line) => /(^|\s)x(\s|:|=|$)/.test(line))).toBe(false);
  });

  it("TC-epic-20261115-2-013 게시처를 두 번 주거나 모르는 게시처이거나 오프셋 없는 시각이면 인자 오류를 던진다", () => {
    const base = ["--from", "2026-12-08", "--to", "2026-12-14"];

    expect(() => parseTrafficArgs([...base, "--post", "disquiet=2026-12-08T10:00:00+09:00", "--post", "disquiet=2026-12-09T10:00:00+09:00"])).toThrow(TrafficArgsError);
    expect(() => parseTrafficArgs([...base, "--post", "naver=2026-12-08T10:00:00+09:00"])).toThrow(TrafficArgsError);
    expect(() => parseTrafficArgs([...base, "--post", "disquiet=2026-12-08T10:00:00"])).toThrow(TrafficArgsError);
  });
});
