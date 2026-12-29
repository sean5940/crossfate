import { describe, expect, it } from "vitest";

import {
  CAREFUL_COUNTRIES,
  carefulEverywhere,
  carefulWeight,
  carefulYear,
  countedWeight,
  isNinesYear,
  nextCareful,
  nextNinesYear,
  piChongTie,
  taiSuiNames,
  taiSuiTie,
  yakudoshi,
  yearBranch,
  type Sex,
} from "../careful-years";

const SIGNS = Array.from({ length: 12 }, (_, sign) => sign);
const [RAT, OX, TIGER, RABBIT, DRAGON, SNAKE, HORSE, GOAT, MONKEY, ROOSTER, DOG, PIG] = SIGNS as [number, number, number, number, number, number, number, number, number, number, number, number];

const sorted = (signs: readonly number[]) => [...signs].sort((a, b) => a - b);
const signsBy = (year: number, holds: (sign: number, branch: number) => boolean) => SIGNS.filter((sign) => holds(sign, yearBranch(year)));

describe("대만의 범태세", () => {
  /**
   * 대만 언론이 실제로 실은 명단이다.
   * 2024년 TVBS·NOWnews, 2025년 TVBS·연합신문망, 2026년 TVBS·NOWnews·연합보, 2027년 TVBS·삼립·NOWnews.
   */
  const NEWS: Readonly<Record<number, readonly number[]>> = {
    2024: [DRAGON, DOG, OX, RABBIT],
    2025: [SNAKE, PIG, TIGER, MONKEY],
    2026: [HORSE, RAT, OX, RABBIT],
    2027: [GOAT, OX, DOG, RAT],
  };
  /** 절이 받는 명단이다. 2024년 대만 수묘 천단·학갑 자제궁, 2025년 경복궁·담수정, 2027년 담수정·사전무묘·기진 천성궁·녹항 천후궁. */
  const TEMPLES: Readonly<Record<number, readonly number[]>> = {
    2024: [DRAGON, DOG, OX, GOAT],
    2025: [SNAKE, PIG, TIGER, MONKEY],
    2027: [GOAT, OX, DRAGON, DOG],
  };

  it.each(Object.entries(NEWS))("%s년의 언론 명단과 같다", (year, signs) => {
    expect(signsBy(Number(year), (sign, at) => !["temple", null].includes(taiSuiTie(sign, at)))).toEqual(sorted(signs));
  });

  it.each(Object.entries(TEMPLES))("%s년의 절 명단과 같다", (year, signs) => {
    expect(signsBy(Number(year), (sign, at) => !["harm", null].includes(taiSuiTie(sign, at)))).toEqual(sorted(signs));
  });

  it("2027년에 띠마다 부르는 이름이 원문과 같다", () => {
    const names = (sign: number) => taiSuiNames(sign, yearBranch(2027));
    expect(names(GOAT)).toEqual(["self"]);
    expect(names(OX)).toEqual(["opposite", "punish"]);
    expect(names(DOG)).toEqual(["punish", "break"]);
    expect(names(RAT)).toEqual(["harm"]);
    expect(names(DRAGON)).toEqual([]);
    expect(taiSuiTie(DRAGON, yearBranch(2027))).toBe("temple");
  });

  it("어느 해나 같은 띠와 맞은편 띠가 하나씩이고 절의 명단은 네 띠다", () => {
    for (const at of SIGNS) {
      const ties = SIGNS.map((sign) => taiSuiTie(sign, at));
      expect(ties.filter((tie) => tie === "self")).toHaveLength(1);
      expect(ties.filter((tie) => tie === "opposite")).toHaveLength(1);
      expect(ties.filter((tie) => tie !== null && tie !== "harm")).toHaveLength(4);
      expect(ties.filter((tie) => tie === "harm").length).toBeLessThanOrEqual(1);
    }
  });
});

