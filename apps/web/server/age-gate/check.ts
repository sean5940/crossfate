import { minAgeFor, type AgeGateConfig } from "./age-gate-config.ts";
import { getAgeGateConfig } from "./age-gate-source.ts";
import { ageOnKst, isFutureBirthDate, type IsoDate } from "./age.ts";

export type BirthAgeCheck =
  | { ok: true }
  | { ok: false; reason: "under_age"; minAge: number }
  | { ok: false; reason: "future_date" };

/**
 * 생년월일을 받는 서버 경로의 모듈 경로다(`경로#함수`). 각 경로는 `checkBirthAge` 만으로 나이를 판정한다.
 * 그룹 참여는 서버 액션이 아니라 route handler 가 `joinGroup` 을 거쳐 `parseJoinInput` 을 부른다.
 */
export const AGE_GATE_CHECKPOINTS: readonly string[] = [
  "apps/web/lib/birth-submit.ts#submitReading",
  "apps/web/lib/birth-submit.ts#submitMatch",
  "apps/web/server/groups/result-creator.ts#parseJoinInput",
];

/**
 * 그 언어판의 기준 나이로 생년월일을 거른다. `at` 은 서버 시각이고 KST 달력 날짜로 센다.
 * 기준 나이가 없으면 `at` 의 KST 날짜보다 뒤인 생년월일만 `future_date` 로 거르고 나머지는 받는다.
 * 기준 나이가 숫자면 미래 날짜도 음수 나이라 이 에픽 전처럼 `under_age` 로 걸린다.
 * 설정을 안 넘기면 요청 때 환경값을 읽는다.
 */
export function checkBirthAge(
  input: { birthDate: IsoDate; locale: string; at: Date },
  config: AgeGateConfig = getAgeGateConfig(),
): BirthAgeCheck {
  const minAge = minAgeFor(input.locale, config);
  if (minAge === null) {
    return isFutureBirthDate(input.birthDate, input.at) ? { ok: false, reason: "future_date" } : { ok: true };
  }
  if (ageOnKst(input.birthDate, input.at) < minAge) return { ok: false, reason: "under_age", minAge };
  return { ok: true };
}
