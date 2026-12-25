import { describe, expect, it, vi } from "vitest";

import { YEAR_INFO_YEARS } from "@/lib/birth-year/years";
import { termIn } from "@/server/jeolgi/terms";

import { ageIndexView, birthYearSeo, clockOf, samjaeView, turnTable, yearInfoView } from "../view";

vi.mock("server-only", () => ({}));

const at = (iso: string) => new Date(iso);
/** 한국 시각 2026년 12월 31일 23시 59분 59초와 그 1초 뒤다. */
const LAST_SECOND = at("2026-12-31T14:59:59Z");
const FIRST_SECOND = at("2026-12-31T15:00:00Z");
const CHRISTMAS = at("2026-12-25T03:00:00Z");

describe("올해와 새해", () => {
  it("한국 시각 1월 1일 0시에 넘어간다", () => {
    expect(clockOf("ko", LAST_SECOND)).toMatchObject({ thisYear: 2026, nextYear: 2027, titleYear: 2027 });
    expect(clockOf("ko", FIRST_SECOND)).toMatchObject({ thisYear: 2027, nextYear: 2028, titleYear: 2027 });
  });

  it("제목의 해는 11월에 새해로 바뀐다", () => {
    expect(clockOf("ko", at("2027-10-31T14:59:59Z")).titleYear).toBe(2027);
    expect(clockOf("ko", at("2027-10-31T15:00:00Z")).titleYear).toBe(2028);
  });

  it("나이표의 칸 이름과 끝 줄이 해를 따라 넘어간다", () => {
    const before = ageIndexView("ko", LAST_SECOND);
    const after = ageIndexView("ko", FIRST_SECOND);
    expect(before.columns.full).toEqual(["2026년 만 나이", "2027년 만 나이"]);
    expect(after.columns.full).toEqual(["2027년 만 나이", "2028년 만 나이"]);
    expect(before.decades[0]?.rows[0]).toMatchObject({ year: 2026, ages: [0, 1] });
    expect(after.decades[0]?.rows[0]).toMatchObject({ year: 2027, ages: [0, 1] });
  });
});

describe("나이표", () => {
  const rows = ageIndexView("ko", CHRISTMAS).decades.flatMap((decade) => decade.rows);

  it("1930년생부터 올해 태어난 사람까지 빠짐없이 한 줄씩이다", () => {
    expect(rows.map(({ year }) => year).sort((a, b) => a - b)).toEqual(Array.from({ length: 97 }, (_, i) => 1930 + i));
  });

  it("손으로 센 나이와 띠와 설날이 맞다", () => {
    const row = (year: number) => rows.find((each) => each.year === year);
    expect(row(1993)).toMatchObject({ ages: [33, 34], counting: 35, sign: "닭띠", newYear: "1/23" });
    expect(row(1967)).toMatchObject({ ages: [59, 60], counting: 61, sign: "양띠", newYear: "2/9" });
    expect(row(1988)).toMatchObject({ ages: [38, 39], counting: 40, sign: "용띠", newYear: "2/18" });
    expect(row(1997)).toMatchObject({ sign: "소띠", newYear: "2/8" });
  });

  it("브라우저에 넘기는 표에는 해마다 숫자 일곱 개만 있다", () => {
    const table = turnTable("ko", 2026);
    expect(table).toHaveLength(97);
    expect(table.every((row) => row.length === 7 && row.every(Number.isInteger))).toBe(true);
    expect(table.find(([year]) => year === 1993)).toEqual([1993, 1, 23, 2, 4, 4, 37]);
  });
});

describe("2027년 소개", () => {
  const view = yearInfoView("ko", 2027, CHRISTMAS);

  it("설날·추석과 연휴, 대체공휴일이 맞다", () => {
    expect(view.dates.items.map(({ key, date, weekday, notes }) => [key, date, weekday, ...notes])).toEqual([
      ["newYear", "2월 7일", "일요일", "연휴는 2월 6일부터 2월 8일까지예요.", "2월 9일 화요일이 대체공휴일이에요."],
      ["chuseok", "9월 15일", "수요일", "연휴는 9월 14일부터 9월 16일까지예요."],
    ]);
    expect(view.countdown).toBe("설날까지 44일 남았어요.");
  });

  it("띠가 바뀌는 날을 설날과 입춘으로 나란히 말한다", () => {
    expect(view.turn.text).toBe(
      "2월 6일까지는 말띠, 설날인 2월 7일부터는 양띠예요. 사주에서는 2월 4일 오전 10시 46분 입춘에 해가 바뀐다고 봐요. 입춘부터 설날 사이에 태어나면 사주로는 벌써 양띠예요.",
    );
    expect(view.turn.note).toBeNull();
  });

  it("그해에 입학·성년·환갑·칠순·팔순·백 살을 맞는 태어난 해가 자료와 같다", () => {
    expect(Object.fromEntries(view.milestones.items.map(({ key, born }) => [key, born]))).toEqual({
      school: "2020년생",
      adult: "2008년생",
      hwangap: "1967년생",
      chilsun: "1958년생",
      palsun: "1948년생",
      hundred: "1928년생",
    });
  });

  it("2026년에는 앞날로, 2027년에는 올해로, 2028년에는 지난해로 읽힌다", () => {
    expect(view.lead).toContain("간지로 정미년이에요");
    expect(yearInfoView("ko", 2027, FIRST_SECOND).lead).toContain("올해는 정미년이에요");
    expect(yearInfoView("ko", 2027, at("2027-02-07T03:00:00Z")).countdown).toBe("오늘이 설날이에요.");
    const past = yearInfoView("ko", 2027, at("2028-03-01T03:00:00Z"));
    expect(past.lead).toContain("지난 정미년이에요");
    expect(past.countdown).toBe("설날은 2월 7일이었어요.");
    expect(past.turn.title).toBe("2027년 1·2월에 태어났으면 무슨 띠예요?");
  });
});

