/**
 * type-intro-pages-32 인수 테스트가 함께 쓰는 독립 상수예요.
 * 값은 테스트 계획과 ADR-0032 원문(`context/TASK-0a.md` 1·2·4·6절)에서 옮겼고 구현의 목록을 읽지 않아요.
 * 이 파일은 값만 정의해요. 다른 task 몫 값을 견주는 단언은 TC 안에 둬요.
 */

export { PROD_ORIGIN, TYPE_NAMES, TYPE_SLUGS } from "../../seo-geo-aeo/support/constants";

/** 유형 개수예요. `TYPE_KEYS` 와 `TYPE_SLUGS.ko` 길이를 이 값과 견줘요. */
export const TYPE_COUNT = 32;

/** 이 에픽 레지스트리 Key 예요(`uxkey:` 를 뗀 값). 구현의 `TYPE_INTRO_UX_KEYS` 와 글자 그대로 같은지는 각 TC 머리에서 견줘요. */
export const K = {
  pageTitle: "ux.type_intro_pages_32.01.page_title",
  ctaTop: "ux.type_intro_pages_32.01.cta_top",
  systemsSection: "ux.type_intro_pages_32.01.systems_section",
  systemsHeading: "ux.type_intro_pages_32.01.systems_heading",
  systemItem: "ux.type_intro_pages_32.01.system_item",
  systemName: "ux.type_intro_pages_32.01.system_name",
  systemValue: "ux.type_intro_pages_32.01.system_value",
  systemBody: "ux.type_intro_pages_32.01.system_body",
  ctaSystems: "ux.type_intro_pages_32.01.cta_systems",
  exampleSection: "ux.type_intro_pages_32.01.example_section",
  exampleHeading: "ux.type_intro_pages_32.01.example_heading",
  exampleItem: "ux.type_intro_pages_32.01.example_item",
  faqSection: "ux.type_intro_pages_32.01.faq_section",
  faqHeading: "ux.type_intro_pages_32.01.faq_heading",
  faqItem: "ux.type_intro_pages_32.01.faq_item",
  faqQuestion: "ux.type_intro_pages_32.01.faq_question",
  faqAnswer: "ux.type_intro_pages_32.01.faq_answer",
  ctaBottom: "ux.type_intro_pages_32.01.cta_bottom",
  typeHubLink: "ux.type_intro_pages_32.01.hub_link",
  hubTitle: "ux.type_intro_pages_32.02.page_title",
  hubList: "ux.type_intro_pages_32.02.type_list",
  hubTypeLink: "ux.type_intro_pages_32.02.type_link",
  hubTypeName: "ux.type_intro_pages_32.02.type_name",
  homeHubLink: "ux.type_intro_pages_32.03.hub_link",
} as const;

/** 체계 이름이에요. 화면에 나오는 차례 그대로예요(ADR-0032 2.1 표). */
export const SYSTEM_NAMES = ["사주", "서양 점성술", "수비학", "태국 점성술"] as const;

/** 체계 id 차례예요. `SYSTEM_NAMES` 와 같은 차례예요. */
export const SYSTEM_IDS = ["saju", "western", "numerology", "thai"] as const;

export const SAJU_LABELS = [
  "일간 갑목",
  "일간 을목",
  "일간 병화",
  "일간 정화",
  "일간 무토",
  "일간 기토",
  "일간 경금",
  "일간 신금",
  "일간 임수",
  "일간 계수",
] as const;

/** 서양 별자리 열두 이름이에요. 표기는 TASK-0a 확인 기록 (라) 대로 `사수자리` 예요. */
export const WESTERN_LABELS = [
  "양자리",
  "황소자리",
  "쌍둥이자리",
  "게자리",
  "사자자리",
  "처녀자리",
  "천칭자리",
  "전갈자리",
  "사수자리",
  "염소자리",
  "물병자리",
  "물고기자리",
] as const;

/** 생명수 값 집합은 엔진이 정해서 라벨 꼴만 정규식으로 둬요. */
export const NUMEROLOGY_LABEL = /^생명수 [1-9][0-9]?$/;

