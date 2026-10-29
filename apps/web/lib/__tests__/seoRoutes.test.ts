import { createRequire } from "node:module";

import { describe, expect, it } from "vitest";

import { defaultLocaleRewrites } from "../../i18n/config";
import nextConfig from "../../next.config";

const SEO_PATHS = ["/robots.txt", "/sitemap.xml", "/llms.txt"];

const { match } = createRequire(import.meta.url)("next/dist/compiled/path-to-regexp") as {
  match: (pattern: string, options?: object) => (target: string) => false | object;
};

const { prepareDestination } = createRequire(import.meta.url)(
  "next/dist/shared/lib/router/utils/prepare-destination",
) as {
  prepareDestination: (args: {
    appendParamsToQuery: boolean;
    destination: string;
    params: object;
    query: object;
  }) => { newUrl: string; parsedDestination: { protocol: string; hostname: string } };
};

/** Next 가 규칙 source 를 읽는 방식 그대로 주소가 맞는지 본다. */
function sourceMatches(source: string, path: string): boolean {
  return match(source, { decode: decodeURIComponent })(path) !== false;
}

async function hostRedirectSources(): Promise<string[]> {
  const rules = await nextConfig.redirects!();
  return rules.filter((r) => r.has !== undefined).map((r) => r.source);
}

describe("사이트맵·robots.txt·llms.txt 주소", () => {
  it("한국어 rewrite 는 세 주소를 /ko 아래로 돌리지 않는다", () => {
    const [, rule] = defaultLocaleRewrites();
    for (const path of SEO_PATHS) {
      expect(sourceMatches(rule!.source, path), path).toBe(false);
    }
  });

  it("한국어 rewrite 는 다른 접두어 없는 주소를 계속 돌린다", () => {
    const [, rule] = defaultLocaleRewrites();
    expect(sourceMatches(rule!.source, "/birth")).toBe(true);
    expect(sourceMatches(rule!.source, "/system/saju")).toBe(true);
    // 세 이름과 앞부분만 같은 주소는 돌려야 한다.
    expect(sourceMatches(rule!.source, "/robots.txt.bak")).toBe(true);
  });

  it("www·workers.dev 호스트 이동은 세 주소를 본 주소로 보내지 않는다", async () => {
    const sources = await hostRedirectSources();
    for (const path of SEO_PATHS) {
      expect(
        sources.filter((s) => sourceMatches(s, path)),
        path,
      ).toEqual([]);
    }
  });

  it("www·workers.dev 호스트 이동은 다른 주소를 계속 본 주소로 보낸다", async () => {
    const sources = await hostRedirectSources();
    for (const path of ["/birth", "/system/saju", "/en/result/abc"]) {
      expect(sources.some((s) => sourceMatches(s, path)), path).toBe(true);
    }
  });

  it("호스트 이동은 목적지를 옛 규칙과 같은 주소로 만든다", async () => {
    const rules = await nextConfig.redirects!();
    const rule = rules.find((r) => r.has !== undefined && r.source.startsWith("/:first"))!;
    for (const path of ["/birth", "/system/saju", "/en/result/abc", "/en"]) {
      const params = (match(rule.source, { decode: decodeURIComponent })(path) as { params: object }).params;
      const { newUrl, parsedDestination } = prepareDestination({
        appendParamsToQuery: false,
        destination: rule.destination,
        params,
        query: {},
      });
      // 옛 규칙 `/:path+` → `https://crossfate.app/:path+` 가 냈을 주소.
      expect(`${parsedDestination.protocol}//${parsedDestination.hostname}${newUrl}`, path).toBe(
        `https://crossfate.app${path}`,
      );
    }
  });

  it("호스트 이동 규칙은 홈 규칙과 나눈 규칙 한 쌍씩 호스트 둘 몫인 네 개다", async () => {
    expect(await hostRedirectSources()).toHaveLength(4);
  });
});
