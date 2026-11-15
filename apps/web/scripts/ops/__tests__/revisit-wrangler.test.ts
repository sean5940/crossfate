// @vitest-environment node
/**
 * wrangler 로 부르는 재열람 어댑터가 만드는 SQL 문장과 읽은 행의 변환, 그리고 스크립트 셋이 같이 쓰는 인자 해석을 본다.
 * wrangler 는 실제로 부르지 않고 문장을 받아 적는 가짜 `query` 를 넘긴다.
 */

import { describe, expect, it } from "vitest";

import {
  createWranglerResultCreatedSource,
  createWranglerRevisitReportStore,
  createWranglerSmokeMarkerSource,
  createWranglerWeeklyViewStore,
} from "../revisit-wrangler";
import { parseRevisitArgs } from "../revisit-cli";

function fakeD1(rows: unknown[] = []) {
  const sent: string[] = [];
  return {
    sent,
    query: async <Row>(sql: string) => {
      sent.push(sql);
      return rows as Row[];
    },
  };
}

const RAN_AT = new Date("2026-10-26T00:00:00Z");

describe("wrangler 열람 기록 읽기", () => {
  it("주 키 둘을 주면 그 두 주만 거는 select 한 문장을 보내고 행을 Date 로 읽는다", async () => {
    const d1 = fakeD1([
      { kind: "match", target_id: "m1", week_start: "2026-10-12", first_viewed_at: "2026-10-12T03:00:00.000Z" },
      { kind: "page", target_id: "x", week_start: "2026-10-12", first_viewed_at: "2026-10-12T03:00:00.000Z" },
    ]);

    const rows = await createWranglerWeeklyViewStore(d1).listViews(["2026-10-12", "2026-10-19"]);

    expect(d1.sent).toEqual([
      "select kind, target_id, week_start, first_viewed_at from weekly_views where week_start in ('2026-10-12', '2026-10-19');",
    ]);
    expect(rows).toEqual([
      { kind: "match", targetId: "m1", week: "2026-10-12", firstViewedAt: new Date("2026-10-12T03:00:00Z") },
    ]);
  });

  it("월요일이 아닌 주 키를 주면 문장을 보내지 않고 던진다", async () => {
    const d1 = fakeD1();

    await expect(createWranglerWeeklyViewStore(d1).listViews(["2026-10-12", "x') or 1=1 --"])).rejects.toThrow("주 키");
    expect(d1.sent).toEqual([]);
  });

  it("열람 기록을 쓰려 하면 던진다", async () => {
    const store = createWranglerWeeklyViewStore(fakeD1());

    await expect(
      store.recordFirstView({ kind: "match", targetId: "m1", week: "2026-10-12", firstViewedAt: RAN_AT }),
    ).rejects.toThrow("읽기만");
  });
});

describe("wrangler 실행 기록 쌓기와 읽기", () => {
  it("보고 행마다 insert 문장을 만들고 비율 null 은 SQL null 로 적고 작은따옴표는 겹친다", async () => {
    const d1 = fakeD1();

    await createWranglerRevisitReportStore(d1).append([
      { report: "weekly", target: "2026-10-19", kind: "match", denominator: 10, numerator: 4, ratePercent: 40, ranAt: RAN_AT },
      { report: "weekly", target: "it's", kind: "group", denominator: 0, numerator: 0, ratePercent: null, ranAt: RAN_AT },
    ]);

    expect(d1.sent).toHaveLength(1);
    const [first, second] = (d1.sent[0] ?? "").split("\n");
    expect(first).toBe(
      "insert into revisit_reports (report, target, kind, denominator, numerator, rate_percent, ran_at) values ('weekly', '2026-10-19', 'match', 10, 4, 40, '2026-10-26T00:00:00.000Z');",
    );
    expect(second).toContain("'it''s'");
    expect(second).toContain(", 0, 0, null, ");
  });

  it("숫자 칸이 유한하지 않거나 종류가 허용 밖이면 문장을 보내지 않고 던진다", async () => {
    const d1 = fakeD1();
    const store = createWranglerRevisitReportStore(d1);
    const row = { report: "weekly", target: "t", kind: "match", denominator: 1, numerator: 1, ratePercent: 100, ranAt: RAN_AT } as const;

    await expect(store.append([{ ...row, numerator: Number.NaN }])).rejects.toThrow("numerator");
    await expect(store.append([{ ...row, kind: "page" as never }])).rejects.toThrow("kind");
    expect(d1.sent).toEqual([]);
  });

  it("읽은 행을 쌓인 순서 그대로 보고 행으로 바꾼다", async () => {
    const d1 = fakeD1([
      { report: "yearly", target: "2027", kind: "result", denominator: 10, numerator: 3, rate_percent: 30, ran_at: "2027-02-01T01:00:00.000Z" },
    ]);

    const rows = await createWranglerRevisitReportStore(d1).list();

    expect(d1.sent[0]).toContain("order by rowid");
    expect(rows).toEqual([
      { report: "yearly", target: "2027", kind: "result", denominator: 10, numerator: 3, ratePercent: 30, ranAt: new Date("2027-02-01T01:00:00Z") },
    ]);
  });
});

