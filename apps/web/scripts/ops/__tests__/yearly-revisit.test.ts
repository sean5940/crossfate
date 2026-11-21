// @vitest-environment node
import { describe, expect, it } from "vitest";

import type { RevisitReportRow } from "@/server/metrics/revisit";
import { formatYearlyRevisit, computeYearlyRevisit } from "@/server/metrics/revisit";
import type { WeeklyViewRow } from "@/server/metrics/weekly-views";

import type { RevisitStores } from "../revisit-cli";
import { main } from "../yearly-revisit";

const RAN_AT = new Date("2026-11-15T21:00:00+09:00");
const CREATED = new Date("2026-11-03T12:00:00+09:00");

const RESULTS = ["c1", "c2", "m1"].map((id) => ({ id, createdAt: CREATED }));
const VIEWS: WeeklyViewRow[] = [
  { kind: "result", targetId: "c1", week: "2027-01-04", firstViewedAt: new Date("2027-01-05T10:00:00+09:00") },
  { kind: "result", targetId: "m1", week: "2027-01-11", firstViewedAt: new Date("2027-01-12T10:00:00+09:00") },
];

/** 메모리 저장소 셋이다. `appended` 에 `--record` 가 쌓은 행이 모인다. */
function memoryStores(marked: string[], failMarkers = false) {
  const appended: RevisitReportRow[] = [];
  const stores: RevisitStores = {
    views: { recordFirstView: async () => ({ inserted: false }), listViews: async () => VIEWS },
    reports: {
      append: async (rows) => {
        appended.push(...rows);
      },
      list: async () => appended,
    },
    results: { listResultsCreated: async () => RESULTS },
    markers: {
      listMarkedResultIds: async () => {
        if (failMarkers) throw new Error("표지 표를 읽지 못했다");
        return new Set(marked);
      },
    },
  };
  return { stores, appended };
}

const deps = (stores: RevisitStores) => ({ now: () => RAN_AT, openStores: () => stores });

describe("yearly-revisit 스크립트", () => {
  it("표지 결과를 뺀 분모와 분자, 뺀 표지 결과 수 줄, 끝 JSON 의 excludedMarked 를 낸다", async () => {
    const { stores } = memoryStores(["m1"]);

    const result = await main([], deps(stores));

    expect(result.exitCode).toBe(0);
    expect(result.lines).toContain("분모 2, 분자 1, 비율 50%");
    expect(result.lines).toContain("뺀 표지 결과 수: 1");
    expect(JSON.parse(result.lines.at(-1) ?? "{}")).toMatchObject({ denominator: 2, numerator: 1, excludedMarked: 1 });
  });

  it("--record 가 쌓는 행은 표지 결과를 뺀 뒤 분모와 분자다", async () => {
    const { stores, appended } = memoryStores(["m1"]);

    await main(["--record"], deps(stores));

    expect(appended).toEqual([
      { report: "yearly", target: "2027", kind: "result", denominator: 2, numerator: 1, ratePercent: 50, ranAt: RAN_AT },
    ]);
  });

  it("표지 읽기가 던지면 종료 코드 1 과 실패 줄을 내고 --record 행을 쌓지 않는다", async () => {
    const { stores, appended } = memoryStores([], true);

    const result = await main(["--record"], deps(stores));

    expect(result).toEqual({ exitCode: 1, lines: ["실패: 표지 표를 읽지 못했다"] });
    expect(appended).toEqual([]);
  });

  it("표지가 하나도 없으면 기존 출력과 같고 뺀 표지 결과 수 0 줄과 JSON 칸만 늘어난다", async () => {
    const { stores } = memoryStores([]);
    const base = formatYearlyRevisit(computeYearlyRevisit(RESULTS, VIEWS), RAN_AT);

    const result = await main([], deps(stores));

    expect(result.lines.slice(0, -2)).toEqual(base.slice(0, -1));
    expect(result.lines.at(-2)).toBe("뺀 표지 결과 수: 0");
    expect(JSON.parse(result.lines.at(-1) ?? "{}")).toEqual({ ...JSON.parse(base.at(-1) ?? "{}"), excludedMarked: 0 });
  });
});
