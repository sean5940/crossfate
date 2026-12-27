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
} as const;

/** 홈의 유형 버튼 Key 예요. 첫 화면 배치를 바꾼 crossfate-s3-design-md 레지스트리 값이라 `K` 와 따로 둬요. */
export const HOME_TYPES_LINK_KEY = "ux.crossfate_s3_design_md.01.types_link";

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
export const FUN_NOTICE_KO = "운세 풀이는 재미로 보는 거예요. 점이 맞는지는 누구도 증명할 수 없어요.내 운세 결과에서는 어떤 계산으로 나온 풀이인지 펼쳐 볼 수 있어요.";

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
 * 위 여섯 파일의 git blob 해시예요. consent-withdraw 는 동의 쿠키 이름을 바꾼 커밋 `2b07dcb6` 이 고친 판이에요.
 * consent-persist 는 그 판에서 첫 화면 카드가 앱 안에서 옮겨 가 기다림 상한을 뺀 판이에요(#1286).
 * reading-count·reading-count-perf 는 crossfate-s3-design-md 테스트 계획 5절에 따라 커밋 `008629b0` 이 고친 판이에요.
 * home-cards 는 그 판에서 영어 첫 화면에도 그룹 조각이 있다고 고친 판이에요.
 * consent-withdraw 에는 무료 열기(ADR-0069 2.8)를 끈 갈래로 돌게 한 대역 두 줄(#1057)도 들어 있어요.
 * consent-banner 는 `008629b0` 과 #1057 의 수정을 함께 담은 판이에요. 합친 파일에서 `git hash-object <경로>` 로 구했어요.
 */
export const HOME_TEST_BLOBS: Readonly<Record<(typeof HOME_TEST_FILES)[number], string>> = {
  "test/acceptance/epic-20261102/consent-banner.test.tsx": "91e259ad338925e0a42d92d35e3869d21ef3789d",
  "test/acceptance/epic-20261102/consent-persist.test.tsx": "952f127d761dccfa73b6b1aa1dd384af6fa0e6a5",
  "test/acceptance/epic-20261102/consent-withdraw.test.tsx": "d39824e42058485cbe45e65b1068d394e4d119af",
  "integration_test/acceptance/epic-20261102/home-cards.test.ts": "b02e8d12cfb72c71786636ae0b07c7ca459bfdff",
  "integration_test/acceptance/epic-20261102/reading-count.test.ts": "2d5166b3355d498f01da618834f5d675b09d1a4a",
  "integration_test/acceptance/epic-20261102/reading-count-perf.test.ts": "e29acc0b3426113f01094b2478057c319f8d030f",
};
