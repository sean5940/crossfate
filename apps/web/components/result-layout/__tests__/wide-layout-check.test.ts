/**
 * 폭 1024 이상 배치 실측 스크립트의 인자 읽기와 판정을 본다.
 * 브라우저 측정은 가짜 playwright 가 정해진 값을 돌려주게 해 판정과 출력 모양만 본다.
 */

import { describe, expect, it } from "vitest";

import type { ModuleLoader } from "@/scripts/qa/contrast-audit";
import { judgeRow, main, USAGE } from "@/scripts/qa/wide-layout-check";
import type { PageMeasure, WideLayoutRow } from "@/scripts/qa/wide-layout-check";

/** 폭 1280 두 단 결과가 화면 명세 기준을 모두 지킨 값이다. */
const GOOD_SPLIT: WideLayoutRow = {
  kind: "split",
  id: "r-split",
  width: 1280,
  layout: "split",
  headerLeft: 140,
  bodyLeft: 140,
  columnLeft: 640,
  columnRight: 320,
  paidSlotTop: 420,
  fortuneSummaryTop: 420,
  leftGaps: [32, 32],
  scrollWidth: 1280,
  innerWidth: 1280,
  paidSlotInnerChecked: 12,
  paidSlotOverflows: [],
};

function splitRow(change: Partial<WideLayoutRow>): WideLayoutRow {
  return { ...GOOD_SPLIT, ...change };
}

describe("판정", () => {
  it("기준을 모두 지킨 두 단 칸은 어긋남이 없다", () => {
    expect(judgeRow(GOOD_SPLIT)).toEqual([]);
  });

  it.each([
    [141, 0],
    [142, 1],
  ])("본문 왼쪽 끝이 %i 이면 머리줄 140 과의 어긋남이 %i 줄이다", (bodyLeft, count) => {
    expect(judgeRow(splitRow({ bodyLeft }))).toHaveLength(count);
  });

  it.each([
    [641, 319, 0],
    [600, 360, 1],
  ])("폭 1280 두 칸이 %i·%i 이면 어긋남이 %i 줄이다", (columnLeft, columnRight, count) => {
    expect(judgeRow(splitRow({ columnLeft, columnRight }))).toHaveLength(count);
  });

  it("두 칸 폭은 폭 1280 에서만 본다", () => {
    expect(judgeRow(splitRow({ width: 1440, columnLeft: 700, columnRight: 350 }))).toEqual([]);
  });

  it.each([
    [421, 0],
    [422, 1],
  ])("유료 안내 자리 윗끝이 %i 이면 운세 요약 420 과의 어긋남이 %i 줄이다", (paidSlotTop, count) => {
    expect(judgeRow(splitRow({ paidSlotTop }))).toHaveLength(count);
  });

  it("왼쪽 덩어리 간격이 32 가 아닌 곳이 있으면 어긋난다", () => {
    expect(judgeRow(splitRow({ leftGaps: [32, 64] }))).toEqual([expect.stringContaining("64")]);
  });

  it("가로로 넘치면 어긋난다", () => {
    expect(judgeRow(splitRow({ scrollWidth: 1295 }))).toEqual([expect.stringContaining("scrollWidth 1295")]);
  });

  it("폭 1024 에서 유료 안내 자리 안 요소가 넘치면 그 요소마다 어긋난다", () => {
    const row = splitRow({ width: 1024, columnLeft: 621, columnRight: 307, paidSlotOverflows: [{ tag: "button", scrollWidth: 320, clientWidth: 307 }] });
    expect(judgeRow(row)).toEqual([expect.stringContaining("button 의 scrollWidth 320")]);
  });

  it("폭 1024 에서 유료 안내 자리 안에 잰 요소가 없으면 확인하지 않은 것이라 어긋난다", () => {
    expect(judgeRow(splitRow({ width: 1024, paidSlotInnerChecked: 0 }))).toHaveLength(1);
  });

  it("배치 값이 기대 종류와 다르면 어긋난다", () => {
    expect(judgeRow(splitRow({ layout: "single" }))).toEqual([expect.stringContaining("기대 split")]);
  });

  it("한 단 칸은 두 칸 폭·윗끝·간격·자리 안 넘침을 보지 않는다", () => {
    const single: WideLayoutRow = {
      ...GOOD_SPLIT,
      kind: "single",
      layout: "single",
      columnLeft: null,
      columnRight: null,
      paidSlotTop: 900,
      leftGaps: [32, 80],
      paidSlotInnerChecked: 0,
    };
    expect(judgeRow(single)).toEqual([]);
  });

  it("화면이 열리지 않은 칸은 그 까닭 한 줄로 어긋난다", () => {
    expect(judgeRow(splitRow({ httpError: "HTTP 404" }))).toEqual([expect.stringContaining("HTTP 404")]);
  });
});

