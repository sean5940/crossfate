// 49재, 삼우제, 백일, 첫 기일의 셈이다. 하루가 틀리면 가족이 날을 놓친다.
// 기준값은 천문연구원 음력 월 표로 엔진과 따로 센 날짜다. 어긋나면 기준값을 고치지 말고 셈을 의심한다.
import { describe, expect, it } from "vitest";

import {
  addDays,
  countDays,
  countFromDeath,
  dayRows,
  daysBetween,
  deathDays,
  deathMonths,
  feastNear,
  feastOn,
  funeralDays,
  isRealDay,
  jaeWays,
  oldSamuOf,
  samuOf,
  samuWays,
  weekdayIndex,
  weekendBefore,
} from "../after-death";

/** 별세, 장례, 삼우제, 옛글 삼우제, 초재, 49재, 백일, 첫 기일(음력), 첫 기일(양력), 보는 것. 별표는 하루 당긴 날이다. */
const TABLE = `
2026-12-20 일 | 2026-12-22 화 | 2026-12-24 목 | 2026-12-24 | 2026-12-26 토 | 2027-02-06 토 | 2027-03-29 월 | 2027-12-09 목 | 2027-12-20 월 | 해를 넘기고 다음 날이 설날
2026-12-21 월 | 2026-12-23 수 | 2026-12-25 금 | 2026-12-26 | 2026-12-27 일 | 2027-02-07 일 | 2027-03-30 화 | 2027-12-10 금 | 2027-12-21 화 | 49재가 설날
2026-12-23 수 | 2026-12-25 금 | 2026-12-27 일 | 2026-12-28 | 2026-12-29 화 | 2027-02-09 화 | 2027-04-01 목 | 2027-12-12 일 | 2027-12-23 목 | 앞 일요일이 설날
2026-12-24 목 | 2026-12-26 토 | 2026-12-28 월 | 2026-12-28 | 2026-12-30 수 | 2027-02-10 수 | 2027-04-02 금 | 2027-12-13 월 | 2027-12-24 금 | 평일
2026-12-25 금 | - | - | - | 2026-12-31 목 | 2027-02-11 목 | 2027-04-03 토 | 2027-12-14 화 | 2027-12-25 토 | 장례 날을 고르지 않음
2026-12-31 목 | 2027-01-02 토 | 2027-01-04 월 | 2027-01-05 | 2027-01-06 수 | 2027-02-17 수 | 2027-04-09 금 | 2027-12-20 월 | 2027-12-31 금 | 양력 섣달그믐날
2027-01-01 금 | 2027-01-03 일 | 2027-01-05 화 | 2027-01-05 | 2027-01-07 목 | 2027-02-18 목 | 2027-04-10 토 | 2027-12-21 화 | 2028-01-01 토 | 음력 기일이 같은 양력 해
2027-01-02 토 | 2027-01-04 월 | 2027-01-06 수 | 2027-01-07 | 2027-01-08 금 | 2027-02-19 금 | 2027-04-11 일 | 2027-12-22 수 | 2028-01-02 일 | 음력 기일이 같은 양력 해
2027-01-05 화 | 2027-01-07 목 | 2027-01-09 토 | 2027-01-09 | 2027-01-11 월 | 2027-02-22 월 | 2027-04-14 수 | 2027-12-25 토 | 2028-01-05 수 | 음력 기일이 같은 양력 해
2026-11-03 화 | 2026-11-05 목 | 2026-11-07 토 | 2026-11-08 | 2026-11-09 월 | 2026-12-21 월 | 2027-02-10 수 | 2027-10-23 토 | 2027-11-03 수 | 백일이 해를 넘김
2027-02-10 수 | 2027-02-12 금 | 2027-02-14 일 | 2027-02-14 | 2027-02-16 화 | 2027-03-30 화 | 2027-05-20 목 | 2028-01-30 일 | 2028-02-10 목 | 평년 2월을 지남
2027-02-28 일 | 2027-03-02 화 | 2027-03-04 목 | 2027-03-04 | 2027-03-06 토 | 2027-04-17 토 | 2027-06-07 월 | 2028-02-17 목 | 2028-02-28 월 | 이듬해가 윤년
2027-03-01 월 | 2027-03-03 수 | 2027-03-05 금 | 2027-03-06 | 2027-03-07 일 | 2027-04-18 일 | 2027-06-08 화 | 2028-02-18 금 | 2028-03-01 수 | 365일을 더하면 틀림
2028-01-12 수 | 2028-01-14 금 | 2028-01-16 일 | 2028-01-16 | 2028-01-18 화 | 2028-02-29 화 | 2028-04-20 목 | 2029-01-30 화 | 2029-01-12 금 | 49재가 2월 29일
2028-01-20 목 | 2028-01-22 토 | 2028-01-24 월 | 2028-01-24 | 2028-01-26 수 | 2028-03-08 수 | 2028-04-28 금 | 2029-02-07 수 | 2029-01-20 토 | 음력 기일이 384일 뒤
2028-02-10 목 | 2028-02-12 토 | 2028-02-14 월 | 2028-02-15 | 2028-02-16 수 | 2028-03-29 수 | 2028-05-19 금 | 2029-02-27 화 | 2029-02-10 토 | 윤년 2월을 지남
2028-02-28 월 | 2028-03-01 수 | 2028-03-03 금 | 2028-03-04 | 2028-03-05 일 | 2028-04-16 일 | 2028-06-06 화 | 2029-03-18 일 | 2029-02-28 수 | 장례 목록에 2월 29일이 있음
2028-02-29 화 | 2028-03-02 목 | 2028-03-04 토 | 2028-03-04 | 2028-03-06 월 | 2028-04-17 월 | 2028-06-07 수 | 2029-03-19 월 | 2029-02-28 수* | 2월 29일 별세
2028-01-26 수 | - | - | - | 2028-02-01 화 | 2028-03-14 화 | 2028-05-04 목 | 2029-02-12 월* | 2029-01-26 금 | 음력 12월 30일
2027-06-04 금 | 2027-06-06 일 | 2027-06-08 화 | 2027-06-08 | 2027-06-10 목 | 2027-07-22 목 | 2027-09-11 토 | 2028-05-23 화* | 2028-06-04 일 | 음력 4월 30일
2026-01-18 일 | - | - | - | 2026-01-24 토 | 2026-03-07 토 | 2026-04-27 월 | 2027-01-07 목 | 2027-01-18 월 | 음력 30일인데 당기지 않음
2027-07-29 목 | 2027-07-31 토 | 2027-08-02 월 | 2027-08-03 | 2027-08-04 수 | 2027-09-15 수 | 2027-11-05 금 | 2028-08-16 수 | 2028-07-29 토 | 49재가 추석
2027-09-01 수 | 2027-09-03 금 | 2027-09-05 일 | 2027-09-06 | 2027-09-07 화 | 2027-10-19 화 | 2027-12-09 목 | 2028-09-19 화 | 2028-09-01 금 | 사이에 윤달이 듦
2028-06-10 토 | 2028-06-12 월 | 2028-06-14 수 | 2028-06-14 | 2028-06-16 금 | 2028-07-28 금 | 2028-09-17 일 | 2029-06-29 금 | 2029-06-10 일 | 평5월 별세라 윤5월은 기일이 아님
2028-06-30 금 | 2028-07-02 일 | 2028-07-04 화 | 2028-07-04 | 2028-07-06 목 | 2028-08-17 목 | 2028-10-07 토 | 2029-06-19 화 | 2029-06-30 토 | 윤5월 별세
2028-07-05 수 | 2028-07-07 금 | 2028-07-09 일 | 2028-07-10 | 2028-07-11 화 | 2028-08-22 화 | 2028-10-12 목 | 2029-06-24 일 | 2029-07-05 목 | 윤5월 별세
2026-12-20 일 | 2026-12-20 일 | 2026-12-22 화 | 2026-12-22 | 2026-12-26 토 | 2027-02-06 토 | 2027-03-29 월 | 2027-12-09 목 | 2027-12-20 월 | 같은 날 장례
2026-12-20 일 | 2026-12-21 월 | 2026-12-23 수 | 2026-12-24 | 2026-12-26 토 | 2027-02-06 토 | 2027-03-29 월 | 2027-12-09 목 | 2027-12-20 월 | 이튿날 장례
2026-12-20 일 | 2026-12-24 목 | 2026-12-26 토 | 2026-12-26 | 2026-12-26 토 | 2027-02-06 토 | 2027-03-29 월 | 2027-12-09 목 | 2027-12-20 월 | 5일장
2026-12-20 일 | 2026-12-26 토 | 2026-12-28 월 | 2026-12-28 | 2026-12-26 토 | 2027-02-06 토 | 2027-03-29 월 | 2027-12-09 목 | 2027-12-20 월 | 7일장
`
  .trim()
  .split("\n")
  .map((line) => line.split("|").map((cell) => cell.trim()));