export const THAI_LABELS = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"] as const;

/** 고정 문구예요. 정본은 UX-type-intro-pages-32-01·02 3절 표예요. */
export const CTA_LABEL = "내 유형 확인하기";
export const HUB_LINK_LABEL = "32가지 유형 모두 보기";
export const HUB_TITLE = "사주·별자리·수비학·태국 점성술로 본 32가지 유형";

/** 한국어 생년월일 입력의 공개 경로예요. */
export const BIRTH_KO = "/birth";

/**
 * 한국어 유형 페이지 바닥의 재미용 고지예요. 레이아웃 푸터의 `disclaimerLine1`·`disclaimerLine2` 를 `<br />` 로 이은 한 문단이라
 * 글자만 이으면 줄 사이에 공백이 없어요. 값은 `apps/web/i18n/ko/ui.json` 의 `footer` 두 줄에서 옮겼어요.
 */
export const FUN_NOTICE_KO = "재미로 보는 운세예요. 점이 맞는지는 누구도 증명할 수 없어요.풀이마다 어느 전통 해석에서 나왔는지 적어 뒀어요.";

/** 홈 카드 목록 Key 예요(epic-20261102). 홈을 렌더했을 때 기존 홈이 그려졌는지 보는 데 써요. */
export const HOME_CARD_LIST_KEY = "ux.epic_20261102.01.card_list";

/** 단정 낱말이에요. 이 task 가 정한 독립 규칙이에요(구현 검사기에 단정 규칙이 없어서예요). */
export const ASSERTIVE_WORDS = ["반드시", "틀림없이", "확실히"] as const;

/**
 * 홈 화면을 렌더하는 앞 에픽 시험 여섯이에요(저장소 루트 기준 경로).
 * 근거는 홈 진입점 `homePageElement` 를 실제로 부르는 시험이 이 여섯뿐이라는 Grep 이에요.
 */
export const HOME_TEST_FILES = [
  "test/acceptance/epic-20261102/consent-banner.test.tsx",
  "test/acceptance/epic-20261102/consent-persist.test.tsx",
  "test/acceptance/epic-20261102/consent-withdraw.test.tsx",
  "integration_test/acceptance/epic-20261102/home-cards.test.ts",
  "integration_test/acceptance/epic-20261102/reading-count.test.ts",
  "integration_test/acceptance/epic-20261102/reading-count-perf.test.ts",
] as const;

/**
 * 위 여섯 파일의 git blob 해시예요. epic root 가 갈라진 main 커밋 `521b13f5` 에서 `git rev-parse 521b13f5:<경로>` 로 구했어요.
 * `git diff --stat 521b13f5 -- <여섯 경로>` 가 빈 출력인 것도 확인했어요.
 * `consent-banner`·`consent-withdraw` 두 값만 그 뒤에 바꿨어요. 무료 열기(ADR-0069 2.8)를 끈 갈래로 돌게 대역 두 줄을 더한 판이고 단언은 그대로예요.
 */
export const HOME_TEST_BLOBS: Readonly<Record<(typeof HOME_TEST_FILES)[number], string>> = {
  "test/acceptance/epic-20261102/consent-banner.test.tsx": "a38cb542515eb41194d77624867ab44a6c37edb9",
  "test/acceptance/epic-20261102/consent-persist.test.tsx": "576ddc12a8c4aedfd0a0bf470981839f2b7879ed",
  "test/acceptance/epic-20261102/consent-withdraw.test.tsx": "adff1e9cb5499298ba3c17f385c8b50bfbf99c14",
  "integration_test/acceptance/epic-20261102/home-cards.test.ts": "a78b4d37a74d9d9c43be75253d6be44da06be989",
  "integration_test/acceptance/epic-20261102/reading-count.test.ts": "969cedfc673a3e59bd8fc92df8bda1ad8d24bceb",
  "integration_test/acceptance/epic-20261102/reading-count-perf.test.ts": "4a33803b2a0d5af8f683e517da932eb7d3e54d1f",
};
