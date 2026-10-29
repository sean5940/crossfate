// @vitest-environment node
import { describe, expect, it } from "vitest";

import { numberedD1 } from "../../../lib/__tests__/numberedD1";
import type { RevisitReportRow } from "../revisit";
import { createD1RevisitReportStore, reportRowFromDb } from "../revisit-store";
import { createD1ResultCreatedSource } from "../result-created-source";

const RAN_AT = new Date("2026-10-26T00:00:00Z");

function report(overrides: Partial<RevisitReportRow> = {}): RevisitReportRow {
  return {
    report: "weekly",
    target: "2026-10-19",
    kind: "match",
    denominator: 10,
    numerator: 4,
    ratePercent: 40,
    ranAt: RAN_AT,
    ...overrides,
  };
}

describe("재열람 실행 기록 저장소", () => {
  it("쌓은 행을 쌓은 순서대로 읽고 분모 0 의 비율 null 도 그대로 돌려준다", async () => {
    const store = createD1RevisitReportStore(numberedD1());
    const rows = [report(), report({ kind: "group", denominator: 0, numerator: 0, ratePercent: null })];

    await store.append(rows);

    expect(await store.list()).toEqual(rows);
  });

  it("같은 대상을 다시 쌓으면 행이 하나 더 늘어난다", async () => {
    const store = createD1RevisitReportStore(numberedD1());

    await store.append([report()]);
    await store.append([report()]);

    expect(await store.list()).toHaveLength(2);
  });

  it("report 나 kind 가 허용값 밖인 행을 읽으면 던진다", () => {
    const row = { report: "weekly", target: "t", kind: "match", denominator: 1, numerator: 1, rate_percent: 100, ran_at: RAN_AT.toISOString() };

    expect(() => reportRowFromDb({ ...row, report: "daily" })).toThrow("report");
    expect(() => reportRowFromDb({ ...row, kind: "page" })).toThrow("kind");
    expect(reportRowFromDb(row).ranAt).toEqual(RAN_AT);
  });
});

describe("결과 만든 시각 읽기", () => {
  it("UTC Z 문자열로 저장된 만든 시각을 Date 로 읽는다", async () => {
    const db = numberedD1();
    await db
      .prepare("insert into readings (id, nickname, input, created_at) values (?, ?, ?, ?)")
      .bind("r-1", null, "{}", "2026-12-31T14:59:59.000Z")
      .run();

    const created = await createD1ResultCreatedSource(db).listResultsCreated();

    expect(created).toEqual([{ id: "r-1", createdAt: new Date("2026-12-31T14:59:59Z") }]);
  });

  it("만든 시각이 깨진 결과는 건너뛰고 나머지를 읽는다", async () => {
    const db = numberedD1();
    const insert = (id: string, createdAt: string) =>
      db
        .prepare("insert into readings (id, nickname, input, created_at) values (?, ?, ?, ?)")
        .bind(id, null, "{}", createdAt)
        .run();
    await insert("bad", "어제");
    await insert("good", "2026-03-01T00:00:00.000Z");

    const created = await createD1ResultCreatedSource(db).listResultsCreated();

    expect(created.map((r) => r.id)).toEqual(["good"]);
  });
});
