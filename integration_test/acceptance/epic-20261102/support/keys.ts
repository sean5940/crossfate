/**
 * epic-20261102 인수 테스트가 함께 쓰는 Key 상수와 요소 찾기 도우미다. 구현 상수를 import 하지 않는다.
 *
 * - `EPIC_KEY_NAMES`: 이 에픽 Key 마흔둘이다. brief 5절 표에서 `uxkey:ux.epic_20261102.` 를 뗀 `NN.요소` 꼴이다.
 *   레지스트리(`ux/keys.md`) 사본이 입력에 없어 레지스트리와는 대조하지 못했다. 다르면 레지스트리가 이긴다.
 * - 기존 Key: 앞 에픽이 단 값이다. 결제 진행·실패는 task 문구(`ux.open_to_unlock.04.*`)와 달리 실제 Source 가
 *   `ux.global_launch.04.*` 라서 global-launch 지원 모듈의 값을 다시 내보낸다.
 * - `MATCH_INVITE_BUTTON`: 궁합 초대 만들기 자리의 Key 다. 그 자리는 지금 Key 없는 링크라 값이 정해지지 않았다.
 *   정해지면 이 한 줄만 고친다. 그 전에는 `findMatchInvite` 가 링크 주소로 찾는다.
 */

import { GL_KEYS } from "../../global-launch/support/keys";

const EPIC_PREFIX = "ux.epic_20261102.";

export const EPIC_KEY_NAMES = [
  // 01 메인
  "01.intro_title",
  "01.intro_lead",
  "01.reading_count",
  "01.card_list",
  "01.card_personal",
  "01.card_personal_name",
  "01.card_personal_desc",
  "01.card_group",
  "01.card_group_name",
  "01.card_group_desc",
  "01.card_match",
  "01.card_match_name",
  "01.card_match_desc",
  // 02 생년월일 입력
  "02.intent_form",
  "02.intent_title",
  "02.intent_lead",
  // 03 개인 결과의 시작 자리
  "03.start_slot",
  "03.start_heading",
  // 04 결제 화면
  "04.notice_fold",
  "04.notice_toggle",
  "04.refund_link",
  "04.restriction_sentence",
  // 05 동의 배너
  "05.banner",
  "05.banner_text",
  "05.privacy_link",
  "05.accept_button",
  "05.reject_button",
  "05.cookie_settings",
  // 06 처리방침 GA4 항목
  "06.ga4_section",
  "06.ga4_heading",
  "06.effective_date",
  "06.processed_items",
  "06.purpose",
  "06.retention",
  "06.transfer",
  "06.transfer_recipient",
  "06.transfer_country",
  "06.transfer_items",
  "06.transfer_method",
  "06.withdrawal",
  "06.withdrawal_text",
  "06.cookie_settings_link",
] as const;

export type EpicKeyName = (typeof EPIC_KEY_NAMES)[number];

/** `"01.intro_title"` 꼴 이름에서 레지스트리 문자열로 가는 표다. */
export const EPIC_KEYS = Object.fromEntries(EPIC_KEY_NAMES.map((name) => [name, `${EPIC_PREFIX}${name}`])) as Record<EpicKeyName, string>;

export function epicKey(name: EpicKeyName): string {
  return EPIC_KEYS[name];
}

// 앞 에픽이 단 Key
export const OTU_DELIVERY_METHOD = "ux.open_to_unlock.04.delivery_method";
export const OTU_WITHDRAWAL_NOTICE = "ux.open_to_unlock.04.withdrawal_notice";
export const OTU_ANYONE_OPENS_NOTICE = "ux.open_to_unlock.04.anyone_opens_notice";
export const OTU_CONSENT_CHECKBOX = "ux.open_to_unlock.04.consent_checkbox";
export const OTU_CONSENT_LABEL = "ux.open_to_unlock.04.consent_label";
export const OTU_PAY_BUTTON = "ux.open_to_unlock.04.pay_button";
export const FC_GROUP_TITLE = "ux.fortune_calendar.05.group_title";
export const FC_CREATE_BUTTON = "ux.fortune_calendar.05.create_button";
export const PAY_PROGRESS = GL_KEYS["04.pay_progress"];
export const PAY_ERROR = GL_KEYS["04.pay_error"];

/** 궁합 초대 만들기 자리의 Key 다. 값은 결정 전 임시다. */
export const MATCH_INVITE_BUTTON = `${EPIC_PREFIX}03.match_invite_button`;

/** 이 에픽 밖 Key 전부다. `MATCH_INVITE_BUTTON` 이 어느 것과도 겹치지 않는지 볼 때 쓴다. */
export const EXISTING_KEYS: readonly string[] = [
  OTU_DELIVERY_METHOD,
  OTU_WITHDRAWAL_NOTICE,
  OTU_ANYONE_OPENS_NOTICE,
  OTU_CONSENT_CHECKBOX,
  OTU_CONSENT_LABEL,
  OTU_PAY_BUTTON,
  FC_GROUP_TITLE,
  FC_CREATE_BUTTON,
  PAY_PROGRESS,
  PAY_ERROR,
];

/** `data-ux-key` 가 key 인 첫 요소다. 없으면 null 이다. */
export function byKey(root: ParentNode, key: string): Element | null {
  return root.querySelector(`[data-ux-key="${key}"]`);
}

/** `data-ux-key` 가 key 인 요소 전부다. */
export function allByKey(root: ParentNode, key: string): Element[] {
  return Array.from(root.querySelectorAll(`[data-ux-key="${key}"]`));
}

/** 궁합 초대 만들기 자리다. Key 로 먼저 찾고 없으면 `/invite/<결과 아이디>` 로 끝나는 링크로 찾는다. */
export function findMatchInvite(root: ParentNode, resultId: string): Element | null {
  return byKey(root, MATCH_INVITE_BUTTON) ?? root.querySelector(`a[href$="/invite/${resultId}"]`);
}