describe("태국의 삐총", () => {
  /** 태국 언론의 명단이다. 앞이 맞은편 띠다. 불기 2567·2568·2569·2570년. */
  const LISTS: Readonly<Record<number, readonly [direct: number, joint: readonly number[]]>> = {
    2024: [DOG, [DRAGON, OX, GOAT]],
    2025: [PIG, [SNAKE, TIGER, MONKEY]],
    2026: [RAT, [HORSE, RABBIT, ROOSTER]],
    2027: [OX, [GOAT, DRAGON, DOG]],
  };

  it.each(Object.entries(LISTS))("%s년의 언론 명단과 같다", (year, [direct, joint]) => {
    const tie = (wanted: string) => signsBy(Number(year), (sign, at) => piChongTie(sign, at) === wanted);
    expect(tie("direct")).toEqual([direct]);
    expect(tie("joint")).toEqual(sorted(joint));
  });

  it("2027년에는 쥐띠가 넣는 곳이 있는 띠다", () => {
    expect(signsBy(2027, (sign, at) => piChongTie(sign, at) === "some")).toEqual([RAT]);
  });

  it("흔한 명단은 대만 절의 명단과 어느 해나 같다", () => {
    for (const at of SIGNS) {
      const temples = SIGNS.filter((sign) => !["harm", null].includes(taiSuiTie(sign, at)));
      expect(SIGNS.filter((sign) => ["direct", "joint"].includes(piChongTie(sign, at) ?? ""))).toEqual(temples);
    }
  });
});

describe("일본의 액년", () => {
  /** 신사본청이 실은 레이와 9년(2027년) 표다. 앞 해, 본액, 뒤 해의 차례다. */
  const TABLE: readonly [Sex, number, readonly [number, number, number]][] = [
    ["man", 25, [2004, 2003, 2002]],
    ["man", 42, [1987, 1986, 1985]],
    ["man", 61, [1968, 1967, 1966]],
    ["woman", 19, [2010, 2009, 2008]],
    ["woman", 33, [1996, 1995, 1994]],
    ["woman", 37, [1992, 1991, 1990]],
    ["woman", 61, [1968, 1967, 1966]],
  ];

  it.each(TABLE)("%s %i세의 앞 해와 본액과 뒤 해가 신사본청 표와 같다", (sex, mainAge, [before, main, after]) => {
    // 여자 61살은 표에서 괄호 안에 있어 앞뒤 해까지 단정하지 않는다.
    const roles = sex === "woman" && mainAge === 61 ? ["maybe", "maybe", "maybe"] : ["before", "main", "after"];
    expect([before, main, after].map((year) => yakudoshi(sex, year, 2027))).toEqual(roles.map((role, at) => ({ role, age: mainAge - 1 + at, mainAge })));
  });

  it("표에 없는 태어난 해는 액년이 아니다", () => {
    const listed = (sex: Sex) => TABLE.filter(([one]) => one === sex).flatMap(([, , years]) => years);
    for (const sex of ["man", "woman"] as const) {
      const found = Array.from({ length: 98 }, (_, index) => 1930 + index).filter((year) => yakudoshi(sex, year, 2027) !== null);
      expect(found).toEqual(sorted(listed(sex)));
    }
  });
});

describe("한국의 아홉수", () => {
  it("2027년에 세는나이로 아홉이 든 사람은 끝자리가 9인 해에 태어났다", () => {
    expect(Array.from({ length: 60 }, (_, index) => 1960 + index).filter((birth) => isNinesYear(birth, 2027))).toEqual([1969, 1979, 1989, 1999, 2009, 2019]);
  });

  it("다음 아홉수는 열 해 안에 온다", () => {
    expect(nextNinesYear(1999, 2027)).toBe(2037);
    expect(nextNinesYear(1991, 2027)).toBe(2029);
  });
});

