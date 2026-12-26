import { describe, expect, it } from "vitest";

import { MATCH_AXES, matchTier, pickBoard, type BoardAxis, type BoardReading, type MatchReading } from "../index";

/** 갈래마다 `fit` 을 정한 궁합이다. 적지 않은 갈래는 0 이다. 글이 참이 되도록 두 사람의 자리를 값에 맞춘다. */
function item(id: string, values: Partial<Record<BoardAxis, number>>, day = 1): BoardReading {
  const verdicts = MATCH_AXES.map((def) => {
    const fit = values[def.id as BoardAxis] ?? 0;
    const apart = def.kind === "complementary" ? fit > 0 : fit < 0;
    return {
      def,
      scored: def.kind !== "contextual",
      fit,
      sides: apart ? ["positive", "negative"] : ["positive", "positive"],
      gap: apart ? 2 : 0,
    };
  });
  return {
    id,
    createdAt: `2026-12-${String(day).padStart(2, "0")}T00:00:00.000Z`,
    reading: { verdicts, splits: [], overall: 0 } as unknown as MatchReading,
  };
}

const slotsOf = (items: BoardReading[]) => Object.fromEntries(pickBoard(items).slots.map((s) => [s.axis, s.ids]));

describe("갈래마다 잘 맞는 사람", () => {
  it("한 명이면 잘 맞는 갈래만 자리 차례대로 낸다", () => {
    expect(pickBoard([item("a", { M1: 1.5, M3: 1, M4: 0.2 })]).slots).toEqual([
      { axis: "M3", ids: ["a"] },
      { axis: "M1", ids: ["a"] },
    ]);
  });

  it("한 명이고 잘 맞는 갈래가 없으면 가장 가까운 갈래 하나만 낸다", () => {
    expect(pickBoard([item("a", { M1: 0.2, M4: 0.1 })]).slots).toEqual([{ axis: "M4", ids: ["a"] }]);
  });

  it("아무도 없으면 자리도 없다", () => {
    expect(pickBoard([])).toEqual({ slots: [], lines: {} });
  });

  it("두 명부터는 다섯 자리를 늘 같은 차례로 낸다", () => {
    const picked = pickBoard([item("a", { M2: 1, M3: 0.5 }), item("b", { M5: 1 })]);
    expect(picked.slots.map((s) => s.axis)).toEqual(["M2", "M5", "M3", "M4", "M1"]);
    expect(slotsOf([item("a", { M2: 1, M3: 0.5 }), item("b", { M5: 1 })])).toMatchObject({ M2: ["a"], M5: ["b"], M3: ["a"] });
  });

  it("모두 부딪히면 자리를 비운다", () => {
    const low = [item("a", { M2: -0.5 }), item("b", { M2: -1 })];
    expect(matchTier(low[0]!.reading.verdicts.find((v) => v.def.id === "M2")!)).toBe("low");
    expect(slotsOf(low).M2).toEqual([]);
  });

  it("값이 커도 글이 맞지 않아 가운데인 사람은 잘 맞는 사람을 제치지 않는다", () => {
    const middle = item("middle", { M2: 0.6 });
    const m2 = middle.reading.verdicts.find((v) => v.def.id === "M2")!;
    // 값은 가깝다고 나왔지만 한 사람은 새 곳을, 한 사람은 가던 곳을 좋아한다.
    Object.assign(m2, { sides: ["positive", "negative"], gap: 0.8 });
    expect(matchTier(m2)).toBe("mid");
    expect(slotsOf([middle, item("fits", { M2: 0.3 })]).M2).toEqual(["fits"]);
    expect(slotsOf([middle, item("clashes", { M2: -1 })]).M2).toEqual(["middle"]);
  });

  it.each([2, 3, 4])("값이 같은 %i명은 모두 자리에 든다", (count) => {
    const tied = Array.from({ length: count }, (_, i) => item(`t${i}`, { M2: 1 }, i + 1));
    // 다른 갈래도 모두 같아 최근에 본 사람부터다.
    expect(slotsOf([...tied, item("z", {}, 9)]).M2).toEqual(tied.map((t) => t.id).reverse());
  });

  it("값이 같으면 다른 자리가 적은 사람, 최근에 본 사람, 아이디 차례로 적는다", () => {
    const items = [
      item("busy", { M2: 1, M5: 2, M3: 2, M4: 2, M1: 2 }, 9),
      item("old", { M2: 1 }, 1),
      item("new-a", { M2: 1 }, 5),
      item("new-b", { M2: 1 }, 5),
    ];
    expect(slotsOf(items).M2).toEqual(["new-b", "new-a", "old", "busy"]);
  });
});

describe("사람마다 한 줄", () => {
  const lineOf = (values: Partial<Record<BoardAxis, number>>) => pickBoard([item("a", values)]).lines.a;

  it.each<BoardAxis>(["M1", "M2", "M3", "M4", "M5"])("잘 맞는 갈래가 여럿이면 값이 가장 큰 %s 를 고른다", (axis) => {
    expect(lineOf({ M1: 1, M2: 1, M3: 1, M4: 1, M5: 1, [axis]: 1.5 })).toEqual({ kind: "fit", axis });
  });

  it("값까지 같으면 정해 둔 차례로 고른다", () => {
    expect(lineOf({ M1: 1, M2: 1, M3: 1, M4: 1, M5: 1 })).toEqual({ kind: "fit", axis: "M5" });
    expect(lineOf({ M1: 1, M2: 1, M3: 1, M4: 1 })).toEqual({ kind: "fit", axis: "M1" });
    expect(lineOf({ M2: 1, M3: 1, M4: 1 })).toEqual({ kind: "fit", axis: "M4" });
    expect(lineOf({ M2: 1, M3: 1 })).toEqual({ kind: "fit", axis: "M3" });
  });

  it("잘 맞는 갈래가 없으면 값이 가장 큰 갈래를 고르고 M1 은 고르지 않는다", () => {
    expect(lineOf({ M1: 0.2, M2: 0.15, M4: 0.1 })).toEqual({ kind: "closest", axis: "M2" });
    expect(lineOf({ M2: -2, M3: -1, M4: -2, M5: -2 })).toEqual({ kind: "closest", axis: "M3" });
    expect(lineOf({})).toEqual({ kind: "closest", axis: "M5" });
    expect(lineOf({ M5: -1 })).toEqual({ kind: "closest", axis: "M3" });
    expect(lineOf({ M5: -1, M3: -1 })).toEqual({ kind: "closest", axis: "M2" });
  });
});

it("모두에게 한 줄이 있고 넘긴 차례를 바꿔도 답이 같다", () => {
  const items = Array.from({ length: 30 }, (_, i) =>
    item(`p${i}`, { M1: (i % 9) / 2 - 2, M2: (i % 5) - 2, M3: (i % 7) / 2 - 1, M4: (i % 3) - 1, M5: (i % 4) - 2 }, (i % 6) + 1),
  );
  const picked = pickBoard(items);
  expect(Object.keys(picked.lines)).toHaveLength(items.length);
  expect(pickBoard([...items].reverse())).toEqual(picked);
  expect(pickBoard(items)).toEqual(picked);
});
