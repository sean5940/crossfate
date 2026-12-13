// @vitest-environment node
/**
 * 운영 색인 조건 확인 CLI(ADR-0064 6절)를 가짜 fetcher 로 돈다. 네트워크를 쓰지 않는다.
 * 첫 시험 이름은 6절 필수 게이트 시험 이름이다. 마지막 시험은 진짜 Node 로 파일을 읽을 수 있는지 본다(tsx 없음).
 */
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import type { ResponseView } from "../../../server/seo/indexability";
import { CHECK_USER_AGENTS, PAGE_USER_AGENT, main, runIndexCheck } from "../seo-index-check";

const { HTML_LIMITED_BOT_UA_RE } = createRequire(import.meta.url)("next/dist/shared/lib/router/utils/html-bots") as {
  HTML_LIMITED_BOT_UA_RE: RegExp;
};

const REPO_ROOT = fileURLToPath(new URL("../../../../../", import.meta.url));
const ORIGIN = "https://crossfate.app";
const CHECKED_ON = "2026-12-14";
const VERIFICATION = '<meta name="google-site-verification" content="g"/><meta name="naver-site-verification" content="n"/>';
const ROBOTS = `User-Agent: *\nAllow: /\nDisallow: /result/\nDisallow: /match/\nDisallow: /invite/\n\nSitemap: ${ORIGIN}/sitemap.xml\n`;

function html(head: string, body = ""): string {
  return `<html><head>${head}</head><body>${body}</body></html>`;
}

function sitemap(urls: readonly string[]): string {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url>\n<loc>${u}</loc>\n</url>\n`).join("")}</urlset>\n`;
}

const ok = (body: string): ResponseView => ({ status: 200, headers: {}, html: body });

interface FakeSite {
  calls: { url: string; userAgent: string | undefined }[];
  fetcher: (url: string, userAgent?: string) => Promise<ResponseView>;
}

/** 주소 → 응답 표로 답하는 가짜 사이트다. Error 를 넣은 주소는 요청이 던진다. 표에 없는 주소는 404 다. */
function fakeSite(responses: Record<string, ResponseView | Error>): FakeSite {
  const table = new Map(Object.entries(responses));
  const calls: FakeSite["calls"] = [];
  return {
    calls,
    fetcher: (url, userAgent) => {
      calls.push({ url, userAgent });
      const found = table.get(url);
      if (found instanceof Error) return Promise.reject(found);
      return Promise.resolve(found ?? { status: 404, headers: {}, html: "" });
    },
  };
}

/** 문제 없는 운영 사이트다. 사이트맵에 첫 화면과 유형 목록, 첫 화면은 그 둘과 noindex 인 생년월일 입력을 링크한다. */
function healthy(): Record<string, ResponseView | Error> {
  return {
    [`${ORIGIN}/robots.txt`]: ok(ROBOTS),
    [`${ORIGIN}/sitemap.xml`]: ok(sitemap([`${ORIGIN}/`, `${ORIGIN}/type`])),
    [`${ORIGIN}/`]: ok(html(`<link rel="canonical" href="${ORIGIN}/"/>${VERIFICATION}`, '<a href="/type">유형</a><a href="/birth?start=group">시작</a>')),
    [`${ORIGIN}/type`]: ok(html(`<link rel="canonical" href="${ORIGIN}/type"/>`)),
    [`${ORIGIN}/birth`]: ok(html('<meta name="robots" content="noindex, follow"/>')),
  };
}

