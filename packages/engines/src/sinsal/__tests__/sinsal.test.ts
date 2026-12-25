// @vitest-environment node
/** 이름마다 옛 책의 표를 글자 하나까지 견준다. `book-tables.json` 은 엔진이 아니라 원문 대조를 마친 자료에서 옮긴 표다. */
import { describe, expect, it } from "vitest";

import {
  findSinsal,
  isPair,
  isWonjinPair,
  oldWonjinLetter,
  SINSAL_IDS,
  TWELVE,
  twelveLetter,
  voidBranches,
  GOEGANG,
  type PillarName,
  type SinsalId,
  type SinsalPillars,
} from "..";
import { BRANCHES, STEMS, type Branch, type Pillar, type Stem } from "../../saju/ganzhi";
import book from "./book-tables.json";

type Book = Record<string, Record<string, Record<string, string[]>>>;
const BOOK = book as unknown as Book;

/** 자료는 천간 신과 지지 신을 괄호로 가른다. */
const bare = (name: string) => name.replace(/\(.*\)|월/g, "");
const tableOf = (id: string, way = "main") =>
  Object.fromEntries(Object.entries(BOOK[id]![way]!).map(([from, to]) => [bare(from), to.map((x) => (x.includes("방위") ? "" : bare(x))).filter(Boolean).sort()]));

const ganji = (index: number): Pillar => ({ stem: STEMS[index % 10]!, branch: BRANCHES[index % 12]! });
const SIXTY = Array.from({ length: 60 }, (_, index) => ganji(index));
const text = ({ stem, branch }: Pillar) => stem + branch;
/** 천간이나 지지 하나만 정하고 나머지는 상관없을 때 쓰는 기둥이다. */
const withStem = (stem: Stem): Pillar => SIXTY.find((pillar) => pillar.stem === stem)!;
const withBranch = (branch: Branch): Pillar => SIXTY.find((pillar) => pillar.branch === branch)!;

const AREA: SinsalPillars = { year: ganji(0), month: ganji(0), day: ganji(0), hour: ganji(0) };
const find = (id: SinsalId, part: Partial<SinsalPillars>) => findSinsal({ ...AREA, ...part }).results[id];
const looksOf = (id: SinsalId, way: string, part: Partial<SinsalPillars>) => [...find(id, part).ways.find(({ key }) => key === way)!.looks].sort();

describe("열두 신살", () => {
  it.each(TWELVE)("%s 는 열두 지지 모두 책의 표와 같다", (id) => {
    const ours = Object.fromEntries(BRANCHES.map((branch) => [branch, [twelveLetter(id, branch)]]));
    expect(ours).toEqual(tableOf(id));
  });

  it.each(TWELVE)("%s 는 해와 날에서 같은 표를 쓰고 기준 자리를 세지 않는다", (id) => {
    for (const base of BRANCHES) {
      const pillar = withBranch(base);
      expect(looksOf(id, "year", { year: pillar })).toEqual([twelveLetter(id, base)]);
      expect(looksOf(id, "day", { day: pillar })).toEqual([twelveLetter(id, base)]);
    }
    // 화개·지살·장성은 기준 글자가 곧 찾는 글자인 지지가 있다. 혼자서는 있다고 하지 않는다.
    const self = BRANCHES.filter((branch) => twelveLetter(id, branch) === branch);
    for (const branch of self) {
      const other = withBranch(BRANCHES[(BRANCHES.indexOf(branch) + 1) % 12]!);
      const alone = find(id, { year: withBranch(branch), month: other, day: other, hour: null });
      expect(alone.ways[0]!.found).toEqual([]);
    }
  });
});

