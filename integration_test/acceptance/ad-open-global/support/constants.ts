/**
 * ad-open-global 인수 테스트(node 루트)가 함께 쓰는 독립 상수다.
 * 값은 테스트 계획 1절 공통 규칙과 화면 명세 3절 문구 표에서 글자 그대로 옮겼고 구현 파일의 값을 읽지 않는다.
 * 구현의 값과 같은지는 각 TC 머리에서 견준다. 이 파일은 값과 순수 함수만 둔다.
 */

/** 시험 요청이 쓰는 운영 주소 대역이다. */
export const PROD_ORIGIN = "https://crossfate.example";

/** 시각이다. T0 는 KST 2026-12-01 12:00 이다. */
export const T0 = "2026-12-01T03:00:00.000Z";
export const T29 = "2026-12-30T03:00:00.000Z";
export const T31 = "2027-01-01T03:00:00.000Z";
/** KST 2026-12-02 00:00 이다. */
export const T_LATE = "2026-12-01T15:00:00.000Z";
/** T0 에서 61분 뒤다. 요청을 만든 뒤 확인을 받을 수 있는 60분이 지났다. */
export const T0_PLUS_61 = "2026-12-01T04:01:00.000Z";
export const DAY0 = "2026-12-01";
export const DAY1 = "2026-12-02";
/** T0 에 연 기록의 만료일 표시다. */
export const UNTIL_KO = "2026년 12월 31일";
export const UNTIL_EN = "December 31, 2026";

/** 브라우저 토큰이다. */
export const TOKEN_A = "a".repeat(32);
export const TOKEN_B = "b".repeat(32);
export const HEX32 = /^[0-9a-f]{32}$/;
/** 광고 열기 쿠키 이름이다. */
export const AD_COOKIE = "ad_unlock_token";

/** 개인정보 대조 글이다. 시드 값도 이것을 쓴다. */
export const PII = ["1990-03-15", "19900315", "테스트이름", "부산광역시"] as const;
export const PII_BIRTH = "1990-03-15";
export const PII_NAME = "테스트이름";
export const PII_PLACE = "부산광역시";

/** 서버 보상 건수 표에 기대하는 칸이다. */
export const COUNT_COLUMNS = ["kst_day", "product", "locale", "reward_count"] as const;

/** 결제 요소 표지다. */
export const PRICE_RE = /\d[\d,]*\s*원|₩|\$\s?\d/;
export const PAY_TERMS = ["결제", "환불", "청약철회", "refund", "Pay ", "checkout"] as const;

/** 글에서 `PRICE_RE` 일치 수다. */
export function priceMatchCount(text: string): number {
  return text.match(new RegExp(PRICE_RE.source, "g"))?.length ?? 0;
}

/** 글에서 `PAY_TERMS` 낱말이 나온 수다. 대소문자는 영어 낱말만 무시한다. */
export function payTermCount(text: string): number {
  let count = 0;
  for (const term of PAY_TERMS) {
    const ascii = /^[\x20-\x7e]+$/.test(term);
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    count += text.match(new RegExp(escaped, ascii ? "gi" : "g"))?.length ?? 0;
  }
  return count;
}

/** 광고 스크립트 표지다. */
export const GPT_SRC = "https://securepubads.g.doubleclick.net/tag/js/gpt.js";
export const AD_HOST_RE = /securepubads|doubleclick|googlesyndication/;

/** 앞 에픽 Key 다. 결과 화면 안내 카드는 03, 잠긴 궁합 화면 안내 카드는 07 이다(TASK-0a 기록 (마)). */
export const RESULT_GUIDE_CARD_KEY = "ux.epic_20261104.03.guide_card";
export const MATCH_GUIDE_CARD_KEY = "ux.epic_20261104.07.guide_card";
export const PAY_BUTTON_KEY = "ux.open_to_unlock.04.pay_button";
/** 판매 불가 안내(`CheckoutUnavailable`)의 표지다. */
export const SALES_UNAVAILABLE_KEY = "ux.global_launch.04.product_name";
/** 결제 화면 미리보기 카드다. 상세 본문 표지 대조에서 미리보기와 겹치는 제목을 뺄 때 쓴다. */
export const PREVIEW_CARD_KEY = "ux.epic_20261104.04.preview_card";
/** 산 결과 리포트 자리(ReportArea)다(TASK-0a 기록 (라)). */
export const REPORT_AREA_KEYS = {
  "luck-deep": "ux.open_to_unlock.01.report_area",
  "match-deep": "ux.open_to_unlock.02.report_area",
} as const;

/** 이 에픽 Key 머리와 테스트가 찾는 Key 다. */
export const AD_KEY_HEAD = "ux.ad_open_global.";
export const AD_KEYS = {
  rewardCard: `${AD_KEY_HEAD}01.reward_card`,
  watchButton01: `${AD_KEY_HEAD}01.watch_button`,
  unlockedNote01: `${AD_KEY_HEAD}01.unlocked_note`,
  viewDetail: `${AD_KEY_HEAD}01.view_detail`,
  rewardBlock: `${AD_KEY_HEAD}02.reward_block`,
  rewardNotice02: `${AD_KEY_HEAD}02.reward_notice`,
  watchButton02: `${AD_KEY_HEAD}02.watch_button`,
  unlockedNote02: `${AD_KEY_HEAD}02.unlocked_note`,
  detailBody: `${AD_KEY_HEAD}02.detail_body`,
} as const;

/** 고정 문구다. 정본은 UX-ad-open-global-01·02 3절 표다. */
export const NOTICE_EN =
  "Watch one ad to the end and this detailed reading unlocks in this browser for 30 days. You can still see your basic reading without watching.";
export const WATCH_KO = "광고 보고 열기";
export const WATCH_EN = "Watch an ad to unlock";
export const VIEW_DETAIL_KO = "상세 풀이 보기";
export function UNLOCKED_KO(date: string): string {
  return `이 브라우저에서 광고로 연 상세 풀이예요. ${date}까지 광고 없이 볼 수 있어요.`;
}
export function UNLOCKED_EN(date: string): string {
  return `Unlocked with an ad in this browser. You can see it without ads until ${date}.`;
}

/** 상품별 결제 화면 주소다. */
export function checkoutPath(locale: "ko" | "en", product: "luck-deep" | "match-deep", id: string): string {
  const head = locale === "ko" ? "" : `/${locale}`;
  return `${head}/${product === "luck-deep" ? "result" : "match"}/${id}/checkout`;
}
