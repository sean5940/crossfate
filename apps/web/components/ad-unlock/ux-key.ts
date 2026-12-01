/**
 * 광고 열기 화면 요소의 `data-ux-key` 값이다 (ADR-0037 6절). keys.md 레지스트리 열아홉이 이 꼴이다.
 */

export type AdUnlockScreen = "01" | "02";

/** `reward_card`·`view_detail` 은 01 에만, `reward_block`·`browser_note`·`detail_body` 는 02 에만 있다. */
export type AdUnlockElement =
  | "reward_card"
  | "reward_block"
  | "reward_notice"
  | "watch_button"
  | "browser_note"
  | "checking_message"
  | "fail_message"
  | "retry_button"
  | "unavailable_message"
  | "unlocked_note"
  | "view_detail"
  | "detail_body";

export function uxKeyAd(screen: AdUnlockScreen, element: AdUnlockElement): string {
  return `ux.ad_open_global.${screen}.${element}`;
}

/** ad-mode-global-redo 가 더한 요소 다섯이다 (ADR-0061 2.4·6절). 01·02 두 화면에 모두 있다. */
export type AdUnlockRedoElement = "end_notice" | "preparing_message" | "early_close_message" | "rewatch_button" | "consent_change";

export function uxKeyRedo(screen: AdUnlockScreen, element: AdUnlockRedoElement): string {
  return `ux.ad_mode_global_redo.${screen}.${element}`;
}

/** `unavailable_message` 요소에 다는 까닭 표지 속성이다. 값은 `no_fill`·`unsupported`·`no_consent` 다. */
export const AD_UNAVAILABLE_REASON_ATTR = "data-ad-unavailable-reason";
