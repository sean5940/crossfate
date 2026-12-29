/** 화면에 그릴 값이다. 띠와 해는 엔진이 내고 여기서는 언어마다 알맞게 놓였는지 본다. */
import { describe, expect, it } from "vitest";

import { CAREFUL_YEAR_LOCALES } from "@/i18n/careful-year-locales";
import { COUNTRY_ORDER } from "@/lib/careful-year/order";

import { carefulYearSeo, carefulYearView } from "../view";

const NOW = new Date("2026-12-29T05:00:00Z");
const view = (locale: Parameters<typeof carefulYearView>[0], now = NOW) => carefulYearView(locale, now);

describe("제목의 해", () => {
  it("11월부터 다음 해를 보이고 한국 시각으로 넘어간다", () => {
    expect(view("ko").year).toBe(2027);
    expect(view("ko", new Date("2027-10-31T14:59:59Z")).year).toBe(2027);
    expect(view("ko", new Date("2027-10-31T15:00:00Z")).year).toBe(2028);
  });

  it("태국어는 불기로, 일본어와 번체는 그 나라의 해를 곁들여 적는다", () => {
    expect(carefulYearSeo("th", NOW).heading).toContain("2570");
    expect(carefulYearSeo("ja", NOW).heading).toContain("\u4ee4\u548c9\u5e74");
    expect(carefulYearSeo("zh-hant", NOW).description).toContain("116");
  });
});

describe("그 언어를 쓰는 사람의 나라", () => {
  it("나라의 차례는 네 곳을 한 번씩 담는다", () => {
    for (const locale of CAREFUL_YEAR_LOCALES) expect([...COUNTRY_ORDER[locale]].sort()).toEqual(["japan", "korea", "taiwan", "thailand"]);
  });

  it("한국어는 삼재 세 띠를, 번체는 두 명단의 다섯 띠를 태어난 해와 함께 늘어놓는다", () => {
    const korean = view("ko").home;
    expect(korean?.signs.map(({ name, tag }) => [name, tag])).toEqual([
      ["토끼띠", null],
      ["양띠", null],
      ["돼지띠", null],
    ]);
    expect(korean?.signs[1]?.born).toBe("1943, 1955, 1967, 1979, 1991, 2003, 2015, 2027년생");
    const taiwan = view("zh-hant").home;
    expect(taiwan?.signs.map(({ tag }) => tag?.weight)).toEqual(["full", "full", "full", "part", "part"]);
    expect(taiwan?.signs[0]?.born).toContain("80");
  });

  it("일본어는 액년 나이표가 대신해 띠 목록이 없다", () => {
    expect(view("ja").home).toBeNull();
    expect(view("ja").ages[0]?.rows[0]).toMatchObject({ age: 25, bracket: false, main: { year: 2003, beside: "\u5e73\u621015\u5e74" }, before: { year: 2004 }, after: { year: 2002 } });
    expect(view("ja").ages[1]?.rows.map(({ age, bracket }) => [age, bracket])).toEqual([
      [19, false],
      [33, false],
      [37, false],
      [61, true],
    ]);
  });
});

describe("띠의 표와 판", () => {
  it("2027년의 표가 나라마다 꼽는 띠와 같다", () => {
    const { signs } = view("ko");
    const listed = (country: string, weight: string) => signs.filter(({ cells }) => cells.some((cell) => cell.country === country && cell.weight === weight)).map(({ name }) => name);
    expect(listed("korea", "full")).toEqual(["토끼", "양", "돼지"]);
    expect(listed("taiwan", "full")).toEqual(["소", "양", "개"]);
    expect(listed("taiwan", "part")).toEqual(["쥐", "용"]);
    expect(listed("thailand", "full")).toEqual(["소", "용", "양", "개"]);
    expect(listed("thailand", "part")).toEqual(["쥐"]);
  });

  it("한국은 세모, 대만과 태국은 네모이고 태국만 맞은편을 굵게 잇는다", () => {
    const { ring } = view("ko");
    expect(ring.map(({ country, corners, facing }) => [country, corners, facing])).toEqual([
      ["korea", [3, 7, 11], null],
      ["taiwan", [1, 4, 7, 10], null],
      ["thailand", [1, 4, 7, 10], [7, 1]],
    ]);
    // 대만의 판에는 언론에만 드는 쥐띠도 점선으로 둔다.
    expect(ring[1]?.marks.filter(({ weight }) => weight === "part").map(({ sign }) => sign)).toEqual([0, 4]);
    expect(ring.map(({ names, dotted }) => [names, dotted])).toEqual([
      [["토끼", "양", "돼지"], []],
      [["양", "소", "개"], ["쥐", "용"]],
      [["소", "양", "용", "개"], []],
    ]);
  });

  it("점선과 옅은 글자의 풀이는 그런 표시가 있는 해에만 적는다", () => {
    const said = (now: Date) => {
      const { ring, tableNotes } = view("ko", now);
      return [ring.map(({ notes }) => notes.length), tableNotes.length];
    };
    expect(said(NOW)).toEqual([[1, 2, 1], 2]);
    // 2028년은 대만의 두 명단이 같고 태국에도 일부만 넣는 띠가 없다.
    expect(said(new Date("2027-12-01T00:00:00Z"))).toEqual([[1, 1, 1], 1]);
  });

  it("열두 해 표는 제목의 해부터이고 태국은 맞은편 띠가 맨 앞이다", () => {
    const { years } = view("ko");
    expect([years.length, years[0]?.year, years.at(-1)?.year]).toEqual([12, 2027, 2038]);
    expect(years[0]?.cells.map(({ names }) => names)).toEqual([
      ["토끼", "양", "돼지"],
      ["양", "소", "개"],
      ["소", "양", "용", "개"],
    ]);
  });
});

describe("네 나라가 모두 꼽는 사람", () => {
  it("2027년에는 양띠 셋과 열아홉 살 여자이고 까닭 두 가지를 적는다", () => {
    const { signs, text, notes } = view("ko").everyone;
    expect(signs).toEqual([7, 1]);
    expect(text).toBe("2027년에는 1967년생 남자, 1991년생 여자, 2003년생 남자, 2009년생 여자예요.");
    expect(notes).toHaveLength(2);
  });

  it("삼재에 들지 않는 해에는 열아홉 살 여자의 까닭만 적는다", () => {
    const { signs, notes } = view("ko", new Date("2027-12-01T00:00:00Z")).everyone;
    expect(signs).toEqual([2]);
    expect(notes).toEqual([expect.stringContaining("19살")]);
  });
});

it("갈리지 않는 해에는 대만의 두 명단이 같다고 적고 갈릴 때의 물음을 뺀다", () => {
  const [split, same] = [view("ko"), view("ko", new Date("2027-12-01T00:00:00Z"))];
  expect(split.taiwanLists).toContain("쥐띠");
  expect(same.taiwanLists).toContain("같아요");
  expect(split.faq.length).toBeGreaterThan(same.faq.length);
});

it("브라우저에 넘기는 설 전날은 태어난 해마다 하나이고 언어의 달력을 따른다", () => {
  const eves = view("ko").eves;
  expect([eves[0]?.[0], eves.at(-1)?.[0], eves.length]).toEqual([1930, 2027, 98]);
  // 1997년 설은 한국이 2월 8일, 대만이 2월 7일이다.
  expect(eves.find(([year]) => year === 1997)).toEqual([1997, 2, 7]);
  expect(view("zh-hant").eves.find(([year]) => year === 1997)).toEqual([1997, 2, 6]);
});