const NAMES = "일월화수목금토";
/** 셈한 날을 기준값과 같은 꼴로 적는다. 요일까지 견준다. */
const mark = (date: string | null, moved = false) => (date === null ? "-" : `${date} ${NAMES[weekdayIndex(date)]}${moved ? "*" : ""}`);
const FAR = "2099-12-31";

describe("날짜 서른 줄", () => {
  it("서른 줄이 모두 있다", () => expect(TABLE).toHaveLength(30));

  it.each(TABLE)("%s 별세, %s 장례 (%s, 옛 %s, %s, %s, %s, %s, %s) %s", (deathCell, funeralCell, samu, old, first, jae, baegil, lunar, solar) => {
    const death = deathCell!.slice(0, 10);
    const funeral = funeralCell === "-" ? null : funeralCell!.slice(0, 10);
    const { problem, fromDeath, samu: found } = countDays({ death, funeral }, FAR);
    expect(problem).toBeNull();
    const { firstLunar, firstSolar } = fromDeath!;
    expect([mark(death), mark(funeral), mark(found), funeral === null ? "-" : oldSamuOf(funeral), mark(fromDeath!.jae[0]!), mark(fromDeath!.jae[6]!), mark(fromDeath!.baegil), mark(firstLunar.date, firstLunar.moved), mark(firstSolar.date, firstSolar.moved)]).toEqual([
      deathCell, funeralCell, samu, old, first, jae, baegil, lunar, solar,
    ]);
  });

  it("일곱 번의 재는 이레마다 돌아온다", () => {
    expect(countFromDeath("2026-12-20").jae).toEqual(["2026-12-26", "2027-01-02", "2027-01-09", "2027-01-16", "2027-01-23", "2027-01-30", "2027-02-06"]);
  });

  it("윤달에 돌아가셨으면 음력 날짜에 윤달이라고 남는다", () => {
    expect(countFromDeath("2028-06-30").lunar).toMatchObject({ month: 5, day: 8, leap: true });
    expect(countFromDeath("2028-06-10").lunar).toMatchObject({ month: 5, day: 18, leap: false });
  });
});

