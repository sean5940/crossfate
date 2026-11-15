// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import { runTrafficReport } from "../traffic-report";

const TOKEN = "cf-unit-token-9876543210";
const NOW = new Date("2026-12-16T09:00:00+09:00");
const ARGV = ["--from", "2026-12-01", "--to", "2026-12-14"];
const FULL_ENV = { CLOUDFLARE_ACCOUNT_ID: "unit-account", CLOUDFLARE_API_TOKEN: TOKEN };

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}

function dataRows(count: number) {
  return Array.from({ length: count }, () => ({
    ts: Date.parse("2026-12-02T10:00:00+09:00") / 1000,
    src_class: "unknown",
    utm_source: "",
    utm_medium: "",
    utm_campaign: "",
    ref_host: "",
    sample_interval: 1,
  }));
}

async function run(
  fetchImpl: typeof fetch,
  options: { argv?: string[]; env?: Record<string, string | undefined> } = {},
) {
  const logs: string[] = [];
  const result = await runTrafficReport({
    argv: options.argv ?? ARGV,
    env: options.env ?? FULL_ENV,
    fetch: fetchImpl,
    log: (line) => logs.push(line),
    now: NOW,
  });
  return { result, logs };
}

describe("요청을 보내기 전 종료", () => {
  it.each([
    [
      "계정이 비어 있고 시험 서버 주소와 토큰이 있음",
      { CLOUDFLARE_ACCOUNT_ID: "", CLOUDFLARE_API_TOKEN: TOKEN, TRAFFIC_REPORT_SQL_URL: "http://127.0.0.1:1/sql" },
    ],
    ["토큰이 없음", { CLOUDFLARE_ACCOUNT_ID: "unit-account" }],
    ["시험 서버 주소만 있음", { TRAFFIC_REPORT_SQL_URL: "http://127.0.0.1:1/sql" }],
  ])("%s 이면 fetch 를 한 번도 부르지 않고 자격 없음 줄과 함께 종료 코드 2 로 끝난다", async (_label, env) => {
    const fetchMock = vi.fn<typeof fetch>();

    const { result, logs } = await run(fetchMock, { env });

    expect(fetchMock).not.toHaveBeenCalled();
    expect(result).toEqual({ exitCode: 2, requests: 0 });
    expect(logs.some((line) => line.includes("traffic_report_credentials_missing"))).toBe(true);
  });

  it("인자가 틀리면 자격이 있어도 fetch 를 한 번도 부르지 않고 사용법 줄과 함께 종료 코드 2 로 끝난다", async () => {
    const fetchMock = vi.fn<typeof fetch>();

    const { result, logs } = await run(fetchMock, { argv: ["--from", "2026-12-01"] });

    expect(fetchMock).not.toHaveBeenCalled();
    expect(result).toEqual({ exitCode: 2, requests: 0 });
    expect(logs.at(-1)).toMatch(/^사용: node apps\/web\/scripts\/ops\/traffic-report\.ts /);
  });
});

describe("조회 실패", () => {
  it("HTTP 403 이면 상태와 Cloudflare 오류 코드만 적고 종료 코드 1 로 끝난다", async () => {
    const fetchMock = vi.fn<typeof fetch>(async () =>
      jsonResponse({ success: false, errors: [{ code: 10000, message: `Authentication error ${TOKEN}` }] }, 403),
    );

    const { result, logs } = await run(fetchMock);

    expect(result).toEqual({ exitCode: 1, requests: 1 });
    expect(logs).toEqual(["traffic_report_failed status=403 codes=10000"]);
  });

  it("fetch 가 토큰이 든 오류를 던져도 토큰을 적지 않고 종료 코드 1 로 끝난다", async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => {
      throw new Error(`connect failed for Bearer ${TOKEN}`);
    });

    const { result, logs } = await run(fetchMock);

    expect(result).toEqual({ exitCode: 1, requests: 1 });
    expect(logs).toHaveLength(1);
    expect(logs.some((line) => line.includes(TOKEN))).toBe(false);
  });

  it("응답 줄이 10000 개이면 잘렸을 수 있다고 보고 종료 코드 1 로 끝나고 9999 개는 정상으로 끝난다", async () => {
    const truncated = await run(vi.fn<typeof fetch>(async () => jsonResponse({ data: dataRows(10000) })));
    const complete = await run(vi.fn<typeof fetch>(async () => jsonResponse({ data: dataRows(9999) })));

    expect(truncated.result.exitCode).toBe(1);
    expect(truncated.logs.join("\n")).toContain("reason=truncated");
    expect(complete.result.exitCode).toBe(0);
  });

  it("본문에 data 목록이 없으면 종료 코드 1 로 끝나고 보고 줄을 내지 않는다", async () => {
    const { result, logs } = await run(vi.fn<typeof fetch>(async () => jsonResponse({ meta: [] })));

    expect(result).toEqual({ exitCode: 1, requests: 1 });
    expect(logs).toEqual(["traffic_report_failed status=200 reason=body_invalid"]);
  });
});
