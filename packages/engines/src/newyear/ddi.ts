/**
 * 입춘 기준과 설 기준의 띠, 삼재 단계(ADR-0072 2절 6).
 *
 * 지금은 띠 이름만 실제값이다. 삼재 표는 비어 있고 띠 셈은 늘 오류 결과를 돌려준다.
 */

import type { LunarDate, SolarDate } from "../calendar/lunar";

/** `birthTime` 은 한국 표준시다. */
export type DdiInput = {
  birth: SolarDate | (LunarDate & { calendar: "lunar" });
  birthTime?: { hour: number; minute: number };
  targetYear: number;
};

/** `branch` 는 자 0 ~ 해 11, `name` 은 「토끼」 꼴이다. */
export type Ddi = { branch: number; name: string };

/** 삼재가 아니면 `none`, 드는 해 `deul`, 묵는 해 `nul`, 나가는 해 `nal`. */
export type SamjaeStage = "none" | "deul" | "nul" | "nal";

export type DdiError = "invalid_date" | "birth_after_target" | "year_out_of_range";

/** 두 기준의 띠가 다르면 `split` 이 참이다. 입춘 당일인데 시각을 모르면 `timeCheckNeeded` 가 참이다. */
export type DdiResult =
  | {
      ok: true;
      ipchun: { ddi: Ddi; samjae: SamjaeStage };
      seol: { ddi: Ddi; samjae: SamjaeStage };
      split: boolean;
      timeCheckNeeded: boolean;
    }
  | { ok: false; error: DdiError };

/** 띠 이름. 자부터 해까지 지지 순서다. */
export const DDI_NAMES: readonly string[] = [
  "쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지",
];

/** `[띠 지지][해 지지]` 로 찾는 삼재 단계. */
export const SAMJAE_TABLE: Readonly<Record<number, Readonly<Record<number, SamjaeStage>>>> = {};

/** 띠와 보려는 해의 지지로 삼재 단계를 찾는다. */
export function samjaeStage(_ddiBranch: number, _yearBranch: number): SamjaeStage {
  return "none";
}

/** 출생일로 두 기준의 띠와 보려는 해의 삼재 단계를 낸다. 던지지 않는다. */
export function computeDdi(_input: DdiInput): DdiResult {
  return { ok: false, error: "invalid_date" };
}
