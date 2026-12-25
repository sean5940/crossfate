// @vitest-environment node
/** 지금 지나는 대운과 읽을 해가 날짜에 맞게 정해지는지, 카드 주소에 일간 말고 아무것도 없는지 본다. */
import { describe, expect, it } from "vitest";

import { computeDateTool } from "@/components/date-tools/compute";
import { STEM_IDS, STEMS } from "@/content/date-tools/codes";
import { loadDateTools } from "@/lib/date-tools/load";
import { DAY_CARD_VERSION, dayCardImage, parseSharedDay, sharedDayHref } from "@/lib/date-tools/shared-day";

async function manse(todayKst: string, birth: { date: string; time?: string; gender?: "male" | "female" }) {
  const computed = computeDateTool(await loadDateTools(), {
    tool: "manse", input: birth, today: todayKst, todayKst, purpose: "move", month: todayKst.slice(0, 7),
  });
  if (!computed.ok || computed.result.tool !== "manse") throw new Error("만세력을 계산하지 못했다");
  return computed.result;
}

const name = ({ stem, branch }: { stem: string; branch: string }) => `${stem}${branch}`;

describe("읽을 해", () => {
  const birth = { date: "1987-07-05", time: "08:30", gender: "female" } as const;

  it.each([
    ["2026-10-31", 2026, "병오", "을사", "2026-02-04"],
    ["2026-11-01", 2027, "정미", "병오", "2027-02-04"],
    ["2026-12-25", 2027, "정미", "병오", "2027-02-04"],
    ["2027-01-01", 2027, "정미", "병오", "2027-02-04"],
    ["2027-10-31", 2027, "정미", "병오", "2027-02-04"],
    ["2027-11-01", 2028, "무신", "정미", "2028-02-04"],
  ])("%s 에는 %i년을 읽는다", async (today, year, pillar, before, from) => {
    const read = (await manse(today, birth)).year;
    expect([read.year, name(read.pillar), name(read.before), read.from]).toEqual([year, pillar, before, from]);
  });

  it("그 해 천간의 십신을 일간에서 센다", async () => {
    // 1990-06-15 는 신해일이다. 정화는 신금을 다스리고 음양이 같아 편관이다.
    expect((await manse("2026-12-25", { date: "1990-06-15" })).year.god).toBe("편관");
  });
});

describe("지금 지나는 대운", () => {
  it("세는나이가 든 칸을 고른다", async () => {
    const { table, luckNow } = await manse("2026-12-25", { date: "1987-07-05", time: "08:30", gender: "female" });
    const row = table.daewoon?.rows.find(({ index }) => index === luckNow);
    const age = 2026 - 1987 + 1;
    expect(row?.startAge).toBeLessThanOrEqual(age);
    expect((row?.startAge ?? 0) + 10).toBeGreaterThan(age);
  });

  it("성별을 고르지 않았거나 첫 대운 전이면 없다", async () => {
    expect((await manse("2026-12-25", { date: "1987-07-05", time: "08:30" })).luckNow).toBeNull();
    const baby = await manse("2026-12-25", { date: "2026-12-20", time: "08:30", gender: "male" });
    const first = baby.table.daewoon?.rows[0]?.startAge ?? 0;
    expect(baby.luckNow === null).toBe(first > 1);
  });
});

describe("일간 카드 주소", () => {
  it("일간 코드 하나만 싣고 그대로 되읽는다", () => {
    for (const [index, id] of STEM_IDS.entries()) {
      expect(sharedDayHref("ko", id)).toBe(`/manse?day=${id}`);
      expect(sharedDayHref("en", id)).toBe(`/en/manse?day=${id}`);
      expect(dayCardImage("ja", id)).toBe(`/og/ja/manse-${id}.jpg?v=${DAY_CARD_VERSION}`);
      expect(parseSharedDay(id)).toBe(STEMS[index]);
    }
  });

  it.each([undefined, "", "1990-05-16", "GAP", "gap ", "__proto__", ["gap", "eul"]])("코드가 아닌 값 %j 는 버린다", (value) => {
    expect(parseSharedDay(value)).toBeNull();
  });
});