describe("날의 천간으로 찾는 이름", () => {
  const cases: [SinsalId, string][] = [
    ["cheoneul", "main"], ["cheoneul", "song"], ["taegeuk", "main"], ["taegeuk", "song"], ["hongyeom", "main"], ["hongyeom", "sammyeong"],
    ["yangin", "main"], ["yangin", "all"], ["munchang", "main"], ["munchang", "seonghak"], ["hakdang", "main"], ["hakdang", "ohaeng"],
    ["amnok", "main"], ["amnok", "whole"], ["geumyeo", "main"],
  ];
  it.each(cases)("%s 의 %s 표가 열 천간 모두 책과 같다", (id, way) => {
    const ours = Object.fromEntries(STEMS.map((stem) => [stem, looksOf(id, way, { day: withStem(stem) })]));
    expect(ours).toEqual(tableOf(id, way));
  });

  it("대표 표로 답하고 책이 다르면 표시만 붙인다", () => {
    const base = { year: withBranch("술"), month: withBranch("술"), hour: withBranch("자") };
    const muDay = find("hongyeom", { ...base, day: { stem: "무", branch: "인" } });
    expect([muDay.verdict, muDay.differs]).toEqual(["no", true]);
    const gapDay = find("hongyeom", { ...base, day: { stem: "갑", branch: "오" } });
    expect([gapDay.verdict, gapDay.differs]).toEqual(["yes", false]);
  });
});

describe("해나 달의 지지로 찾는 이름", () => {
  it("금여록의 해 기준, 천덕, 월덕이 열두 지지 모두 책과 같다", () => {
    const by = (id: SinsalId, way: string, at: PillarName) =>
      Object.fromEntries(BRANCHES.map((branch) => [branch, looksOf(id, way, { [at]: withBranch(branch) })]));
    expect(by("geumyeo", "year", "year")).toEqual(tableOf("geumyeo", "year"));
    expect(by("cheondeok", "main", "month")).toEqual(tableOf("cheondeok"));
    expect(by("cheondeok", "direction", "month")).toEqual(tableOf("cheondeok", "direction"));
    expect(by("woldeok", "main", "month")).toEqual(tableOf("woldeok"));
    expect(by("woldeok", "star", "month")).toEqual(tableOf("woldeok", "star"));
  });

  it("묘월의 천덕은 지지 신이고 사월은 천간 신이다", () => {
    const sin = { stem: "신", branch: "축" } as const;
    const others = { year: withBranch("축"), day: withBranch("축"), hour: sin };
    expect(find("cheondeok", { ...others, month: withBranch("사") }).spots).toEqual([{ at: "hour", part: "stem" }]);
    expect(find("cheondeok", { ...others, month: withBranch("묘") }).spots).toEqual([]);
  });
});

