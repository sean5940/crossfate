/**
 * ad-open-global 위젯 인수 시험(jsdom)이 쓰는 테스트 안 독립 상수다 (테스트 계획 1절 공통 규칙).
 *
 * 구현 상수를 import 해서 기대값을 만들지 않는다. 고정 문구는 화면 명세 3절 표 글자 그대로 적고
 * 각 TC 가 머리에서 `AD_UNLOCK_MESSAGES_KO`·`AD_UNLOCK_MESSAGES_EN` 의 같은 칸과 견준다.
 * integration 루트의 지원 파일은 다른 작업이 함께 쓰고 있어 여기서 따로 둔다.
 */

/** 가짜 서버가 요청을 만드는 운영 주소다. */
export const PROD_ORIGIN = "https://crossfate.example";

/** KST 2026-12-01 12:00 이다. */
export const T0 = "2026-12-01T03:00:00.000Z";

export const TOKEN_A = "a".repeat(32);
export const TOKEN_B = "b".repeat(32);
export const HEX32 = /^[0-9a-f]{32}$/;

/** 개인정보 대조 글이다. 결과 시드도 이 값을 쓴다. */
export const PII = ["1990-03-15", "19900315", "테스트이름", "부산광역시"] as const;

/** 패널에 넘기는 광고 단위 경로다. Ad Manager 단위 경로 꼴(`/숫자/이름`)이다. */
export const TEST_UNIT_PATH = "/1234567/crossfate_test_rewarded";

export const AD_REQUESTS_PATH = "/api/ad-unlock/requests";
export const AD_COOKIE_NAME = "ad_unlock_token";

/** 이 에픽 Key 머리다. `ux.ad_open_global.<NN>.<element>` 를 만든다. */
export const AD_KEY_HEAD = "ux.ad_open_global.";
export function adKey(screen: "01" | "02", element: string): string {
  return `${AD_KEY_HEAD}${screen}.${element}`;
}

/** 결제 요소 표지다. 안내 카드 Key 는 TASK-0a 기록 (마)대로 결과 화면 03, 궁합 화면 07 이다. */
export const PRICE_RE = /\d[\d,]*\s*원|₩|\$\s?\d/;
export const PRICE_RE_GLOBAL = new RegExp(PRICE_RE.source, "g");
export const PAY_TERMS = ["결제", "환불", "청약철회", "refund", "Pay ", "checkout"] as const;
export const PAY_BUTTON_KEY = "ux.open_to_unlock.04.pay_button";
export const GUIDE_CARD_KEYS = ["ux.epic_20261104.03.guide_card", "ux.epic_20261104.07.guide_card"] as const;

/** 광고 스크립트 표지다. */
export const GPT_SRC = "https://securepubads.g.doubleclick.net/tag/js/gpt.js";
export const AD_HOST_RE = /securepubads|doubleclick|googlesyndication/;

/** 화면 명세 3절 고정 문구다. */
export const NOTICE_KO = "광고 한 편을 끝까지 보면 이 상세 풀이가 이 브라우저에서 30일 동안 열려요. 광고를 보지 않아도 기본 풀이는 그대로 볼 수 있어요.";
export const WATCH_KO = "광고 보고 열기";
export const WATCH_EN = "Watch an ad to unlock";
export const CHECKING_KO = "광고 시청을 확인하고 있어요";
export const FAIL_CONFIRM_KO = "광고 시청을 확인하지 못했어요. 다시 시도해 주세요.";
export const FAIL_EARLY_KO = "광고를 끝까지 보지 않아 열지 못했어요. 다시 시도해 주세요.";
export const NOFILL_KO = "지금 볼 수 있는 광고가 없어요. 잠시 뒤에 다시 시도해 주세요.";
export const RETRY_KO = "다시 시도";
export const VIEW_DETAIL_KO = "상세 풀이 보기";

export const MEASUREMENT_ID = "G-TEST1234";
export const GA4_BASE_PARAMS = ["page_location", "page_referrer", "page_title", "event_callback", "event_timeout", "transport_type"] as const;

/** 네 이벤트와 사용자 정의 매개변수 이름이다(ADR-0037 2.9). */
export const REWARD_EVENT_PARAMS = {
  reward_offer_view: ["product", "surface", "locale"],
  reward_ad_start: ["product", "surface", "locale"],
  reward_ad_granted: ["product", "locale"],
  reward_ad_unavailable: ["product", "locale", "reason"],
} as const;
export const REWARD_EVENTS = Object.keys(REWARD_EVENT_PARAMS) as Array<keyof typeof REWARD_EVENT_PARAMS>;
