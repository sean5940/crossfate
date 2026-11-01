// @vitest-environment node
import { describe, expect, it } from "vitest";

import {
  computeWeeklyRevisit,
  computeYearlyRevisit,
  formatWeeklyRevisit,
  formatYearlyRevisit,
  missingRevisitMondays,
  toReportRows,
} from "../revisit";
import type { RevisitReportRow } from "../revisit";
import type { ViewKind, WeeklyViewRow } from "../weekly-views";

const SEEN = new Date("2026-10-14T03:00:00Z");

function view(kind: ViewKind, targetId: string, week: string): WeeklyViewRow {
  return { kind, targetId, week, firstViewedAt: SEEN };
}

function weeklyReport(target: string, ranAt: Date): RevisitReportRow {
  return { report: "weekly", target, kind: "match", denominator: 1, numerator: 1, ratePercent: 100, ranAt };
}

describe("주간 재열람 계산", () => {
  it("앞 주에 연 주소 중 이번 주에도 연 주소의 비율을 종류마다 센다", () => {
    const rows = [
      view("match", "m1", "2026-10-12"),
      view("match", "m2", "2026-10-12"),
      view("match", "m3", "2026-10-12"),
      view("match", "m1", "2026-10-19"),
      view("match", "m9", "2026-10-19"),
    ];

    const { lines, previousWeek } = computeWeeklyRevisit(rows, "2026-10-19");

    expect(previousWeek).toBe("2026-10-12");
    expect(lines.map((l) => [l.kind, l.denominator, l.numerator, l.ratePercent])).toEqual([
      ["match", 3, 1, 33.33],
      ["result", 0, 0, null],
      ["group", 0, 0, null],
    ]);
  });

  it("앞 주 열람이 없는 종류는 분모 0 이라 비율이 null 이다", () => {
    const { lines } = computeWeeklyRevisit([view("result", "r1", "2026-10-19")], "2026-10-19");

    expect(lines.find((l) => l.kind === "result")).toMatchObject({ denominator: 0, numerator: 0, ratePercent: null });
  });

  it("비율은 소수 둘째 자리에서 반올림한다", () => {
    const rows = [
      ...["a", "b", "c"].map((id) => view("group", id, "2026-10-12")),
      ...["a", "b"].map((id) => view("group", id, "2026-10-19")),
    ];

    const line = computeWeeklyRevisit(rows, "2026-10-19").lines[2];

    expect(line?.ratePercent).toBe(66.67);
  });

  it("월요일이 아닌 날을 대상 주로 주면 던진다", () => {
    expect(() => computeWeeklyRevisit([], "2026-10-20")).toThrow("월요일");
  });
});

describe("해 단위 재열람 계산", () => {
  it("KST 2026년의 마지막 1초에 만든 결과만 분모에 들고 1초 뒤에 만든 결과는 분모에서 빠진다", () => {
    const results = [
      { id: "last", createdAt: new Date("2026-12-31T14:59:59Z") },
      { id: "next", createdAt: new Date("2026-12-31T15:00:00Z") },
    ];

    const outcome = computeYearlyRevisit(results, []);

    expect(outcome.denominator).toBe(1);
  });

  it("분자는 네 주 안에 결과를 다시 연 코호트 결과만 한 번씩 센다", () => {
    const results = [
      { id: "a", createdAt: new Date("2026-03-01T00:00:00Z") },
      { id: "b", createdAt: new Date("2026-04-01T00:00:00Z") },
      { id: "a", createdAt: new Date("2026-03-01T00:00:00Z") },
    ];
    const rows = [
      view("result", "a", "2027-01-04"),
      view("result", "a", "2027-01-11"),
      view("result", "b", "2027-02-01"),
      view("match", "b", "2027-01-04"),
      view("result", "outsider", "2027-01-04"),
    ];

    const outcome = computeYearlyRevisit(results, rows);

    expect([outcome.denominator, outcome.numerator, outcome.ratePercent]).toEqual([2, 1, 50]);
  });

  it("2026년에 만든 결과가 없으면 비율이 null 이다", () => {
    expect(computeYearlyRevisit([], []).ratePercent).toBeNull();
  });
});

