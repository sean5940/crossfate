/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁 */
// TASK-0a 스텁, 몸체는 TASK-8 이 채운다. 인자와 반환 꼴은 원문에 없어 TASK-0b 서술에서 추정했다.
import type { DeployRow } from "./records";

/** KST 날짜 문자열 `YYYY-MM-DD` 다. */
export type IsoDate = string;

export function measurementWeekStart(date: IsoDate): IsoDate {
  return "";
}

export function baselineWeeks(indexingOffDate: IsoDate): readonly IsoDate[] {
  return [];
}

export function earliestIndexingDeploy(deploys: readonly DeployRow[]): DeployRow | null {
  return null;
}

export function afterWeeks(indexingOnDate: IsoDate): readonly IsoDate[] {
  return [];
}

export function weeklyAverage(values: readonly number[]): number {
  return 0;
}

export type Judgment = "성공" | "실패";

export function judge(baselineAverage: number, afterAverage: number): Judgment {
  return "실패";
}

export function judgeEnglish(afterAverage: number): Judgment {
  return "실패";
}