describe("알려진 날과 셈의 약속", () => {
  // 실제로 지낸 날이다. 며칠째인지만 견준다.
  it.each([
    ["2010-03-11", "2010-03-17", 7],
    ["2012-01-02", "2012-02-19", 49],
    ["2014-04-16", "2014-06-03", 49],
    ["2022-10-29", "2022-12-16", 49],
    ["2023-11-29", "2024-01-16", 49],
    ["2024-12-29", "2025-02-15", 49],
  ])("%s 부터 %s 까지는 첫날을 넣어 %i일째다", (death, held, nth) => {
    expect(daysBetween(death, held) + 1).toBe(nth);
    expect(countFromDeath(death).jae[nth / 7 - 1]).toBe(held);
  });

  it("세 해 동안 어느 날이든 재의 요일은 돌아가신 요일의 하루 앞이고 첫 기일은 이듬해 같은 음력 날이다", () => {
    for (let death = "2026-01-01"; death <= "2028-12-31"; death = addDays(death, 1)) {
      const { jae, firstLunar } = countFromDeath(death);
      for (const date of jae) expect(weekdayIndex(date), death).toBe((weekdayIndex(death) + 6) % 7);
      // 음력 한 해는 353일에서 385일 사이다.
      expect(daysBetween(death, firstLunar.date), death).toBeGreaterThanOrEqual(353);
      expect(daysBetween(death, firstLunar.date), death).toBeLessThanOrEqual(385);
    }
  });

  it("옛글로 센 삼우제는 60일 가운데 서른 번은 이틀 뒤, 서른 번은 사흘 뒤다", () => {
    const gaps = Array.from({ length: 60 }, (_, at) => addDays("2026-12-01", at)).map((funeral) => daysBetween(funeral, oldSamuOf(funeral)));
    expect(gaps.filter((gap) => gap === 2)).toHaveLength(30);
    expect(gaps.filter((gap) => gap === 3)).toHaveLength(30);
  });
});

