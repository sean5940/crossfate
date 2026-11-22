export const TYPE_INTRO_UX_KEYS = {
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

/**
 * 유형 페이지 화면 요소 이름 21개다(ADR-0049). 앞 19개는 `TYPE_INTRO_UX_KEYS` 의 요소 순서와 같다.
 */
export const TYPE_PAGE_UX_ELEMENTS = [
  "page_title",
  "cta_top",
  "systems_section",
  "systems_heading",
  "system_item",
  "system_name",
  "system_value",
  "system_body",
  "cta_systems",
  "example_section",
  "example_heading",
  "example_item",
  "faq_section",
  "faq_heading",
  "faq_item",
  "faq_question",
  "faq_answer",
  "cta_bottom",
  "hub_link",
  "personality_section",
  "wealth_section",
] as const;

export type TypePageUxElement = (typeof TYPE_PAGE_UX_ELEMENTS)[number];

/**
 * 요소의 화면 Key 다. 스텁이라 빈 문자열을 낸다. 실제 값은 TASK-1 이 정한다.
 */
export function typePageUxKey(_element: TypePageUxElement): string {
  return "";
}

export type TypeCtaPosition = "top" | "systems" | "bottom";

export const TYPE_CTA_UX_KEY: Readonly<Record<TypeCtaPosition, string>> = {
  top: TYPE_INTRO_UX_KEYS.ctaTop,
  systems: TYPE_INTRO_UX_KEYS.ctaSystems,
  bottom: TYPE_INTRO_UX_KEYS.ctaBottom,
};
