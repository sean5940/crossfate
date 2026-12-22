/**
 * 화요일·수요일·수요일 밤의 행운 방향과 피할 색에 붙인 출처.
 *
 * 세 요일은 자료마다 값이 갈려서 칸마다 어디서 온 값인지 적는다. 출처를 찾지
 * 못한 칸은 `none` 이고 `THAI_DAYS` 의 값을 그대로 둔다. `computeThai` 는 세 요일의
 * 두 값을 이 표에서 읽는다.
 */

import { THAI_DAYS } from "./data";

export type ThaiSource = { name: string; url: string; checkedAt: string } | "none";

export interface ThaiSourcedValue<T> {
  value: T;
  source: ThaiSource;
}

export type ThaiSourcedDay = "tue" | "wed" | "wedNight";

type ThaiSourcedField = "direction" | "avoidColor";

const WONGNAI: ThaiSource = {
  name: "Wongnai 「สีมงคล」 기사(태국점성술협회 표를 옮김)",
  url: "https://www.wongnai.com/articles/lucky-color",
  checkedAt: "2026-12-22",
};

const sourced = (
  day: ThaiSourcedDay,
  avoidColor: string,
): Record<ThaiSourcedField, ThaiSourcedValue<string>> => ({
  direction: { value: THAI_DAYS[day].direction, source: "none" },
  avoidColor: { value: avoidColor, source: WONGNAI },
});

export const THAI_DAY_SOURCE_TABLE: Readonly<
  Record<ThaiSourcedDay, { direction: ThaiSourcedValue<string>; avoidColor: ThaiSourcedValue<string> }>
> = {
  tue: sourced("tue", "흰색·크림"),
  wed: sourced("wed", "분홍·주황"),
  wedNight: sourced("wedNight", "금색·주황"),
};

/** 출처가 없는 칸을 요일 순서로 낸다. */
export function thaiSourceGaps(): readonly { day: ThaiSourcedDay; field: ThaiSourcedField }[] {
  const days: readonly ThaiSourcedDay[] = ["tue", "wed", "wedNight"];
  const fields: readonly ThaiSourcedField[] = ["direction", "avoidColor"];
  return days.flatMap((day) =>
    fields.filter((field) => THAI_DAY_SOURCE_TABLE[day][field].source === "none").map((field) => ({ day, field })),
  );
}
