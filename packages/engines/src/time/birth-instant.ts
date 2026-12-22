/** 출생 시각이 가리키는 순간. 지금은 모든 출생지를 입력이 담은 시차로 읽는다. */

import { DEFAULT_TZ_OFFSET, type BirthInput } from "../types";

export interface BirthInstant {
  utcMs: number;
  utcOffsetMinutes: number;
  /** 한국 시계 이력으로 읽었는지, 입력이 담은 시차로 읽었는지. */
  basis: "korea_history" | "input_offset";
  dst: boolean;
  gap: boolean;
  overlap: boolean;
}

/** 출생 시각을 모르면 null 이다. */
export function birthInstant(input: BirthInput): BirthInstant | null {
  if (!input.time) return null;
  const utcOffsetMinutes = input.tzOffsetMinutes ?? DEFAULT_TZ_OFFSET;
  return {
    utcMs: Date.parse(`${input.date}T${input.time}:00Z`) - utcOffsetMinutes * 60_000,
    utcOffsetMinutes,
    basis: "input_offset",
    dst: false,
    gap: false,
    overlap: false,
  };
}
