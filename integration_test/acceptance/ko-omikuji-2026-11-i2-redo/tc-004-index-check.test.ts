// @vitest-environment node
/**
 * TC-ko-omikuji-2026-11-i2-redo-004: 운영 확인 CLI 가 두 파일을 두 user-agent 로 쿠키 없이 요청하고 403 이나 urlset 없는 사이트맵을 문제로 낸다.
 *
 * `runIndexCheck` 에 가짜 fetcher(`support/fetcher.ts`)를 넘긴다. 네트워크를 쓰지 않는다.
 * 정상 묶음과 거절 묶음(사이트맵이 `curl/8.7.1` 에만 403)을 따로 돈다. 요청 기록 단언을 먼저 두어 스텁 위에서는 그 자리에서 red 다.
 */

import { describe, expect, it } from "vitest";

import { runIndexCheck } from "@/scripts/ops/seo-index-check";

import { CHECK_USER_AGENTS, ORIGIN, SITEMAP_URL } from "./support/constants";
import { fakeFetcher, healthyResponses, pathOfUrl, rejectSitemapForCurl, type FetchRecord } from "./support/fetcher";

const CHECKED_ON = "2026-12-13";

/** 두 파일이 두 user-agent 로 각각 한 번 이상 요청됐는지와 쿠키를 넘긴 요청을 본다. 빠진 조합을 글로 낸다. */
function missingRequests(records: readonly FetchRecord[]): string[] {
  const missing: string[] = [];
  for (const path of ["/robots.txt", "/sitemap.xml"]) {
    for (const userAgent of CHECK_USER_AGENTS) {
      if (!records.some((r) => pathOfUrl(r.url) === path && r.userAgent === userAgent)) missing.push(`${path} ${userAgent}`);
    }
  }
  return missing;
}

function cookieRequests(records: readonly FetchRecord[]): string[] {
  return records.filter((r) => /cookie/i.test(JSON.stringify(r.extra))).map((r) => r.url);
}

describe("운영 확인 CLI", () => {
  it("TC-ko-omikuji-2026-11-i2-redo-004 정상 응답 묶음이면 두 파일을 두 user-agent 로 쿠키 없이 요청하고 문제를 내지 않는다", async () => {
    const { fetcher, records } = fakeFetcher(healthyResponses());

    const result = await runIndexCheck(ORIGIN, fetcher, CHECKED_ON);

    expect(missingRequests(records), "요청 기록에 없는 파일·user-agent 조합").toEqual([]);
    expect(cookieRequests(records), "쿠키를 넘긴 요청").toEqual([]);
    expect(result.problems.map((p) => `${p.url} ${p.reason}`), "정상 묶음의 문제").toEqual([]);
  });

  it("TC-ko-omikuji-2026-11-i2-redo-004 사이트맵이 curl user-agent 에만 403 이면 그 주소의 status 문제를 내고 rows 에 403 을 적는다", async () => {
    const { fetcher, records } = fakeFetcher(healthyResponses(), rejectSitemapForCurl);

    const result = await runIndexCheck(ORIGIN, fetcher, CHECKED_ON);

    expect(missingRequests(records), "요청 기록에 없는 파일·user-agent 조합").toEqual([]);
    expect(cookieRequests(records), "쿠키를 넘긴 요청").toEqual([]);
    const statusProblems = result.problems.filter((p) => p.url === SITEMAP_URL && p.reason === "status");
    expect(statusProblems.length, `사이트맵 status 문제 수(전체 ${JSON.stringify(result.problems)})`).toBeGreaterThan(0);
    expect(
      result.rows.some((row) => row.includes("sitemap.xml") && row.includes("403")),
      `rows 에 사이트맵 403 줄(${JSON.stringify(result.rows)})`,
    ).toBe(true);
  });
});
