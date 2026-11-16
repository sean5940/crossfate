import { LEGACY_MIN_AGE } from "./age-gate-config.ts";

/** `ui.json` 의 그 언어판 값이다. `underAgeMin` 은 `{minAge}` 자리표시를 담는다. */
export interface UnderAgeMessages {
  underAge: string;
  underAgeMin: string;
}

/** 14면 이 에픽 전 문구 그대로이고 그 밖이면 `underAgeMin` 틀에 기준 나이를 넣는다. */
export function underAgeNoticeText(minAge: number, messages: UnderAgeMessages): string {
  if (minAge === LEGACY_MIN_AGE) return messages.underAge;
  return messages.underAgeMin.replaceAll("{minAge}", String(minAge));
}
