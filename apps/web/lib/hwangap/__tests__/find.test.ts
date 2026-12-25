/** 넣은 생일로 찾은 이름과 날짜, 그 날로 지은 글을 본다. 음력 날짜 자체는 엔진의 feasts.test.ts 가 본다. */
import { describe, expect, it, vi } from "vitest";

import type { FeastId } from "@crossfate/engines/birth-year/korean-life";

import { HWANGAP_COPY } from "@/content/hwangap";

import { EMPTY_FIND, findFeasts, firstBirthYear, type FindInput, type Found } from "../find";
import { familyText, whenNotes, type FeastNames, type ToolWords } from "../words";

// 태어난 해 아흔일곱을 모두 도는 시험이 있다.
vi.setConfig({ testTimeout: 60_000 });

const TODAY = "2026-12-25";
const words: ToolWords = {
  tool: HWANGAP_COPY.tool,
  family: HWANGAP_COPY.family,
  names: Object.fromEntries(HWANGAP_COPY.names.items.map(({ id, name, word }) => [id, { name, word }])) as Record<FeastId, FeastNames[FeastId]>,
};

const input = (year: number | string, calendar: FindInput["calendar"] = "", month = 0, day = 0, born = ""): FindInput => ({
  year: String(year),
  calendar,
  month: month === 0 ? "" : String(month),
  day: day === 0 ? "" : String(day),
  born,
});
const find = (one: FindInput, today = TODAY) => {
  const found = findFeasts(one, today);
  if (found.kind !== "feasts") throw new Error(`답이 아니라 ${found.kind} 이다`);
  return found;
};
const dates = ({ feasts }: Extract<Found, { kind: "feasts" }>) => feasts.map(({ id, custom, full, status }) => [id, custom.date ?? custom.year, full?.date ?? full?.year ?? null, status]);

describe("태어난 해만 넣으면", () => {
  it("가까운 이름부터 셋을 해로 답한다", () => {
    expect(dates(find(input(1958)))).toEqual([
      ["chilsun", 2027, 2028, "next"],
      ["huisu", 2034, null, null],
      ["palsun", 2037, 2038, null],
    ]);
    expect(dates(find(input(1967)))[0]).toEqual(["hwangap", 2027, null, "next"]);
  });

  it("두 자리 해를 1900년대로 읽고 읽은 해를 알린다", () => {
    expect(find(input("67"))).toMatchObject({ year: 1967, short: true });
    expect(find(input("1967"))).toMatchObject({ year: 1967, short: false });
  });

  it.each(["", "1", "19", "20", "26", "195"])("「%s」 는 아직 다 넣지 않은 해라 답하지 않는다", (year) => {
    expect(findFeasts(input(year), TODAY)).toEqual({ kind: "empty" });
  });

  it("백수를 지난 해는 받지 않고 그 앞자리는 때를 따라 오른다", () => {
    expect([2026, 2029, 2030].map(firstBirthYear)).toEqual([1930, 1931, 1932]);
    expect(findFeasts(input(1929), TODAY)).toEqual({ kind: "error", error: "early", year: 1929 });
    expect(find(input(1930)).feasts.at(-1)?.id).toBe("baeksu");
    expect(findFeasts(input(2027), TODAY)).toEqual({ kind: "error", error: "late", year: 2027 });
  });
});

describe("생일까지 넣으면", () => {
  it("음력 생일을 두 셈법의 양력 날짜로 옮긴다", () => {
    const { feasts } = find(input(1958, "lunar", 3, 10));
    expect(feasts[0]).toMatchObject({
      id: "chilsun",
      custom: { date: "2027-04-16", saturdays: { before: "2027-04-10", after: "2027-04-17" } },
      full: { date: "2028-04-04", saturdays: { before: "2028-04-01", after: "2028-04-08" } },
      status: "next",
      crosses: false,
    });
  });

  it("양력 해를 넘기는 음력 생일은 되묻고 고른 해로 센다", () => {
    const asked = findFeasts(input(1959, "lunar", 12, 20), TODAY);
    expect(asked).toMatchObject({ kind: "ask", births: [{ solar: "1959-01-28" }, { solar: "1960-01-18" }] });
    const early = find(input(1959, "lunar", 12, 20, "1959-01-28"));
    expect(early.born).toBe("1959-01-28");
    expect(early.feasts[0]).toMatchObject({ id: "chilsun", custom: { date: "2028-01-16" }, full: { date: "2029-02-03" } });
    const late = find(input(1959, "lunar", 12, 20, "1960-01-18"));
    expect(late.feasts[0]).toMatchObject({ id: "chilsun", custom: { date: "2029-02-03" } });
    // 잘못 골랐으면 답을 보고 다시 고를 수 있다.
    for (const found of [early, late]) expect(found.births.map(({ solar }) => solar)).toEqual(["1959-01-28", "1960-01-18"]);
  });

  it("두 셈법의 양력 해가 둘 벌어지면 해를 넘긴다고 알린다", () => {
    expect(find(input(1948, "lunar", 11, 28, "1948-12-28")).feasts[0]).toMatchObject({ id: "palsun", custom: { date: "2027-12-25" }, full: { date: "2029-01-12" }, crosses: true });
  });

  it("2월 29일생은 평년에 28일로 적는다", () => {
    const { feasts } = find(input(1960, "solar", 2, 29));
    expect(feasts[0]).toMatchObject({ id: "chilsun", custom: { date: "2029-02-28", clamped: true } });
    expect(whenNotes(words.tool, feasts[0]!.custom, "solar")).toContain(words.tool.clampedSolar);
  });

  it("추석이 생일이면 추석이라고 알린다", () => {
    const { custom } = find(input(1948, "lunar", 8, 15)).feasts[0]!;
    expect(custom).toMatchObject({ date: "2027-09-15", holiday: "chuseok" });
    expect(whenNotes(words.tool, custom, "lunar")).toEqual([words.tool.chuseok, "가까운 토요일은 9월 11일과 9월 18일이에요."]);
  });

  it("음력 2050년을 넘으면 양력 날짜를 지어내지 않고 형제에게 보낼 글도 비운다", () => {
    const one = input(1991, "lunar", 5, 5);
    const found = find(one);
    expect(found.feasts[0]).toMatchObject({ id: "hwangap", custom: { year: 2051, date: null } });
    expect(whenNotes(words.tool, found.feasts[0]!.custom, "lunar")).toEqual(["음력 2051년 생일이에요. 2050년 뒤의 양력 날짜는 아직 셈하지 않아요."]);
    expect(familyText(words, found, one, TODAY)).toBeNull();
  });

  it("없는 날은 달력마다 다르게 알린다", () => {
    expect(findFeasts(input(1958, "solar", 2, 30), TODAY)).toMatchObject({ kind: "error", error: "noSolar" });
    expect(findFeasts(input(1958, "lunar", 1, 30), TODAY)).toMatchObject({ kind: "error", error: "noLunar" });
  });

  it("양력인지 음력인지 고르지 않았으면 해만 답하고 골라 달라고 한다", () => {
    expect(find(input(1958, "", 3, 10))).toMatchObject({ needsCalendar: true, feasts: [{ custom: { date: null } }, {}, {}] });
  });
});