describe("간지로 찾는 이름", () => {
  it("괴강은 육십갑자 전부를 책의 네 갈래와 견준다", () => {
    const tiers = BOOK.goegang!.main!;
    const [all, old, modern, widest] = ["모든 갈래가 넣는 날", "옛 책이 더 넣는 날", "요즘 네 날 목록이 더 넣는 날", "가장 넓게 볼 때만 넣는 날"].map((name) => tiers[name]!);
    for (const day of SIXTY) {
      const name = text(day);
      const { verdict, ways } = find("goegang", { day });
      const hit = Object.fromEntries(ways.map(({ key, found }) => [key, found.length > 0]));
      const always = all!.includes(name);
      expect({ name, ...hit }).toEqual({
        name,
        old: always || old!.includes(name),
        modern: always || modern!.includes(name),
        five: always || old!.includes(name) || modern!.includes(name),
        widest: always || old!.includes(name) || modern!.includes(name) || widest!.includes(name),
      });
      expect(verdict).toBe(always ? "yes" : hit.widest ? "split" : "no");
    }
    expect(GOEGANG.widest).toHaveLength(6);
  });

  it("다른 기둥에만 경진이 있으면 괴강이 아니고 날과 겹치면 겹침으로 알린다", () => {
    const gyeongjin = { stem: "경", branch: "진" } as const;
    expect(find("goegang", { year: gyeongjin }).verdict).toBe("no");
    expect(find("goegang", { year: gyeongjin, day: gyeongjin }).overlap).toEqual(["year"]);
  });

  it.each([["goran", "main"], ["chachak", "main"], ["sibak", "main"]] as const)("%s 는 육십갑자에서 책의 날만 고른다", (id, way) => {
    const listed = Object.values(BOOK[id]!.main!).flat().sort();
    const ours = SIXTY.filter((day) => find(id, { day }).ways.find(({ key }) => key === way)!.found.length > 0).map(text).sort();
    expect(ours).toEqual(listed);
  });

  it("십악대패의 열 날은 녹이 그 묶음에서 빠지는 날과 같다", () => {
    const rok: Readonly<Record<Stem, Branch>> = { 갑: "인", 을: "묘", 병: "사", 정: "오", 무: "사", 기: "오", 경: "신", 신: "유", 임: "해", 계: "자" };
    const byRule = SIXTY.filter((day) => voidBranches(day).includes(rok[day.stem])).map(text).sort();
    expect(byRule).toEqual(Object.values(BOOK.sibak!.main!).flat().sort());
  });

  it("백호살의 일곱 간지는 다섯째 무진부터 아홉 칸마다 온다", () => {
    const ours = SIXTY.filter((day) => find("baekho", { day }).verdict === "yes").map(text);
    expect(ours).toEqual([4, 13, 22, 31, 40, 49, 58].map((index) => text(ganji(index))));
    expect([...ours].sort()).toEqual(Object.values(BOOK.baekho!.main!).flat().sort());
  });

  it("공망은 육십갑자 모두 책의 여섯 묶음과 같다", () => {
    for (const [name, letters] of Object.entries(BOOK.gongmang!.main!)) {
      const members = /\((.*)\)/.exec(name)![1]!.split(" ");
      expect(members).toHaveLength(10);
      for (const [stem, branch] of members) {
        expect([...voidBranches({ stem: stem as Stem, branch: branch as Branch })].sort()).toEqual(letters.map(bare).sort());
      }
    }
  });
});

describe("두 지지의 짝", () => {
  const partners = (id: string, way = "main") => tableOf(id, way);

  it.each([["wonjin", isWonjinPair], ["gwimun", null]] as const)("%s 는 144짝을 책과 견준다", (id, check) => {
    const table = partners(id);
    let count = 0;
    for (const a of BRANCHES) {
      for (const b of BRANCHES) {
        const expected = table[a]!.includes(b);
        const { verdict, pairs } = find(id, { year: withBranch(a), month: withBranch(b), day: withBranch(b), hour: null });
        // 같은 글자를 둘 두었으므로 짝이면 해와 달, 해와 날이 모두 잡힌다.
        expect([a, b, verdict, pairs!.length]).toEqual([a, b, expected ? "yes" : "no", expected ? 2 : 0]);
        expect(check === null ? expected : check(a, b)).toBe(expected);
        if (expected) count += 1;
      }
    }
    expect(count).toBe(12);
  });

  it("원진과 귀문관은 네 짝이 같다", () => {
    const [wonjin, gwimun] = [partners("wonjin"), partners("gwimun")];
    expect(BRANCHES.filter((branch) => wonjin[branch]![0] === gwimun[branch]![0])).toHaveLength(8);
  });

  it("옛 책의 원진은 해에서만 찾고 여자는 글자가 다르다", () => {
    for (const branch of BRANCHES) {
      expect([oldWonjinLetter(branch, "man")]).toEqual(partners("wonjin", "man")[branch]);
      expect([oldWonjinLetter(branch, "woman")]).toEqual(partners("wonjin", "woman")[branch]);
    }
  });

  it("떨어진 기둥도 세고 이웃한 기둥인지 알려 준다", () => {
    const far = find("gwimun", { year: withBranch("축"), month: withBranch("인"), day: withBranch("술"), hour: withBranch("오") });
    expect(far.pairs).toEqual([{ a: "year", b: "hour", adjacent: false }]);
    expect(far.ways.map(({ key, found }) => [key, found.length])).toEqual([["main", 2], ["year", 2], ["adjacent", 0]]);
  });

  it("천라지망은 술해와 진사만 짝이다", () => {
    const table = partners("cheolla");
    for (const a of BRANCHES) {
      for (const b of BRANCHES) expect(isPair(["술해", "진사"], a, b)).toBe(table[a]?.includes(b) ?? false);
    }
  });
});

