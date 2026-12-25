import { describe, expect, it, vi } from "vitest";

import { AGE_YEAR_MAX, AGE_YEAR_MIN, yearsBetween } from "@/lib/birth-year/years";

import { ageYearView } from "../age-year";

vi.mock("server-only", () => ({}));

const CHRISTMAS = new Date("2026-12-25T03:00:00Z");
/** 한국 시각 2027년 1월 1일 0시다. */
const NEW_YEAR = new Date("2026-12-31T15:00:00Z");

const foldsOf = (year: number, now = CHRISTMAS) => ageYearView("ko", year, now).screen.folds.map((fold) => [fold.key, fold.year, fold.note]);
const careOf = (year: number, now = CHRISTMAS) => ageYearView("ko", year, now).care.items.map(({ text }) => text);

describe("1993년생", () => {
  const view = ageYearView("ko", 1993, CHRISTMAS);

  it("올해와 내년의 세 가지 나이가 맞다", () => {
    expect(view.ages.map(({ label, full, before, counting, yearAge }) => [label, full, before, counting, yearAge])).toEqual([
      ["2026년", "만 33세", "생일 전이면 만 32세", "34살", "33세"],
      ["2027년", "만 34세", "생일 전이면 만 33세", "35살", "34세"],
    ]);
  });

  it("설날과 삼재와 환갑이 맞다", () => {
    expect(view.lead).toBe("계유년에 태어난 검은 닭띠예요. 1월 22일까지 태어났으면 원숭이띠예요.");
    expect(view.facts.map(({ name, value }) => [name, value])).toEqual([
      ["1993년 설날", "1월 23일"],
      ["닭띠 삼재", "2031~2033년"],
      ["환갑", "2053년"],
    ]);
  });

  it("1·2월생의 띠를 설날과 입춘으로 나란히 말한다", () => {
    expect(view.turn.text).toBe(
      "1월 22일까지 태어났으면 원숭이띠, 설날인 1월 23일부터는 닭띠예요. 사주에서는 2월 4일 오전 4시 37분 입춘에 해가 바뀐다고 봐요. 설날부터 입춘 사이에 태어났으면 사주로는 아직 원숭이띠예요.",
    );
  });

  it("띠동갑과 간지까지 같은 해가 맞다", () => {
    expect(view.same.text).toContain("띠동갑은 열두 살 위 1981년생과 열두 살 아래 2005년생이에요.");
    expect(view.same.text).toContain("간지까지 같은 해는 1933년과 2053년이에요.");
    expect(view.same.rows.map(({ year, gap }) => [year, gap])).toEqual([
      [1933, "60살 위"], [1945, "48살 위"], [1957, "36살 위"], [1969, "24살 위"], [1981, "12살 위"], [2005, "12살 아래"], [2017, "24살 아래"],
    ]);
  });

  it("그해 태어난 사람 수를 2025년과 견준다", () => {
    expect(view.korea.births).toBe("이해에 태어난 아기는 715,826명이에요. 2025년에 태어난 아기의 2.8배예요.");
  });

  it("한국 시각 새해 0시에 나이와 「지금」 폭이 넘어간다", () => {
    const next = ageYearView("ko", 1993, NEW_YEAR);
    expect(next.ages.map(({ badge, full }) => [badge, full])).toEqual([["올해", "만 34세"], ["내년", "만 35세"]]);
    expect(foldsOf(1993, NEW_YEAR).find(([key]) => key === "now")).toEqual(["now", 2027, "만 34세"]);
  });
});