describe("보고 행과 출력", () => {
  it("주간 결과는 종류마다 weekly 행이 되고 해 단위 결과는 다음 해를 대상으로 한 result 한 행이 된다", () => {
    const weekly = toReportRows(computeWeeklyRevisit([], "2026-10-19"), SEEN);
    const yearly = toReportRows(computeYearlyRevisit([], []), SEEN);

    expect(weekly.map((r) => [r.report, r.target, r.kind])).toEqual([
      ["weekly", "2026-10-19", "match"],
      ["weekly", "2026-10-19", "result"],
      ["weekly", "2026-10-19", "group"],
    ]);
    expect(yearly.map((r) => [r.report, r.target, r.kind])).toEqual([["yearly", "2027", "result"]]);
  });

  it("주간 출력은 실행 시각 한 줄과 종류 셋과 JSON 한 줄이고 분모 0 은 없음으로 쓴다", () => {
    const lines = formatWeeklyRevisit(computeWeeklyRevisit([view("match", "m1", "2026-10-12")], "2026-10-19"), SEEN);

    expect(lines).toHaveLength(5);
    expect(lines[0]).toBe("실행 시각: 2026-10-14T12:00:00+09:00");
    expect(lines[2]).toContain("비율 없음");
    expect(JSON.parse(lines[4] ?? "").targetWeek).toBe("2026-10-19");
  });

  it("해 단위 출력의 끝 줄은 JSON 이고 지워진 결과가 분모에 들지 않는다고 밝힌다", () => {
    const lines = formatYearlyRevisit(computeYearlyRevisit([], []), SEEN);

    expect(lines[1]).toContain("지워진 결과는 분모에 들지 않는다");
    expect(JSON.parse(lines[lines.length - 1] ?? "").report).toBe("yearly");
  });
});

describe("빠진 월요일", () => {
  it("월요일의 KST 날짜에 지난주 대상 weekly 행이 없으면 그 월요일이 빠졌다고 낸다", () => {
    const reports = [
      weeklyReport("2026-10-26", new Date("2026-11-02T01:00:00Z")),
      weeklyReport("2026-11-09", new Date("2026-11-09T01:00:00Z")),
    ];

    expect(missingRevisitMondays(reports, "2026-11-02", "2026-11-16")).toEqual(["2026-11-09", "2026-11-16"]);
  });

  it("월요일 0시 KST 에 돈 실행은 그 월요일로 세고 1초 앞선 실행은 일요일로 세어 빠졌다고 낸다", () => {
    const atMonday = weeklyReport("2026-11-02", new Date("2026-11-08T15:00:00Z"));
    const oneSecondEarlier = weeklyReport("2026-11-02", new Date("2026-11-08T14:59:59Z"));

    expect(missingRevisitMondays([atMonday], "2026-11-09", "2026-11-09")).toEqual([]);
    expect(missingRevisitMondays([oneSecondEarlier], "2026-11-09", "2026-11-09")).toEqual(["2026-11-09"]);
  });

  it("시작일이 월요일이 아니면 그 뒤 첫 월요일부터 센다", () => {
    expect(missingRevisitMondays([], "2026-11-03", "2026-11-16")).toEqual(["2026-11-09", "2026-11-16"]);
  });

  it("yearly 행은 weekly 실행으로 치지 않는다", () => {
    const yearly: RevisitReportRow = { ...weeklyReport("2026-11-02", new Date("2026-11-09T01:00:00Z")), report: "yearly" };

    expect(missingRevisitMondays([yearly], "2026-11-09", "2026-11-09")).toEqual(["2026-11-09"]);
  });
});
