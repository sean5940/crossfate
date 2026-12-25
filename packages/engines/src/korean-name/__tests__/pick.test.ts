import { describe, expect, it } from "vitest";

import { computeManseTable } from "../../manse/table";
import { BRANCHES, STEMS, type Pillar } from "../../saju/ganzhi";
import { KOREAN_NAMES, NAME_CHARS } from "../names";
import { motherElement, NAME_ELEMENTS, nameSets, pillarIndex, readKoreanNames, scarceElement, suitsBirthYear, type NameWish } from "../pick";

const WISHES: readonly NameWish[] = ["f", "m", "any"];
const DAYS = Array.from({ length: 60 }, (_, day) => day);
const BIRTH_YEARS = [1900, 1978, 1994, 1995, 2003, 2015, 2026];

function everyQuery() {
  return NAME_ELEMENTS.flatMap((element) =>
    WISHES.flatMap((wish) => DAYS.flatMap((day) => BIRTH_YEARS.map((birthYear) => ({ element, wish, day, birthYear })))),
  );
}

describe("이름 자료", () => {
  it("번호가 겹치지 않고 한자는 두 글자이며 저마다 그 오행의 부수를 하나 이상 담는다", () => {
    expect(new Set(KOREAN_NAMES.map(({ id }) => id)).size).toBe(143);
    for (const { hangul, hanja, element } of KOREAN_NAMES) {
      expect([...hangul]).toHaveLength(2);
      const chars = [...hanja].map((char) => NAME_CHARS[char]);
      expect(chars, hangul).toHaveLength(2);
      expect(chars.every((char) => char !== undefined), hangul).toBe(true);
      expect(chars.some((char) => char?.element === element), hangul).toBe(true);
    }
  });

  it("카드 주소에 실리는 번호와 이름의 짝을 바꾸지 않는다", () => {
    const line = KOREAN_NAMES.map(({ id, hangul, hanja }) => `${id}${hangul}${hanja}`).join();
    let hash = 0x811c9dc5;
    for (const char of line) hash = Math.imul(hash ^ (char.codePointAt(0) ?? 0), 0x01000193);
    expect((hash >>> 0).toString(16)).toMatchInlineSnapshot(`"2e78d4da"`);
  });
});

describe("오행 고르기", () => {
  it("낳는 오행을 안다", () => {
    expect(NAME_ELEMENTS.map(motherElement)).toEqual(["수", "목", "화", "토", "금"]);
  });

  it("하나뿐인 가장 적은 오행을 고른다", () => {
    expect(scarceElement({ 목: 2, 화: 0, 토: 2, 금: 1, 수: 1 }, "갑")).toBe("화");
  });

  it("같으면 일간을 낳는 오행을 고른다", () => {
    expect(scarceElement({ 목: 3, 화: 0, 토: 3, 금: 0, 수: 0 }, "갑")).toBe("수");
  });

  it("낳는 오행이 끼지 않으면 나무부터 물까지의 차례를 따른다", () => {
    expect(scarceElement({ 목: 3, 화: 0, 토: 2, 금: 0, 수: 1 }, "갑")).toBe("화");
  });

  it("육십갑자 번호를 매긴다", () => {
    const all: Pillar[] = DAYS.map((day) => ({ stem: STEMS[day % 10] ?? "갑", branch: BRANCHES[day % 12] ?? "자" }));
    expect(all.map(pillarIndex)).toEqual(DAYS);
  });
});

describe("이름 셋", () => {
  it("모든 일주·오행·느낌에서 늘 서로 다른 셋이고 한글이나 가나가 겹치지 않는다", () => {
    for (const query of everyQuery()) {
      const sets = nameSets(query);
      const at = JSON.stringify(query);
      expect(sets.length, at).toBeGreaterThan(3);
      for (const set of sets) {
        for (const key of ["id", "hangul", "kana"] as const) expect(new Set(set.map((name) => name[key])).size, at).toBe(3);
        expect(set.every(({ element, feel }) => element === query.element && (query.wish === "any" || feel === "u" || feel === query.wish)), at).toBe(true);
      }
    }
  });

  it("끝까지 넘기면 묶음의 이름을 빠짐없이 본다", () => {
    for (const query of everyQuery()) {
      const pool = KOREAN_NAMES.filter(({ element, feel }) => element === query.element && (query.wish === "any" || feel === "u" || feel === query.wish));
      expect(new Set(nameSets(query).flat().map(({ id }) => id)).size).toBe(pool.length);
    }
  });

  it("첫 셋에 태어난 때에 어울리는 이름이 하나는 든다", () => {
    for (const query of everyQuery()) {
      const [first = [], ...rest] = nameSets(query);
      const fits = (name: (typeof first)[number]) => suitsBirthYear(name, query.birthYear);
      if ([first, ...rest].flat().some(fits)) expect(first.some(fits), JSON.stringify(query)).toBe(true);
    }
  });

  it("일주가 다르면 첫 셋도 여러 가지다", () => {
    for (const element of NAME_ELEMENTS) {
      const firsts = DAYS.map((day) => nameSets({ element, wish: "any", day, birthYear: 2000 })[0]?.map(({ id }) => id).join());
      expect(new Set(firsts).size).toBeGreaterThan(20);
    }
  });
});

describe("생일에서 이름까지", () => {
  it("같은 입력이면 같은 답이고 시각을 넣어도 바뀌지 않는다", () => {
    const input = { date: "1996-07-12" };
    expect(readKoreanNames(input, "any")).toEqual(readKoreanNames(input, "any"));
    expect(readKoreanNames({ ...input, time: "23:50" }, "any")).toEqual(readKoreanNames(input, "any"));
  });

  it("여섯 글자는 만세력이 시각을 모를 때와 같다. 절기가 바뀌는 날도 같다", () => {
    for (const date of ["1996-07-12", "2000-02-04", "2000-02-05", "1984-02-04", "2026-03-05", "1960-11-07"]) {
      const table = computeManseTable({ date });
      const read = readKoreanNames({ date }, "f");
      if (!table.ok || !read.ok) throw new Error(date);
      expect(read.pillars).toEqual({ year: table.year.pillar, month: table.month.pillar, day: table.day.pillar });
      expect(read.counts).toEqual(table.elements);
      expect(Object.values(read.counts).reduce((sum, count) => sum + count, 0)).toBe(6);
    }
  });

  it("없는 날과 표 밖의 해를 거른다", () => {
    expect(readKoreanNames({ date: "2001-02-29" }, "f")).toEqual({ ok: false, error: "invalid_date" });
    expect(readKoreanNames({ date: "1899-12-31" }, "f")).toEqual({ ok: false, error: "out_of_range" });
  });
});
