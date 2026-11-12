/**
 * epic-20261104 인수 테스트가 함께 쓰는 Key 상수다. 구현 상수를 import 하지 않는다.
 *
 * - `EPIC_KEY_NAMES`: 이 에픽 Key 쉰둘이다. brief 5.2~5.8절 레지스트리 표에서 `uxkey:ux.epic_20261104.` 를 뗀 `NN.요소` 꼴이다.
 *   화면 02·03·04·05·06·07 순서로 6·11·7·2·11·15개다. brief 의 `uxkey:` 52줄과 이름·순서·개수가 같은 것을 리뷰에서 손으로 대조했다. 다르면 레지스트리가 이긴다.
 * - 기존 Key 스물둘: 테스트 계획 1절 「Key 표기」가 적은 값이다. 이 에픽 Key 와 겹치면 안 된다.
 * - 산 결과 자리 Key 셋(`TOC_KEY`·`ANYONE_OPENS_KEY`·`OPEN_BUTTON_KEY`): open-to-unlock 01 이 단 값이다.
 * - `DELETE_KEY`: 「이 결과 지우기」 요소에는 아직 `data-ux-key` 가 없어 값을 지어내지 않고 null 로 둔다.
 *   디자이너 레지스트리에 Key 가 더해지면 이 한 줄을 그 값으로 바꾸고 env 시험의 null 단언을 값 단언으로 고친다.
 *   그 전에는 이 Key 로 요소를 찾는 TC 가 요소를 못 찾아 실패한다.
 */

export { allByKey, byKey } from "../../epic-20261102/support/keys";

export const EPIC_KEY_PREFIX = "ux.epic_20261104.";

export const EPIC_KEY_NAMES = [
  // 02 생년월일 입력
  "02.birth_form",
  "02.privacy_summary",
  "02.privacy_policy_link",
  "02.birth_field",
  "02.privacy_notice",
  "02.submit_button",
  // 03 결과 화면
  "03.result_title",
  "03.type_link",
  "03.guide_card",
  "03.guide_price",
  "03.guide_button",
  "03.section_group",
  "03.section_group_heading",
  "03.next_actions",
  "03.match_button",
  "03.sticky_buy_bar",
  "03.sticky_buy_button",
  // 04 결제 화면
  "04.checkout_block",
  "04.product_info",
  "04.product_name",
  "04.price",
  "04.preview_card",
  "04.preview_desc",
  "04.loading_indicator",
  // 05 영수증
  "05.withdrawal_label",
  "05.withdrawal_text",
  // 06 초대
  "06.invite_form",
  "06.form_title",
  "06.privacy_summary",
  "06.privacy_policy_link",
  "06.birth_field",
  "06.privacy_notice",
  "06.submit_button",
  "06.send_link_box",
  "06.send_link_share",
  "06.send_link_copy",
  "06.loading_indicator",
  // 07 궁합
  "07.type_cards",
  "07.type_cards_heading",
  "07.locked_score",
  "07.locked_score_note",
  "07.guide_card",
  "07.guide_price",
  "07.guide_button",
  "07.share_box",
  "07.share_title",
  "07.share_kakao",
  "07.share_copy",
  "07.share_native",
  "07.sticky_buy_bar",
  "07.sticky_buy_button",
  "07.loading_indicator",
] as const;

export type EpicKeyName = (typeof EPIC_KEY_NAMES)[number];

/** `"03.guide_button"` 꼴 이름에서 레지스트리 문자열로 가는 표다. */
export const EPIC_KEYS = Object.fromEntries(EPIC_KEY_NAMES.map((name) => [name, `${EPIC_KEY_PREFIX}${name}`])) as Record<EpicKeyName, string>;

export function epicKey(name: EpicKeyName): string {
  return EPIC_KEYS[name];
}