describe("운영 색인 조건 확인", () => {
  it("seo index check reports problems with a fake fetcher", async () => {
    // 정상 사이트: 두 파일을 두 user-agent 로 요청하고 문제가 없으며 종료 코드 0.
    const good = fakeSite(healthy());
    const clean = await runIndexCheck(ORIGIN, good.fetcher, CHECKED_ON);
    expect(clean.problems).toEqual([]);
    for (const file of ["robots.txt", "sitemap.xml"]) {
      for (const userAgent of CHECK_USER_AGENTS) {
        expect(good.calls.some((c) => c.url === `${ORIGIN}/${file}` && c.userAgent === userAgent), `${file} ${userAgent}`).toBe(true);
      }
    }
    // 페이지는 Next 가 메타데이터를 <head> 에 막아 넣는 user-agent 로만 요청한다.
    const pageCalls = good.calls.filter((c) => !/\/(robots\.txt|sitemap\.xml)$/.test(c.url));
    expect(pageCalls.length).toBeGreaterThan(0);
    expect(pageCalls.every((c) => c.userAgent === PAGE_USER_AGENT)).toBe(true);
    expect(HTML_LIMITED_BOT_UA_RE.test(PAGE_USER_AGENT)).toBe(true);
    expect(clean.rows.every((row) => /^\| [^|]+ \| [^|]+ \| \d{3} \| ok \| 2026-12-14 \|$/.test(row)), clean.rows.join("\n")).toBe(true);
    expect((await main(["--origin", ORIGIN, "--checked-on", CHECKED_ON], good.fetcher)).exitCode).toBe(0);

    // 문제 셋: 사이트맵 주소가 noindex, 첫 화면 링크가 사이트맵에도 있고 noindex, 소유 확인 표시가 하나 빠짐.
    const broken = healthy();
    broken[`${ORIGIN}/type`] = ok(html(`<meta name="robots" content="noindex"/><link rel="canonical" href="${ORIGIN}/type"/>`));
    broken[`${ORIGIN}/`] = ok(
      html(`<link rel="canonical" href="${ORIGIN}/"/><meta name="google-site-verification" content="g"/>`, '<a href="/type">유형</a><a href="/about">소개</a>'),
    );
    broken[`${ORIGIN}/about`] = ok(html(""));
    const bad = fakeSite(broken);
    const found = await runIndexCheck(ORIGIN, bad.fetcher, CHECKED_ON);
    expect(found.problems.map((p) => `${p.reason} ${p.url}`)).toEqual([
      `noindex ${ORIGIN}/type`,
      `link_both ${ORIGIN}/type`,
      `link_neither ${ORIGIN}/about`,
      `verification ${ORIGIN}/`,
    ]);
    expect(found.rows).toContain(`| home_link | ${ORIGIN}/type | 200 | link_both | ${CHECKED_ON} |`);
    const exit = await main(["--origin", ORIGIN, "--checked-on", CHECKED_ON], bad.fetcher);
    expect(exit.exitCode).toBe(1);
    expect(exit.lines.slice(0, 2)).toEqual(["| check | url | status | result | checked_on |", "|---|---|---|---|---|"]);

    // 사이트맵이 한 user-agent 에만 403 이면 status 문제, robots 묶음에서 사이트맵 줄이 빠지면 robots_sitemap_line.
    const blocked = fakeSite({ ...healthy(), [`${ORIGIN}/robots.txt`]: ok("User-Agent: *\nDisallow: /result/\n") });
    const blockedFetcher = (url: string, userAgent?: string): Promise<ResponseView> =>
      url.endsWith("/sitemap.xml") && userAgent === CHECK_USER_AGENTS[0]
        ? Promise.resolve({ status: 403, headers: {}, html: "Forbidden" })
        : blocked.fetcher(url, userAgent);
    const forbidden = await runIndexCheck(ORIGIN, blockedFetcher, CHECKED_ON);
    expect(forbidden.problems.map((p) => p.reason)).toEqual(
      expect.arrayContaining(["status", "robots_sitemap_line", "robots_disallow"]),
    );
    expect(forbidden.rows).toContain(`| fetch curl/8.7.1 | ${ORIGIN}/sitemap.xml | 403 | status | ${CHECKED_ON} |`);

    // 요청 자체가 실패하면 status 빈칸 줄을 남기고 종료 코드 2.
    const down = fakeSite({ ...healthy(), [`${ORIGIN}/type`]: new Error("연결 끊김") });
    const failed = await main(["--origin", ORIGIN, "--checked-on", CHECKED_ON], down.fetcher);
    expect(failed.exitCode).toBe(2);
    expect(failed.lines).toContain(`| sitemap_url | ${ORIGIN}/type |  | request_failed | ${CHECKED_ON} |`);

    // 인자 오류는 사용법 줄과 함께 종료 코드 1.
    expect((await main([], good.fetcher)).exitCode).toBe(1);
    expect((await main(["--origin", ORIGIN, "--checked-on", "12/14"], good.fetcher)).exitCode).toBe(1);
  });

  it("Node 로 직접 돌리면 인자 없이 사용법 줄을 내고 종료 코드 1 로 끝난다", () => {
    const run = spawnSync(process.execPath, ["--experimental-strip-types", "apps/web/scripts/ops/seo-index-check.ts"], {
      cwd: REPO_ROOT,
      encoding: "utf8",
      timeout: 20_000,
    });
    expect(run.stdout, `Node 표준 오류: ${run.stderr}`).toMatch(/^사용: node apps\/web\/scripts\/ops\/seo-index-check\.ts /m);
    expect(run.status).toBe(1);
  }, 20_000);
});