describe("고른 두 날", () => {
  const TODAY = "2026-12-25";

  it("장례 날만 골라도 삼우제가 나온다", () => {
    const only = countDays({ death: null, funeral: "2026-12-25" }, TODAY);
    expect(only).toEqual({ problem: null, fromDeath: null, samu: "2026-12-27" });
    const rows = dayRows(only.fromDeath, only.samu);
    expect(rows[0]).toEqual({ key: "samu", date: "2026-12-27" });
    expect(rows.slice(1).every(({ date }) => date === null)).toBe(true);
  });

  it("아직 치르지 않은 장례 날도 받는다", () => {
    expect(countDays({ death: "2026-12-24", funeral: "2026-12-28" }, TODAY).samu).toBe("2026-12-30");
  });

  it("오늘 뒤의 별세와 없는 날은 날짜를 내지 않는다", () => {
    expect(countDays({ death: "2026-12-26", funeral: null }, TODAY)).toEqual({ problem: "future_death", fromDeath: null, samu: null });
    expect(countDays({ death: "2026-02-29", funeral: null }, TODAY)).toEqual({ problem: "no_such_day", fromDeath: null, samu: null });
  });

  it("장례가 별세보다 앞이면 삼우제만 비운다", () => {
    const found = countDays({ death: "2026-12-22", funeral: "2026-12-21" }, TODAY);
    expect(found.problem).toBe("funeral_before_death");
    expect(found.samu).toBeNull();
    expect(found.fromDeath?.jae[6]).toBe("2027-02-08");
  });
});

describe("모든 날짜 표의 차례", () => {
  const order = (death: string, funeral: string | null) => {
    const { fromDeath, samu } = countDays({ death, funeral }, FAR);
    return dayRows(fromDeath, samu);
  };

  it("날짜 차례다. 5일장은 같은 날이라 삼우제가 위이고 6일장부터 첫째 재가 먼저다", () => {
    const head = (funeral: string) => order("2026-12-20", funeral).slice(0, 2).map(({ key, date }) => `${key} ${date}`);
    expect(head("2026-12-22")).toEqual(["samu 2026-12-24", "jae1 2026-12-26"]);
    expect(head("2026-12-24")).toEqual(["samu 2026-12-26", "jae1 2026-12-26"]);
    expect(head("2026-12-25")).toEqual(["jae1 2026-12-26", "samu 2026-12-27"]);
    expect(head("2026-12-26")).toEqual(["jae1 2026-12-26", "samu 2026-12-28"]);
  });

  it("양력 기일이 음력 기일보다 앞서면 그 차례를 따른다", () => {
    expect(order("2028-01-20", null).filter(({ date }) => date !== null).slice(-2).map(({ key }) => key)).toEqual(["first_solar", "first_lunar"]);
    expect(order("2026-12-20", null).at(-1)).toEqual({ key: "samu", date: null });
  });
});

describe("명절과 앞 주말", () => {
  it("설날과 추석을 알아본다", () => {
    expect([feastOn("2027-02-07"), feastOn("2027-09-15"), feastOn("2027-02-06"), feastOn("2028-07-22")]).toEqual(["seol", "chuseok", null, null]);
  });

  it("49재의 전날, 같은 날, 다음 날에 든 명절을 찾는다", () => {
    expect(feastNear("2027-02-06")).toEqual({ feast: "seol", at: 1 });
    expect(feastNear("2027-02-07")).toEqual({ feast: "seol", at: 0 });
    expect(feastNear("2027-02-08")).toEqual({ feast: "seol", at: -1 });
    expect(feastNear("2027-09-15")).toEqual({ feast: "chuseok", at: 0 });
    expect(feastNear("2027-02-11")).toBeNull();
  });

  it.each([
    ["2026-12-25", "2027-02-11", ["2027-02-06", "2027-02-07"]],
    ["2026-12-31", "2027-02-17", ["2027-02-13", "2027-02-14"]],
    ["2027-01-05", "2027-02-22", ["2027-02-20", "2027-02-21"]],
    ["2026-12-20", "2027-02-06", []],
    ["2026-12-21", "2027-02-07", []],
  ])("%s 별세의 49재 %s 앞 주말", (death, jae, weekend) => {
    expect(countFromDeath(death).jae[6]).toBe(jae);
    expect(weekendBefore(jae, death)).toEqual(weekend);
  });

  // 49재는 2027년 2월 11일 목요일이고 바로 앞 주말은 6일과 7일이다.
  it.each([
    ["2027-02-06", ["2027-02-06", "2027-02-07"]],
    ["2027-02-07", ["2027-02-07"]],
    ["2027-02-08", []],
    ["2027-02-12", []],
  ])("오늘이 %s 이면 오늘보다 앞선 날을 뺀다", (today, weekend) => {
    expect(weekendBefore("2027-02-11", today)).toEqual(weekend);
  });
});

