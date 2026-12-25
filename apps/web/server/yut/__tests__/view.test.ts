import { expect, it } from "vitest";

import { yutSeason } from "../view";

const DAY_MS = 86_400_000;
/** 그 한국 날짜가 시작하기 1초 앞과 시작한 순간이다. */
const around = (day: string) => {
  const midnight = Date.parse(`${day}T00:00:00+09:00`);
  return [new Date(midnight - 1000), new Date(midnight)] as const;
};
const SEOLLAL = "2027년 설날은 2월 7일 일요일이에요.";
const DAEBOREUM = "대보름인 2월 21일까지 놀아요.";
const REST = "다음 설날은 2028년 1월 27일 목요일이에요.";

it("한국 자정을 넘을 때 첫 줄이 바뀐다", () => {
  const lines = Object.fromEntries(["2027-02-05", "2027-02-08", "2027-02-09", "2027-02-21", "2027-02-22", "2028-01-01"].map((day) => [day, around(day).map((at) => yutSeason(at).line)]));
  expect(lines).toEqual({
    "2027-02-05": [SEOLLAL, SEOLLAL],
    "2027-02-08": [SEOLLAL, SEOLLAL],
    "2027-02-09": [SEOLLAL, DAEBOREUM],
    "2027-02-21": [DAEBOREUM, DAEBOREUM],
    "2027-02-22": [DAEBOREUM, REST],
    "2028-01-01": ["2028년 설날은 1월 27일 목요일이에요.", "2028년 설날은 1월 27일 목요일이에요."],
  });
});

it("12월부터 다음 설날을 이름으로 부르고 이어지는 쪽도 함께 바뀐다", () => {
  expect(around("2027-12-01").map((at) => yutSeason(at))).toEqual([
    { stage: "rest", line: REST, links: ["jeolgi", "lunar", "calendar"] },
    { stage: "seollal", line: "2028년 설날은 1월 27일 목요일이에요.", links: ["seollal", "sang", "greetings"] },
  ]);
  expect(yutSeason(new Date(Date.parse("2027-02-21T00:00:00+09:00") - DAY_MS)).links).toEqual(["daeboreum", "jeolgi", "ddi"]);
});
