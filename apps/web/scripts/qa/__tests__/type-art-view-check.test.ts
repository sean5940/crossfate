import { describe, expect, it } from "vitest";

import type { ModuleLoader } from "../contrast-audit";
import { main } from "../type-art-view-check";
import type { FetchImpl } from "../type-art-view-check";

const LILAC_STYLE = { backgroundColor: "rgb(235, 228, 247)", boxShadow: "rgb(235, 228, 247) 0px 0px 0px 4px" };
const ATTRIBUTE_SIZE = 88;

interface World {
  /** 화면을 열 때 돌려주는 HTTP 상태다. */
  status?: number;
  /** 가로 스크롤 폭이다. 없으면 화면 폭과 같다. */
  scrollWidth?: number;
  /** 그림이 뜬 뒤 유형 이름 상자가 아래로 밀린 양(px)이다. */
  nameShift?: number;
  /** 그림 요청을 멈춰 둔 동안 그림 상자의 한 변(px)이다. 없으면 속성 크기와 같다. */
  artSizeBeforeLoad?: number;
  style?: { backgroundColor: string; boxShadow: string };
  /** 결과 화면 유형 풀이 링크의 href 다. null 이면 링크가 없다. */
  typeHref?: string | null;
}

interface FakeLocator {
  count(): Promise<number>;
  first(): FakeLocator;
  nth(index: number): FakeLocator;
  waitFor(): Promise<undefined>;
  boundingBox(): Promise<{ x: number; y: number; width: number; height: number }>;
  getAttribute(name: string): Promise<string | null>;
  evaluate(): Promise<{ backgroundColor: string; boxShadow: string }>;
}

/**
 * 그림 요청을 멈춰 뒀는지(`released` 거짓)에 따라 상자가 달라지는 가짜 playwright 모듈이다.
 * 실제 브라우저에서 도는 함수를 실행할 수 없어 `evaluate` 는 함수 이름으로 가로 넘침 읽기와 `scrollY` 읽기를 구분한다.
 */
function fakePlaywright(world: World = {}): ModuleLoader {
  return async () => ({
    chromium: {
      launch: async () => ({
        newContext: async ({ viewport }: { viewport: { width: number; height: number } }) => {
          const state: { released: boolean; routeHandler?: (route: { continue(): Promise<void> }) => Promise<void> | void } = { released: false };
          const status = world.status ?? 200;
          const locatorOf = (selector: string) => {
            const key = /data-ux-key="([^"]+)"/.exec(selector)?.[1] ?? "";
            const isName = key.endsWith("type_name") || key.endsWith("page_title");
            const isLink = key.endsWith("type_link");
            const twoPeople = key === "ux.epic_20261122.03.type_art" || key === "ux.epic_20261122.03.type_name";
            const locator: FakeLocator = {
              count: async () => (twoPeople ? 2 : 1),
              first: () => locator,
              nth: () => locator,
              waitFor: async () => undefined,
              boundingBox: async () => {
                if (isName) return { x: 10, y: 100 + (state.released ? (world.nameShift ?? 0) : 0), width: 200, height: 30 };
                const side = state.released ? ATTRIBUTE_SIZE : (world.artSizeBeforeLoad ?? ATTRIBUTE_SIZE);
                return { x: 10, y: 10, width: side, height: side };
              },
              getAttribute: async (name: string) => {
                if (name === "width" || name === "height") return String(ATTRIBUTE_SIZE);
                if (name === "src") return "/types/a.webp?v=abc";
                if (name === "href" && isLink) return world.typeHref === undefined ? "/type/a" : world.typeHref;
                return null;
              },
              evaluate: async () => world.style ?? LILAC_STYLE,
            };
            return locator;
          };
          return {
            newPage: async () => ({
              route: async (_match: unknown, handler: (route: { continue(): Promise<void> }) => Promise<void> | void) => {
                state.routeHandler = handler;
              },
              // 그림을 기다리는 화면이면 열자마자 `/types/` 요청이 하나 멈춘다.
              goto: async (_url: string, options?: { waitUntil?: string }) => {
                if (options?.waitUntil === "domcontentloaded") {
                  await state.routeHandler?.({
                    continue: async () => {
                      state.released = true;
                    },
                  });
                }
                return { ok: () => status >= 200 && status < 300, status: () => status };
              },
              waitForLoadState: async () => undefined,
              evaluate: async (fn: { name: string }) =>
                fn.name === "settleAndReadOverflow" ? { scrollWidth: world.scrollWidth ?? viewport.width, innerWidth: viewport.width } : 0,
              locator: locatorOf,
            }),
            close: async () => undefined,
          };
        },
        close: async () => undefined,
      }),
    },
  });
}

const readSeed = () => JSON.stringify({ p1ResultId: "r1", matchId: "m1" });

function fakeFetch(options: { status?: number; contentType?: string | null } = {}): { fetch: FetchImpl; urls: string[] } {
  const urls: string[] = [];
  const contentType = options.contentType === undefined ? "image/webp" : options.contentType;
  return {
    urls,
    fetch: async (url) => {
      urls.push(url);
      return { status: options.status ?? 200, headers: { get: () => contentType } };
    },
  };
}

