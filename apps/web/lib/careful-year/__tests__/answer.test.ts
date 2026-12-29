/** 태어난 해 하나로 만드는 답이다. 다섯 언어 모두 해마다 빈자리 없이 채워지는지도 본다. */
import { describe, expect, it } from "vitest";

import { carefulYearCopy } from "@/content/careful-year";
import { CAREFUL_YEAR_LOCALES, type CarefulYearLocale } from "@/i18n/careful-year-locales";

import { carefulAnswers, carefulStrip, finderCopy, type Birth } from "../answer";
import { besideCarefulYear } from "../beside";
import { answerRows, stripRows } from "../order";

const answer = (locale: CarefulYearLocale, birthYear: number, year = 2027, early = false) => carefulAnswers(locale, finderCopy(carefulYearCopy(locale)), { birthYear, early }, year);
const lineOf = (locale: CarefulYearLocale, birth: Birth, year: number, row: string) =>
  carefulAnswers(locale, finderCopy(carefulYearCopy(locale)), birth, year)
    .answers.find(({ key }) => key === row)
    ?.lines.map(({ text }) => text);

describe("몇 곳에서 꼽는지", () => {
  it("아홉수인 사람에게 아무 데서도 꼽지 않는다고 하지 않는다", () => {
    // 1989년생은 2027년에 삼재도 범태세도 아니지만 세는나이 39살이다.
    const { count, answers } = answer("ko", 1989);
    expect(count.title).toBe("2027년은 네 나라 가운데 한 곳에서 꼽아요.");
    expect(answers.find(({ key }) => key === "nines")?.lines[0]?.weight).toBe("full");
  });

  it("남녀가 다르면 따로 적는다", () => {
    const { count } = answer("ko", 1991);
    expect(count.split).toEqual([
      { who: "남자", text: "세 곳" },
      { who: "여자", text: "네 곳 모두" },
    ]);
  });

  it("본액의 앞뒤 해는 빼고 셌다고 밝힌다", () => {
    // 1985년생 남자는 본액 다음 해다.
    expect(answer("ko", 1985).count).toMatchObject({ title: "2027년은 네 나라 가운데 두 곳에서 꼽아요.", notes: ["일본 액년의 앞뒤 해는 빼고 셌어요."] });
    expect(answer("ko", 1980).count.notes).toEqual([]);
  });

  it("일부에서만 꼽는 나라를 뺐으면 그렇다고 밝힌다", () => {
    const some = "일부에서만 꼽는 나라는 빼고 셌어요.";
    // 1988년생 용띠는 대만의 사당에서만 꼽고, 1967년생 여자의 61살은 넣는 곳이 갈린다.
    expect(answer("ko", 1988).count).toMatchObject({ title: "2027년은 네 나라 가운데 한 곳에서 꼽아요.", notes: [some] });
    expect(answer("ko", 1967).count).toMatchObject({ split: [{ text: "네 곳 모두" }, { text: "세 곳" }], notes: [some] });
    // 1984년생 쥐띠는 일부에서만 꼽아 제목이 이미 그렇게 말한다.
    expect(answer("ko", 1984).count).toMatchObject({ title: "2027년은 일부에서만 꼽아요.", notes: [] });
  });
});

describe("일본의 답", () => {
  const woman = (birthYear: number) => lineOf("ko", { birthYear, early: false }, 2027, "japan")?.[1];

  it("여자 61살과 그 앞뒤 해는 갈린다고 적는다", () => {
    for (const birthYear of [1966, 1967, 1968]) expect(woman(birthYear), String(birthYear)).toContain("넣는 곳도 빼는 곳도");
    expect(woman(1965)).toContain("모두 지났어요");
  });

  it("서른일곱을 지난 여자에게 다음 액년을 못 박지 않는다", () => {
    expect(woman(1989)).toBe("아니에요. 세는나이 61살이 되는 2049년은 넣는 곳도 빼는 곳도 있어요.");
    expect(woman(1993)).toBe("아니에요. 다음 액년은 2029년, 37살이에요.");
  });
});

it("설 전에 태어났으면 띠만 앞 해로 세고 나이는 그대로 센다", () => {
  const [plain, early] = [answer("ko", 1991), answer("ko", 1991, 2027, true)];
  expect([plain.sign, early.sign]).toEqual([7, 6]);
  expect(early.earlyNote).toContain("말띠로 셌어요");
  const japan = (one: typeof plain) => one.answers.find(({ key }) => key === "japan");
  expect(japan(early)).toEqual(japan(plain));
});

describe.each(CAREFUL_YEAR_LOCALES)("%s", (locale) => {
  it("어느 해에 태어났고 어느 해를 보아도 답이 다 채워진다", () => {
    const said: string[] = [];
    for (let year = 2026; year <= 2040; year += 1) {
      for (let birthYear = 1930; birthYear <= year; birthYear += 1) {
        for (const early of [false, true]) {
          const { born, toDdi, earlyNote, count, answers } = answer(locale, birthYear, year, early);
          said.push(born, toDdi, earlyNote ?? "-", count.title, ...count.notes, ...(count.split?.map(({ text }) => text) ?? []), ...answers.flatMap(({ lines }) => lines.map(({ text }) => text)));
        }
      }
    }
    expect(said.filter((text) => text === "" || /[{}]|undefined|null|NaN/.test(text))).toEqual([]);
  });

  it("답의 줄과 조각 띠의 줄이 모두 있다", () => {
    expect(answer(locale, 1990).answers.map(({ key }) => key)).toEqual(answerRows(locale));
    expect([...stripRows(locale)].sort()).toEqual(Object.keys(carefulStrip({ birthYear: 1990, early: false }, 2027)).sort());
  });
});

it("조각 띠는 제목의 해부터 열두 해를 줄마다 센다", () => {
  const strip = carefulStrip({ birthYear: 1991, early: false }, 2027);
  expect(strip.korea).toEqual(["full", ...Array.from({ length: 9 }, () => "none"), "full", "full"]);
  expect(strip.nines.map((weight, at) => (weight === "full" ? 2027 + at : null)).filter(Boolean)).toEqual([2029]);
  expect(strip.woman.slice(0, 3)).toEqual(["full", "part", "none"]);
});

it("연호가 바뀐 해에는 두 연호를 다 적는다", () => {
  expect(besideCarefulYear("ja", 1988)).toBe("\u662d\u548c63\u5e74");
  expect(besideCarefulYear("ja", 1989)).toBe("\u662d\u548c64\u5e74\u30fb\u5e73\u6210\u5143\u5e74");
  expect(besideCarefulYear("ja", 2019)).toBe("\u5e73\u621031\u5e74\u30fb\u4ee4\u548c\u5143\u5e74");
  expect(besideCarefulYear("ko", 1989)).toBeNull();
});
