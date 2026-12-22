/** 네 기둥을 가르는 시계. 지금은 입력 시각에서 서머타임만 걷어 낸 표준시다. */

import { standardCivil } from "../julian";
import type { BirthInput } from "../types";

/** 경도 1도에 해가 움직이는 시간(분). */
export const PILLAR_CLOCK_MINUTES_PER_DEGREE = 4;

/** 23시대 시주의 천간을 어느 날 일간에서 세는가. 지금은 그날 일간이다. */
export const LATE_ZI_HOUR_STEM: "next_day" | "same_day" = "same_day";

export interface PillarClock {
  /** `YYYY-MM-DD` */
  date: string;
  /** `HH:MM` */
  time: string;
  seconds: number;
  basis: "mean_solar" | "standard" | "legacy";
  /** 표준시에 더한 경도 보정(분). */
  correctionMinutes: number;
}

const pad = (value: number) => String(value).padStart(2, "0");

/** 출생 시각을 모르면 null 이다. */
export function pillarClock(input: BirthInput): PillarClock | null {
  if (!input.time) return null;
  const { year, month, day, hour, minute } = standardCivil(input);
  return {
    date: `${year}-${pad(month)}-${pad(day)}`,
    time: `${pad(hour)}:${pad(minute)}`,
    seconds: 0,
    basis: "legacy",
    correctionMinutes: 0,
  };
}