describe("네 나라", () => {
  const born = (birthYear: number, sex: Sex, signYear = birthYear) => ({ birthYear, signYear, sex });
  const weights = (person: ReturnType<typeof born>, year: number) => CAREFUL_COUNTRIES.map((country) => carefulWeight(country, carefulYear(person, year)));

  it("2027년에 네 나라가 모두 꼽는 사람은 양띠 셋과 열아홉 살 여자다", () => {
    expect(carefulEverywhere(2027)).toEqual([
      { birthYear: 1967, man: true, woman: false },
      { birthYear: 1991, man: false, woman: true },
      { birthYear: 2003, man: true, woman: false },
      { birthYear: 2009, man: false, woman: true },
    ]);
  });

  it("세는나이 19살 여자는 어느 해에나 네 나라가 모두 꼽는다", () => {
    for (let year = 2024; year < 2048; year += 1) {
      const everywhere = carefulEverywhere(year);
      expect(everywhere).toContainEqual({ birthYear: year - 18, man: false, woman: true });
      // 나머지는 자기 띠의 해를 맞은 사람이다. 그 해가 삼재에 드는 해에만 있다.
      const rest = everywhere.filter(({ birthYear }) => birthYear !== year - 18);
      expect(rest.map(({ birthYear }) => year - birthYear + 1)).toEqual([OX, DRAGON, GOAT, DOG].includes(yearBranch(year)) ? [61, 37, 25] : []);
    }
  });

  it("몇 곳인지 셀 때 아홉수는 한국에 넣고 본액의 앞뒤 해는 뺀다", () => {
    const counted = (person: ReturnType<typeof born>, year: number) => CAREFUL_COUNTRIES.map((country) => countedWeight(country, person, year));
    // 1989년생은 2027년에 삼재가 아니지만 세는나이 39살이다.
    expect(counted(born(1989, "man"), 2027)).toEqual(["full", "none", "none", "none"]);
    // 1985년생 남자는 본액 다음 해다.
    expect(counted(born(1985, "man"), 2027)).toEqual(["none", "none", "full", "full"]);
    // 여자 61살은 넣는 곳이 갈리고 그 앞뒤 해는 다른 본액의 앞뒤 해처럼 뺀다.
    expect([1966, 1967, 1968].map((year) => countedWeight("japan", born(year, "woman"), 2027))).toEqual(["none", "part", "none"]);
  });

  it("띠를 가르는 해와 태어난 해를 따로 센다", () => {
    // 1991년 설날 전에 태어났으면 말띠지만 일본의 나이는 1991년으로 센다.
    expect(carefulYear(born(1991, "woman", 1990), 2027)).toEqual({ year: 2027, korea: "none", japan: { role: "main", age: 37, mainAge: 37 }, taiwan: null, thailand: null });
  });

  it("한쪽 명단에만 있는 띠와 본액 앞뒤 해는 따로 가른다", () => {
    expect(weights(born(1984, "man"), 2027)).toEqual(["none", "none", "part", "part"]);
    expect(weights(born(1988, "man"), 2027)).toEqual(["none", "none", "part", "full"]);
    expect(weights(born(1985, "man"), 2027)).toEqual(["none", "part", "full", "full"]);
    expect(weights(born(1967, "woman"), 2027)).toEqual(["full", "part", "full", "full"]);
    expect(weights(born(1991, "woman"), 2027)).toEqual(["full", "full", "full", "full"]);
  });

  it("다음에 돌아오는 해를 찾는다", () => {
    const next = (person: ReturnType<typeof born>) => CAREFUL_COUNTRIES.map((country) => nextCareful(country, person, 2027));
    // 1988년생 용띠 남자다. 한국은 범의 해에 들삼재, 일본은 42살, 대만과 태국은 소의 해가 다음이다.
    expect(next(born(1988, "man"))).toEqual([2034, 2029, 2030, 2030]);
    // 예순하나를 지난 사람은 일본에 남은 액년이 없다.
    expect(next(born(1960, "man"))[1]).toBeNull();
    expect(next(born(1980, "woman"))[1]).toBe(2040);
  });
});