describe("2028년 소개", () => {
  const view = yearInfoView("ko", 2028, CHRISTMAS);

  it("입춘 시각이 절기 쪽과 같고 바뀔 수 있다고 밝힌다", () => {
    const term = termIn(2028, "ipchun");
    expect(term).toMatchObject({ date: "2028-02-04", hour: 16, minute: 31 });
    expect(view.turn.text).toContain("2월 4일 오후 4시 31분 입춘");
    expect(view.turn.dates.ipchun).toMatchObject({ date: { year: 2028, month: 2, day: 4 }, hour: 16, minute: 31 });
    expect(view.turn.note).toBe("2028년 입춘 시각은 한국천문연구원 값이에요. 공식 달력이 나오면 조금 바뀔 수 있어요.");
  });

  it("검색에 나가는 설명도 같은 시각을 말한다", () => {
    expect(birthYearSeo("ko", { kind: "year", year: 2028 }, CHRISTMAS).description).toContain("오후 4시 31분");
  });

  it("소개 쪽이 있는 해마다 절기 쪽에 값이 있으면 두 시각이 같다", () => {
    const both = YEAR_INFO_YEARS.flatMap((year) => {
      const term = termIn(year, "ipchun");
      return term === null ? [] : [{ year, term, shown: yearInfoView("ko", year, CHRISTMAS).turn.dates.ipchun }];
    });
    expect(both.map(({ year }) => year)).toEqual([2027, 2028]);
    for (const { year, term, shown } of both) expect([shown.hour, shown.minute], `${year}년`).toEqual([term.hour, term.minute]);
  });
});

describe("삼재", () => {
  /** 확인을 마친 셈법 자료(rules.ko 의 samjae_rule)에서 손으로 옮겼다. */
  const TABLE = [
    ["2026년", "토끼띠, 양띠, 돼지띠", "눌삼재"],
    ["2027년", "토끼띠, 양띠, 돼지띠", "날삼재"],
    ["2028년", "호랑이띠, 말띠, 개띠", "들삼재"],
    ["2029년", "호랑이띠, 말띠, 개띠", "눌삼재"],
    ["2030년", "호랑이띠, 말띠, 개띠", "날삼재"],
    ["2031년", "소띠, 뱀띠, 닭띠", "들삼재"],
    ["2032년", "소띠, 뱀띠, 닭띠", "눌삼재"],
    ["2033년", "소띠, 뱀띠, 닭띠", "날삼재"],
    ["2034년", "쥐띠, 용띠, 원숭이띠", "들삼재"],
    ["2035년", "쥐띠, 용띠, 원숭이띠", "눌삼재"],
    ["2036년", "쥐띠, 용띠, 원숭이띠", "날삼재"],
    ["2037년", "토끼띠, 양띠, 돼지띠", "들삼재"],
  ];

  it("열두 해 표가 자료와 같다", () => {
    expect(samjaeView("ko", CHRISTMAS).table.map(({ label, signs, stage }) => [label, signs, stage])).toEqual(TABLE);
  });

  it("새해가 되면 표의 첫 줄과 올해 표시가 넘어간다", () => {
    const view = samjaeView("ko", FIRST_SECOND);
    expect(view.table[0]).toMatchObject({ label: "2027년", badge: "올해" });
    expect(view.thisYearLead).toBeNull();
    expect(samjaeView("ko", LAST_SECOND).thisYearLead).toBe("올해 2026년은 같은 세 띠의 눌삼재예요.");
  });

  it("묶음이 바뀌는 해에는 올해의 띠를 따로 말한다", () => {
    const view = samjaeView("ko", at("2027-11-15T03:00:00Z"));
    expect(view.title).toBe("2028년 삼재띠");
    expect(view.thisYearLead).toBe("올해 2027년은 토끼띠, 양띠, 돼지띠의 날삼재예요.");
  });
});

describe("검색 제목", () => {
  it("해가 지금 때를 따라간다", () => {
    const titles = (now: Date) => (["age", "samjae"] as const).map((kind) => birthYearSeo("ko", { kind }, now).title);
    expect(titles(CHRISTMAS)).toEqual([
      "만 나이 계산기와 2027년 나이표, 띠와 세는나이까지 · 교차운세",
      "2027년 삼재띠는 토끼띠, 양띠, 돼지띠, 날삼재와 12년 표 · 교차운세",
    ]);
    expect(titles(at("2027-11-15T03:00:00Z")).every((title) => title.includes("2028년"))).toBe(true);
  });
});
