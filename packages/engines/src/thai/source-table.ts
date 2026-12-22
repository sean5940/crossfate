/**
 * 화요일·수요일·수요일 밤의 행운 방향과 피할 색에 붙인 출처.
 *
 * 세 요일은 자료마다 값이 갈려서 칸마다 어디서 온 값인지 적는다. 출처를 아직
 * 확인하지 못한 칸은 `none` 이다. 값은 지금 결과가 쓰는 `THAI_DAYS` 에서 가져온다.
 */

import { THAI_DAYS } from "./data";

export type ThaiSource = { name: string; url: string; checkedAt: string } | "none";

export interface ThaiSourcedValue<T> {
  value: T;
  source: ThaiSource;
}

export type ThaiSourcedDay = "tue" | "wed" | "wedNight";

type ThaiSourcedField = "direction" | "avoidColor";

const unsourced = (day: ThaiSourcedDay): Record<ThaiSourcedField, ThaiSourcedValue<string>> => ({
  direction: { value: THAI_DAYS[day].direction, source: "none" },
  avoidColor: { value: THAI_DAYS[day].avoidColor, source: "none" },
});

export const THAI_DAY_SOURCE_TABLE: Readonly<
  Record<ThaiSourcedDay, { direction: ThaiSourcedValue<string>; avoidColor: ThaiSourcedValue<string> }>
> = {
  tue: unsourced("tue"),
  wed: unsourced("wed"),
  wedNight: unsourced("wedNight"),
};

/** 출처가 없는 칸을 요일 순서로 낸다. */
export function thaiSourceGaps(): readonly { day: ThaiSourcedDay; field: ThaiSourcedField }[] {
  const days: readonly ThaiSourcedDay[] = ["tue", "wed", "wedNight"];
  const fields: readonly ThaiSourcedField[] = ["direction", "avoidColor"];
  return days.flatMap((day) =>
    fields.filter((field) => THAI_DAY_SOURCE_TABLE[day][field].source === "none").map((field) => ({ day, field })),
  );
}
