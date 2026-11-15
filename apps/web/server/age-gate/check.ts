import "server-only";
import type { AppLocale } from "@/i18n/config";
import type { AgeGateConfig } from "./age-gate-config.ts";
import type { IsoDate } from "./age.ts";

export type BirthAgeCheck = { ok: true } | { ok: false; reason: "under_age"; minAge: number };

/**
 * 생년월일을 받는 서버 경로의 모듈 경로다(`경로#함수`). 각 경로는 `checkBirthAge` 만으로 나이를 판정한다.
 * 그룹 참여는 서버 액션이 아니라 route handler 가 `joinGroup` 을 거쳐 `parseJoinInput` 을 부른다.
 */
export const AGE_GATE_CHECKPOINTS: readonly string[] = [
  "apps/web/lib/birth-submit.ts#submitReading",
  "apps/web/lib/birth-submit.ts#submitMatch",
  "apps/web/server/groups/result-creator.ts#parseJoinInput",
];

/** 뼈대라 어느 서버 경로에도 잇지 않았고 항상 통과시킨다. */
export function checkBirthAge(
  input: { birthDate: IsoDate; locale: AppLocale; at: Date },
  config?: AgeGateConfig,
): BirthAgeCheck {
  void input;
  void config;
  return { ok: true };
}
