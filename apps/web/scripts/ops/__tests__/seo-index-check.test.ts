/** 운영 색인 점검 CLI 시험. 네트워크에 닿지 않게 응답을 지어 넣는다. */
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { main, type PageFetch } from "../seo-index-check";

const ORIGIN = "https://example.test";
const REPO_ROOT = fileURLToPath(new URL("../../../../../", import.meta.url));

const alternates =
  `<link rel="alternate" hreflang="ko" href="${ORIGIN}/a"/><link rel="alternate" hreflang="en" href="${ORIGIN}/en/a"/>`;
const page = (path: string, head = alternates) => `<head><link rel="canonical" href="${ORIGIN}${path}"/>${head}</head>`;
const sitemap = (...paths: string[]) =>
  `<?xml version="1.0"?><urlset>${paths.map((p) => `<url><loc>${ORIGIN}${p}</loc></url>`).join("")}</urlset>`;

function fakeFetch(bodies: Record<string, string>): PageFetch {
  return async (url) => {
    const body = bodies[url.slice(ORIGIN.length)];
    return new Response(body ?? "", { status: body === undefined ? 404 : 200 });
  };
}

describe("seo-index-check", () => {
  it("모두 정상이면 종료 코드 0 과 문제 0건을 낸다", async () => {
    const result = await main(
      ["--origin", `${ORIGIN}/`],
      fakeFetch({ "/sitemap.xml": sitemap("/a", "/en/a"), "/a": page("/a"), "/en/a": page("/en/a") }),
    );
    expect(result).toEqual({ exitCode: 0, lines: ["사이트맵 주소 2개, 문제 0건"] });
  });

  it("404 와 되가리키지 않는 대체 언어를 이유와 함께 낸다", async () => {
    const result = await main(
      ["--origin", ORIGIN],
      fakeFetch({ "/sitemap.xml": sitemap("/a", "/en/a", "/gone"), "/a": page("/a"), "/en/a": page("/en/a", "") }),
    );
    expect(result.exitCode).toBe(1);
    expect(result.lines).toHaveLength(3);
    expect(result.lines[0]).toMatch(/^status https:\/\/example\.test\/gone /);
    expect(result.lines[1]).toMatch(/^hreflang_return https:\/\/example\.test\/a /);
    expect(result.lines[2]).toBe("사이트맵 주소 3개, 문제 2건");
  });

  it("사이트맵을 못 받거나 비어 있으면 실패한다", async () => {
    for (const bodies of [{}, { "/sitemap.xml": sitemap() }]) {
      const result = await main(["--origin", ORIGIN], fakeFetch(bodies as Record<string, string>));
      expect(result.exitCode).toBe(1);
      expect(result.lines[0]).toMatch(/^실패: /);
    }
  });

  it("사이트맵에 다른 사이트 주소가 있으면 점검하지 않고 실패한다", async () => {
    const elsewhere = "<urlset><url><loc>https://other.test/a</loc></url></urlset>";
    const result = await main(["--origin", ORIGIN], fakeFetch({ "/sitemap.xml": elsewhere }));
    expect(result.exitCode).toBe(1);
    expect(result.lines).toEqual([`실패: ${ORIGIN}/sitemap.xml 에 ${ORIGIN} 밖의 주소가 있다: https://other.test/a`]);
  });

  it("인자가 없거나 틀리면 사용법을 낸다", async () => {
    expect((await main([])).lines[0]).toBe("--origin 이 필요하다.");
    expect((await main(["--week", "x"])).lines[0]).toMatch(/^인자를 읽을 수 없다/);
    expect((await main(["--help"])).exitCode).toBe(0);
  });

  it("Node 로 직접 돌려도 모듈을 읽는다", () => {
    // 닫힌 포트를 줘서 판정 모듈을 가져오는 곳까지만 간다.
    const run = spawnSync(
      process.execPath,
      ["--experimental-strip-types", "apps/web/scripts/ops/seo-index-check.ts", "--origin", "http://127.0.0.1:1"],
      { cwd: REPO_ROOT, encoding: "utf8", timeout: 20_000 },
    );
    expect(run.stdout, run.stderr).toMatch(/^실패: .*fetch failed/m);
    expect(run.status).toBe(1);
  }, 20_000);
});
