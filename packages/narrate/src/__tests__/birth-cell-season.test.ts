/** 다른 사람에게 보이는 자기 칸 이름. 태어난 달과 날이 풀리지 않는지 본다. */

import { allBirthCells } from "@crossfate/engines";
import { describe, expect, it } from "vitest";

import { BIRTH_CELL_PACKS, birthCellSeasonView, birthCellView, type BirthCellLocale } from "../birth-cell";

const LOCALES = Object.keys(BIRTH_CELL_PACKS) as BirthCellLocale[];
const pad = (value: number) => String(value).padStart(2, "0");

/** 2024년(용띠 해)의 모든 날. 입춘 앞은 토끼띠다. */
const DATES = allBirthCells()
  .filter(({ ddiBranch }) => ddiBranch === 0)
  .map(({ month, day }) => ({ month, date: `2024-${pad(month)}-${pad(day)}` }));

describe.each(LOCALES)("계절 이름 %s", (locale) => {
  const pack = BIRTH_CELL_PACKS[locale];

  it("이름 하나가 적어도 세 달에 걸치고 날짜 앞말은 들어 있지 않다", () => {
    const months = new Map<string, Set<number>>();
    for (const { month, date } of DATES) {
      const view = birthCellSeasonView({ date }, locale)!;
      expect(view.basis).toBe(pack.shortBasis);
      expect(view.name).not.toBe(birthCellView({ date }, locale)!.name);
      const season = pack.ddis.reduce((name, { suffix }) => name.replace(suffix, ""), view.name);
      months.set(season, (months.get(season) ?? new Set()).add(month));
    }
    expect(Math.min(...[...months.values()].map((set) => set.size))).toBeGreaterThanOrEqual(3);
    expect(pack.seasons.filter((season) => pack.dates.some(({ prefix }) => prefix === season))).toEqual([]);
  });

  it("같은 계절과 같은 띠면 날이 달라도 이름이 같다", () => {
    const names = ["2024-03-01", "2024-03-31", "2024-04-01", "2024-04-30"].map((date) => birthCellSeasonView({ date }, locale)?.name);
    expect(new Set(names).size).toBe(1);
  });
});

describe("계절 이름의 경계", () => {
  it("뒷말은 개인 결과의 이름과 같고 앞말만 계절이다", () => {
    expect(birthCellSeasonView({ date: "2024-04-10" }, "ko")?.name).toBe("봄에 온 잔치꾼");
    expect(birthCellSeasonView({ date: "2024-04-10" }, "en")?.name).toBe("Spring-Born Ringleader");
    expect(birthCellView({ date: "2024-04-10" }, "en")?.name).toBe("Behind-the-Camera Ringleader");
  });

  it("남반구에서 태어났으면 그곳의 계절로 부른다", () => {
    expect(birthCellSeasonView({ date: "2024-04-10", lat: -33.87 }, "en")?.name).toBe("Autumn-Born Ringleader");
    expect(birthCellSeasonView({ date: "2024-12-10", lat: -33.87 }, "ko")?.name).toBe("여름에 온 잔치꾼");
  });

  it("글이 없는 언어이거나 날짜를 읽을 수 없으면 null 이다", () => {
    expect(birthCellSeasonView({ date: "2024-04-10" }, "id")).toBeNull();
    expect(birthCellSeasonView({ date: "2023-02-29" }, "ko")).toBeNull();
  });
});
