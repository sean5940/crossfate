// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import { crawlQuery, formatCrawlReport, main, parseCrawlRows, type CrawlRow } from "../crawl-report";

const ROWS: CrawlRow[] = [
  { crawler: "naver", verified: "1", status: "200", path: "/age", hits: 3, last: 1_798_182_000 },
  { crawler: "naver", verified: "0", status: "404", path: "/old", hits: 1, last: 1_798_185_600 },
  { crawler: "google", verified: "1", status: "200", path: "/en", hits: 9, last: 1_798_100_000 },
];
const ENV = { CLOUDFLARE_ACCOUNT_ID: "acc", CLOUDFLARE_API_TOKEN: "tok" };

describe("로봇 방문 보고", () => {
  it("한국 날짜로 기간을 자르고 끝날을 넣는다", () => {
    const query = crawlQuery("2026-12-25", "2026-12-25");
    const start = Date.parse("2026-12-25T00:00:00+09:00") / 1000;
    expect(query).toContain(`toDateTime(${start})`);
    expect(query).toContain(`toDateTime(${start + 86_400})`);
    expect(query).toContain("FROM crossfate_crawl");
  });

  it("많이 읽은 로봇부터 적고 확인된 횟수와 상태를 함께 적는다", () => {
    const lines = formatCrawlReport(ROWS);
    expect(lines[0]).toMatch(/^google {2}읽음 9 /);
    const naver = lines.find((line) => line.startsWith("naver"));
    expect(naver).toContain("읽음 4");
    expect(naver).toContain("주소 2개");
    expect(naver).toContain("확인된 로봇 3");
    expect(naver).toContain("200=3 404=1");
  });

  it("로봇 하나를 고르면 그 로봇만 적고 없으면 없다고 적는다", () => {
    expect(formatCrawlReport(ROWS, "naver").some((line) => line.startsWith("google"))).toBe(false);
    expect(formatCrawlReport(ROWS, "daum")).toEqual(["daum 기록 없음"]);
    expect(formatCrawlReport([])).toEqual(["기록 없음"]);
  });

  it("응답 꼴이 다르면 던진다", () => {
    expect(() => parseCrawlRows({})).toThrow("data 목록이 없다");
    expect(parseCrawlRows({ data: [{ crawler: "bing", verified: "1", status: "200", path: "/", hits: "2", last: "5" }] })).toEqual([
      { crawler: "bing", verified: "1", status: "200", path: "/", hits: 2, last: 5 },
    ]);
  });

  it("인자가 틀리거나 자격이 없으면 묻지 않고 2 로 끝난다", async () => {
    const fetcher = vi.fn();
    expect((await main(["--from", "2026-13-01", "--to", "2026-12-25"], ENV, fetcher)).exitCode).toBe(2);
    expect((await main(["--from", "2026-12-26", "--to", "2026-12-25"], ENV, fetcher)).exitCode).toBe(2);
    expect((await main(["--from", "2026-12-25", "--to", "2026-12-25"], {}, fetcher)).exitCode).toBe(2);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("조회가 실패하면 1 로 끝나고 토큰을 줄에 적지 않는다", async () => {
    const result = await main(["--from", "2026-12-25", "--to", "2026-12-25"], ENV, async () => new Response("tok", { status: 403 }));
    expect(result).toEqual({ exitCode: 1, lines: ["조회 실패 403"] });
  });
});