/** 모든 화면이 같은 측정값을 돌려주는 가짜 playwright 모듈이다. 연 주소와 창 폭을 기록한다. */
function fakePlaywright(measure: (width: number) => PageMeasure, status = 200): { load: ModuleLoader; visits: string[] } {
  const visits: string[] = [];
  const load: ModuleLoader = async () => ({
    chromium: {
      launch: async () => ({
        newContext: async ({ viewport }: { viewport: { width: number } }) => ({
          newPage: async () => ({
            goto: async (url: string) => {
              visits.push(`${new URL(url).pathname} ${viewport.width}`);
              return { ok: () => status >= 200 && status < 300, status: () => status };
            },
            locator: () => ({ first: () => ({ waitFor: async () => undefined }) }),
            evaluate: async () => measure(viewport.width),
          }),
          close: async () => undefined,
        }),
        close: async () => undefined,
      }),
    },
  });
  return { load, visits };
}

function measureFor(layout: "split" | "single") {
  return (width: number): PageMeasure => {
    return {
      ...GOOD_SPLIT,
      layout,
      innerWidth: width,
      scrollWidth: width,
      ...(width === 1280 ? {} : { columnLeft: null, columnRight: null }),
    };
  };
}

describe("실행", () => {
  it("--help 는 사용법을 표준 출력에 내고 종료 코드 0 이다", async () => {
    expect(await main(["--help"])).toEqual({ exitCode: 0, stdout: [USAGE], stderr: [] });
  });

  it("두 단 결과를 정하지 않으면 종료 코드 2 다", async () => {
    const result = await main([]);
    expect(result.exitCode).toBe(2);
    expect(result.stderr[0]).toContain("--seed 나 --split-id");
  });

  it("모르는 인자는 종료 코드 2 다", async () => {
    expect((await main(["--width", "1280"])).exitCode).toBe(2);
  });

  it("시드 출력에 p2ResultId 가 없으면 종료 코드 2 다", async () => {
    const result = await main(["--seed", "seed.json"], { readFile: () => JSON.stringify({ p1ResultId: "r1" }) });
    expect(result.exitCode).toBe(2);
    expect(result.stderr[0]).toContain("p2ResultId");
  });

  it("시드의 p2ResultId 를 세 폭에서 열고 한 단 id 가 없으면 건너뛴 것을 JSON 한 줄에 적는다", async () => {
    const { load, visits } = fakePlaywright(measureFor("split"));
    const result = await main(["--seed", "seed.json", "--base", "http://localhost:4000"], {
      loadModule: load,
      readFile: () => JSON.stringify({ p2ResultId: "r-p2" }),
    });
    expect(visits).toEqual(["/result/r-p2 1024", "/result/r-p2 1280", "/result/r-p2 1440"]);
    expect(result.stdout).toHaveLength(1);
    const output = JSON.parse(result.stdout[0] ?? "") as { base: string; rows: WideLayoutRow[]; skipped: string[]; failures: string[] };
    expect({ base: output.base, rows: output.rows.length, skipped: output.skipped, failures: output.failures }).toEqual({
      base: "http://localhost:4000",
      rows: 3,
      skipped: ["single"],
      failures: [],
    });
    expect(result.exitCode).toBe(0);
    expect(result.stderr).toContain("--single-id 가 없어 한 단 측정을 건너뛰었다");
  });

  it("두 단 결과가 한 단으로 그려지면 종료 코드 1 이고 어긋남을 출력에 적는다", async () => {
    const { load } = fakePlaywright(measureFor("single"));
    const result = await main(["--split-id", "r-split", "--single-id", "r-single"], { loadModule: load });
    const output = JSON.parse(result.stdout[0] ?? "") as { rows: WideLayoutRow[]; failures: string[] };
    expect(output.rows.map((row) => `${row.kind} ${row.width}`)).toEqual([
      "split 1024",
      "split 1280",
      "split 1440",
      "single 1024",
      "single 1280",
      "single 1440",
    ]);
    expect(output.failures.filter((line) => line.includes("기대 split"))).toHaveLength(3);
    expect(result.exitCode).toBe(1);
  });

  it("결과가 열리지 않으면 그 칸이 실패라 종료 코드 1 이다", async () => {
    const { load } = fakePlaywright(measureFor("split"), 404);
    const result = await main(["--split-id", "missing"], { loadModule: load });
    expect(result.exitCode).toBe(1);
    expect(result.stdout[0]).toContain("HTTP 404");
  });

  it("playwright 를 불러오지 못하면 종료 코드 2 다", async () => {
    const result = await main(["--split-id", "r-split"], {
      loadModule: async () => {
        throw new Error("Cannot find module");
      },
    });
    expect(result.exitCode).toBe(2);
    expect(result.stderr[0]).toContain("playwright");
  });
});
