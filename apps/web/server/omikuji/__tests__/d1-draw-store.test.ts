// @vitest-environment node
import { describe, expect, it } from "vitest";

import { sqliteD1, sqliteD1UpTo, tableColumns } from "@/lib/__tests__/sqliteD1";

import { createD1DrawStore } from "../d1-draw-store";
import { OMIKUJI_DRAW_COLUMNS, type IssueDrawInput } from "../draw-store";

const TOKEN_A = "a".repeat(32);
const TOKEN_B = "b".repeat(32);
const DAY0 = "2026-12-01";
const DAY1 = "2026-12-02";

function input(n: number, overrides: Partial<IssueDrawInput> = {}): IssueDrawInput {
  return {
    drawId: `draw-id-${n}`,
    requestKey: `request-key-${String(n).padStart(8, "0")}`,
    token: TOKEN_A,
    kstDay: DAY0,
    grade: "botong",
    verseNo: 1,
    issuedAt: new Date("2026-12-01T01:00:00.000Z"),
    ...overrides,
  };
}

describe("D1 발급 기록 저장소", () => {
  it("같은 날 넷째 발급은 소진이고 저장된 행은 셋이다", async () => {
    const store = createD1DrawStore(sqliteD1());
    const kinds: string[] = [];
    for (const n of [1, 2, 3, 4]) kinds.push((await store.issueDraw(input(n))).kind);

    expect(kinds).toEqual(["issued", "issued", "issued", "exhausted"]);
    expect(await store.countDraws(TOKEN_A, DAY0)).toBe(3);
  });

  it("새 발급은 1회차부터 차례로 번호가 붙고 fresh 가 참이다", async () => {
    const store = createD1DrawStore(sqliteD1());
    const results = [await store.issueDraw(input(1)), await store.issueDraw(input(2))];

    expect(results.map((result) => (result.kind === "issued" ? [result.record.drawIndex, result.fresh] : null))).toEqual([
      [1, true],
      [2, true],
    ]);
  });

  it("같은 요청 키는 3회를 다 쓴 뒤에도 날짜가 바뀐 뒤에도 앞 행을 새 발급이 아니게 돌려준다", async () => {
    const store = createD1DrawStore(sqliteD1());
    for (const n of [1, 2, 3]) await store.issueDraw(input(n));

    const afterExhausted = await store.issueDraw(input(1, { drawId: "draw-id-again" }));
    const nextDay = await store.issueDraw(input(1, { drawId: "draw-id-next", kstDay: DAY1 }));

    for (const result of [afterExhausted, nextDay]) {
      expect(result.kind).toBe("issued");
      if (result.kind === "issued") {
        expect([result.fresh, result.record.drawId, result.record.kstDay, result.record.drawIndex]).toEqual([
          false,
          "draw-id-1",
          DAY0,
          1,
        ]);
      }
    }
    expect(await store.countDraws(TOKEN_A, DAY1)).toBe(0);
  });

  it("토큰이 다르면 같은 날이어도 횟수가 따로 센다", async () => {
    const store = createD1DrawStore(sqliteD1());
    for (const n of [1, 2, 3]) await store.issueDraw(input(n));

    const other = await store.issueDraw(input(4, { token: TOKEN_B }));

    expect(other.kind === "issued" && [other.record.drawIndex, other.fresh]).toEqual([1, true]);
    expect([await store.countDraws(TOKEN_A, DAY0), await store.countDraws(TOKEN_B, DAY0)]).toEqual([3, 1]);
  });

  it("날짜가 바뀌면 같은 토큰이어도 회차가 1부터 다시 시작한다", async () => {
    const store = createD1DrawStore(sqliteD1());
    for (const n of [1, 2, 3]) await store.issueDraw(input(n));

    const next = await store.issueDraw(input(4, { kstDay: DAY1 }));

    expect(next.kind === "issued" && [next.record.kstDay, next.record.drawIndex]).toEqual([DAY1, 1]);
  });

  it("보관 기한을 지우면 경계 시각의 행은 남기고 그보다 이른 행만 지운다", async () => {
    const store = createD1DrawStore(sqliteD1());
    await store.issueDraw(input(1, { issuedAt: new Date("2026-12-01T00:00:00.000Z") }));
    await store.issueDraw(input(2, { issuedAt: new Date("2026-12-01T00:00:00.001Z") }));
    await store.issueDraw(input(3, { issuedAt: new Date("2026-11-30T23:59:59.999Z") }));

    const removed = await store.purgeIssuedBefore(new Date("2026-12-01T00:00:00.000Z"));

    expect(removed).toBe(1);
    expect((await store.listDrawRows()).map((row) => row.drawId).sort()).toEqual(["draw-id-1", "draw-id-2"]);
  });

  it("행을 읽으면 넣은 값이 그대로 돌아오고 그 토큰의 날짜와 회차만 목록에 나온다", async () => {
    const store = createD1DrawStore(sqliteD1());
    const issuedAt = new Date("2026-12-01T01:23:45.678Z");
    await store.issueDraw(input(1, { grade: "daehyung", verseNo: 7, issuedAt }));
    await store.issueDraw(input(2, { token: TOKEN_B }));

    expect(await store.findDraw(TOKEN_A, DAY0, 1)).toEqual({
      drawId: "draw-id-1",
      requestKey: "request-key-00000001",
      token: TOKEN_A,
      kstDay: DAY0,
      drawIndex: 1,
      grade: "daehyung",
      verseNo: 7,
      issuedAt,
    });
    expect(await store.findDraw(TOKEN_A, DAY0, 2)).toBeNull();
    expect(await store.listTokenDraws(TOKEN_A)).toEqual([{ kstDay: DAY0, drawIndex: 1 }]);
  });

  it("0009 까지 적용한 DB 에는 표가 없고 0010 을 적용하면 칸 여덟이 상수와 차례까지 같다", async () => {
    const before = await tableColumns(sqliteD1UpTo(9));
    const after = await tableColumns(sqliteD1());

    expect(before["omikuji_draws"]).toBeUndefined();
    expect(after["omikuji_draws"]).toEqual([...OMIKUJI_DRAW_COLUMNS]);
  });
});