describe("태어난 시를 모를 때", () => {
  it("시 기둥을 빼고 찾고 뺐다고 알린다", () => {
    const hour = withBranch("유");
    const known = findSinsal({ ...AREA, hour });
    const unknown = findSinsal({ ...AREA, hour: null });
    expect([known.hourKnown, unknown.hourKnown]).toEqual([true, false]);
    expect([known.results.dohwa.verdict, unknown.results.dohwa.verdict]).toEqual(["yes", "no"]);
    for (const id of SINSAL_IDS) {
      const { spots, ways } = unknown.results[id];
      expect([...spots, ...ways.flatMap(({ found }) => found)].filter(({ at }) => at === "hour")).toEqual([]);
    }
  });
});

/** 글에 적은 어림값이다. 글자가 고르게 나온다고 치고 모든 조합을 센다. */
describe("고르게 나온다고 치고 센 값", () => {
  const percent = (hits: number, total: number) => Number(((hits / total) * 100).toFixed(2));
  /** 네 지지의 20,736가지에서 해로만, 해나 날로 찾은 비율이다. */
  function twelveShare(id: (typeof TWELVE)[number]): [number, number] {
    let year = 0, either = 0;
    for (const y of BRANCHES) for (const m of BRANCHES) for (const d of BRANCHES) for (const h of BRANCHES) {
      const byYear = [m, d, h].includes(twelveLetter(id, y));
      const byDay = [y, m, h].includes(twelveLetter(id, d));
      if (byYear) year += 1;
      if (byYear || byDay) either += 1;
    }
    return [percent(year, 20_736), percent(either, 20_736)];
  }

  it("도화는 해로 23퍼센트, 해나 날로 38퍼센트이고 역마는 23퍼센트와 37퍼센트다", () => {
    expect(twelveShare("dohwa")).toEqual([22.97, 38.48]);
    expect(twelveShare("yeokma")).toEqual([22.97, 36.55]);
  });

  /** 날의 천간은 육십갑자의 음양 짝을 지키고 나머지 세 지지는 고르다. */
  function dayStemShare(id: "cheoneul" | "taegeuk", stems: readonly Stem[] = STEMS): number {
    const table = tableOf(id);
    let hits = 0, total = 0;
    for (const day of SIXTY.filter(({ stem }) => stems.includes(stem))) {
      const letters = table[day.stem]!;
      for (const y of BRANCHES) for (const m of BRANCHES) for (const h of BRANCHES) {
        total += 1;
        if ([y, m, day.branch, h].some((branch) => letters.includes(branch))) hits += 1;
      }
    }
    return percent(hits, total);
  }

  it("천을귀인은 열 명에 네댓이고 무·기일의 태극귀인은 열에 여덟이다", () => {
    expect(dayStemShare("cheoneul")).toBe(45.99);
    expect(Math.round(dayStemShare("taegeuk", ["무", "기"]) / 10)).toBe(8);
  });

  it("현침 글자는 열에 여덟아홉이 하나 넘게 가진다", () => {
    // 천간과 지지는 음양이 같은 것끼리만 짝을 이뤄 육십갑자 하나하나로 센다.
    const none = SIXTY.filter(({ stem, branch }) => !["갑", "신"].includes(stem) && !["묘", "오", "신"].includes(branch)).length / 60;
    const share = 1 - none ** 4;
    expect(share).toBeGreaterThan(0.8);
    expect(share).toBeLessThan(0.9);
  });
});
