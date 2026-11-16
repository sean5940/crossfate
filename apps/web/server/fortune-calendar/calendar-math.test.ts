import { computeSaju } from "@crossfate/engines";
import { describe, expect, it } from "vitest";
import {
  dayPillar,
  groupIndex,
  stemElement,
  tenGod,
  tenGodGroup,
  calendarYearPillar,
  type Stem,
  type TenGod,
  type TenGodGroup,
} from "./calendar-math";
import { REFERENCE_TIME_2026_09_06 } from "@/test-support/timing-sample";

const FIXED_NOW = REFERENCE_TIME_2026_09_06;

// 엔진 상수를 가져오면 식과 표가 같은 출처가 되어 서로를 확인하지 못한다. 천간·지지는 여기서 따로 적는다.
const STEM_NAMES = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"];
const BRANCH_NAMES = ["자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해"];

const ganzhiOf = (date: string) => {
  const { stem, branch } = dayPillar(date);
  return `${STEM_NAMES[stem]}${BRANCH_NAMES[branch]}`;
};

const sajuDayName = (date: string) => {
  const { stem, branch } = computeSaju({ date, time: "12:00" }, FIXED_NOW).raw.day;
  return `${stem}${branch}`;
};

// 2026-10-12 이 기미(55)이고 하루에 순번 하나씩 오르는 손계산표다.
const HAND_INDEX: ReadonlyArray<readonly [string, number]> = [
  ["2026-10-12", 55],
  ["2026-10-13", 56],
  ["2026-10-14", 57],
  ["2026-10-15", 58],
  ["2026-10-16", 59],
  ["2026-10-17", 0],
  ["2026-10-18", 1],
  ["2026-10-19", 2],
  ["2026-10-20", 3],
  ["2026-10-21", 4],
  ["2026-10-22", 5],
  ["2026-10-23", 6],
  ["2026-10-24", 7],
  ["2026-10-25", 8],
];

describe("dayPillar: 기존 사주 모듈의 일주와 같다", () => {
  it("2026-10-12 부터 2026-10-25 까지 열네 날 가운데 사주 모듈의 일주와 간지가 다른 날은 없다", () => {
    const mismatches = HAND_INDEX.map(([date]) => date).filter((date) => ganzhiOf(date) !== sajuDayName(date));

    expect(mismatches).toEqual([]);
  });

  it("해가 바뀌는 2026-12-31 과 2027-01-01 의 간지가 사주 모듈의 일주와 같다", () => {
    const mismatches = ["2026-12-31", "2027-01-01"].filter((date) => ganzhiOf(date) !== sajuDayName(date));

    expect(mismatches).toEqual([]);
  });

  it("2000-01-01 의 간지가 사주 모듈의 일주와 같다", () => {
    expect(ganzhiOf("2000-01-01")).toBe(sajuDayName("2000-01-01"));
  });

  it("2026-10-12 부터 열네 날의 순번이 손계산표와 같다", () => {
    const indexes = HAND_INDEX.map(([date]) => [date, dayPillar(date).index]);

    expect(indexes).toEqual(HAND_INDEX.map((row) => [...row]));
  });

  it("2000-01-01 은 순번 54 다", () => {
    expect(dayPillar("2000-01-01").index).toBe(54);
  });

  it("순번에서 천간은 10 으로 지지는 12 로 나눈 나머지다", () => {
    expect(dayPillar("2026-10-13")).toEqual({ index: 56, stem: 6, branch: 8 });
  });
});

describe("calendarYearPillar: 양력 해의 세운", () => {
  it("2026·2027·2028 의 순번은 42·43·44 다", () => {
    expect([2026, 2027, 2028].map((year) => calendarYearPillar(year).index)).toEqual([42, 43, 44]);
  });

  it("서기 4년은 순번 0(갑자)이다", () => {
    expect(calendarYearPillar(4).index).toBe(0);
  });

  it("서기 3년은 음수 나머지를 순번 59 로 바로잡는다", () => {
    expect(calendarYearPillar(3).index).toBe(59);
  });
});

describe("stemElement: 천간 두 개씩 오행 하나", () => {
  it("갑부터 계까지 오행이 목·목·화·화·토·토·금·금·수·수 순이다", () => {
    const stems: Stem[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

    expect(stems.map(stemElement)).toEqual([
      "wood",
      "wood",
      "fire",
      "fire",
      "earth",
      "earth",
      "metal",
      "metal",
      "water",
      "water",
    ]);
  });
});

describe("tenGodGroup: 일간에서 본 그날 천간의 무리", () => {
  const stems: Stem[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

  it("갑 일간은 갑부터 계까지 비겁·비겁·식상·식상·재성·재성·관성·관성·인성·인성이다", () => {
    expect(stems.map((other) => tenGodGroup(0, other))).toEqual([
      "peer",
      "peer",
      "output",
      "output",
      "wealth",
      "wealth",
      "officer",
      "officer",
      "resource",
      "resource",
    ]);
  });

  it("병 일간은 오행 순서가 한 칸 밀려 병·정이 비겁이고 무·기가 식상이다", () => {
    expect(stems.map((other) => tenGodGroup(2, other))).toEqual([
      "resource",
      "resource",
      "peer",
      "peer",
      "output",
      "output",
      "wealth",
      "wealth",
      "officer",
      "officer",
    ]);
  });

  it("임 일간에게 갑·을은 수가 목을 낳으니 식상이고 병·정은 재성이다", () => {
    expect([0, 2, 4].map((other) => tenGodGroup(8, other as Stem))).toEqual(["output", "wealth", "officer"]);
  });
});

describe("groupIndex: 무리 순서의 순번", () => {
  it("인성·비겁·식상·재성·관성 순으로 0 부터 센다", () => {
    const groups: TenGodGroup[] = ["resource", "peer", "output", "wealth", "officer"];

    expect(groups.map(groupIndex)).toEqual([0, 1, 2, 3, 4]);
  });
});

describe("tenGod: 열 가지 이름", () => {
  // 널리 쓰는 십신 표를 손으로 옮긴 값이다. 구현이 쓰는 식과 따로 적었다.
  const FROM_GAP: readonly TenGod[] = [
    "bigyeon",
    "geopjae",
    "siksin",
    "sanggwan",
    "pyeonjae",
    "jeongjae",
    "pyeongwan",
    "jeonggwan",
    "pyeonin",
    "jeongin",
  ];
  const FROM_BYEONG: readonly TenGod[] = [
    "pyeonin",
    "jeongin",
    "bigyeon",
    "geopjae",
    "siksin",
    "sanggwan",
    "pyeonjae",
    "jeongjae",
    "pyeongwan",
    "jeonggwan",
  ];
  const stems: Stem[] = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

  it("갑 일간에게 갑부터 계까지는 비견·겁재·식신·상관·편재·정재·편관·정관·편인·정인이다", () => {
    expect(stems.map((other) => tenGod(0, other))).toEqual(FROM_GAP);
  });

  it("병 일간에게 갑부터 계까지는 편인·정인·비견·겁재·식신·상관·편재·정재·편관·정관이다", () => {
    expect(stems.map((other) => tenGod(2, other))).toEqual(FROM_BYEONG);
  });
});
