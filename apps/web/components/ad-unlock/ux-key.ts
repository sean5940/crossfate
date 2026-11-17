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
