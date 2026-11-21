import { describe, expect, it } from "vitest";

import type { ModuleLoader } from "../contrast-audit";
import { firstViewPassed, isBoxInViewport, main } from "../first-view-check";

const PHONE = { width: 375, height: 667 };

/** 모든 Key 요소가 같은 상자로 나오고 `scrollY` 가 정해진 값인 가짜 playwright 모듈이다. */
function fakePlaywright(
  scrollY: number,
  box: { x: number; y: number; width: number; height: number } | null,
  options: { status?: number; keyCount?: number; drawnAfterWait?: boolean } = {},
): ModuleLoader {
  const status = options.status ?? 200;
  return async () => ({
    chromium: {
      launch: async () => ({
        newContext: async () => {
          // drawnAfterWait 면 load 직후에는 Key 가 아직 없고 waitFor 로 기다린 뒤에야 그려진다(스트리밍 경계가 늦게 풀린 화면).
          let drawn = !options.drawnAfterWait;
          return {
            newPage: async () => ({
              goto: async () => ({ ok: () => status >= 200 && status < 300, status: () => status }),
              evaluate: async () => scrollY,
              locator: () => ({
                count: async () => (drawn ? (options.keyCount ?? 1) : 0),
                first: () => ({
                  waitFor: async () => {
                    if (options.keyCount === 0) throw new Error("locator.waitFor: Timeout exceeded");
                    drawn = true;
                  },
                  // 요소가 없을 때 실제 playwright 는 기본 30초를 기다리다 던진다. 가짜는 바로 던져 그 경로를 막는다.
                  boundingBox: async () => {
                    if (options.keyCount === 0) throw new Error("locator.boundingBox: Timeout 30000ms exceeded");
                    return drawn ? box : null;
                  },
                }),
              }),
            }),
            close: async () => undefined,
          };
        },
        close: async () => undefined,
      }),
    },
  });
}

const readSeed = () => JSON.stringify({ p1ResultId: "r1", p2ResultId: "r2", inviteId: "r1" });

describe("테두리 상자가 첫 화면 안인지 판정", () => {
  it("상자의 끝이 화면의 가로·세로 끝에 닿으면 안이다", () => {
    expect(isBoxInViewport({ x: 0, y: 0, width: PHONE.width, height: PHONE.height }, PHONE)).toBe(true);
  });

  it("가로로 1px 넘으면 밖이다", () => {
    expect(isBoxInViewport({ x: 0, y: 0, width: PHONE.width + 1, height: 100 }, PHONE)).toBe(false);
  });

  it("세로로 1px 넘으면 밖이다", () => {
    expect(isBoxInViewport({ x: 0, y: 0, width: 100, height: PHONE.height + 1 }, PHONE)).toBe(false);
  });

  it("왼쪽 끝을 1px 벗어나면 밖이다", () => {
    expect(isBoxInViewport({ x: -1, y: 0, width: 100, height: 100 }, PHONE)).toBe(false);
  });

  it("상자가 없으면 밖이다", () => {
    expect(isBoxInViewport(null, PHONE)).toBe(false);
  });
});

describe("첫 화면 통과 판정", () => {
  it("스크롤이 0이고 Key가 모두 화면 안이면 통과다", () => {
    expect(firstViewPassed({ scrollY: 0, inViewport: { a: true, b: true } })).toBe(true);
  });

  it("스크롤이 0이 아니면 Key가 화면 안이어도 실패다", () => {
    expect(firstViewPassed({ scrollY: 1, inViewport: { a: true } })).toBe(false);
  });

  it("Key 하나라도 화면 밖이면 실패다", () => {
    expect(firstViewPassed({ scrollY: 0, inViewport: { a: true, b: false } })).toBe(false);
  });

  it("화면이 열리지 않은 측정은 Key 값이 안이어도 실패다", () => {
    expect(firstViewPassed({ scrollY: 0, inViewport: { a: true }, httpError: "HTTP 404" })).toBe(false);
  });

  it("점검한 Key가 없으면 실패다", () => {
    expect(firstViewPassed({ scrollY: 0, inViewport: {} })).toBe(false);
  });
});

describe("첫 화면 점검 실행", () => {
  it("화면 셋을 두 크기로 재어 여섯 줄을 내고 모두 안이면 종료 코드 0이다", async () => {
    const result = await main(["--seed", "seed.json"], {
      loadModule: fakePlaywright(0, { x: 10, y: 10, width: 100, height: 100 }),
      readFile: readSeed,
    });

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toHaveLength(6);
  });

  it("Key 가 load 뒤에 그려지는 화면도 그려질 때까지 기다려 재고 종료 코드 0이다", async () => {
    const result = await main(["--seed", "seed.json"], {
      loadModule: fakePlaywright(0, { x: 10, y: 10, width: 100, height: 100 }, { drawnAfterWait: true }),
      readFile: readSeed,
    });

    expect(result.exitCode).toBe(0);
    expect(result.stdout.every((line) => line.endsWith("통과"))).toBe(true);
  });

  it("스크롤이 0이 아닌 측정이 있으면 종료 코드 1이다", async () => {
    const result = await main(["--seed", "seed.json"], {
      loadModule: fakePlaywright(300, { x: 10, y: 10, width: 100, height: 100 }),
      readFile: readSeed,
    });

    expect(result.exitCode).toBe(1);
  });

  it("Key 요소가 없으면 그 측정이 실패로 남고 나머지 측정을 이어 가며 종료 코드 1이다", async () => {
    const result = await main(["--seed", "seed.json"], {
      loadModule: fakePlaywright(0, { x: 10, y: 10, width: 100, height: 100 }, { keyCount: 0 }),
      readFile: readSeed,
    });

    expect(result.exitCode).toBe(1);
    expect(result.stdout).toHaveLength(6);
    expect(result.stdout.every((line) => line.endsWith("실패"))).toBe(true);
  });

  it("404 응답이면 Key 를 재지 않고 실패로 남기며 종료 코드 1이다", async () => {
    const result = await main(["--seed", "seed.json"], {
      loadModule: fakePlaywright(0, { x: 10, y: 10, width: 100, height: 100 }, { status: 404 }),
      readFile: readSeed,
    });

    expect(result.exitCode).toBe(1);
    expect(result.stdout[0]).toContain("HTTP 404");
    expect(result.stdout.every((line) => line.endsWith("실패"))).toBe(true);
  });

  it("시드 출력 경로를 주지 않으면 종료 코드 2이다", async () => {
    const result = await main([]);

    expect(result.exitCode).toBe(2);
  });
});
