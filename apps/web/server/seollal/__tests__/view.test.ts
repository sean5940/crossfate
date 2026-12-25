import { lunarDayInSolar } from "@crossfate/engines/birth-year";
import { describe, expect, it } from "vitest";

import { LEAVE_PLANS } from "@/content/seollal/year-2027";

import { restAround, seollalView } from "../view";

const at = (kst: string): Date => new Date(`${kst}+09:00`);
const viewOn = (day: string) => seollalView(at(`${day}T12:00:00`));

describe("때", () => {
  it.each([
    ["2026-12-29", "설날까지 40일 남았어요."],
    ["2027-02-05", "설날까지 2일 남았어요."],
  ])("%s 에는 날짜를 답하고 남은 날수를 적는다", (day, daysLeft) => {
    expect(viewOn(day)).toMatchObject({ stage: "before", heading: "2027년 설날은 2월 7일 일요일이에요", daysLeft, pickable: true, train: true, prepare: "list" });
    expect(viewOn(day).plans.map(({ id }) => id)).toEqual(["none", "before", "after", "all"]);
  });

  it("설 전날에는 이미 지난 5일을 쓰는 번호와 기차표를 거둔다", () => {
    const view = viewOn("2027-02-06");
    expect(view).toMatchObject({ stage: "eve", heading: "내일이 설날이에요", daysLeft: null, pickable: true, train: false, prepare: "list" });
    expect(view.plans.map(({ label }) => label)).toEqual(["휴가 없이", "10~12일"]);
  });

  it("설날과 연휴에는 소매와 표만 남기고 고르기를 거둔다", () => {
    expect(viewOn("2027-02-07")).toMatchObject({ stage: "day", heading: "오늘이 설날이에요", pickable: false, prepare: "list" });
    for (const day of ["2027-02-08", "2027-02-09"]) {
      const view = viewOn(day);
      expect(view).toMatchObject({ stage: "rest", heading: "2027년 설날은 2월 7일이었어요", pickable: false, train: false, prepare: "daeboreum" });
      expect(view.sleeve).toHaveLength(10);
      expect(view.leaveRows).toHaveLength(4);
    }
  });

  it("연휴가 끝나는 자정에 다음 설날로 넘어간다", () => {
    expect(seollalView(new Date("2027-02-09T14:59:59Z")).stage).toBe("rest");
    const view = seollalView(new Date("2027-02-09T15:00:00Z"));
    expect(view).toMatchObject({ stage: "past", sleeve: null, leaveRows: null, pickable: false });
    expect(view.answer).toBe("다음 설날은 2028년 1월 27일 목요일이에요. 중국 춘절은 하루 앞인 26일이에요.");
  });

  it("두 나라 표는 2월 15일까지, 대보름으로 잇는 줄은 21일까지 있다", () => {
    expect(viewOn("2027-02-15").workRows).not.toBeNull();
    expect(viewOn("2027-02-16").workRows).toBeNull();
    expect(viewOn("2027-02-21").prepare).toBe("daeboreum");
    expect(viewOn("2027-02-22").prepare).toBeNull();
  });

  it.each([
    ["2027-02-04", true],
    ["2027-02-05", false],
  ])("%s 의 챙길 것에 입춘 줄이 있는지는 %s 다", (day, ipchun) => {
    expect(viewOn(day)).toMatchObject({ prepare: "list", ipchun });
  });

  it("해가 바뀌어도 지난 설날을 다음이라고 하지 않는다", () => {
    expect(viewOn("2028-01-26").answer).toContain("2028년 1월 27일");
    expect(viewOn("2028-01-27").answer).toBe("다음 설날은 2029년 2월 13일 화요일이에요. 중국 춘절도 같은 날이에요.");
  });
});

describe("이어 쉬는 날", () => {
  it("휴가 번호마다 4·5·9·10일이고 물든 칸 수와 같다", () => {
    expect(LEAVE_PLANS.map(({ days }) => restAround(days).count)).toEqual([4, 5, 9, 10]);
    const { plans } = viewOn("2026-12-29");
    expect(plans.map(({ names }) => names.filter((name) => name !== null).length)).toEqual([4, 5, 9, 10]);
    expect(plans.map(({ result }) => result)).toEqual([
      "6일 토요일부터 9일 화요일까지 나흘 쉬어요.",
      "5일 금요일부터 9일 화요일까지 닷새 쉬어요.",
      "6일 토요일부터 14일 일요일까지 아흐레 쉬어요.",
      "5일 금요일부터 14일 일요일까지 열흘 쉬어요.",
    ]);
    expect(plans[3]?.names).toEqual(["휴가", "연휴", "설날", "연휴", "대체", "휴가", "휴가", "휴가", "주말", "주말"]);
    expect(plans[2]?.shareText).toBe("저는 설에 2월 6일 토요일부터 14일 일요일까지 쉬어요. 언제 쉬세요?");
  });
});

describe("표", () => {
  const view = viewOn("2026-12-29");

  it("두 나라가 쉬는 날이다", () => {
    expect(view.workRows).toEqual([
      ["1월 31일 일", "쉼", "일함"],
      ["2월 1일 월~4일 목", "일함", "일함"],
      ["5일 금", "일함", "쉼"],
      ["6일 토~9일 화", "쉼", "쉼"],
      ["10일 수~12일 금", "일함", "쉼"],
      ["13일 토", "쉼", "쉼"],
      ["14일 일", "쉼", "일함"],
      ["15일 월", "일함", "일함"],
    ]);
  });

  it("휴가를 붙인 날수다", () => {
    expect(view.leaveRows).toEqual([
      ["없음", "6일 토~9일 화", "나흘"],
      ["5일 금", "5일 금~9일 화", "닷새"],
      ["10일 수~12일 금", "6일 토~14일 일", "아흐레"],
      ["5일 금, 10일 수~12일 금", "5일 금~14일 일", "열흘"],
    ]);
  });

  it("앞으로의 설날이다", () => {
    expect(view.aheadRows).toEqual([
      ["2027", "2월 7일 일", "2월 6일 토"],
      ["2028", "1월 27일 목", "1월 26일 수"],
      ["2029", "2월 13일 화", "같은 날"],
      ["2030", "2월 3일 일", "같은 날"],
      ["2031", "1월 23일 목", "같은 날"],
    ]);
  });
});

it("한국 설날과 중국 춘절이 갈리는 해는 화면에 적은 것과 같다", () => {
  const years = Array.from({ length: 2100 - 1929 + 1 }, (_, index) => 1929 + index);
  const split = years.filter((year) => JSON.stringify(lunarDayInSolar(year, 1, 1)) !== JSON.stringify(lunarDayInSolar(year, 1, 1, "chinese")));
  expect(split).toEqual([1944, 1954, 1958, 1966, 1988, 1997, 2027, 2028, 2061, 2089, 2092]);
});