async function run(world: World = {}, response: Parameters<typeof fakeFetch>[0] = {}) {
  return main(["--seed", "seed.json"], { loadModule: fakePlaywright(world), readFile: readSeed, fetch: fakeFetch(response).fetch });
}

describe("유형 그림 화면 실측 실행", () => {
  it("그림과 이름이 모두 기대대로면 첫 화면 두 줄과 세 화면 여섯 줄을 내고 종료 코드 0이다", async () => {
    const result = await run();

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toHaveLength(8);
    expect(result.stdout.every((line) => line.endsWith("통과"))).toBe(true);
  });

  it("그림이 뜬 뒤 유형 이름 상자가 아래로 밀리면 세 화면의 측정이 실패이고 종료 코드 1이다", async () => {
    const result = await run({ nameShift: 12 });

    expect(result.exitCode).toBe(1);
    const failedLines = result.stdout.filter((line) => line.includes("유형 이름 상자가 그림 앞뒤로 다름"));
    expect(failedLines).toHaveLength(6);
    expect(failedLines.every((line) => line.endsWith("실패"))).toBe(true);
  });

  it("가로 스크롤 폭이 화면 폭 375를 넘으면 폭 375 측정만 넘침으로 실패하고 종료 코드 1이다", async () => {
    const result = await run({ scrollWidth: 376 });

    expect(result.exitCode).toBe(1);
    const narrow = result.stdout.filter((line) => line.includes(" 375x667 scrollWidth="));
    const wide = result.stdout.filter((line) => line.includes(" 1280x800 scrollWidth="));
    expect(narrow).toHaveLength(3);
    expect(narrow.every((line) => line.includes("가로 넘침"))).toBe(true);
    expect(wide).toHaveLength(3);
    expect(wide.every((line) => line.endsWith("통과"))).toBe(true);
  });

  it("그림 주소 응답의 Content-Type 이 svg 이면 종료 코드 1이다", async () => {
    const result = await run({}, { contentType: "image/svg+xml" });

    expect(result.exitCode).toBe(1);
    expect(result.stdout.some((line) => line.includes("그림 응답이 200 image/webp 가 아님"))).toBe(true);
  });

  it("그림 요청을 멈춰 둔 동안 그림 상자가 속성 크기보다 작으면 종료 코드 1이다", async () => {
    const result = await run({ artSizeBeforeLoad: 0 });

    expect(result.exitCode).toBe(1);
    expect(result.stdout.some((line) => line.includes("그림 상자가 속성 크기와 다름"))).toBe(true);
  });

  it("그림 둘레 고리가 글자색으로 그려지면 띠가 어긋났다고 알리고 종료 코드 1이다", async () => {
    const result = await run({ style: { backgroundColor: "rgb(235, 228, 247)", boxShadow: "rgb(46, 37, 48) 0px 0px 0px 4px" } });

    expect(result.exitCode).toBe(1);
    expect(result.stdout.some((line) => line.includes("띠·바탕 어긋남(box-shadow)"))).toBe(true);
  });

  it("화면이 404 이면 측정을 실패로 남기고 종료 코드 1이다", async () => {
    const result = await run({ status: 404 });

    expect(result.exitCode).toBe(1);
    expect(result.stdout.some((line) => line.startsWith("result-first-view 375x667") && line.includes("HTTP 404"))).toBe(true);
    expect(result.stdout.every((line) => line.endsWith("실패"))).toBe(true);
  });

  it("결과 화면에 유형 풀이 링크가 없으면 유형 해설 측정 한 줄이 실패이고 종료 코드 1이다", async () => {
    const result = await run({ typeHref: null });

    expect(result.exitCode).toBe(1);
    expect(result.stdout).toHaveLength(7);
    expect(result.stdout.filter((line) => line.endsWith("실패"))).toEqual(["type 결과 화면에서 유형 풀이 링크의 href 를 읽지 못했다 실패"]);
  });

  it("base 로 준 서버 주소가 그림 파일 요청 주소에 쓰인다", async () => {
    const { fetch, urls } = fakeFetch();

    await main(["--seed", "seed.json", "--base", "http://127.0.0.1:4000"], { loadModule: fakePlaywright(), readFile: readSeed, fetch });

    expect(urls.length).toBeGreaterThan(0);
    expect(urls.every((url) => url === "http://127.0.0.1:4000/types/a.webp?v=abc")).toBe(true);
  });

  it("시드 출력 경로를 주지 않으면 종료 코드 2이다", async () => {
    const result = await main([]);

    expect(result.exitCode).toBe(2);
  });

  it("시드에 궁합 아이디가 없으면 어떤 값이 없는지 알리고 종료 코드 2이다", async () => {
    const result = await main(["--seed", "seed.json"], {
      loadModule: fakePlaywright(),
      readFile: () => JSON.stringify({ p1ResultId: "r1" }),
    });

    expect(result.exitCode).toBe(2);
    expect(result.stderr.join("\n")).toContain("matchId");
  });

  it("playwright 를 불러오지 못하면 종료 코드 2이다", async () => {
    const result = await main(["--seed", "seed.json"], {
      loadModule: async () => {
        throw new Error("Cannot find package");
      },
      readFile: readSeed,
    });

    expect(result.exitCode).toBe(2);
    expect(result.stderr.join("\n")).toContain("playwright");
  });
});
