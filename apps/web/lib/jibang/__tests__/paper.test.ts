import { CLANS, type Clan } from "@crossfate/engines/jibang";
import { describe, expect, it } from "vitest";

import clanGlyphs from "@/content/jesa/jibang-clan-glyphs.json";
import glyphs from "@/content/jesa/jibang-glyphs.json";
import { PAPER, placeCells } from "@/lib/jibang/paper";
import { clanKin, JIBANG_WHO, linesOf, type JibangWho } from "@/lib/jibang/who";

const WHO = Object.keys(JIBANG_WHO) as JibangWho[];
const every = (visit: (name: string, cells: ReturnType<typeof placeCells>) => void, clans: readonly (Clan | null)[] = [CLANS[0] ?? null, null]) => {
  for (const who of WHO) for (const script of ["hangul", "hanja"] as const) for (const clan of clans) visit(`${who} ${script}`, placeCells(linesOf(who, script, clan) ?? []));
};

describe("종이 위 글자 자리", () => {
  it("모든 글자와 빈자리가 종이 안에 들고 위아래로 겹치지 않는다", () => {
    every((name, cells) => {
      const bottoms = new Map<number, number>();
      for (const cell of cells) {
        const half = ("gapHeight" in cell ? cell.gapHeight : cell.size) / 2;
        expect(cell.y - half, name).toBeGreaterThanOrEqual(14);
        expect(cell.y + half, name).toBeLessThanOrEqual(PAPER.height - 14);
        expect(cell.x - cell.size / 2, name).toBeGreaterThan(5);
        expect(cell.x + cell.size / 2, name).toBeLessThan(PAPER.width - 5);
        expect(cell.y - half, name).toBeGreaterThan(bottoms.get(cell.line) ?? 0);
        bottoms.set(cell.line, cell.y + half);
      }
    });
  });

  it("두 분이면 왼쪽이 남자분이고 두 줄의 글자 크기와 첫 글자·끝 글자 높이가 같다", () => {
    const cells = placeCells(linesOf("parents", "hanja", CLANS[0] ?? null) ?? []);
    const [left, right] = [0, 1].map((line) => cells.filter((cell) => cell.line === line));
    expect(left?.[0]?.x).toBeLessThan(right?.[0]?.x ?? 0);
    expect(left?.map((cell) => ("char" in cell ? cell.sound : "")).join("")).toBe("현고학생부군신위");
    expect(new Set(cells.map(({ size }) => size)).size).toBe(1);
    expect([left?.[0]?.y, left?.at(-1)?.y]).toEqual([right?.[0]?.y, right?.at(-1)?.y]);
  });

  it("본관은 여자분이 있을 때만 묻고 두 분이면 여자분의 본관이다", () => {
    expect(WHO.filter((who) => clanKin(who) === null)).toEqual([
      "father",
      "grandfather",
      "maternal_grandfather",
      "maternal_grandmother",
      "maternal_grandparents",
      "great_grandfather",
      "great_great_grandfather",
      "husband",
      "brother",
    ]);
    expect(clanKin("grandparents")).toBe("grandmother");
  });

  it("한자 종이가 없는 분은 외조부모님뿐이고 한글 종이는 모두 있다", () => {
    expect(WHO.filter((who) => linesOf(who, "hanja", null) === null)).toEqual(["maternal_grandfather", "maternal_grandmother", "maternal_grandparents"]);
    expect(WHO.every((who) => linesOf(who, "hangul", null) !== null)).toBe(true);
  });

  it("종이에 나올 수 있는 모든 글자의 윤곽선이 있다", () => {
    const outlines: Readonly<Record<string, string>> = { ...glyphs, ...clanGlyphs };
    every((name, cells) => {
      for (const cell of cells) if ("char" in cell) expect(outlines[cell.char]?.length, `${name} ${cell.char}`).toBeGreaterThan(20);
    }, [null, ...CLANS]);
  });
});