describe("지난 이름", () => {
  it.each<[string, FindInput, unknown[]]>([
    ["2028-01-10", input(1958, "solar", 5, 5), ["chilsun", "2027-05-05", "2028-05-05", "fullNow"]],
    ["2027-01-10", input(1957, "solar", 3, 3), ["chilsun", "2026-03-03", "2027-03-03", "fullNow"]],
    ["2026-12-25", input(1957, "solar", 3, 3), ["chilsun", "2026-03-03", "2027-03-03", "passed"]],
    ["2026-12-25", input(1957, "solar", 12, 25), ["chilsun", "2026-12-25", "2027-12-25", "now"]],
    ["2026-12-25", input(1957), ["chilsun", 2026, 2027, "now"]],
    ["2028-01-10", input(1958), ["chilsun", 2027, 2028, "fullNow"]],
  ])("%s 에 %o", (today, one, first) => {
    expect(dates(find(one, today))[0]).toEqual(first);
  });

  it("세는나이로 챙기는 날이 지났으면 형제에게 만 나이로 챙기는 날을 보낸다", () => {
    const one = input(1957, "solar", 3, 3);
    expect(familyText(words, find(one), one, TODAY)).toBe(
      "**엄마** 칠순 날짜 찾아봤어. 만 나이로 챙기면 2027년 3월 3일 수요일이야. 모이는 건 2월 27일과 3월 6일 토요일 가운데 언제가 좋아?",
    );
  });
});

/** 받침과 맞지 않는 조사다. 낱말 끝에 붙은 것만 본다. */
function wrongJosa(text: string): readonly string[] {
  const closed = (letter: string) => (letter.charCodeAt(0) - 0xac00) % 28 !== 0;
  return [...text.matchAll(/([가-힣])(은|는|을|를|과|와|이에요|예요|이야|야|이라)(?=[\s.,?]|$)/g)]
    .filter(([, before = "", josa = ""]) => (["은", "을", "과", "이에요", "이야", "이라"].includes(josa) ? !closed(before) : closed(before)))
    .map(([found]) => found);
}

describe("어떤 생일을 넣어도", () => {
  it("형제에게 보낼 글과 날짜 설명에 빈 자리와 어긋난 조사가 없다", () => {
    const texts = new Set<string>();
    for (const [today, step] of [["2026-12-25", 1], ["2027-06-30", 5], ["2028-02-29", 5]] as const) {
      for (let year = firstBirthYear(Number(today.slice(0, 4))); year <= Number(today.slice(0, 4)); year += step) {
        for (const calendar of ["", "solar", "lunar"] as const) {
          for (const [month, day] of [[0, 0], [1, 1], [2, 28], [3, 10], [8, 15], [11, 28], [12, 20]] as const) {
            const first = findFeasts(input(year, calendar, month, day), today);
            const inputs = first.kind === "ask" ? first.births.map(({ solar }) => input(year, calendar, month, day, solar)) : [input(year, calendar, month, day)];
            for (const one of inputs) {
              const found = find(one, today);
              const text = familyText(words, found, one, today);
              if (text !== null) texts.add(text);
              for (const { custom, full } of found.feasts) for (const when of [custom, full]) if (when !== null) for (const note of whenNotes(words.tool, when, calendar)) texts.add(note);
            }
          }
        }
      }
    }
    expect(texts.size).toBeGreaterThan(1000);
    expect([...texts].filter((text) => /[{}]|undefined|null|NaN/.test(text))).toEqual([]);
    expect([...new Set([...texts].flatMap(wrongJosa))]).toEqual([]);
  });

  it("빈 칸으로 시작한다", () => {
    expect(findFeasts(EMPTY_FIND, TODAY)).toEqual({ kind: "empty" });
  });
});
