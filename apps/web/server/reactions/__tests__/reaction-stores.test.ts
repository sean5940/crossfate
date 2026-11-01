// @vitest-environment node
import { describe, expect, it } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";

import { createD1ReactionStore } from "../d1-reaction-store";
import { createMemoryReactionStore } from "../memory-reaction-store";
import type { ReactionStore } from "../reaction-store";

const T1 = new Date("2026-11-03T01:00:00.000Z");
const T2 = new Date("2026-11-03T01:05:00.000Z");
const ITEM = "type32:a:0";

const implementations: { name: string; make: () => Promise<ReactionStore> | ReactionStore }[] = [
  { name: "메모리", make: () => createMemoryReactionStore() },
  { name: "D1", make: () => createD1ReactionStore(sqliteD1()) },
];

describe.each(implementations)("$name 반응 저장소", ({ make }) => {
  it("같은 결과와 항목에 두 번 저장하면 한 건만 남고 값과 시각은 둘째 것이다", async () => {
    const store = await make();
    await store.saveReaction("r-x", ITEM, "yes", T1);
    const second = await store.saveReaction("r-x", ITEM, "no", T2);

    expect(second).toEqual({ resultId: "r-x", itemKey: ITEM, value: "no", reactedAt: T2 });
    expect(await store.listReactionRows()).toEqual([second]);
    expect(await store.listReactions("r-x")).toEqual({ [ITEM]: "no" });
  });

  it("같은 반응을 두 번 지우면 첫 번째만 지웠다고 답하고 다른 결과의 반응은 남는다", async () => {
    const store = await make();
    await store.saveReaction("r-x", ITEM, "yes", T1);
    await store.saveReaction("r-y", ITEM, "yes", T1);

    expect(await store.clearReaction("r-x", ITEM)).toEqual({ removed: true });
    expect(await store.clearReaction("r-x", ITEM)).toEqual({ removed: false });
    expect(await store.listReactions("r-y")).toEqual({ [ITEM]: "yes" });
  });
});

describe("메모리 반응 저장소 실패 지정", () => {
  it("failNext 로 지정한 메서드는 다음 한 번만 던지고 기록을 건드리지 않으며 그다음은 정상이다", async () => {
    const store = createMemoryReactionStore();
    store.failNext("saveReaction", new Error("지정한 실패"));

    await expect(store.saveReaction("r-x", ITEM, "yes", T1)).rejects.toThrow("지정한 실패");
    expect(store.snapshot()).toEqual([]);

    await store.saveReaction("r-x", ITEM, "yes", T1);
    expect(store.snapshot()).toHaveLength(1);
  });
});