describe("다르게 센 날", () => {
  const lines = (death: string, funeral: string | null) => jaeWays(death, funeral).map(({ date, ways }) => `${date} ${ways.join("+")}`);

  it("이른 날부터 늘어놓고 날이 같으면 한 줄로 합친다", () => {
    expect(lines("2026-12-20", "2026-12-22")).toEqual(["2027-02-05 day48", "2027-02-06 base", "2027-02-07 next_day", "2027-02-08 from_funeral"]);
    expect(lines("2026-12-20", "2026-12-21")).toEqual(["2027-02-05 day48", "2027-02-06 base", "2027-02-07 next_day+from_funeral"]);
    expect(lines("2026-12-20", "2026-12-20")).toEqual(["2027-02-05 day48", "2027-02-06 base+from_funeral", "2027-02-07 next_day"]);
    expect(lines("2026-12-20", "2026-12-24").at(-1)).toBe("2027-02-10 from_funeral");
    expect(lines("2026-12-25", null)).toEqual(["2027-02-10 day48", "2027-02-11 base", "2027-02-12 next_day"]);
  });

  it("며칠째에 장례를 치러도 같은 날이 두 번 나오지 않는다", () => {
    for (let nth = 0; nth < 7; nth += 1) {
      const funeral = addDays("2026-12-20", nth);
      for (const rows of [jaeWays("2026-12-20", funeral), samuWays(funeral)]) expect(new Set(rows.map(({ date }) => date)).size).toBe(rows.length);
      expect(samuWays(funeral).map(({ date }) => date)).toEqual([samuOf(funeral), addDays(funeral, 3)]);
      expect(samuWays(funeral).filter(({ ways }) => ways.includes("old"))).toHaveLength(1);
    }
  });
});

describe("고르기 칸의 목록", () => {
  it("돌아가신 달은 이달부터 거꾸로 열네 달이다", () => {
    const months = deathMonths("2027-01-02");
    expect(months).toHaveLength(14);
    expect([months[0], months[1], months.at(-1)]).toEqual(["2027-01", "2026-12", "2025-12"]);
  });

  it("오늘 뒤의 날은 고르지 못한다", () => {
    expect(deathDays("2027-01", "2027-01-02")).toEqual(["2027-01-01", "2027-01-02"]);
    expect(deathDays("2026-12", "2027-01-02")).toHaveLength(31);
    expect(deathDays("2026-02", "2027-01-02").at(-1)).toBe("2026-02-28");
    expect(deathDays("2028-02", "2028-03-01").at(-1)).toBe("2028-02-29");
  });

  it("장례 날은 돌아가신 날부터 30일이고 별세를 비우면 오늘 앞 30일부터 뒤 14일까지다", () => {
    const after = funeralDays("2028-02-28", "2028-03-01");
    expect(after).toHaveLength(30);
    expect(after.slice(0, 3)).toEqual(["2028-02-28", "2028-02-29", "2028-03-01"]);
    const alone = funeralDays(null, "2026-12-25");
    expect([alone[0], alone.at(-1), alone.length]).toEqual(["2026-11-25", "2027-01-08", 45]);
  });

  it("달력에 없는 날을 알아본다", () => {
    expect(["2028-02-29", "2027-02-29", "2027-02-30", "2027-13-01", "2027-2-1", ""].map(isRealDay)).toEqual([true, false, false, false, false, false]);
  });
});