describe("wrangler 결과 만든 시각 읽기", () => {
  it("만든 시각이 깨진 결과는 건너뛰고 나머지를 Date 로 읽는다", async () => {
    const d1 = fakeD1([
      { id: "bad", created_at: "어제" },
      { id: "good", created_at: "2026-12-31T14:59:59.000Z" },
    ]);

    const created = await createWranglerResultCreatedSource(d1).listResultsCreated();

    expect(created).toEqual([{ id: "good", createdAt: new Date("2026-12-31T14:59:59Z") }]);
  });
});

describe("wrangler 표지 결과 아이디 읽기", () => {
  it("표지 표의 result_id 만 거는 select 한 문장을 보내고 아이디를 집합으로 낸다", async () => {
    const d1 = fakeD1([{ result_id: "a" }, { result_id: "b" }, { result_id: "a" }]);

    const marked = await createWranglerSmokeMarkerSource(d1).listMarkedResultIds();

    expect(d1.sent).toEqual(["select result_id from smoke_markers;"]);
    expect(marked).toEqual(new Set(["a", "b"]));
  });
});

describe("재열람 스크립트 인자 해석", () => {
  it("대상 인자 없이 월요일 주와 기록 인자를 주면 대상 null 로 읽는다", () => {
    const outcome = parseRevisitArgs(["--week", "2026-10-19", "--record"], ["week", "record"], ["week"]);

    expect(outcome).toEqual({
      ok: true,
      value: { week: "2026-10-19", since: null, until: null, record: true, target: null, wranglerEnv: null },
    });
  });

  it("--week 가 월요일이 아니면 월요일이어야 한다는 오류다", () => {
    const outcome = parseRevisitArgs(["--week", "2026-10-20"], ["week", "record"], ["week"]);

    expect(outcome).toEqual({ ok: false, message: expect.stringContaining("월요일") });
  });

  it("없는 날짜를 주면 실제 날짜여야 한다는 오류다", () => {
    const outcome = parseRevisitArgs(["--since", "2026-02-30"], ["since", "until"], ["since"]);

    expect(outcome).toEqual({ ok: false, message: expect.stringContaining("실제 날짜") });
  });

  it("필수 인자가 없거나 받지 않는 인자를 주면 그 인자 이름을 담은 오류다", () => {
    expect(parseRevisitArgs([], ["since", "until"], ["since"])).toEqual({
      ok: false,
      message: expect.stringContaining("--since 이 필요하다"),
    });
    expect(parseRevisitArgs(["--week", "2026-10-19"], ["since", "until"], [])).toEqual({
      ok: false,
      message: expect.stringContaining("--week"),
    });
  });

  it("--local 과 --remote 를 함께 주면 오류이고 --remote 와 --env 는 대상과 환경으로 읽는다", () => {
    expect(parseRevisitArgs(["--local", "--remote"], ["record"], [])).toMatchObject({ ok: false });
    expect(parseRevisitArgs(["--remote", "--env", "dev"], ["record"], [])).toMatchObject({
      ok: true,
      value: { target: "remote", wranglerEnv: "dev" },
    });
  });
});
