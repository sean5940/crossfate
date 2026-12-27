import { describe, expect, it } from "vitest";

import { beaconLoaderScript } from "../webAnalytics";

// 테스트용 가짜 토큰. Web Analytics 토큰은 페이지에 그대로 실리는 공개 값이다.
const TOKEN = "0123456789abcdef";
const SITE = "https://crossfate.app";

interface FakeScript {
  defer?: boolean;
  src?: string;
  attrs: Record<string, string>;
  setAttribute(name: string, value: string): void;
}

/** 인라인 스크립트를 가짜 location·document 로 돌려 head 에 붙은 script 를 돌려준다. */
function runInBrowser(code: string, hostname: string, pathname = "/", referrer = ""): FakeScript[] {
  const appended: FakeScript[] = [];
  const document = {
    referrer,
    createElement: (): FakeScript => ({
      attrs: {},
      setAttribute(name, value) {
        this.attrs[name] = value;
      },
    }),
    head: { appendChild: (el: FakeScript) => appended.push(el) },
  };
  new Function("location", "document", code)({ hostname, pathname }, document);
  return appended;
}

describe("beaconLoaderScript", () => {
  it("운영 주소에서는 토큰을 담은 비컨 스크립트를 head 에 붙인다", () => {
    const code = beaconLoaderScript(TOKEN, SITE)!;
    const [script, ...rest] = runInBrowser(code, "crossfate.app");
    expect(rest).toEqual([]);
    expect(script?.src).toBe("https://static.cloudflareinsights.com/beacon.min.js");
    expect(script?.defer).toBe(true);
    expect(script?.attrs["data-cf-beacon"]).toBe(`{"token":"${TOKEN}"}`);
  });

  it("로컬 프리뷰와 개발 Worker 주소에서는 아무것도 붙이지 않는다", () => {
    const code = beaconLoaderScript(TOKEN, SITE)!;
    expect(runInBrowser(code, "localhost")).toEqual([]);
    expect(runInBrowser(code, "crossfate-dev.green5940.workers.dev")).toEqual([]);
  });

  it.each([
    "/wish/Zx81Random_Key-9",
    "/ko/wish/Zx81Random_Key-9",
    "/en/wish/Zx81Random_Key-9",
    "/zh-hant/wish/Zx81Random_Key-9",
    "/bell/wish",
    "/bell/wish/",
    "/ko/bell/wish",
    "/ja/bell/wish",
  ])("소원지 쪽 %s 에서는 비컨을 붙이지 않는다", (pathname) => {
    expect(runInBrowser(beaconLoaderScript(TOKEN, SITE)!, "crossfate.app", pathname)).toEqual([]);
  });

  it("소원지 한 장에서 넘어온 쪽에서도 앞 주소가 새지 않게 붙이지 않는다", () => {
    const code = beaconLoaderScript(TOKEN, SITE)!;
    expect(runInBrowser(code, "crossfate.app", "/bell", "https://crossfate.app/wish/Zx81Random_Key-9")).toEqual([]);
    expect(runInBrowser(code, "crossfate.app", "/bell", "https://crossfate.app/en/wish/Zx81Random_Key-9")).toEqual([]);
  });

  it.each(["/", "/bell", "/bell/abc123", "/en/bell", "/guides/wishes"])("다른 쪽 %s 에는 그대로 붙인다", (pathname) => {
    const code = beaconLoaderScript(TOKEN, SITE)!;
    expect(runInBrowser(code, "crossfate.app", pathname, "https://crossfate.app/bell/wish")).toHaveLength(1);
    expect(runInBrowser(code, "crossfate.app", pathname, "https://crossfate.app/")).toHaveLength(1);
  });

  it("토큰이 없거나 빈 문자열이면 스크립트를 싣지 않는다", () => {
    expect(beaconLoaderScript(undefined, SITE)).toBeNull();
    expect(beaconLoaderScript("", SITE)).toBeNull();
  });

  it("배포 주소가 없거나 주소 모양이 아니면 스크립트를 싣지 않는다", () => {
    expect(beaconLoaderScript(TOKEN, undefined)).toBeNull();
    expect(beaconLoaderScript(TOKEN, "crossfate.app")).toBeNull();
  });

  it("토큰에 꺾쇠가 섞여도 script 태그를 닫지 못한다", () => {
    expect(beaconLoaderScript("</script><b>", SITE)).not.toContain("</script>");
  });
});