/** 확인을 마친 셈법 자료(rules.ko 의 school_entry, adult, hwangap, longevity_names)로 손으로 센 값이다. */
describe("병풍의 해", () => {
  it("1944년생까지는 입학 대신 미수를 넣는다", () => {
    expect(foldsOf(1941).map(([key, year]) => [key, year])).toEqual([
      ["birth", 1941], ["adult", 1961], ["hwangap", 2001], ["chilsun", 2010], ["palsun", 2020], ["now", 2026], ["misu", 2028], ["hundred", 2040],
    ]);
  });

  it("입학은 태어난 해에 따라 1~3월생, 1·2월생이 한 해 먼저이거나 모두 함께다", () => {
    const school = (year: number) => ageYearView("ko", year, CHRISTMAS).screen.folds.find(({ key }) => key === "school");
    expect(school(1955)).toMatchObject({ year: 1962, name: "국민학교 입학", note: "법대로라면 1~3월생은 1961년" });
    expect(school(1956)).toMatchObject({ year: 1963, name: "국민학교 입학", note: "법대로라면 1·2월생은 1962년" });
    expect(school(1988)?.name).toBe("국민학교 입학");
    expect(school(1989)).toMatchObject({ year: 1996, name: "초등학교 입학" });
    expect(school(2002)).toMatchObject({ year: 2009, note: "법대로라면 1·2월생은 2008년" });
    expect(school(2003)).toMatchObject({ year: 2010, note: "법대로라면 한 해에 태어난 모두가 함께" });
  });

  it("성년은 1993년생과 1994년생이 모두 2013년이다", () => {
    const adult = (year: number) => foldsOf(year).find(([key]) => key === "adult")?.slice(1);
    expect(adult(1992)).toEqual([2012, "만 20세 생일"]);
    expect(adult(1993)).toEqual([2013, "7월 1일까지 태어났으면 만 20세 생일, 그 뒤면 법이 바뀐 7월 1일"]);
    expect(adult(1994)).toEqual([2013, "7월 1일까지 태어났으면 법이 바뀐 7월 1일, 그 뒤면 만 19세 생일"]);
    expect(adult(1995)).toEqual([2014, "만 19세 생일"]);
  });

  it("올해 맞는 환갑은 「지금」 다음에 남은 폭으로 선다", () => {
    const folds = ageYearView("ko", 1967, NEW_YEAR).screen.folds;
    const at = folds.findIndex(({ key }) => key === "now");
    expect(folds.slice(at, at + 2).map(({ key, year, when, time }) => [key, year, when, time])).toEqual([
      ["now", 2027, "올해", "now"],
      ["hwangap", 2027, "올해", "ahead"],
    ]);
  });
});

describe("검진과 연금", () => {
  it("검진은 태어난 해와 짝·홀이 같은 해이고 스무 살 전에는 줄이 없다", () => {
    expect(careOf(1994)[0]).toContain("짝수 해라 검진도 짝수 해에 받아요. 올해가 받는 해이고 다음은 2028년이에요.");
    expect(careOf(1993)[0]).toContain("홀수 해에 받아요. 다음은 2027년이에요.");
    expect(careOf(2006)).toHaveLength(2);
    expect(careOf(2007)).toHaveLength(1);
    expect(careOf(2007, NEW_YEAR)).toHaveLength(2);
  });

  it("연금은 자료의 구간대로 만 60세에서 65세까지 갈린다", () => {
    const ages = ([1952, 1953, 1956, 1957, 1960, 1961, 1964, 1965, 1968, 1969] as const).map((year) => careOf(year).at(-1)?.match(/(\d{4})년, 만 (\d+)세/)?.slice(1).map(Number));
    expect(ages).toEqual([[2012, 60], [2014, 61], [2017, 61], [2019, 62], [2022, 62], [2024, 63], [2027, 63], [2029, 64], [2032, 64], [2034, 65]]);
  });
});

describe("그해 일", () => {
  it("여든 해 모두 확인된 일이 하나나 둘 있고 태어난 사람 수는 1970년부터 있다", () => {
    for (const year of yearsBetween(AGE_YEAR_MIN, AGE_YEAR_MAX)) {
      const { korea } = ageYearView("ko", year, CHRISTMAS);
      expect(korea.events.length, String(year)).toBe([1942, 1944, 1955].includes(year) ? 1 : 2);
      expect(korea.births === null, String(year)).toBe(year < 1970);
    }
  });

  it("2007년에만 별명을 덧붙인다", () => {
    expect(ageYearView("ko", 2007, CHRISTMAS).same.text).toContain("붉은 돼지의 해라고 불러요. 그때는 황금돼지해라는 별명이 유행했어요.");
    expect(ageYearView("ko", 1995, CHRISTMAS).same.text).not.toContain("황금");
  });
});

describe("바깥 표", () => {
  /** 한국 설날이 중국 설날보다 하루 늦은 해다(한국천문연구원과 홍콩천문대 표를 견준 결과). */
  it("한국과 중국의 설이 다른 해에도 한국 설날을 쓴다", () => {
    const newYear = (year: number) => ageYearView("ko", year, CHRISTMAS).facts[0]?.value;
    expect([1944, 1954, 1958, 1966, 1988, 1997].map(newYear)).toEqual(["1월 26일", "2월 4일", "2월 19일", "1월 22일", "2월 18일", "2월 8일"]);
  });
});