// 앞 에픽이 단 Key: 결과 본문(result-expectation-gap 01)
export const RESULT_BODY_KEY = "ux.result_expectation_gap.01.result_body";
export const TYPE_BLOCK_KEY = "ux.result_expectation_gap.01.type_block";
export const TYPE_IMAGE_KEY = "ux.result_expectation_gap.01.type_image";
export const TYPE_NAME_KEY = "ux.result_expectation_gap.01.type_name";
export const FORTUNE_SUMMARY_KEY = "ux.result_expectation_gap.01.fortune_summary";
export const PAID_SLOT_KEY = "ux.result_expectation_gap.01.paid_slot";
export const RESULT_LOADING_KEY = "ux.result_expectation_gap.01.loading_indicator";
// 구획(02)과 반응 묶음(03)
export const SECTION_LIST_KEY = "ux.result_expectation_gap.02.section_list";
export const SECTION_TOGGLE_KEY = "ux.result_expectation_gap.02.section_toggle";
export const SECTION_BODY_KEY = "ux.result_expectation_gap.02.section_body";
export const REACTION_LIST_KEY = "ux.result_expectation_gap.03.reaction_list";
// 시기 특징 덩어리
export const TIMING_BLOCK_KEY = "ux.e2_e3_54_23.01.timing_block";
// 결제 화면 접힘과 제한 사실 문장
export const NOTICE_FOLD_KEY = "ux.epic_20261102.04.notice_fold";
export const NOTICE_TOGGLE_KEY = "ux.epic_20261102.04.notice_toggle";
export const REFUND_LINK_KEY = "ux.epic_20261102.04.refund_link";
export const RESTRICTION_SENTENCE_KEY = "ux.epic_20261102.04.restriction_sentence";
// 결제 화면 법 고지(open-to-unlock 04)
export const DELIVERY_METHOD_KEY = "ux.open_to_unlock.04.delivery_method";
export const WITHDRAWAL_NOTICE_KEY = "ux.open_to_unlock.04.withdrawal_notice";
export const ANYONE_OPENS_CHECKOUT_KEY = "ux.open_to_unlock.04.anyone_opens_notice";
export const CONSENT_CHECKBOX_KEY = "ux.open_to_unlock.04.consent_checkbox";
export const CONSENT_LABEL_KEY = "ux.open_to_unlock.04.consent_label";
export const PAY_BUTTON_KEY = "ux.open_to_unlock.04.pay_button";

/** 이 에픽 밖 Key 스물둘이다. 이 에픽 Key 가 어느 것과도 겹치지 않는지 볼 때 쓴다. */
export const EXISTING_KEYS: readonly string[] = [
  RESULT_BODY_KEY,
  TYPE_BLOCK_KEY,
  TYPE_IMAGE_KEY,
  TYPE_NAME_KEY,
  FORTUNE_SUMMARY_KEY,
  PAID_SLOT_KEY,
  RESULT_LOADING_KEY,
  SECTION_LIST_KEY,
  SECTION_TOGGLE_KEY,
  SECTION_BODY_KEY,
  REACTION_LIST_KEY,
  TIMING_BLOCK_KEY,
  NOTICE_FOLD_KEY,
  NOTICE_TOGGLE_KEY,
  REFUND_LINK_KEY,
  RESTRICTION_SENTENCE_KEY,
  DELIVERY_METHOD_KEY,
  WITHDRAWAL_NOTICE_KEY,
  ANYONE_OPENS_CHECKOUT_KEY,
  CONSENT_CHECKBOX_KEY,
  CONSENT_LABEL_KEY,
  PAY_BUTTON_KEY,
];

// 산 결과 리포트 자리(open-to-unlock 01)
export const TOC_KEY = "ux.open_to_unlock.01.toc";
export const ANYONE_OPENS_KEY = "ux.open_to_unlock.01.anyone_opens_notice";
export const OPEN_BUTTON_KEY = "ux.open_to_unlock.01.open_button";

/** 「이 결과 지우기」 요소의 Key 다. 레지스트리에 아직 없어 null 이다(머리 주석). */
export const DELETE_KEY: string | null = null;

/** null 이 아닌 Key 값 전부다: 이 에픽 52 + 기존 22 + 산 결과 자리 3 = 77개. */
export function allKeyValues(): string[] {
  const values = [...Object.values(EPIC_KEYS), ...EXISTING_KEYS, TOC_KEY, ANYONE_OPENS_KEY, OPEN_BUTTON_KEY];
  return DELETE_KEY === null ? values : [...values, DELETE_KEY];
}
