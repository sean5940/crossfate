/**
 * ad-mode-global-redo 위젯 인수 시험(jsdom)의 테스트 안 독립 상수다 (테스트 계획 1절 공통 규칙, context/TASK-0a.md 4절 표).
 *
 * 구현 상수를 import 해서 기대값을 만들지 않는다. 각 TC 가 머리에서 메시지 칸·Key 함수·속성 상수와 견준다.
 * 앞 에픽 상수(`T0`·`PII`·`GPT_SRC` 등)는 `../../ad-open-global/support/constants` 를 그대로 쓴다.
 */

/** 이어받은 Key 머리(`A.<NN>.<element>`)다. */
export const A_HEAD = "ux.ad_open_global.";
/** 이 에픽 새 Key 머리(`R.<NN>.<element>`)다. */
export const R_HEAD = "ux.ad_mode_global_redo.";

export type Screen = "01" | "02";

export function aKey(screen: Screen, element: string): string {
  return `${A_HEAD}${screen}.${element}`;
}

export function rKey(screen: Screen, element: string): string {
  return `${R_HEAD}${screen}.${element}`;
}

/** 까닭 표지 속성 이름이다. */
export const REASON_ATTR = "data-ad-unavailable-reason";

/** 광고 동의 쿠키 이름이다. */
export const AD_CONSENT_NAME = "ad_consent";

/** 분석 동의 배너를 여는 window 이벤트 이름이다(ADR-0024). */
export const CONSENT_OPEN_EVENT = "analytics-consent-open";

export const END_KO = "끝까지 봐야 열려요. 중간에 닫으면 열리지 않아요.";
export const END_EN = "It only unlocks if you watch to the end. Closing it early won't unlock it.";
export const WATCH_KO = "광고 보고 열기";
export const WATCH_EN = "Watch an ad to unlock";
export const PREPARING_KO = "광고를 준비하고 있어요";
export const PREPARING_EN = "Getting an ad ready";
export const NOFILL_KO = "지금 볼 수 있는 광고가 없어요. 잠시 뒤에 다시 시도해 주세요.";
export const NOFILL_EN = "No ad is available right now. Please try again in a moment.";
export const UNSUP_KO = "광고를 불러오지 못했어요. 연결을 확인하고 다시 시도해 주세요.";
export const UNSUP_EN = "We couldn't load the ad. Check your connection and try again.";
export const NOCONSENT_KO = "광고 동의를 하지 않아 광고로 열 수 없어요. 동의를 바꾸면 바로 광고를 볼 수 있어요.";
export const NOCONSENT_EN = "You haven't agreed to ads, so this can't be unlocked with an ad. Change your consent to watch one right away.";
export const RETRY_KO = "다시 시도";
export const RETRY_EN = "Try again";
export const CHANGE_KO = "동의 바꾸기";
export const CHANGE_EN = "Change consent";
export const EARLY_KO = "광고를 끝까지 보지 않아 열리지 않았어요. 다시 보면 열 수 있어요.";
export const EARLY_EN = "The ad was closed before the end, so it didn't unlock. Watch it again to unlock.";
export const REWATCH_KO = "다시 보기";
export const REWATCH_EN = "Watch again";
export const FAIL_CONFIRM_KO = "광고 시청을 확인하지 못했어요. 다시 시도해 주세요.";

/** 언어별 고정 문구 묶음이다. */
export const TEXT = {
  ko: { end: END_KO, watch: WATCH_KO, preparing: PREPARING_KO, nofill: NOFILL_KO, unsup: UNSUP_KO, noconsent: NOCONSENT_KO, retry: RETRY_KO, change: CHANGE_KO, early: EARLY_KO, rewatch: REWATCH_KO },
  en: { end: END_EN, watch: WATCH_EN, preparing: PREPARING_EN, nofill: NOFILL_EN, unsup: UNSUP_EN, noconsent: NOCONSENT_EN, retry: RETRY_EN, change: CHANGE_EN, early: EARLY_EN, rewatch: REWATCH_EN },
} as const;

/** `reward_ad_unavailable` 의 매개변수와 `reason` 허용 값이다(ADR-0061 2.5). */
export const UNAVAILABLE_PARAMS = ["product", "locale", "reason"] as const;
export const UNAVAILABLE_REASONS = ["no_fill", "unsupported", "no_consent"] as const;
