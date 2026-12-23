/**
 * 입춘 기준과 설 기준의 띠, 삼재 단계(ADR-0072 2절 6).
 *
 * 입춘 시각은 `jieEntry` 로 읽는다. 절입 시각 표에 없는 2028~2030년은 태양 황경으로
 * 계산한 시각이다.
 */

import { yearGanji } from "../calendar/ganji";
import { isSolarDate, type LunarDate, type SolarDate } from "../calendar/lunar";
import { KST_OFFSET_MS } from "../kst";
import { jieEntry } from "../solarTerms";
import { resolveBirth } from "./birth";

/** `birthTime` 은 한국 표준시다. 없는 시각(24시 등)을 넣으면 `invalid_date` 다. */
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

/** 삼합 무리마다 삼재가 드는 해의 지지. 묵는 해와 나가는 해가 바로 뒤를 잇는다. */
const SAMJAE_GROUPS: readonly { ddi: readonly number[]; deul: number }[] = [
  { ddi: [8, 0, 4], deul: 2 }, // 신자진 띠: 인묘진 해
  { ddi: [5, 9, 1], deul: 11 }, // 사유축 띠: 해자축 해
  { ddi: [2, 6, 10], deul: 8 }, // 인오술 띠: 신유술 해
  { ddi: [11, 3, 7], deul: 5 }, // 해묘미 띠: 사오미 해
];

const BRANCH_INDEXES = Array.from({ length: 12 }, (_, branch) => branch);
const STAGES: readonly SamjaeStage[] = ["deul", "nul", "nal"];

/** `[띠 지지][해 지지]` 로 찾는 삼재 단계. */
export const SAMJAE_TABLE: Readonly<Record<number, Readonly<Record<number, SamjaeStage>>>> = Object.fromEntries(
  SAMJAE_GROUPS.flatMap(({ ddi, deul }) =>
    ddi.map((branch) => [
      branch,
      Object.fromEntries(BRANCH_INDEXES.map((year) => [year, STAGES[(year - deul + 12) % 12] ?? "none"])),
    ]),
  ),
);

/** 띠와 보려는 해의 지지로 삼재 단계를 찾는다. */
export function samjaeStage(ddiBranch: number, yearBranch: number): SamjaeStage {
  return SAMJAE_TABLE[ddiBranch]?.[yearBranch] ?? "none";
}

const isClockTime = ({ hour, minute }: { hour: number; minute: number }) =>
  Number.isInteger(hour) && hour >= 0 && hour <= 23 && Number.isInteger(minute) && minute >= 0 && minute <= 59;

/** 입춘으로 가른 띠의 해. 시각을 모르는 입춘 당일은 새 해로 세고 시각을 확인하라는 표지를 단다. */
function ipchunYear(
  { year, month, day }: SolarDate,
  birthTime: DdiInput["birthTime"],
): { year: number; timeCheckNeeded: boolean } {
  // 한국 시각의 날짜와 시각을 UTC 칸에 놓고 견준다. 실행기의 시간대는 끼어들지 않는다.
  const ipchun = jieEntry(year, "ipchun").at.getTime() + KST_OFFSET_MS;
  const ipchunDate = new Date(ipchun);
  const ipchunDay = Date.UTC(year, ipchunDate.getUTCMonth(), ipchunDate.getUTCDate());

  if (birthTime === undefined) {
    const birthDay = Date.UTC(year, month - 1, day);
    return { year: birthDay >= ipchunDay ? year : year - 1, timeCheckNeeded: birthDay === ipchunDay };
  }
  const birth = Date.UTC(year, month - 1, day, birthTime.hour, birthTime.minute);
  return { year: birth >= ipchun ? year : year - 1, timeCheckNeeded: false };
}

function ddiOfYear(year: number): Ddi {
  const { branch } = yearGanji(year);
  return { branch, name: DDI_NAMES[branch]! };
}

/**
 * 입춘 기준 띠. 달력에 없는 날이거나 없는 시각이면 null 이다. 시각을 모르는 입춘 당일은 새 해 띠다.
 * 음력으로 바꾸지 않아 1940년 설 앞에 태어난 사람도 띠를 받는다.
 */
export function ipchunDdiOf(birth: SolarDate, birthTime?: { hour: number; minute: number }): Ddi | null {
  if (!isSolarDate(birth) || (birthTime !== undefined && !isClockTime(birthTime))) return null;
  return ddiOfYear(ipchunYear(birth, birthTime).year);
}

/** 출생일로 두 기준의 띠와 보려는 해의 삼재 단계를 낸다. 던지지 않는다. */
export function computeDdi({ birth, birthTime, targetYear }: DdiInput): DdiResult {
  if (birthTime !== undefined && !isClockTime(birthTime)) return { ok: false, error: "invalid_date" };
  const resolved = resolveBirth(
    "calendar" in birth ? { calendar: "lunar", birth } : { calendar: "solar", birth },
    targetYear,
  );
  if (!resolved.ok) return resolved;

  const targetBranch = yearGanji(targetYear).branch;
  const describeYear = (year: number) => {
    const ddi = ddiOfYear(year);
    return { ddi, samjae: samjaeStage(ddi.branch, targetBranch) };
  };

  const byIpchun = ipchunYear(resolved.solar, birthTime);
  const ipchun = describeYear(byIpchun.year);
  const seol = describeYear(resolved.lunar.year);
  return {
    ok: true,
    ipchun,
    seol,
    split: ipchun.ddi.branch !== seol.ddi.branch,
    timeCheckNeeded: byIpchun.timeCheckNeeded,
  };
}
